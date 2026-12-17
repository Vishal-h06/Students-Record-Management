import {
  AttendanceRecord,
  AttendanceStatus,
  SerializedAttendanceRecord,
} from './AttendanceRecord';
import { ALL_GRADES, GradeCalculator, LetterGrade } from './GradeCalculator';
import {
  DepartmentCode,
  ENGINEERING_DEPARTMENTS,
  SEMESTERS,
  SerializedStudent,
  Student,
  StudentInput,
} from './Student';
import {
  DepartmentRecord,
  SemesterRecord,
  StudentHubDB,
} from './StudentHubDB';
import {
  SerializedSubjectMark,
  SubjectMark,
  SubjectMarkInput,
} from './SubjectMark';
import { buildSeedDataset } from './seedStudents';

export interface ValidationErrors {
  fullName?: string;
  usn?: string;
  email?: string;
  phone?: string;
  department?: string;
  semester?: string;
  dateOfBirth?: string;
  guardianPhone?: string;
}

export interface MarkValidationErrors {
  subjectName?: string;
  maxMarks?: string;
  obtainedMarks?: string;
}

export interface OperationResult<T = Student, E = ValidationErrors> {
  success: boolean;
  data?: T;
  error?: string;
  fieldErrors?: E;
}

export type SortOption =
  | 'recent'
  | 'name-asc'
  | 'name-desc'
  | 'usn-asc'
  | 'usn-desc'
  | 'semester-asc'
  | 'semester-desc';

export interface DepartmentStat {
  code: DepartmentCode;
  name: string;
  count: number;
}

export interface SemesterStat {
  semester: number;
  label: string;
  count: number;
}

export interface GradeStat {
  grade: LetterGrade;
  count: number;
}

export interface StudentAttendanceSummary {
  totalSessions: number;
  presentCount: number;
  absentCount: number;
  percentage: number | null;
  isBelowThreshold: boolean;
}

export interface StudentAcademicSummary {
  subjectCount: number;
  totalObtained: number;
  totalMax: number;
  percentage: number | null;
  grade: LetterGrade | null;
}

export interface OverallAttendanceStats {
  totalEntries: number;
  totalPresent: number;
  totalAbsent: number;
  overallPercentage: number | null;
  trackedStudents: number;
  belowThresholdCount: number;
  aboveThresholdCount: number;
}

export interface DashboardStats {
  totalStudents: number;
  activeDepartments: number;
  totalAvailableDepartments: number;
  departmentBreakdown: DepartmentStat[];
  semesterDistribution: SemesterStat[];
  gradeDistribution: GradeStat[];
  gradedStudentsCount: number;
  overallAttendance: OverallAttendanceStats;
  lowAttendanceStudents: Array<{
    student: Student;
    attendance: StudentAttendanceSummary;
  }>;
  recentStudents: Student[];
}

export interface StudentHubBackupPayload {
  app: 'StudentHub';
  schemaVersion: 1;
  exportedAt: string;
  data: {
    students: SerializedStudent[];
    attendance: SerializedAttendanceRecord[];
    grades: SerializedSubjectMark[];
    departments: DepartmentRecord[];
    semesters: SemesterRecord[];
  };
}

export interface ImportBackupSummary {
  studentsImported: number;
  studentsSkipped: number;
  attendanceImported: number;
  gradesImported: number;
  mode: 'merge' | 'replace';
}

export interface MigrationSummary {
  migratedStudents: number;
  migratedAttendance: number;
  migratedGrades: number;
}

export const ATTENDANCE_THRESHOLD = 75;

// Legacy localStorage keys for safe one-time migration into IndexedDB
const LEGACY_STUDENTS_KEY = 'studenthub_records_v1';
const LEGACY_ATTENDANCE_KEY = 'studenthub_attendance_v1';
const LEGACY_MARKS_KEY = 'studenthub_marks_v1';
const MIGRATION_FLAG_KEY = 'studenthub_idb_migrated_v1';
const DEFAULT_SEED_FLAG_KEY = 'studenthub_sample_roster_v3';

/**
 * StudentManager Class — Coordinates relational OOP collections backed by
 * IndexedDB (`StudentHubDB`) as the authoritative primary data store:
 *   - students (Student[])
 *   - attendance (AttendanceRecord[])
 *   - grades (SubjectMark[])
 *   - departments (DepartmentRecord[])
 *   - semesters (SemesterRecord[])
 */
export class StudentManager {
  private readonly db: StudentHubDB;
  private students: Student[] = [];
  private attendanceRecords: AttendanceRecord[] = [];
  private marksRecords: SubjectMark[] = [];
  private departments: DepartmentRecord[] = ENGINEERING_DEPARTMENTS.map((d) => ({
    code: d.code,
    name: d.name,
  }));
  private semesters: SemesterRecord[] = SEMESTERS.map((s) => ({
    semester: s,
    label: `Semester ${s}`,
  }));

  constructor(database: StudentHubDB = new StudentHubDB()) {
    this.db = database;
  }

