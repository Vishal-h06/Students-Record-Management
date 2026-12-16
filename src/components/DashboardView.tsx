import {
  AlertTriangle,
  ArrowRight,
  Building2,
  CalendarCheck,
  Clock,
  Eye,
  Pencil,
  Users,
} from 'lucide-react';
import { Student } from '../models/Student';
import {
  DashboardStats,
  StudentAcademicSummary,
  StudentAttendanceSummary,
} from '../models/StudentManager';
import { DashboardCharts } from './DashboardCharts';
import { EmptyState } from './EmptyState';

interface DashboardViewProps {
  stats: DashboardStats;
  getAttendanceSummary: (studentId: string) => StudentAttendanceSummary;
  getAcademicSummary: (studentId: string) => StudentAcademicSummary;
  onNavigateAdd: () => void;
  onNavigateRecords: (departmentFilter?: string) => void;
  onNavigateAttendance: () => void;
  onViewProfile: (student: Student, initialTab?: 'overview' | 'attendance' | 'marks') => void;
  onEditStudent: (student: Student) => void;
  onImportBackup: () => void;
  onLoadSampleStudents: () => void;
}

export function DashboardView({
  stats,
  getAttendanceSummary,
  getAcademicSummary,
  onNavigateAdd,
  onNavigateRecords,
  onNavigateAttendance,
  onViewProfile,
  onEditStudent,
  onImportBackup,
  onLoadSampleStudents,
}: DashboardViewProps) {
  return (
    <div className="space-y-8">
      {/* KPI Overview Row */}
      <section
        aria-label="Student Statistics"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5"
      >
        <div className="bg-[#FFFEF9] dark:bg-[#1B231E] border border-[#49664B]/15 dark:border-[#8FA98E]/16 rounded-xl p-6 shadow-[0_1px_2px_rgba(41,56,45,0.04)]">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-[#5A6B5E] dark:text-[#A8B6AB]">
              Total Students
            </span>
            <Users
              className="h-[18px] w-[18px] text-[#789477] dark:text-[#94B293]"
              aria-hidden="true"
            />
          </div>
          <p className="mt-3 font-mono text-3xl font-semibold tabular-nums text-[#29382D] dark:text-[#F1EFE6]">
            {stats.totalStudents}
          </p>
          <p className="mt-1.5 text-xs text-[#5A6B5E] dark:text-[#A8B6AB]">
            {stats.totalStudents === 1
              ? 'Active student object in registry'
              : 'Active student objects in registry'}
          </p>
        </div>

        <div className="bg-[#FFFEF9] dark:bg-[#1B231E] border border-[#49664B]/15 dark:border-[#8FA98E]/16 rounded-xl p-6 shadow-[0_1px_2px_rgba(41,56,45,0.04)]">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-[#5A6B5E] dark:text-[#A8B6AB]">
              Total Departments
            </span>
            <Building2
              className="h-[18px] w-[18px] text-[#789477] dark:text-[#94B293]"
              aria-hidden="true"
            />
          </div>
          <div className="mt-3 flex items-baseline gap-1.5">
            <span className="font-mono text-3xl font-semibold tabular-nums text-[#29382D] dark:text-[#F1EFE6]">
              {stats.activeDepartments}
            </span>
            <span className="font-mono text-sm tabular-nums text-[#5A6B5E] dark:text-[#A8B6AB]">
              / {stats.totalAvailableDepartments}
            </span>
          </div>
          <p className="mt-1.5 text-xs text-[#5A6B5E] dark:text-[#A8B6AB]">
            Engineering branches represented
          </p>
        </div>

        <div className="bg-[#FFFEF9] dark:bg-[#1B231E] border border-[#49664B]/15 dark:border-[#8FA98E]/16 rounded-xl p-6 shadow-[0_1px_2px_rgba(41,56,45,0.04)]">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-[#5A6B5E] dark:text-[#A8B6AB]">
              Overall Attendance
            </span>
            <CalendarCheck
              className="h-[18px] w-[18px] text-[#789477] dark:text-[#94B293]"
              aria-hidden="true"
            />
          </div>
          <p className="mt-3 font-mono text-3xl font-semibold tabular-nums text-[#29382D] dark:text-[#F1EFE6]">
            {stats.overallAttendance.overallPercentage !== null
              ? `${stats.overallAttendance.overallPercentage}%`
              : '—'}
          </p>
          <p className="mt-1.5 text-xs text-[#5A6B5E] dark:text-[#A8B6AB]">
            {stats.overallAttendance.belowThresholdCount > 0 ? (
              <span className="text-[#B9382C] dark:text-[#E57368] font-medium">
                {stats.overallAttendance.belowThresholdCount} student
                {stats.overallAttendance.belowThresholdCount === 1 ? '' : 's'} below 75%
              </span>
            ) : stats.overallAttendance.totalEntries > 0 ? (
              'All tracked students at or above 75%'
            ) : (
              'No sessions recorded yet'
            )}
          </p>
        </div>

        <div className="bg-[#FFFEF9] dark:bg-[#1B231E] border border-[#49664B]/15 dark:border-[#8FA98E]/16 rounded-xl p-6 shadow-[0_1px_2px_rgba(41,56,45,0.04)]">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-[#5A6B5E] dark:text-[#A8B6AB]">
              Recently Added
            </span>
            <Clock
              className="h-[18px] w-[18px] text-[#789477] dark:text-[#94B293]"
              aria-hidden="true"
            />
          </div>
          <p className="mt-3 font-mono text-3xl font-semibold tabular-nums text-[#29382D] dark:text-[#F1EFE6]">
            {stats.recentStudents.length}
          </p>
          <p className="mt-1.5 text-xs text-[#5A6B5E] dark:text-[#A8B6AB] truncate">
            {stats.recentStudents[0]
              ? `Latest: ${stats.recentStudents[0].fullName}`
              : 'No recent enrollments recorded'}
          </p>
        </div>
      </section>

      {/* Main Content Area: Empty State or Charts + Alerts + Recently Added */}
      {stats.totalStudents === 0 ? (
        <EmptyState
          variant="no-records"
          onAddStudent={onNavigateAdd}
          onImportBackup={onImportBackup}
          onLoadSampleStudents={onLoadSampleStudents}
        />
      ) : (
        <>
          {/* 4 Analytics Charts */}
          <DashboardCharts
            stats={stats}
            onSelectDepartment={(code) => onNavigateRecords(code)}
            onNavigateAttendance={onNavigateAttendance}
          />

          {/* Low Attendance Watchlist (< 75%) */}
          {stats.lowAttendanceStudents.length > 0 && (
            <section
              aria-label="Attendance Below 75 Percent"
              className="bg-[#FFFEF9] dark:bg-[#1B231E] border border-[#B9382C]/30 dark:border-[#E57368]/30 rounded-xl shadow-[0_1px_2px_rgba(41,56,45,0.04)] overflow-hidden"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 bg-[#FCECEB]/55 dark:bg-[#3B201E]/45 border-b border-[#B9382C]/15 dark:border-[#E57368]/20">
                <div className="flex items-center gap-2.5">
                  <AlertTriangle
                    className="h-4 w-4 text-[#B9382C] dark:text-[#E57368] shrink-0"
                    aria-hidden="true"
                  />
                  <div>
                    <h2 className="font-display text-sm font-semibold text-[#29382D] dark:text-[#F1EFE6]">
                      Attendance Below 75% ({stats.lowAttendanceStudents.length})
                    </h2>
                    <p className="text-xs text-[#5A6B5E] dark:text-[#A8B6AB]">
                      Students currently below the minimum 75% attendance requirement
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onNavigateAttendance}
                  className="text-xs font-medium text-[#B9382C] dark:text-[#E57368] hover:underline underline-offset-2 whitespace-nowrap shrink-0"
                >
                  Open Attendance Sheet
                </button>
              </div>

              <div className="divide-y divide-[#49664B]/10 dark:divide-[#8FA98E]/12">
                {stats.lowAttendanceStudents.map(({ student, attendance }) => (
                  <div
                    key={student.id}
                    className="px-6 py-3.5 flex flex-wrap items-center justify-between gap-3 hover:bg-[#E3EADF]/30 dark:hover:bg-[#243028]/60 transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#29382D] dark:text-[#F1EFE6]">
                        {student.fullName}
                        <span className="ml-2 font-mono text-xs text-[#5A6B5E] dark:text-[#A8B6AB]">
                          {student.usn}
                        </span>
                      </p>
                      <p className="text-xs text-[#5A6B5E] dark:text-[#A8B6AB] mt-0.5">
                        {student.department} · {student.getFormattedSemester()} ·{' '}
                        <span className="font-mono tabular-nums">
                          {attendance.presentCount}/{attendance.totalSessions} sessions present
                        </span>
                      </p>
                    </div>
                    <div className="flex items-center gap-4 shrink-0">
                      <span className="font-mono text-sm font-semibold tabular-nums text-[#B9382C] dark:text-[#E57368]">
                        {attendance.percentage}% · Below 75%
                      </span>
                      <button
                        type="button"
                        onClick={() => onViewProfile(student, 'attendance')}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[#49664B] dark:text-[#A8C4A7] hover:bg-[#E3EADF] dark:hover:bg-[#243028] transition-colors whitespace-nowrap"
                      >
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>View Profile</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Recently Added Students Table */}
          <section
            aria-label="Recently Added Students"
            className="bg-[#FFFEF9] dark:bg-[#1B231E] border border-[#49664B]/15 dark:border-[#8FA98E]/16 rounded-xl shadow-[0_1px_2px_rgba(41,56,45,0.04)] overflow-hidden"
          >
            <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-[#49664B]/12 dark:border-[#8FA98E]/14">
              <div>
                <h2 className="font-display text-base font-semibold text-[#29382D] dark:text-[#F1EFE6]">
                  Recently Added Students
                </h2>
                <p className="text-xs text-[#5A6B5E] dark:text-[#A8B6AB] mt-0.5">
                  Latest {stats.recentStudents.length} registered student{' '}
                  {stats.recentStudents.length === 1 ? 'record' : 'records'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigateRecords('ALL')}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#49664B] dark:text-[#94B293] hover:text-[#29382D] dark:hover:text-[#F1EFE6] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#789477] rounded-md px-2 py-1"
              >
                <span>View All</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#E3EADF]/55 dark:bg-[#243028] border-b border-[#49664B]/12 dark:border-[#8FA98E]/14 text-xs font-semibold text-[#49664B] dark:text-[#A8C4A7]">
                    <th className="py-3 px-6 whitespace-nowrap">Student</th>
                    <th className="py-3 px-4 whitespace-nowrap">USN</th>
                    <th className="py-3 px-4 whitespace-nowrap">Department</th>
                    <th className="py-3 px-4 text-right whitespace-nowrap">Attendance</th>
                    <th className="py-3 px-4 text-right whitespace-nowrap">Grade</th>
                    <th className="py-3 px-6 text-right whitespace-nowrap">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#49664B]/10 dark:divide-[#8FA98E]/12 text-sm">
                  {stats.recentStudents.map((student) => {
                    const att = getAttendanceSummary(student.id);
                    const acad = getAcademicSummary(student.id);
                    return (
                      <tr
                        key={student.id}
                        className="hover:bg-[#E3EADF]/35 dark:hover:bg-[#243028]/70 transition-colors duration-150"
                      >
                        <td className="py-3.5 px-6">
                          <button
                            type="button"
                            onClick={() => onViewProfile(student, 'overview')}
                            className="flex items-center gap-3 min-w-[180px] text-left group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#789477] rounded-lg"
                          >
                            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#E3EADF] dark:bg-[#26342B] text-[#49664B] dark:text-[#A8C4A7] font-display text-xs font-semibold shrink-0">
                              {student.getInitials()}
                            </span>
                            <div className="min-w-0">
                              <p className="font-medium text-[#29382D] dark:text-[#F1EFE6] group-hover:text-[#49664B] dark:group-hover:text-[#A8C4A7] truncate transition-colors">
                                {student.fullName}
                              </p>
                              <p className="text-xs text-[#5A6B5E] dark:text-[#A8B6AB] truncate">
                                {student.getFormattedSemester()} · {student.email}
                              </p>
                            </div>
                          </button>
                        </td>
                        <td className="py-3.5 px-4 font-mono text-xs font-medium tabular-nums text-[#29382D] dark:text-[#F1EFE6] whitespace-nowrap">
                          {student.usn}
                        </td>
                        <td className="py-3.5 px-4 text-sm text-[#29382D] dark:text-[#F1EFE6] whitespace-nowrap">
                          {student.department}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-xs tabular-nums text-right whitespace-nowrap">
                          {att.percentage !== null ? (
                            <span
                              className={
                                att.isBelowThreshold
                                  ? 'text-[#B9382C] dark:text-[#E57368] font-semibold'
                                  : 'text-[#29382D] dark:text-[#F1EFE6]'
                              }
                            >
                              {att.percentage}%
                              {att.isBelowThreshold && ' (Low)'}
                            </span>
                          ) : (
                            <span className="text-[#5A6B5E] dark:text-[#A8B6AB]">—</span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-xs tabular-nums text-right whitespace-nowrap">
                          {acad.grade ? (
                            <span
                              className={`font-semibold ${
                                acad.grade === 'F'
                                  ? 'text-[#B9382C] dark:text-[#E57368]'
                                  : 'text-[#49664B] dark:text-[#94B293]'
                              }`}
                            >
                              {acad.grade} · {acad.percentage}%
                            </span>
                          ) : (
                            <span className="text-[#5A6B5E] dark:text-[#A8B6AB]">—</span>
                          )}
                        </td>
                        <td className="py-3.5 px-6 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => onViewProfile(student, 'overview')}
                              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium text-[#49664B] dark:text-[#A8C4A7] hover:bg-[#E3EADF] dark:hover:bg-[#243028] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#789477]"
                              aria-label={`View profile for ${student.fullName}`}
                            >
                              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Profile</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => onEditStudent(student)}
                              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium text-[#5A6B5E] dark:text-[#A8B6AB] hover:bg-[#E3EADF] dark:hover:bg-[#243028] hover:text-[#29382D] dark:hover:text-[#F1EFE6] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#789477]"
                              aria-label={`Edit ${student.fullName}`}
                            >
                              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Edit</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}

      {/* Quiet Institutional Reference */}
      <footer className="pt-2 border-t border-[#49664B]/10 dark:border-[#8FA98E]/12 flex flex-wrap items-center justify-between gap-2 text-xs text-[#5A6B5E] dark:text-[#A8B6AB]">
        <span>
          AMC Engineering College · 18th KM Bannerghatta Rd, Kalkere, Bengaluru 560083
        </span>
        <span>
          VTU Belagavi Affiliated · NAAC A+ Accredited · Est. 1999
        </span>
      </footer>
    </div>
  );
}
