import { useEffect, useLayoutEffect, useRef } from 'react';
import { LayoutGrid, Server, ShieldAlert } from 'lucide-react';
import { slidePill } from '../utils/slidePill';

const PRIMARY_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutGrid },
  { id: 'services', label: 'Services', icon: Server },
  { id: 'incidents', label: 'Incidents', icon: ShieldAlert },
];

export default function Sidebar({ activeView, onSelectView }) {
  const navContainerRef = useRef(null);
  const pillRef = useRef(null);
  const buttonRefs = useRef({});
  const prevBoxRef = useRef(null);
  const hasMountedRef = useRef(false);

  useLayoutEffect(() => {
    const animate = hasMountedRef.current;
    slidePill(
      pillRef.current,
      navContainerRef.current,
      buttonRefs.current[activeView],
      prevBoxRef,
      'vertical',
      animate
    );
    hasMountedRef.current = true;
  }, [activeView]);

  useEffect(() => {
    const handleResize = () => {
      slidePill(
        pillRef.current,
        navContainerRef.current,
        buttonRefs.current[activeView],
        prevBoxRef,
        'vertical',
        false
      );
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [activeView]);

  return (
    <aside
      aria-label="Primary navigation"
      className="fixed inset-y-0 left-0 z-40 flex w-[56px] flex-col items-center border-r border-slate-200/90 bg-white/90 py-3 backdrop-blur-xl transition-colors dark:border-blue-500/15 dark:bg-[#050914]/95"
    >
      <div className="flex w-full flex-col items-center gap-4">
        {/* ServicePulse Brand Mark */}
        <button
          type="button"
          onClick={() => onSelectView('overview')}
          title="ServicePulse Command"
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-blue-500/30 bg-gradient-to-br from-blue-600/15 via-blue-500/10 to-emerald-500/15 text-[#2563EB] shadow-sm transition hover:border-blue-500/50 dark:border-blue-500/35 dark:from-blue-600/30 dark:via-blue-500/15 dark:to-emerald-500/15 dark:text-[#60A5FA] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.16),0_0_20px_-4px_rgba(37,99,235,0.65)]"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="h-4 w-4"
            aria-hidden="true"
          >
            <path
              d="M2.5 12h4l2.3-5.5L12.2 18l3-8.5 2 2.5h4.3"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>

        {/* Primary Views with GSAP clip-path slidePill */}
        <nav className="w-full px-2">
          <div
            ref={navContainerRef}
            className="relative flex flex-col items-center gap-1.5"
          >
            <div
              ref={pillRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-lg border border-blue-500/35 bg-blue-500/12 shadow-[0_2px_10px_-3px_rgba(37,99,235,0.28)] dark:border-blue-400/40 dark:bg-gradient-to-b dark:from-blue-500/30 dark:to-blue-600/20 dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.18),0_0_18px_-4px_rgba(59,130,246,0.55)]"
            />

            {PRIMARY_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  ref={(el) => {
                    buttonRefs.current[item.id] = el;
                  }}
                  type="button"
                  onClick={() => onSelectView(item.id)}
                  aria-label={item.label}
                  aria-current={isActive ? 'page' : undefined}
                  title={item.label}
                  className={`group relative z-10 flex h-10 w-10 items-center justify-center rounded-lg transition-colors duration-200 ${
                    isActive
                      ? 'text-[#2563EB] dark:text-[#F8FAFC]'
                      : 'text-slate-500 hover:text-slate-900 dark:text-[#94A3B8] dark:hover:text-[#F8FAFC]'
                  }`}
                >
                  <Icon className="h-[18px] w-[18px]" strokeWidth={isActive ? 2.1 : 1.75} />
                  <span className="pointer-events-none absolute left-12 z-50 whitespace-nowrap rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-900 opacity-0 shadow-lg transition-opacity duration-150 group-hover:opacity-100 dark:border-blue-500/20 dark:bg-[#0B1429] dark:text-[#F8FAFC]">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>
      </div>
    </aside>
  );
}
