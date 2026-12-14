import { Router, type Request, type Response } from 'express';
import { ACADEMIC_YEARS, type StudentRecord } from '../constants.ts';
import { db } from '../db.ts';
import { parsePositiveInt, validateStudentInput } from '../validators/studentValidator.ts';

interface StudentRow {
  id: number;
  student_id: string;
  name: string;
  email: string;
  department: string;
  academic_year: string;
  created_at: string;
  updated_at: string;
}

const SORT_COLUMN_MAP: Record<string, string> = {
  studentId: 'student_id',
  name: 'name',
  email: 'email',
  department: 'department',
  academicYear: 'academic_year',
  createdAt: 'created_at',
  updatedAt: 'updated_at',
};

function mapRowToStudent(row: StudentRow): StudentRecord {
  return {
    id: row.id,
    studentId: row.student_id,
    name: row.name,
    email: row.email,
    department: row.department,
    academicYear: row.academic_year as StudentRecord['academicYear'],
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function escapeLikePattern(input: string): string {
  return input.replace(/[\\%_]/g, '\\$&');
}

function handleSqliteConstraintError(err: unknown, res: Response): boolean {
  if (
    err &&
    typeof err === 'object' &&
    'code' in err &&
    (err as { code?: string }).code === 'SQLITE_CONSTRAINT_UNIQUE'
  ) {
    const message = err instanceof Error ? err.message : '';
    if (message.includes('students.student_id')) {
      res.status(409).json({
        message: 'A student with this Student ID already exists.',
        errors: { studentId: 'This Student ID is already registered.' },
      });
      return true;
    }
    if (message.includes('students.email')) {
      res.status(409).json({
        message: 'A student with this email address already exists.',
        errors: { email: 'This email address is already registered.' },
      });
      return true;
    }
    res.status(409).json({
      message: 'A student with duplicate unique fields already exists.',
    });
    return true;
  }
  return false;
}

export const studentsRouter = Router();

// GET /api/students — Search, filter, sort, and return directory summary counts
studentsRouter.get('/', (req: Request, res: Response) => {
  try {
    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
    const department = typeof req.query.department === 'string' ? req.query.department.trim() : '';
    const academicYear = typeof req.query.academicYear === 'string' ? req.query.academicYear.trim() : '';
    const sortByParam = typeof req.query.sortBy === 'string' ? req.query.sortBy : 'createdAt';
    const sortOrderParam = typeof req.query.sortOrder === 'string' ? req.query.sortOrder.toLowerCase() : 'desc';

    const sortColumn = SORT_COLUMN_MAP[sortByParam] ?? 'created_at';
    const sortDirection = sortOrderParam === 'asc' ? 'ASC' : 'DESC';

    const whereClauses: string[] = [];
    const params: string[] = [];

    if (search) {
      const escaped = `%${escapeLikePattern(search)}%`;
      whereClauses.push(
        "(student_id LIKE ? ESCAPE '\\' OR name LIKE ? ESCAPE '\\' OR email LIKE ? ESCAPE '\\' OR department LIKE ? ESCAPE '\\')",
      );
      params.push(escaped, escaped, escaped, escaped);
    }

    if (department && department !== 'all') {
      whereClauses.push('department = ?');
      params.push(department);
    }

    if (academicYear && academicYear !== 'all') {
      whereClauses.push('academic_year = ?');
      params.push(academicYear);
    }

    const whereSql = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';
    const querySql = `
      SELECT id, student_id, name, email, department, academic_year, created_at, updated_at
      FROM students
      ${whereSql}
      ORDER BY ${sortColumn} COLLATE NOCASE ${sortDirection}, id DESC
    `;

    const rows = db.prepare(querySql).all(...params) as StudentRow[];
    const students = rows.map(mapRowToStudent);

    const totalRow = db.prepare('SELECT COUNT(*) AS count FROM students').get() as { count: number };
    const deptRows = db
      .prepare(
        `
        SELECT department, COUNT(*) AS count
        FROM students
        GROUP BY department
        ORDER BY count DESC, department ASC
      `,
      )
      .all() as Array<{ department: string; count: number }>;

    const yearRows = db
      .prepare(
        `
        SELECT academic_year AS academicYear, COUNT(*) AS count
        FROM students
        GROUP BY academic_year
      `,
      )
      .all() as Array<{ academicYear: string; count: number }>;

    const yearMap = new Map(yearRows.map((entry) => [entry.academicYear, entry.count]));
    const yearCounts = ACADEMIC_YEARS.map((year) => ({
      academicYear: year,
      count: yearMap.get(year) ?? 0,
    }));

    res.json({
      students,
      meta: {
        totalCount: totalRow.count,
        filteredCount: students.length,
        departments: deptRows,
        yearCounts,
      },
    });
  } catch (err) {
    console.error('Failed to fetch students:', err);
    res.status(500).json({ message: 'Unable to load student records from the database.' });
  }
});

// GET /api/students/:id — Fetch a single student record by numeric ID
studentsRouter.get('/:id', (req: Request, res: Response) => {
  const id = parsePositiveInt(req.params.id);
  if (!id) {
    res.status(400).json({ message: 'Invalid student record ID.' });
    return;
  }

  try {
    const row = db
      .prepare(
        `
        SELECT id, student_id, name, email, department, academic_year, created_at, updated_at
        FROM students
        WHERE id = ?
      `,
      )
      .get(id) as StudentRow | undefined;

    if (!row) {
      res.status(404).json({ message: 'Student record not found.' });
      return;
    }

    res.json({ student: mapRowToStudent(row) });
  } catch (err) {
    console.error('Failed to fetch student:', err);
    res.status(500).json({ message: 'Unable to retrieve student record.' });
  }
});

// POST /api/students — Create a new student record using parameterized SQL
studentsRouter.post('/', (req: Request, res: Response) => {
  const validation = validateStudentInput(req.body);
  if (!validation.valid || !validation.data) {
    res.status(400).json({
      message: 'Please review the highlighted form fields.',
      errors: validation.errors,
    });
    return;
  }

  const { studentId, name, email, department, academicYear } = validation.data;

  try {
    const insertResult = db
      .prepare(
        `
        INSERT INTO students (student_id, name, email, department, academic_year)
        VALUES (?, ?, ?, ?, ?)
      `,
      )
      .run(studentId, name, email, department, academicYear);

    const createdRow = db
      .prepare(
        `
        SELECT id, student_id, name, email, department, academic_year, created_at, updated_at
        FROM students
        WHERE id = ?
      `,
      )
      .get(insertResult.lastInsertRowid) as StudentRow;

    res.status(201).json({
      message: `Student ${name} (${studentId}) added successfully.`,
      student: mapRowToStudent(createdRow),
    });
  } catch (err) {
    if (handleSqliteConstraintError(err, res)) {
      return;
    }
    console.error('Failed to create student:', err);
    res.status(500).json({ message: 'Unable to save student record.' });
  }
});

// PUT /api/students/:id — Update an existing student record using parameterized SQL
studentsRouter.put('/:id', (req: Request, res: Response) => {
  const id = parsePositiveInt(req.params.id);
  if (!id) {
    res.status(400).json({ message: 'Invalid student record ID.' });
    return;
  }

  const validation = validateStudentInput(req.body);
  if (!validation.valid || !validation.data) {
    res.status(400).json({
      message: 'Please review the highlighted form fields.',
      errors: validation.errors,
    });
    return;
  }

  const { studentId, name, email, department, academicYear } = validation.data;

  try {
    const existing = db.prepare('SELECT id FROM students WHERE id = ?').get(id) as
      | { id: number }
      | undefined;

    if (!existing) {
      res.status(404).json({ message: 'Student record not found.' });
      return;
    }

    db.prepare(
      `
      UPDATE students
      SET student_id = ?,
          name = ?,
          email = ?,
          department = ?,
          academic_year = ?,
          updated_at = datetime('now')
      WHERE id = ?
    `,
    ).run(studentId, name, email, department, academicYear, id);

    const updatedRow = db
      .prepare(
        `
        SELECT id, student_id, name, email, department, academic_year, created_at, updated_at
        FROM students
        WHERE id = ?
      `,
      )
      .get(id) as StudentRow;

    res.json({
      message: `Student ${name} (${studentId}) updated successfully.`,
      student: mapRowToStudent(updatedRow),
    });
  } catch (err) {
    if (handleSqliteConstraintError(err, res)) {
      return;
    }
    console.error('Failed to update student:', err);
    res.status(500).json({ message: 'Unable to update student record.' });
  }
});

// DELETE /api/students/:id — Delete a student record using parameterized SQL
studentsRouter.delete('/:id', (req: Request, res: Response) => {
  const id = parsePositiveInt(req.params.id);
  if (!id) {
    res.status(400).json({ message: 'Invalid student record ID.' });
    return;
  }

  try {
    const existing = db
      .prepare('SELECT id, student_id, name FROM students WHERE id = ?')
      .get(id) as { id: number; student_id: string; name: string } | undefined;

    if (!existing) {
      res.status(404).json({ message: 'Student record not found.' });
      return;
    }

    db.prepare('DELETE FROM students WHERE id = ?').run(id);

    res.json({
      message: `Removed ${existing.name} (${existing.student_id}) from registry.`,
      deletedId: id,
    });
  } catch (err) {
    console.error('Failed to delete student:', err);
    res.status(500).json({ message: 'Unable to delete student record.' });
  }
});
