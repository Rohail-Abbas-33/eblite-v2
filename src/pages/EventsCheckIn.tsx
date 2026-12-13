import React, { useState } from 'react';
import {
  CalendarClock,
  CheckCircle2,
  Download,
  Image as ImageIcon,
  ImagePlus,
  Images,
  Pencil,
  Plus,
  QrCode,
  Timer,
  Vote,
} from 'lucide-react';
import { AppHeader } from '../components/AppHeader';
import { ModalCloseButton, ModalShell } from '../components/ModalShell';
import { QrPassModal } from '../components/QrPassModal';
import { useSociety } from '../context/SocietyContext';
import { EventStatus, SocietyEvent } from '../types/eblite';

function formatClock(totalSec: number): string {
  const s = Math.max(0, totalSec);
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d > 0 ? `${d}d ` : ''}${pad(h)}:${pad(m)}:${pad(sec)}`;
}

export function EventsCheckIn() {
  const {
    events,
    memories,
    holdPoll,
    spotOptions,
    mySpotVoteIndex,
    members,
    createEvent,
    updateEvent,
    checkInOrRegisterEvent,
    voteHoldPoll,
    voteSpotOption,
    addCustomSpotOption,
    addEventMemory,
    showToast,
  } = useSociety();

  const [statusFilter, setStatusFilter] = useState<'all' | EventStatus>('all');
  const [qrModalEvent, setQrModalEvent] = useState<SocietyEvent | null>(null);
  const [qrModalOpen, setQrModalOpen] = useState(false);

  // Create / Edit Event Modal
  const [eventModalOpen, setEventModalOpen] = useState(false);
  const [editingEventId, setEditingEventId] = useState<string | null>(null);
  const [evTitle, setEvTitle] = useState('');
  const [evLocation, setEvLocation] = useState('');
  const [evSpot, setEvSpot] = useState('');
  const [evGuest, setEvGuest] = useState('');
  const [evStart, setEvStart] = useState('');
  const [evEnd, setEvEnd] = useState('');
  const [evArrival, setEvArrival] = useState('');
  const [evPts, setEvPts] = useState('15');

  // Poll custom spot input
  const [customSpotText, setCustomSpotText] = useState('');

  // Banner / Memory upload modal
  const [bannerModalOpen, setBannerModalOpen] = useState(false);
  const [bannerTitle, setBannerTitle] = useState('');
  const [bannerUrl, setBannerUrl] = useState('');
  const [bannerFileMeta, setBannerFileMeta] = useState('No image chosen · Zero-bloat preview');
  const [bannerDataUrl, setBannerDataUrl] = useState<string | undefined>(undefined);
  const [bannerFileLabel, setBannerFileLabel] = useState<string | undefined>(undefined);

  const filteredEvents = events.filter(
    (ev) => statusFilter === 'all' || ev.status === statusFilter
  );

  const openCreateModal = () => {
    setEditingEventId(null);
    setEvTitle('');
    setEvLocation('');
    setEvSpot('');
    setEvGuest('');
    setEvStart('');
    setEvEnd('');
    setEvArrival('');
    setEvPts('15');
    setEventModalOpen(true);
  };

  const openEditModal = (ev: SocietyEvent) => {
    setEditingEventId(ev.id);
    setEvTitle(ev.title);
    setEvLocation(ev.location);
    setEvSpot(ev.spot);
    setEvGuest(ev.guest);
    setEvStart(ev.start);
    setEvEnd(ev.end);
    setEvArrival(ev.arrival);
    setEvPts(String(ev.pts));
    setEventModalOpen(true);
  };

  const handleSaveEvent = (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      title: evTitle.trim() || 'MATLAB Simulink Sprint',
      location: evLocation.trim() || 'EE Block',
      spot: evSpot.trim() || 'Lab 1 Bay A',
      guest: evGuest.trim() || 'Dr. Kamran Rashid (Supervisor)',
      start: evStart.trim() || '10:00 AM',
      end: evEnd.trim() || '1:00 PM',
      arrival: evArrival.trim() || '10:15 AM',
      pts: parseInt(evPts, 10) || 15,
    };

    if (editingEventId) {
      updateEvent(editingEventId, payload);
    } else {
      createEvent(payload);
    }
    setEventModalOpen(false);
  };

  const handleBannerFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const kb = Math.max(1, Math.round(file.size / 1024));
    setBannerFileMeta(`${file.name} (${kb} KB · Ready)`);
    setBannerFileLabel(`${file.name} (${kb} KB)`);
    if (!bannerTitle.trim()) {
      setBannerTitle(file.name.replace(/\.[^.]+$/, ''));
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      if (typeof ev.target?.result === 'string') {
        setBannerDataUrl(ev.target.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveBanner = (e: React.FormEvent) => {
    e.preventDefault();
    const title = bannerTitle.trim() || 'Event Memory Photo';
    const source = bannerFileLabel || bannerUrl.trim() || 'drive.google.com/eblite-media';
    addEventMemory(title, source, bannerDataUrl);
    setBannerTitle('');
    setBannerUrl('');
    setBannerFileMeta('No image chosen · Zero-bloat preview');
    setBannerDataUrl(undefined);
    setBannerFileLabel(undefined);
    setBannerModalOpen(false);
  };

  const handleAddCustomSpot = () => {
    if (!customSpotText.trim()) return;
    addCustomSpotOption(customSpotText);
    setCustomSpotText('');
  };

  // Hold poll math
  const holdTotal = holdPoll.yes + holdPoll.maybe + holdPoll.no;
  const pct = (n: number) => (holdTotal > 0 ? Math.round((n / holdTotal) * 100) : 0);

  // Spot poll math
  const spotTotal = spotOptions.reduce((acc, s) => acc + s.votes, 0);
  const leadingSpot = [...spotOptions].sort((a, b) => b.votes - a.votes)[0];
  const leadingSpotName = leadingSpot?.label.split('·')[0].trim() || 'Chella Ground';

  const cardSurface: Record<SocietyEvent['variant'], string> = {
    primary: 'bg-primary-container text-on-primary-container border-primary',
    secondary: 'bg-secondary text-on-secondary border-secondary-container',
    tertiary: 'bg-tertiary text-on-tertiary border-tertiary-container',
  };

  const statusPillMap: Record<EventStatus, { label: string; cls: string }> = {
    live: { label: 'Live Check-In', cls: 'bg-primary text-on-primary' },
    upcoming: {
      label: 'Upcoming · Open Reg',
      cls: 'bg-secondary-container text-on-secondary-container',
    },
    pending: {
      label: 'Pending · Member Poll',
      cls: 'bg-tertiary-container text-on-tertiary-container',
    },
    completed: {
      label: 'Completed',
      cls: 'bg-tertiary-container text-on-tertiary-container',
    },
  };

  return (
    <div className="min-h-screen w-full max-w-md md:max-w-5xl mx-auto flex flex-col">
      <AppHeader
        variant="events"
        onOpenQr={() => {
          setQrModalEvent(events[0] ?? null);
          setQrModalOpen(true);
        }}
      />

      <main className="px-4 md:px-6 pt-4 pb-28 flex flex-col gap-4">
        <div className="flex items-center justify-between gap-2">
          <h1 className="font-headline text-xl font-bold">Events &amp; Banners</h1>
          <button
            type="button"
            onClick={openCreateModal}
            className="px-3.5 py-2 rounded-full bg-primary text-on-primary font-label text-xs font-semibold inline-flex items-center gap-1 hover:bg-active-amber active:scale-95 transition-transform cursor-pointer min-h-[40px]"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>New Event</span>
          </button>
        </div>

        {/* Status Filter Chips */}
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              ['all', `All (${events.length})`, 'bg-primary text-on-primary'],
              ['live', 'Live', 'bg-primary-container text-on-primary-container border border-primary'],
              [
                'upcoming',
                'Upcoming',
                'bg-secondary text-on-secondary border border-secondary-container',
              ],
              [
                'pending',
                'Pending',
                'bg-tertiary text-on-tertiary border border-tertiary-container',
              ],
              [
                'completed',
                'Completed',
                'bg-surface-container-lowest text-on-surface border border-outline-variant',
              ],
            ] as const
          ).map(([key, label, baseCls]) => {
            const active = statusFilter === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setStatusFilter(key)}
                className={`px-3.5 py-1.5 rounded-full font-label text-xs font-semibold cursor-pointer min-h-[36px] transition-shadow ${baseCls} ${
                  active ? 'ring-2 ring-on-surface shadow-sm' : ''
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        {/* Event Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
          {filteredEvents.map((ev) => {
            const pill = statusPillMap[ev.status];
            return (
              <article
                key={ev.id}
                className={`${cardSurface[ev.variant]} border rounded-3xl p-4 shadow-sm flex flex-col gap-3 animate-fade-up`}
              >
                {/* Live Timer Bar */}
                <div className="bg-inverse-surface text-inverse-on-surface rounded-xl px-3 py-1.5 flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-label text-xs font-semibold text-primary">
                    {ev.status === 'live' ? (
                      <Timer className="w-4 h-4" aria-hidden="true" />
                    ) : ev.status === 'upcoming' ? (
                      <CalendarClock className="w-4 h-4" aria-hidden="true" />
                    ) : ev.status === 'pending' ? (
                      <Vote className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                    )}
                    <span>
                      {ev.status === 'live'
                        ? 'LIVE NOW'
                        : ev.status === 'completed'
                        ? 'COMPLETED'
                        : 'STARTS IN'}
                    </span>
                  </span>
                  <span className="font-mono text-xs font-medium tabular-nums text-inverse-on-surface">
                    {ev.status === 'live'
                      ? `${formatClock(ev.elapsedSec ?? 4462)} Elapsed · ${formatClock(
                          ev.remainingSec ?? 8138
                        )} Left`
                      : ev.status === 'completed'
                      ? `${ev.completedDate ?? 'Dec 04'} · ${ev.completedDuration ?? '2h 30m'}`
                      : formatClock(ev.countdownSec ?? 14400)}
                  </span>
                </div>

                {/* Title & Edit/Points */}
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span
                      className={`px-2.5 py-0.5 rounded-full font-label text-xs font-semibold inline-block ${pill.cls}`}
                    >
                      {pill.label}
                    </span>
                    <h2 className="font-title text-lg font-semibold mt-1.5 leading-snug">
                      {ev.title}
                    </h2>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => openEditModal(ev)}
                      aria-label="Edit event"
                      className="w-9 h-9 rounded-full bg-surface-container-lowest text-on-surface border border-outline-variant flex items-center justify-center hover:bg-surface-container-low active:scale-95 transition-transform cursor-pointer"
                    >
                      <Pencil className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <span
                      className={`px-2.5 py-1 rounded-full font-mono text-xs font-semibold tabular-nums ${
                        ev.status === 'live'
                          ? 'bg-inverse-surface text-primary'
                          : ev.variant === 'secondary'
                          ? 'bg-secondary-container text-on-secondary-container'
                          : 'bg-tertiary-container text-on-tertiary-container'
                      }`}
                    >
                      +{ev.pts} pts
                    </span>
                  </div>
                </div>

                {/* Event Metadata Grid */}
                <div className="grid grid-cols-2 gap-2 bg-surface-container-lowest/80 rounded-2xl p-3 border border-outline-variant/40 text-on-surface">
                  <div>
                    <span className="font-label text-[11px] font-semibold text-on-surface-variant">
                      Location
                    </span>
                    <p className="font-label text-xs font-semibold">{ev.location}</p>
                  </div>
                  <div>
                    <span className="font-label text-[11px] font-semibold text-on-surface-variant">
                      Spot
                    </span>
                    <p className="font-label text-xs font-semibold">{ev.spot}</p>
                  </div>
                  <div>
                    <span className="font-label text-[11px] font-semibold text-on-surface-variant">
                      Start · End Time
                    </span>
                    <p className="font-mono text-xs font-medium tabular-nums">
                      {ev.start} – {ev.end}
                    </p>
                  </div>
                  <div>
                    <span className="font-label text-[11px] font-semibold text-on-surface-variant">
                      Guest Arrival
                    </span>
                    <p className="font-mono text-xs font-medium tabular-nums">{ev.arrival}</p>
                  </div>
                  <div className="col-span-2 pt-1.5 border-t border-outline-variant/50">
                    <span className="font-label text-xs font-semibold text-on-surface-variant">
                      Chief Guest:{' '}
                    </span>
                    <span className="font-label text-xs font-semibold">{ev.guest}</span>
                  </div>
                </div>

                {/* Inline Event Banner Strip */}
                {ev.bannerTitle && (
                  <div className="bg-surface-container-lowest rounded-xl px-3 py-2 border border-outline-variant/40 flex items-center justify-between gap-2 text-on-surface">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <ImageIcon
                        className="w-4 h-4 text-on-surface-variant shrink-0"
                        aria-hidden="true"
                      />
                      <span className="font-label text-xs font-semibold truncate">
                        {ev.bannerTitle}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => setBannerModalOpen(true)}
                        className="px-2.5 py-1 rounded-full bg-surface-container-low font-label text-xs font-semibold hover:bg-surface-container cursor-pointer"
                      >
                        Upload
                      </button>
                      <button
                        type="button"
                        onClick={() => showToast(`Downloading ${ev.bannerTitle}...`)}
                        className="px-2.5 py-1 rounded-full bg-primary text-on-primary font-label text-xs font-semibold hover:bg-active-amber cursor-pointer"
                      >
                        Download
                      </button>
                    </div>
                  </div>
                )}

                {/* Interactive 2-Part Poll (Pending Event) */}
                {ev.hasPoll && (
                  <>
                    <div className="bg-surface-container-lowest rounded-2xl p-3 border border-tertiary-container flex flex-col gap-2 text-on-surface">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-label text-xs font-semibold">
                          Poll 1: Should we hold this event?
                        </span>
                        <span className="font-mono text-xs font-medium text-on-surface-variant tabular-nums">
                          {holdTotal} votes
                        </span>
                      </div>

                      {(
                        [
                          ['yes', 'Yes — Hold Event', 'bg-primary'],
                          ['maybe', 'Maybe / Change Plan', 'bg-secondary-container'],
                          ['no', 'No / Postpone', 'bg-tertiary-container'],
                        ] as const
                      ).map(([choiceKey, label, barCls]) => {
                        const count = holdPoll[choiceKey];
                        const p = pct(count);
                        const active = holdPoll.myVote === choiceKey;
                        return (
                          <button
                            key={choiceKey}
                            type="button"
                            onClick={() => voteHoldPoll(choiceKey)}
                            className={`w-full rounded-xl p-2 text-left flex flex-col gap-1 active:scale-[0.99] transition-transform cursor-pointer border ${
                              active
                                ? 'border-primary bg-primary-container/60'
                                : 'border-outline-variant bg-surface-container-low'
                            }`}
                          >
                            <div className="flex items-center justify-between font-label text-xs font-semibold">
                              <span>{label}</span>
                              <span className="font-mono text-xs tabular-nums">
                                {count} ({p}%)
                              </span>
                            </div>
                            <div className="w-full h-1.5 rounded-full bg-surface-container overflow-hidden">
                              <div
                                className={`h-full ${barCls} rounded-full transition-all duration-200`}
                                style={{ width: `${p}%` }}
                              />
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    <div className="bg-surface-container-lowest rounded-2xl p-3 border border-tertiary-container flex flex-col gap-2 text-on-surface">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <span className="font-label text-xs font-semibold">
                          Poll 2: Where should we hold it?
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full bg-primary-container text-on-primary-container font-label text-[11px] font-semibold">
                          Leading: {leadingSpotName}
                        </span>
                      </div>

                      <div className="flex flex-col gap-1.5">
                        {spotOptions.map((opt, idx) => {
                          const p = spotTotal > 0 ? Math.round((opt.votes / spotTotal) * 100) : 0;
                          const active = mySpotVoteIndex === idx;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => voteSpotOption(idx)}
                              className={`w-full rounded-xl px-3 py-2 flex items-center justify-between font-label text-xs font-semibold active:scale-[0.99] transition-transform cursor-pointer border ${
                                active
                                  ? 'border-primary bg-primary-container/50'
                                  : 'border-outline-variant bg-surface-container-low'
                              }`}
                            >
                              <span className="truncate pr-2">{opt.label}</span>
                              <span className="font-mono text-xs tabular-nums shrink-0">
                                {opt.votes} ({p}%)
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      <div className="flex items-center gap-1.5 pt-1">
                        <input
                          type="text"
                          value={customSpotText}
                          onChange={(e) => setCustomSpotText(e.target.value)}
                          placeholder="Leader add custom location & spot..."
                          className="flex-1 min-w-0 rounded-full bg-surface-container-low border border-outline-variant px-3 py-1.5 font-body text-xs text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                        />
                        <button
                          type="button"
                          onClick={handleAddCustomSpot}
                          className="px-3 py-1.5 rounded-full bg-primary text-on-primary font-label text-xs font-semibold shrink-0 hover:bg-active-amber cursor-pointer"
                        >
                          + Spot
                        </button>
                      </div>
                    </div>
                  </>
                )}

                {/* Card Footer Actions */}
                <div className="flex items-center justify-between gap-2 pt-1">
                  {ev.status === 'live' ? (
                    <>
                      <span className="font-mono text-xs font-semibold tabular-nums">
                        {ev.checkedInCount ?? 4} / {ev.totalEligibleCount ?? members.length}
                        {ev.checkedIn ? ' Checked In' : ''}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setQrModalEvent(ev);
                            setQrModalOpen(true);
                          }}
                          className="px-3 py-2 rounded-full bg-surface-container-lowest text-on-surface border border-primary font-label text-xs font-semibold inline-flex items-center gap-1 active:scale-95 transition-transform cursor-pointer min-h-[38px]"
                        >
                          <QrCode className="w-4 h-4" aria-hidden="true" />
                          <span>Pass</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => checkInOrRegisterEvent(ev.id)}
                          className={`px-3.5 py-2 rounded-full font-label text-xs font-semibold shadow-sm active:scale-95 transition-transform cursor-pointer min-h-[38px] ${
                            ev.checkedIn
                              ? 'bg-inverse-surface text-primary'
                              : 'bg-primary text-on-primary hover:bg-active-amber'
                          }`}
                        >
                          {ev.checkedIn ? 'Checked In ✓' : `Check In (+${ev.pts} pts)`}
                        </button>
                      </div>
                    </>
                  ) : ev.status === 'completed' ? (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setQrModalEvent(ev);
                          setQrModalOpen(true);
                        }}
                        className="px-3 py-2 rounded-full bg-surface-container-lowest text-on-surface border border-tertiary-container font-label text-xs font-semibold inline-flex items-center gap-1 active:scale-95 transition-transform cursor-pointer min-h-[38px]"
                      >
                        <QrCode className="w-4 h-4" aria-hidden="true" />
                        <span>Event Pass</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => showToast(`Downloading ${ev.bannerTitle ?? ev.title}...`)}
                        className="px-3.5 py-2 rounded-full bg-primary text-on-primary font-label text-xs font-semibold inline-flex items-center gap-1 hover:bg-active-amber active:scale-95 transition-transform cursor-pointer min-h-[38px]"
                      >
                        <Download className="w-4 h-4" aria-hidden="true" />
                        <span>Banner</span>
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setQrModalEvent(ev);
                          setQrModalOpen(true);
                        }}
                        className="px-3 py-2 rounded-full bg-surface-container-lowest text-on-surface border border-outline-variant font-label text-xs font-semibold inline-flex items-center gap-1 active:scale-95 transition-transform cursor-pointer min-h-[38px]"
                      >
                        <QrCode className="w-4 h-4" aria-hidden="true" />
                        <span>Event Pass</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => checkInOrRegisterEvent(ev.id)}
                        className={`px-4 py-2 rounded-full font-label text-xs font-semibold shrink-0 active:scale-95 transition-transform cursor-pointer min-h-[38px] ${
                          ev.registered
                            ? 'bg-inverse-surface text-primary'
                            : 'bg-primary text-on-primary hover:bg-active-amber'
                        }`}
                      >
                        {ev.registered ? 'Registered ✓' : 'Register'}
                      </button>
                    </>
                  )}
                </div>
              </article>
            );
          })}
        </div>

        {/* Event Memories & Photo Gallery */}
        <section
          aria-label="Event Memories and Photo Gallery"
          className="bg-secondary text-on-secondary border border-secondary-container rounded-3xl p-4 flex flex-col gap-3 animate-fade-up"
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-title text-base font-semibold">Event Memories &amp; Photos</h2>
              <p className="font-label text-xs font-semibold text-on-surface-variant">
                Upload event photos, banners &amp; memories
              </p>
            </div>
            <button
              type="button"
              onClick={() => setBannerModalOpen(true)}
              className="px-3.5 py-2 rounded-full bg-primary text-on-primary font-label text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-active-amber active:scale-95 transition-transform shrink-0 cursor-pointer min-h-[38px]"
            >
              <ImagePlus className="w-4 h-4" aria-hidden="true" />
              <span>+ Photo</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {memories.map((mem) => (
              <div
                key={mem.id}
                className="p-2.5 rounded-2xl bg-surface-container-lowest border border-secondary-container flex items-center justify-between gap-2.5"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  {mem.thumbUrl ? (
                    <img
                      src={mem.thumbUrl}
                      alt={mem.title}
                      className="w-11 h-11 rounded-xl object-cover border border-secondary-container shrink-0"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div
                      className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                        mem.variant === 'primary'
                          ? 'bg-primary-container text-on-primary-container'
                          : 'bg-tertiary text-on-tertiary'
                      }`}
                    >
                      {mem.icon === 'collections' ? (
                        <Images className="w-5 h-5" aria-hidden="true" />
                      ) : (
                        <ImageIcon className="w-5 h-5" aria-hidden="true" />
                      )}
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="font-label text-xs font-semibold text-on-surface truncate">
                      {mem.title}
                    </p>
                    <p className="font-mono text-xs text-on-surface-variant truncate">
                      {mem.sourceUrl}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => showToast(`Downloading ${mem.title}...`)}
                  className="px-3 py-1.5 rounded-full bg-primary text-on-primary font-label text-xs font-semibold inline-flex items-center gap-1 shrink-0 hover:bg-active-amber active:scale-95 transition-transform cursor-pointer min-h-[36px]"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Download</span>
                </button>
              </div>
            ))}
          </div>
        </section>
      </main>

      <QrPassModal
        open={qrModalOpen}
        onClose={() => setQrModalOpen(false)}
        mode="event"
        event={qrModalEvent}
      />

      {/* Create / Edit Event Modal */}
      <ModalShell
        open={eventModalOpen}
        onClose={() => setEventModalOpen(false)}
        titleId="ev-modal-heading"
      >
        <header className="flex items-center justify-between mb-3">
          <h2 id="ev-modal-heading" className="font-title text-lg font-semibold">
            {editingEventId ? 'Edit Event Details' : 'Create Society Event'}
          </h2>
          <ModalCloseButton onClick={() => setEventModalOpen(false)} />
        </header>
        <form onSubmit={handleSaveEvent} className="flex flex-col gap-2.5">
          <input
            type="text"
            value={evTitle}
            onChange={(e) => setEvTitle(e.target.value)}
            placeholder="Event title (e.g. MATLAB Simulink Sprint)"
            className="w-full rounded-xl bg-surface-container-low border border-outline-variant px-3 py-2 font-body text-sm"
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              value={evLocation}
              onChange={(e) => setEvLocation(e.target.value)}
              placeholder="Location (e.g. UAJK Main Hall)"
              className="w-full rounded-xl bg-surface-container-low border border-outline-variant px-3 py-2 font-body text-sm"
            />
            <input
              type="text"
              value={evSpot}
              onChange={(e) => setEvSpot(e.target.value)}
              placeholder="Spot (e.g. Auditorium Stage)"
              className="w-full rounded-xl bg-surface-container-low border border-outline-variant px-3 py-2 font-body text-sm"
            />
          </div>
          <input
            type="text"
            value={evGuest}
            onChange={(e) => setEvGuest(e.target.value)}
            placeholder="Chief Guest (Name & Designation)"
            className="w-full rounded-xl bg-surface-container-low border border-outline-variant px-3 py-2 font-body text-sm"
          />
          <div className="grid grid-cols-3 gap-1.5">
            <input
              type="text"
              value={evStart}
              onChange={(e) => setEvStart(e.target.value)}
              placeholder="Start (2:00 PM)"
              className="w-full rounded-xl bg-surface-container-low border border-outline-variant px-2.5 py-2 font-mono text-xs"
            />
            <input
              type="text"
              value={evEnd}
              onChange={(e) => setEvEnd(e.target.value)}
              placeholder="End (5:30 PM)"
              className="w-full rounded-xl bg-surface-container-low border border-outline-variant px-2.5 py-2 font-mono text-xs"
            />
            <input
              type="text"
              value={evArrival}
              onChange={(e) => setEvArrival(e.target.value)}
              placeholder="Guest (2:15 PM)"
              className="w-full rounded-xl bg-surface-container-low border border-outline-variant px-2.5 py-2 font-mono text-xs"
            />
          </div>
          <input
            type="number"
            value={evPts}
            onChange={(e) => setEvPts(e.target.value)}
            placeholder="Points (+15)"
            className="w-full rounded-xl bg-surface-container-low border border-outline-variant px-3 py-2 font-mono text-sm"
          />
          <footer className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setEventModalOpen(false)}
              className="px-4 py-2 rounded-full bg-surface-container-low text-on-surface font-label text-sm font-semibold cursor-pointer min-h-[40px]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-full bg-primary text-on-primary font-label text-sm font-semibold hover:bg-active-amber cursor-pointer min-h-[40px]"
            >
              {editingEventId ? 'Save Changes' : 'Publish Event'}
            </button>
          </footer>
        </form>
      </ModalShell>

      {/* Banner / Memory Upload Modal */}
      <ModalShell
        open={bannerModalOpen}
        onClose={() => setBannerModalOpen(false)}
        titleId="banner-upload-title"
      >
        <header className="flex items-center justify-between mb-3">
          <h2 id="banner-upload-title" className="font-title text-lg font-semibold">
            Upload Banner or Memory
          </h2>
          <ModalCloseButton onClick={() => setBannerModalOpen(false)} />
        </header>
        <form onSubmit={handleSaveBanner} className="flex flex-col gap-2.5">
          <input
            type="text"
            value={bannerTitle}
            onChange={(e) => setBannerTitle(e.target.value)}
            placeholder="Title (e.g. Chella Ground Expo Photo)"
            className="w-full rounded-xl bg-surface-container-low border border-outline-variant px-3 py-2 font-body text-sm"
          />
          <label className="flex flex-col gap-1 p-3 rounded-xl bg-secondary text-on-secondary border border-secondary-container cursor-pointer">
            <span className="font-label text-xs font-semibold">
              Select Photo / Banner from Device
            </span>
            <input
              type="file"
              accept="image/*"
              onChange={handleBannerFileChange}
              className="font-mono text-xs"
            />
            <span className="font-mono text-xs text-on-surface-variant">{bannerFileMeta}</span>
          </label>
          <input
            type="url"
            value={bannerUrl}
            onChange={(e) => setBannerUrl(e.target.value)}
            placeholder="Or paste external URL (https://drive.google.com/...)"
            className="w-full rounded-xl bg-surface-container-low border border-outline-variant px-3 py-2 font-mono text-xs"
          />
          <footer className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setBannerModalOpen(false)}
              className="px-4 py-2 rounded-full bg-surface-container-low text-on-surface font-label text-sm font-semibold cursor-pointer min-h-[40px]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-full bg-primary text-on-primary font-label text-sm font-semibold hover:bg-active-amber cursor-pointer min-h-[40px]"
            >
              Upload / Save
            </button>
          </footer>
        </form>
      </ModalShell>
    </div>
  );
}
