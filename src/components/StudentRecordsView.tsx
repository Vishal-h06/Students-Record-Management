import {
  AlertTriangle,
  ArrowUpDown,
  Database,
  Download,
  Eye,
  Filter,
  Pencil,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { ENGINEERING_DEPARTMENTS, Student } from '../models/Student';
import {
  SortOption,
  StudentAcademicSummary,
  StudentAttendanceSummary,
} from '../models/StudentManager';
import { EmptyState } from './EmptyState';
import { ProfileTab } from './StudentProfileModal';

interface StudentRecordsViewProps {
  allStudentsCount: number;
  filteredStudents: Student[];
  searchQuery: string;
  selectedDepartment: string;
  sortBy: SortOption;
  getAttendanceSummary: (studentId: string) => StudentAttendanceSummary;
  getAcademicSummary: (studentId: string) => StudentAcademicSummary;
  onSearchChange: (value: string) => void;
  onDepartmentChange: (department: string) => void;
  onSortChange: (sort: SortOption) => void;
  onClearFilters: () => void;
  onViewProfile: (student: Student, tab?: ProfileTab) => void;
  onEditStudent: (student: Student) => void;
  onDeleteRequest: (student: Student) => void;
  onExportCsv: () => void;
  onNavigateAdd: () => void;
  onOpenBackup: () => void;
  onLoadSampleStudents: () => void;
}

const SORT_OPTIONS: Array<{ value: SortOption; label: string }> = [
  { value: 'recent', label: 'Sort: Recently Added' },
  { value: 'name-asc', label: 'Name: A to Z' },
  { value: 'name-desc', label: 'Name: Z to A' },
  { value: 'usn-asc', label: 'USN: Ascending' },
  { value: 'usn-desc', label: 'USN: Descending' },
  { value: 'semester-asc', label: 'Semester: Low to High' },
  { value: 'semester-desc', label: 'Semester: High to Low' },
];

export function StudentRecordsView({
  allStudentsCount,
  filteredStudents,
  searchQuery,
  selectedDepartment,
  sortBy,
  getAttendanceSummary,
  getAcademicSummary,
  onSearchChange,
  onDepartmentChange,
  onSortChange,
  onClearFilters,
  onViewProfile,
  onEditStudent,
  onDeleteRequest,
  onExportCsv,
  onNavigateAdd,
  onOpenBackup,
  onLoadSampleStudents,
}: StudentRecordsViewProps) {
  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    selectedDepartment !== 'ALL' ||
    sortBy !== 'recent';

  if (allStudentsCount === 0) {
    return (
      <EmptyState
        variant="no-records"
        onAddStudent={onNavigateAdd}
        onImportBackup={onOpenBackup}
        onLoadSampleStudents={onLoadSampleStudents}
      />
    );
  }

  return (
    <div className="space-y-5">
      {/* Search, Department Filter, Sorting & Export Toolbar */}
      <div className="bg-[#FFFEF9] dark:bg-[#1B231E] border border-[#49664B]/15 dark:border-[#8FA98E]/16 rounded-xl p-4 shadow-[0_1px_2px_rgba(41,56,45,0.04)]">
        <div className="flex flex-col xl:flex-row xl:items-center gap-3">
          {/* Search Input */}
          <div className="relative flex-1 min-w-0">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#789477] dark:text-[#94B293]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search by student name, USN, or email..."
              aria-label="Search students by name, USN, or email"
              className="w-full rounded-lg border border-[#49664B]/22 dark:border-[#8FA98E]/25 bg-[#FFFEF9] dark:bg-[#131915] pl-10 pr-9 py-2.5 text-sm text-[#29382D] dark:text-[#F1EFE6] placeholder:text-[#5A6B5E]/65 dark:placeholder:text-[#A8B6AB]/50 transition-colors hover:border-[#49664B]/40 dark:hover:border-[#8FA98E]/40 focus:outline-none focus:border-[#49664B] dark:focus:border-[#8FA98E] focus:ring-2 focus:ring-[#789477]/35"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search query"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded text-[#5A6B5E] dark:text-[#A8B6AB] hover:text-[#29382D] dark:hover:text-[#F1EFE6] hover:bg-[#E3EADF]/60 dark:hover:bg-[#243028] transition-colors"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-3 shrink-0">
            {/* Department Filter */}
            <div className="relative sm:w-52 shrink-0">
              <Filter
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#789477] dark:text-[#94B293]"
                aria-hidden="true"
              />
              <select
                value={selectedDepartment}
                onChange={(e) => onDepartmentChange(e.target.value)}
                aria-label="Filter by department"
                className="w-full rounded-lg border border-[#49664B]/22 dark:border-[#8FA98E]/25 bg-[#FFFEF9] dark:bg-[#131915] pl-10 pr-8 py-2.5 text-sm text-[#29382D] dark:text-[#F1EFE6] transition-colors hover:border-[#49664B]/40 dark:hover:border-[#8FA98E]/40 focus:outline-none focus:border-[#49664B] dark:focus:border-[#8FA98E] focus:ring-2 focus:ring-[#789477]/35"
              >
                <option value="ALL">All Departments</option>
                {ENGINEERING_DEPARTMENTS.map((dept) => (
                  <option key={dept.code} value={dept.code}>
                    {dept.code} — {dept.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Sort Selector */}
            <div className="relative sm:w-52 shrink-0">
              <ArrowUpDown
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#789477] dark:text-[#94B293]"
                aria-hidden="true"
              />
              <select
                value={sortBy}
                onChange={(e) => onSortChange(e.target.value as SortOption)}
                aria-label="Sort student records"
                className="w-full rounded-lg border border-[#49664B]/22 dark:border-[#8FA98E]/25 bg-[#FFFEF9] dark:bg-[#131915] pl-10 pr-8 py-2.5 text-sm text-[#29382D] dark:text-[#F1EFE6] transition-colors hover:border-[#49664B]/40 dark:hover:border-[#8FA98E]/40 focus:outline-none focus:border-[#49664B] dark:focus:border-[#8FA98E] focus:ring-2 focus:ring-[#789477]/35"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Export CSV Action */}
            <button
              type="button"
              onClick={onExportCsv}
              disabled={filteredStudents.length === 0}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium bg-[#E3EADF] dark:bg-[#243028] text-[#29382D] dark:text-[#F1EFE6] hover:bg-[#D5E1CE] dark:hover:bg-[#2E3D33] disabled:opacity-50 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#789477]"
            >
              <Download
                className="h-4 w-4 text-[#49664B] dark:text-[#A8C4A7]"
                aria-hidden="true"
              />
              <span>Export CSV</span>
            </button>

            {/* Backup / Restore JSON Action */}
            <button
              type="button"
              onClick={onOpenBackup}
              className="inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-lg text-sm font-medium border border-[#49664B]/22 dark:border-[#8FA98E]/25 bg-[#FFFEF9] dark:bg-[#131915] text-[#29382D] dark:text-[#F1EFE6] hover:bg-[#E3EADF]/60 dark:hover:bg-[#243028] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#789477]"
            >
              <Database
                className="h-4 w-4 text-[#49664B] dark:text-[#A8C4A7]"
                aria-hidden="true"
              />
              <span>Backup JSON</span>
            </button>
          </div>
        </div>

        {/* Quiet Result Count Metadata */}
        <div className="mt-3 pt-3 border-t border-[#49664B]/10 dark:border-[#8FA98E]/12 flex flex-wrap items-center justify-between gap-2 text-xs text-[#5A6B5E] dark:text-[#A8B6AB]">
          <p className="tabular-nums">
            Showing{' '}
            <span className="font-mono font-semibold text-[#29382D] dark:text-[#F1EFE6]">
              {filteredStudents.length}
            </span>{' '}
            of{' '}
            <span className="font-mono font-semibold text-[#29382D] dark:text-[#F1EFE6]">
              {allStudentsCount}
            </span>{' '}
            student {allStudentsCount === 1 ? 'record' : 'records'}
            {selectedDepartment !== 'ALL' && (
              <>
                <span className="mx-1.5" aria-hidden="true">·</span>
                <span>Department: {selectedDepartment}</span>
              </>
            )}
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onLoadSampleStudents}
              className="font-medium text-[#49664B] dark:text-[#94B293] hover:text-[#29382D] dark:hover:text-[#F1EFE6] underline underline-offset-2 transition-colors whitespace-nowrap"
            >
              Add Sample Students
            </button>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={onClearFilters}
                className="font-medium text-[#49664B] dark:text-[#94B293] hover:text-[#29382D] dark:hover:text-[#F1EFE6] underline underline-offset-2 transition-colors whitespace-nowrap"
              >
                Reset search, filter &amp; sort
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Records Data Grid or No-Match Empty State */}
      {filteredStudents.length === 0 ? (
        <EmptyState
          variant="no-matches"
          searchQuery={searchQuery}
          selectedDepartment={selectedDepartment}
          onClearFilters={onClearFilters}
        />
      ) : (
        <div className="bg-[#FFFEF9] dark:bg-[#1B231E] border border-[#49664B]/15 dark:border-[#8FA98E]/16 rounded-xl shadow-[0_1px_2px_rgba(41,56,45,0.04)] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#E3EADF]/60 dark:bg-[#243028] border-b border-[#49664B]/14 dark:border-[#8FA98E]/16 text-xs font-semibold text-[#49664B] dark:text-[#A8C4A7]">
                  <th className="py-3.5 px-6 whitespace-nowrap">Student</th>
                  <th className="py-3.5 px-4 whitespace-nowrap">USN / Roll No.</th>
                  <th className="py-3.5 px-4 whitespace-nowrap">Branch & Sem</th>
                  <th className="py-3.5 px-4 text-right whitespace-nowrap">Attendance</th>
                  <th className="py-3.5 px-4 text-right whitespace-nowrap">Marks & Grade</th>
                  <th className="py-3.5 px-6 text-right whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#49664B]/10 dark:divide-[#8FA98E]/12 text-sm">
                {filteredStudents.map((student) => {
                  const att = getAttendanceSummary(student.id);
                  const acad = getAcademicSummary(student.id);
                  const isLowAtt = att.isBelowThreshold;

                  return (
                    <tr
                      key={student.id}
                      className={`transition-colors duration-150 ${
                        isLowAtt
                          ? 'bg-[#FCECEB]/35 dark:bg-[#3B201E]/25 hover:bg-[#FCECEB]/60 dark:hover:bg-[#3B201E]/40'
                          : 'hover:bg-[#E3EADF]/35 dark:hover:bg-[#243028]/70'
                      }`}
                    >
                      <td className="py-3.5 px-6">
                        <button
                          type="button"
                          onClick={() => onViewProfile(student, 'overview')}
                          className="flex items-center gap-3 min-w-[190px] text-left group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#789477] rounded-lg"
                        >
                          <span
                            className={`flex h-9 w-9 items-center justify-center rounded-lg font-display text-xs font-semibold shrink-0 ${
                              isLowAtt
                                ? 'bg-[#FCECEB] dark:bg-[#4A2522] text-[#B9382C] dark:text-[#E57368]'
                                : 'bg-[#E3EADF] dark:bg-[#26342B] text-[#49664B] dark:text-[#A8C4A7]'
                            }`}
                          >
                            {student.getInitials()}
                          </span>
                          <div className="min-w-0">
                            <p className="font-medium text-[#29382D] dark:text-[#F1EFE6] group-hover:text-[#49664B] dark:group-hover:text-[#A8C4A7] truncate transition-colors">
                              {student.fullName}
                            </p>
                            <p className="text-xs text-[#5A6B5E] dark:text-[#A8B6AB] truncate max-w-[220px]">
                              {student.email}
                            </p>
                          </div>
                        </button>
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <p className="font-mono text-[13px] font-medium tabular-nums text-[#29382D] dark:text-[#F1EFE6]">
                          {student.usn}
                        </p>
                        <p className="text-xs font-mono tabular-nums text-[#5A6B5E] dark:text-[#A8B6AB] mt-0.5">
                          {student.phone}
                        </p>
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <p className="font-medium text-[#29382D] dark:text-[#F1EFE6]">
                          {student.department}
                          <span className="mx-1.5 text-[#789477]" aria-hidden="true">·</span>
                          <span className="font-mono text-xs tabular-nums">
                            {student.getFormattedSemester()}
                          </span>
                          {student.admissionQuota && (
                            <>
                              <span className="mx-1.5 text-[#789477]" aria-hidden="true">·</span>
                              <span className="text-xs font-normal text-[#5A6B5E] dark:text-[#A8B6AB]">
                                {student.admissionQuota}
                              </span>
                            </>
                          )}
                        </p>
                        <p className="text-xs text-[#5A6B5E] dark:text-[#A8B6AB] truncate max-w-[200px]">
                          {student.academicBatch
                            ? `${student.getDepartmentFullName()} (${student.academicBatch})`
                            : student.getDepartmentFullName()}
                        </p>
                      </td>

                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onViewProfile(student, 'attendance')}
                          className="inline-flex flex-col items-end hover:underline underline-offset-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#789477] rounded"
                        >
                          {att.percentage !== null ? (
                            <>
                              <span
                                className={`font-mono text-xs font-semibold tabular-nums ${
                                  isLowAtt
                                    ? 'text-[#B9382C] dark:text-[#E57368]'
                                    : 'text-[#29382D] dark:text-[#F1EFE6]'
                                }`}
                              >
                                {att.percentage}%
                              </span>
                              {isLowAtt ? (
                                <span className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-medium text-[#B9382C] dark:text-[#E57368]">
                                  <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                                  Below 75%
                                </span>
                              ) : (
                                <span className="mt-0.5 font-mono text-[11px] tabular-nums text-[#5A6B5E] dark:text-[#A8B6AB]">
                                  {att.presentCount}/{att.totalSessions} present
                                </span>
                              )}
                            </>
                          ) : (
                            <span className="text-xs text-[#5A6B5E] dark:text-[#A8B6AB]">
                              Not marked
                            </span>
                          )}
                        </button>
                      </td>

                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onViewProfile(student, 'marks')}
                          className="inline-flex flex-col items-end hover:underline underline-offset-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#789477] rounded"
                        >
                          {acad.grade ? (
                            <>
                              <span
                                className={`font-mono text-xs font-semibold tabular-nums ${
                                  acad.grade === 'F'
                                    ? 'text-[#B9382C] dark:text-[#E57368]'
                                    : 'text-[#49664B] dark:text-[#94B293]'
                                }`}
                              >
                                Grade {acad.grade} · {acad.percentage}%
                              </span>
                              <span className="mt-0.5 font-mono text-[11px] tabular-nums text-[#5A6B5E] dark:text-[#A8B6AB]">
                                {acad.subjectCount}{' '}
                                {acad.subjectCount === 1 ? 'subject' : 'subjects'}
                              </span>
                            </>
                          ) : (
                            <span className="text-xs text-[#49664B] dark:text-[#94B293]">
                              + Add marks
                            </span>
                          )}
                        </button>
                      </td>

                      <td className="py-3.5 px-6 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onViewProfile(student, 'overview')}
                            aria-label={`View profile for ${student.fullName}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#49664B] dark:text-[#A8C4A7] hover:bg-[#E3EADF] dark:hover:bg-[#243028] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#789477]"
                          >
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Profile</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onEditStudent(student)}
                            aria-label={`Edit ${student.fullName}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#5A6B5E] dark:text-[#A8B6AB] hover:bg-[#E3EADF] dark:hover:bg-[#243028] hover:text-[#29382D] dark:hover:text-[#F1EFE6] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#789477]"
                          >
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteRequest(student)}
                            aria-label={`Delete ${student.fullName}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#B9382C] dark:text-[#E57368] hover:bg-[#FCECEB] dark:hover:bg-[#3B201E] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B9382C]/50"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Delete</span>
                          </button>
                        </div>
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
