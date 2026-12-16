import { AlertCircle } from 'lucide-react';
import {
  ADMISSION_QUOTAS,
  BLOOD_GROUPS,
  DepartmentCode,
  ENGINEERING_DEPARTMENTS,
  GENDERS,
  SEMESTERS,
  StudentInput,
} from '../models/Student';
import { ValidationErrors } from '../models/StudentManager';

interface StudentFormFieldsProps {
  values: StudentInput;
  errors: ValidationErrors;
  onChange: <K extends keyof StudentInput>(field: K, value: StudentInput[K]) => void;
  idPrefix: string;
}

export function StudentFormFields({
  values,
  errors,
  onChange,
  idPrefix,
}: StudentFormFieldsProps) {
  const inputBase =
    'w-full rounded-lg border bg-[#FFFEF9] dark:bg-[#131915] px-3.5 py-2.5 text-sm text-[#29382D] dark:text-[#F1EFE6] placeholder:text-[#5A6B5E]/60 dark:placeholder:text-[#A8B6AB]/45 transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-[#789477]/40 focus:border-[#49664B] dark:focus:border-[#8FA98E]';
  const normalBorder =
    'border-[#49664B]/22 dark:border-[#8FA98E]/25 hover:border-[#49664B]/40 dark:hover:border-[#8FA98E]/45';
  const errorBorder =
    'border-[#B9382C] dark:border-[#E57368] focus:border-[#B9382C] focus:ring-[#B9382C]/25';

  const renderError = (message?: string) => {
    if (!message) return null;
    return (
      <p
        className="mt-1.5 flex items-center gap-1.5 text-xs text-[#B9382C] dark:text-[#E57368]"
        role="alert"
      >
        <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>{message}</span>
      </p>
    );
  };

  return (
    <div className="space-y-6">
      {/* Core Academic & Contact Details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Full Name */}
        <div>
          <label
            htmlFor={`${idPrefix}-fullName`}
            className="block text-sm font-medium text-[#29382D] dark:text-[#F1EFE6] mb-1.5"
          >
            Full Name <span className="text-[#B9382C] dark:text-[#E57368]">*</span>
          </label>
          <input
            id={`${idPrefix}-fullName`}
            type="text"
            value={values.fullName}
            onChange={(e) => onChange('fullName', e.target.value)}
            placeholder="e.g., Aarav Kulkarni"
            autoComplete="name"
            aria-invalid={Boolean(errors.fullName)}
            className={`${inputBase} ${errors.fullName ? errorBorder : normalBorder}`}
          />
          {renderError(errors.fullName)}
        </div>

        {/* USN / Roll Number */}
        <div>
          <label
            htmlFor={`${idPrefix}-usn`}
            className="block text-sm font-medium text-[#29382D] dark:text-[#F1EFE6] mb-1.5"
          >
            USN / Roll Number <span className="text-[#B9382C] dark:text-[#E57368]">*</span>
          </label>
          <input
            id={`${idPrefix}-usn`}
            type="text"
            value={values.usn}
            onChange={(e) => onChange('usn', e.target.value.toUpperCase())}
            placeholder="e.g., 1AM23CS014"
            aria-invalid={Boolean(errors.usn)}
            className={`${inputBase} font-mono uppercase tracking-wide ${
              errors.usn ? errorBorder : normalBorder
            }`}
          />
          {renderError(errors.usn)}
        </div>

        {/* Email Address */}
        <div>
          <label
            htmlFor={`${idPrefix}-email`}
            className="block text-sm font-medium text-[#29382D] dark:text-[#F1EFE6] mb-1.5"
          >
            Email Address <span className="text-[#B9382C] dark:text-[#E57368]">*</span>
          </label>
          <input
            id={`${idPrefix}-email`}
            type="email"
            value={values.email}
            onChange={(e) => onChange('email', e.target.value)}
            placeholder="e.g., aarav.kulkarni@amcec.edu.in"
            autoComplete="email"
            aria-invalid={Boolean(errors.email)}
            className={`${inputBase} ${errors.email ? errorBorder : normalBorder}`}
          />
          {renderError(errors.email)}
        </div>

        {/* Phone Number */}
        <div>
          <label
            htmlFor={`${idPrefix}-phone`}
            className="block text-sm font-medium text-[#29382D] dark:text-[#F1EFE6] mb-1.5"
          >
            Phone Number <span className="text-[#B9382C] dark:text-[#E57368]">*</span>
          </label>
          <input
            id={`${idPrefix}-phone`}
            type="tel"
            value={values.phone}
            onChange={(e) => onChange('phone', e.target.value)}
            placeholder="e.g., 9845123401"
            autoComplete="tel"
            aria-invalid={Boolean(errors.phone)}
            className={`${inputBase} font-mono tabular-nums ${
              errors.phone ? errorBorder : normalBorder
            }`}
          />
          {renderError(errors.phone)}
        </div>

        {/* Department */}
        <div>
          <label
            htmlFor={`${idPrefix}-department`}
            className="block text-sm font-medium text-[#29382D] dark:text-[#F1EFE6] mb-1.5"
          >
            Department <span className="text-[#B9382C] dark:text-[#E57368]">*</span>
          </label>
          <select
            id={`${idPrefix}-department`}
            value={values.department}
            onChange={(e) => onChange('department', e.target.value as DepartmentCode)}
            aria-invalid={Boolean(errors.department)}
            className={`${inputBase} ${errors.department ? errorBorder : normalBorder}`}
          >
            {ENGINEERING_DEPARTMENTS.map((dept) => (
              <option key={dept.code} value={dept.code}>
                {dept.code} — {dept.name}
              </option>
            ))}
          </select>
          {renderError(errors.department)}
        </div>

        {/* Semester */}
        <div>
          <label
            htmlFor={`${idPrefix}-semester`}
            className="block text-sm font-medium text-[#29382D] dark:text-[#F1EFE6] mb-1.5"
          >
            Semester <span className="text-[#B9382C] dark:text-[#E57368]">*</span>
          </label>
          <select
            id={`${idPrefix}-semester`}
            value={values.semester}
            onChange={(e) => onChange('semester', Number(e.target.value))}
            aria-invalid={Boolean(errors.semester)}
            className={`${inputBase} font-mono tabular-nums ${
              errors.semester ? errorBorder : normalBorder
            }`}
          >
            {SEMESTERS.map((sem) => (
              <option key={sem} value={sem}>
                Semester {sem}
              </option>
            ))}
          </select>
          {renderError(errors.semester)}
        </div>
      </div>

      {/* Personal, Guardian & Admission Details */}
      <div className="pt-5 border-t border-[#49664B]/12 dark:border-[#8FA98E]/14 space-y-4">
        <div>
          <h3 className="font-display text-sm font-semibold text-[#29382D] dark:text-[#F1EFE6]">
            Personal &amp; Guardian Details
          </h3>
          <p className="mt-0.5 text-xs text-[#5A6B5E] dark:text-[#A8B6AB]">
            Additional enrollment metadata stored on the student profile (optional).
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Date of Birth */}
          <div>
            <label
              htmlFor={`${idPrefix}-dob`}
              className="block text-sm font-medium text-[#29382D] dark:text-[#F1EFE6] mb-1.5"
            >
              Date of Birth
            </label>
            <input
              id={`${idPrefix}-dob`}
              type="date"
              value={values.dateOfBirth ?? ''}
              onChange={(e) => onChange('dateOfBirth', e.target.value)}
              aria-invalid={Boolean(errors.dateOfBirth)}
              className={`${inputBase} font-mono tabular-nums ${
                errors.dateOfBirth ? errorBorder : normalBorder
              }`}
            />
            {renderError(errors.dateOfBirth)}
          </div>

          {/* Gender & Blood Group Pair */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor={`${idPrefix}-gender`}
                className="block text-sm font-medium text-[#29382D] dark:text-[#F1EFE6] mb-1.5"
              >
                Gender
              </label>
              <select
                id={`${idPrefix}-gender`}
                value={values.gender ?? ''}
                onChange={(e) => onChange('gender', e.target.value)}
                className={`${inputBase} ${normalBorder}`}
              >
                <option value="">Select</option>
                {GENDERS.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor={`${idPrefix}-bloodGroup`}
                className="block text-sm font-medium text-[#29382D] dark:text-[#F1EFE6] mb-1.5"
              >
                Blood Group
              </label>
              <select
                id={`${idPrefix}-bloodGroup`}
                value={values.bloodGroup ?? ''}
                onChange={(e) => onChange('bloodGroup', e.target.value)}
                className={`${inputBase} font-mono ${normalBorder}`}
              >
                <option value="">Select</option>
                {BLOOD_GROUPS.map((bg) => (
                  <option key={bg} value={bg}>
                    {bg}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Admission Quota */}
          <div>
            <label
              htmlFor={`${idPrefix}-admissionQuota`}
              className="block text-sm font-medium text-[#29382D] dark:text-[#F1EFE6] mb-1.5"
            >
              Admission Quota
            </label>
            <select
              id={`${idPrefix}-admissionQuota`}
              value={values.admissionQuota ?? ''}
              onChange={(e) => onChange('admissionQuota', e.target.value)}
              className={`${inputBase} ${normalBorder}`}
            >
              <option value="">Select admission mode</option>
              {ADMISSION_QUOTAS.map((q) => (
                <option key={q} value={q}>
                  {q}
                </option>
              ))}
            </select>
          </div>

          {/* Academic Batch */}
          <div>
            <label
              htmlFor={`${idPrefix}-academicBatch`}
              className="block text-sm font-medium text-[#29382D] dark:text-[#F1EFE6] mb-1.5"
            >
              Academic Batch
            </label>
            <input
              id={`${idPrefix}-academicBatch`}
              type="text"
              value={values.academicBatch ?? ''}
              onChange={(e) => onChange('academicBatch', e.target.value)}
              placeholder="e.g., 2023–2027"
              className={`${inputBase} font-mono tabular-nums ${normalBorder}`}
            />
          </div>

          {/* Parent / Guardian Name */}
          <div>
            <label
              htmlFor={`${idPrefix}-guardianName`}
              className="block text-sm font-medium text-[#29382D] dark:text-[#F1EFE6] mb-1.5"
            >
              Parent / Guardian Name
            </label>
            <input
              id={`${idPrefix}-guardianName`}
              type="text"
              value={values.guardianName ?? ''}
              onChange={(e) => onChange('guardianName', e.target.value)}
              placeholder="e.g., Rajesh Kulkarni"
              className={`${inputBase} ${normalBorder}`}
            />
          </div>

          {/* Guardian Phone */}
          <div>
            <label
              htmlFor={`${idPrefix}-guardianPhone`}
              className="block text-sm font-medium text-[#29382D] dark:text-[#F1EFE6] mb-1.5"
            >
              Guardian Phone
            </label>
            <input
              id={`${idPrefix}-guardianPhone`}
              type="tel"
              value={values.guardianPhone ?? ''}
              onChange={(e) => onChange('guardianPhone', e.target.value)}
              placeholder="e.g., 9845098765"
              aria-invalid={Boolean(errors.guardianPhone)}
              className={`${inputBase} font-mono tabular-nums ${
                errors.guardianPhone ? errorBorder : normalBorder
              }`}
            />
            {renderError(errors.guardianPhone)}
          </div>

          {/* Residential Address */}
          <div className="md:col-span-2">
            <label
              htmlFor={`${idPrefix}-address`}
              className="block text-sm font-medium text-[#29382D] dark:text-[#F1EFE6] mb-1.5"
            >
              Residential Address
            </label>
            <input
              id={`${idPrefix}-address`}
              type="text"
              value={values.address ?? ''}
              onChange={(e) => onChange('address', e.target.value)}
              placeholder="e.g., #42, Bannerghatta Main Rd, Gottigere, Bengaluru 560083"
              autoComplete="street-address"
              className={`${inputBase} ${normalBorder}`}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
