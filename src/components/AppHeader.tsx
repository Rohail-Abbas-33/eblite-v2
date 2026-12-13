import React from 'react';
import { Download, LogOut, QrCode, ScanLine } from 'lucide-react';
import { EbliteLogo } from './EbliteLogo';
import { useSociety } from '../context/SocietyContext';

interface AppHeaderProps {
  variant: 'home' | 'directory' | 'events' | 'vault' | 'budget';
  onOpenQr?: () => void;
  onExportCsv?: () => void;
}

export function AppHeader({ variant, onOpenQr, onExportCsv }: AppHeaderProps) {
  const {
    session,
    members,
    setActiveScreen,
    logoutUser,
    budgetPreviewRole,
    setBudgetPreviewRole,
  } = useSociety();

  const roleBadgeLabel =
    variant === 'budget'
      ? budgetPreviewRole === 'president'
        ? 'President'
        : budgetPreviewRole === 'vp'
        ? 'Vice President'
        : 'Student'
      : session.roleLabel;

  return (
    <header
      className={`px-4 md:px-6 pt-4 ${
        variant === 'home' ? 'pb-7' : 'pb-4'
      } bg-inverse-surface text-inverse-on-surface rounded-b-3xl flex flex-col gap-3 shadow-md`}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <EbliteLogo size="md" />
          <div className="min-w-0">
            <p className="font-headline text-base font-bold tracking-tight text-inverse-on-surface truncate">
              EBLITE SOCIETY
            </p>
            <p className="font-label text-xs font-semibold tracking-wide text-primary truncate">
              UAJK · EE &amp; BMET
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {variant === 'home' && (
            <>
              <button
                type="button"
                onClick={onOpenQr}
                aria-label="Open QR Entry Pass"
                className="w-10 h-10 rounded-full bg-primary text-on-primary flex items-center justify-center shadow-sm hover:bg-active-amber active:scale-95 transition-transform duration-150 cursor-pointer"
              >
                <QrCode className="w-5 h-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setActiveScreen('auth')}
                aria-label="Switch account"
                className="px-3 py-2 rounded-full bg-primary-container text-on-primary-container font-label text-xs font-semibold whitespace-nowrap hover:bg-primary transition-colors cursor-pointer"
              >
                {roleBadgeLabel}
              </button>
              <button
                type="button"
                onClick={logoutUser}
                aria-label="Logout"
                title="Logout"
                className="w-10 h-10 rounded-full bg-white/15 text-inverse-on-surface flex items-center justify-center hover:bg-white/25 active:scale-95 transition-transform cursor-pointer"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
              </button>
            </>
          )}

          {variant === 'directory' && (
            <>
              <span className="px-3 py-1.5 rounded-full bg-primary text-on-primary font-mono text-xs font-semibold tabular-nums whitespace-nowrap">
                {members.length} Registered
              </span>
              <button
                type="button"
                onClick={() => setActiveScreen('auth')}
                className="px-3 py-1.5 rounded-full bg-primary-container text-on-primary-container font-label text-xs font-semibold whitespace-nowrap hover:bg-primary transition-colors cursor-pointer"
              >
                {roleBadgeLabel}
              </button>
            </>
          )}

          {variant === 'events' && (
            <>
              <button
                type="button"
                onClick={onOpenQr}
                className="px-3 py-1.5 rounded-full bg-primary text-on-primary font-label text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap hover:bg-active-amber active:scale-95 transition-transform cursor-pointer"
              >
                <QrCode className="w-4 h-4" aria-hidden="true" />
                <span>My Pass</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveScreen('auth')}
                className="px-3 py-1.5 rounded-full bg-primary-container text-on-primary-container font-label text-xs font-semibold whitespace-nowrap hover:bg-primary transition-colors cursor-pointer"
              >
                {roleBadgeLabel}
              </button>
            </>
          )}

          {variant === 'vault' && (
            <>
              <span className="px-3 py-1.5 rounded-full bg-secondary text-on-secondary font-label text-xs font-semibold whitespace-nowrap">
                0 MB Bloat
              </span>
              <button
                type="button"
                onClick={() => setActiveScreen('auth')}
                className="px-3 py-1.5 rounded-full bg-primary-container text-on-primary-container font-label text-xs font-semibold whitespace-nowrap hover:bg-primary transition-colors cursor-pointer"
              >
                {roleBadgeLabel}
              </button>
            </>
          )}

          {variant === 'budget' && (
            <>
              <button
                type="button"
                onClick={onExportCsv}
                className="px-3 py-1.5 rounded-full bg-primary text-on-primary font-label text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap hover:bg-active-amber active:scale-95 transition-transform cursor-pointer"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>CSV</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveScreen('auth')}
                className="px-3 py-1.5 rounded-full bg-primary-container text-on-primary-container font-label text-xs font-semibold whitespace-nowrap hover:bg-primary transition-colors cursor-pointer"
              >
                {roleBadgeLabel}
              </button>
            </>
          )}
        </div>
      </div>

      {variant === 'home' && (
        <div className="flex items-end justify-between gap-3 pt-1">
          <div>
            <p className="font-label text-xs font-semibold text-outline-variant">
              {session.name} · <span className="font-mono">{session.roll}</span>
            </p>
            <div className="flex items-baseline gap-2.5 mt-1">
              <span className="font-headline text-[28px] leading-[34px] font-bold tabular-nums text-primary">
                {session.points} pts
              </span>
              <span className="font-label text-xs font-semibold text-inverse-on-surface">
                Active Member
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenQr}
            className="px-4 py-2 rounded-full bg-primary text-on-primary font-label text-xs font-semibold inline-flex items-center gap-1.5 shadow-sm hover:bg-active-amber active:scale-95 transition-transform duration-150 whitespace-nowrap cursor-pointer"
          >
            <ScanLine className="w-4 h-4" aria-hidden="true" />
            <span>QR Pass</span>
          </button>
        </div>
      )}

      {variant === 'budget' && (
        <div className="flex items-center justify-between gap-2 bg-white/10 rounded-full p-1">
          <span className="font-label text-xs font-semibold text-inverse-on-surface pl-3">
            View as:
          </span>
          <div className="flex items-center gap-1">
            {(['president', 'vp', 'student'] as const).map((r) => {
              const active = budgetPreviewRole === r;
              return (
                <button
                  key={r}
                  type="button"
                  onClick={() => setBudgetPreviewRole(r)}
                  className={`px-3 py-1.5 rounded-full font-label text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-primary text-on-primary shadow-sm'
                      : 'text-inverse-on-surface hover:bg-white/10'
                  }`}
                >
                  {r === 'president' ? 'President' : r === 'vp' ? 'VP' : 'Student'}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
}
