export type LetterGrade = 'A+' | 'A' | 'B' | 'C' | 'D' | 'F';

export const ALL_GRADES: readonly LetterGrade[] = ['A+', 'A', 'B', 'C', 'D', 'F'] as const;

export interface GradeInfo {
  grade: LetterGrade;
  label: string;
  range: string;
}

/**
 * GradeCalculator Class — Encapsulates percentage and letter grade calculation rules.
 * Rubric:
 *   90–100: A+
 *   80–89:  A
 *   70–79:  B
 *   60–69:  C
 *   50–59:  D
 *   < 50:   F
 */
export class GradeCalculator {
  public static readonly SCALE: readonly GradeInfo[] = [
    { grade: 'A+', label: 'Outstanding', range: '90–100%' },
    { grade: 'A', label: 'Excellent', range: '80–89%' },
    { grade: 'B', label: 'Good', range: '70–79%' },
    { grade: 'C', label: 'Satisfactory', range: '60–69%' },
    { grade: 'D', label: 'Pass', range: '50–59%' },
    { grade: 'F', label: 'Needs Improvement', range: 'Below 50%' },
  ];

  /**
   * Computes a clamped percentage rounded to 1 decimal place.
   */
  public static calculatePercentage(obtained: number, max: number): number {
    if (!Number.isFinite(obtained) || !Number.isFinite(max) || max <= 0) {
      return 0;
    }
    const raw = (obtained / max) * 100;
    const clamped = Math.max(0, Math.min(100, raw));
    return Math.round(clamped * 10) / 10;
  }

  /**
   * Maps a numeric percentage (0–100) to its corresponding letter grade.
   */
  public static calculateGrade(percentage: number): LetterGrade {
    if (percentage >= 90) return 'A+';
    if (percentage >= 80) return 'A';
    if (percentage >= 70) return 'B';
    if (percentage >= 60) return 'C';
    if (percentage >= 50) return 'D';
    return 'F';
  }

  public static getGradeDescription(grade: LetterGrade): string {
    const entry = GradeCalculator.SCALE.find((item) => item.grade === grade);
    return entry ? entry.label : '';
  }
}
