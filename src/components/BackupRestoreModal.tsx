import {
  AlertCircle,
  Database,
  Download,
  Loader2,
  Upload,
  X,
} from 'lucide-react';
import { ChangeEvent, useEffect, useRef, useState } from 'react';
import { ImportBackupSummary, OperationResult } from '../models/StudentManager';

interface BackupRestoreModalProps {
  open: boolean;
  onClose: () => void;
  counts: {
    students: number;
    attendance: number;
    grades: number;
    departments: number;
    semesters: number;
  };
  onExportJson: () => Promise<void>;
  onImportJson: (
    rawJson: string,
    mode: 'merge' | 'replace'
  ) => Promise<OperationResult<ImportBackupSummary, never>>;
}

export function BackupRestoreModal({
  open,
  onClose,
  counts,
  onExportJson,
  onImportJson,
}: BackupRestoreModalProps) {
  const [importMode, setImportMode] = useState<'merge' | 'replace'>('merge');
  const [busyAction, setBusyAction] = useState<'export' | 'import' | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) {
      setErrorMessage(null);
      setBusyAction(null);
      return;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !busyAction) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, busyAction, onClose]);

  if (!open) return null;

  const handleExportClick = async () => {
    setErrorMessage(null);
    setBusyAction('export');
    try {
      await onExportJson();
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Could not export backup file.'
      );
    } finally {
      setBusyAction(null);
    }
  };

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    // Reset input so selecting the same file again still triggers onChange
    event.target.value = '';
    if (!file) return;

    setErrorMessage(null);
    setBusyAction('import');
    try {
      const text = await file.text();
      const result = await onImportJson(text, importMode);
      if (!result.success) {
        setErrorMessage(result.error ?? 'Failed to import JSON backup.');
      } else {
        onClose();
      }
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? `Could not read selected file: ${err.message}`
          : 'Could not read selected backup file.'
      );
    } finally {
      setBusyAction(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="backup-restore-title"
    >
      <div
        className="fixed inset-0 bg-[#29382D]/45 dark:bg-black/65 backdrop-blur-[1px]"
        onClick={() => {
          if (!busyAction) onClose();
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-lg bg-[#FFFEF9] dark:bg-[#1B231E] border border-[#49664B]/20 dark:border-[#8FA98E]/20 rounded-xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-[#49664B]/12 dark:border-[#8FA98E]/14">
          <div className="flex items-center gap-3 min-w-0">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#E3EADF] dark:bg-[#26342B] text-[#49664B] dark:text-[#A8C4A7] shrink-0">
              <Database className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h2
                id="backup-restore-title"
                className="font-display text-base font-semibold text-[#29382D] dark:text-[#F1EFE6] truncate"
              >
                Backup & Restore (JSON)
              </h2>
              <p className="text-xs text-[#5A6B5E] dark:text-[#A8B6AB]">
                Transfer IndexedDB records across browsers or origins
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={Boolean(busyAction)}
            onClick={onClose}
            aria-label="Close backup and restore dialog"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#5A6B5E] dark:text-[#A8B6AB] hover:bg-[#E3EADF]/70 dark:hover:bg-[#243028] disabled:opacity-45 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* IndexedDB Store Summary */}
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="rounded-lg border border-[#49664B]/14 dark:border-[#8FA98E]/16 bg-[#F7F5EC]/65 dark:bg-[#131915]/70 py-3 px-2">
              <p className="font-mono text-lg font-semibold tabular-nums text-[#29382D] dark:text-[#F1EFE6]">
                {counts.students}
              </p>
              <p className="text-[11px] text-[#5A6B5E] dark:text-[#A8B6AB]">
                Students
              </p>
            </div>
            <div className="rounded-lg border border-[#49664B]/14 dark:border-[#8FA98E]/16 bg-[#F7F5EC]/65 dark:bg-[#131915]/70 py-3 px-2">
              <p className="font-mono text-lg font-semibold tabular-nums text-[#29382D] dark:text-[#F1EFE6]">
                {counts.attendance}
              </p>
              <p className="text-[11px] text-[#5A6B5E] dark:text-[#A8B6AB]">
                Attendance
              </p>
            </div>
            <div className="rounded-lg border border-[#49664B]/14 dark:border-[#8FA98E]/16 bg-[#F7F5EC]/65 dark:bg-[#131915]/70 py-3 px-2">
              <p className="font-mono text-lg font-semibold tabular-nums text-[#29382D] dark:text-[#F1EFE6]">
                {counts.grades}
              </p>
              <p className="text-[11px] text-[#5A6B5E] dark:text-[#A8B6AB]">
                Marks & Grades
              </p>
            </div>
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-lg border border-[#B9382C]/30 dark:border-[#E57368]/35 bg-[#FCECEB]/65 dark:bg-[#3B201E]/45 px-3.5 py-3 text-xs text-[#B9382C] dark:text-[#E57368]"
            >
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Export Section */}
          <div className="space-y-2.5">
            <h3 className="font-display text-sm font-semibold text-[#29382D] dark:text-[#F1EFE6]">
              1. Export Backup File
            </h3>
            <p className="text-xs text-[#5A6B5E] dark:text-[#A8B6AB] leading-relaxed">
              Download all Students, Attendance, Grades, Departments, and Semesters
              stored in this browser&apos;s IndexedDB as a portable JSON file.
            </p>
            <button
              type="button"
              disabled={Boolean(busyAction)}
              onClick={handleExportClick}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium bg-[#49664B] dark:bg-[#5E8260] text-[#FFFEF9] hover:bg-[#3B543D] dark:hover:bg-[#4F7051] disabled:opacity-55 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#789477]"
            >
              {busyAction === 'export' ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Download className="h-4 w-4" aria-hidden="true" />
              )}
              <span>Download JSON Backup</span>
            </button>
          </div>

          <hr className="border-[#49664B]/12 dark:border-[#8FA98E]/14" />

          {/* Import Section */}
          <div className="space-y-3">
            <h3 className="font-display text-sm font-semibold text-[#29382D] dark:text-[#F1EFE6]">
              2. Restore from JSON Backup
            </h3>
            <p className="text-xs text-[#5A6B5E] dark:text-[#A8B6AB] leading-relaxed">
              Upload a previously exported StudentHub JSON file to transfer records
              from AI Studio Preview to GitHub Pages (or another browser).
            </p>

            {/* Import Mode Segmented Control */}
            <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-[#E3EADF]/75 dark:bg-[#243028]">
              <button
                type="button"
                onClick={() => setImportMode('merge')}
                className={`py-1.5 px-2 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                  importMode === 'merge'
                    ? 'bg-[#FFFEF9] dark:bg-[#131915] text-[#29382D] dark:text-[#F1EFE6] shadow-xs'
                    : 'text-[#5A6B5E] dark:text-[#A8B6AB] hover:text-[#29382D] dark:hover:text-[#F1EFE6]'
                }`}
              >
                Merge (Skip Duplicates)
              </button>
              <button
                type="button"
                onClick={() => setImportMode('replace')}
                className={`py-1.5 px-2 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                  importMode === 'replace'
                    ? 'bg-[#FFFEF9] dark:bg-[#131915] text-[#B9382C] dark:text-[#E57368] shadow-xs'
                    : 'text-[#5A6B5E] dark:text-[#A8B6AB] hover:text-[#29382D] dark:hover:text-[#F1EFE6]'
                }`}
              >
                Replace Existing Data
              </button>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleFileChange}
              className="hidden"
              aria-label="Select StudentHub JSON backup file"
            />

            <button
              type="button"
              disabled={Boolean(busyAction)}
              onClick={() => fileInputRef.current?.click()}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium bg-[#E3EADF] dark:bg-[#243028] text-[#29382D] dark:text-[#F1EFE6] hover:bg-[#D5E1CE] dark:hover:bg-[#2E3D33] disabled:opacity-55 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#789477]"
            >
              {busyAction === 'import' ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Upload
                  className="h-4 w-4 text-[#49664B] dark:text-[#A8C4A7]"
                  aria-hidden="true"
                />
              )}
              <span>
                {busyAction === 'import'
                  ? 'Restoring into IndexedDB...'
                  : 'Select JSON Backup File'}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
