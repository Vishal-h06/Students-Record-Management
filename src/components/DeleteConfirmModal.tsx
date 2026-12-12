import { AlertTriangle, Loader2, Trash2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Student } from '../models/Student';

interface DeleteConfirmModalProps {
  student: Student | null;
  onCancel: () => void;
  onConfirm: (id: string) => Promise<void> | void;
}

export function DeleteConfirmModal({
  student,
  onCancel,
  onConfirm,
}: DeleteConfirmModalProps) {
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (!student) {
      setIsDeleting(false);
      return;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isDeleting) {
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [student, isDeleting, onCancel]);

  if (!student) return null;

  const handleConfirm = async () => {
    if (isDeleting) return;
    setIsDeleting(true);
    try {
      await onConfirm(student.id);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="delete-dialog-title"
      aria-describedby="delete-dialog-description"
    >
      <div
        className="fixed inset-0 bg-[#29382D]/45 dark:bg-black/65 backdrop-blur-[1px]"
        onClick={onCancel}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-md bg-[#FFFEF9] dark:bg-[#1B231E] border border-[#49664B]/20 dark:border-[#8FA98E]/20 rounded-xl shadow-2xl p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FCECEB] dark:bg-[#3B201E] text-[#B9382C] dark:text-[#E57368] shrink-0">
            <AlertTriangle className="h-5 w-5" aria-hidden="true" />
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close delete confirmation"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#5A6B5E] dark:text-[#A8B6AB] hover:bg-[#E3EADF]/70 dark:hover:bg-[#243028] hover:text-[#29382D] dark:hover:text-[#F1EFE6] transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <h2
          id="delete-dialog-title"
          className="mt-4 font-display text-lg font-semibold text-[#29382D] dark:text-[#F1EFE6]"
        >
          Delete student record?
        </h2>

        <p
          id="delete-dialog-description"
          className="mt-2 text-sm text-[#5A6B5E] dark:text-[#A8B6AB] leading-relaxed"
        >
          You are about to permanently remove{' '}
          <span className="font-semibold text-[#29382D] dark:text-[#F1EFE6]">
            {student.fullName}
          </span>{' '}
          (
          <span className="font-mono text-xs text-[#29382D] dark:text-[#F1EFE6]">
            {student.usn}
          </span>{' '}
          · {student.department}, {student.getFormattedSemester()}) along with all linked
          attendance and subject marks. This action cannot be undone.
        </p>

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2.5 rounded-lg text-sm font-medium text-[#5A6B5E] dark:text-[#A8B6AB] hover:text-[#29382D] dark:hover:text-[#F1EFE6] hover:bg-[#E3EADF]/60 dark:hover:bg-[#243028] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#789477]"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={isDeleting}
            onClick={handleConfirm}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium bg-[#B9382C] text-[#FFFEF9] hover:bg-[#9E2D22] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B9382C] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FFFEF9] dark:focus-visible:ring-offset-[#1B231E]"
          >
            {isDeleting ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Trash2 className="h-4 w-4" aria-hidden="true" />
            )}
            <span>{isDeleting ? 'Deleting...' : 'Delete Record'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
