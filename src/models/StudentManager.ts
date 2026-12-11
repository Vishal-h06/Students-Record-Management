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
  SerializedSubjectMark,
  SubjectMark,
  SubjectMarkInput,
} from './SubjectMark';

export interface ValidationErrors {
  fullName?: string;
  usn?: string;
  email?: string;
  phone?: string;
  department?: string;
  semester?: string;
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

export const ATTENDANCE_THRESHOLD = 75;

const STUDENTS_STORAGE_KEY = 'studenthub_records_v1';
const ATTENDANCE_STORAGE_KEY = 'studenthub_attendance_v1';
const MARKS_STORAGE_KEY = 'studenthub_marks_v1';

interface SampleStudentSeed {
  profile: StudentInput;
  attendancePattern: AttendanceStatus[];
  marks: SubjectMarkInput[];
}

const SAMPLE_STUDENT_SEEDS: SampleStudentSeed[] = [
  {
    profile: {
      fullName: 'Aarav Kulkarni',
      usn: '1BM23CS014',
      email: 'aarav.kulkarni@college.edu.in',
      phone: '9845123401',
      department: 'CSE',
      semester: 5,
    },
    attendancePattern: ['present', 'present', 'present', 'present', 'present', 'absent'],
    marks: [
      { subjectName: 'Data Structures & Algorithms', maxMarks: 100, obtainedMarks: 94 },
      { subjectName: 'Operating Systems', maxMarks: 100, obtainedMarks: 91 },
      { subjectName: 'Database Management Systems', maxMarks: 100, obtainedMarks: 92 },
    ],
  },
  {
    profile: {
      fullName: 'Meera Nair',
      usn: '1BM23AI029',
      email: 'meera.nair@college.edu.in',
      phone: '9880456712',
      department: 'AI & ML',
      semester: 5,
    },
    attendancePattern: ['present', 'present', 'present', 'present', 'present', 'present'],
    marks: [
      { subjectName: 'Machine Learning Foundations', maxMarks: 100, obtainedMarks: 88 },
      { subjectName: 'Linear Algebra & Probability', maxMarks: 100, obtainedMarks: 84 },
      { subjectName: 'Python for Data Science', maxMarks: 100, obtainedMarks: 86 },
    ],
  },
  {
    profile: {
      fullName: 'Rohan Deshmukh',
      usn: '1BM24IS042',
      email: 'rohan.deshmukh@college.edu.in',
      phone: '9741238904',
      department: 'ISE',
      semester: 3,
    },
    attendancePattern: ['present', 'absent', 'present', 'absent', 'present', 'present'],
    marks: [
      { subjectName: 'Object-Oriented Programming', maxMarks: 100, obtainedMarks: 78 },
      { subjectName: 'Computer Organization', maxMarks: 100, obtainedMarks: 72 },
      { subjectName: 'Discrete Mathematics', maxMarks: 100, obtainedMarks: 75 },
    ],
  },
  {
    profile: {
      fullName: 'Ananya Sharma',
      usn: '1BM22EC018',
      email: 'ananya.sharma@college.edu.in',
      phone: '9900876521',
      department: 'ECE',
      semester: 7,
    },
    attendancePattern: ['present', 'present', 'present', 'absent', 'present', 'present'],
    marks: [
      { subjectName: 'Digital Signal Processing', maxMarks: 100, obtainedMarks: 82 },
      { subjectName: 'VLSI Design', maxMarks: 100, obtainedMarks: 85 },
      { subjectName: 'Embedded Systems', maxMarks: 100, obtainedMarks: 80 },
    ],
  },
  {
    profile: {
      fullName: 'Karthik Gowda',
      usn: '1BM23ME031',
      email: 'karthik.gowda@college.edu.in',
      phone: '9611349872',
      department: 'ME',
      semester: 4,
    },
    attendancePattern: ['absent', 'present', 'absent', 'present', 'absent', 'present'],
    marks: [
      { subjectName: 'Thermodynamics', maxMarks: 100, obtainedMarks: 64 },
      { subjectName: 'Fluid Mechanics', maxMarks: 100, obtainedMarks: 61 },
      { subjectName: 'Strength of Materials', maxMarks: 100, obtainedMarks: 68 },
    ],
  },
  {
    profile: {
      fullName: 'Divya Krishnan',
      usn: '1BM24CV009',
      email: 'divya.krishnan@college.edu.in',
      phone: '9448761230',
      department: 'Civil',
      semester: 2,
    },
    attendancePattern: ['present', 'present', 'present', 'present', 'absent', 'present'],
    marks: [
      { subjectName: 'Engineering Mechanics', maxMarks: 100, obtainedMarks: 58 },
      { subjectName: 'Surveying Principles', maxMarks: 100, obtainedMarks: 54 },
      { subjectName: 'Building Materials', maxMarks: 100, obtainedMarks: 56 },
    ],
  },
];

/**
 * StudentManager Class — Coordinates relational OOP collections of:
 *   - Student[]
 *   - AttendanceRecord[]
 *   - SubjectMark[]
 * with validation, sorting, filtering, grade/attendance calculations,
 * referential integrity on delete/edit, CSV export, and LocalStorage persistence.
 */
export class StudentManager {
  private students: Student[] = [];
  private attendanceRecords: AttendanceRecord[] = [];
  private marksRecords: SubjectMark[] = [];

