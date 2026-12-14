import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';

const isVercel = Boolean(process.env.VERCEL);
const DATA_DIR = isVercel
  ? path.join('/tmp', 'data')
  : path.resolve(process.cwd(), 'backend', 'data');
const DB_PATH = path.resolve(DATA_DIR, 'students.db');

fs.mkdirSync(DATA_DIR, { recursive: true });

export const db = new Database(DB_PATH);

// Enable Write-Ahead Logging and strict foreign keys for durability and concurrency.
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

export function initializeDatabase(): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS students (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      department TEXT NOT NULL,
      academic_year TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_students_department ON students(department);
    CREATE INDEX IF NOT EXISTS idx_students_academic_year ON students(academic_year);
    CREATE INDEX IF NOT EXISTS idx_students_name ON students(name);
  `);

  const row = db.prepare('SELECT COUNT(*) AS count FROM students').get() as { count: number };

  if (row.count === 0) {
    const seedStudents = [
      {
        studentId: 'STU-2026-101',
        name: 'Aarav Mehta',
        email: 'aarav.mehta@university.edu',
        department: 'Computer Science',
        academicYear: '3rd Year',
      },
      {
        studentId: 'STU-2026-102',
        name: 'Elena Rostova',
        email: 'elena.rostova@university.edu',
        department: 'Data Science',
        academicYear: '4th Year',
      },
      {
        studentId: 'STU-2026-103',
        name: 'Marcus Vance',
        email: 'marcus.vance@university.edu',
        department: 'Electrical Engineering',
        academicYear: '2nd Year',
      },
      {
        studentId: 'STU-2026-104',
        name: 'Priya Nair',
        email: 'priya.nair@university.edu',
        department: 'Computer Science',
        academicYear: '1st Year',
      },
      {
        studentId: 'STU-2026-105',
        name: 'Daniel Okafor',
        email: 'daniel.okafor@university.edu',
        department: 'Mechanical Engineering',
        academicYear: '3rd Year',
      },
      {
        studentId: 'STU-2026-106',
        name: 'Sophia Chen',
        email: 'sophia.chen@university.edu',
        department: 'Biotechnology',
        academicYear: 'Graduate',
      },
      {
        studentId: 'STU-2026-107',
        name: 'Liam Gallagher',
        email: 'liam.gallagher@university.edu',
        department: 'Business Administration',
        academicYear: '2nd Year',
      },
      {
        studentId: 'STU-2026-108',
        name: 'Nadia Al-Mansoor',
        email: 'nadia.almansoor@university.edu',
        department: 'Mathematics',
        academicYear: '4th Year',
      },
      {
        studentId: 'STU-2026-109',
        name: 'Lucas Silva',
        email: 'lucas.silva@university.edu',
        department: 'Civil Engineering',
        academicYear: '1st Year',
      },
      {
        studentId: 'STU-2026-110',
        name: 'Hannah Lindqvist',
        email: 'hannah.lindqvist@university.edu',
        department: 'Data Science',
        academicYear: 'Graduate',
      },
    ];

    const insertStmt = db.prepare(`
      INSERT INTO students (student_id, name, email, department, academic_year)
      VALUES (?, ?, ?, ?, ?)
    `);

    const seedTransaction = db.transaction((items: typeof seedStudents) => {
      for (const item of items) {
        insertStmt.run(
          item.studentId,
          item.name,
          item.email,
          item.department,
          item.academicYear,
        );
      }
    });

    seedTransaction(seedStudents);
  }
}

// Ensure the schema and seed data exist whenever the database module is loaded (including Vercel cold starts).
initializeDatabase();

export function getDatabasePath(): string {
  return DB_PATH;
}