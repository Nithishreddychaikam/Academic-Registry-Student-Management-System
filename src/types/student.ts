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

export interface StudentFormValues {
  studentId: string;
  name: string;
  email: string;
  department: string;
  academicYear: AcademicYear | '';
}

export interface DepartmentSummary {
  department: string;
  count: number;
}

export interface YearSummary {
  academicYear: AcademicYear;
  count: number;
}

export interface DirectoryMeta {
  totalCount: number;
  filteredCount: number;
  departments: DepartmentSummary[];
  yearCounts: YearSummary[];
}

export type SortField = 'studentId' | 'name' | 'email' | 'department' | 'academicYear' | 'createdAt';
export type SortOrder = 'asc' | 'desc';

export interface StudentQueryParams {
  search: string;
  department: string;
  academicYear: string;
  sortBy: SortField;
  sortOrder: SortOrder;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error';
  text: string;
}