  // ---------------------------------------------------------------------------
  // IndexedDB Initialization, Loading & Safe LocalStorage Migration
  // ---------------------------------------------------------------------------

  /**
   * Opens IndexedDB, runs safe one-time migration from legacy localStorage
   * without creating duplicates, and loads all five object stores.
   */
  public async initialize(): Promise<MigrationSummary> {
    await this.db.open();
    await this.reloadFromDatabase();
    const migration = await this.migrateFromLegacyLocalStorage();
    if (
      migration.migratedStudents > 0 ||
      migration.migratedAttendance > 0 ||
      migration.migratedGrades > 0
    ) {
      await this.reloadFromDatabase();
    }
    await this.seedInitialStudentsIfEmpty();
    return migration;
  }

  /**
   * Merges 10 realistic sample student records (plus attendance & marks) into
   * IndexedDB without duplicating USNs or overwriting user-created records.
   */
  public async loadSampleStudents(): Promise<
    OperationResult<ImportBackupSummary, never>
  > {
    const seed = buildSeedDataset();
    return this.importBackupObject(
      {
        app: 'StudentHub',
        schemaVersion: 1,
        exportedAt: new Date().toISOString(),
        data: {
          students: seed.students,
          attendance: seed.attendance,
          grades: seed.grades,
          departments: this.departments,
          semesters: this.semesters,
        },
      },
      'merge'
    );
  }

  /**
   * Seeds 10 initial AMC Engineering College student records into IndexedDB
   * once per browser origin without overwriting or duplicating existing records.
   */
  private async seedInitialStudentsIfEmpty(): Promise<void> {
    try {
      if (
        typeof window !== 'undefined' &&
        window.localStorage?.getItem(DEFAULT_SEED_FLAG_KEY) === 'done'
      ) {
        return;
      }
    } catch {
      // Proceed if localStorage is restricted
    }

    const result = await this.loadSampleStudents();
    if (result.success) {
      try {
        window.localStorage?.setItem(DEFAULT_SEED_FLAG_KEY, 'done');
      } catch {
        // Ignore storage restrictions
      }
    }
  }

  /**
   * Hydrates OOP class instances directly from all five IndexedDB object stores.
   */
  public async reloadFromDatabase(): Promise<void> {
    const snapshot = await this.db.loadAll();

    const hydratedStudents: Student[] = [];
    const seenUsns = new Set<string>();
    for (const raw of snapshot.students) {
      const student = Student.fromPlainObject(raw);
      if (student && !seenUsns.has(student.usn)) {
        seenUsns.add(student.usn);
        hydratedStudents.push(student);
      }
    }
    hydratedStudents.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    this.students = hydratedStudents;

    const validStudentIds = new Set(this.students.map((s) => s.id));

    const hydratedAttendance: AttendanceRecord[] = [];
    const seenAttKeys = new Set<string>();
    for (const raw of snapshot.attendance) {
      const rec = AttendanceRecord.fromPlainObject(raw);
      if (rec && validStudentIds.has(rec.studentId)) {
        const key = `${rec.studentId}__${rec.date}`;
        if (!seenAttKeys.has(key)) {
          seenAttKeys.add(key);
          hydratedAttendance.push(rec);
        }
      }
    }
    this.attendanceRecords = hydratedAttendance;

    const hydratedMarks: SubjectMark[] = [];
    for (const raw of snapshot.grades) {
      const mark = SubjectMark.fromPlainObject(raw);
      if (mark && validStudentIds.has(mark.studentId)) {
        hydratedMarks.push(mark);
      }
    }
    this.marksRecords = hydratedMarks;

    if (snapshot.departments.length > 0) {
      this.departments = snapshot.departments;
    }
    if (snapshot.semesters.length > 0) {
      this.semesters = snapshot.semesters;
    }
  }

