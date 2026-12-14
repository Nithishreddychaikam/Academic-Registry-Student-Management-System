import { ArrowRight } from 'lucide-react';
import type { DirectoryMeta } from '../types/student';

interface DepartmentOverviewProps {
  meta: DirectoryMeta;
  onSelectDepartment: (department: string) => void;
}

export function DepartmentOverview({ meta, onSelectDepartment }: DepartmentOverviewProps) {
  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900">Department Enrollment</h2>
          <p className="text-sm text-slate-600">
            Student distribution across active academic departments.
          </p>
        </div>
        <span className="font-mono text-xs text-slate-500 tabular-nums whitespace-nowrap">
          {meta.departments.length} departments
        </span>
      </div>

      {meta.departments.length === 0 ? (
        <div className="px-6 py-12 text-center text-sm text-slate-600">
          No department records available yet. Add a student to populate department counts.
        </div>
      ) : (
        <div className="divide-y divide-slate-200">
          {meta.departments.map((entry) => {
            const share =
              meta.totalCount > 0 ? Math.round((entry.count / meta.totalCount) * 100) : 0;
            return (
              <div
                key={entry.department}
                className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50 transition-colors"
              >
                <div className="space-y-1.5 flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-4">
                    <p className="text-sm font-medium text-slate-900 truncate">
                      {entry.department}
                    </p>
                    <p className="font-mono text-xs text-slate-600 tabular-nums whitespace-nowrap shrink-0">
                      {entry.count} {entry.count === 1 ? 'student' : 'students'} · {share}%
                    </p>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full bg-blue-700 rounded-full"
                      style={{ width: `${Math.max(share, 4)}%` }}
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectDepartment(entry.department)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
                >
                  <span>View Students</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
