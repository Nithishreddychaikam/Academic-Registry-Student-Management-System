import { Download, Menu, Plus, RotateCcw, Search, X } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ApiError,
  createStudent,
  deleteStudent,
  fetchStudents,
  updateStudent,
} from './api/studentsApi';
import { DeleteConfirmModal } from './components/DeleteConfirmModal';
import { DepartmentOverview } from './components/DepartmentOverview';
import { Sidebar, type ActiveView } from './components/Sidebar';
import { StudentDetailModal } from './components/StudentDetailModal';
import { StudentFormModal } from './components/StudentFormModal';
import { StudentTable } from './components/StudentTable';
import { SummaryStrip } from './components/SummaryStrip';
import { ToastBanner } from './components/ToastBanner';
import {
  ACADEMIC_YEARS,
  DEPARTMENTS,
  type DirectoryMeta,
  type SortField,
  type SortOrder,
  type StudentFormValues,
  type StudentRecord,
  type ToastMessage,
} from './types/student';
import { exportStudentsToCsv } from './utils/validation';

const INITIAL_META: DirectoryMeta = {
  totalCount: 0,
  filteredCount: 0,
  departments: [],
  yearCounts: ACADEMIC_YEARS.map((academicYear) => ({ academicYear, count: 0 })),
};

export default function App() {
  const [activeView, setActiveView] = useState<ActiveView>('directory');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [students, setStudents] = useState<StudentRecord[]>([]);
  const [meta, setMeta] = useState<DirectoryMeta>(INITIAL_META);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('all');
  const [yearFilter, setYearFilter] = useState('all');
  const [sortBy, setSortBy] = useState<SortField>('createdAt');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');

  const [formModalState, setFormModalState] = useState<{
    open: boolean;
    mode: 'add' | 'edit';
    student: StudentRecord | null;
  }>({ open: false, mode: 'add', student: null });
  const [viewingStudent, setViewingStudent] = useState<StudentRecord | null>(null);
  const [deletingStudent, setDeletingStudent] = useState<StudentRecord | null>(null);

  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const pushToast = useCallback((type: 'success' | 'error', text: string) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-2), { id, type, text }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4500);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  // Debounce search input to avoid redundant queries while typing
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput);
    }, 180);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  // Keyboard shortcut '/' focuses search bar when no modal is open
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        event.key === '/' &&
        !formModalState.open &&
        !viewingStudent &&
        !deletingStudent &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'SELECT' &&
        document.activeElement?.tagName !== 'TEXTAREA'
      ) {
        event.preventDefault();
        setActiveView('directory');
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [formModalState.open, viewingStudent, deletingStudent]);

  const loadStudents = useCallback(
    async (signal?: AbortSignal) => {
      setLoading(true);
      setError(null);
      try {
        const result = await fetchStudents(
          {
            search: debouncedSearch,
            department: departmentFilter,
            academicYear: yearFilter,
            sortBy,
            sortOrder,
          },
          signal,
        );
        setStudents(result.students);
        setMeta(result.meta);
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
        const message =
          err instanceof ApiError
            ? err.message
            : 'Could not connect to the Express backend service.';
        setError(message);
      } finally {
        setLoading(false);
      }
    },
    [debouncedSearch, departmentFilter, yearFilter, sortBy, sortOrder],
  );

  useEffect(() => {
    const controller = new AbortController();
    loadStudents(controller.signal);
    return () => controller.abort();
  }, [loadStudents]);

  const allDepartments = useMemo(() => {
    const fromDb = meta.departments.map((d) => d.department);
    return Array.from(new Set([...DEPARTMENTS, ...fromDb])).sort((a, b) => a.localeCompare(b));
  }, [meta.departments]);

  const hasActiveFilters =
    searchInput.trim().length > 0 || departmentFilter !== 'all' || yearFilter !== 'all';

  const handleSort = (field: SortField) => {
    if (sortBy === field) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
  };

  const handleResetFilters = () => {
    setSearchInput('');
    setDebouncedSearch('');
    setDepartmentFilter('all');
    setYearFilter('all');
  };

  const handleOpenAddModal = () => {
    setFormModalState({ open: true, mode: 'add', student: null });
  };

  const handleOpenEditModal = (student: StudentRecord) => {
    setFormModalState({ open: true, mode: 'edit', student });
  };

  const handleFormSubmit = async (values: StudentFormValues) => {
    if (formModalState.mode === 'add') {
      const response = await createStudent(values);
      pushToast('success', response.message);
    } else if (formModalState.student) {
      const response = await updateStudent(formModalState.student.id, values);
      pushToast('success', response.message);
    }
    await loadStudents();
  };

  const handleDeleteConfirm = async (student: StudentRecord) => {
    try {
      const response = await deleteStudent(student.id);
      pushToast('success', response.message);
      await loadStudents();
    } catch (err) {
      const message =
        err instanceof ApiError ? err.message : 'Unable to delete student record.';
      pushToast('error', message);
    }
  };

  const handleSelectDepartmentFromOverview = (department: string) => {
    setDepartmentFilter(department);
    setActiveView('directory');
  };

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      <Sidebar
        activeView={activeView}
        onSelectView={setActiveView}
        selectedYear={yearFilter}
        onSelectYear={setYearFilter}
        meta={meta}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="bg-white border-b border-slate-200 px-4 sm:px-8 h-16 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
            >
              <Menu className="h-5 w-5" />
            </button>
            <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm min-w-0">
              <span className="text-slate-500 whitespace-nowrap">Registry</span>
              <span aria-hidden="true" className="text-slate-400">
                /
              </span>
              <span className="font-semibold text-slate-900 truncate">
                {activeView === 'directory' ? 'Student Directory' : 'Departments'}
              </span>
            </nav>
          </div>

          <button
            type="button"
            onClick={handleOpenAddModal}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2"
          >
            <Plus className="h-4 w-4" />
            <span>Add Student</span>
          </button>
        </header>

        {/* Main Viewport */}
        <main className="flex-1 p-4 sm:p-8 max-w-[1400px] w-full mx-auto space-y-6">
          <div className="space-y-1">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              {activeView === 'directory' ? 'Student Records' : 'Academic Departments'}
            </h1>
            <p className="text-sm text-slate-600">
              {activeView === 'directory'
                ? 'Search, filter, add, and update student enrollment records persisted in SQLite.'
                : 'Enrollment distribution across academic departments in the registry.'}
            </p>
          </div>

          <SummaryStrip meta={meta} loading={loading} />

          {activeView === 'directory' ? (
            <section aria-label="Student directory" className="space-y-4">
              {/* Filter & Search Toolbar */}
              <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col lg:flex-row lg:items-center gap-3">
                <div className="relative flex-1 min-w-0">
                  <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    ref={searchInputRef}
                    type="search"
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    placeholder="Search by Student ID, name, email, or department..."
                    aria-label="Search student records"
                    className="w-full pl-9 pr-9 py-2 text-sm bg-white border border-slate-300 rounded-lg placeholder:text-slate-400 focus:outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-100"
                  />
                  {searchInput && (
                    <button
                      type="button"
                      onClick={() => setSearchInput('')}
                      aria-label="Clear search"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 rounded"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap sm:flex-nowrap items-center gap-3">
                  <select
                    aria-label="Filter by department"
                    value={departmentFilter}
                    onChange={(e) => setDepartmentFilter(e.target.value)}
                    className="flex-1 sm:flex-none sm:w-48 px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-700 focus:outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-100"
                  >
                    <option value="all">All Departments</option>
                    {allDepartments.map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>

                  <select
                    aria-label="Filter by academic year"
                    value={yearFilter}
                    onChange={(e) => setYearFilter(e.target.value)}
                    className="flex-1 sm:flex-none sm:w-40 px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-700 focus:outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-100"
                  >
                    <option value="all">All Years</option>
                    {ACADEMIC_YEARS.map((year) => (
                      <option key={year} value={year}>
                        {year}
                      </option>
                    ))}
                  </select>

                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={handleResetFilters}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Reset</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => exportStudentsToCsv(students)}
                    disabled={students.length === 0}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors disabled:opacity-50 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Export CSV</span>
                  </button>
                </div>
              </div>

              <StudentTable
                students={students}
                loading={loading}
                error={error}
                hasActiveFilters={hasActiveFilters}
                sortBy={sortBy}
                sortOrder={sortOrder}
                onSort={handleSort}
                onView={setViewingStudent}
                onEdit={handleOpenEditModal}
                onDelete={setDeletingStudent}
                onAddNew={handleOpenAddModal}
                onResetFilters={handleResetFilters}
                onRetry={() => loadStudents()}
              />
            </section>
          ) : (
            <DepartmentOverview
              meta={meta}
              onSelectDepartment={handleSelectDepartmentFromOverview}
            />
          )}
        </main>
      </div>

      <StudentFormModal
        open={formModalState.open}
        mode={formModalState.mode}
        initialStudent={formModalState.student}
        onClose={() => setFormModalState((prev) => ({ ...prev, open: false }))}
        onSubmit={handleFormSubmit}
      />

      <StudentDetailModal
        student={viewingStudent}
        onClose={() => setViewingStudent(null)}
        onEdit={handleOpenEditModal}
        onDelete={setDeletingStudent}
      />

      <DeleteConfirmModal
        student={deletingStudent}
        onClose={() => setDeletingStudent(null)}
        onConfirm={handleDeleteConfirm}
      />

      <ToastBanner toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