  /**
   * Migrates any legacy localStorage records into IndexedDB safely without duplicates.
   * Clears legacy keys once committed so deleted IndexedDB records never resurrect.
   */
  private async migrateFromLegacyLocalStorage(): Promise<MigrationSummary> {
    const empty: MigrationSummary = {
      migratedStudents: 0,
      migratedAttendance: 0,
      migratedGrades: 0,
    };

    try {
      if (typeof window === 'undefined' || !window.localStorage) {
        return empty;
      }

      const rawStudents = window.localStorage.getItem(LEGACY_STUDENTS_KEY);
      const rawAttendance = window.localStorage.getItem(LEGACY_ATTENDANCE_KEY);
      const rawMarks = window.localStorage.getItem(LEGACY_MARKS_KEY);

      if (!rawStudents && !rawAttendance && !rawMarks) {
        window.localStorage.setItem(MIGRATION_FLAG_KEY, 'done');
        return empty;
      }

      const parsedStudents: unknown = rawStudents ? JSON.parse(rawStudents) : [];
      const parsedAttendance: unknown = rawAttendance
        ? JSON.parse(rawAttendance)
        : [];
      const parsedMarks: unknown = rawMarks ? JSON.parse(rawMarks) : [];

      const backupLike: StudentHubBackupPayload = {
        app: 'StudentHub',
        schemaVersion: 1,
        exportedAt: new Date().toISOString(),
        data: {
          students: Array.isArray(parsedStudents)
            ? (parsedStudents as SerializedStudent[])
            : [],
          attendance: Array.isArray(parsedAttendance)
            ? (parsedAttendance as SerializedAttendanceRecord[])
            : [],
          grades: Array.isArray(parsedMarks)
            ? (parsedMarks as SerializedSubjectMark[])
            : [],
          departments: this.departments,
          semesters: this.semesters,
        },
      };

      const result = await this.importBackupObject(backupLike, 'merge');

      if (result.success && result.data) {
        // Clear legacy localStorage keys after successful IndexedDB commit
        window.localStorage.removeItem(LEGACY_STUDENTS_KEY);
        window.localStorage.removeItem(LEGACY_ATTENDANCE_KEY);
        window.localStorage.removeItem(LEGACY_MARKS_KEY);
        window.localStorage.setItem(MIGRATION_FLAG_KEY, 'done');

        return {
          migratedStudents: result.data.studentsImported,
          migratedAttendance: result.data.attendanceImported,
          migratedGrades: result.data.gradesImported,
        };
      }
    } catch {
      // Never block app startup on malformed legacy localStorage data
    }

    return empty;
  }

  // ---------------------------------------------------------------------------
  // Student Validation & IndexedDB CRUD
  // ---------------------------------------------------------------------------

  public isDuplicateUsn(usn: string, excludeId?: string): boolean {
    const normalized = usn.trim().toUpperCase();
    if (!normalized) return false;
    return this.students.some(
      (student) => student.usn === normalized && student.id !== excludeId
    );
  }

  public validateInput(input: StudentInput, excludeId?: string): ValidationErrors {
    const errors: ValidationErrors = {};

    const trimmedName = input.fullName.trim();
    if (!trimmedName) {
      errors.fullName = 'Full name is required.';
    } else if (trimmedName.length < 2) {
      errors.fullName = 'Enter at least 2 characters for the name.';
    }

    const trimmedUsn = input.usn.trim();
    if (!trimmedUsn) {
      errors.usn = 'USN / Roll Number is required.';
    } else if (!/^[A-Za-z0-9/-]{3,20}$/.test(trimmedUsn)) {
      errors.usn = 'Use 3–20 letters, numbers, hyphens, or slashes.';
    } else if (this.isDuplicateUsn(trimmedUsn, excludeId)) {
      errors.usn = `A student with USN "${trimmedUsn.toUpperCase()}" already exists.`;
    }

    const trimmedEmail = input.email.trim();
    if (!trimmedEmail) {
      errors.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      errors.email = 'Enter a valid email address (e.g., name@college.edu).';
    }

    const digitsOnly = input.phone.replace(/[\s\-()+]/g, '');
    if (!input.phone.trim()) {
      errors.phone = 'Phone number is required.';
    } else if (!/^\d{10,15}$/.test(digitsOnly)) {
      errors.phone = 'Enter a valid 10 to 15 digit phone number.';
    }

    if (!this.departments.some((d) => d.code === input.department)) {
      errors.department = 'Please select a valid engineering department.';
    }

    const sem = Number(input.semester);
    if (!Number.isInteger(sem) || sem < 1 || sem > 8) {
      errors.semester = 'Semester must be between 1 and 8.';
    }

    const dob = (input.dateOfBirth ?? '').trim();
    if (dob) {
      const parsedDob = new Date(`${dob}T00:00:00`);
      const today = new Date();
      if (Number.isNaN(parsedDob.getTime()) || parsedDob > today) {
        errors.dateOfBirth = 'Date of birth cannot be in the future.';
      }
    }

    const guardianPhone = (input.guardianPhone ?? '').trim();
    if (guardianPhone) {
      const guardianDigits = guardianPhone.replace(/[\s\-()+]/g, '');
      if (!/^\d{10,15}$/.test(guardianDigits)) {
        errors.guardianPhone = 'Enter a valid 10 to 15 digit guardian phone number.';
      }
    }

    return errors;
  }

  public async addStudent(input: StudentInput): Promise<OperationResult<Student>> {
    const fieldErrors = this.validateInput(input);
    if (Object.keys(fieldErrors).length > 0) {
      return {
        success: false,
        error: fieldErrors.usn || 'Please correct the highlighted fields.',
        fieldErrors,
      };
    }

    try {
      const student = new Student(input);
      await this.db.putStudent(student.toPlainObject());
      await this.reloadFromDatabase();
      const persisted = this.getStudentById(student.id) ?? student;
      return { success: true, data: persisted };
    } catch (err) {
      return {
        success: false,
        error:
          err instanceof Error
            ? `Failed to save student to IndexedDB: ${err.message}`
            : 'Failed to save student record to IndexedDB.',
      };
    }
  }

