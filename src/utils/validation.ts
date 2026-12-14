import { ACADEMIC_YEARS, type StudentFormValues, type StudentRecord } from '../types/student';

const STUDENT_ID_REGEX = /^[A-Za-z0-9][A-Za-z0-9_-]{1,29}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateStudentForm(values: StudentFormValues): Record<string, string> {
  const errors: Record<string, string> = {};

  const studentId = values.studentId.trim();
  const name = values.name.trim();
  const email = values.email.trim();
  const department = values.department.trim();
  const academicYear = values.academicYear;

  if (!studentId) {
    errors.studentId = 'Student ID is required.';
  } else if (studentId.length < 3 || studentId.length > 30) {
    errors.studentId = 'Student ID must be 3 to 30 characters.';
  } else if (!STUDENT_ID_REGEX.test(studentId)) {
    errors.studentId = 'Use only letters, numbers, hyphens, or underscores.';
  }

  if (!name) {
    errors.name = 'Full name is required.';
  } else if (name.length < 2 || name.length > 100) {
    errors.name = 'Full name must be 2 to 100 characters.';
  }

  if (!email) {
    errors.email = 'Email address is required.';
  } else if (email.length > 120 || !EMAIL_REGEX.test(email)) {
    errors.email = 'Enter a valid email address (e.g., name@university.edu).';
  }

  if (!department) {
    errors.department = 'Please select a department.';
  } else if (department.length < 2 || department.length > 80) {
    errors.department = 'Department must be 2 to 80 characters.';
  }

  if (!academicYear) {
    errors.academicYear = 'Please select an academic year.';
  } else if (!ACADEMIC_YEARS.includes(academicYear)) {
    errors.academicYear = 'Select a valid academic year.';
  }

  return errors;
}

export function formatUtcTimestamp(sqlTimestamp: string): string {
  // SQLite datetime('now') produces 'YYYY-MM-DD HH:MM:SS' in UTC
  const isoString = sqlTimestamp.includes('T')
    ? sqlTimestamp
    : `${sqlTimestamp.replace(' ', 'T')}Z`;
  const parsed = new Date(isoString);
  if (Number.isNaN(parsed.getTime())) {
    return sqlTimestamp;
  }
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(parsed);
}

function escapeCsvCell(value: string): string {
  const safeValue = /^[=+\-@]/.test(value) ? `'${value}` : value;
  return `"${safeValue.replace(/"/g, '""')}"`;
}

export function exportStudentsToCsv(students: StudentRecord[]): void {
  const headers = ['Student ID', 'Name', 'Email', 'Department', 'Academic Year', 'Created At'];
  const rows = students.map((student) =>
    [
      escapeCsvCell(student.studentId),
      escapeCsvCell(student.name),
      escapeCsvCell(student.email),
      escapeCsvCell(student.department),
      escapeCsvCell(student.academicYear),
      escapeCsvCell(student.createdAt),
    ].join(','),
  );

  const csvContent = [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `student-records-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
