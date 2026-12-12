import { SerializedAttendanceRecord } from './AttendanceRecord';
import {
  DepartmentCode,
  ENGINEERING_DEPARTMENTS,
  SEMESTERS,
  SerializedStudent,
} from './Student';
import { SerializedSubjectMark } from './SubjectMark';

export const DB_NAME = 'StudentHubDB';
export const DB_VERSION = 1;

export const STORE_NAMES = {
  STUDENTS: 'students',
  ATTENDANCE: 'attendance',
  DEPARTMENTS: 'departments',
  GRADES: 'grades',
  SEMESTERS: 'semesters',
} as const;

export interface DepartmentRecord {
  code: DepartmentCode;
  name: string;
}

export interface SemesterRecord {
  semester: number;
  label: string;
}

export interface IndexedDBSnapshot {
  students: SerializedStudent[];
  attendance: SerializedAttendanceRecord[];
  grades: SerializedSubjectMark[];
  departments: DepartmentRecord[];
  semesters: SemesterRecord[];
}

function requestToPromise<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error ?? new Error('IndexedDB request failed.'));
  });
}

function transactionToPromise(tx: IDBTransaction): Promise<void> {
  return new Promise<void>((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () =>
      reject(tx.error ?? new Error('IndexedDB transaction failed.'));
    tx.onabort = () =>
      reject(tx.error ?? new Error('IndexedDB transaction was aborted.'));
  });
}

/**
 * StudentHubDB Class — Native browser IndexedDB persistence layer.
 * Manages database initialization, schema version upgrades, and CRUD
 * transactions across five dedicated object stores:
 *   - students
 *   - attendance
 *   - departments
 *   - grades
 *   - semesters
 */
export class StudentHubDB {
  private db: IDBDatabase | null = null;
  private openPromise: Promise<IDBDatabase> | null = null;

