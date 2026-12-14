import { Pencil, Trash2, X } from 'lucide-react';
import { useEffect } from 'react';
import type { StudentRecord } from '../types/student';
import { formatUtcTimestamp } from '../utils/validation';

interface StudentDetailModalProps {
  student: StudentRecord | null;
  onClose: () => void;
  onEdit: (student: StudentRecord) => void;
  onDelete: (student: StudentRecord) => void;
}

export function StudentDetailModal({
  student,
  onClose,
  onEdit,
  onDelete,
}: StudentDetailModalProps) {
  useEffect(() => {
    if (!student) {
      return;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [student, onClose]);

  if (!student) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="student-detail-title"
    >
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-xl shadow-lg overflow-hidden">
        <div className="flex items-start justify-between px-6 py-4 border-b border-slate-200">
          <div className="space-y-0.5 min-w-0">
            <p className="font-mono text-xs font-medium text-slate-500 tabular-nums">
              {student.studentId}
            </p>
            <h2 id="student-detail-title" className="text-lg font-semibold text-slate-900 truncate">
              {student.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close student details"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <dl className="divide-y divide-slate-200 px-6 text-sm">
          <div className="py-3.5 flex justify-between gap-4">
            <dt className="text-slate-500 shrink-0">Email Address</dt>
            <dd className="text-slate-900 font-medium text-right break-all">{student.email}</dd>
          </div>
          <div className="py-3.5 flex justify-between gap-4">
            <dt className="text-slate-500 shrink-0">Department</dt>
            <dd className="text-slate-900 font-medium text-right">{student.department}</dd>
          </div>
          <div className="py-3.5 flex justify-between gap-4">
            <dt className="text-slate-500 shrink-0">Academic Year</dt>
            <dd className="text-slate-900 font-medium text-right tabular-nums">
              {student.academicYear}
            </dd>
          </div>
          <div className="py-3.5 flex justify-between gap-4">
            <dt className="text-slate-500 shrink-0">Registered On</dt>
            <dd className="font-mono text-xs text-slate-700 text-right tabular-nums">
              {formatUtcTimestamp(student.createdAt)}
            </dd>
          </div>
          <div className="py-3.5 flex justify-between gap-4">
            <dt className="text-slate-500 shrink-0">Last Updated</dt>
            <dd className="font-mono text-xs text-slate-700 text-right tabular-nums">
              {formatUtcTimestamp(student.updatedAt)}
            </dd>
          </div>
        </dl>

        <div className="flex items-center justify-between gap-3 px-6 py-4 bg-slate-50 border-t border-slate-200">
          <button
            type="button"
            onClick={() => {
              const target = student;
              onClose();
              onDelete(target);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-red-700 bg-white border border-red-200 rounded-lg hover:bg-red-50 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
          >
            <Trash2 className="h-4 w-4" />
            <span>Delete</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-100 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
            >
              Close
            </button>
            <button
              type="button"
              onClick={() => {
                const target = student;
                onClose();
                onEdit(target);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
            >
              <Pencil className="h-4 w-4" />
              <span>Edit Record</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
