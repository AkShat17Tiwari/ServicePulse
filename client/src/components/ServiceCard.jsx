import { useState } from 'react';
import { ExternalLink, Trash2, User, Loader2 } from 'lucide-react';

const STATUS_STYLES = {
  Operational: {
    badge: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
    dot: 'bg-emerald-400',
    borderAccent: 'hover:border-emerald-500/40',
  },
  Degraded: {
    badge: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
    dot: 'bg-amber-400 animate-pulse',
    borderAccent: 'border-amber-500/30 hover:border-amber-500/50',
  },
  Down: {
    badge: 'border-rose-500/40 bg-rose-500/15 text-rose-300',
    dot: 'bg-rose-500 animate-pulse',
    borderAccent: 'border-rose-500/40 hover:border-rose-500/60',
  },
};

const SERVICE_STATUSES = ['Operational', 'Degraded', 'Down'];

export default function ServiceCard({
  service,
  openIncidentCount = 0,
  onStatusChange,
  onDelete,
}) {
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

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

  return (
    <article
      className={`flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-900/80 p-4 shadow-sm transition ${style.borderAccent}`}
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="truncate text-base font-semibold text-slate-100">
              {service.name}
            </h3>
            <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-400">
              <User className="h-3.5 w-3.5 shrink-0 text-slate-500" />
              <span className="truncate">{service.owner}</span>
            </div>
          </div>

          <span
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${style.badge}`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
            {service.status}
          </span>
        </div>

        <a
          href={service.url}
          target="_blank"
          rel="noreferrer"
          className="mt-3 inline-flex max-w-full items-center gap-1.5 rounded-md bg-slate-950/70 px-2.5 py-1.5 font-mono text-xs text-sky-400 transition hover:bg-slate-950 hover:text-sky-300"
        >
          <span className="truncate">{service.url}</span>
          <ExternalLink className="h-3 w-3 shrink-0" />
        </a>
      </div>

      <div className="mt-4 border-t border-slate-800/80 pt-3">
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
                className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs font-medium text-slate-200 outline-none transition focus:border-sky-500 focus:ring-1 focus:ring-sky-500 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {SERVICE_STATUSES.map((statusOption) => (
                  <option key={statusOption} value={statusOption}>
                    {statusOption}
                  </option>
                ))}
              </select>
              {updatingStatus && (
                <Loader2 className="ml-2 h-3.5 w-3.5 animate-spin text-sky-400" />
              )}
            </div>

            {openIncidentCount > 0 && (
              <span className="rounded-md border border-rose-500/30 bg-rose-500/10 px-2 py-0.5 text-[11px] font-medium text-rose-300">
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
              className="rounded-lg p-1.5 text-slate-500 transition hover:bg-rose-500/10 hover:text-rose-400"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          ) : (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={deleting}
                className="rounded-md bg-rose-600 px-2 py-1 text-[11px] font-semibold text-white transition hover:bg-rose-500 disabled:opacity-60"
              >
                {deleting ? 'Deleting...' : 'Confirm'}
              </button>
              <button
                type="button"
                onClick={() => setConfirmingDelete(false)}
                disabled={deleting}
                className="rounded-md border border-slate-700 bg-slate-800 px-2 py-1 text-[11px] text-slate-300 transition hover:bg-slate-700"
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
