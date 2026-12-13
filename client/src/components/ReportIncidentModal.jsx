import { useEffect, useState } from 'react';
import { X, AlertTriangle, Loader2, AlertCircle } from 'lucide-react';
import { extractApiError } from '../api/axios';

const SEVERITY_OPTIONS = [
  {
    value: 'P1',
    title: 'P1 — Critical',
    subtitle: 'Service Down',
    activeClass:
      'border-rose-400 bg-rose-50 text-rose-800 dark:border-rose-500/60 dark:bg-rose-500/15 dark:text-rose-100',
    badgeClass: 'text-rose-700 dark:text-rose-300',
  },
  {
    value: 'P2',
    title: 'P2 — Major',
    subtitle: 'Degraded Perf',
    activeClass:
      'border-amber-400 bg-amber-50 text-amber-800 dark:border-amber-400/55 dark:bg-amber-400/12 dark:text-amber-100',
    badgeClass: 'text-amber-700 dark:text-amber-300',
  },
  {
    value: 'P3',
    title: 'P3 — Minor',
    subtitle: 'Low Impact',
    activeClass:
      'border-blue-400 bg-blue-50 text-blue-800 dark:border-blue-400/55 dark:bg-blue-500/15 dark:text-blue-100',
    badgeClass: 'text-[#2563EB] dark:text-[#60A5FA]',
  },
];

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
    if (!isOpen) return;
    setForm({
      serviceId: services[0]?._id || '',
      severity: 'P2',
      title: '',
      description: '',
    });
    setErrorState(null);
    // Only reset form fields when the modal opens, not when submitting or services update.
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-md dark:bg-[#02050d]/80"
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="report-incident-title"
        className="navy-panel animate-modal-in w-full max-w-lg overflow-hidden rounded-2xl"
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-blue-500/15">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-rose-200 bg-rose-50 text-rose-600 dark:border-rose-500/35 dark:bg-rose-500/15 dark:text-rose-400">
              <AlertTriangle className="h-4 w-4" />
            </span>
            <div>
              <h2
                id="report-incident-title"
                className="text-sm font-semibold text-slate-900 dark:text-[#F8FAFC]"
              >
                Report New Incident
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-[#94A3B8]">
                Link telemetry symptoms to an affected service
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
              htmlFor="incident-service"
              className="block text-xs font-medium text-slate-600 dark:text-[#94A3B8]"
            >
              Affected Service
            </label>
            <select
              id="incident-service"
              name="serviceId"
              required
              value={form.serviceId}
              onChange={handleChange}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:bg-white dark:border-blue-500/20 dark:bg-[#050914]/80 dark:text-[#F8FAFC] dark:focus:border-blue-400/60"
            >
              {services.map((service) => (
                <option
                  key={service._id}
                  value={service._id}
                  className="bg-white text-slate-900 dark:bg-[#0B1429] dark:text-[#F8FAFC]"
                >
                  {service.name} ({service.status})
                </option>
              ))}
            </select>
          </div>

          <div>
            <span className="block text-xs font-medium text-slate-600 dark:text-[#94A3B8]">
              Severity Level
            </span>
            <div className="mt-1.5 grid grid-cols-3 gap-2.5">
              {SEVERITY_OPTIONS.map((option) => {
                const selected = form.severity === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setForm((prev) => ({ ...prev, severity: option.value }))}
                    className={`rounded-xl border px-3 py-2.5 text-left transition ${
                      selected
                        ? option.activeClass
                        : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-blue-400/40 hover:text-slate-900 dark:border-blue-500/15 dark:bg-[#050914]/65 dark:text-[#94A3B8] dark:hover:border-blue-500/30 dark:hover:text-[#F8FAFC]'
                    }`}
                  >
                    <div
                      className={`font-mono text-xs font-semibold ${
                        selected ? option.badgeClass : 'text-slate-900 dark:text-[#F8FAFC]'
                      }`}
                    >
                      {option.title}
                    </div>
                    <div className="mt-0.5 text-[11px] opacity-80">{option.subtitle}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {form.severity === 'P1' && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800 dark:border-rose-500/35 dark:bg-rose-500/10 dark:text-rose-200">
              Reporting a <strong>P1</strong> incident automatically escalates the linked
              service status to <strong>Down</strong>.
            </div>
          )}

          <div>
            <label
              htmlFor="incident-title"
              className="block text-xs font-medium text-slate-600 dark:text-[#94A3B8]"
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
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:border-blue-500 focus:bg-white dark:border-blue-500/20 dark:bg-[#050914]/80 dark:text-[#F8FAFC] dark:placeholder-[#94A3B8]/60 dark:focus:border-blue-400/60"
            />
          </div>

          <div>
            <label
              htmlFor="incident-description"
              className="block text-xs font-medium text-slate-600 dark:text-[#94A3B8]"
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
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:border-blue-500 focus:bg-white dark:border-blue-500/20 dark:bg-[#050914]/80 dark:text-[#F8FAFC] dark:placeholder-[#94A3B8]/60 dark:focus:border-blue-400/60"
            />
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
              disabled={submitting || !form.serviceId}
              className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white shadow-[0_6px_16px_-4px_rgba(37,99,235,0.45)] transition hover:bg-[#3B82F6] disabled:opacity-60 dark:shadow-[0_8px_20px_-6px_rgba(37,99,235,0.8)]"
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
