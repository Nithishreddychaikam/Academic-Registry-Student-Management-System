import { Building2, Users, X } from 'lucide-react';
import type { DirectoryMeta } from '../types/student';

export type ActiveView = 'directory' | 'departments';

interface SidebarProps {
  activeView: ActiveView;
  onSelectView: (view: ActiveView) => void;
  selectedYear: string;
  onSelectYear: (year: string) => void;
  meta: DirectoryMeta;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({
  activeView,
  onSelectView,
  selectedYear,
  onSelectYear,
  meta,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const handleNavClick = (view: ActiveView) => {
    onSelectView(view);
    onCloseMobile();
  };

  const handleYearClick = (year: string) => {
    onSelectYear(year);
    onSelectView('directory');
    onCloseMobile();
  };

  const navContent = (
    <div className="flex h-full flex-col justify-between bg-white border-r border-slate-200 px-4 py-6">
      <div className="space-y-8">
        <div className="flex items-center justify-between px-2">
          <span className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
            Academic Registry
          </span>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav aria-label="Primary navigation" className="space-y-1">
          <p className="px-2 pb-2 text-xs font-medium text-slate-500">Workspace</p>
          <button
            type="button"
            onClick={() => handleNavClick('directory')}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 ${
              activeView === 'directory'
                ? 'bg-slate-900 text-white'
                : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <span className="flex items-center gap-2.5">
              <Users className="h-4 w-4 shrink-0" />
              <span>Student Directory</span>
            </span>
            <span
              className={`font-mono text-xs tabular-nums ${
                activeView === 'directory' ? 'text-slate-300' : 'text-slate-500'
              }`}
            >
              {meta.totalCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => handleNavClick('departments')}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 ${
              activeView === 'departments'
                ? 'bg-slate-900 text-white'
                : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <span className="flex items-center gap-2.5">
              <Building2 className="h-4 w-4 shrink-0" />
              <span>Departments</span>
            </span>
            <span
              className={`font-mono text-xs tabular-nums ${
                activeView === 'departments' ? 'text-slate-300' : 'text-slate-500'
              }`}
            >
              {meta.departments.length}
            </span>
          </button>
        </nav>

        <div className="space-y-1 pt-2 border-t border-slate-200">
          <p className="px-2 pb-2 text-xs font-medium text-slate-500">Filter by Cohort</p>
          <button
            type="button"
            onClick={() => handleYearClick('all')}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 ${
              activeView === 'directory' && selectedYear === 'all'
                ? 'bg-blue-50 text-blue-800 font-medium'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <span>All Academic Years</span>
            <span className="font-mono text-xs tabular-nums text-slate-500">{meta.totalCount}</span>
          </button>

          {meta.yearCounts.map((item) => {
            const isActive = activeView === 'directory' && selectedYear === item.academicYear;
            return (
              <button
                key={item.academicYear}
                type="button"
                onClick={() => handleYearClick(item.academicYear)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 ${
                  isActive
                    ? 'bg-blue-50 text-blue-800 font-medium'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <span>{item.academicYear}</span>
                <span className="font-mono text-xs tabular-nums text-slate-500">{item.count}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="px-2 pt-4 border-t border-slate-200 text-xs text-slate-500 space-y-1">
        <p className="font-medium text-slate-700">Persistent SQLite Ledger</p>
        <p>Records saved locally to disk across server restarts.</p>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block w-64 shrink-0">{navContent}</aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-50 w-72 max-w-[85vw] h-full">{navContent}</aside>
        </div>
      )}
    </>
  );
}
