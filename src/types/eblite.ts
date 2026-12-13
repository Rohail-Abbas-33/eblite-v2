export type ScreenId = 'auth' | 'home' | 'directory' | 'events' | 'vault' | 'budget';

export type Department = 'EE' | 'BMET' | 'Shared';
export type MemberDept = 'EE' | 'BMET';
export type AccountRole = 'student' | 'president' | 'vp' | 'supervisor';

export interface Member {
  id: string;
  name: string;
  roll: string;
  dept: MemberDept;
  role: string;
  points: number;
  avatarUrl?: string;
  variant: 'primary' | 'secondary' | 'tertiary';
  designation?: string;
}

export interface WingMember {
  id: string;
  name: string;
  title: string;
  wingTitle: string;
  wingSubtitle: string;
  badge?: string;
  variant: 'primary' | 'secondary' | 'tertiary';
  icon: 'fact_check' | 'account_balance' | 'edit_note' | 'photo_library';
  avatarUrl?: string;
}

export type EventStatus = 'live' | 'upcoming' | 'pending' | 'completed';

export interface SocietyEvent {
  id: string;
  status: EventStatus;
  title: string;
  location: string;
  spot: string;
  guest: string;
  start: string;
  end: string;
  arrival: string;
  pts: number;
  variant: 'primary' | 'secondary' | 'tertiary';
  bannerTitle?: string;
  elapsedSec?: number;
  remainingSec?: number;
  countdownSec?: number;
  completedDate?: string;
  completedDuration?: string;
  checkedIn?: boolean;
  registered?: boolean;
  checkedInCount?: number;
  totalEligibleCount?: number;
  hasPoll?: boolean;
}

export interface EventMemory {
  id: string;
  title: string;
  sourceUrl: string;
  thumbUrl?: string;
  icon: 'photo_library' | 'collections';
  variant: 'primary' | 'tertiary';
}

export interface SpotOption {
  id: string;
  label: string;
  votes: number;
}

export interface HoldPollVotes {
  yes: number;
  maybe: number;
  no: number;
  myVote: 'yes' | 'maybe' | 'no';
}

export interface StudyResource {
  id: string;
  title: string;
  dept: Department;
  subtitle: string;
  description: string;
  sourceLabel: string;
  url?: string;
  sourceType: 'url' | 'file';
  icon: 'folder_shared' | 'ecg_heart' | 'code' | 'description';
  variant: 'primary' | 'secondary' | 'tertiary';
}

export interface BudgetEntry {
  id: string;
  title: string;
  type: 'funds' | 'expense' | 'saving';
  amount: number;
  createdAt: string;
}

export interface CurrentSession {
  memberId: string;
  name: string;
  roll: string;
  dept: MemberDept;
  roleType: AccountRole;
  roleLabel: string;
  points: number;
  avatarUrl?: string;
}
