import { useState } from 'react';
import { ExternalLink, Trash2, User, Loader2, Copy, Check } from 'lucide-react';
import { updateGlassSpotlight } from '../utils/slidePill';

const STATUS_STYLES = {
  Operational: {
    badge:
      'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-[#34D399]',
    dot: 'bg-[#10B981]',
    topGlow: 'from-[#10B981]/80 via-[#3B82F6]/30 to-transparent',
    monogram:
      'border-blue-200 bg-blue-50 text-[#2563EB] dark:border-blue-500/30 dark:bg-blue-500/15 dark:text-[#60A5FA]',
  },
  Degraded: {
    badge:
      'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-400/35 dark:bg-amber-400/10 dark:text-amber-200',
    dot: 'bg-amber-500 animate-pulse dark:bg-amber-400',
    topGlow: 'from-amber-400/80 via-amber-400/25 to-transparent',
    monogram:
      'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-400/35 dark:bg-amber-400/10 dark:text-amber-300',
  },
  Down: {
    badge:
      'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/45 dark:bg-rose-500/15 dark:text-rose-200',
    dot: 'bg-rose-500 animate-pulse',
    topGlow: 'from-rose-500/85 via-rose-500/30 to-transparent',
    monogram:
      'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/40 dark:bg-rose-500/15 dark:text-rose-300',
  },
};

const SERVICE_STATUSES = ['Operational', 'Degraded', 'Down'];

