import {
  AlertCircle,
  AlertTriangle,
  Award,
  BookOpen,
  CalendarCheck,
  Check,
  Loader2,
  Pencil,
  Plus,
  Save,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import { AttendanceRecord, AttendanceStatus } from '../models/AttendanceRecord';
import { GradeCalculator } from '../models/GradeCalculator';
import { Student } from '../models/Student';
import {
  MarkValidationErrors,
  OperationResult,
  StudentAcademicSummary,
  StudentAttendanceSummary,
} from '../models/StudentManager';
import { SubjectMark, SubjectMarkInput } from '../models/SubjectMark';

export type ProfileTab = 'overview' | 'marks' | 'attendance';

interface StudentProfileModalProps {
  student: Student | null;
  initialTab: ProfileTab;
  attendanceRecords: AttendanceRecord[];
  attendanceSummary: StudentAttendanceSummary;
  marks: SubjectMark[];
  academicSummary: StudentAcademicSummary;
  onClose: () => void;
  onEditStudent: (student: Student) => void;
  onMarkAttendance: (
    studentId: string,
    date: string,
    status: AttendanceStatus
  ) => Promise<void> | void;
  onDeleteAttendance: (recordId: string) => Promise<void> | void;
  onAddMark: (
    studentId: string,
    input: SubjectMarkInput
  ) => Promise<OperationResult<SubjectMark, MarkValidationErrors>>;
  onUpdateMark: (
    markId: string,
    input: SubjectMarkInput
  ) => Promise<OperationResult<SubjectMark, MarkValidationErrors>>;
  onDeleteMark: (markId: string) => Promise<void> | void;
}

function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function StudentProfileModal({
  student,
  initialTab,
  attendanceRecords,
  attendanceSummary,
  marks,
  academicSummary,
  onClose,
  onEditStudent,
  onMarkAttendance,
  onDeleteAttendance,
  onAddMark,
  onUpdateMark,
  onDeleteMark,
}: StudentProfileModalProps) {
  const [activeTab, setActiveTab] = useState<ProfileTab>(initialTab);
  const [attendanceDate, setAttendanceDate] = useState<string>(() => getTodayIso());

  // Marks form state (used for both Add and Edit Subject Mark)
  const [editingMarkId, setEditingMarkId] = useState<string | null>(null);
  const [subjectName, setSubjectName] = useState('');
  const [maxMarks, setMaxMarks] = useState('100');
  const [obtainedMarks, setObtainedMarks] = useState('');
  const [markErrors, setMarkErrors] = useState<MarkValidationErrors>({});
  const [isSavingMark, setIsSavingMark] = useState(false);

  useEffect(() => {
    setActiveTab(initialTab);
    setEditingMarkId(null);
    setSubjectName('');
    setMaxMarks('100');
    setObtainedMarks('');
    setMarkErrors({});
  }, [student?.id, initialTab]);

  useEffect(() => {
    if (!student) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [student, onClose]);

  if (!student) return null;

  const resetMarkForm = () => {
    setEditingMarkId(null);
    setSubjectName('');
    setMaxMarks('100');
    setObtainedMarks('');
    setMarkErrors({});
  };

  const handleStartEditMark = (mark: SubjectMark) => {
    setEditingMarkId(mark.id);
    setSubjectName(mark.subjectName);
    setMaxMarks(String(mark.maxMarks));
    setObtainedMarks(String(mark.obtainedMarks));
    setMarkErrors({});
  };

  const handleMarkSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSavingMark) return;
    const parsedMax = maxMarks.trim() === '' ? Number.NaN : Number(maxMarks);
    const parsedObtained =
      obtainedMarks.trim() === '' ? Number.NaN : Number(obtainedMarks);

    const payload: SubjectMarkInput = {
      subjectName,
      maxMarks: parsedMax,
      obtainedMarks: parsedObtained,
    };

    setIsSavingMark(true);
    try {
      const result = editingMarkId
        ? await onUpdateMark(editingMarkId, payload)
        : await onAddMark(student.id, payload);

      if (!result.success) {
        setMarkErrors(result.fieldErrors ?? {});
        return;
      }

      resetMarkForm();
    } finally {
      setIsSavingMark(false);
    }
  };

  const inputBase =
    'w-full rounded-lg border bg-[#FFFEF9] dark:bg-[#131915] px-3 py-2 text-sm text-[#29382D] dark:text-[#F1EFE6] placeholder:text-[#5A6B5E]/60 dark:placeholder:text-[#A8B6AB]/50 transition-colors focus:outline-none focus:ring-2 focus:ring-[#789477]/40 focus:border-[#49664B] dark:focus:border-[#8FA98E]';
  const normalBorder = 'border-[#49664B]/22 dark:border-[#8FA98E]/25';
  const errorBorder = 'border-[#B9382C] dark:border-[#E57368]';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="student-profile-title"
    >
      <div
        className="fixed inset-0 bg-[#29382D]/45 dark:bg-black/65 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-3xl max-h-[90vh] flex flex-col bg-[#FFFEF9] dark:bg-[#1B231E] border border-[#49664B]/20 dark:border-[#8FA98E]/20 rounded-xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#49664B]/12 dark:border-[#8FA98E]/14 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3.5 min-w-0">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E3EADF] dark:bg-[#26342B] text-[#49664B] dark:text-[#A8C4A7] font-display text-sm font-bold shrink-0">
              {student.getInitials()}
            </span>
            <div className="min-w-0">
              <h2
                id="student-profile-title"
                className="font-display text-lg font-bold text-[#29382D] dark:text-[#F1EFE6] truncate"
              >
                {student.fullName}
              </h2>
              <p className="text-xs text-[#5A6B5E] dark:text-[#A8B6AB] truncate">
                <span className="font-mono font-medium text-[#29382D] dark:text-[#F1EFE6]">
                  {student.usn}
                </span>
                <span className="mx-1.5" aria-hidden="true">·</span>
                <span>{student.department}</span>
                <span className="mx-1.5" aria-hidden="true">·</span>
                <span>{student.getFormattedSemester()}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                onClose();
                onEditStudent(student);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[#49664B] dark:text-[#A8C4A7] hover:bg-[#E3EADF] dark:hover:bg-[#243028] transition-colors whitespace-nowrap"
            >
              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Edit Info</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close student profile"
              className="flex h-9 w-9 items-center justify-center rounded-lg text-[#5A6B5E] dark:text-[#A8B6AB] hover:bg-[#E3EADF]/70 dark:hover:bg-[#243028] hover:text-[#29382D] dark:hover:text-[#F1EFE6] transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Tab Bar */}
        <div className="px-6 pt-3 pb-3 border-b border-[#49664B]/12 dark:border-[#8FA98E]/14 bg-[#F7F5EC]/60 dark:bg-[#131915]/60 shrink-0">
          <div className="inline-flex items-center p-1 rounded-lg bg-[#E3EADF]/75 dark:bg-[#243028] gap-1">
            {(
              [
                { id: 'overview', label: 'Overview', icon: User },
                { id: 'marks', label: `Marks & Grade (${marks.length})`, icon: BookOpen },
                {
                  id: 'attendance',
                  label: `Attendance (${attendanceSummary.totalSessions})`,
                  icon: CalendarCheck,
                },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-[#FFFEF9] dark:bg-[#131915] text-[#29382D] dark:text-[#F1EFE6] shadow-xs'
                      : 'text-[#5A6B5E] dark:text-[#A8B6AB] hover:text-[#29382D] dark:hover:text-[#F1EFE6]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrollable Tab Content */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <>
              {/* Academic & Attendance Quick Summary */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="rounded-xl border border-[#49664B]/15 dark:border-[#8FA98E]/16 bg-[#F7F5EC]/55 dark:bg-[#131915]/70 p-4">
                  <div className="flex items-center justify-between text-xs text-[#5A6B5E] dark:text-[#A8B6AB]">
                    <span>Academic Percentage</span>
                    <Award className="h-4 w-4 text-[#789477] dark:text-[#94B293]" aria-hidden="true" />
                  </div>
                  <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-[#29382D] dark:text-[#F1EFE6]">
                    {academicSummary.percentage !== null
                      ? `${academicSummary.percentage}%`
                      : '—'}
                  </p>
                  <p className="mt-1 text-xs text-[#5A6B5E] dark:text-[#A8B6AB] font-mono tabular-nums">
                    {academicSummary.subjectCount > 0
                      ? `${academicSummary.totalObtained} / ${academicSummary.totalMax} marks`
                      : 'No marks entered yet'}
                  </p>
                </div>

                <div className="rounded-xl border border-[#49664B]/15 dark:border-[#8FA98E]/16 bg-[#F7F5EC]/55 dark:bg-[#131915]/70 p-4">
                  <span className="text-xs text-[#5A6B5E] dark:text-[#A8B6AB]">
                    Calculated Grade
                  </span>
                  <p
                    className={`mt-2 font-mono text-2xl font-bold ${
                      academicSummary.grade === 'F'
                        ? 'text-[#B9382C] dark:text-[#E57368]'
                        : 'text-[#49664B] dark:text-[#94B293]'
                    }`}
                  >
                    {academicSummary.grade ?? '—'}
                  </p>
                  <p className="mt-1 text-xs text-[#5A6B5E] dark:text-[#A8B6AB]">
                    {academicSummary.grade
                      ? GradeCalculator.getGradeDescription(academicSummary.grade)
                      : 'Add marks to compute grade'}
                  </p>
                </div>

                <div
                  className={`rounded-xl border p-4 ${
                    attendanceSummary.isBelowThreshold
                      ? 'border-[#B9382C]/35 dark:border-[#E57368]/35 bg-[#FCECEB]/55 dark:bg-[#3B201E]/40'
                      : 'border-[#49664B]/15 dark:border-[#8FA98E]/16 bg-[#F7F5EC]/55 dark:bg-[#131915]/70'
                  }`}
                >
                  <span className="text-xs text-[#5A6B5E] dark:text-[#A8B6AB]">
                    Attendance Rate
                  </span>
                  <p
                    className={`mt-2 font-mono text-2xl font-bold tabular-nums ${
                      attendanceSummary.isBelowThreshold
                        ? 'text-[#B9382C] dark:text-[#E57368]'
                        : 'text-[#29382D] dark:text-[#F1EFE6]'
                    }`}
                  >
                    {attendanceSummary.percentage !== null
                      ? `${attendanceSummary.percentage}%`
                      : '—'}
                  </p>
                  <p className="mt-1 text-xs text-[#5A6B5E] dark:text-[#A8B6AB] font-mono tabular-nums">
                    {attendanceSummary.totalSessions > 0
                      ? attendanceSummary.isBelowThreshold
                        ? `Below 75% (${attendanceSummary.presentCount}/${attendanceSummary.totalSessions})`
                        : `${attendanceSummary.presentCount}/${attendanceSummary.totalSessions} present`
                      : 'No sessions logged'}
                  </p>
                </div>
              </div>

              {/* Personal & Enrollment Details */}
              <div className="border-t border-[#49664B]/12 dark:border-[#8FA98E]/14 pt-5">
                <h3 className="font-display text-sm font-semibold text-[#29382D] dark:text-[#F1EFE6] mb-3.5">
                  Student Details
                </h3>
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4 text-sm">
                  <div>
                    <dt className="text-xs text-[#5A6B5E] dark:text-[#A8B6AB]">Full Name</dt>
                    <dd className="mt-0.5 font-medium text-[#29382D] dark:text-[#F1EFE6]">
                      {student.fullName}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#5A6B5E] dark:text-[#A8B6AB]">
                      USN / Roll Number
                    </dt>
                    <dd className="mt-0.5 font-mono font-medium text-[#29382D] dark:text-[#F1EFE6]">
                      {student.usn}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#5A6B5E] dark:text-[#A8B6AB]">Email Address</dt>
                    <dd className="mt-0.5 text-[#29382D] dark:text-[#F1EFE6] break-all">
                      {student.email}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#5A6B5E] dark:text-[#A8B6AB]">Phone Number</dt>
                    <dd className="mt-0.5 font-mono tabular-nums text-[#29382D] dark:text-[#F1EFE6]">
                      {student.phone}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#5A6B5E] dark:text-[#A8B6AB]">Department</dt>
                    <dd className="mt-0.5 text-[#29382D] dark:text-[#F1EFE6]">
                      {student.department} — {student.getDepartmentFullName()}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#5A6B5E] dark:text-[#A8B6AB]">
                      Semester &amp; Enrollment
                    </dt>
                    <dd className="mt-0.5 font-mono text-xs text-[#29382D] dark:text-[#F1EFE6]">
                      Semester {student.semester} · Added {student.getFormattedDate()}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#5A6B5E] dark:text-[#A8B6AB]">
                      Date of Birth
                    </dt>
                    <dd className="mt-0.5 font-mono text-xs text-[#29382D] dark:text-[#F1EFE6]">
                      {student.dateOfBirth ? student.getFormattedDob() : 'Not provided'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#5A6B5E] dark:text-[#A8B6AB]">
                      Gender &amp; Blood Group
                    </dt>
                    <dd className="mt-0.5 text-[#29382D] dark:text-[#F1EFE6]">
                      {student.gender || student.bloodGroup
                        ? [student.gender, student.bloodGroup].filter(Boolean).join(' · ')
                        : 'Not provided'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#5A6B5E] dark:text-[#A8B6AB]">
                      Admission Quota
                    </dt>
                    <dd className="mt-0.5 text-[#29382D] dark:text-[#F1EFE6]">
                      {student.admissionQuota || 'Not specified'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#5A6B5E] dark:text-[#A8B6AB]">
                      Academic Batch
                    </dt>
                    <dd className="mt-0.5 font-mono text-xs tabular-nums text-[#29382D] dark:text-[#F1EFE6]">
                      {student.academicBatch || 'Not specified'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#5A6B5E] dark:text-[#A8B6AB]">
                      Parent / Guardian Name
                    </dt>
                    <dd className="mt-0.5 text-[#29382D] dark:text-[#F1EFE6]">
                      {student.guardianName || 'Not provided'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#5A6B5E] dark:text-[#A8B6AB]">
                      Guardian Phone
                    </dt>
                    <dd className="mt-0.5 font-mono tabular-nums text-[#29382D] dark:text-[#F1EFE6]">
                      {student.guardianPhone || 'Not provided'}
                    </dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="text-xs text-[#5A6B5E] dark:text-[#A8B6AB]">
                      Residential Address
                    </dt>
                    <dd className="mt-0.5 text-[#29382D] dark:text-[#F1EFE6]">
                      {student.address || 'Not provided'}
                    </dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="text-xs text-[#5A6B5E] dark:text-[#A8B6AB]">
                      Institution &amp; University Affiliation
                    </dt>
                    <dd className="mt-0.5 text-xs text-[#29382D] dark:text-[#F1EFE6]">
                      AMC Engineering College, Bengaluru · Visvesvaraya Technological University (VTU), Belagavi
                    </dd>
                  </div>
                </dl>
              </div>
            </>
          )}

          {/* TAB 2: MARKS & AUTOMATIC GRADE CALCULATOR */}
          {activeTab === 'marks' && (
            <>
              {/* Computed Totals & Automatic Grade */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="rounded-xl border border-[#49664B]/15 dark:border-[#8FA98E]/16 bg-[#F7F5EC]/60 dark:bg-[#131915]/70 p-4">
                  <span className="text-xs text-[#5A6B5E] dark:text-[#A8B6AB]">
                    Total Marks
                  </span>
                  <p className="mt-1.5 font-mono text-xl font-bold tabular-nums text-[#29382D] dark:text-[#F1EFE6]">
                    {academicSummary.subjectCount > 0
                      ? `${academicSummary.totalObtained} / ${academicSummary.totalMax}`
                      : '0 / 0'}
                  </p>
                </div>

                <div className="rounded-xl border border-[#49664B]/15 dark:border-[#8FA98E]/16 bg-[#F7F5EC]/60 dark:bg-[#131915]/70 p-4">
                  <span className="text-xs text-[#5A6B5E] dark:text-[#A8B6AB]">
                    Overall Percentage
                  </span>
                  <p className="mt-1.5 font-mono text-xl font-bold tabular-nums text-[#29382D] dark:text-[#F1EFE6]">
                    {academicSummary.percentage !== null
                      ? `${academicSummary.percentage}%`
                      : '—'}
                  </p>
                </div>

                <div className="rounded-xl border border-[#49664B]/15 dark:border-[#8FA98E]/16 bg-[#F7F5EC]/60 dark:bg-[#131915]/70 p-4">
                  <span className="text-xs text-[#5A6B5E] dark:text-[#A8B6AB]">
                    Automatic Grade
                  </span>
                  <div className="mt-1.5 flex items-baseline gap-2">
                    <span
                      className={`font-mono text-xl font-bold ${
                        academicSummary.grade === 'F'
                          ? 'text-[#B9382C] dark:text-[#E57368]'
                          : 'text-[#49664B] dark:text-[#94B293]'
                      }`}
                    >
                      {academicSummary.grade ?? '—'}
                    </span>
                    {academicSummary.grade && (
                      <span className="text-xs text-[#5A6B5E] dark:text-[#A8B6AB]">
                        · {GradeCalculator.getGradeDescription(academicSummary.grade)}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Add / Edit Subject Mark Form */}
              <form
                onSubmit={handleMarkSubmit}
                noValidate
                className="rounded-xl border border-[#49664B]/15 dark:border-[#8FA98E]/16 bg-[#F7F5EC]/45 dark:bg-[#131915]/55 p-4 space-y-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-sm font-semibold text-[#29382D] dark:text-[#F1EFE6]">
                    {editingMarkId ? 'Edit Subject Marks' : 'Add Subject Marks'}
                  </h3>
                  {editingMarkId && (
                    <button
                      type="button"
                      onClick={resetMarkForm}
                      className="text-xs font-medium text-[#5A6B5E] dark:text-[#A8B6AB] hover:text-[#29382D] dark:hover:text-[#F1EFE6]"
                    >
                      Cancel Edit
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-start">
                  <div className="sm:col-span-6">
                    <label
                      htmlFor="mark-subject-name"
                      className="block text-xs font-medium text-[#29382D] dark:text-[#F1EFE6] mb-1"
                    >
                      Subject Name <span className="text-[#B9382C]">*</span>
                    </label>
                    <input
                      id="mark-subject-name"
                      type="text"
                      value={subjectName}
                      onChange={(e) => {
                        setSubjectName(e.target.value);
                        if (markErrors.subjectName) {
                          setMarkErrors((prev) => ({ ...prev, subjectName: undefined }));
                        }
                      }}
                      placeholder="e.g., Operating Systems (BCS403)"
                      className={`${inputBase} ${
                        markErrors.subjectName ? errorBorder : normalBorder
                      }`}
                    />
                    {markErrors.subjectName && (
                      <p className="mt-1 flex items-center gap-1 text-xs text-[#B9382C] dark:text-[#E57368]">
                        <AlertCircle className="h-3 w-3 shrink-0" aria-hidden="true" />
                        <span>{markErrors.subjectName}</span>
                      </p>
                    )}
                  </div>

                  <div className="sm:col-span-3">
                    <label
                      htmlFor="mark-max"
                      className="block text-xs font-medium text-[#29382D] dark:text-[#F1EFE6] mb-1"
                    >
                      Max Marks <span className="text-[#B9382C]">*</span>
                    </label>
                    <input
                      id="mark-max"
                      type="number"
                      min="1"
                      max="1000"
                      step="any"
                      value={maxMarks}
                      onChange={(e) => {
                        setMaxMarks(e.target.value);
                        if (markErrors.maxMarks || markErrors.obtainedMarks) {
                          setMarkErrors((prev) => ({
                            ...prev,
                            maxMarks: undefined,
                            obtainedMarks: undefined,
                          }));
                        }
                      }}
                      placeholder="100"
                      className={`${inputBase} font-mono tabular-nums ${
                        markErrors.maxMarks ? errorBorder : normalBorder
                      }`}
                    />
                    {markErrors.maxMarks && (
                      <p className="mt-1 flex items-center gap-1 text-xs text-[#B9382C] dark:text-[#E57368]">
                        <AlertCircle className="h-3 w-3 shrink-0" aria-hidden="true" />
                        <span>{markErrors.maxMarks}</span>
                      </p>
                    )}
                  </div>

                  <div className="sm:col-span-3">
                    <label
                      htmlFor="mark-obtained"
                      className="block text-xs font-medium text-[#29382D] dark:text-[#F1EFE6] mb-1"
                    >
                      Obtained <span className="text-[#B9382C]">*</span>
                    </label>
                    <input
                      id="mark-obtained"
                      type="number"
                      min="0"
                      step="any"
                      value={obtainedMarks}
                      onChange={(e) => {
                        setObtainedMarks(e.target.value);
                        if (markErrors.obtainedMarks) {
                          setMarkErrors((prev) => ({ ...prev, obtainedMarks: undefined }));
                        }
                      }}
                      placeholder="85"
                      className={`${inputBase} font-mono tabular-nums ${
                        markErrors.obtainedMarks ? errorBorder : normalBorder
                      }`}
                    />
                    {markErrors.obtainedMarks && (
                      <p className="mt-1 flex items-center gap-1 text-xs text-[#B9382C] dark:text-[#E57368]">
                        <AlertCircle className="h-3 w-3 shrink-0" aria-hidden="true" />
                        <span>{markErrors.obtainedMarks}</span>
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-end">
                  <button
                    type="submit"
                    disabled={isSavingMark}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium bg-[#49664B] dark:bg-[#5E8260] text-[#FFFEF9] hover:bg-[#3B543D] dark:hover:bg-[#4F7051] disabled:opacity-60 transition-colors whitespace-nowrap"
                  >
                    {isSavingMark ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                        <span>Saving...</span>
                      </>
                    ) : editingMarkId ? (
                      <>
                        <Save className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Update Subject</span>
                      </>
                    ) : (
                      <>
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Add Subject Mark</span>
                      </>
                    )}
                  </button>
                </div>
              </form>

              {/* Subject-wise Marks Table */}
              {marks.length === 0 ? (
                <div className="py-8 text-center text-sm text-[#5A6B5E] dark:text-[#A8B6AB]">
                  No subject marks recorded for {student.fullName} yet. Add a subject above to
                  calculate total marks, percentage, and grade automatically.
                </div>
              ) : (
                <div className="border border-[#49664B]/15 dark:border-[#8FA98E]/16 rounded-xl overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-[#E3EADF]/60 dark:bg-[#243028] border-b border-[#49664B]/12 dark:border-[#8FA98E]/14 text-xs font-semibold text-[#49664B] dark:text-[#A8C4A7]">
                          <th className="py-2.5 px-4">Subject</th>
                          <th className="py-2.5 px-4 text-right whitespace-nowrap">Marks</th>
                          <th className="py-2.5 px-4 text-right whitespace-nowrap">Percentage</th>
                          <th className="py-2.5 px-4 text-right whitespace-nowrap">Grade</th>
                          <th className="py-2.5 px-4 text-right whitespace-nowrap">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#49664B]/10 dark:divide-[#8FA98E]/12 text-sm">
                        {marks.map((mark) => {
                          const pct = mark.getPercentage();
                          const grade = mark.getGrade();
                          return (
                            <tr
                              key={mark.id}
                              className="hover:bg-[#E3EADF]/30 dark:hover:bg-[#243028]/60 transition-colors"
                            >
                              <td className="py-3 px-4 font-medium text-[#29382D] dark:text-[#F1EFE6]">
                                {mark.subjectName}
                              </td>
                              <td className="py-3 px-4 text-right font-mono text-xs tabular-nums text-[#29382D] dark:text-[#F1EFE6] whitespace-nowrap">
                                {mark.obtainedMarks} / {mark.maxMarks}
                              </td>
                              <td className="py-3 px-4 text-right font-mono text-xs tabular-nums text-[#5A6B5E] dark:text-[#A8B6AB] whitespace-nowrap">
                                {pct}%
                              </td>
                              <td
                                className={`py-3 px-4 text-right font-mono text-xs font-semibold whitespace-nowrap ${
                                  grade === 'F'
                                    ? 'text-[#B9382C] dark:text-[#E57368]'
                                    : 'text-[#49664B] dark:text-[#94B293]'
                                }`}
                              >
                                {grade}
                              </td>
                              <td className="py-3 px-4 text-right whitespace-nowrap">
                                <div className="inline-flex items-center gap-1">
                                  <button
                                    type="button"
                                    onClick={() => handleStartEditMark(mark)}
                                    aria-label={`Edit ${mark.subjectName} marks`}
                                    className="p-1.5 rounded-md text-[#49664B] dark:text-[#A8C4A7] hover:bg-[#E3EADF] dark:hover:bg-[#243028] transition-colors"
                                  >
                                    <Pencil className="h-3.5 w-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (editingMarkId === mark.id) {
                                        resetMarkForm();
                                      }
                                      onDeleteMark(mark.id);
                                    }}
                                    aria-label={`Delete ${mark.subjectName} marks`}
                                    className="p-1.5 rounded-md text-[#B9382C] dark:text-[#E57368] hover:bg-[#FCECEB] dark:hover:bg-[#3B201E] transition-colors"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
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

              {/* Quiet Grading Rubric Reference */}
              <p className="text-xs text-[#5A6B5E] dark:text-[#A8B6AB] font-mono tabular-nums">
                Grade Scale: 90–100 A+ · 80–89 A · 70–79 B · 60–69 C · 50–59 D · Below 50 F
              </p>
            </>
          )}

          {/* TAB 3: INDIVIDUAL ATTENDANCE LOG */}
          {activeTab === 'attendance' && (
            <>
              {attendanceSummary.isBelowThreshold && (
                <div className="rounded-xl border border-[#B9382C]/30 dark:border-[#E57368]/35 bg-[#FCECEB]/65 dark:bg-[#3B201E]/45 px-4 py-3 flex items-center gap-3 text-sm">
                  <AlertTriangle
                    className="h-4 w-4 text-[#B9382C] dark:text-[#E57368] shrink-0"
                    aria-hidden="true"
                  />
                  <p className="text-[#29382D] dark:text-[#F1EFE6]">
                    Attendance is currently{' '}
                    <span className="font-mono font-semibold text-[#B9382C] dark:text-[#E57368]">
                      {attendanceSummary.percentage}%
                    </span>{' '}
                    — below the 75% minimum requirement.
                  </p>
                </div>
              )}

              {/* Quick Record Attendance Control */}
              <div className="rounded-xl border border-[#49664B]/15 dark:border-[#8FA98E]/16 bg-[#F7F5EC]/50 dark:bg-[#131915]/60 p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <label
                    htmlFor="profile-attendance-date"
                    className="text-xs font-medium text-[#29382D] dark:text-[#F1EFE6] whitespace-nowrap"
                  >
                    Record Date
                  </label>
                  <input
                    id="profile-attendance-date"
                    type="date"
                    value={attendanceDate}
                    onChange={(e) => setAttendanceDate(e.target.value || getTodayIso())}
                    className="rounded-lg border border-[#49664B]/22 dark:border-[#8FA98E]/25 bg-[#FFFEF9] dark:bg-[#1B231E] px-3 py-1.5 text-xs font-mono tabular-nums text-[#29382D] dark:text-[#F1EFE6] focus:outline-none focus:border-[#49664B] dark:focus:border-[#8FA98E]"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onMarkAttendance(student.id, attendanceDate, 'present')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium bg-[#49664B] dark:bg-[#5E8260] text-[#FFFEF9] hover:bg-[#3B543D] dark:hover:bg-[#4F7051] transition-colors whitespace-nowrap"
                  >
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Mark Present</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onMarkAttendance(student.id, attendanceDate, 'absent')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium bg-[#FCECEB] dark:bg-[#3B201E] text-[#B9382C] dark:text-[#E57368] hover:bg-[#F7DCD9] dark:hover:bg-[#4E2A27] transition-colors whitespace-nowrap"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Mark Absent</span>
                  </button>
                </div>
              </div>

              {/* Attendance History List */}
              {attendanceRecords.length === 0 ? (
                <div className="py-8 text-center text-sm text-[#5A6B5E] dark:text-[#A8B6AB]">
                  No attendance entries logged for {student.fullName} yet.
                </div>
              ) : (
                <div className="border border-[#49664B]/15 dark:border-[#8FA98E]/16 rounded-xl overflow-hidden">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-[#E3EADF]/60 dark:bg-[#243028] border-b border-[#49664B]/12 dark:border-[#8FA98E]/14 text-xs font-semibold text-[#49664B] dark:text-[#A8C4A7]">
                        <th className="py-2.5 px-4">Date</th>
                        <th className="py-2.5 px-4">Status</th>
                        <th className="py-2.5 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#49664B]/10 dark:divide-[#8FA98E]/12 text-sm">
                      {attendanceRecords.map((rec) => (
                        <tr
                          key={rec.id}
                          className="hover:bg-[#E3EADF]/30 dark:hover:bg-[#243028]/60 transition-colors"
                        >
                          <td className="py-2.5 px-4 font-mono text-xs tabular-nums text-[#29382D] dark:text-[#F1EFE6]">
                            {rec.getFormattedDate()}
                            <span className="ml-2 text-[#5A6B5E] dark:text-[#A8B6AB]">
                              ({rec.date})
                            </span>
                          </td>
                          <td className="py-2.5 px-4 text-xs font-medium">
                            <span
                              className={
                                rec.isPresent()
                                  ? 'text-[#49664B] dark:text-[#94B293]'
                                  : 'text-[#B9382C] dark:text-[#E57368]'
                              }
                            >
                              {rec.isPresent() ? 'Present' : 'Absent'}
                            </span>
                          </td>
                          <td className="py-2.5 px-4 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  onMarkAttendance(
                                    student.id,
                                    rec.date,
                                    rec.isPresent() ? 'absent' : 'present'
                                  )
                                }
                                className="text-xs font-medium text-[#49664B] dark:text-[#A8C4A7] hover:underline underline-offset-2"
                              >
                                Switch to {rec.isPresent() ? 'Absent' : 'Present'}
                              </button>
                              <button
                                type="button"
                                onClick={() => onDeleteAttendance(rec.id)}
                                aria-label={`Delete attendance entry for ${rec.date}`}
                                className="p-1 rounded text-[#B9382C] dark:text-[#E57368] hover:bg-[#FCECEB] dark:hover:bg-[#3B201E]"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
