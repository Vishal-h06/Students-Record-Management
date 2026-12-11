/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Menu, Moon, Sun, UserPlus } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AddStudentView } from './components/AddStudentView';
import { AttendanceView } from './components/AttendanceView';
import { DashboardView } from './components/DashboardView';
import { DeleteConfirmModal } from './components/DeleteConfirmModal';
import { EditStudentModal } from './components/EditStudentModal';
import { AuthSession, LoginView, UserRole } from './components/LoginView';
import { NavView, Sidebar } from './components/Sidebar';
import { ProfileTab, StudentProfileModal } from './components/StudentProfileModal';
import { StudentRecordsView } from './components/StudentRecordsView';
import { Toast, ToastMessage } from './components/Toast';
import { AttendanceStatus } from './models/AttendanceRecord';
import { Student, StudentInput } from './models/Student';
import {
  MarkValidationErrors,
  OperationResult,
  SortOption,
  StudentManager,
} from './models/StudentManager';
import { SubjectMark, SubjectMarkInput } from './models/SubjectMark';

const THEME_STORAGE_KEY = 'studenthub_theme_v1';
const AUTH_SESSION_KEY = 'studenthub_auth_session_v1';
const REMEMBERED_USER_KEY = 'studenthub_remembered_user_v1';

const VIEW_META: Record<NavView, { title: string; subtitle: string }> = {
  dashboard: {
    title: 'Dashboard',
    subtitle: 'Overview of student records, attendance, grades, and branch analytics',
  },
  records: {
    title: 'Student Records',
    subtitle: 'Search, filter, sort, inspect profiles, and export student objects',
  },
  attendance: {
    title: 'Attendance',
    subtitle: 'Record daily present/absent status and monitor 75% attendance thresholds',
  },
  add: {
    title: 'Add Student',
    subtitle: 'Register a new student record with unique USN verification',
  },
};

function readInitialDarkMode(): boolean {
  try {
    return window.localStorage.getItem(THEME_STORAGE_KEY) === 'dark';
  } catch {
    return false;
  }
}