function getInitials(name = '') {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return 'SV';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

function SignalStrip({ status, openIncidentCount }) {
  const sliceCount = 24;

  return (
    <div
      className="mt-3 flex items-center gap-[3px]"
      title={`Current posture: ${status}${openIncidentCount > 0 ? ` (${openIncidentCount} active)` : ''}`}
      aria-hidden="true"
    >
      {Array.from({ length: sliceCount }).map((_, idx) => {
        let color = 'bg-[#3B82F6]/65';

        if (status === 'Operational') {
          color = idx >= sliceCount - 4 ? 'bg-[#10B981]/85' : 'bg-[#3B82F6]/60 dark:bg-[#3B82F6]/60';
        } else if (status === 'Degraded') {
          color = idx >= sliceCount - 4 ? 'bg-amber-400/90' : idx % 7 === 0 ? 'bg-amber-400/50' : 'bg-[#3B82F6]/45';
        } else if (status === 'Down') {
          color = idx >= sliceCount - 5 ? 'bg-rose-500' : idx >= sliceCount - 8 ? 'bg-amber-400/75' : 'bg-[#3B82F6]/35';
        }

        if (status === 'Operational' && openIncidentCount > 0 && idx === sliceCount - 1) {
          color = 'bg-amber-400/90';
        }

        return (
          <span
            key={idx}
            className={`h-2 flex-1 rounded-[2px] transition-colors duration-300 ${color}`}
          />
        );
      })}
    </div>
  );
}

export default function ServiceCard({
  service,
  openIncidentCount = 0,
  onStatusChange,
  onDelete,
}) {
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [copied, setCopied] = useState(false);

  const style = STATUS_STYLES[service.status] || STATUS_STYLES.Operational;

  const handleStatusSelect = async (event) => {
    const nextStatus = event.target.value;
    if (nextStatus === service.status) return;

    setUpdatingStatus(true);
    try {
      await onStatusChange(service._id, nextStatus);
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleConfirmDelete = async () => {
    setDeleting(true);
    try {
      await onDelete(service._id);
    } finally {
      setDeleting(false);
      setConfirmingDelete(false);
    }
  };

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(service.url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    } catch {
      // Clipboard unavailable in restricted context
    }
  };

  return (
    <article
      data-stagger
      onMouseMove={updateGlassSpotlight}
      className="navy-panel-interactive relative flex flex-col justify-between overflow-hidden rounded-2xl p-4"
    >
      <div
        className={`pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r ${style.topGlow}`}
      />

      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <div
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border text-xs font-bold tracking-wider ${style.monogram}`}
            >
              {getInitials(service.name)}
            </div>
            <div className="min-w-0">
              <h3 className="truncate text-sm font-semibold text-slate-900 dark:text-[#F8FAFC]">
                {service.name}
              </h3>
              <div className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500 dark:text-[#94A3B8]">
                <User className="h-3 w-3 shrink-0 text-slate-400 dark:text-[#94A3B8]/70" />
                <span className="truncate">{service.owner}</span>
              </div>
            </div>
          </div>

          <span
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${style.badge}`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
            {service.status}
          </span>
        </div>

        <SignalStrip status={service.status} openIncidentCount={openIncidentCount} />

        <div className="mt-3 flex items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-slate-100/80 px-3 py-2 dark:border-blue-500/15 dark:bg-[#050914]/70">
          <a
            href={service.url}
            target="_blank"
            rel="noreferrer"
            className="flex min-w-0 flex-1 items-center gap-1.5 font-mono text-[11.5px] text-[#2563EB] transition hover:text-blue-700 dark:text-[#60A5FA] dark:hover:text-blue-300"
          >
            <span className="truncate">{service.url}</span>
            <ExternalLink className="h-3 w-3 shrink-0 opacity-75" />
          </a>

          <button
            type="button"
            onClick={handleCopyUrl}
            title="Copy endpoint URL"
            className="shrink-0 rounded-md p-1 text-slate-400 transition hover:bg-blue-500/10 hover:text-slate-800 dark:text-[#94A3B8] dark:hover:bg-blue-500/15 dark:hover:text-[#F8FAFC]"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-[#34D399]" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </div>

      <div className="mt-3.5 border-t border-slate-200/80 pt-3 dark:border-blue-500/15">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <label htmlFor={`status-${service._id}`} className="sr-only">
              Status for {service.name}
            </label>
            <div className="relative flex items-center">
              <select
                id={`status-${service._id}`}
                value={service.status}
                onChange={handleStatusSelect}
                disabled={updatingStatus || deleting}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 outline-none transition hover:border-blue-400 focus:border-blue-500 disabled:cursor-not-allowed disabled:opacity-60 dark:border-blue-500/20 dark:bg-[#050914]/80 dark:text-[#F8FAFC] dark:hover:border-blue-400/40 dark:focus:border-blue-400/60"
              >
                {SERVICE_STATUSES.map((statusOption) => (
                  <option
                    key={statusOption}
                    value={statusOption}
                    className="bg-white text-slate-900 dark:bg-[#0B1429] dark:text-[#F8FAFC]"
                  >
                    {statusOption}
                  </option>
                ))}
              </select>
              {updatingStatus && (
                <Loader2 className="ml-2 h-3.5 w-3.5 animate-spin text-[#2563EB] dark:text-[#60A5FA]" />
              )}
            </div>

            {openIncidentCount > 0 && (
              <span className="rounded-full border border-rose-200 bg-rose-50 px-2 py-0.5 font-mono text-[10.5px] font-medium text-rose-700 tabular-nums dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
                {openIncidentCount} active
              </span>
            )}
          </div>

          {!confirmingDelete ? (
            <button
              type="button"
              onClick={() => setConfirmingDelete(true)}
              disabled={deleting}
              title="Delete service"
              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-500/10 hover:text-rose-600 dark:text-[#94A3B8] dark:hover:text-rose-400"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          ) : (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={deleting}
                className="rounded-lg bg-rose-600 px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-rose-500 disabled:opacity-60"
              >
                {deleting ? 'Deleting...' : 'Confirm'}
              </button>
              <button
                type="button"
                onClick={() => setConfirmingDelete(false)}
                disabled={deleting}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] text-slate-600 transition hover:text-slate-900 dark:border-blue-500/20 dark:bg-[#050914]/80 dark:text-[#94A3B8] dark:hover:text-[#F8FAFC]"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
