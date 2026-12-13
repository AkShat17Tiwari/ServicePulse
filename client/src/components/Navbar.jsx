import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Plus,
  AlertTriangle,
  RefreshCw,
  ChevronRight,
  Search,
  Command,
  Sun,
  Moon,
} from 'lucide-react';

export default function Navbar({
  activeView,
  theme,
  onToggleTheme,
  stats,
  services = [],
  incidents = [],
  searchQuery,
  onSearchChange,
  onNavigateView,
  isRefreshing,
  onRefresh,
  onOpenAddService,
  onOpenReportIncident,
  hasServices,
}) {
  const inputRef = useRef(null);
  const [searchFocused, setSearchFocused] = useState(false);

  const totalServices = stats?.totalServices ?? 0;
  const operationalServices = stats?.operationalServices ?? 0;
  const p1Incidents = stats?.p1Incidents ?? 0;

  useEffect(() => {
    const onKeyDown = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        inputRef.current?.focus();
      } else if (event.key === 'Escape' && searchFocused) {
        inputRef.current?.blur();
        setSearchFocused(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [searchFocused]);

  let systemState = {
    label: 'No Services Monitored',
    dotClass: 'bg-slate-400',
    badgeClass:
      'border-slate-200 bg-slate-100 text-slate-600 dark:border-blue-500/20 dark:bg-blue-500/10 dark:text-[#94A3B8]',
  };

  if (totalServices > 0) {
    if (p1Incidents > 0 || operationalServices === 0) {
      systemState = {
        label: 'Active Outage',
        dotClass: 'bg-rose-500 animate-pulse',
        badgeClass:
          'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/35 dark:bg-rose-500/15 dark:text-rose-200',
      };
    } else if (operationalServices < totalServices) {
      systemState = {
        label: 'Partial Degradation',
        dotClass: 'bg-amber-500 animate-pulse',
        badgeClass:
          'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-400/35 dark:bg-amber-400/10 dark:text-amber-200',
      };
    } else {
      systemState = {
        label: 'All Systems Operational',
        dotClass: 'bg-[#10B981]',
        badgeClass:
          'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-[#34D399]',
      };
    }
  }

  const breadcrumbs = useMemo(() => {
    if (activeView === 'services') return ['Monitoring', 'Services'];
    if (activeView === 'incidents') return ['Operations', 'Incidents'];
    return ['Monitoring', 'Overview'];
  }, [activeView]);

  const quickResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const matchedServices = services
      .filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          s.owner.toLowerCase().includes(q) ||
          s.url.toLowerCase().includes(q)
      )
      .slice(0, 4)
      .map((s) => ({
        id: `svc-${s._id}`,
        label: s.name,
        meta: s.status,
        view: 'services',
      }));

    const matchedIncidents = incidents
      .filter(
        (inc) =>
          inc.title.toLowerCase().includes(q) ||
          inc.description.toLowerCase().includes(q)
      )
      .slice(0, 4)
      .map((inc) => ({
        id: `inc-${inc._id}`,
        label: inc.title,
        meta: `${inc.severity} · ${inc.status}`,
        view: 'incidents',
      }));

    return [...matchedServices, ...matchedIncidents].slice(0, 6);
  }, [searchQuery, services, incidents]);

  return (
    <header className="sticky top-0 z-30 flex h-[52px] items-center justify-between gap-3 border-b border-slate-200/90 bg-white/85 px-4 backdrop-blur-xl transition-colors dark:border-blue-500/15 dark:bg-[#050914]/85 sm:px-6">
      {/* Left: Brand mark + Breadcrumb + Live Status Pill */}
      <div className="flex shrink-0 items-center gap-2.5">
        <span className="hidden text-xs font-semibold tracking-tight text-slate-900 dark:text-[#F8FAFC] sm:inline">
          ServicePulse
        </span>
        <span className="hidden h-3.5 w-px bg-slate-200 dark:bg-blue-500/20 sm:inline" />
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 whitespace-nowrap text-xs">
          {breadcrumbs.map((segment, index) => {
            const isLast = index === breadcrumbs.length - 1;
            return (
              <span key={segment} className="flex items-center gap-1.5">
                {index > 0 && (
                  <ChevronRight className="h-3.5 w-3.5 text-slate-400 dark:text-[#94A3B8]/50" />
                )}
                <span
                  className={
                    isLast
                      ? 'font-medium text-slate-900 dark:text-[#F8FAFC]'
                      : 'text-slate-500 dark:text-[#94A3B8]'
                  }
                >
                  {segment}
                </span>
              </span>
            );
          })}
        </nav>

        <span
          className={`ml-1 hidden items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium whitespace-nowrap xl:inline-flex ${systemState.badgeClass}`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${systemState.dotClass}`} />
          {systemState.label}
        </span>
      </div>

      {/* Center: Global Search Input */}
      <div className="relative hidden min-w-0 flex-1 max-w-[240px] md:block lg:max-w-xs xl:max-w-sm">
        <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400 dark:text-[#94A3B8]" />
        <input
          ref={inputRef}
          type="search"
          value={searchQuery}
          onFocus={() => setSearchFocused(true)}
          onBlur={() => setTimeout(() => setSearchFocused(false), 150)}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search services, owners, incidents..."
          aria-label="Global search"
          className="h-8 w-full rounded-lg border border-slate-200 bg-slate-100/80 pr-12 pl-8 text-xs text-slate-900 placeholder-slate-400 outline-none transition focus:border-blue-500/50 focus:bg-white dark:border-blue-500/15 dark:bg-[#0B1429]/80 dark:text-[#F8FAFC] dark:placeholder-[#94A3B8]/75 dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.04)] dark:focus:border-blue-400/50 dark:focus:bg-[#0B1429]"
        />
        <span className="pointer-events-none absolute top-1/2 right-2 flex -translate-y-1/2 items-center gap-0.5 rounded border border-slate-200 bg-white px-1.5 py-0.5 font-mono text-[10px] text-slate-500 dark:border-blue-500/20 dark:bg-[#050914]/80 dark:text-[#94A3B8]">
          <Command className="h-2.5 w-2.5" />K
        </span>

        {searchFocused && quickResults.length > 0 && (
          <div className="navy-panel absolute top-10 right-0 left-0 z-50 overflow-hidden rounded-xl p-1.5">
            {quickResults.map((item) => (
              <button
                key={item.id}
                type="button"
                onMouseDown={() => {
                  onNavigateView(item.view);
                }}
                className="flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs text-slate-900 transition hover:bg-blue-500/10 dark:text-[#F8FAFC] dark:hover:bg-blue-500/15"
              >
                <span className="truncate font-medium">{item.label}</span>
                <span className="ml-2 shrink-0 rounded border border-blue-500/25 bg-blue-500/10 px-1.5 py-0.5 text-[10px] text-[#2563EB] dark:text-[#60A5FA]">
                  {item.meta}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Right: Utility Icons + Theme Toggle + Action CTAs */}
      <div className="flex shrink-0 items-center gap-2">
        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode (Shortcut: T)`}
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:border-blue-500/40 hover:text-slate-900 dark:border-blue-500/15 dark:bg-[#0B1429]/80 dark:text-[#94A3B8] dark:hover:border-blue-400/35 dark:hover:text-[#F8FAFC]"
        >
          {theme === 'dark' ? (
            <Sun className="h-3.5 w-3.5 text-amber-300" />
          ) : (
            <Moon className="h-3.5 w-3.5 text-[#2563EB]" />
          )}
        </button>

        <button
          type="button"
          onClick={onRefresh}
          disabled={isRefreshing}
          title="Refresh dashboard data (Shortcut: R)"
          className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-600 transition hover:border-blue-500/40 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-50 dark:border-blue-500/15 dark:bg-[#0B1429]/80 dark:text-[#94A3B8] dark:hover:border-blue-400/35 dark:hover:text-[#F8FAFC]"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin text-[#2563EB] dark:text-[#60A5FA]' : ''}`} />
          <span className="hidden xl:inline">Refresh</span>
        </button>

        <button
          type="button"
          onClick={onOpenAddService}
          title="Register a new service (Shortcut: S)"
          className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-blue-500/25 bg-blue-500/10 px-3 text-xs font-medium text-[#2563EB] transition hover:border-blue-500/45 hover:bg-blue-500/15 dark:text-[#F8FAFC] dark:hover:border-blue-400/45 dark:hover:bg-blue-500/20"
        >
          <Plus className="h-3.5 w-3.5 text-[#2563EB] dark:text-[#60A5FA]" />
          <span>Add Service</span>
        </button>

        <button
          type="button"
          onClick={onOpenReportIncident}
          disabled={!hasServices}
          title={
            hasServices
              ? 'Report a new service incident (Shortcut: I)'
              : 'Add a service before reporting an incident'
          }
          className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#2563EB] px-3 text-xs font-semibold text-white shadow-[0_6px_16px_-4px_rgba(37,99,235,0.45)] transition hover:bg-[#3B82F6] active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500 disabled:shadow-none dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.25),0_8px_20px_-6px_rgba(37,99,235,0.85)] dark:disabled:bg-slate-800"
        >
          <AlertTriangle className="h-3.5 w-3.5" />
          <span>Report Incident</span>
        </button>
      </div>
    </header>
  );
}
