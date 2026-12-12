import { GradeCalculator, LetterGrade } from './GradeCalculator';

export interface SubjectMarkInput {
  subjectName: string;
  maxMarks: number;
  obtainedMarks: number;
}

export interface SerializedSubjectMark extends SubjectMarkInput {
  id: string;
  studentId: string;
  percentage?: number;
  grade?: LetterGrade;
  updatedAt: string;
}

/**
 * SubjectMark Class — Represents subject-wise marks for a student,
 * with built-in percentage, grade calculation, and update methods.
 */
export class SubjectMark {
  public readonly id: string;
  public readonly studentId: string;
  public subjectName: string;
  public maxMarks: number;
  public obtainedMarks: number;
  public updatedAt: string;

  constructor(params: {
    id?: string;
    studentId: string;
    subjectName: string;
    maxMarks: number;
    obtainedMarks: number;
    updatedAt?: string;
  }) {
    this.id = params.id ?? SubjectMark.generateId();
    this.studentId = params.studentId;
    this.subjectName = params.subjectName.trim();
    this.maxMarks = Number(params.maxMarks);
    this.obtainedMarks = Number(params.obtainedMarks);
    this.updatedAt = params.updatedAt ?? new Date().toISOString();
  }

  private static generateId(): string {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID();
    }
    return `mrk_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
  }

  public static fromPlainObject(
    raw: Partial<SerializedSubjectMark>
  ): SubjectMark | null {
    if (
      !raw ||
      typeof raw.studentId !== 'string' ||
      typeof raw.subjectName !== 'string' ||
      !raw.subjectName.trim()
    ) {
      return null;
    }

    const max = Number(raw.maxMarks);
    const obtained = Number(raw.obtainedMarks);
    if (
      !Number.isFinite(max) ||
      !Number.isFinite(obtained) ||
      max <= 0 ||
      obtained < 0 ||
      obtained > max
    ) {
      return null;
    }

    return new SubjectMark({
      id: typeof raw.id === 'string' && raw.id.length > 0 ? raw.id : undefined,
      studentId: raw.studentId,
      subjectName: raw.subjectName,
      maxMarks: max,
      obtainedMarks: obtained,
      updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : undefined,
    });
  }

  public updateMark(input: SubjectMarkInput): void {
    this.subjectName = input.subjectName.trim();
    this.maxMarks = Number(input.maxMarks);
    this.obtainedMarks = Number(input.obtainedMarks);
    this.updatedAt = new Date().toISOString();
  }

  public getPercentage(): number {
    return GradeCalculator.calculatePercentage(this.obtainedMarks, this.maxMarks);
  }

  public getGrade(): LetterGrade {
    return GradeCalculator.calculateGrade(this.getPercentage());
  }

  public toPlainObject(): SerializedSubjectMark {
    return {
      id: this.id,
      studentId: this.studentId,
      subjectName: this.subjectName,
      maxMarks: this.maxMarks,
      obtainedMarks: this.obtainedMarks,
      percentage: this.getPercentage(),
      grade: this.getGrade(),
      updatedAt: this.updatedAt,
    };
  }
}