  private readonly studentsKey: string;
  private readonly attendanceKey: string;
  private readonly marksKey: string;

  constructor(
    studentsKey: string = STUDENTS_STORAGE_KEY,
    attendanceKey: string = ATTENDANCE_STORAGE_KEY,
    marksKey: string = MARKS_STORAGE_KEY
  ) {
    this.studentsKey = studentsKey;
    this.attendanceKey = attendanceKey;
    this.marksKey = marksKey;
    this.loadFromStorage();
  }

  /**
   * Loads students, attendance records, and subject marks from LocalStorage
   * and strips any orphaned relational records.
   */
  public loadFromStorage(): Student[] {
    try {
      const rawStudents = window.localStorage.getItem(this.studentsKey);
      if (rawStudents) {
        const parsed: unknown = JSON.parse(rawStudents);
        if (Array.isArray(parsed)) {
          const hydrated: Student[] = [];
          const seenUsns = new Set<string>();
          for (const item of parsed) {
            const student = Student.fromPlainObject(item as Partial<SerializedStudent>);
            if (student && !seenUsns.has(student.usn)) {
              seenUsns.add(student.usn);
              hydrated.push(student);
            }
          }
          this.students = hydrated;
        }
      }
    } catch {
      this.students = [];
    }

    const validStudentIds = new Set(this.students.map((s) => s.id));

    try {
      const rawAttendance = window.localStorage.getItem(this.attendanceKey);
      if (rawAttendance) {
        const parsed: unknown = JSON.parse(rawAttendance);
        if (Array.isArray(parsed)) {
          const hydrated: AttendanceRecord[] = [];
          const seenKeys = new Set<string>();
          for (const item of parsed) {
            const rec = AttendanceRecord.fromPlainObject(
              item as Partial<SerializedAttendanceRecord>
            );
            if (rec && validStudentIds.has(rec.studentId)) {
              const dedupeKey = `${rec.studentId}__${rec.date}`;
              if (!seenKeys.has(dedupeKey)) {
                seenKeys.add(dedupeKey);
                hydrated.push(rec);
              }
            }
          }
          this.attendanceRecords = hydrated;
        }
      }
    } catch {
      this.attendanceRecords = [];
    }

    try {
      const rawMarks = window.localStorage.getItem(this.marksKey);
      if (rawMarks) {
        const parsed: unknown = JSON.parse(rawMarks);
        if (Array.isArray(parsed)) {
          const hydrated: SubjectMark[] = [];
          for (const item of parsed) {
            const mark = SubjectMark.fromPlainObject(
              item as Partial<SerializedSubjectMark>
            );
            if (mark && validStudentIds.has(mark.studentId)) {
              hydrated.push(mark);
            }
          }
          this.marksRecords = hydrated;
        }
      }
    } catch {
      this.marksRecords = [];
    }

    return this.getAllStudents();
  }

  public saveToStorage(): void {
    try {
      window.localStorage.setItem(
        this.studentsKey,
        JSON.stringify(this.students.map((s) => s.toPlainObject()))
      );
      window.localStorage.setItem(
        this.attendanceKey,
        JSON.stringify(this.attendanceRecords.map((a) => a.toPlainObject()))
      );
      window.localStorage.setItem(
        this.marksKey,
        JSON.stringify(this.marksRecords.map((m) => m.toPlainObject()))
      );
    } catch {
      // Gracefully ignore storage quota / private mode errors
    }
  }

