import { useState } from 'react';
import {
  Filter,
  CheckCircle2,
  Clock,
  FileText,
  Loader2,
  X,
  AlertOctagon,
} from 'lucide-react';

const SEVERITY_STYLES = {
  P1: 'border-rose-500/40 bg-rose-500/15 text-rose-300',
  P2: 'border-amber-500/40 bg-amber-500/15 text-amber-300',
  P3: 'border-sky-500/40 bg-sky-500/15 text-sky-300',
};

const INCIDENT_STATUS_STYLES = {
  Open: 'border-rose-500/30 bg-rose-500/10 text-rose-300',
  Investigating: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
  Resolved: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
};

const INCIDENT_STATUSES = ['Open', 'Investigating', 'Resolved'];
const INCIDENT_SEVERITIES = ['P1', 'P2', 'P3'];

function formatDateTime(isoString) {
  if (!isoString) return '—';
  const date = new Date(isoString);
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatDuration(createdAt, resolvedAt) {
  if (!createdAt || !resolvedAt) return null;
  const diffMs = new Date(resolvedAt) - new Date(createdAt);
  if (diffMs < 0) return null;
  const mins = Math.round(diffMs / 60000);
  if (mins < 60) return `${mins}m`;
  const hours = Math.floor(mins / 60);
  const remMins = mins % 60;
  return `${hours}h ${remMins}m`;
}

export default function IncidentTable({
  incidents,
  loading,
  statusFilter,
  severityFilter,
  onStatusFilterChange,
  onSeverityFilterChange,
  onClearFilters,
  onUpdateIncident,
}) {
  const [editingId, setEditingId] = useState(null);
  const [draftStatus, setDraftStatus] = useState('Investigating');
  const [draftNote, setDraftNote] = useState('');
  const [savingId, setSavingId] = useState(null);

  const hasActiveFilters = Boolean(statusFilter || severityFilter);

  const openEditor = (incident) => {
    setEditingId(incident._id);
    setDraftStatus(incident.status);
    setDraftNote(incident.resolutionNote || '');
  };

  const closeEditor = () => {
    setEditingId(null);
    setDraftNote('');
  };

  const handleSave = async (incidentId) => {
    setSavingId(incidentId);
    try {
      await onUpdateIncident(incidentId, {
        status: draftStatus,
        resolutionNote: draftNote,
      });
      setEditingId(null);
    } finally {
      setSavingId(null);
    }
  };

  return (
    <section className="rounded-xl border border-slate-800 bg-slate-900/75 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 px-5 py-4">
        <div>
          <h2 className="text-base font-semibold text-slate-100">Incident Log</h2>
          <p className="text-xs text-slate-400">
            Track triage progress, resolution notes, and automatic service recovery
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1.5 text-xs text-slate-400">
            <Filter className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Filters:</span>
          </div>

          <select
            aria-label="Filter incidents by status"
            value={statusFilter}
            onChange={(e) => onStatusFilterChange(e.target.value)}
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-medium text-slate-200 outline-none focus:border-sky-500"
          >
            <option value="">All Statuses</option>
            {INCIDENT_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter incidents by severity"
            value={severityFilter}
            onChange={(e) => onSeverityFilterChange(e.target.value)}
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-medium text-slate-200 outline-none focus:border-sky-500"
          >
            <option value="">All Severities</option>
            {INCIDENT_SEVERITIES.map((severity) => (
              <option key={severity} value={severity}>
                {severity}
              </option>
            ))}
          </select>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={onClearFilters}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800/80 px-2.5 py-1.5 text-xs text-slate-300 transition hover:bg-slate-700 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
              Clear
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="space-y-3 p-5">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-14 animate-pulse rounded-lg border border-slate-800/70 bg-slate-950/60"
            />
          ))}
        </div>
      ) : incidents.length === 0 ? (
        <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full border border-slate-800 bg-slate-950 text-slate-500">
            <AlertOctagon className="h-6 w-6" />
          </div>
          <h3 className="mt-3 text-sm font-medium text-slate-200">
            {hasActiveFilters ? 'No incidents match your filters' : 'No incidents reported'}
          </h3>
          <p className="mt-1 max-w-sm text-xs text-slate-400">
            {hasActiveFilters
              ? 'Try clearing or adjusting your status and severity filters.'
              : 'Your monitored services have no recorded incidents yet.'}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-800/90 bg-slate-950/50 text-xs uppercase tracking-wider text-slate-400">
                <th className="px-5 py-3 font-medium">Severity</th>
                <th className="px-5 py-3 font-medium">Incident</th>
                <th className="px-5 py-3 font-medium">Service</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium">Timeline</th>
                <th className="px-5 py-3 text-right font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {incidents.map((incident) => {
                const isEditing = editingId === incident._id;
                const isSaving = savingId === incident._id;
                const serviceName = incident.serviceId?.name || 'Unknown Service';
                const duration = formatDuration(incident.createdAt, incident.resolvedAt);

                return (
                  <tr
                    key={incident._id}
                    className="align-top transition hover:bg-slate-800/30"
                  >
                    <td className="px-5 py-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center rounded-md border px-2 py-0.5 font-mono text-xs font-semibold ${
                          SEVERITY_STYLES[incident.severity] || SEVERITY_STYLES.P2
                        }`}
                      >
                        {incident.severity}
                      </span>
                    </td>

                    <td className="max-w-md px-5 py-4">
                      <div className="font-medium text-slate-100">{incident.title}</div>
                      <p className="mt-1 text-xs leading-relaxed text-slate-400">
                        {incident.description}
                      </p>

                      {incident.resolutionNote && !isEditing && (
                        <div className="mt-2 flex items-start gap-1.5 rounded-md border border-slate-800 bg-slate-950/70 px-2.5 py-1.5 text-xs text-slate-300">
                          <FileText className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                          <span>{incident.resolutionNote}</span>
                        </div>
                      )}

                      {isEditing && (
                        <div className="mt-3 space-y-2.5 rounded-lg border border-slate-700 bg-slate-950 p-3">
                          <div className="flex flex-wrap items-center gap-2">
                            <label className="text-xs font-medium text-slate-300">
                              Status:
                            </label>
                            <select
                              value={draftStatus}
                              onChange={(e) => setDraftStatus(e.target.value)}
                              disabled={isSaving}
                              className="rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs text-slate-100 outline-none focus:border-sky-500"
                            >
                              {INCIDENT_STATUSES.map((statusOption) => (
                                <option key={statusOption} value={statusOption}>
                                  {statusOption}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div>
                            <label className="block text-xs font-medium text-slate-300">
                              Resolution / Triage Note
                            </label>
                            <textarea
                              rows={2}
                              value={draftNote}
                              onChange={(e) => setDraftNote(e.target.value)}
                              disabled={isSaving}
                              placeholder="Document root cause, mitigation, or next steps..."
                              className="mt-1 w-full rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-100 placeholder-slate-500 outline-none focus:border-sky-500"
                            />
                          </div>

                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={closeEditor}
                              disabled={isSaving}
                              className="rounded-md border border-slate-700 px-2.5 py-1 text-xs text-slate-300 hover:bg-slate-800"
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              onClick={() => handleSave(incident._id)}
                              disabled={isSaving}
                              className="inline-flex items-center gap-1.5 rounded-md bg-sky-600 px-3 py-1 text-xs font-semibold text-white hover:bg-sky-500 disabled:opacity-60"
                            >
                              {isSaving && <Loader2 className="h-3 w-3 animate-spin" />}
                              Save Update
                            </button>
                          </div>
                        </div>
                      )}
                    </td>

                    <td className="px-5 py-4 whitespace-nowrap">
                      <span className="rounded-md border border-slate-700/80 bg-slate-950 px-2.5 py-1 text-xs font-medium text-slate-200">
                        {serviceName}
                      </span>
                    </td>

                    <td className="px-5 py-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                          INCIDENT_STATUS_STYLES[incident.status] ||
                          INCIDENT_STATUS_STYLES.Open
                        }`}
                      >
                        {incident.status === 'Resolved' ? (
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        ) : (
                          <Clock className="h-3.5 w-3.5" />
                        )}
                        {incident.status}
                      </span>
                    </td>

                    <td className="px-5 py-4 whitespace-nowrap text-xs text-slate-400">
                      <div>Opened: {formatDateTime(incident.createdAt)}</div>
                      {incident.resolvedAt && (
                        <div className="mt-0.5 text-emerald-400">
                          Resolved: {formatDateTime(incident.resolvedAt)}
                          {duration ? ` (${duration})` : ''}
                        </div>
                      )}
                    </td>

                    <td className="px-5 py-4 text-right whitespace-nowrap">
                      {!isEditing && (
                        <button
                          type="button"
                          onClick={() => openEditor(incident)}
                          className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-sky-500/50 hover:bg-slate-800 hover:text-sky-300"
                        >
                          {incident.status === 'Resolved' ? 'Edit Note' : 'Triage / Resolve'}
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
