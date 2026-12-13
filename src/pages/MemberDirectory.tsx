import React, { useRef, useState } from 'react';
import {
  Award,
  Camera,
  FileCheck2,
  FilePenLine,
  Images,
  Landmark,
  Search,
  UserSearch,
} from 'lucide-react';
import { AppHeader } from '../components/AppHeader';
import { ModalShell } from '../components/ModalShell';
import { useSociety } from '../context/SocietyContext';
import { Member } from '../types/eblite';

export function MemberDirectory() {
  const { members, wings, updateAvatarFor, assignOfficeRole } = useSociety();

  const [view, setView] = useState<'members' | 'wings'>('members');
  const [searchQuery, setSearchQuery] = useState('');
  const [deptFilter, setDeptFilter] = useState<'all' | 'EE' | 'BMET'>('all');

  const [assignTarget, setAssignTarget] = useState<Member | null>(null);
  const [selectedOffice, setSelectedOffice] = useState('Technical Lead');

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [avatarTargetName, setAvatarTargetName] = useState('');

  const eeCount = members.filter((m) => m.dept === 'EE').length;
  const bmetCount = members.filter((m) => m.dept === 'BMET').length;

  const filteredMembers = members.filter((m) => {
    const matchesDept = deptFilter === 'all' || m.dept === deptFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !q || m.name.toLowerCase().includes(q) || m.roll.toLowerCase().includes(q);
    return matchesDept && matchesQuery;
  });

  const handlePickAvatar = (name: string) => {
    setAvatarTargetName(name);
    fileInputRef.current?.click();
  };

  const handleAvatarFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !avatarTargetName) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      if (typeof ev.target?.result === 'string') {
        updateAvatarFor(avatarTargetName, ev.target.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const cardSurfaceClass: Record<Member['variant'], string> = {
    primary: 'bg-primary-container text-on-primary-container border-primary',
    secondary: 'bg-secondary text-on-secondary border-secondary-container',
    tertiary: 'bg-tertiary text-on-tertiary border-tertiary-container',
  };

  const avatarBgClass: Record<Member['variant'], string> = {
    primary: 'bg-primary text-on-primary',
    secondary: 'bg-secondary-container text-on-secondary-container',
    tertiary: 'bg-tertiary-container text-on-tertiary-container',
  };

  const roleBadgeClass = (member: Member) => {
    if (member.role === 'President') return 'bg-primary text-on-primary';
    if (member.role === 'Vice President')
      return 'bg-secondary-container text-on-secondary-container';
    if (member.variant === 'tertiary') return 'bg-surface-container-lowest text-on-surface';
    return 'bg-secondary-container text-on-secondary-container';
  };

  const getInitials = (name: string) =>
    name
      .split(/\s+/)
      .map((w) => w[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();

  const supervisor = wings.find((w) => w.icon === 'fact_check') ?? wings[0];
  const wingList = wings.filter((w) => w.id !== supervisor?.id);
  const presidentMember = members.find((m) => m.role === 'President') ?? members[0];
  const vpMember = members.find((m) => m.role === 'Vice President') ?? members[1];

  const wingIcons = {
    fact_check: FileCheck2,
    account_balance: Landmark,
    edit_note: FilePenLine,
    photo_library: Images,
  };

  return (
    <div className="min-h-screen w-full max-w-md md:max-w-5xl mx-auto flex flex-col">
      <AppHeader variant="directory" />

      <main className="px-4 md:px-6 pt-4 pb-28 flex flex-col gap-4">
        <div className="flex items-center justify-between gap-2">
          <h1 className="font-headline text-xl font-bold">Directory &amp; Team</h1>
          <span className="font-label text-xs font-semibold text-on-surface-variant">
            President / VP Assign
          </span>
        </div>

        {/* Segmented View Switcher: Live Members vs Team & Wings */}
        <div
          role="tablist"
          aria-label="Directory views"
          className="grid grid-cols-2 gap-1 p-1 rounded-full bg-surface-container-low border border-outline-variant max-w-md"
        >
          <button
            type="button"
            role="tab"
            aria-selected={view === 'members'}
            onClick={() => setView('members')}
            className={`px-3 py-2 rounded-full font-label text-xs font-semibold transition-colors duration-150 cursor-pointer min-h-[40px] ${
              view === 'members'
                ? 'bg-primary text-on-primary shadow-sm'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            Members ({members.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={view === 'wings'}
            onClick={() => setView('wings')}
            className={`px-3 py-2 rounded-full font-label text-xs font-semibold transition-colors duration-150 cursor-pointer min-h-[40px] ${
              view === 'wings'
                ? 'bg-primary text-on-primary shadow-sm'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            Team &amp; Wings
          </button>
        </div>

        {view === 'members' ? (
          <div className="flex flex-col gap-3 animate-fade-up">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <label className="relative flex items-center flex-1 max-w-lg">
                <Search
                  className="w-4 h-4 absolute left-3.5 text-on-surface-variant pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search registered members by name or roll..."
                  className="w-full rounded-full bg-surface-container-lowest border border-outline-variant pl-10 pr-4 py-2.5 font-body text-sm text-on-surface focus:outline-none focus:border-on-surface focus:ring-2 focus:ring-primary"
                />
              </label>

              <div className="flex items-center gap-1.5">
                {(
                  [
                    ['all', `All (${members.length})`],
                    ['EE', `EE (${eeCount})`],
                    ['BMET', `BMET (${bmetCount})`],
                  ] as const
                ).map(([key, label]) => {
                  const active = deptFilter === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setDeptFilter(key)}
                      className={`px-3.5 py-2 rounded-full font-label text-xs font-semibold transition-colors cursor-pointer min-h-[38px] tabular-nums ${
                        active
                          ? 'bg-primary text-on-primary shadow-sm'
                          : 'bg-surface-container-lowest text-on-surface border border-outline-variant hover:bg-surface-container-low'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>

            {filteredMembers.length > 0 ? (
              <section className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {filteredMembers.map((member) => (
                  <article
                    key={member.id}
                    className={`${cardSurfaceClass[member.variant]} border rounded-3xl p-3.5 flex items-center justify-between gap-2.5`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <button
                        type="button"
                        onClick={() => handlePickAvatar(member.name)}
                        title="Update profile picture"
                        className={`relative w-11 h-11 rounded-full ${avatarBgClass[member.variant]} font-headline text-sm font-bold flex items-center justify-center shrink-0 overflow-hidden cursor-pointer`}
                      >
                        {member.avatarUrl ? (
                          <img
                            src={member.avatarUrl}
                            alt={member.name}
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                        ) : (
                          <span>{getInitials(member.name)}</span>
                        )}
                        <span className="absolute bottom-0 right-0 w-4 h-4 rounded-full bg-inverse-surface text-primary flex items-center justify-center">
                          <Camera className="w-2.5 h-2.5" aria-hidden="true" />
                        </span>
                      </button>

                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <h2 className="font-title text-base font-semibold truncate">
                            {member.name}
                          </h2>
                          <span
                            className={`px-2 py-0.5 rounded-full font-label text-[11px] font-semibold whitespace-nowrap ${roleBadgeClass(
                              member
                            )}`}
                          >
                            {member.role}
                          </span>
                        </div>
                        <p className="font-mono text-xs font-medium tabular-nums mt-0.5">
                          {member.roll} · {member.points} pts
                        </p>
                      </div>
                    </div>

                    {member.role === 'President' ? (
                      <span
                        className="w-9 h-9 flex items-center justify-center shrink-0"
                        title="Society President"
                      >
                        <Award className="w-5 h-5" aria-hidden="true" />
                      </span>
                    ) : member.role === 'Vice President' ? (
                      <button
                        type="button"
                        onClick={() => {
                          setAssignTarget(member);
                          setSelectedOffice('Vice President');
                        }}
                        className="px-3 py-2 rounded-full bg-surface-container-lowest text-on-surface border border-outline-variant font-label text-xs font-semibold active:scale-95 transition-transform shrink-0 cursor-pointer min-h-[38px]"
                      >
                        Edit Office
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setAssignTarget(member);
                          setSelectedOffice('Technical Lead');
                        }}
                        className="px-3 py-2 rounded-full bg-primary text-on-primary font-label text-xs font-semibold hover:bg-active-amber active:scale-95 transition-transform shrink-0 cursor-pointer min-h-[38px]"
                      >
                        Assign Office
                      </button>
                    )}
                  </article>
                ))}
              </section>
            ) : (
              <div className="bg-surface-container-lowest border border-outline-variant rounded-3xl p-6 text-center flex flex-col items-center gap-1.5">
                <UserSearch className="w-7 h-7 text-on-surface-variant" aria-hidden="true" />
                <p className="font-title text-base font-semibold">No members match your search</p>
                <p className="font-body text-sm text-on-surface-variant">
                  Try another name, roll number, or department filter.
                </p>
              </div>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 animate-fade-up">
            {/* Supervisor Card */}
            {supervisor && (
              <article className="bg-secondary text-on-secondary border border-secondary-container rounded-3xl p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <button
                    type="button"
                    onClick={() => handlePickAvatar(supervisor.name)}
                    title="Update Supervisor photo"
                    className="relative w-12 h-12 rounded-full bg-secondary-container text-on-secondary-container font-headline text-sm font-bold flex items-center justify-center shrink-0 overflow-hidden cursor-pointer"
                  >
                    {supervisor.avatarUrl ? (
                      <img
                        src={supervisor.avatarUrl}
                        alt={supervisor.name}
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <span>{getInitials(supervisor.name)}</span>
                    )}
                    <span className="absolute bottom-0 right-0 w-4 h-4 rounded-full bg-inverse-surface text-primary flex items-center justify-center">
                      <Camera className="w-2.5 h-2.5" aria-hidden="true" />
                    </span>
                  </button>
                  <div className="min-w-0">
                    <span className="px-2.5 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-label text-xs font-semibold">
                      Supervisor
                    </span>
                    <h2 className="font-title text-base font-semibold mt-1 truncate">
                      {supervisor.name}
                    </h2>
                    <p className="font-label text-xs font-semibold text-on-surface-variant">
                      {supervisor.wingSubtitle}
                    </p>
                  </div>
                </div>
                <FileCheck2 className="w-5 h-5 shrink-0" aria-hidden="true" />
              </article>
            )}

            {/* Core Body & Junior Core */}
            <article className="bg-primary-container text-on-primary-container border border-primary rounded-3xl p-4 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h2 className="font-title text-base font-semibold">Core Body &amp; Junior Core</h2>
                <span className="px-2.5 py-0.5 rounded-full bg-primary text-on-primary font-label text-xs font-semibold">
                  Executive
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {[presidentMember, vpMember].filter(Boolean).map((exec) => (
                  <div
                    key={exec.id}
                    className="bg-surface-container-lowest rounded-2xl p-2.5 flex items-center gap-2"
                  >
                    <button
                      type="button"
                      onClick={() => handlePickAvatar(exec.name)}
                      title={`Update ${exec.role} photo`}
                      className={`relative w-9 h-9 rounded-full font-label text-xs font-bold flex items-center justify-center shrink-0 overflow-hidden cursor-pointer ${
                        exec.role === 'President'
                          ? 'bg-primary text-on-primary'
                          : 'bg-secondary-container text-on-secondary-container'
                      }`}
                    >
                      {exec.avatarUrl ? (
                        <img
                          src={exec.avatarUrl}
                          alt={exec.name}
                          className="w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <span>{getInitials(exec.name)}</span>
                      )}
                    </button>
                    <div className="min-w-0">
                      <p className="font-label text-xs font-semibold truncate text-on-surface">
                        {exec.name}
                      </p>
                      <p className="font-label text-[11px] font-semibold text-on-surface-variant truncate">
                        {exec.role}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </article>

            {/* Operational Wings */}
            {wingList.map((wing) => {
              const Icon = wingIcons[wing.icon];
              return (
                <article
                  key={wing.id}
                  className={`${cardSurfaceClass[wing.variant]} border rounded-3xl p-4 flex items-center justify-between gap-3`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <button
                      type="button"
                      onClick={() => handlePickAvatar(wing.name)}
                      title={`Update ${wing.title} photo`}
                      className={`relative w-11 h-11 rounded-full ${avatarBgClass[wing.variant]} font-headline text-sm font-bold flex items-center justify-center shrink-0 overflow-hidden cursor-pointer`}
                    >
                      {wing.avatarUrl ? (
                        <img
                          src={wing.avatarUrl}
                          alt={wing.name}
                          className="w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <span>{getInitials(wing.name)}</span>
                      )}
                      <span className="absolute bottom-0 right-0 w-4 h-4 rounded-full bg-inverse-surface text-primary flex items-center justify-center">
                        <Camera className="w-2.5 h-2.5" aria-hidden="true" />
                      </span>
                    </button>
                    <div className="min-w-0">
                      <h3 className="font-title text-base font-semibold truncate">
                        {wing.wingTitle}
                      </h3>
                      <p className="font-label text-xs font-semibold text-on-surface-variant truncate">
                        {wing.wingSubtitle}
                      </p>
                    </div>
                  </div>
                  <Icon className="w-5 h-5 shrink-0" aria-hidden="true" />
                </article>
              );
            })}
          </div>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleAvatarFileChange}
          className="sr-only"
        />
      </main>

      {/* Role Assignment Confirmation Modal */}
      <ModalShell
        open={Boolean(assignTarget)}
        onClose={() => setAssignTarget(null)}
        titleId="dir-role-title"
        role="alertdialog"
      >
        <header className="mb-2">
          <h2 id="dir-role-title" className="font-title text-lg font-semibold">
            Assign Society Office
          </h2>
        </header>
        <p className="font-body text-sm text-on-surface-variant mb-3">
          {assignTarget
            ? `Assign an executive office to ${assignTarget.name} (${assignTarget.roll}).`
            : 'Select an office for this member:'}
        </p>
        <select
          value={selectedOffice}
          onChange={(e) => setSelectedOffice(e.target.value)}
          className="w-full rounded-xl bg-surface-container-low border border-outline-variant px-3 py-2.5 font-body text-sm text-on-surface mb-4 focus:outline-none focus:ring-2 focus:ring-primary"
        >
          <option value="Technical Lead">Technical Lead</option>
          <option value="BMET Lab Coordinator">BMET Lab Coordinator</option>
          <option value="Event Secretary">Event Secretary</option>
          <option value="Media Lead">Media Lead</option>
          <option value="Vice President">Vice President</option>
        </select>
        <footer className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => setAssignTarget(null)}
            className="px-4 py-2 rounded-full bg-surface-container-low text-on-surface font-label text-sm font-semibold hover:bg-surface-container cursor-pointer min-h-[40px]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              if (assignTarget) {
                assignOfficeRole(assignTarget.name, selectedOffice);
              }
              setAssignTarget(null);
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
