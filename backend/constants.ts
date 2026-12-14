export const ACADEMIC_YEARS = [
  '1st Year',
  '2nd Year',
  '3rd Year',
  '4th Year',
  'Graduate',
] as const;

export type AcademicYear = (typeof ACADEMIC_YEARS)[number];

export const DEPARTMENTS = [
  'Computer Science',
  'Data Science',
  'Electrical Engineering',
  'Mechanical Engineering',
  'Civil Engineering',
  'Biotechnology',
  'Business Administration',
  'Mathematics',
] as const;

export interface StudentRecord {
  id: number;
  studentId: string;
  name: string;
  email: string;
  department: string;
  academicYear: AcademicYear;
  createdAt: string;
  updatedAt: string;
}
