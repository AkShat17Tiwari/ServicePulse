import { Server, AlertCircle, Flame, Clock, ShieldCheck } from 'lucide-react';
import { updateGlassSpotlight } from '../utils/slidePill';

function MicroBars({ heights, barClass }) {
  return (
    <div className="flex h-6 items-end gap-1" aria-hidden="true">
      {heights.map((height, idx) => (
        <span
          key={idx}
          style={{ height: `${height}%` }}
          className={`w-1 rounded-full transition-all duration-300 ${barClass}`}
        />
      ))}
    </div>
  );
}

export default function StatsBar({ stats, services = [], loading }) {
  const totalServices = stats?.totalServices ?? 0;
  const operationalServices = stats?.operationalServices ?? 0;
  const openIncidents = stats?.openIncidents ?? 0;
  const p1Incidents = stats?.p1Incidents ?? 0;
  const avgResolutionMinutes = stats?.avgResolutionMinutes ?? 0;

  const degradedCount = services.filter((s) => s.status === 'Degraded').length;
  const downCount = services.filter((s) => s.status === 'Down').length;

  const healthPct =
    totalServices > 0 ? Math.round((operationalServices / totalServices) * 100) : 0;

  const radius = 30;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset =
    totalServices > 0 ? circumference * (1 - healthPct / 100) : circumference;

  const gaugeColor =
    totalServices === 0
      ? 'stroke-slate-300 dark:stroke-slate-600'
      : p1Incidents > 0 || healthPct < 50
        ? 'stroke-rose-500'
        : healthPct < 100
          ? 'stroke-amber-500 dark:stroke-amber-400'
          : 'stroke-[#10B981]';

  const healthTextClass =
    totalServices === 0
      ? 'text-slate-500 dark:text-[#94A3B8]'
      : p1Incidents > 0 || healthPct < 50
        ? 'text-rose-600 dark:text-rose-300'
        : healthPct < 100
          ? 'text-amber-600 dark:text-amber-300'
          : 'text-emerald-600 dark:text-[#34D399]';

  if (loading && !stats) {
    return (
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-6">
        <div className="navy-panel h-32 animate-pulse rounded-2xl p-4 sm:col-span-2 lg:col-span-2" />
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="navy-panel h-32 animate-pulse rounded-2xl p-4" />
        ))}
      </section>
    );
  }

  const metricCards = [
    {
      label: 'Total Services',
      value: totalServices,
      subtext: 'Monitored endpoints',
      icon: Server,
      iconWrap: 'border-blue-200 bg-blue-50 text-[#2563EB] dark:border-blue-500/25 dark:bg-blue-500/10 dark:text-[#60A5FA]',
      valueClass: 'text-slate-900 dark:text-[#F8FAFC]',
      bars: [42, 65, 55, 80, 72, 95, 100],
      barClass: 'bg-[#3B82F6]/80 dark:bg-[#3B82F6]/70',
    },
    {
      label: 'Open Incidents',
      value: openIncidents,
      subtext: openIncidents > 0 ? 'Open & investigating' : 'Queue clear',
      icon: AlertCircle,
      iconWrap:
        openIncidents > 0
          ? 'border-amber-200 bg-amber-50 text-amber-600 dark:border-amber-400/30 dark:bg-amber-400/10 dark:text-amber-300'
          : 'border-slate-200 bg-slate-100 text-slate-500 dark:border-blue-500/20 dark:bg-blue-500/10 dark:text-[#94A3B8]',
      valueClass: openIncidents > 0 ? 'text-amber-600 dark:text-amber-300' : 'text-slate-900 dark:text-[#F8FAFC]',
      bars: openIncidents > 0 ? [35, 50, 75, 60, 90, 70, 55] : [20, 20, 20, 20, 20, 20, 20],
      barClass: openIncidents > 0 ? 'bg-amber-500/80 dark:bg-amber-400/75' : 'bg-slate-300 dark:bg-blue-900/60',
    },
    {
      label: 'Active P1 Alerts',
      value: p1Incidents,
      subtext: p1Incidents > 0 ? 'Critical outages active' : 'Zero critical alerts',
      icon: Flame,
      iconWrap:
        p1Incidents > 0
          ? 'border-rose-200 bg-rose-50 text-rose-600 dark:border-rose-500/35 dark:bg-rose-500/15 dark:text-rose-300'
          : 'border-slate-200 bg-slate-100 text-slate-500 dark:border-blue-500/20 dark:bg-blue-500/10 dark:text-[#94A3B8]',
      valueClass: p1Incidents > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-slate-900 dark:text-[#F8FAFC]',
      bars: p1Incidents > 0 ? [45, 70, 100, 95, 85, 100, 90] : [18, 18, 18, 18, 18, 18, 18],
      barClass: p1Incidents > 0 ? 'bg-rose-500/80' : 'bg-slate-300 dark:bg-blue-900/60',
    },
    {
      label: 'Avg Resolution',
      value: `${avgResolutionMinutes}m`,
      subtext: 'Mean time to resolve',
      icon: Clock,
      iconWrap: 'border-emerald-200 bg-emerald-50 text-emerald-600 dark:border-emerald-500/25 dark:bg-emerald-500/10 dark:text-[#34D399]',
      valueClass: 'text-slate-900 dark:text-[#F8FAFC]',
      bars: [85, 72, 60, 68, 52, 44, 38],
      barClass: 'bg-gradient-to-t from-[#2563EB] to-[#10B981] dark:to-[#34D399]',
    },
  ];

  return (
    <section
      aria-label="Service and incident statistics"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-6"
    >
      {/* Fleet Availability Hero Card */}
      <div
        data-stagger
        onMouseMove={updateGlassSpotlight}
        className="navy-panel-interactive flex flex-col justify-between rounded-2xl p-4 sm:col-span-2 lg:col-span-2"
      >
        <div className="flex items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-[#94A3B8]">
                Fleet Availability
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 font-mono text-[10px] font-medium text-emerald-700 dark:border-emerald-500/25 dark:bg-emerald-500/10 dark:text-[#34D399]">
                <ShieldCheck className="h-3 w-3" />
                LIVE
              </span>
            </div>

            <div className="mt-2 flex items-baseline gap-2.5 tabular-nums">
              <span className={`text-3xl font-bold tracking-tight ${healthTextClass}`}>
                {operationalServices}
                <span className="text-lg font-medium text-slate-400 dark:text-[#94A3B8]/60">/{totalServices}</span>
              </span>
              <span className="text-xs text-slate-500 dark:text-[#94A3B8]">
                {totalServices > 0 ? `${healthPct}% healthy` : 'No services'}
              </span>
            </div>
          </div>

          <div className="relative flex h-[74px] w-[74px] shrink-0 items-center justify-center">
            <svg className="h-[74px] w-[74px] -rotate-90" viewBox="0 0 74 74" aria-hidden="true">
              <circle
                cx="37"
                cy="37"
                r={radius}
                fill="none"
                strokeWidth="6"
                className="stroke-slate-200 dark:stroke-blue-500/15"
              />
              <circle
                cx="37"
                cy="37"
                r={radius}
                fill="none"
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className={`${gaugeColor} transition-all duration-700 ease-out`}
              />
            </svg>
            <span className="absolute font-mono text-xs font-semibold text-slate-900 tabular-nums dark:text-[#F8FAFC]">
              {totalServices > 0 ? `${healthPct}%` : '—'}
            </span>
          </div>
        </div>

        <div className="mt-3.5 space-y-2">
          <div className="flex h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-[#050914]/80">
            {totalServices > 0 && (
              <>
                {operationalServices > 0 && (
                  <div
                    style={{ width: `${(operationalServices / totalServices) * 100}%` }}
                    className="bg-gradient-to-r from-[#10B981] to-[#34D399] transition-all duration-500"
                  />
                )}
                {degradedCount > 0 && (
                  <div
                    style={{ width: `${(degradedCount / totalServices) * 100}%` }}
                    className="bg-amber-400 transition-all duration-500"
                  />
                )}
                {downCount > 0 && (
                  <div
                    style={{ width: `${(downCount / totalServices) * 100}%` }}
                    className="bg-rose-500 transition-all duration-500"
                  />
                )}
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500 tabular-nums dark:text-[#94A3B8]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" />
              {operationalServices} Operational
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
              {degradedCount} Degraded
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
              {downCount} Down
            </span>
          </div>
        </div>
      </div>

      {/* 4 Telemetry KPI Cards */}
      {metricCards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            data-stagger
            onMouseMove={updateGlassSpotlight}
            className="navy-panel-interactive flex flex-col justify-between rounded-2xl p-4"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-[#94A3B8]">
                {card.label}
              </span>
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border ${card.iconWrap}`}
              >
                <Icon className="h-3.5 w-3.5" />
              </span>
            </div>

            <div className="mt-3 flex items-end justify-between gap-2">
              <div>
                <div className={`text-2xl font-bold tracking-tight tabular-nums ${card.valueClass}`}>
                  {card.value}
                </div>
                <p className="mt-1 text-[11px] text-slate-500 dark:text-[#94A3B8]">{card.subtext}</p>
              </div>
              <MicroBars heights={card.bars} barClass={card.barClass} />
            </div>
          </div>
        );
      })}
    </section>
  );
}
