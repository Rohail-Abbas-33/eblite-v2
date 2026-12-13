import React, { useEffect, useState } from 'react';
import {
  Award,
  BadgeCheck,
  CloudCheck,
  Database,
  Eye,
  EyeOff,
  FileCheck2,
  Globe,
  GraduationCap,
  IdCard,
  Lock,
  LogIn,
  PlusSquare,
  Share,
  ShieldCheck,
  Smartphone,
  UserCheck,
  Zap,
} from 'lucide-react';
import { EbliteLogo } from '../components/EbliteLogo';
import { ModalCloseButton, ModalShell } from '../components/ModalShell';
import { useSociety } from '../context/SocietyContext';
import { AccountRole, MemberDept } from '../types/eblite';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export function AuthPortal() {
  const { members, setActiveScreen, signInUser, registerUser, showToast } = useSociety();

  const [authTab, setAuthTab] = useState<'signin' | 'signup'>('signin');
  const [signInRole, setSignInRole] = useState<AccountRole>('student');
  const [signInId, setSignInId] = useState('2024-EE-042');
  const [signInPassword, setSignInPassword] = useState('••••••••••');
  const [showPassword, setShowPassword] = useState(false);
  const [signInCnic, setSignInCnic] = useState('');

  // Sign Up state
  const [signUpRole, setSignUpRole] = useState<AccountRole>('student');
  const [fullName, setFullName] = useState('');
  const [batchYear, setBatchYear] = useState('2024');
  const [deptCode, setDeptCode] = useState<MemberDept>('EE');
  const [rollNumber, setRollNumber] = useState('2024-EE-018');
  const [designation, setDesignation] = useState('');
  const [signUpCnic, setSignUpCnic] = useState('');
  const [roleCode, setRoleCode] = useState('');

  // PWA Install
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [iosModalOpen, setIosModalOpen] = useState(false);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const currentPresident = members.find((m) => m.role === 'President')?.name || 'Hamza Tariq';

  const handleInstallApp = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      setDeferredPrompt(null);
      showToast(
        choice.outcome === 'accepted'
          ? 'Eblite Society Portal installed!'
          : 'Install dismissed — use Continue to Web anytime.'
      );
      return;
    }
    setIosModalOpen(true);
  };

  const handleBatchOrDeptChange = (nextYear: string, nextDept: MemberDept) => {
    setBatchYear(nextYear);
    setDeptCode(nextDept);
    const suffix = (rollNumber.split('-')[2] || '018').replace(/[^0-9]/g, '') || '018';
    setRollNumber(`${nextYear}-${nextDept}-${suffix}`);
  };

  const handleSignInSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if ((signInRole === 'president' || signInRole === 'vp') && !/^\d{13}$/.test(signInCnic.trim())) {
      showToast(`Enter your 13-digit CNIC to sign in as ${signInRole.toUpperCase()}.`);
      return;
    }
    signInUser(signInRole, signInId);
  };

  const handleSignUpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (signUpRole !== 'student' && !/^\d{13}$/.test(signUpCnic.trim())) {
      showToast(`Enter a valid 13-digit CNIC for ${signUpRole.toUpperCase()} verification.`);
      return;
    }
    if ((signUpRole === 'president' || signUpRole === 'supervisor') && !roleCode.trim()) {
      showToast(`Enter the ${signUpRole} verification code.`);
      return;
    }
    registerUser({
      role: signUpRole,
      name: fullName,
      dept: deptCode,
      roll: rollNumber,
      designation,
    });
  };

  const signUpButtonLabels: Record<AccountRole, string> = {
    student: 'Create Student Account',
    president: 'Claim President Office',
    vp: 'Register Vice President',
    supervisor: 'Register / Claim Supervisor',
  };

  return (
    <div className="min-h-screen w-full max-w-md md:max-w-5xl mx-auto px-4 py-6 md:py-10 flex flex-col justify-center">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
        {/* Left / Top Brand & Quick Access Column */}
        <div className="md:col-span-5 flex flex-col gap-4">
          {/* Brand Hero Card */}
          <header className="bg-primary-container text-on-primary-container border border-primary rounded-3xl p-4 shadow-sm flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-3 min-w-0">
                <EbliteLogo size="lg" />
                <div className="min-w-0">
                  <h1 className="font-headline text-xl font-bold text-balance leading-tight">
                    Eblite Society Portal
                  </h1>
                  <p className="font-label text-xs font-semibold text-on-primary-container">
                    EE &amp; BMET Joint Society · UAJK
                  </p>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-primary text-on-primary font-mono text-xs font-semibold tabular-nums shrink-0">
                {members.length} Live
              </span>
            </div>

            <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-primary">
              <span className="inline-flex items-center gap-1.5 font-label text-xs font-semibold text-on-primary-container">
                <CloudCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Portal Sync Active</span>
              </span>
              <span className="font-mono text-xs font-medium text-on-primary-container">
                UAJK · EE &amp; BMET
              </span>
            </div>
          </header>

          {/* Install App + Continue to Web Action Bar */}
          <section aria-label="App access options" className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={handleInstallApp}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-3 rounded-2xl bg-primary text-on-primary hover:bg-active-amber active:scale-95 transition-all duration-150 shadow-sm cursor-pointer min-h-[44px]"
            >
              <Smartphone className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="font-label text-sm font-semibold whitespace-nowrap">Install App</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveScreen('home')}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-3 rounded-2xl bg-secondary text-on-secondary border border-secondary-container hover:bg-secondary-container active:scale-95 transition-all duration-150 shadow-sm cursor-pointer min-h-[44px]"
            >
              <Globe className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="font-label text-sm font-semibold whitespace-nowrap">
                Continue to Web
              </span>
            </button>
          </section>

          {/* Zero-Storage Note */}
          <footer className="hidden md:flex bg-surface-container-low border border-outline-variant rounded-2xl p-3.5 items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Database className="w-4 h-4 text-on-surface-variant shrink-0" aria-hidden="true" />
              <span className="font-label text-xs font-semibold text-on-surface-variant">
                Zero-storage architecture · External URLs only
              </span>
            </div>
            <span className="font-mono text-xs font-medium text-on-surface">UAJK</span>
          </footer>
        </div>

        {/* Right / Main Auth Card */}
        <main className="md:col-span-7 bg-surface-container-lowest border border-outline-variant rounded-3xl p-4 md:p-6 shadow-sm flex flex-col gap-4">
          {/* Sign In / Sign Up Segmented Tabs */}
          <div
            role="tablist"
            aria-label="Authentication mode"
            className="grid grid-cols-2 gap-1 p-1 rounded-full bg-surface-container-low border border-outline-variant"
          >
            <button
              type="button"
              role="tab"
              aria-selected={authTab === 'signin'}
              onClick={() => setAuthTab('signin')}
              className={`px-4 py-2 rounded-full font-label text-sm font-semibold transition-colors duration-150 cursor-pointer min-h-[40px] ${
                authTab === 'signin'
                  ? 'bg-primary text-on-primary shadow-sm'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={authTab === 'signup'}
              onClick={() => setAuthTab('signup')}
              className={`px-3 py-2 rounded-full font-label text-xs sm:text-sm font-semibold transition-colors duration-150 cursor-pointer min-h-[40px] ${
                authTab === 'signup'
                  ? 'bg-primary text-on-primary shadow-sm'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              Register / Claim Role
            </button>
          </div>

          {authTab === 'signin' ? (
            <form onSubmit={handleSignInSubmit} className="flex flex-col gap-3.5">
              <div className="bg-secondary text-on-secondary border border-secondary-container rounded-2xl p-3 flex items-center gap-2.5">
                <ShieldCheck className="w-5 h-5 shrink-0" aria-hidden="true" />
                <p className="font-body text-sm text-pretty">
                  Sign in with Email or Roll Number. President &amp; Vice President require 13-digit
                  CNIC verification.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Sign in role">
                {(
                  [
                    ['student', 'Student'],
                    ['president', 'President'],
                    ['vp', 'Vice President'],
                    ['supervisor', 'Supervisor'],
                  ] as const
                ).map(([roleKey, label]) => {
                  const active = signInRole === roleKey;
                  return (
                    <button
                      key={roleKey}
                      type="button"
                      onClick={() => setSignInRole(roleKey)}
                      className={`px-3 py-1.5 rounded-full font-label text-xs font-semibold transition-colors cursor-pointer min-h-[36px] ${
                        active
                          ? 'bg-primary text-on-primary shadow-sm'
                          : 'bg-surface-container-low text-on-surface border border-outline-variant hover:bg-surface-container'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>

              <label className="flex flex-col gap-1">
                <span className="font-label text-xs font-semibold text-on-surface">
                  Roll Number or Email
                </span>
                <div className="relative flex items-center">
                  <IdCard
                    className="w-4 h-4 absolute left-3 text-on-surface-variant pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    value={signInId}
                    onChange={(e) => setSignInId(e.target.value)}
                    placeholder="2024-EE-042 or email@uajk.edu.pk"
                    className="w-full rounded-xl bg-surface-container-low border border-outline-variant pl-10 pr-3 py-2.5 font-mono text-sm text-on-surface focus:outline-none focus:border-on-surface focus:ring-2 focus:ring-primary"
                  />
                </div>
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-xs font-semibold text-on-surface">Password</span>
                <div className="relative flex items-center">
                  <Lock
                    className="w-4 h-4 absolute left-3 text-on-surface-variant pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={signInPassword}
                    onChange={(e) => setSignInPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full rounded-xl bg-surface-container-low border border-outline-variant pl-10 pr-11 py-2.5 font-body text-sm text-on-surface focus:outline-none focus:border-on-surface focus:ring-2 focus:ring-primary"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((p) => !p)}
                    aria-label="Toggle password visibility"
                    className="absolute right-2 w-8 h-8 rounded-full flex items-center justify-center text-on-surface-variant hover:text-on-surface cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <Eye className="w-4 h-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </label>

              {(signInRole === 'president' || signInRole === 'vp') && (
                <div className="bg-tertiary text-on-tertiary border border-tertiary-container rounded-2xl p-3 flex flex-col gap-1.5 animate-fade-up">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-label text-xs font-semibold">
                      13-Digit CNIC Verification Gate
                    </span>
                    <span className="font-mono text-xs font-medium tabular-nums">
                      {signInCnic.length === 13 ? '13/13 Verified ✓' : `${signInCnic.length}/13`}
                    </span>
                  </div>
                  <input
                    type="tel"
                    inputMode="numeric"
                    maxLength={13}
                    value={signInCnic}
                    onChange={(e) => setSignInCnic(e.target.value.replace(/\D/g, '').slice(0, 13))}
                    placeholder="8220312345671 (13 digits)"
                    className="w-full rounded-xl bg-surface-container-lowest border border-tertiary-container px-3 py-2 font-mono text-sm text-on-surface focus:outline-none focus:border-on-surface focus:ring-2 focus:ring-primary"
                  />
                </div>
              )}

              <button
                type="submit"
                className="mt-1 w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-primary text-on-primary hover:bg-active-amber active:scale-95 transition-all duration-150 shadow-sm cursor-pointer min-h-[44px]"
              >
                <LogIn className="w-4 h-4" aria-hidden="true" />
                <span className="font-label text-sm font-semibold">Sign In to EBLITE</span>
              </button>
            </form>
          ) : (
            <form onSubmit={handleSignUpSubmit} className="flex flex-col gap-3.5">
              {/* Role Cards */}
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-label text-xs font-semibold text-on-surface">
                    Register or Claim Role
                  </span>
                  <span className="font-label text-xs font-semibold px-2.5 py-0.5 rounded-full bg-secondary text-on-secondary">
                    Default: Student
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setSignUpRole('student')}
                    className={`p-3 rounded-2xl text-left flex flex-col gap-1 active:scale-95 transition-all cursor-pointer bg-primary-container text-on-primary-container ${
                      signUpRole === 'student'
                        ? 'border-2 border-primary shadow-sm'
                        : 'border border-outline-variant'
                    }`}
                  >
                    <div className="flex items-center justify-between w-full">
                      <GraduationCap className="w-4 h-4" aria-hidden="true" />
                      <span className="font-mono text-xs font-semibold tabular-nums">
                        {members.length} Live
                      </span>
                    </div>
                    <span className="font-label text-sm font-semibold">Student Member</span>
                    <span className="font-label text-xs text-on-surface-variant">
                      Auto Roll Prefix
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSignUpRole('president')}
                    className={`p-3 rounded-2xl text-left flex flex-col gap-1 active:scale-95 transition-all cursor-pointer bg-tertiary text-on-tertiary ${
                      signUpRole === 'president'
                        ? 'border-2 border-primary shadow-sm'
                        : 'border border-outline-variant'
                    }`}
                  >
                    <div className="flex items-center justify-between w-full">
                      <Award className="w-4 h-4" aria-hidden="true" />
                      <span className="font-mono text-xs font-semibold">01</span>
                    </div>
                    <span className="font-label text-sm font-semibold">1. President</span>
                    <span className="font-label text-xs text-on-surface-variant">Supreme Claim</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSignUpRole('vp')}
                    className={`p-3 rounded-2xl text-left flex flex-col gap-1 active:scale-95 transition-all cursor-pointer bg-secondary text-on-secondary ${
                      signUpRole === 'vp'
                        ? 'border-2 border-primary shadow-sm'
                        : 'border border-outline-variant'
                    }`}
                  >
                    <div className="flex items-center justify-between w-full">
                      <UserCheck className="w-4 h-4" aria-hidden="true" />
                      <span className="font-mono text-xs font-semibold">02</span>
                    </div>
                    <span className="font-label text-sm font-semibold">2. Vice President</span>
                    <span className="font-label text-xs text-on-surface-variant">
                      Dir Assigned + CNIC
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSignUpRole('supervisor')}
                    className={`p-3 rounded-2xl text-left flex flex-col gap-1 active:scale-95 transition-all cursor-pointer bg-surface-container-low text-on-surface ${
                      signUpRole === 'supervisor'
                        ? 'border-2 border-primary shadow-sm'
                        : 'border border-outline-variant'
                    }`}
                  >
                    <div className="flex items-center justify-between w-full">
                      <FileCheck2 className="w-4 h-4" aria-hidden="true" />
                      <span className="font-mono text-xs font-semibold">03</span>
                    </div>
                    <span className="font-label text-sm font-semibold">3. Supervisor</span>
                    <span className="font-label text-xs text-on-surface-variant">Faculty Claim</span>
                  </button>
                </div>
              </div>

              {signUpRole === 'president' && (
                <div className="bg-primary-container text-on-primary-container border border-primary rounded-2xl p-3 flex flex-col gap-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-label text-sm font-semibold">
                      Single Supreme President Claim
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-surface-container-lowest text-on-surface font-mono text-xs">
                      Claimed: {currentPresident}
                    </span>
                  </div>
                  <p className="font-body text-xs">
                    Only 1 active President account may be claimed. Requires 13-digit CNIC and
                    President Verification Code.
                  </p>
                </div>
              )}

              {signUpRole === 'vp' && (
                <div className="bg-secondary text-on-secondary border border-secondary-container rounded-2xl p-3 flex flex-col gap-1">
                  <span className="font-label text-sm font-semibold">
                    Vice President Assignment &amp; CNIC Gate
                  </span>
                  <p className="font-body text-xs">
                    The President assigns Vice President in the Member Directory. Register or sign in
                    here with your 13-digit CNIC verification.
                  </p>
                </div>
              )}

              {signUpRole === 'supervisor' && (
                <div className="bg-surface-container-low text-on-surface border border-outline-variant rounded-2xl p-3 flex flex-col gap-1">
                  <span className="font-label text-sm font-semibold">
                    Faculty Supervisor Registration / Claim
                  </span>
                  <p className="font-body text-xs">
                    For UAJK EE / BMET faculty advisor to post official remarks and oversee society
                    governance.
                  </p>
                </div>
              )}

              <label className="flex flex-col gap-1">
                <span className="font-label text-xs font-semibold text-on-surface">Full Name</span>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Ayesha Tariq"
                  className="w-full rounded-xl bg-surface-container-low border border-outline-variant px-3 py-2.5 font-body text-sm text-on-surface focus:outline-none focus:border-on-surface focus:ring-2 focus:ring-primary"
                />
              </label>

              <div className="grid grid-cols-2 gap-2.5">
                {signUpRole !== 'supervisor' && (
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-xs font-semibold text-on-surface">
                      Batch Year
                    </span>
                    <select
                      value={batchYear}
                      onChange={(e) => handleBatchOrDeptChange(e.target.value, deptCode)}
                      className="w-full rounded-xl bg-surface-container-low border border-outline-variant px-3 py-2.5 font-mono text-sm text-on-surface focus:outline-none focus:border-on-surface focus:ring-2 focus:ring-primary"
                    >
                      <option value="2026">2026</option>
                      <option value="2025">2025</option>
                      <option value="2024">2024</option>
                      <option value="2023">2023</option>
                    </select>
                  </label>
                )}

                <label className={`flex flex-col gap-1 ${signUpRole === 'supervisor' ? 'col-span-2' : ''}`}>
                  <span className="font-label text-xs font-semibold text-on-surface">
                    Department
                  </span>
                  <select
                    value={deptCode}
                    onChange={(e) =>
                      handleBatchOrDeptChange(batchYear, e.target.value as MemberDept)
                    }
                    className="w-full rounded-xl bg-surface-container-low border border-outline-variant px-3 py-2.5 font-mono text-sm text-on-surface focus:outline-none focus:border-on-surface focus:ring-2 focus:ring-primary"
                  >
                    <option value="EE">EE (Electrical)</option>
                    <option value="BMET">BMET (Biomedical)</option>
                  </select>
                </label>
              </div>

              {signUpRole === 'supervisor' ? (
                <label className="flex flex-col gap-1">
                  <span className="font-label text-xs font-semibold text-on-surface">
                    Faculty Designation
                  </span>
                  <input
                    type="text"
                    value={designation}
                    onChange={(e) => setDesignation(e.target.value)}
                    placeholder="Assistant Professor / Faculty Advisor"
                    className="w-full rounded-xl bg-surface-container-low border border-outline-variant px-3 py-2.5 font-body text-sm text-on-surface focus:outline-none focus:border-on-surface focus:ring-2 focus:ring-primary"
                  />
                </label>
              ) : (
                <label className="flex flex-col gap-1">
                  <span className="font-label text-xs font-semibold text-on-surface">
                    Roll Number (Auto-Prefixed)
                  </span>
                  <input
                    type="text"
                    value={rollNumber}
                    onChange={(e) => setRollNumber(e.target.value)}
                    className="w-full rounded-xl bg-surface-container-low border border-outline-variant px-3 py-2.5 font-mono text-sm text-on-surface focus:outline-none focus:border-on-surface focus:ring-2 focus:ring-primary"
                  />
                  <span className="font-label text-xs text-on-surface-variant">
                    Format: {'{YEAR}'}-EE-### or {'{YEAR}'}-BMET-###
                  </span>
                </label>
              )}

              {signUpRole !== 'student' && (
                <div className="bg-tertiary text-on-tertiary border border-tertiary-container rounded-2xl p-3 flex flex-col gap-1.5 animate-fade-up">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <BadgeCheck className="w-4 h-4" aria-hidden="true" />
                      <span className="font-label text-xs font-semibold">
                        13-Digit CNIC Verification Gate
                      </span>
                    </div>
                    <span className="font-mono text-xs font-medium tabular-nums">
                      {signUpCnic.length === 13 ? '13/13 Verified ✓' : `${signUpCnic.length}/13`}
                    </span>
                  </div>
                  <p className="font-body text-xs">
                    Required for President, Vice President &amp; Supervisor verification.
                  </p>
                  <input
                    type="tel"
                    inputMode="numeric"
                    maxLength={13}
                    value={signUpCnic}
                    onChange={(e) => setSignUpCnic(e.target.value.replace(/\D/g, '').slice(0, 13))}
                    placeholder="8220312345671 (13 digits, no dashes)"
                    className="mt-1 w-full rounded-xl bg-surface-container-lowest border border-tertiary-container px-3 py-2 font-mono text-sm text-on-surface focus:outline-none focus:border-on-surface focus:ring-2 focus:ring-primary"
                  />
                </div>
              )}

              {(signUpRole === 'president' || signUpRole === 'supervisor') && (
                <label className="flex flex-col gap-1">
                  <span className="font-label text-xs font-semibold text-on-surface">
                    {signUpRole === 'president'
                      ? 'President Verification Code'
                      : 'Supervisor Verification Code'}
                  </span>
                  <input
                    type="password"
                    value={roleCode}
                    onChange={(e) => setRoleCode(e.target.value)}
                    placeholder="Enter society claim code"
                    className="w-full rounded-xl bg-surface-container-low border border-outline-variant px-3 py-2.5 font-mono text-sm text-on-surface focus:outline-none focus:border-on-surface focus:ring-2 focus:ring-primary"
                  />
                </label>
              )}

              <button
                type="submit"
                className="mt-1 w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-primary text-on-primary hover:bg-active-amber active:scale-95 transition-all duration-150 shadow-sm cursor-pointer min-h-[44px]"
              >
                <span className="font-label text-sm font-semibold">
                  {signUpButtonLabels[signUpRole]}
                </span>
              </button>
            </form>
          )}
        </main>
      </div>

      {/* Mobile Zero-Storage Note */}
      <footer className="md:hidden mt-4 bg-surface-container-low border border-outline-variant rounded-2xl p-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Database className="w-4 h-4 text-on-surface-variant" aria-hidden="true" />
          <span className="font-label text-xs font-semibold text-on-surface-variant">
            Zero-storage architecture · External URLs only
          </span>
        </div>
        <span className="font-mono text-xs font-medium text-on-surface">UAJK</span>
      </footer>

      {/* iOS / Mobile Install Guide Modal */}
      <ModalShell open={iosModalOpen} onClose={() => setIosModalOpen(false)} titleId="ios-install-title">
        <header className="flex items-start justify-between gap-2 mb-3">
          <div>
            <h2 id="ios-install-title" className="font-title text-lg font-semibold">
              Install Eblite Society Portal
            </h2>
            <p className="font-label text-xs font-semibold text-on-surface-variant">
              iOS Safari &amp; Mobile Quick Guide
            </p>
          </div>
          <ModalCloseButton onClick={() => setIosModalOpen(false)} />
        </header>
        <div className="flex flex-col gap-2 mb-4">
          <div className="bg-secondary text-on-secondary border border-secondary-container rounded-xl p-3 flex items-center gap-2.5">
            <Share className="w-5 h-5 shrink-0" aria-hidden="true" />
            <p className="font-body text-sm">
              1. Tap the <strong>Share</strong> icon in your browser bar.
            </p>
          </div>
          <div className="bg-primary-container text-on-primary-container border border-primary rounded-xl p-3 flex items-center gap-2.5">
            <PlusSquare className="w-5 h-5 shrink-0" aria-hidden="true" />
            <p className="font-body text-sm">
              2. Scroll down and tap <strong>Add to Home Screen</strong>.
            </p>
          </div>
          <div className="bg-tertiary text-on-tertiary border border-tertiary-container rounded-xl p-3 flex items-center gap-2.5">
            <Zap className="w-5 h-5 shrink-0" aria-hidden="true" />
            <p className="font-body text-sm">
              3. Launch Eblite Society Portal directly from your home screen.
            </p>
          </div>
        </div>
        <footer>
          <button
            type="button"
            onClick={() => setIosModalOpen(false)}
            className="w-full py-2.5 rounded-full bg-primary text-on-primary font-label text-sm font-semibold hover:bg-active-amber cursor-pointer"
          >
            Got it
          </button>
        </footer>
      </ModalShell>
    </div>
  );
}
