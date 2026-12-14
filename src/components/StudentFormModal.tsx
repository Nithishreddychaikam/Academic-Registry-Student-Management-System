import { AlertCircle, X } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ApiError } from '../api/studentsApi';
import {
  ACADEMIC_YEARS,
  DEPARTMENTS,
  type StudentFormValues,
  type StudentRecord,
} from '../types/student';
import { validateStudentForm } from '../utils/validation';

interface StudentFormModalProps {
  open: boolean;
  mode: 'add' | 'edit';
  initialStudent: StudentRecord | null;
  onClose: () => void;
  onSubmit: (values: StudentFormValues) => Promise<void>;
}

const EMPTY_FORM: StudentFormValues = {
  studentId: '',
  name: '',
  email: '',
  department: '',
  academicYear: '',
};

export function StudentFormModal({
  open,
  mode,
  initialStudent,
  onClose,
  onSubmit,
}: StudentFormModalProps) {
  const [values, setValues] = useState<StudentFormValues>(EMPTY_FORM);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const firstInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) {
      return;
    }

    if (mode === 'edit' && initialStudent) {
      setValues({
        studentId: initialStudent.studentId,
        name: initialStudent.name,
        email: initialStudent.email,
        department: initialStudent.department,
        academicYear: initialStudent.academicYear,
      });
    } else {
      setValues(EMPTY_FORM);
    }

    setErrors({});
    setFormError(null);
    setTouched({});
    setSubmitting(false);

    const timer = window.setTimeout(() => {
      firstInputRef.current?.focus();
    }, 30);

    return () => window.clearTimeout(timer);
  }, [open, mode, initialStudent]);

  useEffect(() => {
    if (!open) {
      return;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !submitting) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, submitting, onClose]);

  if (!open) {
    return null;
  }

  const departmentOptions = Array.from(
    new Set(
      values.department && !DEPARTMENTS.includes(values.department as (typeof DEPARTMENTS)[number])
        ? [...DEPARTMENTS, values.department]
        : [...DEPARTMENTS],
    ),
  );

  const handleFieldChange = (field: keyof StudentFormValues, value: string) => {
    const nextValues = { ...values, [field]: value };
    setValues(nextValues);
    setFormError(null);

    if (touched[field]) {
      const nextErrors = validateStudentForm(nextValues);
      setErrors((prev) => {
        const updated = { ...prev };
        if (nextErrors[field]) {
          updated[field] = nextErrors[field];
        } else {
          delete updated[field];
        }
        return updated;
      });
    }
  };

  const handleFieldBlur = (field: keyof StudentFormValues) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const nextErrors = validateStudentForm(values);
    setErrors((prev) => {
      const updated = { ...prev };
      if (nextErrors[field]) {
        updated[field] = nextErrors[field];
      } else {
        delete updated[field];
      }
      return updated;
    });
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const clientErrors = validateStudentForm(values);

    if (Object.keys(clientErrors).length > 0) {
      setErrors(clientErrors);
      setTouched({
        studentId: true,
        name: true,
        email: true,
        department: true,
        academicYear: true,
      });
      setFormError('Please correct the highlighted fields before saving.');
      return;
    }

    setSubmitting(true);
    setFormError(null);
    setErrors({});

    try {
      await onSubmit({
        studentId: values.studentId.trim().toUpperCase(),
        name: values.name.trim(),
        email: values.email.trim().toLowerCase(),
        department: values.department.trim(),
        academicYear: values.academicYear,
      });
      onClose();
    } catch (err) {
      if (err instanceof ApiError) {
        if (Object.keys(err.errors).length > 0) {
          setErrors(err.errors);
        }
        setFormError(err.message);
      } else {
        setFormError('Unable to save student record. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="student-modal-title"
    >
      <div className="w-full max-w-lg bg-white border border-slate-200 rounded-xl shadow-lg overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <div>
            <h2 id="student-modal-title" className="text-lg font-semibold text-slate-900">
              {mode === 'add' ? 'Add Student Record' : 'Edit Student Record'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {mode === 'add'
                ? 'Create a new student entry in the SQLite registry.'
                : `Updating record for ${initialStudent?.studentId ?? ''}.`}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close dialog"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="p-6 space-y-4">
          {formError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 px-3.5 py-2.5 text-sm text-red-800 bg-red-50 border border-red-200 rounded-lg"
            >
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-red-600" />
              <span>{formError}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="field-student-id" className="block text-sm font-medium text-slate-800">
                Student ID
              </label>
              <input
                ref={firstInputRef}
                id="field-student-id"
                type="text"
                value={values.studentId}
                onChange={(e) => handleFieldChange('studentId', e.target.value)}
                onBlur={() => handleFieldBlur('studentId')}
                placeholder="STU-2026-111"
                disabled={submitting}
                aria-invalid={Boolean(errors.studentId)}
                className={`w-full px-3 py-2 text-sm font-mono bg-white border rounded-lg transition-colors focus:outline-none focus:ring-2 ${
                  errors.studentId
                    ? 'border-red-500 focus:ring-red-200'
                    : 'border-slate-300 focus:border-blue-700 focus:ring-blue-100'
                }`}
              />
              {errors.studentId && (
                <p className="text-xs text-red-600">{errors.studentId}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="field-academic-year"
                className="block text-sm font-medium text-slate-800"
              >
                Academic Year
              </label>
              <select
                id="field-academic-year"
                value={values.academicYear}
                onChange={(e) => handleFieldChange('academicYear', e.target.value)}
                onBlur={() => handleFieldBlur('academicYear')}
                disabled={submitting}
                aria-invalid={Boolean(errors.academicYear)}
                className={`w-full px-3 py-2 text-sm bg-white border rounded-lg transition-colors focus:outline-none focus:ring-2 ${
                  errors.academicYear
                    ? 'border-red-500 focus:ring-red-200'
                    : 'border-slate-300 focus:border-blue-700 focus:ring-blue-100'
                }`}
              >
                <option value="">Select year...</option>
                {ACADEMIC_YEARS.map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
              </select>
              {errors.academicYear && (
                <p className="text-xs text-red-600">{errors.academicYear}</p>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="field-name" className="block text-sm font-medium text-slate-800">
              Full Name
            </label>
            <input
              id="field-name"
              type="text"
              value={values.name}
              onChange={(e) => handleFieldChange('name', e.target.value)}
              onBlur={() => handleFieldBlur('name')}
              placeholder="e.g., Jordan Patel"
              disabled={submitting}
              aria-invalid={Boolean(errors.name)}
              className={`w-full px-3 py-2 text-sm bg-white border rounded-lg transition-colors focus:outline-none focus:ring-2 ${
                errors.name
                  ? 'border-red-500 focus:ring-red-200'
                  : 'border-slate-300 focus:border-blue-700 focus:ring-blue-100'
              }`}
            />
            {errors.name && <p className="text-xs text-red-600">{errors.name}</p>}
          </div>

          <div className="space-y-1.5">
            <label htmlFor="field-email" className="block text-sm font-medium text-slate-800">
              Email Address
            </label>
            <input
              id="field-email"
              type="email"
              value={values.email}
              onChange={(e) => handleFieldChange('email', e.target.value)}
              onBlur={() => handleFieldBlur('email')}
              placeholder="jordan.patel@university.edu"
              disabled={submitting}
              aria-invalid={Boolean(errors.email)}
              className={`w-full px-3 py-2 text-sm bg-white border rounded-lg transition-colors focus:outline-none focus:ring-2 ${
                errors.email
                  ? 'border-red-500 focus:ring-red-200'
                  : 'border-slate-300 focus:border-blue-700 focus:ring-blue-100'
              }`}
            />
            {errors.email && <p className="text-xs text-red-600">{errors.email}</p>}
          </div>

          <div className="space-y-1.5">
            <label htmlFor="field-department" className="block text-sm font-medium text-slate-800">
              Department
            </label>
            <select
              id="field-department"
              value={values.department}
              onChange={(e) => handleFieldChange('department', e.target.value)}
              onBlur={() => handleFieldBlur('department')}
              disabled={submitting}
              aria-invalid={Boolean(errors.department)}
              className={`w-full px-3 py-2 text-sm bg-white border rounded-lg transition-colors focus:outline-none focus:ring-2 ${
                errors.department
                  ? 'border-red-500 focus:ring-red-200'
                  : 'border-slate-300 focus:border-blue-700 focus:ring-blue-100'
              }`}
            >
              <option value="">Select department...</option>
              {departmentOptions.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
            {errors.department && <p className="text-xs text-red-600">{errors.department}</p>}
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors disabled:opacity-50 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors disabled:opacity-60 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2"
            >
              {submitting
                ? mode === 'add'
                  ? 'Adding...'
                  : 'Saving...'
                : mode === 'add'
                  ? 'Add Student'
                  : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
