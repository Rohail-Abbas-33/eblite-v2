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

export const INITIAL_MEMBERS: Member[] = [];

export const INITIAL_WINGS: WingMember[] = [];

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
    checkedInCount: 0,
    totalEligibleCount: 0,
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

export const INITIAL_MEMORIES: EventMemory[] = [];

export const INITIAL_HOLD_POLL: HoldPollVotes = {
  yes: 0,
  maybe: 0,
  no: 0,
  myVote: 'yes',
};

export const INITIAL_SPOT_OPTIONS: SpotOption[] = [
  { id: 'sp-1', label: 'Chella Ground · Pitch Side', votes: 0 },
  { id: 'sp-2', label: 'UAJK Main Hall · Auditorium Stage', votes: 0 },
  { id: 'sp-3', label: 'EE Block · Lab 1 Bay A', votes: 0 },
];

export const INITIAL_STUDY_RESOURCES: StudyResource[] = [];

export const INITIAL_BUDGET_LEDGER: BudgetEntry[] = [];

export const INITIAL_SESSION: CurrentSession = {
  memberId: '',
  name: '',
  roll: '',
  dept: 'EE',
  roleType: 'student',
  roleLabel: 'Student',
  points: 0,
};

export const INITIAL_HOME_REMARK = '';
export const INITIAL_BUDGET_REMARK = '';
