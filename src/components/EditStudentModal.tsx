import { Loader2, Save, X } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import { Student, StudentInput } from '../models/Student';
import { OperationResult, ValidationErrors } from '../models/StudentManager';
import { StudentFormFields } from './StudentFormFields';

interface EditStudentModalProps {
  student: Student | null;
  onClose: () => void;
  onSave: (id: string, input: StudentInput) => Promise<OperationResult<Student>>;
}

export function EditStudentModal({
  student,
  onClose,
  onSave,
}: EditStudentModalProps) {
  const [values, setValues] = useState<StudentInput>({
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
  });
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (student) {
      setValues({
        fullName: student.fullName,
        usn: student.usn,
        email: student.email,
        phone: student.phone,
        department: student.department,
        semester: student.semester,
        dateOfBirth: student.dateOfBirth,
        gender: student.gender,
        bloodGroup: student.bloodGroup,
        admissionQuota: student.admissionQuota,
        academicBatch: student.academicBatch,
        guardianName: student.guardianName,
        guardianPhone: student.guardianPhone,
        address: student.address,
      });
      setErrors({});
    }
  }, [student]);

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

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSaving) return;
    setIsSaving(true);
    try {
      const result = await onSave(student.id, values);
      if (!result.success) {
        setErrors(result.fieldErrors ?? {});
        return;
      }
      onClose();
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-student-modal-title"
    >
      <div
        className="fixed inset-0 bg-[#29382D]/45 dark:bg-black/65 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-[#FFFEF9] dark:bg-[#1B231E] border border-[#49664B]/20 dark:border-[#8FA98E]/20 rounded-xl shadow-2xl">
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-[#49664B]/12 dark:border-[#8FA98E]/14 sticky top-0 bg-[#FFFEF9] dark:bg-[#1B231E] z-10">
          <div className="min-w-0">
            <h2
              id="edit-student-modal-title"
              className="font-display text-lg font-semibold text-[#29382D] dark:text-[#F1EFE6] truncate"
            >
              Edit Student Record
            </h2>
            <p className="text-xs text-[#5A6B5E] dark:text-[#A8B6AB] mt-0.5 font-mono tabular-nums truncate">
              {student.usn} · {student.department}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close edit modal"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-[#5A6B5E] dark:text-[#A8B6AB] hover:bg-[#E3EADF]/70 dark:hover:bg-[#243028] hover:text-[#29382D] dark:hover:text-[#F1EFE6] transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#789477]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="p-6 space-y-6">
          <StudentFormFields
            values={values}
            errors={errors}
            onChange={handleFieldChange}
            idPrefix="edit-student"
          />

          <div className="pt-4 border-t border-[#49664B]/12 dark:border-[#8FA98E]/14 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-lg text-sm font-medium text-[#5A6B5E] dark:text-[#A8B6AB] hover:text-[#29382D] dark:hover:text-[#F1EFE6] hover:bg-[#E3EADF]/60 dark:hover:bg-[#243028] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#789477]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium bg-[#49664B] dark:bg-[#5E8260] text-[#FFFEF9] hover:bg-[#3B543D] dark:hover:bg-[#4F7051] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#789477] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FFFEF9] dark:focus-visible:ring-offset-[#1B231E]"
            >
              {isSaving ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Save className="h-4 w-4" aria-hidden="true" />
              )}
              <span>{isSaving ? 'Saving...' : 'Save Changes'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
