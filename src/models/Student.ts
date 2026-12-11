export const ENGINEERING_DEPARTMENTS = [
  { code: 'CSE', name: 'Computer Science & Engineering' },
  { code: 'ISE', name: 'Information Science & Engineering' },
  { code: 'ECE', name: 'Electronics & Communication' },
  { code: 'AI & ML', name: 'Artificial Intelligence & Machine Learning' },
  { code: 'ME', name: 'Mechanical Engineering' },
  { code: 'Civil', name: 'Civil Engineering' },
] as const;

export type DepartmentCode = (typeof ENGINEERING_DEPARTMENTS)[number]['code'];

export const SEMESTERS = [1, 2, 3, 4, 5, 6, 7, 8] as const;

export interface StudentInput {
  fullName: string;
  usn: string;
  email: string;
  phone: string;
  department: DepartmentCode;
  semester: number;
}

export interface SerializedStudent extends StudentInput {
  id: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * Student Class — Core OOP model representing a single college student record.
 * Encapsulates student properties, formatting methods, search matching,
 * update mutations, and serialization for LocalStorage and CSV export.
 */
export class Student {
  public readonly id: string;
  public fullName: string;
  public usn: string;
  public email: string;
  public phone: string;
  public department: DepartmentCode;
  public semester: number;
  public readonly createdAt: string;
  public updatedAt: string;

  constructor(params: {
    id?: string;
    fullName: string;
    usn: string;
    email: string;
    phone: string;
    department: DepartmentCode;
    semester: number;
    createdAt?: string;
    updatedAt?: string;
  }) {
    const now = new Date().toISOString();
    this.id = params.id ?? Student.generateId();
    this.fullName = params.fullName.trim();
    this.usn = params.usn.trim().toUpperCase();
    this.email = params.email.trim().toLowerCase();
    this.phone = params.phone.trim();
    this.department = params.department;
    this.semester = Number(params.semester);
    this.createdAt = params.createdAt ?? now;
    this.updatedAt = params.updatedAt ?? now;
  }

  private static generateId(): string {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID();
    }
    return `stu_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
  }

  /**
   * Re-hydrates a genuine Student class instance from a plain LocalStorage object.
   */
  public static fromPlainObject(raw: Partial<SerializedStudent>): Student | null {
    if (
      !raw ||
      typeof raw.fullName !== 'string' ||
      typeof raw.usn !== 'string' ||
      typeof raw.email !== 'string' ||
      typeof raw.phone !== 'string' ||
      typeof raw.department !== 'string'
    ) {
      return null;
    }

    const validDept = ENGINEERING_DEPARTMENTS.some((d) => d.code === raw.department);
    if (!validDept) {
      return null;
    }

    const sem = Number(raw.semester);
    if (!Number.isInteger(sem) || sem < 1 || sem > 8) {
      return null;
    }

    return new Student({
      id: typeof raw.id === 'string' && raw.id.length > 0 ? raw.id : undefined,
      fullName: raw.fullName,
      usn: raw.usn,
      email: raw.email,
      phone: raw.phone,
      department: raw.department as DepartmentCode,
      semester: sem,
      createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : undefined,
      updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : undefined,
    });
  }

  /**
   * Updates mutable student record fields and refreshes the modification timestamp.
   */
  public updateDetails(updates: StudentInput): void {
    this.fullName = updates.fullName.trim();
    this.usn = updates.usn.trim().toUpperCase();
    this.email = updates.email.trim().toLowerCase();
    this.phone = updates.phone.trim();
    this.department = updates.department;
    this.semester = Number(updates.semester);
    this.updatedAt = new Date().toISOString();
  }

  /**
   * Returns a human-readable summary string for this student object.
   */
  public getSummary(): string {
    return `${this.fullName} (${this.usn}) — ${this.department}, ${this.getFormattedSemester()}`;
  }

  /**
   * Returns the full engineering department name for this student.
   */
  public getDepartmentFullName(): string {
    const match = ENGINEERING_DEPARTMENTS.find((d) => d.code === this.department);
    return match ? match.name : this.department;
  }

  /**
   * Returns formatted semester string (e.g., "Sem 4").
   */
  public getFormattedSemester(): string {
    return `Sem ${this.semester}`;
  }

  /**
   * Returns initials for avatar monogram display.
   */
  public getInitials(): string {
    const parts = this.fullName.split(/\s+/).filter(Boolean);
    if (parts.length === 0) return '?';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }

  /**
   * Returns formatted creation date for display.
   */
  public getFormattedDate(): string {
    const date = new Date(this.createdAt);
    if (Number.isNaN(date.getTime())) return '—';
    return date.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  }

  /**
   * Evaluates whether this student object matches a search query
   * across Full Name, USN / Roll Number, or Email Address.
   */
  public matchesQuery(query: string): boolean {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return true;
    return (
      this.fullName.toLowerCase().includes(normalized) ||
      this.usn.toLowerCase().includes(normalized) ||
      this.email.toLowerCase().includes(normalized)
    );
  }

  /**
   * Converts this Student instance into a plain serializable object for LocalStorage.
   */
  public toPlainObject(): SerializedStudent {
    return {
      id: this.id,
      fullName: this.fullName,
      usn: this.usn,
      email: this.email,
      phone: this.phone,
      department: this.department,
      semester: this.semester,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }

  /**
   * Formats this Student instance into an RFC-4180 escaped CSV row.
   */
  public toCsvRow(): string {
    const escapeField = (value: string | number): string => {
      const str = String(value);
      if (/[",\n\r]/.test(str)) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    };

    return [
      escapeField(this.fullName),
      escapeField(this.usn),
      escapeField(this.email),
      escapeField(this.phone),
      escapeField(this.department),
      escapeField(this.getDepartmentFullName()),
      escapeField(`Semester ${this.semester}`),
      escapeField(this.getFormattedDate()),
    ].join(',');
  }
}
