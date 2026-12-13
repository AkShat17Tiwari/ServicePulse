import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Server, AlertCircle, Plus, X, Search, CheckCircle2 } from 'lucide-react';
import api, { extractApiError } from './api/axios';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import StatsBar from './components/StatsBar';
import ServiceCard from './components/ServiceCard';
import IncidentTable from './components/IncidentTable';
import AddServiceModal from './components/AddServiceModal';
import ReportIncidentModal from './components/ReportIncidentModal';
import { slidePill, staggerViewEntrance } from './utils/slidePill';

const THEME_STORAGE_KEY = 'servicepulse-theme';

export default function App() {
  const [theme, setTheme] = useState(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      return saved === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  });

  const [activeView, setActiveView] = useState('overview');
  const [services, setServices] = useState([]);
  const [incidents, setIncidents] = useState([]);
  const [stats, setStats] = useState(null);

  const [globalSearch, setGlobalSearch] = useState('');
  const [serviceSearch, setServiceSearch] = useState('');
  const [serviceStatusFilter, setServiceStatusFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [severityFilter, setSeverityFilter] = useState('');

  const [loadingInitial, setLoadingInitial] = useState(true);
  const [loadingIncidents, setLoadingIncidents] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const [bannerError, setBannerError] = useState(null);
  const [toast, setToast] = useState(null);
  const [isAddServiceOpen, setIsAddServiceOpen] = useState(false);
  const [isReportIncidentOpen, setIsReportIncidentOpen] = useState(false);

  const mainContentRef = useRef(null);
  const svcFilterGroupRef = useRef(null);
  const svcFilterPillRef = useRef(null);
  const svcFilterBtnRefs = useRef({});
  const svcPrevBoxRef = useRef(null);
  const svcMountedRef = useRef(false);

  // Sync theme class on <html> and persist preference
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    root.dataset.theme = theme;
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const showToast = useCallback((message, tone = 'success') => {
    const id = Date.now();
    setToast({ id, message, tone });
    setTimeout(() => {
      setToast((current) => (current?.id === id ? null : current));
    }, 3200);
  }, []);

  const fetchServicesAndStats = useCallback(async () => {
    const [servicesRes, statsRes] = await Promise.all([
      api.get('/services'),
      api.get('/incidents/stats'),
    ]);
    setServices(servicesRes.data.data || []);
    setStats(statsRes.data.data || null);
  }, []);

  const fetchIncidents = useCallback(async (status, severity) => {
    const params = {};
    if (status) params.status = status;
    if (severity) params.severity = severity;

    const res = await api.get('/incidents', { params });
    setIncidents(res.data.data || []);
  }, []);

  const refreshAll = useCallback(
    async ({ silent = false } = {}) => {
      if (!silent) setIsRefreshing(true);
      setBannerError(null);

      try {
        await Promise.all([
          fetchServicesAndStats(),
          fetchIncidents(statusFilter, severityFilter),
        ]);
      } catch (error) {
        setBannerError(extractApiError(error, 'Failed to load dashboard data').message);
      } finally {
        setLoadingInitial(false);
        setIsRefreshing(false);
      }
    },
    [fetchServicesAndStats, fetchIncidents, statusFilter, severityFilter]
  );

  useEffect(() => {
    refreshAll({ silent: true });
  }, [refreshAll]);

  // GSAP stagger entrance when switching views
  useEffect(() => {
    if (!loadingInitial) {
      staggerViewEntrance(mainContentRef.current);
    }
  }, [activeView, loadingInitial]);

  // Horizontal GSAP slidePill on Service operational status filter
  useLayoutEffect(() => {
    if (activeView === 'incidents' || services.length === 0) return;
    const key = serviceStatusFilter || '__all__';
    slidePill(
      svcFilterPillRef.current,
      svcFilterGroupRef.current,
      svcFilterBtnRefs.current[key],
      svcPrevBoxRef,
      'horizontal',
      svcMountedRef.current
    );
    svcMountedRef.current = true;
  }, [serviceStatusFilter, activeView, services.length]);

  useEffect(() => {
    const onResize = () => {
      if (activeView === 'incidents' || services.length === 0) return;
      slidePill(
        svcFilterPillRef.current,
        svcFilterGroupRef.current,
        svcFilterBtnRefs.current[serviceStatusFilter || '__all__'],
        svcPrevBoxRef,
        'horizontal',
        false
      );
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [serviceStatusFilter, activeView, services.length]);

  // Global keyboard shortcuts (S, I, R, T)
  useEffect(() => {
    const onKeyDown = (event) => {
      if (isAddServiceOpen || isReportIncidentOpen) return;
      const tag = event.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || event.metaKey || event.ctrlKey) {
        return;
      }

      const key = event.key.toLowerCase();
      if (key === 'r') {
        event.preventDefault();
        refreshAll();
      } else if (key === 's') {
        event.preventDefault();
        setIsAddServiceOpen(true);
      } else if (key === 'i' && services.length > 0) {
        event.preventDefault();
        setIsReportIncidentOpen(true);
      } else if (key === 't') {
        event.preventDefault();
        toggleTheme();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isAddServiceOpen, isReportIncidentOpen, refreshAll, services.length, toggleTheme]);

  const handleFilterChange = async (nextStatus, nextSeverity) => {
    setStatusFilter(nextStatus);
    setSeverityFilter(nextSeverity);
    setLoadingIncidents(true);
    setBannerError(null);

    try {
      await fetchIncidents(nextStatus, nextSeverity);
    } catch (error) {
      setBannerError(extractApiError(error, 'Failed to filter incidents').message);
    } finally {
      setLoadingIncidents(false);
    }
  };

  const handleCreateService = async (payload) => {
    await api.post('/services', payload);
    await refreshAll({ silent: true });
    showToast(`Registered ${payload.name}`);
  };

  const handleServiceStatusChange = async (serviceId, status) => {
    setBannerError(null);
    try {
      await api.patch(`/services/${serviceId}/status`, { status });
      await refreshAll({ silent: true });
      showToast(`Service status updated to ${status}`);
    } catch (error) {
      setBannerError(extractApiError(error, 'Failed to update service status').message);
    }
  };

  const handleDeleteService = async (serviceId) => {
    setBannerError(null);
    try {
      await api.delete(`/services/${serviceId}`);
      await refreshAll({ silent: true });
      showToast('Service and linked incidents deleted');
    } catch (error) {
      setBannerError(extractApiError(error, 'Failed to delete service').message);
    }
  };

  const handleCreateIncident = async (payload) => {
    await api.post('/incidents', payload);
    await refreshAll({ silent: true });
    showToast(
      payload.severity === 'P1'
        ? 'P1 incident filed — service escalated to Down'
        : `${payload.severity} incident filed`,
      payload.severity === 'P1' ? 'alert' : 'success'
    );
  };

  const handleUpdateIncident = async (incidentId, payload) => {
    setBannerError(null);
    try {
      await api.patch(`/incidents/${incidentId}`, payload);
      await refreshAll({ silent: true });
      showToast(
        payload.status === 'Resolved'
          ? 'Incident resolved — service recovery checked'
          : 'Incident triage note saved'
      );
    } catch (error) {
      setBannerError(extractApiError(error, 'Failed to update incident').message);
    }
  };

  const filteredServices = useMemo(() => {
    const query = (serviceSearch || globalSearch).trim().toLowerCase();
    return services.filter((service) => {
      const matchesStatus =
        !serviceStatusFilter || service.status === serviceStatusFilter;
      const matchesQuery =
        !query ||
        service.name.toLowerCase().includes(query) ||
        service.owner.toLowerCase().includes(query) ||
        service.url.toLowerCase().includes(query);
      return matchesStatus && matchesQuery;
    });
  }, [services, serviceSearch, globalSearch, serviceStatusFilter]);

  const showServicesSection = activeView === 'overview' || activeView === 'services';
  const showIncidentsSection = activeView === 'overview' || activeView === 'incidents';

  return (
    <div className="relative min-h-screen bg-[#f2f6fc] text-slate-900 transition-colors dark:bg-[#050914] dark:text-[#F8FAFC]">
      {/* Animated Glassmorphism Background Orbs & Masked Dot Grid */}
      <div
        className="pointer-events-none fixed inset-0 overflow-hidden"
        aria-hidden="true"
      >
        {/* Top-left drifting cobalt orb */}
        <div className="animate-orb-1 absolute -top-36 -left-24 h-[520px] w-[620px] rounded-full bg-[radial-gradient(circle,rgba(37,99,235,0.22)_0%,rgba(59,130,246,0.08)_45%,transparent_72%)] blur-3xl dark:bg-[radial-gradient(circle,rgba(37,99,235,0.34)_0%,rgba(59,130,246,0.12)_48%,transparent_72%)]" />

        {/* Top-right drifting emerald/cyan orb */}
        <div className="animate-orb-2 absolute -top-20 right-[-8%] h-[460px] w-[540px] rounded-full bg-[radial-gradient(circle,rgba(16,185,129,0.16)_0%,rgba(56,189,248,0.08)_48%,transparent_72%)] blur-3xl dark:bg-[radial-gradient(circle,rgba(16,185,129,0.20)_0%,rgba(56,189,248,0.09)_48%,transparent_72%)]" />

        {/* Lower-center drifting indigo/blue refraction orb */}
        <div className="animate-orb-3 animate-aurora-breath absolute bottom-[-18%] left-[24%] h-[500px] w-[680px] rounded-full bg-[radial-gradient(circle,rgba(99,102,241,0.14)_0%,rgba(59,130,246,0.07)_50%,transparent_74%)] blur-3xl dark:bg-[radial-gradient(circle,rgba(79,70,229,0.22)_0%,rgba(37,99,235,0.1)_50%,transparent_74%)]" />

        {/* Masked architectural dot-matrix texture */}
        <div
          className="bg-glass-grid absolute inset-0 opacity-70"
          style={{
            maskImage: 'radial-gradient(ellipse 85% 65% at 50% 15%, black 35%, transparent 100%)',
            WebkitMaskImage:
              'radial-gradient(ellipse 85% 65% at 50% 15%, black 35%, transparent 100%)',
          }}
        />
      </div>

      {/* Fixed 56px Left Icon-Only Sidebar with GSAP clip-path slidePill */}
      <Sidebar activeView={activeView} onSelectView={setActiveView} />

      <div className="relative z-10 flex min-h-screen flex-col pl-[56px]">
        <Navbar
          activeView={activeView}
          theme={theme}
          onToggleTheme={toggleTheme}
          stats={stats}
          services={services}
          incidents={incidents}
          searchQuery={globalSearch}
          onSearchChange={setGlobalSearch}
          onNavigateView={(view) => {
            setActiveView(view);
            setGlobalSearch('');
          }}
          isRefreshing={isRefreshing}
          onRefresh={() => refreshAll()}
          onOpenAddService={() => setIsAddServiceOpen(true)}
          onOpenReportIncident={() => setIsReportIncidentOpen(true)}
          hasServices={services.length > 0}
        />

        <main
          ref={mainContentRef}
          className="mx-auto w-full max-w-[1400px] flex-1 space-y-6 p-5 sm:p-6"
        >
          {bannerError && (
            <div
              role="alert"
              className="flex items-center justify-between gap-3 rounded-2xl border border-rose-300 bg-rose-50 px-4 py-3 text-xs text-rose-800 dark:border-rose-500/40 dark:bg-rose-500/10 dark:text-rose-200"
            >
              <div className="flex items-center gap-2.5">
                <AlertCircle className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
                <span>{bannerError}</span>
              </div>
              <button
                type="button"
                onClick={() => setBannerError(null)}
                className="rounded-lg p-1 text-rose-600 hover:bg-rose-100 dark:text-rose-300 dark:hover:bg-rose-500/20"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* View Title Row */}
          <div data-stagger className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-[#F8FAFC]">
                {activeView === 'services'
                  ? 'Service Health Grid'
                  : activeView === 'incidents'
                    ? 'Incident Command'
                    : 'Command Overview'}
              </h1>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-[#94A3B8]">
                {activeView === 'services'
                  ? 'Real-time operational state across registered microservices'
                  : activeView === 'incidents'
                    ? 'Live outage triage, resolution timelines, and automated recovery'
                    : 'Real-time cloud service availability, active alerts, and incident triage'}
              </p>
            </div>
          </div>

          <StatsBar stats={stats} services={services} loading={loadingInitial} />

          {showServicesSection && (
            <section aria-labelledby="service-health-heading" className="space-y-4">
              <div
                data-stagger
                className="flex flex-wrap items-center justify-between gap-4"
              >
                <div className="flex items-center gap-2.5">
                  <h2
                    id="service-health-heading"
                    className="text-sm font-semibold text-slate-900 dark:text-[#F8FAFC]"
                  >
                    Monitored Services
                  </h2>
                  <span className="rounded-md border border-blue-200 bg-blue-50 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[#2563EB] tabular-nums dark:border-blue-500/20 dark:bg-blue-500/10 dark:text-[#60A5FA]">
                    {filteredServices.length === services.length
                      ? services.length
                      : `${filteredServices.length} / ${services.length}`}
                  </span>
                </div>

                {services.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2.5">
                    <div className="relative">
                      <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400 dark:text-[#94A3B8]" />
                      <input
                        type="search"
                        value={serviceSearch}
                        onChange={(e) => setServiceSearch(e.target.value)}
                        placeholder="Filter services..."
                        aria-label="Search services"
                        className="h-8 w-44 rounded-xl border border-slate-200 bg-white pr-3 pl-8 text-xs text-slate-900 placeholder-slate-400 outline-none transition focus:w-56 focus:border-blue-500 dark:border-blue-500/15 dark:bg-[#0B1429]/80 dark:text-[#F8FAFC] dark:placeholder-[#94A3B8]/70 dark:focus:border-blue-400/50"
                      />
                    </div>

                    {/* Horizontal GSAP slidePill status filter */}
                    <div
                      ref={svcFilterGroupRef}
                      role="group"
                      aria-label="Filter services by operational state"
                      className="relative inline-flex items-center rounded-xl border border-slate-200 bg-slate-100/90 p-1 dark:border-blue-500/15 dark:bg-[#050914]/75"
                    >
                      <div
                        ref={svcFilterPillRef}
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 rounded-lg border border-blue-500/35 bg-white shadow-sm dark:border-blue-400/40 dark:bg-[#2563EB]/30 dark:shadow-[0_0_16px_-4px_rgba(59,130,246,0.65)]"
                      />
                      {['', 'Operational', 'Degraded', 'Down'].map((status) => {
                        const key = status || '__all__';
                        const active = serviceStatusFilter === status;
                        return (
                          <button
                            key={key}
                            ref={(el) => {
                              svcFilterBtnRefs.current[key] = el;
                            }}
                            type="button"
                            aria-pressed={active}
                            onClick={() => setServiceStatusFilter(status)}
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
                  </div>
                )}
              </div>

              {loadingInitial ? (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {Array.from({ length: 3 }).map((_, idx) => (
                    <div
                      key={idx}
                      className="navy-panel h-44 animate-pulse rounded-2xl p-5"
                    />
                  ))}
                </div>
              ) : services.length === 0 ? (
                <div className="navy-panel flex flex-col items-center justify-center rounded-2xl px-6 py-14 text-center">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-blue-200 bg-blue-50 text-[#2563EB] dark:border-blue-500/25 dark:bg-blue-500/10 dark:text-[#60A5FA]">
                    <Server className="h-6 w-6" />
                  </div>
                  <h3 className="mt-3.5 text-sm font-semibold text-slate-900 dark:text-[#F8FAFC]">
                    No cloud services registered
                  </h3>
                  <p className="mt-1 max-w-sm text-xs text-slate-500 dark:text-[#94A3B8]">
                    Add your first microservice or API endpoint to begin tracking uptime and
                    incidents.
                  </p>
                  <button
                    type="button"
                    onClick={() => setIsAddServiceOpen(true)}
                    className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#3B82F6]"
                  >
                    <Plus className="h-4 w-4" />
                    Add First Service
                  </button>
                </div>
              ) : filteredServices.length === 0 ? (
                <div className="navy-panel flex flex-col items-center justify-center rounded-2xl px-6 py-10 text-center">
                  <p className="text-xs text-slate-500 dark:text-[#94A3B8]">
                    No services match your current filter.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setServiceSearch('');
                      setGlobalSearch('');
                      setServiceStatusFilter('');
                    }}
                    className="mt-2.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-medium text-[#2563EB] hover:bg-blue-100 dark:border-blue-500/20 dark:bg-blue-500/10 dark:text-[#F8FAFC] dark:hover:bg-blue-500/20"
                  >
                    Reset Service Filters
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {filteredServices.map((service) => (
                    <ServiceCard
                      key={service._id}
                      service={service}
                      openIncidentCount={service.openIncidentCount || 0}
                      onStatusChange={handleServiceStatusChange}
                      onDelete={handleDeleteService}
                    />
                  ))}
                </div>
              )}
            </section>
          )}

          {showIncidentsSection && (
            <IncidentTable
              incidents={incidents}
              loading={loadingInitial || loadingIncidents}
              statusFilter={statusFilter}
              severityFilter={severityFilter}
              onStatusFilterChange={(nextStatus) =>
                handleFilterChange(nextStatus, severityFilter)
              }
              onSeverityFilterChange={(nextSeverity) =>
                handleFilterChange(statusFilter, nextSeverity)
              }
              onClearFilters={() => handleFilterChange('', '')}
              onUpdateIncident={handleUpdateIncident}
            />
          )}
        </main>
      </div>

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`navy-panel animate-toast-in fixed right-5 bottom-5 z-50 flex items-center gap-2.5 rounded-xl px-4 py-2.5 text-xs font-medium ${
            toast.tone === 'alert'
              ? 'border-rose-300 text-rose-800 dark:border-rose-500/45 dark:text-rose-100'
              : 'border-blue-300 text-slate-900 dark:border-blue-400/35 dark:text-[#F8FAFC]'
          }`}
        >
          <CheckCircle2
            className={`h-4 w-4 shrink-0 ${
              toast.tone === 'alert' ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-[#34D399]'
            }`}
          />
          <span>{toast.message}</span>
        </div>
      )}

      <AddServiceModal
        isOpen={isAddServiceOpen}
        onClose={() => setIsAddServiceOpen(false)}
        onSubmit={handleCreateService}
      />

      <ReportIncidentModal
        isOpen={isReportIncidentOpen}
        services={services}
        onClose={() => setIsReportIncidentOpen(false)}
        onSubmit={handleCreateIncident}
      />
    </div>
  );
}