  public async updateStudent(
    id: string,
    input: StudentInput
  ): Promise<OperationResult<Student>> {
    const target = this.students.find((student) => student.id === id);
    if (!target) {
      return { success: false, error: 'Student record could not be found.' };
    }

    const fieldErrors = this.validateInput(input, id);
    if (Object.keys(fieldErrors).length > 0) {
      return {
        success: false,
        error: fieldErrors.usn || 'Please correct the highlighted fields.',
        fieldErrors,
      };
    }

    try {
      const updated = new Student({
        ...target.toPlainObject(),
      });
      updated.updateDetails(input);
      await this.db.putStudent(updated.toPlainObject());
      await this.reloadFromDatabase();
      const persisted = this.getStudentById(id) ?? updated;
      return { success: true, data: persisted };
    } catch (err) {
      return {
        success: false,
        error:
          err instanceof Error
            ? `Failed to update student in IndexedDB: ${err.message}`
            : 'Failed to update student record in IndexedDB.',
      };
    }
  }

  /**
   * Atomically deletes a Student and cascades removal to linked attendance & grades in IndexedDB.
   */
  public async deleteStudent(id: string): Promise<OperationResult<Student>> {
    const target = this.students.find((student) => student.id === id);
    if (!target) {
      return { success: false, error: 'Student record could not be found.' };
    }

    try {
      await this.db.deleteStudentCascade(id);
      await this.reloadFromDatabase();
      return { success: true, data: target };
    } catch (err) {
      return {
        success: false,
        error:
          err instanceof Error
            ? `Failed to delete student from IndexedDB: ${err.message}`
            : 'Failed to delete student record from IndexedDB.',
      };
    }
  }

  public getAllStudents(): Student[] {
    return [...this.students];
  }

  public getStudentById(id: string): Student | undefined {
    return this.students.find((student) => student.id === id);
  }

  public getStorageCounts(): {
    students: number;
    attendance: number;
    grades: number;
    departments: number;
    semesters: number;
  } {
    return {
      students: this.students.length,
      attendance: this.attendanceRecords.length,
      grades: this.marksRecords.length,
      departments: this.departments.length,
      semesters: this.semesters.length,
    };
  }

  // ---------------------------------------------------------------------------
  // Search, Filter & Sort
  // ---------------------------------------------------------------------------

  public sortStudents(list: Student[], sortBy: SortOption): Student[] {
    const sorted = [...list];
    switch (sortBy) {
      case 'name-asc':
        sorted.sort((a, b) => a.fullName.localeCompare(b.fullName));
        break;
      case 'name-desc':
        sorted.sort((a, b) => b.fullName.localeCompare(a.fullName));
        break;
      case 'usn-asc':
        sorted.sort((a, b) =>
          a.usn.localeCompare(b.usn, undefined, { numeric: true })
        );
        break;
      case 'usn-desc':
        sorted.sort((a, b) =>
          b.usn.localeCompare(a.usn, undefined, { numeric: true })
        );
        break;
      case 'semester-asc':
        sorted.sort(
          (a, b) => a.semester - b.semester || a.fullName.localeCompare(b.fullName)
        );
        break;
      case 'semester-desc':
        sorted.sort(
          (a, b) => b.semester - a.semester || a.fullName.localeCompare(b.fullName)
        );
        break;
      case 'recent':
      default:
        sorted.sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        break;
    }
    return sorted;
  }

  public searchAndFilter(
    query: string,
    department: string,
    sortBy: SortOption = 'recent'
  ): Student[] {
    const filtered = this.students.filter((student) => {
      const matchesDept =
        !department || department === 'ALL' || student.department === department;
      return matchesDept && student.matchesQuery(query);
    });
    return this.sortStudents(filtered, sortBy);
  }

  // ---------------------------------------------------------------------------
  // Attendance Management (Persisted to IndexedDB `attendance` store)
  // ---------------------------------------------------------------------------

  public async markAttendance(
    studentId: string,
    date: string,
    status: AttendanceStatus
  ): Promise<OperationResult<AttendanceRecord, never>> {
    if (!this.getStudentById(studentId)) {
      return { success: false, error: 'Student not found.' };
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return { success: false, error: 'Please select a valid date.' };
    }

    try {
      const existing = this.attendanceRecords.find(
        (record) => record.studentId === studentId && record.date === date
      );

      const record = existing
        ? new AttendanceRecord({
            ...existing.toPlainObject(),
            status,
            updatedAt: new Date().toISOString(),
          })
        : new AttendanceRecord({ studentId, date, status });

      await this.db.putAttendance(record.toPlainObject());
      await this.reloadFromDatabase();
      return { success: true, data: record };
    } catch (err) {
      return {
        success: false,
        error:
          err instanceof Error
            ? `Failed to save attendance: ${err.message}`
            : 'Failed to save attendance record.',
      };
    }
  }