  // ---------------------------------------------------------------------------
  // Student Validation & CRUD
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

    if (!ENGINEERING_DEPARTMENTS.some((d) => d.code === input.department)) {
      errors.department = 'Please select a valid engineering department.';
    }

    const sem = Number(input.semester);
    if (!Number.isInteger(sem) || sem < 1 || sem > 8) {
      errors.semester = 'Semester must be between 1 and 8.';
    }

    return errors;
  }

  public addStudent(input: StudentInput): OperationResult<Student> {
    const fieldErrors = this.validateInput(input);
    if (Object.keys(fieldErrors).length > 0) {
      return {
        success: false,
        error: fieldErrors.usn || 'Please correct the highlighted fields.',
        fieldErrors,
      };
    }

    const student = new Student(input);
    this.students = [student, ...this.students];
    this.saveToStorage();
    return { success: true, data: student };
  }

  public updateStudent(id: string, input: StudentInput): OperationResult<Student> {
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

    // Preserves target.id so all linked attendance and marks remain synced
    target.updateDetails(input);
    this.saveToStorage();
    return { success: true, data: target };
  }

  /**
   * Deletes a Student object and cascades deletion to linked attendance and marks.
   */
  public deleteStudent(id: string): OperationResult<Student> {
    const target = this.students.find((student) => student.id === id);
    if (!target) {
      return { success: false, error: 'Student record could not be found.' };
    }

    this.students = this.students.filter((student) => student.id !== id);
    this.attendanceRecords = this.attendanceRecords.filter(
      (record) => record.studentId !== id
    );
    this.marksRecords = this.marksRecords.filter((mark) => mark.studentId !== id);
    this.saveToStorage();
    return { success: true, data: target };
  }

  public getAllStudents(): Student[] {
    return [...this.students];
  }

