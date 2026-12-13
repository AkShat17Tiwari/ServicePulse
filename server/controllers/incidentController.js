const Incident = require('../models/Incident');
const Service = require('../models/Service');
const { AppError, asyncHandler } = require('../middleware/errorHandler');

const SERVICE_POPULATE_FIELDS = 'name status owner url';

/**
 * GET /api/incidents
 * List incidents populated with linked service metadata, filterable by status and severity.
 */
const getIncidents = asyncHandler(async (req, res) => {
  const { status, severity } = req.query;
  const filter = {};

  if (status) {
    filter.status = status;
  }
  if (severity) {
    filter.severity = severity;
  }

  const incidents = await Incident.find(filter)
    .populate('serviceId', SERVICE_POPULATE_FIELDS)
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    count: incidents.length,
    data: incidents,
  });
});

/**
 * POST /api/incidents
 * Report a new incident. P1 incidents automatically mark the linked service as Down.
 */
const createIncident = asyncHandler(async (req, res) => {
  const { title, description, serviceId, severity = 'P2' } = req.body;

  const service = await Service.findById(serviceId);
  if (!service) {
    throw new AppError('Linked service not found', 404);
  }

  const incident = await Incident.create({
    title,
    description,
    serviceId,
    severity,
    status: 'Open',
  });

  if (incident.severity === 'P1' && service.status !== 'Down') {
    service.status = 'Down';
    await service.save();
  }

  await incident.populate('serviceId', SERVICE_POPULATE_FIELDS);

  res.status(201).json({
    success: true,
    data: incident,
  });
});

/**
 * PATCH /api/incidents/:id
 * Update incident status and/or resolutionNote.
 * Resolving an incident sets resolvedAt and restores linked service to Operational
 * if no other active incidents remain on that service.
 */
const updateIncident = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status, resolutionNote } = req.body;

  const incident = await Incident.findById(id);
  if (!incident) {
    throw new AppError('Incident not found', 404);
  }

  const previousStatus = incident.status;

  if (typeof resolutionNote === 'string') {
    incident.resolutionNote = resolutionNote;
  }

  if (status) {
    incident.status = status;

    if (status === 'Resolved' && previousStatus !== 'Resolved') {
      incident.resolvedAt = new Date();
    } else if (status !== 'Resolved') {
      incident.resolvedAt = null;
    }
  }

  await incident.save();

  if (status === 'Resolved') {
    const remainingOpenCount = await Incident.countDocuments({
      serviceId: incident.serviceId,
      _id: { $ne: incident._id },
      status: { $in: ['Open', 'Investigating'] },
    });

    if (remainingOpenCount === 0) {
      await Service.findByIdAndUpdate(incident.serviceId, { status: 'Operational' });
    }
  } else if (status && status !== 'Resolved' && incident.severity === 'P1') {
    await Service.findByIdAndUpdate(incident.serviceId, { status: 'Down' });
  }

  await incident.populate('serviceId', SERVICE_POPULATE_FIELDS);

  res.status(200).json({
    success: true,
    data: incident,
  });
});

/**
 * GET /api/incidents/stats
 * Aggregate service health and incident metrics for the summary bar.
 */
const getIncidentStats = asyncHandler(async (req, res) => {
  const [totalServices, operationalServices, openIncidents, p1Incidents, avgResult] =
    await Promise.all([
      Service.countDocuments(),
      Service.countDocuments({ status: 'Operational' }),
      Incident.countDocuments({ status: { $in: ['Open', 'Investigating'] } }),
      Incident.countDocuments({ severity: 'P1', status: { $ne: 'Resolved' } }),
      Incident.aggregate([
        {
          $match: {
            status: 'Resolved',
            resolvedAt: { $ne: null },
          },
        },
        {
          $project: {
            resolutionMs: { $subtract: ['$resolvedAt', '$createdAt'] },
          },
        },
        {
          $group: {
            _id: null,
            avgMs: { $avg: '$resolutionMs' },
          },
        },
      ]),
    ]);

  const rawAvgMs = avgResult[0]?.avgMs ?? null;
  const avgResolutionMinutes =
    rawAvgMs !== null ? Math.round((rawAvgMs / 60000) * 10) / 10 : 0;

  res.status(200).json({
    success: true,
    data: {
      totalServices,
      operationalServices,
      openIncidents,
      p1Incidents,
      avgResolutionMinutes,
    },
  });
});

module.exports = {
  getIncidents,
  createIncident,
  updateIncident,
  getIncidentStats,
};
