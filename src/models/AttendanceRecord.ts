export type AttendanceStatus = 'present' | 'absent';

export interface SerializedAttendanceRecord {
  id: string;
  studentId: string;
  date: string; // YYYY-MM-DD
  status: AttendanceStatus;
  updatedAt: string;
}

/**
 * AttendanceRecord Class — Represents a single student attendance entry for a date.
 */
export class AttendanceRecord {
  public readonly id: string;
  public readonly studentId: string;
  public readonly date: string;
  public status: AttendanceStatus;
  public updatedAt: string;

  constructor(params: {
    id?: string;
    studentId: string;
    date: string;
    status: AttendanceStatus;
    updatedAt?: string;
  }) {
    this.id = params.id ?? AttendanceRecord.generateId();
    this.studentId = params.studentId;
    this.date = params.date;
    this.status = params.status;
    this.updatedAt = params.updatedAt ?? new Date().toISOString();
  }

  private static generateId(): string {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID();
    }
    return `att_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
  }

  public static fromPlainObject(
    raw: Partial<SerializedAttendanceRecord>
  ): AttendanceRecord | null {
    if (
      !raw ||
      typeof raw.studentId !== 'string' ||
      typeof raw.date !== 'string' ||
      (raw.status !== 'present' && raw.status !== 'absent')
    ) {
      return null;
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(raw.date)) {
      return null;
    }

    return new AttendanceRecord({
      id: typeof raw.id === 'string' && raw.id.length > 0 ? raw.id : undefined,
      studentId: raw.studentId,
      date: raw.date,
      status: raw.status,
      updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : undefined,
    });
  }

  public isPresent(): boolean {
    return this.status === 'present';
  }

  public setStatus(status: AttendanceStatus): void {
    this.status = status;
    this.updatedAt = new Date().toISOString();
  }

  public getFormattedDate(): string {
    const [year, month, day] = this.date.split('-').map(Number);
    if (!year || !month || !day) return this.date;
    const d = new Date(year, month - 1, day);
    return d.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  }

  public toPlainObject(): SerializedAttendanceRecord {
    return {
      id: this.id,
      studentId: this.studentId,
      date: this.date,
      status: this.status,
      updatedAt: this.updatedAt,
    };
  }
}