function readInitialSession(): AuthSession | null {
  try {
    const raw =
      window.localStorage.getItem(AUTH_SESSION_KEY) ??
      window.sessionStorage.getItem(AUTH_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<AuthSession>;
    if (
      (parsed.role === 'Admin' ||
        parsed.role === 'Faculty' ||
        parsed.role === 'Student') &&
      typeof parsed.identifier === 'string' &&
      parsed.identifier.trim().length > 0
    ) {
      return {
        role: parsed.role,
        identifier: parsed.identifier,
        rememberMe: Boolean(parsed.rememberMe),
      };
    }
    return null;
  } catch {
    return null;
  }
}

function readRememberedUser(): { role: UserRole; identifier: string } | null {
  try {
    const raw = window.localStorage.getItem(REMEMBERED_USER_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<{ role: UserRole; identifier: string }>;
    if (
      (parsed.role === 'Admin' ||
        parsed.role === 'Faculty' ||
        parsed.role === 'Student') &&
      typeof parsed.identifier === 'string' &&
      parsed.identifier.trim().length > 0
    ) {
      return { role: parsed.role, identifier: parsed.identifier };
    }
    return null;
  } catch {
    return null;
  }
}

export default function App() {
  // Single authoritative OOP StudentManager instance persisted via LocalStorage
  const managerRef = useRef<StudentManager | null>(null);
  if (!managerRef.current) {
    managerRef.current = new StudentManager();
  }
  const manager = managerRef.current;

  // Revision counter ensures every relational OOP mutation (students, attendance, marks) refreshes derived state
  const [revision, setRevision] = useState(0);
  const [activeView, setActiveView] = useState<NavView>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Dark Mode preference persisted in LocalStorage
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => readInitialDarkMode());
  const [authSession, setAuthSession] = useState<AuthSession | null>(() =>
    readInitialSession()
  );
  const [rememberedUser, setRememberedUser] = useState<{
    role: UserRole;
    identifier: string;
  } | null>(() => readRememberedUser());

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDarkMode);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, isDarkMode ? 'dark' : 'light');
    } catch {
      // Ignore storage restrictions
    }
  }, [isDarkMode]);

  // Search, Department Filter & Sorting state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState('ALL');
  const [sortBy, setSortBy] = useState<SortOption>('recent');

  // Modals & Toast state
  const [profileState, setProfileState] = useState<{
    studentId: string;
    tab: ProfileTab;
  } | null>(null);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [deletingStudent, setDeletingStudent] = useState<Student | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const bumpRevision = useCallback(() => {
    setRevision((prev) => prev + 1);
  }, []);

  const showToast = useCallback((message: string, type: 'success' | 'error' = 'success') => {
    setToast({ id: Date.now(), message, type });
  }, []);

  const toggleDarkMode = useCallback(() => {
    setIsDarkMode((prev) => !prev);
  }, []);

  const handleLogin = useCallback(
    (session: AuthSession) => {
      setAuthSession(session);
      try {
        if (session.rememberMe) {
          window.localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(session));
          window.sessionStorage.removeItem(AUTH_SESSION_KEY);
          const remembered = { role: session.role, identifier: session.identifier };
          window.localStorage.setItem(REMEMBERED_USER_KEY, JSON.stringify(remembered));
          setRememberedUser(remembered);
        } else {
          window.sessionStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(session));
          window.localStorage.removeItem(AUTH_SESSION_KEY);
          window.localStorage.removeItem(REMEMBERED_USER_KEY);
          setRememberedUser(null);
        }
      } catch {
        // Ignore storage restrictions
      }
      showToast(`Signed in as ${session.role} (${session.identifier}).`);
    },
    [showToast]
  );

  const handleLogout = useCallback(() => {
    setAuthSession(null);
    setMobileMenuOpen(false);
    try {
      window.localStorage.removeItem(AUTH_SESSION_KEY);
      window.sessionStorage.removeItem(AUTH_SESSION_KEY);
    } catch {
      // Ignore storage restrictions
    }
  }, []);

  // Derived OOP views
  const allStudents = useMemo(() => {
    void revision;
    return manager.getAllStudents();
  }, [manager, revision]);

  const dashboardStats = useMemo(() => {
    void revision;
    return manager.getDashboardStats();
  }, [manager, revision]);

  const filteredStudents = useMemo(() => {
    void revision;
    return manager.searchAndFilter(searchQuery, selectedDepartment, sortBy);
  }, [manager, revision, searchQuery, selectedDepartment, sortBy]);

  const activeProfileStudent = useMemo(() => {
    void revision;
    if (!profileState) return null;
    return manager.getStudentById(profileState.studentId) ?? null;
  }, [manager, revision, profileState]);

  // Student CRUD Handlers
  const handleAddStudent = useCallback(
    (input: StudentInput): OperationResult<Student> => {
      const result = manager.addStudent(input);
      if (result.success && result.data) {
        bumpRevision();
        showToast(`Added ${result.data.fullName} (${result.data.usn}) to StudentHub.`);
      }
      return result;
    },
    [manager, bumpRevision, showToast]
  );

  const handleUpdateStudent = useCallback(
    (id: string, input: StudentInput): OperationResult<Student> => {
      const result = manager.updateStudent(id, input);
      if (result.success && result.data) {
        bumpRevision();
        showToast(`Updated record for ${result.data.fullName} (${result.data.usn}).`);
      }
      return result;
    },
    [manager, bumpRevision, showToast]
  );

  const handleConfirmDelete = useCallback(
    (id: string) => {
      const result = manager.deleteStudent(id);
      setDeletingStudent(null);
      if (profileState?.studentId === id) {
        setProfileState(null);
      }
      if (result.success && result.data) {
        bumpRevision();
        showToast(
          `Deleted ${result.data.fullName} (${result.data.usn}) and linked academic records.`
        );
      } else {
        showToast(result.error ?? 'Could not delete student record.', 'error');
      }
    },
    [manager, profileState, bumpRevision, showToast]
  );

  // Attendance Handlers
  const handleMarkAttendance = useCallback(
    (studentId: string, date: string, status: AttendanceStatus) => {
      const result = manager.markAttendance(studentId, date, status);
      if (result.success) {
        bumpRevision();
        const student = manager.getStudentById(studentId);
        showToast(
          `Marked ${student?.fullName ?? 'student'} as ${
            status === 'present' ? 'Present' : 'Absent'
          } for ${date}.`
        );
      } else {
        showToast(result.error ?? 'Could not record attendance.', 'error');
      }
    },
    [manager, bumpRevision, showToast]
  );

  const handleMarkAllForDate = useCallback(
    (studentIds: string[], date: string, status: AttendanceStatus) => {
      const count = manager.markAllAttendanceForDate(studentIds, date, status);
      if (count > 0) {
        bumpRevision();
        showToast(
          `Marked ${count} ${count === 1 ? 'student' : 'students'} as ${
            status === 'present' ? 'Present' : 'Absent'
          } for ${date}.`
        );
      }
    },
    [manager, bumpRevision, showToast]
  );

  const handleDeleteAttendance = useCallback(
    (recordId: string) => {
      const removed = manager.deleteAttendanceRecord(recordId);
      if (removed) {
        bumpRevision();
        showToast('Removed attendance entry.');
      }
    },
    [manager, bumpRevision, showToast]
  );

  // Marks Handlers
  const handleAddMark = useCallback(
    (
      studentId: string,
      input: SubjectMarkInput
    ): OperationResult<SubjectMark, MarkValidationErrors> => {
      const result = manager.addMark(studentId, input);
      if (result.success && result.data) {
        bumpRevision();
        showToast(
          `Saved ${result.data.subjectName} (${result.data.obtainedMarks}/${result.data.maxMarks}).`
        );
      }
      return result;
    },
    [manager, bumpRevision, showToast]
  );

  const handleUpdateMark = useCallback(
    (
      markId: string,
      input: SubjectMarkInput
    ): OperationResult<SubjectMark, MarkValidationErrors> => {
      const result = manager.updateMark(markId, input);
      if (result.success && result.data) {
        bumpRevision();
        showToast(`Updated marks for ${result.data.subjectName}.`);
      }
      return result;
    },
    [manager, bumpRevision, showToast]
  );

  const handleDeleteMark = useCallback(
    (markId: string) => {
      const result = manager.deleteMark(markId);
      if (result.success && result.data) {
        bumpRevision();
        showToast(`Deleted marks for ${result.data.subjectName}.`);
      }
    },
    [manager, bumpRevision, showToast]
  );

  // Sample Data & Utility Handlers
  const handleLoadSampleData = useCallback(() => {
    const added = manager.loadSampleData();
    bumpRevision();
    if (added > 0) {
      showToast(
        `Loaded ${added} sample engineering students with attendance and subject marks.`
      );
    } else {
      showToast('Sample records are already present in the registry.');
    }
  }, [manager, bumpRevision, showToast]);

  const handleNavigateRecords = useCallback((departmentFilter?: string) => {
    if (departmentFilter) {
      setSelectedDepartment(departmentFilter);
    }
    setActiveView('records');
  }, []);

  const handleClearFilters = useCallback(() => {
    setSearchQuery('');
    setSelectedDepartment('ALL');
    setSortBy('recent');
  }, []);

  const handleOpenProfile = useCallback(
    (student: Student, tab: ProfileTab = 'overview') => {
      setProfileState({ studentId: student.id, tab });
    },
    []
  );

  const handleExportCsv = useCallback(() => {
    if (filteredStudents.length === 0) {
      showToast('There are no student records available to export.', 'error');
      return;
    }

    const csvContent = manager.exportToCsv(filteredStudents);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const dateStamp = new Date().toISOString().slice(0, 10);

    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `studenthub-records-${dateStamp}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    showToast(
      `Exported ${filteredStudents.length} student ${
        filteredStudents.length === 1 ? 'record' : 'records'
      } to CSV.`
    );
  }, [filteredStudents, manager, showToast]);

  const getAttendanceSummary = useCallback(
    (studentId: string) => manager.getStudentAttendanceSummary(studentId),
    [manager, revision]
  );

  const getAcademicSummary = useCallback(
    (studentId: string) => manager.getStudentAcademicSummary(studentId),
    [manager, revision]
  );

  const getAttendanceMapForDate = useCallback(
    (date: string) => manager.getAttendanceMapForDate(date),
    [manager, revision]
  );

  const currentMeta = VIEW_META[activeView];

  if (!authSession) {
    return (
      <LoginView
        onLogin={handleLogin}
        isDarkMode={isDarkMode}
        onToggleDarkMode={toggleDarkMode}
        initialRemembered={rememberedUser}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F5EC] dark:bg-[#131915] text-[#29382D] dark:text-[#F1EFE6] flex transition-colors duration-150">
      <Sidebar
        activeView={activeView}
        onNavigate={setActiveView}
        totalStudents={allStudents.length}
        lowAttendanceCount={dashboardStats.overallAttendance.belowThresholdCount}
        isDarkMode={isDarkMode}
        onToggleDarkMode={toggleDarkMode}
        session={authSession}
        onLogout={handleLogout}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      {/* Main Workspace Container */}
      <div className="flex-1 min-w-0 lg:pl-64 flex flex-col min-h-screen">
        {/* Contextual Top Bar */}
        <header className="sticky top-0 z-10 h-16 bg-[#FFFEF9]/95 dark:bg-[#1B231E]/95 backdrop-blur-sm border-b border-[#49664B]/12 dark:border-[#8FA98E]/14 px-4 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden flex h-10 w-10 items-center justify-center rounded-lg text-[#49664B] dark:text-[#A8C4A7] hover:bg-[#E3EADF]/70 dark:hover:bg-[#243028] transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#789477]"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0 flex items-center gap-2 text-sm">
              <span className="hidden sm:inline text-[#5A6B5E] dark:text-[#A8B6AB] whitespace-nowrap">
                StudentHub
              </span>
              <span
                className="hidden sm:inline text-[#789477] dark:text-[#8FA98E]"
                aria-hidden="true"
              >
                /
              </span>
              <span className="font-display font-semibold text-[#29382D] dark:text-[#F1EFE6] truncate">
                {currentMeta.title}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={toggleDarkMode}
              aria-label={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#49664B]/20 dark:border-[#8FA98E]/22 bg-[#FFFEF9] dark:bg-[#131915] text-[#49664B] dark:text-[#A8C4A7] hover:bg-[#E3EADF]/70 dark:hover:bg-[#243028] transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#789477]"
            >
              {isDarkMode ? (
                <Sun className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4" aria-hidden="true" />
              )}
            </button>

            {activeView !== 'add' && (
              <button
                type="button"
                onClick={() => setActiveView('add')}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-[#49664B] dark:bg-[#5E8260] text-[#FFFEF9] hover:bg-[#3B543D] dark:hover:bg-[#4F7051] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#789477] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FFFEF9] dark:focus-visible:ring-offset-[#1B231E]"
              >
                <UserPlus className="h-4 w-4" aria-hidden="true" />
                <span>Add Student</span>
              </button>
            )}
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-8 py-7 sm:py-9">
          <div className="mb-7">
            <h1 className="font-display text-2xl sm:text-[28px] font-bold tracking-tight text-[#29382D] dark:text-[#F1EFE6]">
              {currentMeta.title}
            </h1>
            <p className="mt-1 text-sm text-[#5A6B5E] dark:text-[#A8B6AB]">
              {currentMeta.subtitle}
            </p>
          </div>

          {activeView === 'dashboard' && (
            <DashboardView
              stats={dashboardStats}
              getAttendanceSummary={getAttendanceSummary}
              getAcademicSummary={getAcademicSummary}
              onNavigateAdd={() => setActiveView('add')}
              onNavigateRecords={handleNavigateRecords}
              onNavigateAttendance={() => setActiveView('attendance')}
              onViewProfile={handleOpenProfile}
              onEditStudent={setEditingStudent}
              onLoadSampleData={handleLoadSampleData}
            />
          )}

          {activeView === 'records' && (
            <StudentRecordsView
              allStudentsCount={allStudents.length}
              filteredStudents={filteredStudents}
              searchQuery={searchQuery}
              selectedDepartment={selectedDepartment}
              sortBy={sortBy}
              getAttendanceSummary={getAttendanceSummary}
              getAcademicSummary={getAcademicSummary}
              onSearchChange={setSearchQuery}
              onDepartmentChange={setSelectedDepartment}
              onSortChange={setSortBy}
              onClearFilters={handleClearFilters}
              onViewProfile={handleOpenProfile}
              onEditStudent={setEditingStudent}
              onDeleteRequest={setDeletingStudent}
              onExportCsv={handleExportCsv}
              onNavigateAdd={() => setActiveView('add')}
              onLoadSampleData={handleLoadSampleData}
            />
          )}

          {activeView === 'attendance' && (
            <AttendanceView
              students={allStudents}
              overallStats={dashboardStats.overallAttendance}
              getAttendanceMapForDate={getAttendanceMapForDate}
              getStudentAttendanceSummary={getAttendanceSummary}
              onMarkAttendance={handleMarkAttendance}
              onMarkAllForDate={handleMarkAllForDate}
              onViewProfile={handleOpenProfile}
              onNavigateAdd={() => setActiveView('add')}
              onLoadSampleData={handleLoadSampleData}
            />
          )}

          {activeView === 'add' && (
            <AddStudentView
              onAddStudent={handleAddStudent}
              onViewRecords={() => setActiveView('records')}
            />
          )}
        </main>
      </div>

      {/* Modals & Feedback */}
      <StudentProfileModal
        student={activeProfileStudent}
        initialTab={profileState?.tab ?? 'overview'}
        attendanceRecords={
          activeProfileStudent
            ? manager.getStudentAttendanceRecords(activeProfileStudent.id)
            : []
        }
        attendanceSummary={
          activeProfileStudent
            ? manager.getStudentAttendanceSummary(activeProfileStudent.id)
            : {
                totalSessions: 0,
                presentCount: 0,
                absentCount: 0,
                percentage: null,
                isBelowThreshold: false,
              }
        }
        marks={
          activeProfileStudent ? manager.getStudentMarks(activeProfileStudent.id) : []
        }
        academicSummary={
          activeProfileStudent
            ? manager.getStudentAcademicSummary(activeProfileStudent.id)
            : {
                subjectCount: 0,
                totalObtained: 0,
                totalMax: 0,
                percentage: null,
                grade: null,
              }
        }
        onClose={() => setProfileState(null)}
        onEditStudent={setEditingStudent}
        onMarkAttendance={handleMarkAttendance}
        onDeleteAttendance={handleDeleteAttendance}
        onAddMark={handleAddMark}
        onUpdateMark={handleUpdateMark}
        onDeleteMark={handleDeleteMark}
      />

      <EditStudentModal
        student={editingStudent}
        onClose={() => setEditingStudent(null)}
        onSave={handleUpdateStudent}
      />

      <DeleteConfirmModal
        student={deletingStudent}
        onCancel={() => setDeletingStudent(null)}
        onConfirm={handleConfirmDelete}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
