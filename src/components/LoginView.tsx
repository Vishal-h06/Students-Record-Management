import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  LogIn,
  Moon,
  Sun,
  User,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import { soundEngine } from '../utils/soundEngine';

export type UserRole = 'Admin' | 'Faculty' | 'Student';

export interface AuthSession {
  role: UserRole;
  identifier: string;
  rememberMe: boolean;
}

interface LoginViewProps {
  onLogin: (session: AuthSession) => void;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  initialRemembered?: { role: UserRole; identifier: string } | null;
}

const ROLES: readonly UserRole[] = ['Admin', 'Faculty', 'Student'] as const;

const ROLE_PLACEHOLDERS: Record<UserRole, string> = {
  Admin: 'e.g., admin@amcec.edu.in',
  Faculty: 'e.g., faculty.cse@amcec.edu.in',
  Student: 'e.g., 1AM23CS014',
};

const CAMPUS_BANNER_SRC = `${import.meta.env.BASE_URL}assets/aistudio/Serene_Buddha_Statue_on_Campus_330438fe.png`;
const AMC_EMBLEM_SRC = `${import.meta.env.BASE_URL}assets/aistudio/AMC_Education_Emblem_26fff25e.png`;

export function LoginView({
  onLogin,
  isDarkMode,
  onToggleDarkMode,
  soundEnabled,
  onToggleSound,
  initialRemembered,
}: LoginViewProps) {
  const [role, setRole] = useState<UserRole>(initialRemembered?.role ?? 'Admin');
  const [identifier, setIdentifier] = useState<string>(
    initialRemembered?.identifier ?? ''
  );
  const [password, setPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [rememberMe, setRememberMe] = useState<boolean>(Boolean(initialRemembered));
  const [errors, setErrors] = useState<{ identifier?: string; password?: string }>({});

  // Forgot Password inline dialog state
  const [forgotOpen, setForgotOpen] = useState<boolean>(false);
  const [resetIdentifier, setResetIdentifier] = useState<string>('');
  const [resetError, setResetError] = useState<string>('');
  const [resetSent, setResetSent] = useState<boolean>(false);

  useEffect(() => {
    if (!forgotOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setForgotOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [forgotOpen]);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const nextErrors: { identifier?: string; password?: string } = {};

    const trimmedId = identifier.trim();
    if (!trimmedId) {
      nextErrors.identifier =
        role === 'Student'
          ? 'Please enter your USN / Roll Number.'
          : 'Please enter your Username or College Email.';
    }

    if (!password) {
      nextErrors.password = 'Please enter your password.';
    } else if (password.length < 4) {
      nextErrors.password = 'Password must be at least 4 characters.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      soundEngine.playError();
      return;
    }

    setErrors({});
    onLogin({
      role,
      identifier: role === 'Student' ? trimmedId.toUpperCase() : trimmedId,
      rememberMe,
    });
  };

  const handleOpenForgot = () => {
    setResetIdentifier(identifier);
    setResetError('');
    setResetSent(false);
    setForgotOpen(true);
  };

  const handleForgotSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!resetIdentifier.trim()) {
      setResetError('Enter your registered Username, USN, or AMC email address.');
      soundEngine.playError();
      return;
    }
    setResetError('');
    setResetSent(true);
    soundEngine.playSuccess();
  };

  const inputBase =
    'w-full rounded-lg border bg-[#FFFEF9] dark:bg-[#131915] pl-10 pr-3.5 py-2.5 text-sm text-[#29382D] dark:text-[#F1EFE6] placeholder:text-[#5A6B5E]/60 dark:placeholder:text-[#A8B6AB]/45 transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-[#789477]/40 focus:border-[#49664B] dark:focus:border-[#8FA98E]';
  const normalBorder =
    'border-[#49664B]/22 dark:border-[#8FA98E]/25 hover:border-[#49664B]/40 dark:hover:border-[#8FA98E]/45';
  const errorBorder =
    'border-[#B9382C] dark:border-[#E57368] focus:border-[#B9382C] focus:ring-[#B9382C]/25';

  return (
    <div className="min-h-screen w-full flex flex-col lg:flex-row bg-[#F7F5EC] dark:bg-[#131915] text-[#29382D] dark:text-[#F1EFE6]">
      {/* Left Section: 65% Campus Banner with Serene Buddha Statue */}
      <section
        aria-label="AMC Engineering College Campus"
        className="relative w-full lg:w-[65%] min-h-[300px] sm:min-h-[360px] lg:min-h-screen overflow-hidden flex flex-col justify-between bg-[#1D2B20]"
      >
        <img
          src={CAMPUS_BANNER_SRC}
          alt="AMC Engineering College campus featuring the serene Buddha statue and main academic building"
          className="absolute inset-0 h-full w-full object-cover object-[42%_center]"
        />

        {/* Subtle Top & Bottom Scrim Preserving Natural Campus & Statue Colors */}
        <div
          className="absolute inset-0 bg-gradient-to-b from-[#101B13]/70 via-[#101B13]/15 to-[#101B13]/82"
          aria-hidden="true"
        />

        {/* Top Institutional Title */}
        <div className="relative z-10 p-6 sm:p-10 lg:p-12">
          <p className="font-display text-sm sm:text-base font-bold tracking-[0.12em] text-[#FFFEF9] drop-shadow-sm">
            AMC ENGINEERING COLLEGE
          </p>
          <p className="mt-1 text-xs sm:text-sm font-medium text-[#E3EADF] drop-shadow-sm">
            Student Record Management System
          </p>
        </div>

        {/* Bottom Welcome Statement */}
        <div className="relative z-10 p-6 sm:p-10 lg:p-12 max-w-2xl">
          <h1 className="font-display text-2xl sm:text-4xl lg:text-[40px] font-bold tracking-tight text-[#FFFEF9] leading-[1.15] drop-shadow-sm">
            Welcome to AMC Engineering College
          </h1>
          <p className="mt-2.5 text-sm sm:text-base lg:text-lg text-[#E3EADF] font-medium leading-relaxed drop-shadow-sm">
            Empowering Education Through Technology
          </p>
          <p className="mt-3 text-xs sm:text-sm text-[#D6E2D1] font-normal leading-relaxed drop-shadow-sm">
            18th KM Bannerghatta Road, Bengaluru · Est. 1999 · Affiliated to VTU, Belagavi · NAAC A+ Accredited
          </p>
        </div>
      </section>

      {/* Right Section: 35% Login Panel in Sage Green + Cream Theme */}
      <section
        aria-label="Account Sign In"
        className="relative w-full lg:w-[35%] flex-1 flex flex-col justify-between bg-[#FFFEF9] dark:bg-[#1B231E] lg:border-l border-[#49664B]/15 dark:border-[#8FA98E]/16 px-6 py-8 sm:px-10 lg:px-10"
      >
        {/* Top-Right Sound & Theme Switches */}
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
            title={soundEnabled ? 'Mute Sound Effects' : 'Enable Sound Effects'}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#49664B]/20 dark:border-[#8FA98E]/22 bg-[#F7F5EC] dark:bg-[#131915] text-[#49664B] dark:text-[#A8C4A7] hover:bg-[#E3EADF] dark:hover:bg-[#243028] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#789477]"
          >
            {soundEnabled ? (
              <Volume2 className="h-4 w-4" aria-hidden="true" />
            ) : (
              <VolumeX className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={onToggleDarkMode}
            aria-label={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#49664B]/20 dark:border-[#8FA98E]/22 bg-[#F7F5EC] dark:bg-[#131915] text-[#49664B] dark:text-[#A8C4A7] hover:bg-[#E3EADF] dark:hover:bg-[#243028] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#789477]"
          >
            {isDarkMode ? (
              <Sun className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>

        {/* Centered Login Form */}
        <div className="w-full max-w-sm mx-auto my-auto py-6">
          {/* Official AMC Education Emblem (Original Proportions Preserved) */}
          <div className="flex justify-center">
            <img
              src={AMC_EMBLEM_SRC}
              alt="AMC Education Emblem"
              className="h-24 w-auto object-contain rounded-xl shadow-[0_2px_8px_rgba(41,56,45,0.12)]"
            />
          </div>

          <div className="mt-5 text-center">
            <h2 className="font-display text-2xl font-bold tracking-tight text-[#29382D] dark:text-[#F1EFE6]">
              Welcome Back!
            </h2>
            <p className="mt-1 text-sm text-[#5A6B5E] dark:text-[#A8B6AB]">
              Sign in to the StudentHub academic portal
            </p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="mt-7 space-y-5">
            {/* Role Selector: Admin / Faculty / Student */}
            <div>
              <span className="block text-xs font-medium text-[#5A6B5E] dark:text-[#A8B6AB] mb-2">
                Select Role
              </span>
              <div
                role="radiogroup"
                aria-label="Select login role"
                className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-[#E3EADF]/80 dark:bg-[#243028]"
              >
                {ROLES.map((item) => {
                  const isSelected = role === item;
                  return (
                    <button
                      key={item}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() => {
                        setRole(item);
                        soundEngine.playClick();
                        if (errors.identifier) {
                          setErrors((prev) => ({ ...prev, identifier: undefined }));
                        }
                      }}
                      className={`py-2 px-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#789477] ${
                        isSelected
                          ? 'bg-[#49664B] dark:bg-[#5E8260] text-[#FFFEF9] shadow-xs'
                          : 'text-[#29382D] dark:text-[#C5D1C7] hover:bg-[#FFFEF9]/70 dark:hover:bg-[#1B231E]/70'
                      }`}
                    >
                      {item}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Username / USN */}
            <div>
              <label
                htmlFor="login-identifier"
                className="block text-sm font-medium text-[#29382D] dark:text-[#F1EFE6] mb-1.5"
              >
                Username / USN
              </label>
              <div className="relative">
                <User
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#789477] dark:text-[#94B293]"
                  aria-hidden="true"
                />
                <input
                  id="login-identifier"
                  type="text"
                  value={identifier}
                  onChange={(e) => {
                    setIdentifier(e.target.value);
                    if (errors.identifier) {
                      setErrors((prev) => ({ ...prev, identifier: undefined }));
                    }
                  }}
                  placeholder={ROLE_PLACEHOLDERS[role]}
                  autoComplete="username"
                  aria-invalid={Boolean(errors.identifier)}
                  className={`${inputBase} ${
                    role === 'Student' ? 'font-mono' : ''
                  } ${errors.identifier ? errorBorder : normalBorder}`}
                />
              </div>
              {errors.identifier && (
                <p
                  className="mt-1.5 flex items-center gap-1.5 text-xs text-[#B9382C] dark:text-[#E57368]"
                  role="alert"
                >
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{errors.identifier}</span>
                </p>
              )}
            </div>

            {/* Password with Show Password Toggle */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="login-password"
                  className="block text-sm font-medium text-[#29382D] dark:text-[#F1EFE6]"
                >
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#49664B] dark:text-[#94B293] hover:text-[#29382D] dark:hover:text-[#F1EFE6] transition-colors whitespace-nowrap"
                >
                  {showPassword ? (
                    <>
                      <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Hide Password</span>
                    </>
                  ) : (
                    <>
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Show Password</span>
                    </>
                  )}
                </button>
              </div>
              <div className="relative">
                <Lock
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#789477] dark:text-[#94B293]"
                  aria-hidden="true"
                />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password) {
                      setErrors((prev) => ({ ...prev, password: undefined }));
                    }
                  }}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  aria-invalid={Boolean(errors.password)}
                  className={`${inputBase} pr-10 ${
                    errors.password ? errorBorder : normalBorder
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded text-[#5A6B5E] dark:text-[#A8B6AB] hover:text-[#29382D] dark:hover:text-[#F1EFE6] transition-colors"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p
                  className="mt-1.5 flex items-center gap-1.5 text-xs text-[#B9382C] dark:text-[#E57368]"
                  role="alert"
                >
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{errors.password}</span>
                </p>
              )}
            </div>

            {/* Remember Me & Forgot Password */}
            <div className="flex items-center justify-between gap-2 text-xs">
              <label className="inline-flex items-center gap-2 cursor-pointer text-[#29382D] dark:text-[#F1EFE6] select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 rounded border-[#49664B]/30 accent-[#49664B] focus:ring-2 focus:ring-[#789477]"
                />
                <span>Remember Me</span>
              </label>

              <button
                type="button"
                onClick={handleOpenForgot}
                className="font-medium text-[#49664B] dark:text-[#94B293] hover:text-[#29382D] dark:hover:text-[#F1EFE6] hover:underline underline-offset-2 transition-colors whitespace-nowrap"
              >
                Forgot Password?
              </button>
            </div>

            {/* Login Button */}
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold bg-[#49664B] dark:bg-[#5E8260] text-[#FFFEF9] hover:bg-[#3B543D] dark:hover:bg-[#4F7051] transition-colors shadow-[0_1px_2px_rgba(41,56,45,0.12)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#789477] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FFFEF9] dark:focus-visible:ring-offset-[#1B231E]"
            >
              <LogIn className="h-4 w-4" aria-hidden="true" />
              <span>Login as {role}</span>
            </button>
          </form>
        </div>

        {/* Quiet Institutional Footer */}
        <footer className="text-center text-xs text-[#5A6B5E] dark:text-[#A8B6AB] pt-4 border-t border-[#49664B]/10 dark:border-[#8FA98E]/12 leading-relaxed">
          AMC Engineering College, Kalkere, Bengaluru 560083 · www.amcec.edu.in
        </footer>
      </section>

      {/* Forgot Password Modal */}
      {forgotOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="forgot-password-title"
        >
          <div
            className="fixed inset-0 bg-[#29382D]/45 dark:bg-black/65 backdrop-blur-[1px]"
            onClick={() => setForgotOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 w-full max-w-md bg-[#FFFEF9] dark:bg-[#1B231E] border border-[#49664B]/20 dark:border-[#8FA98E]/20 rounded-xl shadow-2xl p-6">
            <div className="flex items-center justify-between gap-3">
              <h3
                id="forgot-password-title"
                className="font-display text-lg font-semibold text-[#29382D] dark:text-[#F1EFE6]"
              >
                Reset Portal Password
              </h3>
              <button
                type="button"
                onClick={() => setForgotOpen(false)}
                aria-label="Close password reset dialog"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-[#5A6B5E] dark:text-[#A8B6AB] hover:bg-[#E3EADF]/70 dark:hover:bg-[#243028]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {resetSent ? (
              <div className="mt-4 space-y-4">
                <div className="flex items-start gap-3 rounded-lg bg-[#E3EADF]/65 dark:bg-[#243028] p-3.5 text-sm text-[#29382D] dark:text-[#F1EFE6]">
                  <CheckCircle2
                    className="h-5 w-5 text-[#49664B] dark:text-[#94B293] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <p className="leading-relaxed">
                    Recovery instructions have been recorded for{' '}
                    <span className="font-semibold">{resetIdentifier}</span>. Please contact
                    the AMC Engineering College IT Helpdesk (ithelpdesk@amcec.edu.in) if you need
                    immediate portal access.
                  </p>
                </div>
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => setForgotOpen(false)}
                    className="px-4 py-2 rounded-lg text-sm font-medium bg-[#49664B] dark:bg-[#5E8260] text-[#FFFEF9] hover:bg-[#3B543D] dark:hover:bg-[#4F7051] transition-colors"
                  >
                    Return to Login
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleForgotSubmit} noValidate className="mt-4 space-y-4">
                <p className="text-sm text-[#5A6B5E] dark:text-[#A8B6AB] leading-relaxed">
                  Enter your AMC Username, USN, or college email address to request a password
                  reset link.
                </p>
                <div>
                  <label
                    htmlFor="reset-identifier"
                    className="block text-sm font-medium text-[#29382D] dark:text-[#F1EFE6] mb-1.5"
                  >
                    Username / USN / Email
                  </label>
                  <input
                    id="reset-identifier"
                    type="text"
                    value={resetIdentifier}
                    onChange={(e) => {
                      setResetIdentifier(e.target.value);
                      if (resetError) setResetError('');
                    }}
                    placeholder="e.g., 1AM23CS014 or admin@amcec.edu.in"
                    className={`w-full rounded-lg border bg-[#FFFEF9] dark:bg-[#131915] px-3.5 py-2.5 text-sm text-[#29382D] dark:text-[#F1EFE6] focus:outline-none focus:ring-2 focus:ring-[#789477]/40 focus:border-[#49664B] ${
                      resetError ? errorBorder : normalBorder
                    }`}
                  />
                  {resetError && (
                    <p className="mt-1.5 text-xs text-[#B9382C] dark:text-[#E57368]">
                      {resetError}
                    </p>
                  )}
                </div>
                <div className="flex items-center justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setForgotOpen(false)}
                    className="px-4 py-2 rounded-lg text-sm font-medium text-[#5A6B5E] dark:text-[#A8B6AB] hover:bg-[#E3EADF]/60 dark:hover:bg-[#243028] transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg text-sm font-medium bg-[#49664B] dark:bg-[#5E8260] text-[#FFFEF9] hover:bg-[#3B543D] dark:hover:bg-[#4F7051] transition-colors"
                  >
                    Send Reset Request
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
