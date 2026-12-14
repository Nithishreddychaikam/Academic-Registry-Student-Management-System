import type {
  DirectoryMeta,
  StudentFormValues,
  StudentQueryParams,
  StudentRecord,
} from '../types/student';

export class ApiError extends Error {
  status: number;
  errors: Record<string, string>;

  constructor(message: string, status: number, errors: Record<string, string> = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errors = errors;
  }
}

async function parseJsonResponse<T>(response: Response): Promise<T> {
  let payload: Record<string, unknown> | null = null;
  try {
    payload = (await response.json()) as Record<string, unknown>;
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const message =
      payload && typeof payload.message === 'string'
        ? payload.message
        : `Request failed with status ${response.status}.`;
    const errors =
      payload && payload.errors && typeof payload.errors === 'object'
        ? (payload.errors as Record<string, string>)
        : {};
    throw new ApiError(message, response.status, errors);
  }

  return payload as T;
}

export async function fetchStudents(
  params: StudentQueryParams,
  signal?: AbortSignal,
): Promise<{ students: StudentRecord[]; meta: DirectoryMeta }> {
  const query = new URLSearchParams();
  if (params.search.trim()) {
    query.set('search', params.search.trim());
  }
  if (params.department && params.department !== 'all') {
    query.set('department', params.department);
  }
  if (params.academicYear && params.academicYear !== 'all') {
    query.set('academicYear', params.academicYear);
  }
  query.set('sortBy', params.sortBy);
  query.set('sortOrder', params.sortOrder);

  const response = await fetch(`/api/students?${query.toString()}`, { signal });
  return parseJsonResponse<{ students: StudentRecord[]; meta: DirectoryMeta }>(response);
}

export async function createStudent(
  values: StudentFormValues,
): Promise<{ student: StudentRecord; message: string }> {
  const response = await fetch('/api/students', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(values),
  });
  return parseJsonResponse<{ student: StudentRecord; message: string }>(response);
}

export async function updateStudent(
  id: number,
  values: StudentFormValues,
): Promise<{ student: StudentRecord; message: string }> {
  const response = await fetch(`/api/students/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(values),
  });
  return parseJsonResponse<{ student: StudentRecord; message: string }>(response);
}

export async function deleteStudent(
  id: number,
): Promise<{ deletedId: number; message: string }> {
  const response = await fetch(`/api/students/${id}`, {
    method: 'DELETE',
  });
  return parseJsonResponse<{ deletedId: number; message: string }>(response);
}
