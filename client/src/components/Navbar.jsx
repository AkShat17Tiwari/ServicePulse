import { Activity, Plus, AlertTriangle, RefreshCw } from 'lucide-react';

export default function Navbar({
  stats,
  isRefreshing,
  onRefresh,
  onOpenAddService,
  onOpenReportIncident,
  hasServices,
}) {
  const totalServices = stats?.totalServices ?? 0;
  const operationalServices = stats?.operationalServices ?? 0;
  const p1Incidents = stats?.p1Incidents ?? 0;

  let systemState = {
    label: 'No Services Monitored',
    dotClass: 'bg-slate-400',
    badgeClass: 'border-slate-700 bg-slate-800/80 text-slate-300',
  };

  if (totalServices > 0) {
    if (p1Incidents > 0 || operationalServices === 0) {
      systemState = {
        label: 'Active Outage',
        dotClass: 'bg-rose-500 animate-pulse',
        badgeClass: 'border-rose-500/30 bg-rose-500/10 text-rose-300',
      };
    } else if (operationalServices < totalServices) {
      systemState = {
        label: 'Partial Degradation',
        dotClass: 'bg-amber-400 animate-pulse',
        badgeClass: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
      };
    } else {
      systemState = {
        label: 'All Systems Operational',
        dotClass: 'bg-emerald-400',
        badgeClass: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
      };
    }
  }

  return (
    <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-slate-950/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-sky-500/30 bg-sky-500/10 text-sky-400 shadow-sm shadow-sky-500/10">
            <Activity className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-lg font-semibold tracking-tight text-slate-100">
                ServicePulse
              </h1>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${systemState.badgeClass}`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${systemState.dotClass}`} />
                {systemState.label}
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Cloud Service Health &amp; Incident Command
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onRefresh}
            disabled={isRefreshing}
            title="Refresh dashboard data"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-medium text-slate-300 transition hover:border-slate-600 hover:bg-slate-800 hover:text-slate-100 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Refresh</span>
          </button>

          <button
            type="button"
            onClick={onOpenAddService}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-medium text-slate-100 transition hover:border-slate-600 hover:bg-slate-800"
          >
            <Plus className="h-4 w-4 text-sky-400" />
            Add Service
          </button>

          <button
            type="button"
            onClick={onOpenReportIncident}
            disabled={!hasServices}
            title={
              hasServices
                ? 'Report a new service incident'
                : 'Add a service before reporting an incident'
            }
            className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm shadow-rose-950/50 transition hover:bg-rose-500 disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-500"
          >
            <AlertTriangle className="h-4 w-4" />
            Report Incident
          </button>
        </div>
      </div>
    </header>
  );
}