  public async markAllAttendanceForDate(
    studentIds: string[],
    date: string,
    status: AttendanceStatus
  ): Promise<number> {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return 0;

    const batch: SerializedAttendanceRecord[] = [];
    for (const studentId of studentIds) {
      if (!this.getStudentById(studentId)) continue;
      const existing = this.attendanceRecords.find(
        (record) => record.studentId === studentId && record.date === date
      );
      const record = existing
        ? new AttendanceRecord({
            ...existing.toPlainObject(),
            status,
            updatedAt: new Date().toISOString(),
          })
        : new AttendanceRecord({ studentId, date, status });
      batch.push(record.toPlainObject());
    }

    if (batch.length > 0) {
      await this.db.putAttendanceBatch(batch);
      await this.reloadFromDatabase();
    }
    return batch.length;
  }

  public async deleteAttendanceRecord(recordId: string): Promise<boolean> {
    const exists = this.attendanceRecords.some((r) => r.id === recordId);
    if (!exists) return false;
    await this.db.deleteAttendance(recordId);
    await this.reloadFromDatabase();
    return true;
  }

  public getStudentAttendanceRecords(studentId: string): AttendanceRecord[] {
    return this.attendanceRecords
      .filter((record) => record.studentId === studentId)
      .sort((a, b) => b.date.localeCompare(a.date));
  }

  public getAttendanceMapForDate(date: string): Map<string, AttendanceRecord> {
    const map = new Map<string, AttendanceRecord>();
    for (const record of this.attendanceRecords) {
      if (record.date === date) {
        map.set(record.studentId, record);
      }
    }
    return map;
  }

  public getStudentAttendanceSummary(studentId: string): StudentAttendanceSummary {
    const records = this.attendanceRecords.filter((r) => r.studentId === studentId);
    const totalSessions = records.length;
    if (totalSessions === 0) {
      return {
        totalSessions: 0,
        presentCount: 0,
        absentCount: 0,
        percentage: null,
        isBelowThreshold: false,
      };
    }

    const presentCount = records.filter((r) => r.isPresent()).length;
    const absentCount = totalSessions - presentCount;
    const percentage = GradeCalculator.calculatePercentage(
      presentCount,
      totalSessions
    );

    return {
      totalSessions,
      presentCount,
      absentCount,
      percentage,
      isBelowThreshold: percentage < ATTENDANCE_THRESHOLD,
    };
  }

  public getOverallAttendanceStats(): OverallAttendanceStats {
    const totalEntries = this.attendanceRecords.length;
    const totalPresent = this.attendanceRecords.filter((r) => r.isPresent()).length;
    const totalAbsent = totalEntries - totalPresent;
    const overallPercentage =
      totalEntries > 0
        ? GradeCalculator.calculatePercentage(totalPresent, totalEntries)
        : null;

    let trackedStudents = 0;
    let belowThresholdCount = 0;
    let aboveThresholdCount = 0;

    for (const student of this.students) {
      const summary = this.getStudentAttendanceSummary(student.id);
      if (summary.totalSessions > 0) {
        trackedStudents += 1;
        if (summary.isBelowThreshold) {
          belowThresholdCount += 1;
        } else {
          aboveThresholdCount += 1;
        }
      }
    }

    return {
      totalEntries,
      totalPresent,
      totalAbsent,
      overallPercentage,
      trackedStudents,
      belowThresholdCount,
      aboveThresholdCount,
    };
  }

  // ---------------------------------------------------------------------------
  // Marks & Grades Management (Persisted to IndexedDB `grades` store)
  // ---------------------------------------------------------------------------

  public validateMarkInput(
    studentId: string,
    input: SubjectMarkInput,
    excludeMarkId?: string
  ): MarkValidationErrors {
    const errors: MarkValidationErrors = {};

    const trimmedSubject = input.subjectName.trim();
    if (!trimmedSubject) {
      errors.subjectName = 'Subject name is required.';
    } else if (trimmedSubject.length < 2) {
      errors.subjectName = 'Enter at least 2 characters for the subject name.';
    } else {
      const duplicateSubject = this.marksRecords.some(
        (m) =>
          m.studentId === studentId &&
          m.id !== excludeMarkId &&
          m.subjectName.toLowerCase() === trimmedSubject.toLowerCase()
      );
      if (duplicateSubject) {
        errors.subjectName = `Marks for "${trimmedSubject}" already exist for this student.`;
      }
    }

    const max = Number(input.maxMarks);
    const obtained = Number(input.obtainedMarks);

    if (!Number.isFinite(max) || max <= 0) {
      errors.maxMarks = 'Maximum marks must be a positive number greater than 0.';
    } else if (max > 1000) {
      errors.maxMarks = 'Maximum marks cannot exceed 1000.';
    }

    if (!Number.isFinite(obtained)) {
      errors.obtainedMarks = 'Enter a valid numeric score.';
    } else if (obtained < 0) {
      errors.obtainedMarks = 'Obtained marks cannot be negative.';
    } else if (Number.isFinite(max) && max > 0 && obtained > max) {
      errors.obtainedMarks = `Obtained marks cannot exceed maximum marks (${max}).`;
    }

    return errors;
  }

