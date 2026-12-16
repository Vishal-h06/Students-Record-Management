import { Loader2, RotateCcw, UserPlus } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { Student, StudentInput } from '../models/Student';
import { OperationResult, ValidationErrors } from '../models/StudentManager';
import { StudentFormFields } from './StudentFormFields';

interface AddStudentViewProps {
  onAddStudent: (input: StudentInput) => Promise<OperationResult<Student>>;
  onViewRecords: () => void;
}

const INITIAL_FORM: StudentInput = {
  fullName: '',
  usn: '',
  email: '',
  phone: '',
  department: 'CSE',
  semester: 1,
  dateOfBirth: '',
  gender: '',
  bloodGroup: '',
  admissionQuota: '',
  academicBatch: '',
  guardianName: '',
  guardianPhone: '',
  address: '',
};

export function AddStudentView({
  onAddStudent,
  onViewRecords,
}: AddStudentViewProps) {
  const [values, setValues] = useState<StudentInput>(INITIAL_FORM);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [isSaving, setIsSaving] = useState(false);

  const handleFieldChange = <K extends keyof StudentInput>(
    field: K,
    value: StudentInput[K]
  ) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    const errorKey = field as keyof ValidationErrors;
    if (errors[errorKey]) {
      setErrors((prev) => ({ ...prev, [errorKey]: undefined }));
    }
  };

  const handleReset = () => {
    setValues(INITIAL_FORM);
    setErrors({});
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSaving) return;
    setIsSaving(true);
    try {
      const result = await onAddStudent(values);
      if (!result.success) {
        setErrors(result.fieldErrors ?? {});
        return;
      }
      setValues(INITIAL_FORM);
      setErrors({});
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-3xl">
      <div className="bg-[#FFFEF9] dark:bg-[#1B231E] border border-[#49664B]/15 dark:border-[#8FA98E]/16 rounded-xl shadow-[0_1px_2px_rgba(41,56,45,0.04)] overflow-hidden">
        <div className="px-6 py-5 border-b border-[#49664B]/12 dark:border-[#8FA98E]/14 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#29382D] dark:text-[#F1EFE6]">
              Register New Student
            </h2>
            <p className="mt-0.5 text-sm text-[#5A6B5E] dark:text-[#A8B6AB]">
              Creates a new Student object and saves it directly into browser IndexedDB.
            </p>
          </div>
          <button
            type="button"
            onClick={onViewRecords}
            className="text-sm font-medium text-[#49664B] dark:text-[#94B293] hover:text-[#29382D] dark:hover:text-[#F1EFE6] underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            View Student Records
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="p-6 space-y-6">
          <StudentFormFields
            values={values}
            errors={errors}
            onChange={handleFieldChange}
            idPrefix="add-student"
          />

          <div className="pt-4 border-t border-[#49664B]/12 dark:border-[#8FA98E]/14 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-[#5A6B5E] dark:text-[#A8B6AB]">
              USN / Roll Numbers are formatted uppercase and verified for uniqueness.
            </p>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium text-[#5A6B5E] dark:text-[#A8B6AB] hover:text-[#29382D] dark:hover:text-[#F1EFE6] hover:bg-[#E3EADF]/60 dark:hover:bg-[#243028] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#789477]"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Reset</span>
              </button>

              <button
                type="submit"
                disabled={isSaving}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium bg-[#49664B] dark:bg-[#5E8260] text-[#FFFEF9] hover:bg-[#3B543D] dark:hover:bg-[#4F7051] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#789477] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FFFEF9] dark:focus-visible:ring-offset-[#1B231E]"
              >
                {isSaving ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <UserPlus className="h-4 w-4" aria-hidden="true" />
                )}
                <span>{isSaving ? 'Saving...' : 'Add Student'}</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
