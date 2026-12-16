/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  AlertCircle,
  Loader2,
  Menu,
  Moon,
  RefreshCw,
  Sun,
  UserPlus,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AddStudentView } from './components/AddStudentView';
import { AttendanceView } from './components/AttendanceView';
import { BackupRestoreModal } from './components/BackupRestoreModal';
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
  ImportBackupSummary,
  MarkValidationErrors,
  OperationResult,
  SortOption,
  StudentManager,
} from './models/StudentManager';
import { SubjectMark, SubjectMarkInput } from './models/SubjectMark';
import { soundEngine } from './utils/soundEngine';

const THEME_STORAGE_KEY = 'studenthub_theme_v1';
const AUTH_SESSION_KEY = 'studenthub_auth_session_v1';
const REMEMBERED_USER_KEY = 'studenthub_remembered_user_v1';

const VIEW_META: Record<NavView, { title: string; subtitle: string }> = {
  dashboard: {
    title: 'Dashboard',
    subtitle:
      'AMC Engineering College overview of student records, attendance, grades, and branch analytics',
  },
  records: {
    title: 'Student Records',
    subtitle: 'Search, filter, sort, inspect profiles, and export student objects',
  },
  attendance: {
    title: 'Attendance',
    subtitle: 'Record daily present/absent status and monitor the 75% VTU attendance threshold',
  },
  add: {
    title: 'Add Student',
    subtitle: 'Register a new student record with unique 1AM USN verification',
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
  // Single authoritative OOP StudentManager backed by browser IndexedDB
  const managerRef = useRef<StudentManager | null>(null);
  if (!managerRef.current) {
    managerRef.current = new StudentManager();
  }
  const manager = managerRef.current;

  // Revision counter triggers reactive updates after IndexedDB commits
  const [revision, setRevision] = useState(0);
  const [isLoadingDb, setIsLoadingDb] = useState(true);
  const [dbError, setDbError] = useState<string | null>(null);

  const [activeView, setActiveView] = useState<NavView>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Dark Mode and Sound preference persisted in LocalStorage
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => readInitialDarkMode());
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() =>
    soundEngine.isEnabled()
  );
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
  const [backupModalOpen, setBackupModalOpen] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const bumpRevision = useCallback(() => {
    setRevision((prev) => prev + 1);
  }, []);

  const showToast = useCallback((message: string, type: 'success' | 'error' = 'success') => {
    setToast({ id: Date.now(), message, type });
  }, []);

  // Initialize IndexedDB & run safe one-time migration from legacy localStorage
  const initializeDatabase = useCallback(async () => {
    setIsLoadingDb(true);
    setDbError(null);
    try {
      const migration = await manager.initialize();
      bumpRevision();
      if (migration.migratedStudents > 0) {
        showToast(
          `Migrated ${migration.migratedStudents} existing student ${
            migration.migratedStudents === 1 ? 'record' : 'records'
          } into IndexedDB.`
        );
      }
    } catch (err) {
      setDbError(
        err instanceof Error
          ? err.message
          : 'Unable to initialize IndexedDB database in this browser.'
      );
    } finally {
      setIsLoadingDb(false);
    }
  }, [manager, bumpRevision, showToast]);

  useEffect(() => {
    void initializeDatabase();
  }, [initializeDatabase]);

  const toggleDarkMode = useCallback(() => {
    soundEngine.playClick();
    setIsDarkMode((prev) => !prev);
  }, []);

  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => soundEngine.setEnabled(!prev));
  }, []);

  const handleNavigateView = useCallback((view: NavView) => {
    soundEngine.playClick();
    setActiveView(view);
  }, []);

  const handleLogin = useCallback(
    (session: AuthSession) => {
      setAuthSession(session);
      soundEngine.playSuccess();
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
    soundEngine.playDelete();
    setAuthSession(null);
    setMobileMenuOpen(false);
    try {
      window.localStorage.removeItem(AUTH_SESSION_KEY);
      window.sessionStorage.removeItem(AUTH_SESSION_KEY);
    } catch {
      // Ignore storage restrictions
    }
  }, []);

  // Derived IndexedDB views
  const allStudents = useMemo(() => {
    void revision;
    return manager.getAllStudents();
  }, [manager, revision]);

  const dashboardStats = useMemo(() => {
    void revision;
    return manager.getDashboardStats();
  }, [manager, revision]);

  const storageCounts = useMemo(() => {
    void revision;
    return manager.getStorageCounts();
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

  // Student CRUD Handlers (Async -> IndexedDB)
  const handleAddStudent = useCallback(
    async (input: StudentInput): Promise<OperationResult<Student>> => {
      const result = await manager.addStudent(input);
      if (result.success && result.data) {
        bumpRevision();
        soundEngine.playSuccess();
        showToast(`Saved ${result.data.fullName} (${result.data.usn}) to IndexedDB.`);
      } else {
        soundEngine.playError();
        if (result.error && !result.fieldErrors) {
          showToast(result.error, 'error');
        }
      }
      return result;
    },
    [manager, bumpRevision, showToast]
  );

  const handleUpdateStudent = useCallback(
    async (id: string, input: StudentInput): Promise<OperationResult<Student>> => {
      const result = await manager.updateStudent(id, input);
      if (result.success && result.data) {
        bumpRevision();
        soundEngine.playSuccess();
        showToast(`Updated ${result.data.fullName} (${result.data.usn}) in IndexedDB.`);
      } else {
        soundEngine.playError();
        if (result.error && !result.fieldErrors) {
          showToast(result.error, 'error');
        }
      }
      return result;
    },
    [manager, bumpRevision, showToast]
  );

  const handleConfirmDelete = useCallback(
    async (id: string) => {
      const result = await manager.deleteStudent(id);
      setDeletingStudent(null);
      if (profileState?.studentId === id) {
        setProfileState(null);
      }
      if (result.success && result.data) {
        bumpRevision();
        soundEngine.playDelete();
        showToast(
          `Deleted ${result.data.fullName} (${result.data.usn}) and linked records.`
        );
      } else {
        soundEngine.playError();
        showToast(result.error ?? 'Could not delete student record.', 'error');
      }
    },
    [manager, profileState, bumpRevision, showToast]
  );

  // Attendance Handlers (Async -> IndexedDB)
  const handleMarkAttendance = useCallback(
    async (studentId: string, date: string, status: AttendanceStatus) => {
      const result = await manager.markAttendance(studentId, date, status);
      if (result.success) {
        bumpRevision();
        soundEngine.playAttendance(status);
        const student = manager.getStudentById(studentId);
        showToast(
          `Saved ${student?.fullName ?? 'student'} as ${
            status === 'present' ? 'Present' : 'Absent'
          } for ${date}.`
        );
      } else {
        soundEngine.playError();
        showToast(result.error ?? 'Could not record attendance.', 'error');
      }
    },
    [manager, bumpRevision, showToast]
  );

  const handleMarkAllForDate = useCallback(
    async (studentIds: string[], date: string, status: AttendanceStatus) => {
      try {
        const count = await manager.markAllAttendanceForDate(studentIds, date, status);
        if (count > 0) {
          bumpRevision();
          soundEngine.playAttendance(status);
          showToast(
            `Saved ${count} ${count === 1 ? 'student' : 'students'} as ${
              status === 'present' ? 'Present' : 'Absent'
            } for ${date}.`
          );
        }
      } catch (err) {
        soundEngine.playError();
        showToast(
          err instanceof Error ? err.message : 'Failed to save attendance batch.',
          'error'
        );
      }
    },
    [manager, bumpRevision, showToast]
  );

  const handleDeleteAttendance = useCallback(
    async (recordId: string) => {
      try {
        const removed = await manager.deleteAttendanceRecord(recordId);
        if (removed) {
          bumpRevision();
          soundEngine.playDelete();
          showToast('Removed attendance entry from IndexedDB.');
        }
      } catch (err) {
        soundEngine.playError();
        showToast(
          err instanceof Error ? err.message : 'Failed to delete attendance entry.',
          'error'
        );
      }
    },
    [manager, bumpRevision, showToast]
  );

  // Marks & Grades Handlers (Async -> IndexedDB)
  const handleAddMark = useCallback(
    async (
      studentId: string,
      input: SubjectMarkInput
    ): Promise<OperationResult<SubjectMark, MarkValidationErrors>> => {
      const result = await manager.addMark(studentId, input);
      if (result.success && result.data) {
        bumpRevision();
        soundEngine.playSuccess();
        showToast(
          `Saved ${result.data.subjectName} (${result.data.obtainedMarks}/${result.data.maxMarks}).`
        );
      } else {
        soundEngine.playError();
        if (result.error && !result.fieldErrors) {
          showToast(result.error, 'error');
        }
      }
      return result;
    },
    [manager, bumpRevision, showToast]
  );

  const handleUpdateMark = useCallback(
    async (
      markId: string,
      input: SubjectMarkInput
    ): Promise<OperationResult<SubjectMark, MarkValidationErrors>> => {
      const result = await manager.updateMark(markId, input);
      if (result.success && result.data) {
        bumpRevision();
        soundEngine.playSuccess();
        showToast(`Updated marks for ${result.data.subjectName}.`);
      } else {
        soundEngine.playError();
        if (result.error && !result.fieldErrors) {
          showToast(result.error, 'error');
        }
      }
      return result;
    },
    [manager, bumpRevision, showToast]
  );

  const handleDeleteMark = useCallback(
    async (markId: string) => {
      const result = await manager.deleteMark(markId);
      if (result.success && result.data) {
        bumpRevision();
        soundEngine.playDelete();
        showToast(`Deleted marks for ${result.data.subjectName}.`);
      } else if (result.error) {
        soundEngine.playError();
        showToast(result.error, 'error');
      }
    },
    [manager, bumpRevision, showToast]
  );

  // JSON Backup & Restore Handlers (Cross-Origin Transfer)
  const handleExportBackupJson = useCallback(async () => {
    const jsonString = await manager.exportBackupJson();
    const blob = new Blob([jsonString], { type: 'application/json;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const dateStamp = new Date().toISOString().slice(0, 10);

    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `studenthub-backup-${dateStamp}.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    soundEngine.playSuccess();
    showToast(
      `Exported JSON backup (${storageCounts.students} students, ${storageCounts.attendance} attendance, ${storageCounts.grades} marks).`
    );
  }, [manager, storageCounts, showToast]);

  const handleImportBackupJson = useCallback(
    async (
      rawJson: string,
      mode: 'merge' | 'replace'
    ): Promise<OperationResult<ImportBackupSummary, never>> => {
      const result = await manager.importBackupJson(rawJson, mode);
      if (result.success && result.data) {
        bumpRevision();
        soundEngine.playSuccess();
        const { studentsImported, studentsSkipped, attendanceImported, gradesImported } =
          result.data;
        const skippedNote =
          studentsSkipped > 0 ? ` (${studentsSkipped} duplicate USN skipped)` : '';
        showToast(
          `Restored ${studentsImported} students, ${attendanceImported} attendance, and ${gradesImported} marks into IndexedDB${skippedNote}.`
        );
      } else {
        soundEngine.playError();
      }
      return result;
    },
    [manager, bumpRevision, showToast]
  );

  const handleLoadSampleStudents = useCallback(async () => {
    const result = await manager.loadSampleStudents();
    if (result.success && result.data) {
      bumpRevision();
      soundEngine.playSuccess();
      if (result.data.studentsImported > 0) {
        showToast(
          `Added ${result.data.studentsImported} sample student ${
            result.data.studentsImported === 1 ? 'record' : 'records'
          } to Student Records.`
        );
      } else {
        showToast('All 10 sample student records are already in Student Records.');
      }
    } else {
      soundEngine.playError();
      showToast(result.error ?? 'Could not load sample student records.', 'error');
    }
  }, [manager, bumpRevision, showToast]);

  // Navigation & Utility Handlers
  const handleNavigateRecords = useCallback((departmentFilter?: string) => {
    soundEngine.playClick();
    if (departmentFilter) {
      setSelectedDepartment(departmentFilter);
    }
    setActiveView('records');
  }, []);

  const handleClearFilters = useCallback(() => {
    soundEngine.playClick();
    setSearchQuery('');
    setSelectedDepartment('ALL');
    setSortBy('recent');
  }, []);

  const handleOpenProfile = useCallback(
    (student: Student, tab: ProfileTab = 'overview') => {
      soundEngine.playClick();
      setProfileState({ studentId: student.id, tab });
    },
    []
  );

  const handleExportCsv = useCallback(() => {
    if (filteredStudents.length === 0) {
      soundEngine.playError();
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

    soundEngine.playSuccess();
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
        soundEnabled={soundEnabled}
        onToggleSound={toggleSound}
        initialRemembered={rememberedUser}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F5EC] dark:bg-[#131915] text-[#29382D] dark:text-[#F1EFE6] flex transition-colors duration-150">
      <Sidebar
        activeView={activeView}
        onNavigate={handleNavigateView}
        totalStudents={allStudents.length}
        lowAttendanceCount={dashboardStats.overallAttendance.belowThresholdCount}
        isDarkMode={isDarkMode}
        onToggleDarkMode={toggleDarkMode}
        soundEnabled={soundEnabled}
        onToggleSound={toggleSound}
        onOpenBackup={() => {
          soundEngine.playClick();
          setBackupModalOpen(true);
        }}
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
              onClick={() => {
                soundEngine.playClick();
                setMobileMenuOpen(true);
              }}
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
              onClick={toggleSound}
              aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
              title={soundEnabled ? 'Mute Sound Effects' : 'Enable Sound Effects'}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#49664B]/20 dark:border-[#8FA98E]/22 bg-[#FFFEF9] dark:bg-[#131915] text-[#49664B] dark:text-[#A8C4A7] hover:bg-[#E3EADF]/70 dark:hover:bg-[#243028] transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#789477]"
            >
              {soundEnabled ? (
                <Volume2 className="h-4 w-4" aria-hidden="true" />
              ) : (
                <VolumeX className="h-4 w-4" aria-hidden="true" />
              )}
            </button>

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
                onClick={() => handleNavigateView('add')}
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

          {dbError && (
            <div
              role="alert"
              className="mb-6 bg-[#FFFEF9] dark:bg-[#1B231E] border border-[#B9382C]/35 dark:border-[#E57368]/40 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4"
            >
              <div className="flex items-start gap-3">
                <AlertCircle
                  className="h-5 w-5 text-[#B9382C] dark:text-[#E57368] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div>
                  <p className="font-display text-sm font-semibold text-[#29382D] dark:text-[#F1EFE6]">
                    IndexedDB Initialization Error
                  </p>
                  <p className="mt-0.5 text-xs text-[#5A6B5E] dark:text-[#A8B6AB]">
                    {dbError}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => void initializeDatabase()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium bg-[#49664B] dark:bg-[#5E8260] text-[#FFFEF9] hover:bg-[#3B543D] transition-colors whitespace-nowrap"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Retry</span>
              </button>
            </div>
          )}

          {isLoadingDb ? (
            <div
              role="status"
              aria-live="polite"
              className="bg-[#FFFEF9] dark:bg-[#1B231E] border border-[#49664B]/15 dark:border-[#8FA98E]/16 rounded-xl px-6 py-16 text-center shadow-[0_1px_2px_rgba(41,56,45,0.04)]"
            >
              <Loader2
                className="mx-auto h-7 w-7 text-[#49664B] dark:text-[#94B293] animate-spin"
                aria-hidden="true"
              />
              <p className="mt-3 font-display text-base font-semibold text-[#29382D] dark:text-[#F1EFE6]">
                Loading StudentHub database...
              </p>
              <p className="mt-1 text-xs text-[#5A6B5E] dark:text-[#A8B6AB]">
                Reading Students, Attendance, Departments, Grades, and Semesters from IndexedDB
              </p>
            </div>
          ) : (
            <>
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
                  onImportBackup={() => setBackupModalOpen(true)}
                  onLoadSampleStudents={handleLoadSampleStudents}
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
                  onOpenBackup={() => setBackupModalOpen(true)}
                  onLoadSampleStudents={handleLoadSampleStudents}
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
                  onImportBackup={() => setBackupModalOpen(true)}
                  onLoadSampleStudents={handleLoadSampleStudents}
                />
              )}

              {activeView === 'add' && (
                <AddStudentView
                  onAddStudent={handleAddStudent}
                  onViewRecords={() => setActiveView('records')}
                />
              )}
            </>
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

      <BackupRestoreModal
        open={backupModalOpen}
        onClose={() => setBackupModalOpen(false)}
        counts={storageCounts}
        onExportJson={handleExportBackupJson}
        onImportJson={handleImportBackupJson}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
