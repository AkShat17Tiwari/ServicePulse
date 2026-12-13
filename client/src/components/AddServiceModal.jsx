import { useEffect, useState } from 'react';
import { X, Server, Loader2, AlertCircle } from 'lucide-react';
import { extractApiError } from '../api/axios';

const INITIAL_FORM = {
  name: '',
  url: '',
  owner: '',
  status: 'Operational',
};

const STATUS_CHOICES = [
  {
    value: 'Operational',
    dot: 'bg-[#10B981]',
    active:
      'border-emerald-500/50 bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-[#34D399]',
  },
  {
    value: 'Degraded',
    dot: 'bg-amber-400',
    active:
      'border-amber-400/60 bg-amber-50 text-amber-700 dark:bg-amber-400/10 dark:text-amber-200',
  },
  {
    value: 'Down',
    dot: 'bg-rose-500',
    active:
      'border-rose-500/55 bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-200',
  },
];

export default function AddServiceModal({ isOpen, onClose, onSubmit }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [errorState, setErrorState] = useState(null);

  useEffect(() => {
    if (!isOpen) return;
    setForm(INITIAL_FORM);
    setErrorState(null);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !submitting) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, submitting, onClose]);

  if (!isOpen) return null;

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrorState(null);
    setSubmitting(true);

    try {
      await onSubmit({
        name: form.name.trim(),
        url: form.url.trim(),
        owner: form.owner.trim(),
        status: form.status,
      });
      onClose();
    } catch (error) {
      setErrorState(extractApiError(error, 'Failed to add service'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-md dark:bg-[#02050d]/80"
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-service-title"
        className="navy-panel animate-modal-in w-full max-w-md overflow-hidden rounded-2xl"
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-blue-500/15">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-blue-200 bg-blue-50 text-[#2563EB] dark:border-blue-500/30 dark:bg-blue-500/15 dark:text-[#60A5FA]">
              <Server className="h-4 w-4" />
            </span>
            <div>
              <h2 id="add-service-title" className="text-sm font-semibold text-slate-900 dark:text-[#F8FAFC]">
                Register Cloud Service
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-[#94A3B8]">
                Add an endpoint to the live telemetry grid
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-900 dark:text-[#94A3B8] dark:hover:bg-blue-500/10 dark:hover:text-[#F8FAFC]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          {errorState && (
            <div className="rounded-xl border border-rose-300 bg-rose-50 p-3 text-xs text-rose-800 dark:border-rose-500/40 dark:bg-rose-500/10 dark:text-rose-200">
              <div className="flex items-center gap-2 font-medium">
                <AlertCircle className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
                <span>{errorState.message}</span>
              </div>
              {errorState.errors.length > 0 && (
                <ul className="mt-1.5 list-disc space-y-0.5 pl-6 text-rose-700 dark:text-rose-300">
                  {errorState.errors.map((err, idx) => (
                    <li key={idx}>{err.message}</li>
                  ))}
                </ul>
              )}
            </div>
          )}

          <div>
            <label
              htmlFor="service-name"
              className="block text-xs font-medium text-slate-600 dark:text-[#94A3B8]"
            >
              Service Name
            </label>
            <input
              id="service-name"
              name="name"
              type="text"
              required
              minLength={2}
              value={form.name}
              onChange={handleChange}
              placeholder="e.g. Payments API"
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:border-blue-500 focus:bg-white dark:border-blue-500/20 dark:bg-[#050914]/80 dark:text-[#F8FAFC] dark:placeholder-[#94A3B8]/60 dark:focus:border-blue-400/60"
            />
          </div>

          <div>
            <label
              htmlFor="service-url"
              className="block text-xs font-medium text-slate-600 dark:text-[#94A3B8]"
            >
              Health Check / Endpoint URL
            </label>
            <input
              id="service-url"
              name="url"
              type="url"
              required
              value={form.url}
              onChange={handleChange}
              placeholder="https://api.example.com/health"
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 font-mono text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:border-blue-500 focus:bg-white dark:border-blue-500/20 dark:bg-[#050914]/80 dark:text-[#F8FAFC] dark:placeholder-[#94A3B8]/60 dark:focus:border-blue-400/60"
            />
          </div>

          <div>
            <label
              htmlFor="service-owner"
              className="block text-xs font-medium text-slate-600 dark:text-[#94A3B8]"
            >
              Owning Team / Lead
            </label>
            <input
              id="service-owner"
              name="owner"
              type="text"
              required
              minLength={2}
              value={form.owner}
              onChange={handleChange}
              placeholder="e.g. Core Platform"
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:border-blue-500 focus:bg-white dark:border-blue-500/20 dark:bg-[#050914]/80 dark:text-[#F8FAFC] dark:placeholder-[#94A3B8]/60 dark:focus:border-blue-400/60"
            />
          </div>

          <div>
            <span className="block text-xs font-medium text-slate-600 dark:text-[#94A3B8]">
              Initial Status
            </span>
            <div className="mt-1.5 grid grid-cols-3 gap-2">
              {STATUS_CHOICES.map((option) => {
                const selected = form.status === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setForm((prev) => ({ ...prev, status: option.value }))}
                    className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition ${
                      selected
                        ? option.active
                        : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-blue-400/40 hover:text-slate-900 dark:border-blue-500/15 dark:bg-[#050914]/65 dark:text-[#94A3B8] dark:hover:border-blue-500/30 dark:hover:text-[#F8FAFC]'
                    }`}
                  >
                    <span className={`h-1.5 w-1.5 rounded-full ${option.dot}`} />
                    {option.value}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-slate-200 pt-4 dark:border-blue-500/15">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-medium text-slate-600 transition hover:text-slate-900 dark:border-blue-500/20 dark:text-[#94A3B8] dark:hover:text-[#F8FAFC]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white shadow-[0_6px_16px_-4px_rgba(37,99,235,0.45)] transition hover:bg-[#3B82F6] disabled:opacity-60 dark:shadow-[0_8px_20px_-6px_rgba(37,99,235,0.8)]"
            >
              {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Create Service
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