  public async addMark(
    studentId: string,
    input: SubjectMarkInput
  ): Promise<OperationResult<SubjectMark, MarkValidationErrors>> {
    if (!this.getStudentById(studentId)) {
      return { success: false, error: 'Student record not found.' };
    }

    const fieldErrors = this.validateMarkInput(studentId, input);
    if (Object.keys(fieldErrors).length > 0) {
      return {
        success: false,
        error: 'Please correct the highlighted mark fields.',
        fieldErrors,
      };
    }

    try {
      const mark = new SubjectMark({ studentId, ...input });
      await this.db.putGrade(mark.toPlainObject());
      await this.reloadFromDatabase();
      return { success: true, data: mark };
    } catch (err) {
      return {
        success: false,
        error:
          err instanceof Error
            ? `Failed to save marks to IndexedDB: ${err.message}`
            : 'Failed to save marks to IndexedDB.',
      };
    }
  }

  public async updateMark(
    markId: string,
    input: SubjectMarkInput
  ): Promise<OperationResult<SubjectMark, MarkValidationErrors>> {
    const target = this.marksRecords.find((m) => m.id === markId);
    if (!target) {
      return { success: false, error: 'Subject mark record not found.' };
    }

    const fieldErrors = this.validateMarkInput(target.studentId, input, markId);
    if (Object.keys(fieldErrors).length > 0) {
      return {
        success: false,
        error: 'Please correct the highlighted mark fields.',
        fieldErrors,
      };
    }

    try {
      const updated = new SubjectMark({ ...target.toPlainObject() });
      updated.updateMark(input);
      await this.db.putGrade(updated.toPlainObject());
      await this.reloadFromDatabase();
      return { success: true, data: updated };
    } catch (err) {
      return {
        success: false,
        error:
          err instanceof Error
            ? `Failed to update marks in IndexedDB: ${err.message}`
            : 'Failed to update marks in IndexedDB.',
      };
    }
  }

  public async deleteMark(
    markId: string
  ): Promise<OperationResult<SubjectMark, never>> {
    const target = this.marksRecords.find((m) => m.id === markId);
    if (!target) {
      return { success: false, error: 'Subject mark record not found.' };
    }

    try {
      await this.db.deleteGrade(markId);
      await this.reloadFromDatabase();
      return { success: true, data: target };
    } catch (err) {
      return {
        success: false,
        error:
          err instanceof Error
            ? `Failed to delete marks from IndexedDB: ${err.message}`
            : 'Failed to delete marks from IndexedDB.',
      };
    }
  }

  public getStudentMarks(studentId: string): SubjectMark[] {
    return this.marksRecords.filter((m) => m.studentId === studentId);
  }

  public getStudentAcademicSummary(studentId: string): StudentAcademicSummary {
    const marks = this.getStudentMarks(studentId);
    if (marks.length === 0) {
      return {
        subjectCount: 0,
        totalObtained: 0,
        totalMax: 0,
        percentage: null,
        grade: null,
      };
    }

    const totalObtained = marks.reduce((sum, m) => sum + m.obtainedMarks, 0);
    const totalMax = marks.reduce((sum, m) => sum + m.maxMarks, 0);
    const percentage = GradeCalculator.calculatePercentage(totalObtained, totalMax);
    const grade = GradeCalculator.calculateGrade(percentage);

    return {
      subjectCount: marks.length,
      totalObtained: Math.round(totalObtained * 100) / 100,
      totalMax: Math.round(totalMax * 100) / 100,
      percentage,
      grade,
    };
  }

  // ---------------------------------------------------------------------------
  // Dashboard Statistics (Computed from IndexedDB Stores)
  // ---------------------------------------------------------------------------

