import React, { useState } from 'react';
import {
  BadgeCheck,
  Camera,
  FolderKanban,
  Megaphone,
  QrCode,
  Users,
  Wallet,
} from 'lucide-react';
import { AppHeader } from '../components/AppHeader';
import { ModalShell } from '../components/ModalShell';
import { QrPassModal } from '../components/QrPassModal';
import { HOME_DEFAULT_REMARK, useSociety } from '../context/SocietyContext';

export function HomeDashboard() {
  const {
    session,
    members,
    homeSpotlightDismissed,
    quickRoleAssigned,
    dismissSpotlight,
    confirmQuickRoleAssignment,
    updateAvatarFor,
    setActiveScreen,
    supervisorRemark,
  } = useSociety();

  const [qrOpen, setQrOpen] = useState(false);
  const [roleModalOpen, setRoleModalOpen] = useState(false);

  const initials = session.name
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      if (typeof ev.target?.result === 'string') {
        updateAvatarFor(session.name, ev.target.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  // Show the home default remark unless user posted a new one
  const displayedRemark =
    supervisorRemark && supervisorRemark.includes('Q4 Robotics')
      ? HOME_DEFAULT_REMARK
      : supervisorRemark;

  return (
    <div className="min-h-screen w-full max-w-md md:max-w-5xl mx-auto flex flex-col">
      <AppHeader variant="home" onOpenQr={() => setQrOpen(true)} />

      <main className="px-4 md:px-6 pb-28 flex flex-col gap-4 -mt-4">
        {/* Floating Easypaisa-Style Quick-Action Tiles */}
        <section
          aria-label="Quick actions"
          className="bg-surface-container-lowest border border-outline-variant rounded-3xl p-3 shadow-lg grid grid-cols-4 gap-2 animate-fade-up"
        >
          <button
            type="button"
            onClick={() => setQrOpen(true)}
            className="flex flex-col items-center justify-center gap-1 p-2.5 rounded-2xl bg-primary-container text-on-primary-container hover:bg-primary hover:-translate-y-0.5 active:scale-95 transition-all duration-150 cursor-pointer min-h-[68px]"
          >
            <QrCode className="w-5 h-5" aria-hidden="true" />
            <span className="font-label text-xs font-semibold text-center leading-tight">
              QR Pass
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveScreen('directory')}
            className="flex flex-col items-center justify-center gap-1 p-2.5 rounded-2xl bg-secondary text-on-secondary hover:bg-secondary-container hover:-translate-y-0.5 active:scale-95 transition-all duration-150 cursor-pointer min-h-[68px]"
          >
            <Users className="w-5 h-5" aria-hidden="true" />
            <span className="font-label text-xs font-semibold text-center leading-tight tabular-nums">
              Members ({members.length})
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveScreen('vault')}
            className="flex flex-col items-center justify-center gap-1 p-2.5 rounded-2xl bg-tertiary text-on-tertiary hover:bg-tertiary-container hover:-translate-y-0.5 active:scale-95 transition-all duration-150 cursor-pointer min-h-[68px]"
          >
            <FolderKanban className="w-5 h-5" aria-hidden="true" />
            <span className="font-label text-xs font-semibold text-center leading-tight">
              Study Links
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveScreen('budget')}
            className="flex flex-col items-center justify-center gap-1 p-2.5 rounded-2xl bg-surface-container-low text-on-surface hover:bg-surface-container hover:-translate-y-0.5 active:scale-95 transition-all duration-150 cursor-pointer min-h-[68px]"
          >
            <Wallet className="w-5 h-5" aria-hidden="true" />
            <span className="font-label text-xs font-semibold text-center leading-tight">
              Budget
            </span>
          </button>
        </section>

        {/* Responsive 2-column Bento on Desktop, stacked on Mobile */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
          {/* Dismissible Spotlight Popup ("Got it") */}
          {!homeSpotlightDismissed && (
            <section
              aria-label="Executive spotlight"
              className="bg-secondary text-on-secondary border border-secondary-container rounded-3xl p-4 shadow-sm flex flex-col justify-between gap-3 animate-fade-up"
            >
              <div className="flex flex-col gap-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="w-9 h-9 rounded-full bg-primary text-on-primary flex items-center justify-center shrink-0">
                      <Megaphone className="w-4 h-4" aria-hidden="true" />
                    </span>
                    <div>
                      <h2 className="font-title text-base font-semibold leading-snug">
                        Robotics &amp; ECG Lab Expo
                      </h2>
                      <p className="font-label text-xs font-semibold text-on-surface-variant">
                        Today · 2:00 PM · UAJK Main Hall
                      </p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-primary text-on-primary font-mono text-xs font-semibold tabular-nums shrink-0">
                    +20 pts
                  </span>
                </div>
                <p className="font-body text-sm text-pretty">
                  Show your instant QR Entry Pass at the Electrical Block gate for automatic
                  attendance and society points.
                </p>
              </div>
              <div className="flex items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setQrOpen(true)}
                  className="px-4 py-2 rounded-full bg-primary text-on-primary font-label text-xs font-semibold hover:bg-active-amber active:scale-95 transition-transform cursor-pointer min-h-[40px]"
                >
                  Show QR Pass
                </button>
                <button
                  type="button"
                  onClick={dismissSpotlight}
                  className="px-4 py-2 rounded-full bg-surface-container-lowest text-on-surface border border-outline-variant font-label text-xs font-semibold hover:bg-surface-container-low active:scale-95 transition-transform cursor-pointer min-h-[40px]"
                >
                  Got it
                </button>
              </div>
            </section>
          )}

          {/* Digital Member ID Preview Card (Soft Yellow Contrast) */}
          <article className="bg-primary-container text-on-primary-container border border-primary rounded-3xl p-4 shadow-sm flex flex-col justify-between gap-4 animate-fade-up">
            <header className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <label
                  htmlFor="home-avatar-input"
                  className="relative w-11 h-11 rounded-full bg-inverse-surface text-primary font-headline text-base font-bold flex items-center justify-center shrink-0 cursor-pointer overflow-hidden border-2 border-primary"
                  title="Update Profile Picture"
                >
                  {session.avatarUrl ? (
                    <img
                      src={session.avatarUrl}
                      alt={session.name}
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <span>{initials}</span>
                  )}
                  <span className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-primary text-on-primary flex items-center justify-center">
                    <Camera className="w-2.5 h-2.5" aria-hidden="true" />
                  </span>
                  <input
                    id="home-avatar-input"
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarUpload}
                    className="sr-only"
                  />
                </label>
                <div className="min-w-0">
                  <h2 className="font-title text-lg font-semibold truncate">Digital Member ID</h2>
                  <p className="font-label text-xs font-semibold truncate">
                    {session.dept === 'BMET' ? 'Biomedical Engineering' : 'Electrical Engineering'} ·
                    Batch {session.roll.split('-')[0] || '2024'}
                  </p>
                </div>
              </div>
              <span className="font-mono text-xs font-semibold tabular-nums px-2.5 py-1 rounded-full bg-primary text-on-primary shrink-0">
                {session.roll}
              </span>
            </header>

            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <BadgeCheck className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span className="font-body text-sm font-medium">
                  {session.roleType === 'president'
                    ? 'Supreme Authority · President'
                    : session.roleLabel}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setActiveScreen('budget')}
                className="font-label text-xs font-semibold underline hover:opacity-80 cursor-pointer py-1"
              >
                ID &amp; Account
              </button>
            </div>
          </article>

          {/* Soft Peach Card: Executive Role Assignment */}
          <article className="bg-tertiary text-on-tertiary border border-tertiary-container rounded-3xl p-4 flex flex-col justify-between gap-3 animate-fade-up">
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-title text-base font-semibold">Executive Role Assignment</h2>
                <span className="px-2.5 py-1 rounded-full bg-tertiary-container text-on-tertiary-container font-label text-xs font-semibold shrink-0">
                  {quickRoleAssigned ? 'Assigned ✓' : 'President / VP'}
                </span>
              </div>
              <p className="font-body text-sm">
                Assign Ayesha Tariq (<span className="font-mono">2024-BMET-018</span>) as BMET Lab
                Coordinator.
              </p>
            </div>
            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setRoleModalOpen(true)}
                className={`px-4 py-2 rounded-full font-label text-xs font-semibold shadow-sm active:scale-95 transition-transform cursor-pointer min-h-[40px] ${
                  quickRoleAssigned
                    ? 'bg-inverse-surface text-primary'
                    : 'bg-primary text-on-primary hover:bg-active-amber'
                }`}
              >
                {quickRoleAssigned ? 'Assigned' : 'Assign Office'}
              </button>
            </div>
          </article>

          {/* Supervisor Remarks Card */}
          <article className="bg-secondary text-on-secondary border border-secondary-container rounded-3xl p-4 flex flex-col justify-center gap-2 animate-fade-up">
            <div className="flex items-center justify-between gap-2">
              <span className="font-label text-xs font-semibold text-on-surface-variant">
                Supervisor Official Remark
              </span>
              <span className="font-mono text-xs font-medium text-on-surface-variant">
                Dr. Kamran · UAJK
              </span>
            </div>
            <p className="font-body text-sm text-pretty">{displayedRemark}</p>
          </article>
        </div>
      </main>

      <QrPassModal open={qrOpen} onClose={() => setQrOpen(false)} mode="home" />

      {/* Role Assignment Confirmation Modal */}
      <ModalShell
        open={roleModalOpen}
        onClose={() => setRoleModalOpen(false)}
        titleId="role-modal-title"
        role="alertdialog"
      >
        <header className="mb-2">
          <h2 id="role-modal-title" className="font-title text-lg font-semibold">
            Confirm Role Assignment
          </h2>
        </header>
        <p className="font-body text-sm text-on-surface-variant mb-4">
          Assign Ayesha Tariq (2024-BMET-018) as BMET Lab Coordinator?
        </p>
        <footer className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => setRoleModalOpen(false)}
            className="px-4 py-2 rounded-full bg-surface-container-low text-on-surface font-label text-sm font-semibold hover:bg-surface-container cursor-pointer min-h-[40px]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              confirmQuickRoleAssignment();
              setRoleModalOpen(false);
            }}
            className="px-4 py-2 rounded-full bg-primary text-on-primary font-label text-sm font-semibold hover:bg-active-amber cursor-pointer min-h-[40px]"
          >
            Confirm Office
          </button>
        </footer>
      </ModalShell>
    </div>
  );
}
