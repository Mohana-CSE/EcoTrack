import React, { useState } from 'react';
import {
  ArrowRight,
  Eye,
  EyeOff,
  GraduationCap,
  KeyRound,
  LogOut,
  Mail,
  MailCheck,
  RefreshCw,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import { useEcoTrack } from '../context/EcoTrackContext';
import { ASSETS } from '../lib/assets';
import { DEPARTMENTS, YEAR_LEVELS } from '../lib/campusData';
import { Avatar } from '../components/Avatar';
import { BrandLogo } from '../components/BrandLogo';

export function AuthPage() {
  const {
    navigate,
    isAuthenticated,
    isFacultyAdmin,
    activeDisplayName,
    activeDepartment,
    activeYearLevel,
    activeAvatarUrl,
    firebaseUser,
    signInWithGoogle,
    signInWithEmail,
    registerStudentWithEmail,
    sendPhoneOtp,
    verifyPhoneOtp,
    resetPhoneOtp,
    phoneOtpSent,
    phoneOtpTarget,
    sendEmailSignInLink,
    completeEmailSignInLink,
    resetEmailLink,
    emailLinkSent,
    emailLinkTarget,
    emailLinkPending,
    sendPasswordReset,
    resendVerificationEmail,
    refreshEmailVerification,
    signOut,
    authBusy,
    authError,
    clearAuthError,
  } = useEcoTrack();

  const [roleTab, setRoleTab] = useState<'student' | 'admin'>('student');
  const [authMethod, setAuthMethod] = useState<'email-link' | 'otp' | 'password'>(
    emailLinkPending ? 'email-link' : 'email-link',
  );
  const [studentMode, setStudentMode] = useState<'signin' | 'signup'>('signin');

  // Passwordless Email Link fields
  const [linkEmail, setLinkEmail] = useState('');
  const [linkName, setLinkName] = useState('');
  const [confirmLinkEmail, setConfirmLinkEmail] = useState('');

  // Phone OTP fields
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [otpName, setOtpName] = useState('');

  // Email & Password fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fullName, setFullName] = useState('');
  const [department, setDepartment] = useState<string>(DEPARTMENTS[0]);
  const [yearLevel, setYearLevel] = useState<string>(YEAR_LEVELS[2]);

  const handleRoleSwitch = (next: 'student' | 'admin') => {
    setRoleTab(next);
    clearAuthError();
  };

  const handleMethodSwitch = (next: 'email-link' | 'otp' | 'password') => {
    setAuthMethod(next);
    clearAuthError();
  };

  const handleStudentModeSwitch = (next: 'signin' | 'signup') => {
    setStudentMode(next);
    clearAuthError();
  };

  const handleSendEmailLink = (e: React.FormEvent) => {
    e.preventDefault();
    void sendEmailSignInLink(linkEmail, {
      loginRole: 'student',
      displayName: linkName.trim() || undefined,
    });
  };

  const handleConfirmEmailLink = (e: React.FormEvent) => {
    e.preventDefault();
    void completeEmailSignInLink(confirmLinkEmail);
  };

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    void sendPhoneOtp(phoneNumber, 'ecotrack-recaptcha-container', {
      loginRole: 'student',
      displayName: otpName.trim() || undefined,
    });
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    void verifyPhoneOtp(otpCode);
  };

  const handleResendOtp = () => {
    void sendPhoneOtp(phoneOtpTarget || phoneNumber, 'ecotrack-recaptcha-container', {
      loginRole: 'student',
      displayName: otpName.trim() || undefined,
    });
  };

  const handleStudentEmailSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (studentMode === 'signin') {
      void signInWithEmail(email, password);
    } else {
      void registerStudentWithEmail({
        displayName: fullName,
        email,
        password,
        department,
        yearLevel,
      });
    }
  };

  const handleForgotPassword = () => {
    void sendPasswordReset(email);
  };

  const handleAdminLogin = () => {
    clearAuthError();
    void signInWithGoogle({ loginRole: 'admin' });
  };

  const isPhoneUser = Boolean(firebaseUser?.phoneNumber && !firebaseUser?.email);
  const needsEmailVerification = Boolean(firebaseUser && !isPhoneUser && !firebaseUser.emailVerified);

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface">
      {/* Left Vibrant Showcase Panel */}
      <aside className="lg:col-span-6 relative bg-gradient-to-br from-deep-forest via-[#0D4F6C] to-emerald text-pure-white p-8 flex flex-col justify-between overflow-hidden min-h-[290px] lg:min-h-screen">
        <img
          src={ASSETS.authBotanical}
          alt="Botanical illustration of a sustainable green university campus"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-30 mix-blend-luminosity"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-deep-forest/95 via-deep-forest/55 to-transparent" />

        <div className="relative z-10 flex items-center justify-between gap-4">
          <BrandLogo inverted onClick={() => navigate('landing')} />
          <span className="font-label text-[12px] font-semibold text-fresh-mint">
            Recycle · Save Energy · Earn Points
          </span>
        </div>

        <div className="relative z-10 max-w-md flex flex-col gap-4 mt-8">
          <h2 className="font-headline text-[28px] lg:text-[40px] leading-[1.15] tracking-[-0.8px] font-bold text-pure-white text-balance">
            Recycle smart, save electricity, earn verified points.
          </h2>
          <p className="font-body text-[16px] leading-[26px] text-fresh-mint">
            Verify with an instant email sign-in link, a 6-digit SMS OTP, or password—no Google login needed for students.
          </p>
          <div className="flex flex-wrap items-center gap-4 pt-2">
            <div className="rounded-[20px] bg-pure-white/12 border border-light-lime/45 px-4 py-3">
              <p className="font-headline text-[18px] font-semibold text-light-lime tabular-nums">
                18,450 kWh
              </p>
              <p className="font-body text-[12px] text-fresh-mint">Electricity Saved</p>
            </div>
            <div className="rounded-[20px] bg-pure-white/12 border border-fresh-mint/35 px-4 py-3">
              <p className="font-headline text-[18px] font-semibold text-fresh-mint tabular-nums">
                14,200+
              </p>
              <p className="font-body text-[12px] text-fresh-mint">Items Recycled</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Right Auth Form Panel */}
      <main className="lg:col-span-6 flex items-center justify-center p-6 sm:p-10 bg-light-surface dark:bg-dark-surface">
        <div className="w-full max-w-md bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-[28px] p-6 sm:p-8 shadow-sm flex flex-col gap-5">
          {isAuthenticated ? (
            <>
              <div className="flex flex-col gap-1">
                <h1 className="font-headline text-[26px] leading-[32px] tracking-[-0.4px] font-bold text-deep-forest dark:text-dark-on-surface">
                  Signed in as {isFacultyAdmin ? 'Admin' : 'Student'}
                </h1>
                <p className="font-body text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {isFacultyAdmin
                    ? 'Review recycling & electricity-saving proofs and award EcoPoints.'
                    : 'Your account is verified and ready to log recycling and electricity-saving actions.'}
                </p>
              </div>

              <div className="flex items-center gap-4 p-4 rounded-[20px] bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant">
                <Avatar name={activeDisplayName} src={activeAvatarUrl} sizeClass="w-12 h-12" />
                <div className="min-w-0 flex-1">
                  <p className="font-title text-[16px] font-semibold text-deep-forest dark:text-dark-on-surface truncate">
                    {activeDisplayName}
                  </p>
                  <p className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                    {firebaseUser?.email || firebaseUser?.phoneNumber}
                  </p>
                  <p className="font-body text-[12px] text-light-primary dark:text-dark-primary mt-0.5 truncate">
                    {isFacultyAdmin ? 'Admin Account' : `${activeDepartment} · ${activeYearLevel}`}
                  </p>
                </div>
              </div>

              {needsEmailVerification && (
                <div className="rounded-[16px] bg-light-tertiary-container dark:bg-dark-tertiary-container text-light-on-tertiary-container dark:text-dark-on-tertiary-container p-4 flex flex-col gap-3">
                  <div className="flex items-start gap-2.5">
                    <MailCheck className="w-5 h-5 shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <p className="font-label text-[13px] font-semibold">
                        Verify your student email
                      </p>
                      <p className="font-body text-[12px] leading-[18px] mt-0.5 opacity-90">
                        Open the verification link sent to {firebaseUser?.email} to enable cloud submissions and leaderboard points.
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={authBusy}
                      onClick={() => void resendVerificationEmail()}
                      className="px-3.5 py-1.5 rounded-full bg-light-tertiary text-pure-white font-label text-[12px] font-semibold hover:opacity-90 disabled:opacity-60 cursor-pointer"
                    >
                      Resend email
                    </button>
                    <button
                      type="button"
                      disabled={authBusy}
                      onClick={() => void refreshEmailVerification()}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-pure-white/85 text-solar-ink font-label text-[12px] font-semibold hover:bg-pure-white disabled:opacity-60 cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>I&apos;ve verified, refresh</span>
                    </button>
                  </div>
                </div>
              )}

              {authError && (
                <p
                  role="alert"
                  className="font-body text-[12px] leading-[18px] text-light-on-error-container bg-light-error-container px-3.5 py-2.5 rounded-[12px]"
                >
                  {authError}
                </p>
              )}

              <div className="flex flex-col gap-3">
                <button
                  type="button"
                  onClick={() => navigate(isFacultyAdmin ? 'my-impact' : 'dashboard')}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-[14px] font-semibold hover:bg-emerald active:scale-[0.98] transition-all shadow-sm cursor-pointer"
                >
                  <span>{isFacultyAdmin ? 'Open Verification Queue' : 'Go to Dashboard'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => void signOut()}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant text-deep-forest dark:text-dark-on-surface hover:bg-light-surface-container font-label text-[13px] font-semibold transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out / Switch Account</span>
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="flex flex-col gap-1">
                <h1 className="font-headline text-[26px] leading-[32px] tracking-[-0.4px] font-bold text-deep-forest dark:text-dark-on-surface">
                  {roleTab === 'student' ? 'Student Login' : 'Admin Login'}
                </h1>
                <p className="font-body text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {roleTab === 'student'
                    ? 'Sign in via Email Link, SMS OTP, or Password.'
                    : 'Sign in as a campus admin to verify submissions and award EcoPoints.'}
                </p>
              </div>

              {/* Role Switcher */}
              <div
                role="tablist"
                aria-label="Account role login"
                className="grid grid-cols-2 p-1 rounded-full bg-light-surface-container dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant gap-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={roleTab === 'student'}
                  onClick={() => handleRoleSwitch('student')}
                  className={`py-2 rounded-full font-label text-[13px] font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                    roleTab === 'student'
                      ? 'bg-light-primary text-light-on-primary shadow-sm'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-deep-forest'
                  }`}
                >
                  <GraduationCap className="w-4 h-4" />
                  <span>Student Login</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={roleTab === 'admin'}
                  onClick={() => handleRoleSwitch('admin')}
                  className={`py-2 rounded-full font-label text-[13px] font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                    roleTab === 'admin'
                      ? 'bg-deep-forest text-light-lime shadow-sm'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-deep-forest'
                  }`}
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Admin Login</span>
                </button>
              </div>

              {roleTab === 'student' ? (
                <div className="flex flex-col gap-4">
                  {/* Method Switcher: Email Link / Phone OTP / Password */}
                  <div
                    role="tablist"
                    aria-label="Student verification method"
                    className="grid grid-cols-3 p-1 rounded-[14px] bg-light-surface-container-low dark:bg-dark-surface-container-high gap-1"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={authMethod === 'email-link'}
                      onClick={() => handleMethodSwitch('email-link')}
                      className={`py-2 px-1 rounded-[10px] font-label text-[11px] font-semibold inline-flex items-center justify-center gap-1 transition-colors cursor-pointer whitespace-nowrap ${
                        authMethod === 'email-link'
                          ? 'bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-primary dark:text-dark-primary shadow-sm'
                          : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-deep-forest'
                      }`}
                    >
                      <MailCheck className="w-3.5 h-3.5 shrink-0" />
                      <span>Email Link</span>
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={authMethod === 'otp'}
                      onClick={() => handleMethodSwitch('otp')}
                      className={`py-2 px-1 rounded-[10px] font-label text-[11px] font-semibold inline-flex items-center justify-center gap-1 transition-colors cursor-pointer whitespace-nowrap ${
                        authMethod === 'otp'
                          ? 'bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-primary dark:text-dark-primary shadow-sm'
                          : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-deep-forest'
                      }`}
                    >
                      <Smartphone className="w-3.5 h-3.5 shrink-0" />
                      <span>Phone OTP</span>
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={authMethod === 'password'}
                      onClick={() => handleMethodSwitch('password')}
                      className={`py-2 px-1 rounded-[10px] font-label text-[11px] font-semibold inline-flex items-center justify-center gap-1 transition-colors cursor-pointer whitespace-nowrap ${
                        authMethod === 'password'
                          ? 'bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-primary dark:text-dark-primary shadow-sm'
                          : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-deep-forest'
                      }`}
                    >
                      <Mail className="w-3.5 h-3.5 shrink-0" />
                      <span>Password</span>
                    </button>
                  </div>

                  {authMethod === 'email-link' ? (
                    emailLinkPending ? (
                      <form onSubmit={handleConfirmEmailLink} className="flex flex-col gap-3.5">
                        <div className="rounded-[14px] bg-light-tertiary-container dark:bg-dark-tertiary-container text-light-on-tertiary-container dark:text-dark-on-tertiary-container px-4 py-3">
                          <p className="font-body text-[12px] leading-[18px]">
                            Confirm the student email address you used to request this sign-in link to finish verifying.
                          </p>
                        </div>
                        <label className="flex flex-col gap-1">
                          <span className="font-label text-[12px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                            Student email
                          </span>
                          <input
                            type="email"
                            required
                            autoComplete="email"
                            value={confirmLinkEmail}
                            onChange={(e) => setConfirmLinkEmail(e.target.value)}
                            placeholder="you@campus.edu"
                            className="w-full rounded-[12px] bg-light-surface-container-lowest dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant px-3.5 py-2.5 font-body text-[14px] text-light-on-surface dark:text-dark-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
                          />
                        </label>
                        {authError && (
                          <p
                            role="alert"
                            className="font-body text-[12px] leading-[18px] text-light-on-error-container bg-light-error-container px-3.5 py-2.5 rounded-[12px]"
                          >
                            {authError}
                          </p>
                        )}
                        <button
                          type="submit"
                          disabled={authBusy}
                          className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-full bg-light-primary text-light-on-primary font-label text-[14px] font-semibold hover:bg-emerald disabled:opacity-60 transition-colors cursor-pointer"
                        >
                          <MailCheck className="w-4 h-4" />
                          <span>{authBusy ? 'Verifying...' : 'Confirm & Sign In'}</span>
                        </button>
                      </form>
                    ) : emailLinkSent ? (
                      <div className="flex flex-col gap-4">
                        <div className="rounded-[16px] bg-light-secondary-container/75 dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container p-4 flex items-start gap-3">
                          <MailCheck className="w-5 h-5 shrink-0 mt-0.5" />
                          <div>
                            <p className="font-label text-[13px] font-semibold">
                              Check your inbox to sign in
                            </p>
                            <p className="font-body text-[12px] leading-[18px] mt-0.5">
                              We sent a one-time passwordless verification link to{' '}
                              <strong className="font-mono">{emailLinkTarget}</strong>. Click it to log straight into EcoTrack—no password required.
                            </p>
                          </div>
                        </div>
                        {authError && (
                          <p
                            role="alert"
                            className="font-body text-[12px] leading-[18px] text-light-on-error-container bg-light-error-container px-3.5 py-2.5 rounded-[12px]"
                          >
                            {authError}
                          </p>
                        )}
                        <div className="flex items-center justify-between text-[12px] font-body">
                          <button
                            type="button"
                            disabled={authBusy}
                            onClick={resetEmailLink}
                            className="text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-deep-forest hover:underline cursor-pointer"
                          >
                            Use a different email
                          </button>
                          <button
                            type="button"
                            disabled={authBusy}
                            onClick={() =>
                              void sendEmailSignInLink(emailLinkTarget || linkEmail, {
                                loginRole: 'student',
                                displayName: linkName.trim() || undefined,
                              })
                            }
                            className="font-semibold text-light-tertiary dark:text-dark-tertiary hover:underline cursor-pointer"
                          >
                            Resend link
                          </button>
                        </div>
                      </div>
                    ) : (
                      <form onSubmit={handleSendEmailLink} className="flex flex-col gap-3.5">
                        <label className="flex flex-col gap-1">
                          <span className="font-label text-[12px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                            Student name (optional)
                          </span>
                          <input
                            type="text"
                            maxLength={80}
                            value={linkName}
                            onChange={(e) => setLinkName(e.target.value)}
                            placeholder="e.g. Priya Sharma"
                            className="w-full rounded-[12px] bg-light-surface-container-lowest dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant px-3.5 py-2.5 font-body text-[14px] text-light-on-surface dark:text-dark-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
                          />
                        </label>

                        <label className="flex flex-col gap-1">
                          <span className="font-label text-[12px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                            Student email
                          </span>
                          <input
                            type="email"
                            required
                            autoComplete="email"
                            value={linkEmail}
                            onChange={(e) => setLinkEmail(e.target.value)}
                            placeholder="you@campus.edu"
                            className="w-full rounded-[12px] bg-light-surface-container-lowest dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant px-3.5 py-2.5 font-body text-[14px] text-light-on-surface dark:text-dark-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
                          />
                          <span className="font-body text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                            We&apos;ll email you a one-time sign-in verification link—no password needed.
                          </span>
                        </label>

                        {authError && (
                          <p
                            role="alert"
                            className="font-body text-[12px] leading-[18px] text-light-on-error-container bg-light-error-container px-3.5 py-2.5 rounded-[12px]"
                          >
                            {authError}
                          </p>
                        )}

                        <button
                          type="submit"
                          disabled={authBusy}
                          className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-[14px] font-semibold hover:bg-emerald active:scale-[0.98] disabled:opacity-60 transition-all shadow-sm cursor-pointer"
                        >
                          <MailCheck className="w-4 h-4" />
                          <span>{authBusy ? 'Sending Link...' : 'Send Email Sign-In Link'}</span>
                        </button>
                      </form>
                    )
                  ) : authMethod === 'otp' ? (
                    phoneOtpSent ? (
                      <form onSubmit={handleVerifyOtp} className="flex flex-col gap-3.5">
                        <div className="rounded-[14px] bg-light-secondary-container/70 dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container px-4 py-3 flex items-start gap-2.5">
                          <KeyRound className="w-4 h-4 shrink-0 mt-0.5" />
                          <p className="font-body text-[12px] leading-[18px]">
                            We sent a 6-digit verification code to{' '}
                            <strong className="font-mono">{phoneOtpTarget}</strong>.
                          </p>
                        </div>

                        <label className="flex flex-col gap-1">
                          <span className="font-label text-[12px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                            6-digit OTP code
                          </span>
                          <input
                            type="text"
                            inputMode="numeric"
                            autoComplete="one-time-code"
                            required
                            maxLength={6}
                            value={otpCode}
                            onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                            placeholder="123456"
                            className="w-full rounded-[12px] bg-light-surface-container-lowest dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant px-4 py-3 font-mono text-[20px] tracking-[0.35em] text-center font-bold text-deep-forest dark:text-dark-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
                          />
                        </label>

                        {authError && (
                          <p
                            role="alert"
                            className="font-body text-[12px] leading-[18px] text-light-on-error-container bg-light-error-container px-3.5 py-2.5 rounded-[12px]"
                          >
                            {authError}
                          </p>
                        )}

                        <button
                          type="submit"
                          disabled={authBusy || otpCode.length < 6}
                          className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-[14px] font-semibold hover:bg-emerald active:scale-[0.98] disabled:opacity-60 transition-all shadow-sm cursor-pointer"
                        >
                          <KeyRound className="w-4 h-4" />
                          <span>{authBusy ? 'Verifying OTP...' : 'Verify OTP & Sign In'}</span>
                        </button>

                        <div className="flex items-center justify-between text-[12px] font-body pt-1">
                          <button
                            type="button"
                            disabled={authBusy}
                            onClick={() => {
                              setOtpCode('');
                              resetPhoneOtp();
                            }}
                            className="text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-deep-forest hover:underline cursor-pointer"
                          >
                            Change number
                          </button>
                          <button
                            type="button"
                            disabled={authBusy}
                            onClick={handleResendOtp}
                            className="font-semibold text-light-tertiary dark:text-dark-tertiary hover:underline cursor-pointer"
                          >
                            Resend OTP
                          </button>
                        </div>
                      </form>
                    ) : (
                      <form onSubmit={handleSendOtp} className="flex flex-col gap-3.5">
                        <label className="flex flex-col gap-1">
                          <span className="font-label text-[12px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                            Student name (optional)
                          </span>
                          <input
                            type="text"
                            maxLength={80}
                            value={otpName}
                            onChange={(e) => setOtpName(e.target.value)}
                            placeholder="e.g. Priya Sharma"
                            className="w-full rounded-[12px] bg-light-surface-container-lowest dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant px-3.5 py-2.5 font-body text-[14px] text-light-on-surface dark:text-dark-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
                          />
                        </label>

                        <label className="flex flex-col gap-1">
                          <span className="font-label text-[12px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                            Mobile number (with country code)
                          </span>
                          <input
                            type="tel"
                            required
                            autoComplete="tel"
                            value={phoneNumber}
                            onChange={(e) => setPhoneNumber(e.target.value)}
                            placeholder="+91 98765 43210"
                            className="w-full rounded-[12px] bg-light-surface-container-lowest dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant px-3.5 py-2.5 font-mono text-[14px] text-light-on-surface dark:text-dark-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
                          />
                          <span className="font-body text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                            Include country code, e.g. +1 for US or +91 for India.
                          </span>
                        </label>

                        {authError && (
                          <p
                            role="alert"
                            className="font-body text-[12px] leading-[18px] text-light-on-error-container bg-light-error-container px-3.5 py-2.5 rounded-[12px]"
                          >
                            {authError}
                          </p>
                        )}

                        <button
                          type="submit"
                          disabled={authBusy}
                          className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-[14px] font-semibold hover:bg-emerald active:scale-[0.98] disabled:opacity-60 transition-all shadow-sm cursor-pointer"
                        >
                          <Smartphone className="w-4 h-4" />
                          <span>{authBusy ? 'Sending OTP...' : 'Send 6-Digit OTP'}</span>
                        </button>
                      </form>
                    )
                  ) : (
                    <div className="flex flex-col gap-3">
                      <div className="grid grid-cols-2 p-1 rounded-[12px] bg-light-surface-container-low dark:bg-dark-surface-container-high gap-1">
                        <button
                          type="button"
                          onClick={() => handleStudentModeSwitch('signin')}
                          className={`py-1.5 rounded-[8px] font-label text-[12px] font-semibold transition-colors cursor-pointer ${
                            studentMode === 'signin'
                              ? 'bg-light-surface-container-lowest dark:bg-dark-surface-container text-deep-forest dark:text-dark-on-surface shadow-sm'
                              : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-deep-forest'
                          }`}
                        >
                          Sign In
                        </button>
                        <button
                          type="button"
                          onClick={() => handleStudentModeSwitch('signup')}
                          className={`py-1.5 rounded-[8px] font-label text-[12px] font-semibold transition-colors cursor-pointer ${
                            studentMode === 'signup'
                              ? 'bg-light-surface-container-lowest dark:bg-dark-surface-container text-deep-forest dark:text-dark-on-surface shadow-sm'
                              : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-deep-forest'
                          }`}
                        >
                          Create Account
                        </button>
                      </div>

                      <form onSubmit={handleStudentEmailSubmit} className="flex flex-col gap-3">
                        {studentMode === 'signup' && (
                          <>
                            <label className="flex flex-col gap-1">
                              <span className="font-label text-[12px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                                Full name
                              </span>
                              <input
                                type="text"
                                required
                                maxLength={80}
                                value={fullName}
                                onChange={(e) => setFullName(e.target.value)}
                                placeholder="e.g. Priya Sharma"
                                className="w-full rounded-[12px] bg-light-surface-container-lowest dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant px-3.5 py-2.5 font-body text-[14px] text-light-on-surface dark:text-dark-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
                              />
                            </label>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              <label className="flex flex-col gap-1">
                                <span className="font-label text-[12px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                                  Department
                                </span>
                                <select
                                  value={department}
                                  onChange={(e) => setDepartment(e.target.value)}
                                  className="w-full rounded-[12px] bg-light-surface-container-lowest dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant px-3 py-2.5 font-body text-[13px] text-light-on-surface dark:text-dark-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
                                >
                                  {DEPARTMENTS.map((dept) => (
                                    <option key={dept} value={dept}>
                                      {dept}
                                    </option>
                                  ))}
                                </select>
                              </label>

                              <label className="flex flex-col gap-1">
                                <span className="font-label text-[12px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                                  Year level
                                </span>
                                <select
                                  value={yearLevel}
                                  onChange={(e) => setYearLevel(e.target.value)}
                                  className="w-full rounded-[12px] bg-light-surface-container-lowest dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant px-3 py-2.5 font-body text-[13px] text-light-on-surface dark:text-dark-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
                                >
                                  {YEAR_LEVELS.map((year) => (
                                    <option key={year} value={year}>
                                      {year}
                                    </option>
                                  ))}
                                </select>
                              </label>
                            </div>
                          </>
                        )}

                        <label className="flex flex-col gap-1">
                          <span className="font-label text-[12px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                            Student email
                          </span>
                          <input
                            type="email"
                            required
                            autoComplete="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="you@campus.edu"
                            className="w-full rounded-[12px] bg-light-surface-container-lowest dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant px-3.5 py-2.5 font-body text-[14px] text-light-on-surface dark:text-dark-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
                          />
                        </label>

                        <label className="flex flex-col gap-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-label text-[12px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                              Password
                            </span>
                            {studentMode === 'signin' && (
                              <button
                                type="button"
                                onClick={handleForgotPassword}
                                disabled={authBusy}
                                className="font-body text-[12px] text-light-tertiary dark:text-dark-tertiary hover:underline cursor-pointer"
                              >
                                Forgot password?
                              </button>
                            )}
                          </div>
                          <div className="relative">
                            <input
                              type={showPassword ? 'text' : 'password'}
                              required
                              minLength={6}
                              autoComplete={studentMode === 'signin' ? 'current-password' : 'new-password'}
                              value={password}
                              onChange={(e) => setPassword(e.target.value)}
                              placeholder={studentMode === 'signin' ? 'Enter your password' : 'At least 6 characters'}
                              className="w-full rounded-[12px] bg-light-surface-container-lowest dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant px-3.5 pr-10 py-2.5 font-body text-[14px] text-light-on-surface dark:text-dark-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
                            />
                            <button
                              type="button"
                              onClick={() => setShowPassword((prev) => !prev)}
                              aria-label={showPassword ? 'Hide password' : 'Show password'}
                              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-deep-forest p-1 cursor-pointer"
                            >
                              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                          </div>
                        </label>

                        {authError && (
                          <p
                            role="alert"
                            className="font-body text-[12px] leading-[18px] text-light-on-error-container bg-light-error-container px-3.5 py-2.5 rounded-[12px]"
                          >
                            {authError}
                          </p>
                        )}

                        <button
                          type="submit"
                          disabled={authBusy}
                          className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-[14px] font-semibold hover:bg-emerald active:scale-[0.98] disabled:opacity-60 transition-all shadow-sm cursor-pointer"
                        >
                          <Mail className="w-4 h-4" />
                          <span>
                            {authBusy
                              ? studentMode === 'signin'
                                ? 'Signing In...'
                                : 'Creating Account...'
                              : studentMode === 'signin'
                                ? 'Sign In with Password'
                                : 'Create Account'}
                          </span>
                        </button>
                      </form>
                    </div>
                  )}

                  {/* Hidden container required by Firebase invisible reCAPTCHA */}
                  <div id="ecotrack-recaptcha-container" />
                </div>
              ) : (
                <div className="flex flex-col gap-4">
                  <div className="rounded-[20px] bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant p-4 flex items-start gap-3">
                    <span className="inline-flex items-center justify-center w-10 h-10 rounded-[12px] bg-deep-forest text-light-lime shrink-0">
                      <ShieldCheck className="w-5 h-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="font-title text-[14px] font-semibold text-deep-forest dark:text-dark-on-surface">
                        Verification Admin Portal
                      </p>
                      <p className="font-body text-[12px] leading-[18px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                        Authorized admins verify student recycling drop-offs and electricity-saving proof before EcoPoints are released.
                      </p>
                    </div>
                  </div>

                  {authError && (
                    <p
                      role="alert"
                      className="font-body text-[12px] leading-[18px] text-light-on-error-container bg-light-error-container px-3.5 py-2.5 rounded-[12px]"
                    >
                      {authError}
                    </p>
                  )}

                  <button
                    type="button"
                    disabled={authBusy}
                    onClick={handleAdminLogin}
                    className="w-full inline-flex items-center justify-center gap-2.5 px-5 py-3.5 rounded-full bg-deep-forest text-light-lime font-label text-[14px] font-semibold hover:bg-emerald hover:text-pure-white active:scale-[0.98] disabled:opacity-60 transition-all shadow-sm cursor-pointer"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>{authBusy ? 'Verifying Admin...' : 'Sign In as Admin'}</span>
                  </button>

                  <p className="font-body text-[12px] text-center text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Are you a student earning points?{' '}
                    <button
                      type="button"
                      onClick={() => handleRoleSwitch('student')}
                      className="font-semibold text-light-primary dark:text-dark-primary hover:underline cursor-pointer"
                    >
                      Switch to Student Login
                    </button>
                  </p>
                </div>
              )}

              <button
                type="button"
                onClick={() => navigate('dashboard')}
                className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary hover:underline text-center cursor-pointer pt-2 border-t border-light-outline-variant dark:border-dark-outline-variant"
              >
                Preview campus dashboard without signing in
              </button>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
