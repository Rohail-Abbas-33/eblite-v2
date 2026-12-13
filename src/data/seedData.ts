import {
  BudgetEntry,
  CurrentSession,
  EventMemory,
  HoldPollVotes,
  Member,
  SocietyEvent,
  SpotOption,
  StudyResource,
  WingMember,
} from '../types/eblite';

export const INITIAL_MEMBERS: Member[] = [
  {
    id: 'm-1',
    name: 'Hamza Tariq',
    roll: '2024-EE-042',
    dept: 'EE',
    role: 'President',
    points: 140,
    variant: 'primary',
  },
  {
    id: 'm-2',
    name: 'Zainab Mir',
    roll: '2023-BMET-011',
    dept: 'BMET',
    role: 'Vice President',
    points: 125,
    variant: 'secondary',
  },
  {
    id: 'm-3',
    name: 'Ayesha Tariq',
    roll: '2024-BMET-018',
    dept: 'BMET',
    role: 'Student',
    points: 85,
    variant: 'tertiary',
  },
  {
    id: 'm-4',
    name: 'Usman Rathore',
    roll: '2025-EE-109',
    dept: 'EE',
    role: 'Student',
    points: 60,
    variant: 'secondary',
  },
  {
    id: 'm-5',
    name: 'Bilal Abbasi',
    roll: '2024-EE-076',
    dept: 'EE',
    role: 'Student',
    points: 45,
    variant: 'tertiary',
  },
];

export const INITIAL_WINGS: WingMember[] = [
  {
    id: 'w-1',
    name: 'Dr. Kamran Rashid',
    title: 'Faculty Advisor · Official Remarks',
    wingTitle: 'Dr. Kamran Rashid',
    wingSubtitle: 'Faculty Advisor · Official Remarks',
    badge: 'Supervisor',
    variant: 'secondary',
    icon: 'fact_check',
  },
  {
    id: 'w-2',
    name: 'Saad Ahmed',
    title: 'GM Finance',
    wingTitle: 'Finance Wing',
    wingSubtitle: 'Saad Ahmed (GM Finance) · Budget Vault',
    variant: 'tertiary',
    icon: 'account_balance',
  },
  {
    id: 'w-3',
    name: 'Hira Kazmi',
    title: 'General Secretary',
    wingTitle: 'Secretariat Wing',
    wingSubtitle: 'Hira Kazmi (General Secretary) · Notices',
    variant: 'secondary',
    icon: 'edit_note',
  },
  {
    id: 'w-4',
    name: 'M. Kashif',
    title: 'GM Production',
    wingTitle: 'Production & Media Wing',
    wingSubtitle: 'M. Kashif (GM Production) · Event Banners',
    variant: 'primary',
    icon: 'photo_library',
  },
];

export const INITIAL_EVENTS: SocietyEvent[] = [
  {
    id: 'ev-1',
    status: 'live',
    title: 'Robotics & ECG Lab Expo',
    location: 'UAJK Main Hall',
    spot: 'Auditorium Stage',
    guest: 'Prof. Dr. Tariq Mahmood (Dean Engg.)',
    start: '2:00 PM',
    end: '5:30 PM',
    arrival: '2:15 PM',
    pts: 20,
    variant: 'primary',
    bannerTitle: 'Expo Poster Banner',
    elapsedSec: 4462,
    remainingSec: 8138,
    checkedIn: false,
    checkedInCount: 4,
    totalEligibleCount: 5,
  },
  {
    id: 'ev-2',
    status: 'upcoming',
    title: 'PCB Fabrication Workshop',
    location: 'EE Block',
    spot: 'Lab 1 Bay A',
    guest: 'Engr. Bilal Khan (Senior Lab Engr.)',
    start: '11:00 AM',
    end: '2:00 PM',
    arrival: '11:15 AM',
    pts: 15,
    variant: 'secondary',
    bannerTitle: 'PCB Workshop Banner',
    countdownSec: 412930,
    registered: false,
  },
  {
    id: 'ev-3',
    status: 'pending',
    title: 'EBLITE Sports & Tech Gala',
    location: 'Chella Ground',
    spot: 'Pitch Side',
    guest: 'Dr. Kamran Rashid (Supervisor)',
    start: '9:30 AM',
    end: '4:00 PM',
    arrival: '10:00 AM',
    pts: 15,
    variant: 'tertiary',
    countdownSec: 713700,
    registered: false,
    hasPoll: true,
  },
  {
    id: 'ev-4',
    status: 'completed',
    title: 'Biomedical Sensors Seminar',
    location: 'UAJK Main Hall',
    spot: 'Seminar Room 2',
    guest: 'Dr. Sanaullah (HOD BMET)',
    start: '10:00 AM',
    end: '12:30 PM',
    arrival: '10:15 AM',
    pts: 10,
    variant: 'tertiary',
    completedDate: 'Dec 04',
    completedDuration: '2h 30m',
    bannerTitle: 'BMET Seminar Banner',
  },
];

