import { ACADEMIC_YEARS, type AcademicYear } from '../constants.ts';

export interface ValidatedStudentPayload {
  studentId: string;
  name: string;
  email: string;
  department: string;
  academicYear: AcademicYear;
}

export interface ValidationResult {
  valid: boolean;
  data?: ValidatedStudentPayload;
  errors: Record<string, string>;
}

const STUDENT_ID_REGEX = /^[A-Za-z0-9][A-Za-z0-9_-]{1,29}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateStudentInput(raw: unknown): ValidationResult {
  const errors: Record<string, string> = {};

  if (!raw || typeof raw !== 'object') {
    return {
      valid: false,
      errors: { form: 'Request body must be a JSON object.' },
    };
  }

  const body = raw as Record<string, unknown>;

  const studentId = typeof body.studentId === 'string' ? body.studentId.trim().toUpperCase() : '';
  const name = typeof body.name === 'string' ? body.name.trim().replace(/\s+/g, ' ') : '';
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const department = typeof body.department === 'string' ? body.department.trim().replace(/\s+/g, ' ') : '';
  const academicYear = typeof body.academicYear === 'string' ? body.academicYear.trim() : '';

  if (!studentId) {
    errors.studentId = 'Student ID is required.';
  } else if (studentId.length < 3 || studentId.length > 30) {
    errors.studentId = 'Student ID must be between 3 and 30 characters.';
  } else if (!STUDENT_ID_REGEX.test(studentId)) {
    errors.studentId = 'Student ID may only contain letters, numbers, hyphens, and underscores.';
  }

  if (!name) {
    errors.name = 'Full name is required.';
  } else if (name.length < 2 || name.length > 100) {
    errors.name = 'Full name must be between 2 and 100 characters.';
  }

  if (!email) {
    errors.email = 'Email address is required.';
  } else if (email.length > 120 || !EMAIL_REGEX.test(email)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!department) {
    errors.department = 'Department is required.';
  } else if (department.length < 2 || department.length > 80) {
    errors.department = 'Department must be between 2 and 80 characters.';
  }

  if (!academicYear) {
    errors.academicYear = 'Academic year is required.';
  } else if (!ACADEMIC_YEARS.includes(academicYear as AcademicYear)) {
    errors.academicYear = `Academic year must be one of: ${ACADEMIC_YEARS.join(', ')}.`;
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    data: {
      studentId,
      name,
      email,
      department,
      academicYear: academicYear as AcademicYear,
    },
    errors: {},
  };
}

export function parsePositiveInt(value: string): number | null {
  if (!/^\d+$/.test(value)) {
    return null;
  }
  const parsed = Number.parseInt(value, 10);
  if (!Number.isSafeInteger(parsed) || parsed <= 0) {
    return null;
  }
  return parsed;
}
