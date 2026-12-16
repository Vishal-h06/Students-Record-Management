import { BookOpen, RotateCcw, SearchX, Upload, UserPlus, Users } from 'lucide-react';

interface EmptyStateProps {
  variant: 'no-records' | 'no-matches';
  onAddStudent?: () => void;
  onImportBackup?: () => void;
  onLoadSampleStudents?: () => void;
  onClearFilters?: () => void;
  searchQuery?: string;
  selectedDepartment?: string;
}

export function EmptyState({
  variant,
  onAddStudent,
  onImportBackup,
  onLoadSampleStudents,
  onClearFilters,
  searchQuery,
  selectedDepartment,
}: EmptyStateProps) {
  if (variant === 'no-matches') {
    const filterSummary = [
      searchQuery?.trim() ? `"${searchQuery.trim()}"` : null,
      selectedDepartment && selectedDepartment !== 'ALL'
        ? `${selectedDepartment} branch`
        : null,
    ]
      .filter(Boolean)
      .join(' in ');

    return (
      <div className="bg-[#FFFEF9] dark:bg-[#1B231E] border border-[#49664B]/15 dark:border-[#8FA98E]/16 rounded-xl px-6 py-14 text-center shadow-[0_1px_2px_rgba(41,56,45,0.04)]">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#E3EADF] dark:bg-[#26342B] text-[#49664B] dark:text-[#A8C4A7]">
          <SearchX className="h-6 w-6" aria-hidden="true" />
        </div>
        <h3 className="mt-4 font-display text-lg font-semibold text-[#29382D] dark:text-[#F1EFE6]">
          No matching student records
        </h3>
        <p className="mt-1.5 max-w-md mx-auto text-sm text-[#5A6B5E] dark:text-[#A8B6AB] leading-relaxed">
          We couldn&apos;t find any student matching{' '}
          <span className="font-medium text-[#29382D] dark:text-[#F1EFE6]">
            {filterSummary || 'your filters'}
          </span>
          . Try a different name, USN, email, or department filter.
        </p>
        {onClearFilters && (
          <div className="mt-6 flex items-center justify-center">
            <button
              type="button"
              onClick={onClearFilters}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium bg-[#FFFEF9] dark:bg-[#131915] text-[#29382D] dark:text-[#F1EFE6] border border-[#49664B]/25 dark:border-[#8FA98E]/25 hover:bg-[#E3EADF]/60 dark:hover:bg-[#243028] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#789477]"
            >
              <RotateCcw
                className="h-4 w-4 text-[#49664B] dark:text-[#A8C4A7]"
                aria-hidden="true"
              />
              Clear Search & Filters
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="bg-[#FFFEF9] dark:bg-[#1B231E] border border-[#49664B]/15 dark:border-[#8FA98E]/16 rounded-xl px-6 py-14 sm:px-10 text-center shadow-[0_1px_2px_rgba(41,56,45,0.04)]">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E3EADF] dark:bg-[#26342B] text-[#49664B] dark:text-[#A8C4A7]">
        <BookOpen className="h-7 w-7" aria-hidden="true" />
      </div>

      <h3 className="mt-5 font-display text-xl font-semibold text-[#29382D] dark:text-[#F1EFE6]">
        No student records saved yet
      </h3>
      <p className="mt-2 max-w-lg mx-auto text-sm text-[#5A6B5E] dark:text-[#A8B6AB] leading-relaxed">
        Add your first student record to save it permanently in your browser&apos;s IndexedDB
        database — or import a StudentHub JSON backup file to restore existing records from
        another browser or origin.
      </p>

      <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
        {onAddStudent && (
          <button
            type="button"
            onClick={onAddStudent}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium bg-[#49664B] dark:bg-[#5E8260] text-[#FFFEF9] hover:bg-[#3B543D] dark:hover:bg-[#4F7051] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#789477] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FFFEF9] dark:focus-visible:ring-offset-[#1B231E]"
          >
            <UserPlus className="h-4 w-4" aria-hidden="true" />
            Add First Student
          </button>
        )}
        {onLoadSampleStudents && (
          <button
            type="button"
            onClick={onLoadSampleStudents}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium border border-[#49664B]/22 dark:border-[#8FA98E]/25 bg-[#FFFEF9] dark:bg-[#131915] text-[#29382D] dark:text-[#F1EFE6] hover:bg-[#E3EADF]/60 dark:hover:bg-[#243028] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#789477] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FFFEF9] dark:focus-visible:ring-offset-[#1B231E]"
          >
            <Users
              className="h-4 w-4 text-[#49664B] dark:text-[#A8C4A7]"
              aria-hidden="true"
            />
            Load 10 Sample Students
          </button>
        )}
        {onImportBackup && (
          <button
            type="button"
            onClick={onImportBackup}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium bg-[#E3EADF] dark:bg-[#243028] text-[#29382D] dark:text-[#F1EFE6] hover:bg-[#D5E1CE] dark:hover:bg-[#2E3D33] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#789477] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FFFEF9] dark:focus-visible:ring-offset-[#1B231E]"
          >
            <Upload
              className="h-4 w-4 text-[#49664B] dark:text-[#A8C4A7]"
              aria-hidden="true"
            />
            Import JSON Backup
          </button>
        )}
      </div>
    </div>
  );
}