export const INITIAL_MEMORIES: EventMemory[] = [
  {
    id: 'mem-1',
    title: 'Expo Poster Banner',
    sourceUrl: 'drive.google.com/eblite-expo',
    icon: 'photo_library',
    variant: 'primary',
  },
  {
    id: 'mem-2',
    title: 'BMET Seminar Album',
    sourceUrl: 'photos.app.goo.gl/bmet-2026',
    icon: 'collections',
    variant: 'tertiary',
  },
];

export const INITIAL_HOLD_POLL: HoldPollVotes = {
  yes: 184,
  maybe: 36,
  no: 16,
  myVote: 'yes',
};

export const INITIAL_SPOT_OPTIONS: SpotOption[] = [
  { id: 'sp-1', label: 'Chella Ground · Pitch Side', votes: 128 },
  { id: 'sp-2', label: 'UAJK Main Hall · Auditorium Stage', votes: 68 },
  { id: 'sp-3', label: 'EE Block · Lab 1 Bay A', votes: 40 },
];

export const INITIAL_STUDY_RESOURCES: StudyResource[] = [
  {
    id: 'sr-1',
    title: 'Power Electronics Lab Pack',
    dept: 'EE',
    subtitle: 'EE · Semester 6 · External Drive',
    description: 'Proteus & Simulink circuit files, thyristor lab manuals, and past UAJK papers.',
    sourceLabel: 'drive.google.com/...',
    url: 'https://drive.google.com',
    sourceType: 'url',
    icon: 'folder_shared',
    variant: 'secondary',
  },
  {
    id: 'sr-2',
    title: 'Biomedical Instrumentation Notes',
    dept: 'BMET',
    subtitle: 'BMET · Semester 5 · Notion / Drive',
    description: 'ECG amplifier schematics, SpO2 sensor datasheets, and clinical calibration checklists.',
    sourceLabel: 'docs.google.com/...',
    url: 'https://docs.google.com',
    sourceType: 'url',
    icon: 'ecg_heart',
    variant: 'tertiary',
  },
  {
    id: 'sr-3',
    title: 'Signals & Systems MATLAB Repo',
    dept: 'Shared',
    subtitle: 'EE & BMET · Shared · GitHub',
    description: 'Fourier transform scripts and digital filter lab templates.',
    sourceLabel: 'github.com/eblite-uajk',
    url: 'https://github.com',
    sourceType: 'url',
    icon: 'code',
    variant: 'primary',
  },
];

export const INITIAL_BUDGET_LEDGER: BudgetEntry[] = [
  {
    id: 'b-1',
    title: 'Robotics Expo Component Grant',
    type: 'expense',
    amount: 8500,
    createdAt: '2026-12-10',
  },
  {
    id: 'b-2',
    title: 'Annual Society Dues (Batch 2025)',
    type: 'funds',
    amount: 18000,
    createdAt: '2026-12-01',
  },
];

export const INITIAL_SESSION: CurrentSession = {
  memberId: 'm-1',
  name: 'Hamza Tariq',
  roll: '2024-EE-042',
  dept: 'EE',
  roleType: 'president',
  roleLabel: 'President',
  points: 140,
};

export const INITIAL_HOME_REMARK =
  '"All Study Vault resources must remain external Drive links to keep society cloud storage at zero bloat."';

export const INITIAL_BUDGET_REMARK =
  '"Q4 Robotics & ECG Expo budget approved. Please export the CSV ledger after event close."';
