import {
  CalendarCheck,
  Database,
  LayoutDashboard,
  LogOut,
  Moon,
  Sun,
  UserPlus,
  Users,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { ComponentType } from 'react';
import type { AuthSession } from './LoginView';

export type NavView = 'dashboard' | 'records' | 'attendance' | 'add';

interface SidebarProps {
  activeView: NavView;
  onNavigate: (view: NavView) => void;
  totalStudents: number;
  lowAttendanceCount: number;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onOpenBackup: () => void;
  session?: AuthSession | null;
  onLogout?: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: Array<{
  id: NavView;
  label: string;
  icon: ComponentType<{ className?: string }>;
}> = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'records', label: 'Student Records', icon: Users },
  { id: 'attendance', label: 'Attendance', icon: CalendarCheck },
  { id: 'add', label: 'Add Student', icon: UserPlus },
];

const AMC_EMBLEM_SRC = `${import.meta.env.BASE_URL}assets/aistudio/AMC_Education_Emblem_26fff25e.png`;

export function Sidebar({
  activeView,
  onNavigate,
  totalStudents,
  lowAttendanceCount,
  isDarkMode,
  onToggleDarkMode,
  soundEnabled,
  onToggleSound,
  onOpenBackup,
  session,
  onLogout,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const handleSelect = (view: NavView) => {
    onNavigate(view);
    onCloseMobile();
  };

  const navContent = (
    <div className="flex h-full flex-col bg-[#FFFEF9] dark:bg-[#1B231E] border-r border-[#49664B]/15 dark:border-[#8FA98E]/16">
      {/* Brand Lockup */}
      <div className="flex items-center justify-between px-6 h-16 border-b border-[#49664B]/12 dark:border-[#8FA98E]/14 shrink-0">
        <button
          type="button"
          onClick={() => handleSelect('dashboard')}
          className="flex items-center gap-3 text-left group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#789477] rounded-lg"
        >
          <img
            src={AMC_EMBLEM_SRC}
            alt="AMC Education Logo"
            className="h-10 w-10 object-contain rounded-lg shrink-0 shadow-[0_1px_3px_rgba(41,56,45,0.14)]"
          />
          <div className="min-w-0">
            <span className="block font-display text-[17px] font-bold tracking-tight text-[#29382D] dark:text-[#F1EFE6] leading-tight whitespace-nowrap">
              StudentHub
            </span>
            <span className="block text-[11px] text-[#5A6B5E] dark:text-[#A8B6AB] leading-tight truncate">
              AMC Engineering College
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="lg:hidden flex h-9 w-9 items-center justify-center rounded-lg text-[#5A6B5E] dark:text-[#A8B6AB] hover:bg-[#E3EADF]/70 dark:hover:bg-[#243028] hover:text-[#29382D] dark:hover:text-[#F1EFE6] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#789477]"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Primary Navigation */}
      <nav aria-label="Main Navigation" className="flex-1 px-4 py-6 space-y-1.5">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors duration-150 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#789477] ${
                isActive
                  ? 'bg-[#E3EADF] dark:bg-[#26342B] text-[#29382D] dark:text-[#F1EFE6] font-semibold'
                  : 'text-[#5A6B5E] dark:text-[#A8B6AB] hover:bg-[#E3EADF]/50 dark:hover:bg-[#243028]/70 hover:text-[#29382D] dark:hover:text-[#F1EFE6]'
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <Icon
                  className={`h-[18px] w-[18px] shrink-0 ${
                    isActive
                      ? 'text-[#49664B] dark:text-[#A8C4A7]'
                      : 'text-[#789477] dark:text-[#86A385]'
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </span>

              {item.id === 'records' && (
                <span className="font-mono text-xs tabular-nums text-[#49664B] dark:text-[#A8C4A7]">
                  {totalStudents}
                </span>
              )}

              {item.id === 'attendance' && lowAttendanceCount > 0 && (
                <span
                  className="font-mono text-xs font-semibold tabular-nums text-[#B9382C] dark:text-[#E57368]"
                  title={`${lowAttendanceCount} student(s) below 75% attendance`}
                >
                  {lowAttendanceCount} low
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Backup, Theme Toggle & Quiet Academic Footer */}
      <div className="px-4 py-4 border-t border-[#49664B]/12 dark:border-[#8FA98E]/14 space-y-2.5">
        <button
          type="button"
          onClick={() => {
            onCloseMobile();
            onOpenBackup();
          }}
          className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-xs font-medium text-[#29382D] dark:text-[#F1EFE6] bg-[#F7F5EC] dark:bg-[#131915] border border-[#49664B]/15 dark:border-[#8FA98E]/18 hover:bg-[#E3EADF]/60 dark:hover:bg-[#243028] transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#789477]"
        >
          <span className="flex items-center gap-2">
            <Database
              className="h-3.5 w-3.5 text-[#49664B] dark:text-[#94B293]"
              aria-hidden="true"
            />
            <span>Backup & Restore</span>
          </span>
          <span className="text-[11px] font-mono text-[#5A6B5E] dark:text-[#A8B6AB]">
            JSON
          </span>
        </button>

        <button
          type="button"
          onClick={onToggleDarkMode}
          className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-xs font-medium text-[#29382D] dark:text-[#F1EFE6] bg-[#F7F5EC] dark:bg-[#131915] border border-[#49664B]/15 dark:border-[#8FA98E]/18 hover:bg-[#E3EADF]/60 dark:hover:bg-[#243028] transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#789477]"
        >
          <span className="flex items-center gap-2">
            {isDarkMode ? (
              <Sun className="h-3.5 w-3.5 text-[#94B293]" aria-hidden="true" />
            ) : (
              <Moon className="h-3.5 w-3.5 text-[#49664B]" aria-hidden="true" />
            )}
            <span>{isDarkMode ? 'Light Cream Mode' : 'Dark Sage Mode'}</span>
          </span>
          <span className="text-[11px] text-[#5A6B5E] dark:text-[#A8B6AB]">Switch</span>
        </button>

        <button
          type="button"
          onClick={onToggleSound}
          aria-pressed={soundEnabled}
          className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-xs font-medium text-[#29382D] dark:text-[#F1EFE6] bg-[#F7F5EC] dark:bg-[#131915] border border-[#49664B]/15 dark:border-[#8FA98E]/18 hover:bg-[#E3EADF]/60 dark:hover:bg-[#243028] transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#789477]"
        >
          <span className="flex items-center gap-2">
            {soundEnabled ? (
              <Volume2
                className="h-3.5 w-3.5 text-[#49664B] dark:text-[#94B293]"
                aria-hidden="true"
              />
            ) : (
              <VolumeX
                className="h-3.5 w-3.5 text-[#5A6B5E] dark:text-[#A8B6AB]"
                aria-hidden="true"
              />
            )}
            <span>Sound Effects</span>
          </span>
          <span className="text-[11px] font-mono text-[#5A6B5E] dark:text-[#A8B6AB]">
            {soundEnabled ? 'On' : 'Muted'}
          </span>
        </button>

        {session && onLogout && (
          <div className="flex items-center justify-between gap-2 px-2 pt-1">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[#29382D] dark:text-[#F1EFE6] truncate">
                {session.identifier}
              </p>
              <p className="text-[11px] text-[#5A6B5E] dark:text-[#A8B6AB]">
                {session.role} · AMC Portal
              </p>
            </div>
            <button
              type="button"
              onClick={onLogout}
              aria-label="Sign out to login page"
              title="Sign Out"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#5A6B5E] dark:text-[#A8B6AB] hover:text-[#B9382C] dark:hover:text-[#E57368] hover:bg-[#FCECEB]/70 dark:hover:bg-[#3B201E]/60 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#789477]"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Logout</span>
            </button>
          </div>
        )}

        <div className="px-2 text-xs text-[#5A6B5E] dark:text-[#A8B6AB]">
          <p className="font-medium text-[#29382D] dark:text-[#F1EFE6]">
            AMC Engineering College · NAAC A+
          </p>
          <p className="mt-0.5 leading-relaxed">
            Bannerghatta Rd, Bengaluru · VTU Affiliated · IndexedDB Storage
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block lg:w-64 lg:shrink-0 lg:fixed lg:inset-y-0 lg:left-0 z-20">
        {navContent}
      </aside>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 lg:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <div
            className="fixed inset-0 bg-[#29382D]/35 dark:bg-black/60 backdrop-blur-[1px] transition-opacity"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative w-72 max-w-[82vw] h-full z-10 shadow-xl">
            {navContent}
          </div>
        </div>
      )}
    </>
  );
}
