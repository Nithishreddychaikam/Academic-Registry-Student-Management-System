# Academic Registry — Student Management System

A full-stack Student Management System built with **React**, **Node.js**, **Express.js**, **SQLite (`better-sqlite3`)**, and **Tailwind CSS**.

## Project Structure

Frontend and backend modules are organized into separate directories with a single unified startup command:

```text
├── backend/                     # Express REST API & SQLite persistence
│   ├── app.ts                   # Express app setup, health check, error handling
│   ├── constants.ts             # Canonical academic years & departments
│   ├── db.ts                    # Persistent SQLite connection & schema initialization
│   ├── data/
│   │   └── students.db          # Auto-created persistent SQLite database file
│   ├── routes/
│   │   └── students.ts          # Parameterized SQL CRUD & search/filter routes
│   └── validators/
│       └── studentValidator.ts  # Request validation & sanitization
├── src/                         # React frontend application
│   ├── api/
│   │   └── studentsApi.ts       # Typed REST client for /api/students
│   ├── components/              # Dashboard, table, modals, sidebar, and toast UI
│   ├── types/
│   │   └── student.ts           # Frontend types & constants
│   ├── utils/
│   │   └── validation.ts        # Form validation, date formatting, CSV export
│   ├── App.tsx                  # Main dashboard state & workflows
│   ├── index.css                # Tailwind CSS v4 & typography setup
│   └── main.tsx                 # React entry point
├── server.ts                    # Unified Node/Express + Vite server (port 3000)
├── index.html                   # HTML shell & Google Fonts
└── package.json                 # Single-command startup scripts
```

## Prerequisites

- **Node.js** v20+ (tested on Node v22)
- **npm** v9+

## Local Setup & Startup

1. **Install dependencies:**

   ```bash
   npm install
   ```

2. **Start the application with a single command:**

   ```bash
   npm run dev
   ```

   Or start the server and automatically open it in your default browser:

   ```bash
   npm run dev:open
   ```

3. **Open in browser:**

   Visit [http://localhost:3000](http://localhost:3000).

   On first startup, the backend automatically creates `backend/data/students.db`, sets up the `students` table and indexes, and seeds 10 sample records when the table is empty. Any records you add, edit, or delete are saved persistently in `backend/data/students.db`.

## Production Build

```bash
npm run build
npm start
```

## REST API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Verify Express server and SQLite connectivity |
| `GET` | `/api/students` | List, search (`?search=`), filter (`?department=`, `?academicYear=`), and sort records |
| `GET` | `/api/students/:id` | Retrieve a single student record by ID |
| `POST` | `/api/students` | Create a new student record with validation & uniqueness checks |
| `PUT` | `/api/students/:id` | Update an existing student record |
| `DELETE` | `/api/students/:id` | Permanently delete a student record |