  public getStudentById(id: string): Student | undefined {
    return this.students.find((student) => student.id === id);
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
        sorted.sort((a, b) => a.usn.localeCompare(b.usn, undefined, { numeric: true }));
        break;
      case 'usn-desc':
        sorted.sort((a, b) => b.usn.localeCompare(a.usn, undefined, { numeric: true }));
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
  // Attendance Management
  // ---------------------------------------------------------------------------

  public markAttendance(
    studentId: string,
    date: string,
    status: AttendanceStatus
  ): OperationResult<AttendanceRecord, never> {
    if (!this.getStudentById(studentId)) {
      return { success: false, error: 'Student not found.' };
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return { success: false, error: 'Please select a valid date.' };
    }

    const existing = this.attendanceRecords.find(
      (record) => record.studentId === studentId && record.date === date
    );

    if (existing) {
      existing.setStatus(status);
      this.saveToStorage();
      return { success: true, data: existing };
    }

    const record = new AttendanceRecord({ studentId, date, status });
    this.attendanceRecords = [record, ...this.attendanceRecords];
    this.saveToStorage();
    return { success: true, data: record };
  }

  public markAllAttendanceForDate(
    studentIds: string[],
    date: string,
    status: AttendanceStatus
  ): number {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return 0;
    let updatedCount = 0;

    for (const studentId of studentIds) {
      if (!this.getStudentById(studentId)) continue;
      const existing = this.attendanceRecords.find(
        (record) => record.studentId === studentId && record.date === date
      );
      if (existing) {
        existing.setStatus(status);
      } else {
        this.attendanceRecords = [
          new AttendanceRecord({ studentId, date, status }),
          ...this.attendanceRecords,
        ];
      }
      updatedCount += 1;
    }

    if (updatedCount > 0) {
      this.saveToStorage();
    }
    return updatedCount;
  }

  public deleteAttendanceRecord(recordId: string): boolean {
    const prevLen = this.attendanceRecords.length;
    this.attendanceRecords = this.attendanceRecords.filter((r) => r.id !== recordId);
    if (this.attendanceRecords.length !== prevLen) {
      this.saveToStorage();
      return true;
    }
    return false;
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
    const percentage = GradeCalculator.calculatePercentage(presentCount, totalSessions);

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
  // Marks Management & Automatic Grade Calculation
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

  public addMark(
    studentId: string,
    input: SubjectMarkInput
  ): OperationResult<SubjectMark, MarkValidationErrors> {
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

    const mark = new SubjectMark({ studentId, ...input });
    this.marksRecords = [...this.marksRecords, mark];
    this.saveToStorage();
    return { success: true, data: mark };
  }

  public updateMark(
    markId: string,
    input: SubjectMarkInput
  ): OperationResult<SubjectMark, MarkValidationErrors> {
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

    target.updateMark(input);
    this.saveToStorage();
    return { success: true, data: target };
  }

  public deleteMark(markId: string): OperationResult<SubjectMark, never> {
    const target = this.marksRecords.find((m) => m.id === markId);
    if (!target) {
      return { success: false, error: 'Subject mark record not found.' };
    }

    this.marksRecords = this.marksRecords.filter((m) => m.id !== markId);
    this.saveToStorage();
    return { success: true, data: target };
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
  // Dashboard Statistics & Charts Data
  // ---------------------------------------------------------------------------

  public getDashboardStats(): DashboardStats {
    const countsByDept = new Map<DepartmentCode, number>();
    for (const dept of ENGINEERING_DEPARTMENTS) {
      countsByDept.set(dept.code, 0);
    }

    const countsBySem = new Map<number, number>();
    for (const sem of SEMESTERS) {
      countsBySem.set(sem, 0);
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
      countsBySem.set(student.semester, (countsBySem.get(student.semester) ?? 0) + 1);

      const academic = this.getStudentAcademicSummary(student.id);
      if (academic.grade) {
        gradedStudentsCount += 1;
        countsByGrade.set(academic.grade, (countsByGrade.get(academic.grade) ?? 0) + 1);
      }

      const attendance = this.getStudentAttendanceSummary(student.id);
      if (attendance.isBelowThreshold) {
        lowAttendanceStudents.push({ student, attendance });
      }
    }

    lowAttendanceStudents.sort(
      (a, b) => (a.attendance.percentage ?? 0) - (b.attendance.percentage ?? 0)
    );

    const departmentBreakdown: DepartmentStat[] = ENGINEERING_DEPARTMENTS.map(
      (dept) => ({
        code: dept.code,
        name: dept.name,
        count: countsByDept.get(dept.code) ?? 0,
      })
    );

    const semesterDistribution: SemesterStat[] = SEMESTERS.map((sem) => ({
      semester: sem,
      label: `Sem ${sem}`,
      count: countsBySem.get(sem) ?? 0,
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
      totalAvailableDepartments: ENGINEERING_DEPARTMENTS.length,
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
  // Sample Data Seeding (Students + Attendance + Subject Marks)
  // ---------------------------------------------------------------------------

  public loadSampleData(): number {
    let addedCount = 0;
    const baseTime = Date.now();
    const today = new Date();

    const formatDateOffset = (daysAgo: number): string => {
      const d = new Date(today);
      d.setDate(d.getDate() - daysAgo);
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      return `${y}-${m}-${day}`;
    };

    const orderedSeeds = [...SAMPLE_STUDENT_SEEDS].reverse();

    orderedSeeds.forEach((seed, index) => {
      if (!this.isDuplicateUsn(seed.profile.usn)) {
        const timestamp = new Date(
          baseTime - (orderedSeeds.length - index) * 60_000
        ).toISOString();
        const student = new Student({
          ...seed.profile,
          createdAt: timestamp,
          updatedAt: timestamp,
        });
        this.students = [student, ...this.students];

        // Seed 6 recent days of attendance for each student
        seed.attendancePattern.forEach((status, dayIdx) => {
          const dateStr = formatDateOffset(dayIdx);
          this.attendanceRecords.push(
            new AttendanceRecord({
              studentId: student.id,
              date: dateStr,
              status,
            })
          );
        });

        // Seed subject-wise marks for each student
        seed.marks.forEach((markInput) => {
          this.marksRecords.push(
            new SubjectMark({
              studentId: student.id,
              ...markInput,
            })
          );
        });

        addedCount += 1;
      }
    });

    if (addedCount > 0) {
      this.saveToStorage();
    }

    return addedCount;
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
