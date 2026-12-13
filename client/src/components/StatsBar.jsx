import {
  Server,
  CheckCircle2,
  AlertCircle,
  Flame,
  Clock,
} from 'lucide-react';

export default function StatsBar({ stats, loading }) {
  const cards = [
    {
      label: 'Total Services',
      value: stats?.totalServices ?? 0,
      subtext: 'Monitored endpoints',
      icon: Server,
      iconClass: 'text-sky-400 bg-sky-500/10 border-sky-500/20',
      valueClass: 'text-slate-100',
    },
    {
      label: 'Operational',
      value: `${stats?.operationalServices ?? 0} / ${stats?.totalServices ?? 0}`,
      subtext:
        stats?.totalServices > 0
          ? `${Math.round(((stats?.operationalServices ?? 0) / stats.totalServices) * 100)}% healthy`
          : 'No services yet',
      icon: CheckCircle2,
      iconClass: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
      valueClass: 'text-emerald-300',
    },
    {
      label: 'Open Incidents',
      value: stats?.openIncidents ?? 0,
      subtext: 'Open & investigating',
      icon: AlertCircle,
      iconClass: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
      valueClass: stats?.openIncidents > 0 ? 'text-amber-300' : 'text-slate-100',
    },
    {
      label: 'Active P1 Alerts',
      value: stats?.p1Incidents ?? 0,
      subtext: stats?.p1Incidents > 0 ? 'Critical outages active' : 'No critical outages',
      icon: Flame,
      iconClass:
        stats?.p1Incidents > 0
          ? 'text-rose-400 bg-rose-500/15 border-rose-500/30'
          : 'text-slate-400 bg-slate-800/80 border-slate-700',
      valueClass: stats?.p1Incidents > 0 ? 'text-rose-400' : 'text-slate-100',
    },
    {
      label: 'Avg Resolution',
      value: `${stats?.avgResolutionMinutes ?? 0}m`,
      subtext: 'Mean time to resolve',
      icon: Clock,
      iconClass: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20',
      valueClass: 'text-slate-100',
    },
  ];

  if (loading && !stats) {
    return (
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {Array.from({ length: 5 }).map((_, index) => (
          <div
            key={index}
            className="h-28 animate-pulse rounded-xl border border-slate-800 bg-slate-900/70 p-4"
          >
            <div className="h-3 w-24 rounded bg-slate-800" />
            <div className="mt-4 h-7 w-16 rounded bg-slate-800" />
            <div className="mt-2 h-3 w-28 rounded bg-slate-800/70" />
          </div>
        ))}
      </section>
    );
  }

  return (
    <section
      aria-label="Service and incident statistics"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5"
    >
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className="rounded-xl border border-slate-800/90 bg-slate-900/75 p-4 shadow-sm transition hover:border-slate-700"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
                {card.label}
              </span>
              <span
                className={`flex h-8 w-8 items-center justify-center rounded-lg border ${card.iconClass}`}
              >
                <Icon className="h-4 w-4" />
              </span>
            </div>
            <div className={`mt-2.5 text-2xl font-bold tracking-tight ${card.valueClass}`}>
              {card.value}
            </div>
            <p className="mt-1 text-xs text-slate-400">{card.subtext}</p>
          </div>
        );
      })}
    </section>
  );
}