  public getDashboardStats(): DashboardStats {
    const countsByDept = new Map<DepartmentCode, number>();
    for (const dept of this.departments) {
      countsByDept.set(dept.code, 0);
    }

    const countsBySem = new Map<number, number>();
    for (const sem of this.semesters) {
      countsBySem.set(sem.semester, 0);
    }

    const countsByGrade = new Map<LetterGrade, number>();
    for (const grade of ALL_GRADES) {
      countsByGrade.set(grade, 0);
    }

    let gradedStudentsCount = 0;
    const lowAttendanceStudents: Array<{
      student: Student;
      attendance: StudentAttendanceSummary;
    }> = [];

    for (const student of this.students) {
      countsByDept.set(
        student.department,
        (countsByDept.get(student.department) ?? 0) + 1
      );
      countsBySem.set(
        student.semester,
        (countsBySem.get(student.semester) ?? 0) + 1
      );

      const academic = this.getStudentAcademicSummary(student.id);
      if (academic.grade) {
        gradedStudentsCount += 1;
        countsByGrade.set(
          academic.grade,
          (countsByGrade.get(academic.grade) ?? 0) + 1
        );
      }

      const attendance = this.getStudentAttendanceSummary(student.id);
      if (attendance.isBelowThreshold) {
        lowAttendanceStudents.push({ student, attendance });
      }
    }

    lowAttendanceStudents.sort(
      (a, b) => (a.attendance.percentage ?? 0) - (b.attendance.percentage ?? 0)
    );

    const departmentBreakdown: DepartmentStat[] = this.departments.map((dept) => ({
      code: dept.code,
      name: dept.name,
      count: countsByDept.get(dept.code) ?? 0,
    }));

    const semesterDistribution: SemesterStat[] = this.semesters.map((sem) => ({
      semester: sem.semester,
      label: `Sem ${sem.semester}`,
      count: countsBySem.get(sem.semester) ?? 0,
    }));

    const gradeDistribution: GradeStat[] = ALL_GRADES.map((grade) => ({
      grade,
      count: countsByGrade.get(grade) ?? 0,
    }));

    const activeDepartments = departmentBreakdown.filter((d) => d.count > 0).length;

    const recentStudents = [...this.students]
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )
      .slice(0, 5);

