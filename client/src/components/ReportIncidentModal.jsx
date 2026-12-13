import { useEffect, useState } from 'react';
import { X, AlertTriangle, Loader2, AlertCircle } from 'lucide-react';
import { extractApiError } from '../api/axios';

export default function ReportIncidentModal({
  isOpen,
  services,
  onClose,
  onSubmit,
}) {
  const [form, setForm] = useState({
    serviceId: '',
    severity: 'P2',
    title: '',
    description: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [errorState, setErrorState] = useState(null);

  useEffect(() => {
    if (!isOpen) return undefined;
    setForm({
      serviceId: services[0]?._id || '',
      severity: 'P2',
      title: '',
      description: '',
    });
    setErrorState(null);

    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !submitting) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, services, submitting, onClose]);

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
        serviceId: form.serviceId,
        severity: form.severity,
        title: form.title.trim(),
        description: form.description.trim(),
      });
      onClose();
    } catch (error) {
      setErrorState(extractApiError(error, 'Failed to report incident'));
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
        aria-labelledby="report-incident-title"
        className="w-full max-w-lg rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-rose-500/30 bg-rose-500/10 text-rose-400">
              <AlertTriangle className="h-4 w-4" />
            </span>
            <h2
              id="report-incident-title"
              className="text-base font-semibold text-slate-100"
            >
              Report New Incident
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

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="incident-service"
                className="block text-xs font-medium text-slate-300"
              >
                Affected Service
              </label>
              <select
                id="incident-service"
                name="serviceId"
                required
                value={form.serviceId}
                onChange={handleChange}
                className="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500"
              >
                {services.map((service) => (
                  <option key={service._id} value={service._id}>
                    {service.name} ({service.status})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="incident-severity"
                className="block text-xs font-medium text-slate-300"
              >
                Severity
              </label>
              <select
                id="incident-severity"
                name="severity"
                value={form.severity}
                onChange={handleChange}
                className="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500"
              >
                <option value="P1">P1 — Critical Outage</option>
                <option value="P2">P2 — Major Degradation</option>
                <option value="P3">P3 — Minor / Low Impact</option>
              </select>
            </div>
          </div>

          {form.severity === 'P1' && (
            <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
              Reporting a <strong>P1</strong> incident automatically marks the linked
              service status as <strong>Down</strong>.
            </div>
          )}

          <div>
            <label
              htmlFor="incident-title"
              className="block text-xs font-medium text-slate-300"
            >
              Incident Title
            </label>
            <input
              id="incident-title"
              name="title"
              type="text"
              required
              minLength={3}
              value={form.title}
              onChange={handleChange}
              placeholder="e.g. Elevated 5xx errors on checkout endpoint"
              className="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 placeholder-slate-500 outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500"
            />
          </div>

          <div>
            <label
              htmlFor="incident-description"
              className="block text-xs font-medium text-slate-300"
            >
              Description &amp; Impact
            </label>
            <textarea
              id="incident-description"
              name="description"
              rows={3}
              required
              minLength={5}
              value={form.description}
              onChange={handleChange}
              placeholder="Describe observed symptoms, affected regions, and initial telemetry..."
              className="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 placeholder-slate-500 outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500"
            />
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
              disabled={submitting || !form.serviceId}
              className="inline-flex items-center gap-2 rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-rose-500 disabled:opacity-60"
            >
              {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Submit Incident
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
