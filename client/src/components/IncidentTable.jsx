import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  FileText,
  Loader2,
  X,
  AlertOctagon,
} from 'lucide-react';
import { slidePill } from '../utils/slidePill';

const SEVERITY_STYLES = {
  P1: {
    badge:
      'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/45 dark:bg-rose-500/15 dark:text-rose-200',
    rail: 'bg-rose-500',
  },
  P2: {
    badge:
      'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-400/40 dark:bg-amber-400/15 dark:text-amber-200',
    rail: 'bg-amber-400',
  },
  P3: {
    badge:
      'border-blue-200 bg-blue-50 text-[#2563EB] dark:border-blue-400/35 dark:bg-blue-500/15 dark:text-[#60A5FA]',
    rail: 'bg-[#3B82F6]',
  },
};

const INCIDENT_STATUS_STYLES = {
  Open: 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/35 dark:bg-rose-500/10 dark:text-rose-200',
  Investigating:
    'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-400/35 dark:bg-amber-400/10 dark:text-amber-200',
  Resolved:
    'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-[#34D399]',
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

  const statusGroupRef = useRef(null);
  const statusPillRef = useRef(null);
  const statusBtnRefs = useRef({});
  const statusPrevBoxRef = useRef(null);
  const statusMountedRef = useRef(false);

  const sevGroupRef = useRef(null);
  const sevPillRef = useRef(null);
  const sevBtnRefs = useRef({});
  const sevPrevBoxRef = useRef(null);
  const sevMountedRef = useRef(false);

  const hasActiveFilters = Boolean(statusFilter || severityFilter);

  useLayoutEffect(() => {
    const key = statusFilter || '__all__';
    slidePill(
      statusPillRef.current,
      statusGroupRef.current,
      statusBtnRefs.current[key],
      statusPrevBoxRef,
      'horizontal',
      statusMountedRef.current
    );
    statusMountedRef.current = true;
  }, [statusFilter]);

  useLayoutEffect(() => {
    const key = severityFilter || '__all__';
    slidePill(
      sevPillRef.current,
      sevGroupRef.current,
      sevBtnRefs.current[key],
      sevPrevBoxRef,
      'horizontal',
      sevMountedRef.current
    );
    sevMountedRef.current = true;
  }, [severityFilter]);

  useEffect(() => {
    const onResize = () => {
      slidePill(
        statusPillRef.current,
        statusGroupRef.current,
        statusBtnRefs.current[statusFilter || '__all__'],
        statusPrevBoxRef,
        'horizontal',
        false
      );
      slidePill(
        sevPillRef.current,
        sevGroupRef.current,
        sevBtnRefs.current[severityFilter || '__all__'],
        sevPrevBoxRef,
        'horizontal',
        false
      );
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [statusFilter, severityFilter]);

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
    <section data-stagger className="navy-panel overflow-hidden rounded-2xl">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200/90 px-5 py-4 dark:border-blue-500/15">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-[#F8FAFC]">
              Incident Log
            </h2>
            <span className="rounded-md border border-blue-200 bg-blue-50 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[#2563EB] tabular-nums dark:border-blue-500/20 dark:bg-blue-500/10 dark:text-[#60A5FA]">
              {incidents.length}
            </span>
          </div>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-[#94A3B8]">
            Track triage progress, resolution notes, and automatic service recovery
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Status Filter with GSAP slidePill */}
          <div
            ref={statusGroupRef}
            role="group"
            aria-label="Filter incidents by status"
            className="relative inline-flex items-center rounded-xl border border-slate-200 bg-slate-100/90 p-1 dark:border-blue-500/15 dark:bg-[#050914]/75"
          >
            <div
              ref={statusPillRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-lg border border-blue-500/35 bg-white shadow-sm dark:border-blue-400/40 dark:bg-[#2563EB]/30 dark:shadow-[0_0_16px_-4px_rgba(59,130,246,0.65)]"
            />
            {['', ...INCIDENT_STATUSES].map((status) => {
              const key = status || '__all__';
              const active = statusFilter === status;
              return (
                <button
                  key={key}
                  ref={(el) => {
                    statusBtnRefs.current[key] = el;
                  }}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onStatusFilterChange(status)}
                  className={`relative z-10 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                    active
                      ? 'text-[#2563EB] dark:text-[#F8FAFC]'
                      : 'text-slate-500 hover:text-slate-900 dark:text-[#94A3B8] dark:hover:text-[#F8FAFC]'
                  }`}
                >
                  {status || 'All'}
                </button>
              );
            })}
          </div>

          {/* Severity Filter with GSAP slidePill */}
          <div
            ref={sevGroupRef}
            role="group"
            aria-label="Filter incidents by severity"
            className="relative inline-flex items-center rounded-xl border border-slate-200 bg-slate-100/90 p-1 dark:border-blue-500/15 dark:bg-[#050914]/75"
          >
            <div
              ref={sevPillRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-lg border border-blue-500/35 bg-white shadow-sm dark:border-blue-400/40 dark:bg-[#2563EB]/30 dark:shadow-[0_0_16px_-4px_rgba(59,130,246,0.65)]"
            />
            {['', ...INCIDENT_SEVERITIES].map((severity) => {
              const key = severity || '__all__';
              const active = severityFilter === severity;
              return (
                <button
                  key={key}
                  ref={(el) => {
                    sevBtnRefs.current[key] = el;
                  }}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onSeverityFilterChange(severity)}
                  className={`relative z-10 rounded-lg px-2.5 py-1 font-mono text-xs font-medium transition-colors ${
                    active
                      ? 'text-[#2563EB] dark:text-[#F8FAFC]'
                      : 'text-slate-500 hover:text-slate-900 dark:text-[#94A3B8] dark:hover:text-[#F8FAFC]'
                  }`}
                >
                  {severity || 'All'}
                </button>
              );
            })}
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={onClearFilters}
              className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-600 transition hover:border-blue-400 hover:text-slate-900 dark:border-blue-500/20 dark:bg-[#050914]/80 dark:text-[#94A3B8] dark:hover:border-blue-400/35 dark:hover:text-[#F8FAFC]"
            >
              <X className="h-3.5 w-3.5" />
              Clear
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="space-y-3 p-5">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="h-14 animate-pulse rounded-xl border border-slate-200 bg-slate-100 dark:border-blue-500/10 dark:bg-[#050914]/60"
            />
          ))}
        </div>
      ) : incidents.length === 0 ? (
        <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-200 bg-slate-100 text-slate-500 dark:border-blue-500/20 dark:bg-[#050914]/70 dark:text-[#94A3B8]">
            <AlertOctagon className="h-6 w-6" />
          </div>
          <h3 className="mt-3 text-sm font-semibold text-slate-900 dark:text-[#F8FAFC]">
            {hasActiveFilters ? 'No incidents match your filters' : 'No incidents reported'}
          </h3>
          <p className="mt-1 max-w-sm text-xs text-slate-500 dark:text-[#94A3B8]">
            {hasActiveFilters
              ? 'Try clearing or adjusting your status and severity filters.'
              : 'Your monitored services have no recorded incidents yet.'}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200/90 bg-slate-50/90 text-[11px] uppercase tracking-wider text-slate-500 dark:border-blue-500/15 dark:bg-[#050914]/55 dark:text-[#94A3B8]">
                <th className="py-3 pr-4 pl-5 font-medium">Severity</th>
                <th className="px-4 py-3 font-medium">Incident</th>
                <th className="px-4 py-3 font-medium">Service</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Timeline</th>
                <th className="py-3 pr-5 pl-4 text-right font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/80 tabular-nums dark:divide-blue-500/10">
              {incidents.map((incident) => {
                const isEditing = editingId === incident._id;
                const isSaving = savingId === incident._id;
                const serviceName = incident.serviceId?.name || 'Unknown Service';
                const duration = formatDuration(incident.createdAt, incident.resolvedAt);
                const sevStyle = SEVERITY_STYLES[incident.severity] || SEVERITY_STYLES.P2;

                return (
                  <tr
                    key={incident._id}
                    className="group relative align-top transition-colors hover:bg-blue-50/60 dark:hover:bg-blue-500/[0.05]"
                  >
                    <td className="relative py-4 pr-4 pl-5 whitespace-nowrap">
                      <span
                        className={`absolute inset-y-2 left-0 w-[3px] rounded-r-full opacity-80 transition-opacity group-hover:opacity-100 ${sevStyle.rail}`}
                        aria-hidden="true"
                      />
                      <span
                        className={`inline-flex items-center rounded-md border px-2 py-0.5 font-mono text-xs font-semibold ${sevStyle.badge}`}
                      >
                        {incident.severity}
                      </span>
                    </td>

                    <td className="max-w-md px-4 py-4">
                      <div className="text-[13px] font-medium text-slate-900 dark:text-[#F8FAFC]">
                        {incident.title}
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-[#94A3B8]">
                        {incident.description}
                      </p>

                      {incident.resolutionNote && !isEditing && (
                        <div className="mt-2.5 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50/75 px-3 py-2 text-xs text-slate-700 dark:border-emerald-500/20 dark:bg-emerald-500/[0.06] dark:text-slate-200">
                          <FileText className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-[#34D399]" />
                          <span>{incident.resolutionNote}</span>
                        </div>
                      )}

                      {isEditing && (
                        <div className="mt-3 space-y-3 rounded-xl border border-blue-200 bg-slate-50 p-3.5 shadow-sm dark:border-blue-500/25 dark:bg-[#050914]/85 dark:shadow-lg">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-[#94A3B8]">
                              Update Status
                            </span>
                            <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5 dark:border-blue-500/20 dark:bg-[#0B1429]/80">
                              {INCIDENT_STATUSES.map((statusOption) => (
                                <button
                                  key={statusOption}
                                  type="button"
                                  disabled={isSaving}
                                  onClick={() => setDraftStatus(statusOption)}
                                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
                                    draftStatus === statusOption
                                      ? 'bg-[#2563EB] text-white'
                                      : 'text-slate-500 hover:text-slate-900 dark:text-[#94A3B8] dark:hover:text-[#F8FAFC]'
                                  }`}
                                >
                                  {statusOption}
                                </button>
                              ))}
                            </div>
                          </div>

                          <div>
                            <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-[#94A3B8]">
                              Resolution / Triage Note
                            </label>
                            <textarea
                              rows={2}
                              value={draftNote}
                              onChange={(e) => setDraftNote(e.target.value)}
                              disabled={isSaving}
                              placeholder="Document root cause, mitigation, or next steps..."
                              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 placeholder-slate-400 outline-none focus:border-blue-500 dark:border-blue-500/20 dark:bg-[#0B1429]/80 dark:text-[#F8FAFC] dark:placeholder-[#94A3B8]/60 dark:focus:border-blue-400/60"
                            />
                          </div>

                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={closeEditor}
                              disabled={isSaving}
                              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-600 transition hover:text-slate-900 dark:border-blue-500/20 dark:bg-transparent dark:text-[#94A3B8] dark:hover:text-[#F8FAFC]"
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              onClick={() => handleSave(incident._id)}
                              disabled={isSaving}
                              className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-[#3B82F6] disabled:opacity-60"
                            >
                              {isSaving && <Loader2 className="h-3 w-3 animate-spin" />}
                              Save Update
                            </button>
                          </div>
                        </div>
                      )}
                    </td>

                    <td className="px-4 py-4 whitespace-nowrap">
                      <span className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-100/80 px-2.5 py-1 text-xs font-medium text-slate-800 dark:border-blue-500/20 dark:bg-[#050914]/70 dark:text-[#F8FAFC]">
                        {serviceName}
                      </span>
                    </td>

                    <td className="px-4 py-4 whitespace-nowrap">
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

                    <td className="px-4 py-4 whitespace-nowrap font-mono text-[11.5px] text-slate-500 dark:text-[#94A3B8]">
                      <div>Opened: {formatDateTime(incident.createdAt)}</div>
                      {incident.resolvedAt && (
                        <div className="mt-1 text-emerald-600 dark:text-[#34D399]">
                          Resolved: {formatDateTime(incident.resolvedAt)}
                          {duration ? ` (${duration})` : ''}
                        </div>
                      )}
                    </td>

                    <td className="py-4 pr-5 pl-4 text-right whitespace-nowrap">
                      {!isEditing && (
                        <button
                          type="button"
                          onClick={() => openEditor(incident)}
                          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:border-blue-400 hover:bg-blue-50 hover:text-[#2563EB] dark:border-blue-500/20 dark:bg-[#050914]/75 dark:text-[#F8FAFC] dark:hover:border-blue-400/45 dark:hover:bg-blue-500/15 dark:hover:text-blue-200"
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
