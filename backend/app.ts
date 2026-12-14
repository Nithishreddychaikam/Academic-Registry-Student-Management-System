import express, { type Express, type NextFunction, type Request, type Response } from 'express';
import { db, initializeDatabase } from './db.ts';
import { studentsRouter } from './routes/students.ts';

export function registerBackend(app: Express): void {
  initializeDatabase();

  app.use(express.json({ limit: '100kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    try {
      db.prepare('SELECT 1').get();
      res.json({ status: 'ok', database: 'sqlite' });
    } catch {
      res.status(500).json({ status: 'error', message: 'Database unavailable' });
    }
  });

  app.use('/api/students', studentsRouter);

  // Return clean JSON 404 for unknown API endpoints
  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({ message: 'API endpoint not found.' });
  });

  // Centralized error handler for malformed JSON or unexpected errors
  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof SyntaxError && 'body' in err) {
      res.status(400).json({ message: 'Invalid JSON request payload.' });
      return;
    }
    console.error('Unhandled backend error:', err);
    res.status(500).json({ message: 'An unexpected server error occurred.' });
  });
}
