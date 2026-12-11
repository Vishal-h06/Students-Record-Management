import { useState } from 'react';
import { DashboardStats } from '../models/StudentManager';

interface DashboardChartsProps {
  stats: DashboardStats;
  onSelectDepartment: (departmentCode: string) => void;
  onNavigateAttendance: () => void;
}

const DEPT_SHADES = [
  '#49664B',
  '#5A785B',
  '#6B896C',
  '#789477',
  '#8FA98E',
  '#A5BCA4',
];

const GRADE_BAR_COLORS: Record<string, string> = {
  'A+': '#3B563D',
  A: '#49664B',
  B: '#648265',
  C: '#789477',
  D: '#9CB39B',
  F: '#B9382C',
};

export function DashboardCharts({
  stats,
  onSelectDepartment,
  onNavigateAttendance,
}: DashboardChartsProps) {
  const [hoveredSem, setHoveredSem] = useState<number | null>(null);
  const [hoveredGrade, setHoveredGrade] = useState<string | null>(null);

  const maxDeptCount = Math.max(1, ...stats.departmentBreakdown.map((d) => d.count));
  const maxSemCount = Math.max(1, ...stats.semesterDistribution.map((s) => s.count));
  const maxGradeCount = Math.max(1, ...stats.gradeDistribution.map((g) => g.count));

  // Donut math for Overall Attendance
  const attendancePct = stats.overallAttendance.overallPercentage ?? 0;
  const donutRadius = 54;
  const donutCircumference = 2 * Math.PI * donutRadius;
  const presentDash =
    stats.overallAttendance.totalEntries > 0
      ? (attendancePct / 100) * donutCircumference
      : 0;

  return (
    <section
      aria-label="Academic Analytics Charts"
      className="grid grid-cols-1 lg:grid-cols-2 gap-6"
    >
      {/* 1. Department-wise Student Statistics */}
      <div className="bg-[#FFFEF9] dark:bg-[#1B231E] border border-[#49664B]/15 dark:border-[#8FA98E]/16 rounded-xl p-6 shadow-[0_1px_2px_rgba(41,56,45,0.04)] flex flex-col justify-between">
        <div>
          <div className="flex items-start justify-between gap-2 pb-4 border-b border-[#49664B]/12 dark:border-[#8FA98E]/14">
            <div>
              <h2 className="font-display text-base font-semibold text-[#29382D] dark:text-[#F1EFE6]">
                Department-wise Students
              </h2>
              <p className="text-xs text-[#5A6B5E] dark:text-[#A8B6AB] mt-0.5">
                Click any branch to view its student records
              </p>
            </div>
            <span className="font-mono text-xs tabular-nums text-[#49664B] dark:text-[#94B293] whitespace-nowrap">
              {stats.activeDepartments} / {stats.totalAvailableDepartments} active
            </span>
          </div>

          <div className="mt-4 space-y-3">
            {stats.departmentBreakdown.map((dept, index) => {
              const barWidth =
                dept.count === 0
                  ? 0
                  : Math.max(6, Math.round((dept.count / maxDeptCount) * 100));
              const sharePct =
                stats.totalStudents > 0
                  ? Math.round((dept.count / stats.totalStudents) * 100)
                  : 0;
              return (
                <button
                  key={dept.code}
                  type="button"
                  onClick={() => onSelectDepartment(dept.code)}
                  className="w-full text-left group rounded-lg px-2 py-1.5 -mx-2 hover:bg-[#E3EADF]/50 dark:hover:bg-[#243028] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#789477]"
                >
                  <div className="flex items-center justify-between gap-2 text-xs sm:text-sm">
                    <span className="font-medium text-[#29382D] dark:text-[#F1EFE6] group-hover:text-[#49664B] dark:group-hover:text-[#A8C4A7] transition-colors truncate">
                      {dept.code}
                      <span className="ml-1.5 text-xs font-normal text-[#5A6B5E] dark:text-[#A8B6AB]">
                        · {dept.name}
                      </span>
                    </span>
                    <span className="font-mono text-xs tabular-nums text-[#29382D] dark:text-[#F1EFE6] shrink-0">
                      {dept.count}
                      <span className="text-[#5A6B5E] dark:text-[#A8B6AB] ml-1">
                        ({sharePct}%)
                      </span>
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full rounded-full bg-[#E3EADF] dark:bg-[#26322A] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${barWidth}%`,
                        backgroundColor: DEPT_SHADES[index % DEPT_SHADES.length],
                      }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 2. Semester-wise Student Distribution */}
      <div className="bg-[#FFFEF9] dark:bg-[#1B231E] border border-[#49664B]/15 dark:border-[#8FA98E]/16 rounded-xl p-6 shadow-[0_1px_2px_rgba(41,56,45,0.04)] flex flex-col justify-between">
        <div className="flex items-start justify-between gap-2 pb-4 border-b border-[#49664B]/12 dark:border-[#8FA98E]/14">
          <div>
            <h2 className="font-display text-base font-semibold text-[#29382D] dark:text-[#F1EFE6]">
              Semester-wise Distribution
            </h2>
            <p className="text-xs text-[#5A6B5E] dark:text-[#A8B6AB] mt-0.5">
              Enrolled students across semesters 1 through 8
            </p>
          </div>
          <span className="font-mono text-xs tabular-nums text-[#49664B] dark:text-[#94B293] whitespace-nowrap">
            {hoveredSem !== null
              ? `Sem ${hoveredSem}: ${
                  stats.semesterDistribution.find((s) => s.semester === hoveredSem)
                    ?.count ?? 0
                }`
              : `${stats.totalStudents} total`}
          </span>
        </div>

        <div className="mt-5 flex-1 flex flex-col justify-end">
          <div className="relative h-48 flex items-end justify-between gap-2 sm:gap-3 pt-6 pb-2 border-b border-[#49664B]/15 dark:border-[#8FA98E]/18">
            {/* Subtle Horizontal Reference Lines */}
            <div
              className="pointer-events-none absolute inset-x-0 top-6 bottom-2 flex flex-col justify-between"
              aria-hidden="true"
            >
              <div className="border-t border-dashed border-[#49664B]/12 dark:border-[#8FA98E]/12" />
              <div className="border-t border-dashed border-[#49664B]/12 dark:border-[#8FA98E]/12" />
              <div />
            </div>

            {stats.semesterDistribution.map((item) => {
              const heightPct =
                item.count === 0
                  ? 3
                  : Math.max(12, Math.round((item.count / maxSemCount) * 100));
              const isHovered = hoveredSem === item.semester;

              return (
                <div
                  key={item.semester}
                  onMouseEnter={() => setHoveredSem(item.semester)}
                  onMouseLeave={() => setHoveredSem(null)}
                  className="relative z-10 flex-1 h-full flex flex-col items-center justify-end group"
                >
                  <span
                    className={`mb-1.5 font-mono text-[11px] tabular-nums transition-colors ${
                      item.count > 0 || isHovered
                        ? 'text-[#29382D] dark:text-[#F1EFE6] font-semibold'
                        : 'text-[#5A6B5E]/55 dark:text-[#A8B6AB]/45'
                    }`}
                  >
                    {item.count}
                  </span>
                  <div
                    className="w-full max-w-[34px] rounded-t-md transition-all duration-200"
                    style={{
                      height: `${heightPct}%`,
                      backgroundColor:
                        item.count === 0
                          ? 'rgba(120, 148, 119, 0.2)'
                          : isHovered
                          ? '#49664B'
                          : '#789477',
                    }}
                    title={`Semester ${item.semester}: ${item.count} student${
                      item.count === 1 ? '' : 's'
                    }`}
                  />
                </div>
              );
            })}
          </div>

          <div className="mt-2 flex items-center justify-between gap-2 sm:gap-3">
            {stats.semesterDistribution.map((item) => (
              <span
                key={item.semester}
                className="flex-1 text-center font-mono text-[11px] tabular-nums text-[#5A6B5E] dark:text-[#A8B6AB]"
              >
                S{item.semester}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* 3. Overall Attendance Statistics */}
      <div className="bg-[#FFFEF9] dark:bg-[#1B231E] border border-[#49664B]/15 dark:border-[#8FA98E]/16 rounded-xl p-6 shadow-[0_1px_2px_rgba(41,56,45,0.04)] flex flex-col justify-between">
        <div className="flex items-start justify-between gap-2 pb-4 border-b border-[#49664B]/12 dark:border-[#8FA98E]/14">
          <div>
            <h2 className="font-display text-base font-semibold text-[#29382D] dark:text-[#F1EFE6]">
              Overall Attendance Statistics
            </h2>
            <p className="text-xs text-[#5A6B5E] dark:text-[#A8B6AB] mt-0.5">
              Present vs absent ratio across all recorded sessions
            </p>
          </div>
          <button
            type="button"
            onClick={onNavigateAttendance}
            className="text-xs font-medium text-[#49664B] dark:text-[#94B293] hover:underline underline-offset-2 whitespace-nowrap shrink-0"
          >
            Mark Attendance
          </button>
        </div>

        {stats.overallAttendance.totalEntries === 0 ? (
          <div className="py-10 text-center">
            <p className="text-sm font-medium text-[#29382D] dark:text-[#F1EFE6]">
              No attendance sessions recorded yet
            </p>
            <p className="mt-1 text-xs text-[#5A6B5E] dark:text-[#A8B6AB]">
              Open Attendance Management to log daily present and absent entries.
            </p>
          </div>
        ) : (
          <div className="mt-5 flex flex-col sm:flex-row items-center gap-6">
            {/* SVG Ring Chart */}
            <div className="relative h-36 w-36 shrink-0 flex items-center justify-center">
              <svg
                viewBox="0 0 140 140"
                className="h-36 w-36 -rotate-90"
                role="img"
                aria-label={`Overall attendance is ${attendancePct}%`}
              >
                <circle
                  cx="70"
                  cy="70"
                  r={donutRadius}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="14"
                  className="text-[#E3EADF] dark:text-[#26322A]"
                />
                <circle
                  cx="70"
                  cy="70"
                  r={donutRadius}
                  fill="none"
                  stroke={attendancePct < 75 ? '#B9382C' : '#49664B'}
                  strokeWidth="14"
                  strokeLinecap="round"
                  strokeDasharray={`${presentDash} ${donutCircumference}`}
                  className="transition-all duration-300"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="font-mono text-2xl font-bold tabular-nums text-[#29382D] dark:text-[#F1EFE6]">
                  {attendancePct}%
                </span>
                <span className="text-[11px] text-[#5A6B5E] dark:text-[#A8B6AB]">
                  Present
                </span>
              </div>
            </div>

            {/* Structured Metrics */}
            <div className="flex-1 w-full space-y-3 text-sm">
              <div className="flex items-center justify-between py-1.5 border-b border-[#49664B]/10 dark:border-[#8FA98E]/12">
                <span className="text-[#5A6B5E] dark:text-[#A8B6AB]">
                  Present / Total Entries
                </span>
                <span className="font-mono text-xs font-semibold tabular-nums text-[#29382D] dark:text-[#F1EFE6]">
                  {stats.overallAttendance.totalPresent} / {stats.overallAttendance.totalEntries}
                </span>
              </div>
              <div className="flex items-center justify-between py-1.5 border-b border-[#49664B]/10 dark:border-[#8FA98E]/12">
                <span className="text-[#5A6B5E] dark:text-[#A8B6AB]">Absent Entries</span>
                <span className="font-mono text-xs font-semibold tabular-nums text-[#29382D] dark:text-[#F1EFE6]">
                  {stats.overallAttendance.totalAbsent}
                </span>
              </div>
              <div className="flex items-center justify-between py-1.5 border-b border-[#49664B]/10 dark:border-[#8FA98E]/12">
                <span className="text-[#5A6B5E] dark:text-[#A8B6AB]">
                  Meeting 75% Target
                </span>
                <span className="font-mono text-xs font-semibold tabular-nums text-[#49664B] dark:text-[#94B293]">
                  {stats.overallAttendance.aboveThresholdCount} students
                </span>
              </div>
              <div className="flex items-center justify-between py-1.5">
                <span className="text-[#5A6B5E] dark:text-[#A8B6AB]">Below 75% Alert</span>
                <span
                  className={`font-mono text-xs font-semibold tabular-nums ${
                    stats.overallAttendance.belowThresholdCount > 0
                      ? 'text-[#B9382C] dark:text-[#E57368]'
                      : 'text-[#49664B] dark:text-[#94B293]'
                  }`}
                >
                  {stats.overallAttendance.belowThresholdCount}{' '}
                  {stats.overallAttendance.belowThresholdCount === 1
                    ? 'student'
                    : 'students'}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 4. Grade Distribution */}
      <div className="bg-[#FFFEF9] dark:bg-[#1B231E] border border-[#49664B]/15 dark:border-[#8FA98E]/16 rounded-xl p-6 shadow-[0_1px_2px_rgba(41,56,45,0.04)] flex flex-col justify-between">
        <div className="flex items-start justify-between gap-2 pb-4 border-b border-[#49664B]/12 dark:border-[#8FA98E]/14">
          <div>
            <h2 className="font-display text-base font-semibold text-[#29382D] dark:text-[#F1EFE6]">
              Grade Distribution
            </h2>
            <p className="text-xs text-[#5A6B5E] dark:text-[#A8B6AB] mt-0.5">
              Automatic grade breakdown across evaluated students
            </p>
          </div>
          <span className="font-mono text-xs tabular-nums text-[#49664B] dark:text-[#94B293] whitespace-nowrap">
            {hoveredGrade !== null
              ? `Grade ${hoveredGrade}: ${
                  stats.gradeDistribution.find((g) => g.grade === hoveredGrade)
                    ?.count ?? 0
                }`
              : `${stats.gradedStudentsCount} graded`}
          </span>
        </div>

        {stats.gradedStudentsCount === 0 ? (
          <div className="py-10 text-center">
            <p className="text-sm font-medium text-[#29382D] dark:text-[#F1EFE6]">
              No subject marks recorded yet
            </p>
            <p className="mt-1 text-xs text-[#5A6B5E] dark:text-[#A8B6AB]">
              Open any student&apos;s profile to add subject marks and calculate grades automatically.
            </p>
          </div>
        ) : (
          <div className="mt-5 flex-1 flex flex-col justify-end">
            <div className="relative h-44 flex items-end justify-between gap-3 pt-6 pb-2 border-b border-[#49664B]/15 dark:border-[#8FA98E]/18">
              <div
                className="pointer-events-none absolute inset-x-0 top-6 bottom-2 flex flex-col justify-between"
                aria-hidden="true"
              >
                <div className="border-t border-dashed border-[#49664B]/12 dark:border-[#8FA98E]/12" />
                <div className="border-t border-dashed border-[#49664B]/12 dark:border-[#8FA98E]/12" />
                <div />
              </div>

              {stats.gradeDistribution.map((item) => {
                const heightPct =
                  item.count === 0
                    ? 3
                    : Math.max(14, Math.round((item.count / maxGradeCount) * 100));
                const isHovered = hoveredGrade === item.grade;

                return (
                  <div
                    key={item.grade}
                    onMouseEnter={() => setHoveredGrade(item.grade)}
                    onMouseLeave={() => setHoveredGrade(null)}
                    className="relative z-10 flex-1 h-full flex flex-col items-center justify-end"
                  >
                    <span
                      className={`mb-1.5 font-mono text-[11px] tabular-nums ${
                        item.count > 0 || isHovered
                          ? 'text-[#29382D] dark:text-[#F1EFE6] font-semibold'
                          : 'text-[#5A6B5E]/55 dark:text-[#A8B6AB]/45'
                      }`}
                    >
                      {item.count}
                    </span>
                    <div
                      className="w-full max-w-[40px] rounded-t-md transition-all duration-200"
                      style={{
                        height: `${heightPct}%`,
                        backgroundColor:
                          item.count === 0
                            ? 'rgba(120, 148, 119, 0.2)'
                            : GRADE_BAR_COLORS[item.grade] ?? '#789477',
                        opacity: hoveredGrade && !isHovered ? 0.65 : 1,
                      }}
                      title={`Grade ${item.grade}: ${item.count} student${
                        item.count === 1 ? '' : 's'
                      }`}
                    />
                  </div>
                );
              })}
            </div>

            <div className="mt-2 flex items-center justify-between gap-3">
              {stats.gradeDistribution.map((item) => (
                <span
                  key={item.grade}
                  className="flex-1 text-center font-mono text-xs font-medium text-[#29382D] dark:text-[#F1EFE6]"
                >
                  {item.grade}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
