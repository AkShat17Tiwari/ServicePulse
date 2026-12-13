import { useEffect, useState } from 'react';
import { X, Server, Loader2, AlertCircle } from 'lucide-react';
import { extractApiError } from '../api/axios';

const INITIAL_FORM = {
  name: '',
  url: '',
  owner: '',
  status: 'Operational',
};

export default function AddServiceModal({ isOpen, onClose, onSubmit }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [errorState, setErrorState] = useState(null);

  useEffect(() => {
    if (!isOpen) return undefined;
    setForm(INITIAL_FORM);
    setErrorState(null);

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
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-service-title"
        className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-sky-500/30 bg-sky-500/10 text-sky-400">
              <Server className="h-4 w-4" />
            </span>
            <h2 id="add-service-title" className="text-base font-semibold text-slate-100">
              Register Cloud Service
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          {errorState && (
            <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-200">
              <div className="flex items-center gap-2 font-medium">
                <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
                <span>{errorState.message}</span>
              </div>
              {errorState.errors.length > 0 && (
                <ul className="mt-1.5 list-disc space-y-0.5 pl-6 text-rose-300">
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
              className="block text-xs font-medium text-slate-300"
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
              className="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 placeholder-slate-500 outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500"
            />
          </div>

          <div>
            <label
              htmlFor="service-url"
              className="block text-xs font-medium text-slate-300"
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
              className="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-sm text-slate-100 placeholder-slate-500 outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="service-owner"
                className="block text-xs font-medium text-slate-300"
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
                className="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 placeholder-slate-500 outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500"
              />
            </div>

            <div>
              <label
                htmlFor="service-status"
                className="block text-xs font-medium text-slate-300"
              >
                Initial Status
              </label>
              <select
                id="service-status"
                name="status"
                value={form.status}
                onChange={handleChange}
                className="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500"
              >
                <option value="Operational">Operational</option>
                <option value="Degraded">Degraded</option>
                <option value="Down">Down</option>
              </select>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-slate-800 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-lg border border-slate-700 px-4 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-sky-500 disabled:opacity-60"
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
