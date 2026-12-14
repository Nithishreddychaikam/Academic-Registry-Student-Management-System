import { ArrowDown, ArrowUp, ArrowUpDown, Eye, Pencil, Plus, RotateCcw, Trash2 } from 'lucide-react';
import type { SortField, SortOrder, StudentRecord } from '../types/student';

interface StudentTableProps {
  students: StudentRecord[];
  loading: boolean;
  error: string | null;
  hasActiveFilters: boolean;
  sortBy: SortField;
  sortOrder: SortOrder;
  onSort: (field: SortField) => void;
  onView: (student: StudentRecord) => void;
  onEdit: (student: StudentRecord) => void;
  onDelete: (student: StudentRecord) => void;
  onAddNew: () => void;
  onResetFilters: () => void;
  onRetry: () => void;
}

const COLUMNS: Array<{ key: SortField; label: string }> = [
  { key: 'studentId', label: 'Student ID' },
  { key: 'name', label: 'Student Name' },
  { key: 'email', label: 'Email' },
  { key: 'department', label: 'Department' },
  { key: 'academicYear', label: 'Academic Year' },
];

export function StudentTable({
  students,
  loading,
  error,
  hasActiveFilters,
  sortBy,
  sortOrder,
  onSort,
  onView,
  onEdit,
  onDelete,
  onAddNew,
  onResetFilters,
  onRetry,
}: StudentTableProps) {
  if (error) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl px-6 py-12 text-center space-y-4">
        <div className="space-y-1">
          <h2 className="text-base font-semibold text-slate-900">Unable to load student records</h2>
          <p className="text-sm text-slate-600 max-w-md mx-auto">{error}</p>
        </div>
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2"
        >
          <RotateCcw className="h-4 w-4" />
          <span>Retry Request</span>
        </button>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden" aria-busy="true">
        <div className="hidden md:block">
          <div className="grid grid-cols-6 gap-4 border-b border-slate-200 bg-slate-50 px-5 py-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div key={idx} className="h-3.5 w-24 rounded bg-slate-200 animate-pulse" />
            ))}
          </div>
          <div className="divide-y divide-slate-200">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div key={idx} className="grid grid-cols-6 gap-4 px-5 py-3.5 items-center h-[46px]">
                <div className="h-4 w-24 rounded bg-slate-100 animate-pulse" />
                <div className="h-4 w-32 rounded bg-slate-100 animate-pulse" />
                <div className="h-4 w-40 rounded bg-slate-100 animate-pulse" />
                <div className="h-4 w-28 rounded bg-slate-100 animate-pulse" />
                <div className="h-4 w-16 rounded bg-slate-100 animate-pulse" />
                <div className="h-4 w-20 ml-auto rounded bg-slate-100 animate-pulse" />
              </div>
            ))}
          </div>
        </div>
        <div className="md:hidden divide-y divide-slate-200">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div key={idx} className="p-4 space-y-2.5">
              <div className="h-4 w-28 rounded bg-slate-100 animate-pulse" />
              <div className="h-4 w-44 rounded bg-slate-100 animate-pulse" />
              <div className="h-3.5 w-52 rounded bg-slate-100 animate-pulse" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (students.length === 0) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl px-6 py-14 text-center space-y-4">
        <div className="space-y-1.5">
          <h2 className="text-base font-semibold text-slate-900">
            {hasActiveFilters ? 'No matching student records' : 'No students registered yet'}
          </h2>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            {hasActiveFilters
              ? 'No student entries match your current search query or cohort filters.'
              : 'Add your first student record to begin managing enrollment in the SQLite registry.'}
          </p>
        </div>
        {hasActiveFilters ? (
          <button
            type="button"
            onClick={onResetFilters}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Clear Filters</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={onAddNew}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2"
          >
            <Plus className="h-4 w-4" />
            <span>Add First Student</span>
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
      {/* Desktop Table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50">
              {COLUMNS.map((col) => {
                const isSorted = sortBy === col.key;
                const SortIcon = !isSorted
                  ? ArrowUpDown
                  : sortOrder === 'asc'
                    ? ArrowUp
                    : ArrowDown;
                return (
                  <th key={col.key} scope="col" className="px-5 py-3 text-xs font-medium text-slate-600">
                    <button
                      type="button"
                      onClick={() => onSort(col.key)}
                      className="inline-flex items-center gap-1.5 hover:text-slate-900 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 rounded"
                    >
                      <span>{col.label}</span>
                      <SortIcon
                        className={`h-3.5 w-3.5 ${isSorted ? 'text-blue-700' : 'text-slate-400'}`}
                      />
                    </button>
                  </th>
                );
              })}
              <th
                scope="col"
                className="px-5 py-3 text-xs font-medium text-slate-600 text-right whitespace-nowrap"
              >
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 text-sm">
            {students.map((student) => (
              <tr
                key={student.id}
                className="hover:bg-slate-50/90 transition-colors"
              >
                <td className="px-5 py-3 font-mono text-[13px] font-medium text-slate-900 tabular-nums whitespace-nowrap">
                  {student.studentId}
                </td>
                <td className="px-5 py-3 font-medium text-slate-900 whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => onView(student)}
                    className="text-left hover:text-blue-700 hover:underline underline-offset-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 rounded"
                  >
                    {student.name}
                  </button>
                </td>
                <td className="px-5 py-3 text-slate-600 max-w-[240px] truncate">
                  {student.email}
                </td>
                <td className="px-5 py-3 text-slate-700 whitespace-nowrap">
                  {student.department}
                </td>
                <td className="px-5 py-3 text-slate-700 tabular-nums whitespace-nowrap">
                  {student.academicYear}
                </td>
                <td className="px-5 py-2.5 text-right whitespace-nowrap">
                  <div className="inline-flex items-center justify-end gap-1">
                    <button
                      type="button"
                      onClick={() => onView(student)}
                      aria-label={`View details for ${student.name}`}
                      title="View details"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onEdit(student)}
                      aria-label={`Edit ${student.name}`}
                      title="Edit student"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-600 hover:bg-blue-50 hover:text-blue-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(student)}
                      aria-label={`Delete ${student.name}`}
                      title="Delete student"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-600 hover:bg-red-50 hover:text-red-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Stacked List */}
      <div className="md:hidden divide-y divide-slate-200">
        {students.map((student) => (
          <div key={student.id} className="p-4 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 space-y-0.5">
                <p className="font-mono text-xs font-medium text-slate-500 tabular-nums">
                  {student.studentId}
                </p>
                <button
                  type="button"
                  onClick={() => onView(student)}
                  className="text-base font-semibold text-slate-900 hover:text-blue-700 text-left truncate block max-w-full"
                >
                  {student.name}
                </button>
              </div>
              <span className="text-xs font-medium text-slate-700 tabular-nums whitespace-nowrap shrink-0">
                {student.academicYear}
              </span>
            </div>

            <div className="text-sm text-slate-600 space-y-1">
              <p className="truncate">{student.email}</p>
              <p className="text-slate-700">{student.department}</p>
            </div>

            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => onView(student)}
                className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100 whitespace-nowrap"
              >
                <Eye className="h-3.5 w-3.5" />
                <span>View</span>
              </button>
              <button
                type="button"
                onClick={() => onEdit(student)}
                className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-blue-700 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 whitespace-nowrap"
              >
                <Pencil className="h-3.5 w-3.5" />
                <span>Edit</span>
              </button>
              <button
                type="button"
                onClick={() => onDelete(student)}
                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center px-3 py-2 text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100 whitespace-nowrap"
                aria-label={`Delete ${student.name}`}
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
