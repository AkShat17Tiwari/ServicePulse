import { useCallback, useEffect, useState } from 'react';
import { Server, AlertCircle, Plus, X } from 'lucide-react';
import api, { extractApiError } from './api/axios';
import Navbar from './components/Navbar';
import StatsBar from './components/StatsBar';
import ServiceCard from './components/ServiceCard';
import IncidentTable from './components/IncidentTable';
import AddServiceModal from './components/AddServiceModal';
import ReportIncidentModal from './components/ReportIncidentModal';

export default function App() {
  const [services, setServices] = useState([]);
  const [incidents, setIncidents] = useState([]);
  const [stats, setStats] = useState(null);

  const [statusFilter, setStatusFilter] = useState('');
  const [severityFilter, setSeverityFilter] = useState('');

  const [loadingInitial, setLoadingInitial] = useState(true);
  const [loadingIncidents, setLoadingIncidents] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const [bannerError, setBannerError] = useState(null);
  const [isAddServiceOpen, setIsAddServiceOpen] = useState(false);
  const [isReportIncidentOpen, setIsReportIncidentOpen] = useState(false);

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
  };

  const handleServiceStatusChange = async (serviceId, status) => {
    setBannerError(null);
    try {
      await api.patch(`/services/${serviceId}/status`, { status });
      await refreshAll({ silent: true });
    } catch (error) {
      setBannerError(extractApiError(error, 'Failed to update service status').message);
    }
  };

  const handleDeleteService = async (serviceId) => {
    setBannerError(null);
    try {
      await api.delete(`/services/${serviceId}`);
      await refreshAll({ silent: true });
    } catch (error) {
      setBannerError(extractApiError(error, 'Failed to delete service').message);
    }
  };

  const handleCreateIncident = async (payload) => {
    await api.post('/incidents', payload);
    await refreshAll({ silent: true });
  };

  const handleUpdateIncident = async (incidentId, payload) => {
    setBannerError(null);
    try {
      await api.patch(`/incidents/${incidentId}`, payload);
      await refreshAll({ silent: true });
    } catch (error) {
      setBannerError(extractApiError(error, 'Failed to update incident').message);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <Navbar
        stats={stats}
        isRefreshing={isRefreshing}
        onRefresh={() => refreshAll()}
        onOpenAddService={() => setIsAddServiceOpen(true)}
        onOpenReportIncident={() => setIsReportIncidentOpen(true)}
        hasServices={services.length > 0}
      />

      <main className="mx-auto max-w-7xl space-y-8 px-4 py-6 sm:px-6 lg:px-8">
        {bannerError && (
          <div
            role="alert"
            className="flex items-center justify-between gap-3 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
          >
            <div className="flex items-center gap-2.5">
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
              <span>{bannerError}</span>
            </div>
            <button
              type="button"
              onClick={() => setBannerError(null)}
              className="rounded-md p-1 text-rose-300 hover:bg-rose-500/20"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        <StatsBar stats={stats} loading={loadingInitial} />

        <section aria-labelledby="service-health-heading" className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2
                id="service-health-heading"
                className="text-base font-semibold text-slate-100"
              >
                Service Health Grid
              </h2>
              <p className="text-xs text-slate-400">
                Real-time operational state across registered microservices
              </p>
            </div>
            <span className="text-xs font-medium text-slate-400">
              {services.length} {services.length === 1 ? 'service' : 'services'}
            </span>
          </div>

          {loadingInitial ? (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 3 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-40 animate-pulse rounded-xl border border-slate-800 bg-slate-900/70 p-4"
                />
              ))}
            </div>
          ) : services.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-800 bg-slate-900/40 px-6 py-12 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full border border-slate-800 bg-slate-900 text-sky-400">
                <Server className="h-6 w-6" />
              </div>
              <h3 className="mt-3 text-sm font-semibold text-slate-200">
                No cloud services registered
              </h3>
              <p className="mt-1 max-w-sm text-xs text-slate-400">
                Add your first microservice or API endpoint to begin tracking uptime and
                incidents.
              </p>
              <button
                type="button"
                onClick={() => setIsAddServiceOpen(true)}
                className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-sky-500"
              >
                <Plus className="h-4 w-4" />
                Add First Service
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {services.map((service) => (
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
      </main>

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
