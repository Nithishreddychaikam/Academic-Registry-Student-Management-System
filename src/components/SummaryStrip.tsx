import type { DirectoryMeta } from '../types/student';

interface SummaryStripProps {
  meta: DirectoryMeta;
  loading: boolean;
}

export function SummaryStrip({ meta, loading }: SummaryStripProps) {
  const topCohort = meta.yearCounts.reduce(
    (best, current) => (current.count > best.count ? current : best),
    meta.yearCounts[0] ?? { academicYear: '1st Year', count: 0 },
  );

  const metrics = [
    {
      label: 'Total Enrolled',
      value: loading && meta.totalCount === 0 ? '—' : String(meta.totalCount),
      detail: 'Registered student records',
    },
    {
      label: 'Active Departments',
      value: loading && meta.departments.length === 0 ? '—' : String(meta.departments.length),
      detail: 'Academic faculties represented',
    },
    {
      label: 'Current View',
      value: loading && meta.totalCount === 0 ? '—' : String(meta.filteredCount),
      detail: 'Records matching filters',
    },
    {
      label: 'Largest Cohort',
      value: meta.totalCount === 0 ? '—' : topCohort.academicYear,
      detail:
        meta.totalCount === 0
          ? 'No cohorts recorded'
          : `${topCohort.count} ${topCohort.count === 1 ? 'student' : 'students'}`,
    },
  ];

  return (
    <section
      aria-label="Registry summary"
      className="bg-white border border-slate-200 rounded-xl grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200"
    >
      {metrics.map((metric) => (
        <div key={metric.label} className="px-5 py-4 space-y-1">
          <p className="text-xs font-medium text-slate-500">{metric.label}</p>
          <p className="font-mono text-2xl font-semibold tracking-tight text-slate-900 tabular-nums">
            {metric.value}
          </p>
          <p className="text-xs text-slate-500">{metric.detail}</p>
        </div>
      ))}
    </section>
  );
}
