import {
  AlertTriangle,
  Calendar,
  Check,
  CheckCheck,
  Eye,
  Filter,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { AttendanceRecord, AttendanceStatus } from '../models/AttendanceRecord';
import { ENGINEERING_DEPARTMENTS, Student } from '../models/Student';
import {
  OverallAttendanceStats,
  StudentAttendanceSummary,
} from '../models/StudentManager';
import { EmptyState } from './EmptyState';

interface AttendanceViewProps {
  students: Student[];
  overallStats: OverallAttendanceStats;
  getAttendanceMapForDate: (date: string) => Map<string, AttendanceRecord>;
  getStudentAttendanceSummary: (studentId: string) => StudentAttendanceSummary;
  onMarkAttendance: (
    studentId: string,
    date: string,
    status: AttendanceStatus
  ) => Promise<void> | void;
  onMarkAllForDate: (
    studentIds: string[],
    date: string,
    status: AttendanceStatus
  ) => Promise<void> | void;
  onViewProfile: (student: Student, initialTab?: 'overview' | 'attendance' | 'marks') => void;
  onNavigateAdd: () => void;
  onImportBackup: () => void;
  onLoadSampleStudents: () => void;
}

function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function AttendanceView({
  students,
  overallStats,
  getAttendanceMapForDate,
  getStudentAttendanceSummary,
  onMarkAttendance,
  onMarkAllForDate,
  onViewProfile,
  onNavigateAdd,
  onImportBackup,
  onLoadSampleStudents,
}: AttendanceViewProps) {
  const [selectedDate, setSelectedDate] = useState<string>(() => getTodayIso());
  const [selectedDepartment, setSelectedDepartment] = useState<string>('ALL');
  const [onlyLowAttendance, setOnlyLowAttendance] = useState<boolean>(false);

  const dateAttendanceMap = getAttendanceMapForDate(selectedDate);

  const visibleStudents = useMemo(() => {
    return students
      .filter((student) => {
        if (selectedDepartment !== 'ALL' && student.department !== selectedDepartment) {
          return false;
        }
        if (onlyLowAttendance) {
          const summary = getStudentAttendanceSummary(student.id);
          return summary.isBelowThreshold;
        }
        return true;
      })
      .sort((a, b) => a.fullName.localeCompare(b.fullName));
  }, [students, selectedDepartment, onlyLowAttendance, getStudentAttendanceSummary]);

  if (students.length === 0) {
    return (
      <EmptyState
        variant="no-records"
        onAddStudent={onNavigateAdd}
        onImportBackup={onImportBackup}
        onLoadSampleStudents={onLoadSampleStudents}
      />
    );
  }

  const markedOnDateCount = visibleStudents.filter((s) =>
    dateAttendanceMap.has(s.id)
  ).length;

  return (
    <div className="space-y-6">
      {/* Overall Attendance Summary Strip */}
      <section
        aria-label="Overall Attendance Statistics"
        className="grid grid-cols-1 sm:grid-cols-3 gap-5"
      >
        <div className="bg-[#FFFEF9] dark:bg-[#1B231E] border border-[#49664B]/15 dark:border-[#8FA98E]/16 rounded-xl p-5 shadow-[0_1px_2px_rgba(41,56,45,0.04)]">
          <span className="text-sm font-medium text-[#5A6B5E] dark:text-[#A8B6AB]">
            Overall Attendance Rate
          </span>
          <p className="mt-2 font-mono text-2xl sm:text-3xl font-semibold tabular-nums text-[#29382D] dark:text-[#F1EFE6]">
            {overallStats.overallPercentage !== null
              ? `${overallStats.overallPercentage}%`
              : '—'}
          </p>
          <p className="mt-1 text-xs text-[#5A6B5E] dark:text-[#A8B6AB] font-mono tabular-nums">
            {overallStats.totalPresent} present · {overallStats.totalAbsent} absent
          </p>
        </div>

        <div className="bg-[#FFFEF9] dark:bg-[#1B231E] border border-[#49664B]/15 dark:border-[#8FA98E]/16 rounded-xl p-5 shadow-[0_1px_2px_rgba(41,56,45,0.04)]">
          <span className="text-sm font-medium text-[#5A6B5E] dark:text-[#A8B6AB]">
            Meeting 75% Requirement
          </span>
          <p className="mt-2 font-mono text-2xl sm:text-3xl font-semibold tabular-nums text-[#49664B] dark:text-[#94B293]">
            {overallStats.aboveThresholdCount}
          </p>
          <p className="mt-1 text-xs text-[#5A6B5E] dark:text-[#A8B6AB]">
            Out of {overallStats.trackedStudents} tracked{' '}
            {overallStats.trackedStudents === 1 ? 'student' : 'students'}
          </p>
        </div>

        <div className="bg-[#FFFEF9] dark:bg-[#1B231E] border border-[#49664B]/15 dark:border-[#8FA98E]/16 rounded-xl p-5 shadow-[0_1px_2px_rgba(41,56,45,0.04)]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-medium text-[#5A6B5E] dark:text-[#A8B6AB]">
              Below 75% Attendance
            </span>
            {overallStats.belowThresholdCount > 0 && (
              <AlertTriangle
                className="h-4 w-4 text-[#B9382C] dark:text-[#E57368]"
                aria-hidden="true"
              />
            )}
          </div>
          <p
            className={`mt-2 font-mono text-2xl sm:text-3xl font-semibold tabular-nums ${
              overallStats.belowThresholdCount > 0
                ? 'text-[#B9382C] dark:text-[#E57368]'
                : 'text-[#29382D] dark:text-[#F1EFE6]'
            }`}
          >
            {overallStats.belowThresholdCount}
          </p>
          <p className="mt-1 text-xs text-[#5A6B5E] dark:text-[#A8B6AB]">
            {overallStats.belowThresholdCount > 0
              ? 'Highlighted below for immediate follow-up'
              : 'No attendance shortage warnings'}
          </p>
        </div>
      </section>

      {/* Date Picker, Branch Filter & Bulk Marking Toolbar */}
      <div className="bg-[#FFFEF9] dark:bg-[#1B231E] border border-[#49664B]/15 dark:border-[#8FA98E]/16 rounded-xl p-4 shadow-[0_1px_2px_rgba(41,56,45,0.04)] space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center gap-3">
          {/* Date Selector */}
          <div className="relative sm:w-52 shrink-0">
            <Calendar
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#789477] dark:text-[#94B293]"
              aria-hidden="true"
            />
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value || getTodayIso())}
              aria-label="Attendance session date"
              className="w-full rounded-lg border border-[#49664B]/22 dark:border-[#8FA98E]/25 bg-[#FFFEF9] dark:bg-[#131915] pl-10 pr-3 py-2.5 text-sm font-mono tabular-nums text-[#29382D] dark:text-[#F1EFE6] focus:outline-none focus:border-[#49664B] dark:focus:border-[#8FA98E] focus:ring-2 focus:ring-[#789477]/35"
            />
          </div>

          {/* Department Filter */}
          <div className="relative sm:w-60 shrink-0">
            <Filter
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#789477] dark:text-[#94B293]"
              aria-hidden="true"
            />
            <select
              value={selectedDepartment}
              onChange={(e) => setSelectedDepartment(e.target.value)}
              aria-label="Filter attendance list by department"
              className="w-full rounded-lg border border-[#49664B]/22 dark:border-[#8FA98E]/25 bg-[#FFFEF9] dark:bg-[#131915] pl-10 pr-8 py-2.5 text-sm text-[#29382D] dark:text-[#F1EFE6] focus:outline-none focus:border-[#49664B] dark:focus:border-[#8FA98E] focus:ring-2 focus:ring-[#789477]/35"
            >
              <option value="ALL">All Departments</option>
              {ENGINEERING_DEPARTMENTS.map((dept) => (
                <option key={dept.code} value={dept.code}>
                  {dept.code} — {dept.name}
                </option>
              ))}
            </select>
          </div>

          {/* Segmented Threshold Filter */}
          <div className="inline-flex items-center p-1 rounded-lg bg-[#E3EADF]/70 dark:bg-[#243028] shrink-0 self-start lg:self-auto">
            <button
              type="button"
              onClick={() => setOnlyLowAttendance(false)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                !onlyLowAttendance
                  ? 'bg-[#FFFEF9] dark:bg-[#131915] text-[#29382D] dark:text-[#F1EFE6] shadow-xs'
                  : 'text-[#5A6B5E] dark:text-[#A8B6AB] hover:text-[#29382D] dark:hover:text-[#F1EFE6]'
              }`}
            >
              All Students
            </button>
            <button
              type="button"
              onClick={() => setOnlyLowAttendance(true)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                onlyLowAttendance
                  ? 'bg-[#FFFEF9] dark:bg-[#131915] text-[#B9382C] dark:text-[#E57368] shadow-xs'
                  : 'text-[#5A6B5E] dark:text-[#A8B6AB] hover:text-[#29382D] dark:hover:text-[#F1EFE6]'
              }`}
            >
              Below 75% ({overallStats.belowThresholdCount})
            </button>
          </div>

          {/* Bulk Mark Actions */}
          <div className="flex items-center gap-2 lg:ml-auto shrink-0">
            <button
              type="button"
              disabled={visibleStudents.length === 0}
              onClick={() =>
                onMarkAllForDate(
                  visibleStudents.map((s) => s.id),
                  selectedDate,
                  'present'
                )
              }
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium bg-[#49664B] dark:bg-[#5E8260] text-[#FFFEF9] hover:bg-[#3B543D] dark:hover:bg-[#4F7051] disabled:opacity-45 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#789477]"
            >
              <CheckCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Mark All Present</span>
            </button>
            <button
              type="button"
              disabled={visibleStudents.length === 0}
              onClick={() =>
                onMarkAllForDate(
                  visibleStudents.map((s) => s.id),
                  selectedDate,
                  'absent'
                )
              }
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium bg-[#E3EADF] dark:bg-[#243028] text-[#29382D] dark:text-[#F1EFE6] hover:bg-[#D5E1CE] dark:hover:bg-[#2E3D33] disabled:opacity-45 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#789477]"
            >
              <span>Mark All Absent</span>
            </button>
          </div>
        </div>

        <div className="pt-2.5 border-t border-[#49664B]/10 dark:border-[#8FA98E]/12 flex flex-wrap items-center justify-between gap-2 text-xs text-[#5A6B5E] dark:text-[#A8B6AB]">
          <p className="font-mono tabular-nums">
            Date: <span className="text-[#29382D] dark:text-[#F1EFE6] font-semibold">{selectedDate}</span> ·{' '}
            {markedOnDateCount} of {visibleStudents.length} marked
          </p>
          <p>Students below 75% cumulative attendance are highlighted automatically.</p>
        </div>
      </div>

      {/* Attendance Table */}
      {visibleStudents.length === 0 ? (
        <div className="bg-[#FFFEF9] dark:bg-[#1B231E] border border-[#49664B]/15 dark:border-[#8FA98E]/16 rounded-xl px-6 py-12 text-center">
          <p className="font-display text-base font-semibold text-[#29382D] dark:text-[#F1EFE6]">
            No students match the selected filter
          </p>
          <p className="mt-1 text-sm text-[#5A6B5E] dark:text-[#A8B6AB]">
            {onlyLowAttendance
              ? 'Great news — no students in this view are below 75% attendance.'
              : 'Try switching back to All Departments.'}
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedDepartment('ALL');
              setOnlyLowAttendance(false);
            }}
            className="mt-4 px-4 py-2 rounded-lg text-xs font-medium bg-[#E3EADF] dark:bg-[#243028] text-[#29382D] dark:text-[#F1EFE6] hover:bg-[#D5E1CE] dark:hover:bg-[#2F3E34] transition-colors"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="bg-[#FFFEF9] dark:bg-[#1B231E] border border-[#49664B]/15 dark:border-[#8FA98E]/16 rounded-xl shadow-[0_1px_2px_rgba(41,56,45,0.04)] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#E3EADF]/60 dark:bg-[#243028] border-b border-[#49664B]/14 dark:border-[#8FA98E]/16 text-xs font-semibold text-[#49664B] dark:text-[#A8C4A7]">
                  <th className="py-3.5 px-6 whitespace-nowrap">Student</th>
                  <th className="py-3.5 px-4 whitespace-nowrap">USN & Branch</th>
                  <th className="py-3.5 px-4 whitespace-nowrap">Cumulative Attendance</th>
                  <th className="py-3.5 px-4 text-right whitespace-nowrap">
                    Mark for {selectedDate}
                  </th>
                  <th className="py-3.5 px-6 text-right whitespace-nowrap">History</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#49664B]/10 dark:divide-[#8FA98E]/12 text-sm">
                {visibleStudents.map((student) => {
                  const summary = getStudentAttendanceSummary(student.id);
                  const dateEntry = dateAttendanceMap.get(student.id);
                  const isLow = summary.isBelowThreshold;

                  return (
                    <tr
                      key={student.id}
                      className={`transition-colors duration-150 ${
                        isLow
                          ? 'bg-[#FCECEB]/45 dark:bg-[#3B201E]/30 hover:bg-[#FCECEB]/70 dark:hover:bg-[#3B201E]/45'
                          : 'hover:bg-[#E3EADF]/35 dark:hover:bg-[#243028]/70'
                      }`}
                    >
                      <td className="py-3.5 px-6">
                        <div className="flex items-center gap-3 min-w-[180px]">
                          <span
                            className={`flex h-9 w-9 items-center justify-center rounded-lg font-display text-xs font-semibold shrink-0 ${
                              isLow
                                ? 'bg-[#FCECEB] dark:bg-[#4A2522] text-[#B9382C] dark:text-[#E57368]'
                                : 'bg-[#E3EADF] dark:bg-[#26342B] text-[#49664B] dark:text-[#A8C4A7]'
                            }`}
                          >
                            {student.getInitials()}
                          </span>
                          <div className="min-w-0">
                            <p className="font-medium text-[#29382D] dark:text-[#F1EFE6] truncate">
                              {student.fullName}
                            </p>
                            {isLow ? (
                              <p className="mt-0.5 flex items-center gap-1 text-xs font-medium text-[#B9382C] dark:text-[#E57368]">
                                <AlertTriangle className="h-3 w-3 shrink-0" aria-hidden="true" />
                                <span>Below 75% Attendance</span>
                              </p>
                            ) : (
                              <p className="text-xs text-[#5A6B5E] dark:text-[#A8B6AB] truncate">
                                {student.email}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <p className="font-mono text-xs font-medium tabular-nums text-[#29382D] dark:text-[#F1EFE6]">
                          {student.usn}
                        </p>
                        <p className="text-xs text-[#5A6B5E] dark:text-[#A8B6AB] mt-0.5">
                          {student.department} · {student.getFormattedSemester()}
                        </p>
                      </td>

                      <td className="py-3.5 px-4 min-w-[180px]">
                        {summary.percentage !== null ? (
                          <div>
                            <div className="flex items-baseline justify-between gap-2 text-xs">
                              <span
                                className={`font-mono font-semibold tabular-nums ${
                                  isLow
                                    ? 'text-[#B9382C] dark:text-[#E57368]'
                                    : 'text-[#29382D] dark:text-[#F1EFE6]'
                                }`}
                              >
                                {summary.percentage}%
                              </span>
                              <span className="font-mono tabular-nums text-[#5A6B5E] dark:text-[#A8B6AB]">
                                {summary.presentCount}/{summary.totalSessions} present
                              </span>
                            </div>
                            <div className="mt-1.5 h-1.5 w-full rounded-full bg-[#E3EADF] dark:bg-[#26322A] overflow-hidden">
                              <div
                                className="h-full rounded-full transition-all duration-200"
                                style={{
                                  width: `${summary.percentage}%`,
                                  backgroundColor: isLow ? '#B9382C' : '#49664B',
                                }}
                              />
                            </div>
                          </div>
                        ) : (
                          <span className="text-xs text-[#5A6B5E] dark:text-[#A8B6AB]">
                            No records yet
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              onMarkAttendance(student.id, selectedDate, 'present')
                            }
                            aria-pressed={dateEntry?.status === 'present'}
                            className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#789477] ${
                              dateEntry?.status === 'present'
                                ? 'bg-[#49664B] dark:bg-[#5E8260] text-[#FFFEF9]'
                                : 'border border-[#49664B]/22 dark:border-[#8FA98E]/25 text-[#29382D] dark:text-[#F1EFE6] hover:bg-[#E3EADF] dark:hover:bg-[#243028]'
                            }`}
                          >
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Present</span>
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              onMarkAttendance(student.id, selectedDate, 'absent')
                            }
                            aria-pressed={dateEntry?.status === 'absent'}
                            className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B9382C]/50 ${
                              dateEntry?.status === 'absent'
                                ? 'bg-[#B9382C] text-[#FFFEF9]'
                                : 'border border-[#49664B]/22 dark:border-[#8FA98E]/25 text-[#5A6B5E] dark:text-[#A8B6AB] hover:bg-[#FCECEB] dark:hover:bg-[#3B201E] hover:text-[#B9382C] dark:hover:text-[#E57368]'
                            }`}
                          >
                            <X className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Absent</span>
                          </button>
                        </div>
                      </td>

                      <td className="py-3.5 px-6 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onViewProfile(student, 'attendance')}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#49664B] dark:text-[#A8C4A7] hover:bg-[#E3EADF] dark:hover:bg-[#243028] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#789477]"
                        >
                          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Log</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