  public async open(): Promise<IDBDatabase> {
    if (this.db) {
      return this.db;
    }
    if (this.openPromise) {
      return this.openPromise;
    }

    if (typeof indexedDB === 'undefined') {
      throw new Error(
        'IndexedDB is not supported in this browser environment.'
      );
    }

    this.openPromise = new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = () => {
        const db = request.result;

        // 1. Students store
        if (!db.objectStoreNames.contains(STORE_NAMES.STUDENTS)) {
          const studentsStore = db.createObjectStore(STORE_NAMES.STUDENTS, {
            keyPath: 'id',
          });
          studentsStore.createIndex('usn', 'usn', { unique: true });
          studentsStore.createIndex('department', 'department', {
            unique: false,
          });
          studentsStore.createIndex('semester', 'semester', { unique: false });
        }

        // 2. Attendance store
        if (!db.objectStoreNames.contains(STORE_NAMES.ATTENDANCE)) {
          const attendanceStore = db.createObjectStore(STORE_NAMES.ATTENDANCE, {
            keyPath: 'id',
          });
          attendanceStore.createIndex('studentId', 'studentId', {
            unique: false,
          });
          attendanceStore.createIndex('date', 'date', { unique: false });
          attendanceStore.createIndex('student_date', ['studentId', 'date'], {
            unique: true,
          });
        }

        // 3. Departments store
        if (!db.objectStoreNames.contains(STORE_NAMES.DEPARTMENTS)) {
          db.createObjectStore(STORE_NAMES.DEPARTMENTS, { keyPath: 'code' });
        }

        // 4. Grades (subject-wise marks & calculated grades) store
        if (!db.objectStoreNames.contains(STORE_NAMES.GRADES)) {
          const gradesStore = db.createObjectStore(STORE_NAMES.GRADES, {
            keyPath: 'id',
          });
          gradesStore.createIndex('studentId', 'studentId', { unique: false });
        }

        // 5. Semesters store
        if (!db.objectStoreNames.contains(STORE_NAMES.SEMESTERS)) {
          db.createObjectStore(STORE_NAMES.SEMESTERS, { keyPath: 'semester' });
        }
      };

      request.onsuccess = async () => {
        const database = request.result;
        database.onversionchange = () => {
          database.close();
          this.db = null;
          this.openPromise = null;
        };
        this.db = database;
        try {
          await this.ensureReferenceStores(database);
          resolve(database);
        } catch (err) {
          this.openPromise = null;
          reject(err);
        }
      };

      request.onerror = () => {
        this.openPromise = null;
        reject(
          request.error ?? new Error('Unable to open StudentHub IndexedDB.')
        );
      };

      request.onblocked = () => {
        this.openPromise = null;
        reject(
          new Error(
            'Database upgrade blocked by another open tab. Please close other StudentHub tabs and retry.'
          )
        );
      };
    });

    return this.openPromise;
  }

  /**
   * Ensures the reference object stores (departments and semesters)
   * always contain the college's configured branches and semesters.
   */
  private async ensureReferenceStores(db: IDBDatabase): Promise<void> {
    const tx = db.transaction(
      [STORE_NAMES.DEPARTMENTS, STORE_NAMES.SEMESTERS],
      'readwrite'
    );
    const deptStore = tx.objectStore(STORE_NAMES.DEPARTMENTS);
    const semStore = tx.objectStore(STORE_NAMES.SEMESTERS);

    const existingDepts = await requestToPromise(deptStore.getAll());
    if (existingDepts.length === 0) {
      for (const dept of ENGINEERING_DEPARTMENTS) {
        deptStore.put({ code: dept.code, name: dept.name });
      }
    }

    const existingSems = await requestToPromise(semStore.getAll());
    if (existingSems.length === 0) {
      for (const sem of SEMESTERS) {
        semStore.put({ semester: sem, label: `Semester ${sem}` });
      }
    }

    await transactionToPromise(tx);
  }

  public async loadAll(): Promise<IndexedDBSnapshot> {
    const db = await this.open();
    const tx = db.transaction(
      [
        STORE_NAMES.STUDENTS,
        STORE_NAMES.ATTENDANCE,
        STORE_NAMES.GRADES,
        STORE_NAMES.DEPARTMENTS,
        STORE_NAMES.SEMESTERS,
      ],
      'readonly'
    );

    const [students, attendance, grades, departments, semesters] =
      await Promise.all([
        requestToPromise<SerializedStudent[]>(
          tx.objectStore(STORE_NAMES.STUDENTS).getAll()
        ),
        requestToPromise<SerializedAttendanceRecord[]>(
          tx.objectStore(STORE_NAMES.ATTENDANCE).getAll()
        ),
        requestToPromise<SerializedSubjectMark[]>(
          tx.objectStore(STORE_NAMES.GRADES).getAll()
        ),
        requestToPromise<DepartmentRecord[]>(
          tx.objectStore(STORE_NAMES.DEPARTMENTS).getAll()
        ),
        requestToPromise<SemesterRecord[]>(
          tx.objectStore(STORE_NAMES.SEMESTERS).getAll()
        ),
      ]);

    await transactionToPromise(tx);

    return {
      students,
      attendance,
      grades,
      departments,
      semesters: semesters.sort((a, b) => a.semester - b.semester),
    };
  }

  // ---------------------------------------------------------------------------
  // Student Store Mutations
  // ---------------------------------------------------------------------------

  public async putStudent(record: SerializedStudent): Promise<void> {
    const db = await this.open();
    const tx = db.transaction(STORE_NAMES.STUDENTS, 'readwrite');
    tx.objectStore(STORE_NAMES.STUDENTS).put(record);
    await transactionToPromise(tx);
  }

  /**
   * Atomically deletes a student and cascades deletes to all linked
   * attendance and grade records in one multi-store transaction.
   */
  public async deleteStudentCascade(studentId: string): Promise<void> {
    const db = await this.open();
    const tx = db.transaction(
      [STORE_NAMES.STUDENTS, STORE_NAMES.ATTENDANCE, STORE_NAMES.GRADES],
      'readwrite'
    );

    tx.objectStore(STORE_NAMES.STUDENTS).delete(studentId);

    const attStore = tx.objectStore(STORE_NAMES.ATTENDANCE);
    const attIndex = attStore.index('studentId');
    const attKeys = await requestToPromise(attIndex.getAllKeys(studentId));
    for (const key of attKeys) {
      attStore.delete(key);
    }

    const gradeStore = tx.objectStore(STORE_NAMES.GRADES);
    const gradeIndex = gradeStore.index('studentId');
    const gradeKeys = await requestToPromise(gradeIndex.getAllKeys(studentId));
    for (const key of gradeKeys) {
      gradeStore.delete(key);
    }

    await transactionToPromise(tx);
  }

  // ---------------------------------------------------------------------------
  // Attendance Store Mutations
  // ---------------------------------------------------------------------------

  public async putAttendance(record: SerializedAttendanceRecord): Promise<void> {
    const db = await this.open();
    const tx = db.transaction(STORE_NAMES.ATTENDANCE, 'readwrite');
    tx.objectStore(STORE_NAMES.ATTENDANCE).put(record);
    await transactionToPromise(tx);
  }

  public async putAttendanceBatch(
    records: SerializedAttendanceRecord[]
  ): Promise<void> {
    if (records.length === 0) return;
    const db = await this.open();
    const tx = db.transaction(STORE_NAMES.ATTENDANCE, 'readwrite');
    const store = tx.objectStore(STORE_NAMES.ATTENDANCE);
    for (const record of records) {
      store.put(record);
    }
    await transactionToPromise(tx);
  }

  public async deleteAttendance(recordId: string): Promise<void> {
    const db = await this.open();
    const tx = db.transaction(STORE_NAMES.ATTENDANCE, 'readwrite');
    tx.objectStore(STORE_NAMES.ATTENDANCE).delete(recordId);
    await transactionToPromise(tx);
  }

  // ---------------------------------------------------------------------------
  // Grades (Marks) Store Mutations
  // ---------------------------------------------------------------------------

  public async putGrade(record: SerializedSubjectMark): Promise<void> {
    const db = await this.open();
    const tx = db.transaction(STORE_NAMES.GRADES, 'readwrite');
    tx.objectStore(STORE_NAMES.GRADES).put(record);
    await transactionToPromise(tx);
  }

  public async deleteGrade(gradeId: string): Promise<void> {
    const db = await this.open();
    const tx = db.transaction(STORE_NAMES.GRADES, 'readwrite');
    tx.objectStore(STORE_NAMES.GRADES).delete(gradeId);
    await transactionToPromise(tx);
  }

  // ---------------------------------------------------------------------------
  // Bulk Import / Migration Writes
  // ---------------------------------------------------------------------------

  public async writeBatch(params: {
    students: SerializedStudent[];
    attendance: SerializedAttendanceRecord[];
    grades: SerializedSubjectMark[];
    replaceExisting: boolean;
  }): Promise<void> {
    const db = await this.open();
    const tx = db.transaction(
      [STORE_NAMES.STUDENTS, STORE_NAMES.ATTENDANCE, STORE_NAMES.GRADES],
      'readwrite'
    );

    const studentsStore = tx.objectStore(STORE_NAMES.STUDENTS);
    const attendanceStore = tx.objectStore(STORE_NAMES.ATTENDANCE);
    const gradesStore = tx.objectStore(STORE_NAMES.GRADES);

    if (params.replaceExisting) {
      studentsStore.clear();
      attendanceStore.clear();
      gradesStore.clear();
    }

    for (const student of params.students) {
      studentsStore.put(student);
    }
    for (const att of params.attendance) {
      attendanceStore.put(att);
    }
    for (const grade of params.grades) {
      gradesStore.put(grade);
    }

    await transactionToPromise(tx);
  }
}