    return {
      totalStudents: this.students.length,
      activeDepartments,
      totalAvailableDepartments: this.departments.length,
      departmentBreakdown,
      semesterDistribution,
      gradeDistribution,
      gradedStudentsCount,
      overallAttendance: this.getOverallAttendanceStats(),
      lowAttendanceStudents,
      recentStudents,
    };
  }

  // ---------------------------------------------------------------------------
  // Complete JSON Backup & Restore (Cross-Origin Transfer Support)
  // ---------------------------------------------------------------------------

  public async exportBackupJson(): Promise<string> {
    const snapshot = await this.db.loadAll();
    const payload: StudentHubBackupPayload = {
      app: 'StudentHub',
      schemaVersion: 1,
      exportedAt: new Date().toISOString(),
      data: {
        students: snapshot.students,
        attendance: snapshot.attendance,
        grades: snapshot.grades,
        departments: snapshot.departments,
        semesters: snapshot.semesters,
      },
    };
    return JSON.stringify(payload, null, 2);
  }

  public async importBackupJson(
    rawJson: string,
    mode: 'merge' | 'replace' = 'merge'
  ): Promise<OperationResult<ImportBackupSummary, never>> {
    let parsed: unknown;
    try {
      parsed = JSON.parse(rawJson);
    } catch {
      return {
        success: false,
        error: 'The selected file is not valid JSON. Please choose a StudentHub backup file.',
      };
    }

    return this.importBackupObject(parsed, mode);
  }

  private async importBackupObject(
    parsed: unknown,
    mode: 'merge' | 'replace'
  ): Promise<OperationResult<ImportBackupSummary, never>> {
    if (!parsed || typeof parsed !== 'object') {
      return {
        success: false,
        error: 'Backup file format is unrecognized.',
      };
    }

    const root = parsed as Record<string, unknown>;
    const container =
      root.data && typeof root.data === 'object'
        ? (root.data as Record<string, unknown>)
        : root;

    const rawStudents = Array.isArray(container.students)
      ? container.students
      : null;
    const rawAttendance = Array.isArray(container.attendance)
      ? container.attendance
      : [];
    const rawGrades = Array.isArray(container.grades)
      ? container.grades
      : Array.isArray(container.marks)
      ? container.marks
      : [];

    if (!rawStudents) {
      return {
        success: false,
        error: 'Backup file is missing a valid "students" array.',
      };
    }

    // Build lookup of existing records when merging to prevent duplicates and ID collisions
    const existingByUsn = new Map<string, Student>();
    const existingStudentIds = new Set<string>();
    const existingAttKeys = new Set<string>();
    const existingAttIds = new Set<string>();
    const existingGradeKeys = new Set<string>();
    const existingGradeIds = new Set<string>();

    if (mode === 'merge') {
      for (const s of this.students) {
        existingByUsn.set(s.usn, s);
        existingStudentIds.add(s.id);
      }
      for (const a of this.attendanceRecords) {
        existingAttKeys.add(`${a.studentId}__${a.date}`);
        existingAttIds.add(a.id);
      }
      for (const m of this.marksRecords) {
        existingGradeKeys.add(`${m.studentId}__${m.subjectName.toLowerCase()}`);
        existingGradeIds.add(m.id);
      }
    }

    // Map incoming student IDs -> target persisted student IDs
    const idRemap = new Map<string, string>();
    const seenIncomingUsns = new Set<string>();
    const studentsToWrite: SerializedStudent[] = [];
    let studentsSkipped = 0;

    for (const item of rawStudents) {
      const candidate = Student.fromPlainObject(
        item as Partial<SerializedStudent>
      );
      if (!candidate) continue;
      if (seenIncomingUsns.has(candidate.usn)) {
        studentsSkipped += 1;
        continue;
      }
      seenIncomingUsns.add(candidate.usn);

      const existing = existingByUsn.get(candidate.usn);
      if (mode === 'merge' && existing) {
        // Skip duplicate USN student, remap any linked records to existing student ID
        idRemap.set(candidate.id, existing.id);
        studentsSkipped += 1;
        continue;
      }

      const finalStudent =
        mode === 'merge' && existingStudentIds.has(candidate.id)
          ? new Student({
              ...candidate.toPlainObject(),
              id: undefined,
            })
          : candidate;

      existingStudentIds.add(finalStudent.id);
      idRemap.set(candidate.id, finalStudent.id);
      studentsToWrite.push(finalStudent.toPlainObject());
    }

    const attendanceToWrite: SerializedAttendanceRecord[] = [];
    const seenNewAttKeys = new Set<string>();

    for (const item of rawAttendance) {
      const candidate = AttendanceRecord.fromPlainObject(
        item as Partial<SerializedAttendanceRecord>
      );
      if (!candidate) continue;
      const mappedStudentId = idRemap.get(candidate.studentId);
      if (!mappedStudentId) continue;

      const key = `${mappedStudentId}__${candidate.date}`;
      if (existingAttKeys.has(key) || seenNewAttKeys.has(key)) continue;
      seenNewAttKeys.add(key);

      const keepOriginalId =
        mappedStudentId === candidate.studentId &&
        !(mode === 'merge' && existingAttIds.has(candidate.id));

      const hydrated = new AttendanceRecord({
        id: keepOriginalId ? candidate.id : undefined,
        studentId: mappedStudentId,
        date: candidate.date,
        status: candidate.status,
        updatedAt: candidate.updatedAt,
      });
      existingAttIds.add(hydrated.id);
      attendanceToWrite.push(hydrated.toPlainObject());
    }

    const gradesToWrite: SerializedSubjectMark[] = [];
    const seenNewGradeKeys = new Set<string>();

    for (const item of rawGrades) {
      const candidate = SubjectMark.fromPlainObject(
        item as Partial<SerializedSubjectMark>
      );
      if (!candidate) continue;
      const mappedStudentId = idRemap.get(candidate.studentId);
      if (!mappedStudentId) continue;

      const key = `${mappedStudentId}__${candidate.subjectName.toLowerCase()}`;
      if (existingGradeKeys.has(key) || seenNewGradeKeys.has(key)) continue;
      seenNewGradeKeys.add(key);

      const keepOriginalId =
        mappedStudentId === candidate.studentId &&
        !(mode === 'merge' && existingGradeIds.has(candidate.id));

      const hydrated = new SubjectMark({
        id: keepOriginalId ? candidate.id : undefined,
        studentId: mappedStudentId,
        subjectName: candidate.subjectName,
        maxMarks: candidate.maxMarks,
        obtainedMarks: candidate.obtainedMarks,
        updatedAt: candidate.updatedAt,
      });
      existingGradeIds.add(hydrated.id);
      gradesToWrite.push(hydrated.toPlainObject());
    }

    try {
      await this.db.writeBatch({
        students: studentsToWrite,
        attendance: attendanceToWrite,
        grades: gradesToWrite,
        replaceExisting: mode === 'replace',
      });
      await this.reloadFromDatabase();

      return {
        success: true,
        data: {
          studentsImported: studentsToWrite.length,
          studentsSkipped,
          attendanceImported: attendanceToWrite.length,
          gradesImported: gradesToWrite.length,
          mode,
        },
      };
    } catch (err) {
      return {
        success: false,
        error:
          err instanceof Error
            ? `Failed to import backup into IndexedDB: ${err.message}`
            : 'Failed to import backup into IndexedDB.',
      };
    }
  }

  // ---------------------------------------------------------------------------
  // CSV Export (Including Attendance % and Academic Grade)
  // ---------------------------------------------------------------------------

  public exportToCsv(records: Student[] = this.students): string {
    const headers = [
      'Full Name',
      'USN / Roll Number',
      'Email Address',
      'Phone Number',
      'Department Code',
      'Department Name',
      'Semester',
      'Date of Birth',
      'Gender',
      'Blood Group',
      'Admission Quota',
      'Academic Batch',
      'Parent / Guardian Name',
      'Guardian Phone',
      'Residential Address',
      'Date Added',
      'Attendance %',
      'Marks %',
      'Grade',
    ];

    const escapeField = (value: string | number): string => {
      const str = String(value);
      if (/[",\n\r]/.test(str)) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    };

    const rows = records.map((student) => {
      const att = this.getStudentAttendanceSummary(student.id);
      const acad = this.getStudentAcademicSummary(student.id);
      return [
        student.toCsvRow(),
        escapeField(att.percentage !== null ? `${att.percentage}%` : 'N/A'),
        escapeField(acad.percentage !== null ? `${acad.percentage}%` : 'N/A'),
        escapeField(acad.grade ?? 'N/A'),
      ].join(',');
    });

    return [headers.join(','), ...rows].join('\n');
  }
}
