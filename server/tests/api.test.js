/**
 * Lightweight API integration test for ServicePulse.
 *
 * Uses Node's built-in test runner and assert module — no test framework to
 * install. Run it with:
 *
 *   node --test server/tests/api.test.js
 *   # or: npm --prefix server test
 *
 * It boots the real Express app on an ephemeral port against a real MongoDB
 * and exercises the HTTP API end to end:
 *   create service -> report P1 incident -> service escalates to Down ->
 *   resolve incident -> clean up test documents.
 *
 * Database: set MONGO_URI_TEST to choose the test database. It defaults to a
 * local `servicepulse-test` database so the dev database configured via
 * MONGO_URI is never touched.
 *
 * If no MongoDB is reachable at that URI, the suite falls back to an
 * in-memory MongoDB (mongodb-memory-server), downloading a mongod binary on
 * first use — so it can run anywhere, including CI. Point MONGO_URI_TEST at a
 * real instance to skip the download. (The in-memory fallback is a single-node
 * replica set simply because MongoMemoryServer is the package's commonly
 * supported mode; the controllers themselves use no transactions or change
 * streams, so a standalone mongod works too — see below.)
 */
const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const mongoose = require('mongoose');

require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const app = require('../server');
const Service = require('../models/Service');
const Incident = require('../models/Incident');

const MONGO_URI =
  process.env.MONGO_URI_TEST || 'mongodb://127.0.0.1:27017/servicepulse-test';

let server;
let baseUrl;
let serviceId;
let incidentId;
let mongoServer = null;

// Unique per run so re-runs (or a crashed previous run) never clash with
// existing documents — Service.name has a unique index.
const suffix = `${process.pid}-${Date.now()}`;
const serviceName = `Test Service ${suffix}`;
const incidentTitle = `[test ${suffix}] P1 outage drill`;

async function api(pathname, { method = 'GET', body } = {}) {
  const res = await fetch(`${baseUrl}${pathname}`, {
    method,
    headers: body ? { 'content-type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(15_000),
  });

  const text = await res.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    // Non-JSON response (e.g. an HTML error page); kept in `text` for debugging.
  }

  return { status: res.status, json, text };
}

async function getServiceFromList(id) {
  const res = await api('/services');
  assert.equal(res.status, 200, `GET /services failed: ${res.status} ${res.text}`);
  assert.equal(res.json.success, true);
  return res.json.data.find((service) => String(service._id) === String(id));
}

async function cleanupTestDocs() {
  if (mongoose.connection.readyState !== 1) return;

  // Incidents first, then the service. The API delete also cascades, but the
  // suite-level cleanup must not depend on the API still being up.
  if (serviceId) {
    await Incident.deleteMany({ serviceId });
  }
  await Incident.deleteMany({ title: incidentTitle });
  await Service.deleteMany({ name: serviceName });
}

describe('ServicePulse API integration', () => {
  before(async () => {
    // Probe the configured DB first; fall back to in-memory MongoDB when no
    // local/CI instance is reachable, so the suite runs with zero setup.
    try {
      await mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 5000 });
    } catch {
      await mongoose.disconnect().catch(() => {});
      const { MongoMemoryReplSet } = require('mongodb-memory-server');
      mongoServer = await MongoMemoryReplSet.create({ replSet: { count: 1 } });
      await mongoose.connect(mongoServer.getUri(), {
        serverSelectionTimeoutMS: 5000,
      });
    }

    server = app.listen(0, '127.0.0.1');
    await new Promise((resolve) => server.once('listening', resolve));
    baseUrl = `http://127.0.0.1:${server.address().port}/api`;
  });

  after(async () => {
    try {
      await cleanupTestDocs();
    } catch (err) {
      console.error(`Test cleanup failed: ${err.message}`);
    } finally {
      if (server) {
        await new Promise((resolve) => {
          server.close(resolve);
          server.closeIdleConnections?.();
        });
      }
      await mongoose.disconnect();
      if (mongoServer) await mongoServer.stop();
    }
  });

  it('creates a service', async () => {
    const res = await api('/services', {
      method: 'POST',
      body: {
        name: serviceName,
        url: 'https://test.servicepulse.internal/health',
        owner: 'Integration Test',
        status: 'Operational',
      },
    });

    assert.equal(res.status, 201, `expected 201, got ${res.status}: ${res.text}`);
    assert.equal(res.json.success, true);
    assert.ok(res.json.data._id, 'created service should have an id');
    assert.equal(res.json.data.name, serviceName);
    assert.equal(res.json.data.status, 'Operational');

    serviceId = res.json.data._id;

    const listed = await getServiceFromList(serviceId);
    assert.ok(listed, 'created service should appear in GET /services');
  });

  it('creates a P1 incident linked to the service', async () => {
    assert.ok(serviceId, 'requires the service created by the previous test');

    const res = await api('/incidents', {
      method: 'POST',
      body: {
        title: incidentTitle,
        description: 'Integration test: simulated P1 outage drill.',
        serviceId,
        severity: 'P1',
      },
    });

    assert.equal(res.status, 201, `expected 201, got ${res.status}: ${res.text}`);
    assert.equal(res.json.success, true);
    assert.ok(res.json.data._id, 'created incident should have an id');

    incidentId = String(res.json.data._id);

    assert.equal(res.json.data.severity, 'P1');
    assert.equal(res.json.data.status, 'Open');
    assert.equal(res.json.data.resolvedAt, null);
    assert.equal(String(res.json.data.serviceId._id), String(serviceId));
  });

  it('escalates the linked service to Down after a P1 incident', async () => {
    const service = await getServiceFromList(serviceId);
    assert.ok(service, 'service should still be listed');
    assert.equal(service.status, 'Down');
  });

  it('resolves the incident and restores the service to Operational', async () => {
    assert.ok(incidentId, 'requires the incident created by the previous test');

    const res = await api(`/incidents/${incidentId}`, {
      method: 'PATCH',
      body: {
        status: 'Resolved',
        resolutionNote: 'Integration test: drill completed.',
      },
    });

    assert.equal(res.status, 200, `expected 200, got ${res.status}: ${res.text}`);
    assert.equal(res.json.success, true);
    assert.equal(res.json.data.status, 'Resolved');
    assert.equal(res.json.data.resolutionNote, 'Integration test: drill completed.');
    assert.ok(res.json.data.resolvedAt, 'resolving should stamp resolvedAt');
    assert.ok(!Number.isNaN(Date.parse(res.json.data.resolvedAt)));

    const service = await getServiceFromList(serviceId);
    assert.equal(service.status, 'Operational');
  });

  it('cleans up the test documents', async () => {
    assert.ok(serviceId, 'requires the service created by the first test');

    const res = await api(`/services/${serviceId}`, { method: 'DELETE' });

    assert.equal(res.status, 200, `expected 200, got ${res.status}: ${res.text}`);
    assert.equal(res.json.success, true);
    assert.equal(res.json.data.deletedIncidentsCount, 1);

    assert.equal(await Service.findById(serviceId), null);
    assert.equal(await Incident.countDocuments({ serviceId }), 0);
  });
});
