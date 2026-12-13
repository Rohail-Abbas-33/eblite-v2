import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import {
  AccountRole,
  BudgetEntry,
  CurrentSession,
  Department,
  EventMemory,
  HoldPollVotes,
  Member,
  MemberDept,
  ScreenId,
  SocietyEvent,
  SpotOption,
  StudyResource,
  WingMember,
} from '../types/eblite';
import {
  INITIAL_BUDGET_LEDGER,
  INITIAL_BUDGET_REMARK,
  INITIAL_EVENTS,
  INITIAL_HOLD_POLL,
  INITIAL_HOME_REMARK,
  INITIAL_MEMBERS,
  INITIAL_MEMORIES,
  INITIAL_SESSION,
  INITIAL_SPOT_OPTIONS,
  INITIAL_STUDY_RESOURCES,
  INITIAL_WINGS,
} from '../data/seedData';

const STORAGE_KEY = 'eblite_society_state_v2';

interface PersistedState {
  session: CurrentSession;
  members: Member[];
  wings: WingMember[];
  events: SocietyEvent[];
  memories: EventMemory[];
  holdPoll: HoldPollVotes;
  spotOptions: SpotOption[];
  mySpotVoteIndex: number;
  studyResources: StudyResource[];
  budgetFunds: number;
  budgetExpense: number;
  budgetSaving: number;
  budgetLedger: BudgetEntry[];
  supervisorRemark: string;
  homeSpotlightDismissed: boolean;
  quickRoleAssigned: boolean;
  budgetPreviewRole: 'president' | 'vp' | 'student';
}

interface ToastState {
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}

interface SocietyContextValue extends PersistedState {
  activeScreen: ScreenId;
  setActiveScreen: (screen: ScreenId) => void;
  toast: ToastState | null;
  showToast: (message: string, actionLabel?: string, onAction?: () => void) => void;
  dismissToast: () => void;

  // Auth actions
  signInUser: (role: AccountRole, identifier: string) => void;
  registerUser: (params: {
    role: AccountRole;
    name: string;
    dept: MemberDept;
    roll: string;
    designation?: string;
  }) => void;
  logoutUser: () => void;
  deleteCurrentAccount: () => void;

  // Home & Profile actions
  dismissSpotlight: () => void;
  simulateGateScan: () => void;
  updateAvatarFor: (memberName: string, dataUrl: string) => void;
  confirmQuickRoleAssignment: () => void;

  // Directory actions
  assignOfficeRole: (memberName: string, office: string) => void;

  // Events actions
  createEvent: (data: Omit<SocietyEvent, 'id' | 'status' | 'variant' | 'countdownSec'>) => void;
  updateEvent: (id: string, data: Partial<SocietyEvent>) => void;
  checkInOrRegisterEvent: (eventId: string) => void;
  voteHoldPoll: (choice: 'yes' | 'maybe' | 'no') => void;
  voteSpotOption: (index: number) => void;
  addCustomSpotOption: (label: string) => void;
  addEventMemory: (title: string, sourceUrl: string, thumbUrl?: string) => void;

  // Study Vault actions
  addStudyResource: (params: {
    title: string;
    dept: Department;
    sourceLabel: string;
    url?: string;
    sourceType: 'url' | 'file';
  }) => void;

  // Budget & Remarks actions
  setBudgetPreviewRole: (role: 'president' | 'vp' | 'student') => void;
  addBudgetEntry: (title: string, type: 'funds' | 'expense' | 'saving', amount: number) => void;
  postSupervisorRemark: (text: string) => void;
}

const defaultPersistedState: PersistedState = {
  session: INITIAL_SESSION,
  members: INITIAL_MEMBERS,
  wings: INITIAL_WINGS,
  events: INITIAL_EVENTS,
  memories: INITIAL_MEMORIES,
  holdPoll: INITIAL_HOLD_POLL,
  spotOptions: INITIAL_SPOT_OPTIONS,
  mySpotVoteIndex: 0,
  studyResources: INITIAL_STUDY_RESOURCES,
  budgetFunds: 0,
  budgetExpense: 0,
  budgetSaving: 0,
  budgetLedger: INITIAL_BUDGET_LEDGER,
  supervisorRemark: INITIAL_BUDGET_REMARK,
  homeSpotlightDismissed: false,
  quickRoleAssigned: false,
  budgetPreviewRole: 'student',
};

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultPersistedState;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      ...defaultPersistedState,
      ...parsed,
      session: parsed.session ?? defaultPersistedState.session,
      members: Array.isArray(parsed.members) ? parsed.members : defaultPersistedState.members,
      wings: Array.isArray(parsed.wings) ? parsed.wings : defaultPersistedState.wings,
      events: Array.isArray(parsed.events) && parsed.events.length ? parsed.events : defaultPersistedState.events,
      memories: Array.isArray(parsed.memories) ? parsed.memories : defaultPersistedState.memories,
      spotOptions: Array.isArray(parsed.spotOptions) && parsed.spotOptions.length ? parsed.spotOptions : defaultPersistedState.spotOptions,
      studyResources: Array.isArray(parsed.studyResources) ? parsed.studyResources : defaultPersistedState.studyResources,
      budgetLedger: Array.isArray(parsed.budgetLedger) ? parsed.budgetLedger : defaultPersistedState.budgetLedger,
    };
  } catch {
    return defaultPersistedState;
  }
}

const SocietyContext = createContext<SocietyContextValue | null>(null);

export function SocietyProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [activeScreen, setActiveScreen] = useState<ScreenId>(() =>
    loadInitialState().session.memberId ? 'home' : 'auth'
  );
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [state]);

  // Live second-by-second event timer tick
  useEffect(() => {
    const timer = window.setInterval(() => {
      setState((prev) => ({
        ...prev,
        events: prev.events.map((ev) => {
          if (ev.status === 'live') {
            return {
              ...ev,
              elapsedSec: (ev.elapsedSec ?? 4462) + 1,
              remainingSec: Math.max(0, (ev.remainingSec ?? 8138) - 1),
            };
          }
          if ((ev.status === 'upcoming' || ev.status === 'pending') && typeof ev.countdownSec === 'number') {
            return {
              ...ev,
              countdownSec: Math.max(0, ev.countdownSec - 1),
            };
          }
          return ev;
        }),
      }));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const showToast = (message: string, actionLabel?: string, onAction?: () => void) => {
    setToast({ message, actionLabel, onAction });
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 3400);
  };

  const dismissToast = () => setToast(null);

  const signInUser = (role: AccountRole, identifier: string) => {
    const cleanId = identifier.trim().toLowerCase();
    const matchedMember = state.members.find(
      (m) => m.roll.toLowerCase() === cleanId || m.name.toLowerCase() === cleanId
    );

    const roleLabelMap: Record<AccountRole, string> = {
      student: 'Student',
      president: 'President',
      vp: 'Vice President',
      supervisor: 'Supervisor',
    };

    if (matchedMember) {
      const nextPreviewRole =
        role === 'president' || matchedMember.role === 'President'
          ? 'president'
          : role === 'vp' || matchedMember.role === 'Vice President'
          ? 'vp'
          : 'student';

      setState((prev) => ({
        ...prev,
        session: {
          memberId: matchedMember.id,
          name: matchedMember.name,
          roll: matchedMember.roll,
          dept: matchedMember.dept,
          roleType: role,
          roleLabel: role === 'student' ? matchedMember.role : roleLabelMap[role],
          points: matchedMember.points,
          avatarUrl: matchedMember.avatarUrl,
        },
        budgetPreviewRole: nextPreviewRole,
      }));
      showToast(`Signed in as ${matchedMember.name} (${matchedMember.roll})`);
      setActiveScreen('home');
      return;
    }

    const fallbackName = identifier.trim() || roleLabelMap[role];

    setState((prev) => ({
      ...prev,
      session: {
        ...prev.session,
        memberId: `m-${Date.now()}`,
        name: fallbackName,
        roll: identifier.trim() || '2025-EE-001',
        roleType: role,
        roleLabel: roleLabelMap[role],
      },
      budgetPreviewRole: role === 'president' ? 'president' : role === 'vp' ? 'vp' : 'student',
    }));
    showToast(`Signed in as ${fallbackName} (${roleLabelMap[role]})`);
    setActiveScreen('home');
  };

  const registerUser = (params: {
    role: AccountRole;
    name: string;
    dept: MemberDept;
    roll: string;
    designation?: string;
  }) => {
    const roleLabelMap: Record<AccountRole, string> = {
      student: 'Student',
      president: 'President',
      vp: 'Vice President',
      supervisor: 'Supervisor',
    };
    const roleLabel = roleLabelMap[params.role];
    const cleanName = params.name.trim() || 'New Member';
    const cleanRoll = params.role === 'supervisor' ? 'FACULTY' : params.roll.trim() || '2025-EE-001';
    const variants: Array<'primary' | 'secondary' | 'tertiary'> = ['secondary', 'tertiary', 'primary'];

    const newMember: Member = {
      id: `m-${Date.now()}`,
      name: cleanName,
      roll: cleanRoll,
      dept: params.dept,
      role: roleLabel,
      points: 10,
      variant: variants[state.members.length % variants.length],
      designation: params.designation,
    };

    setState((prev) => ({
      ...prev,
      members: [...prev.members, newMember],
      session: {
        memberId: newMember.id,
        name: newMember.name,
        roll: newMember.roll,
        dept: newMember.dept,
        roleType: params.role,
        roleLabel,
        points: 10,
      },
      budgetPreviewRole: params.role === 'president' ? 'president' : params.role === 'vp' ? 'vp' : 'student',
    }));

    showToast(
      `Verified ${roleLabel.toUpperCase()} (${cleanRoll}) · ${state.members.length + 1} total users`,
      'Enter App',
      () => setActiveScreen('home')
    );
  };

  const logoutUser = () => {
    setState((prev) => ({
      ...prev,
      session: INITIAL_SESSION,
    }));
    showToast('Logged out · Returning to Sign In...');
    setActiveScreen('auth');
  };

  const deleteCurrentAccount = () => {
    setState((prev) => {
      const remaining = prev.members.filter((m) => m.id !== prev.session.memberId);
      return {
        ...prev,
        members: remaining,
        session: INITIAL_SESSION,
      };
    });
    showToast('Account deleted · Returning to Auth Portal');
    setActiveScreen('auth');
  };

  const dismissSpotlight = () => {
    setState((prev) => ({ ...prev, homeSpotlightDismissed: true }));
    showToast('Spotlight dismissed');
  };

  const simulateGateScan = () => {
    setState((prev) => {
      const nextPoints = prev.session.points + 20;
      return {
        ...prev,
        session: { ...prev.session, points: nextPoints },
        members: prev.members.map((m) =>
          m.roll === prev.session.roll || m.name === prev.session.name
            ? { ...m, points: m.points + 20 }
            : m
        ),
      };
    });
    showToast('QR Pass verified (+20 pts added)');
  };

  const updateAvatarFor = (memberName: string, dataUrl: string) => {
    setState((prev) => ({
      ...prev,
      session:
        prev.session.name === memberName
          ? { ...prev.session, avatarUrl: dataUrl }
          : prev.session,
      members: prev.members.map((m) =>
        m.name === memberName ? { ...m, avatarUrl: dataUrl } : m
      ),
      wings: prev.wings.map((w) =>
        w.name === memberName ? { ...w, avatarUrl: dataUrl } : w
      ),
    }));
    showToast(`Updated photo for ${memberName}`);
  };

  const confirmQuickRoleAssignment = () => {
    setState((prev) => ({
      ...prev,
      quickRoleAssigned: true,
    }));
    showToast('Quick role assignment updated');
  };

  const assignOfficeRole = (memberName: string, office: string) => {
    setState((prev) => ({
      ...prev,
      members: prev.members.map((m) =>
        m.name === memberName ? { ...m, role: office } : m
      ),
      session:
        prev.session.name === memberName
          ? {
              ...prev.session,
              roleLabel: office,
              roleType:
                office === 'President'
                  ? 'president'
                  : office === 'Vice President'
                  ? 'vp'
                  : office === 'Supervisor'
                  ? 'supervisor'
                  : 'student',
            }
          : prev.session,
    }));
    showToast(`${memberName} assigned as ${office}`);
  };

  const createEvent = (data: Omit<SocietyEvent, 'id' | 'status' | 'variant' | 'countdownSec'>) => {
    const newEv: SocietyEvent = {
      ...data,
      id: `ev-${Date.now()}`,
      status: 'upcoming',
      variant: 'secondary',
      countdownSec: 14400,
    };
    setState((prev) => ({
      ...prev,
      events: [prev.events[0], newEv, ...prev.events.slice(1)],
    }));
    showToast(`Published: ${data.title}`);
  };

  const updateEvent = (id: string, data: Partial<SocietyEvent>) => {
    setState((prev) => ({
      ...prev,
      events: prev.events.map((ev) => (ev.id === id ? { ...ev, ...data } : ev)),
    }));
    showToast(`Updated: ${data.title ?? 'Event'}`);
  };

  const checkInOrRegisterEvent = (eventId: string) => {
    const target = state.events.find((e) => e.id === eventId);
    if (!target) return;

    if (target.status === 'live') {
      if (target.checkedIn) return;
      setState((prev) => ({
        ...prev,
        session: { ...prev.session, points: prev.session.points + target.pts },
        members: prev.members.map((m) =>
          m.roll === prev.session.roll ? { ...m, points: m.points + target.pts } : m
        ),
        events: prev.events.map((ev) =>
          ev.id === eventId
            ? {
                ...ev,
                checkedIn: true,
                checkedInCount: Math.min(prev.members.length, (ev.checkedInCount ?? 0) + 1),
                totalEligibleCount: prev.members.length,
              }
            : ev
        ),
      }));
      showToast(`${target.title} · +${target.pts} pts credited`);
    } else {
      if (target.registered) return;
      setState((prev) => ({
        ...prev,
        session: { ...prev.session, points: prev.session.points + target.pts },
        members: prev.members.map((m) =>
          m.roll === prev.session.roll ? { ...m, points: m.points + target.pts } : m
        ),
        events: prev.events.map((ev) =>
          ev.id === eventId ? { ...ev, registered: true } : ev
        ),
      }));
      showToast(`Registered for ${target.title} · +${target.pts} pts credited`);
    }
  };

  const voteHoldPoll = (choice: 'yes' | 'maybe' | 'no') => {
    setState((prev) => {
      const next = { ...prev.holdPoll };
      if (next.myVote !== choice) {
        next[next.myVote] = Math.max(0, next[next.myVote] - 1);
        next[choice] += 1;
        next.myVote = choice;
      }
      return { ...prev, holdPoll: next };
    });
    showToast('Vote recorded for Event Poll');
  };

  const voteSpotOption = (index: number) => {
    setState((prev) => {
      if (!prev.spotOptions[index]) return prev;
      if (prev.mySpotVoteIndex === index) return prev;
      const updated = prev.spotOptions.map((opt, idx) => {
        if (idx === prev.mySpotVoteIndex) return { ...opt, votes: Math.max(0, opt.votes - 1) };
        if (idx === index) return { ...opt, votes: opt.votes + 1 };
        return opt;
      });
      return { ...prev, spotOptions: updated, mySpotVoteIndex: index };
    });
    showToast('Location & Spot vote saved');
  };

  const addCustomSpotOption = (label: string) => {
    const clean = label.trim();
    if (!clean) return;
    setState((prev) => {
      const newIdx = prev.spotOptions.length;
      const decremented = prev.spotOptions.map((opt, idx) =>
        idx === prev.mySpotVoteIndex ? { ...opt, votes: Math.max(0, opt.votes - 1) } : opt
      );
      return {
        ...prev,
        spotOptions: [...decremented, { id: `sp-${Date.now()}`, label: clean, votes: 1 }],
        mySpotVoteIndex: newIdx,
      };
    });
    showToast(`Added & voted for ${clean}`);
  };

  const addEventMemory = (title: string, sourceUrl: string, thumbUrl?: string) => {
    const newMem: EventMemory = {
      id: `mem-${Date.now()}`,
      title,
      sourceUrl,
      thumbUrl,
      icon: 'photo_library',
      variant: 'primary',
    };
    setState((prev) => ({
      ...prev,
      memories: [newMem, ...prev.memories],
    }));
    showToast(`Uploaded memory: ${title}`);
  };

  const addStudyResource = (params: {
    title: string;
    dept: Department;
    sourceLabel: string;
    url?: string;
    sourceType: 'url' | 'file';
  }) => {
    const newRes: StudyResource = {
      id: `sr-${Date.now()}`,
      title: params.title,
      dept: params.dept,
      subtitle: `${params.dept} · ${params.sourceType === 'file' ? 'Uploaded File' : 'External URL'}`,
      description:
        params.sourceType === 'file'
          ? 'Zero-bloat device preview attached for immediate download.'
          : 'Zero-storage external Drive / repository resource.',
      sourceLabel: params.sourceLabel,
      url: params.url,
      sourceType: params.sourceType,
      icon: 'description',
      variant: 'secondary',
    };
    setState((prev) => ({
      ...prev,
      studyResources: [newRes, ...prev.studyResources],
    }));
    showToast('Saved to Study Vault');
  };

  const setBudgetPreviewRole = (role: 'president' | 'vp' | 'student') => {
    setState((prev) => ({ ...prev, budgetPreviewRole: role }));
  };

  const addBudgetEntry = (title: string, type: 'funds' | 'expense' | 'saving', amount: number) => {
    const cleanAmt = Math.abs(Math.round(amount)) || 5000;
    setState((prev) => {
      let nextFunds = prev.budgetFunds;
      let nextExpense = prev.budgetExpense;
      let nextSaving = prev.budgetSaving;

      if (type === 'funds') {
        nextFunds += cleanAmt;
        nextSaving = nextFunds - nextExpense;
      } else if (type === 'expense') {
        nextExpense += cleanAmt;
        nextSaving = nextFunds - nextExpense;
      } else {
        nextSaving = cleanAmt;
      }

      const entry: BudgetEntry = {
        id: `b-${Date.now()}`,
        title: title.trim() || 'Society Budget Update',
        type,
        amount: cleanAmt,
        createdAt: new Date().toISOString().slice(0, 10),
      };

      return {
        ...prev,
        budgetFunds: nextFunds,
        budgetExpense: nextExpense,
        budgetSaving: nextSaving,
        budgetLedger: [entry, ...prev.budgetLedger],
      };
    });
    showToast(`Updated · Saving PKR ${
      (type === 'funds'
        ? state.budgetFunds + cleanAmt - state.budgetExpense
        : type === 'expense'
        ? state.budgetFunds - (state.budgetExpense + cleanAmt)
        : cleanAmt
      ).toLocaleString('en-US')
    }`);
  };

  const postSupervisorRemark = (text: string) => {
    const clean = text.trim();
    if (!clean) return;
    setState((prev) => ({
      ...prev,
      supervisorRemark: `"${clean}"`,
    }));
    showToast('Official Supervisor remark posted');
  };

  return (
    <SocietyContext.Provider
      value={{
        ...state,
        activeScreen,
        setActiveScreen,
        toast,
        showToast,
        dismissToast,
        signInUser,
        registerUser,
        logoutUser,
        deleteCurrentAccount,
        dismissSpotlight,
        simulateGateScan,
        updateAvatarFor,
        confirmQuickRoleAssignment,
        assignOfficeRole,
        createEvent,
        updateEvent,
        checkInOrRegisterEvent,
        voteHoldPoll,
        voteSpotOption,
        addCustomSpotOption,
        addEventMemory,
        addStudyResource,
        setBudgetPreviewRole,
        addBudgetEntry,
        postSupervisorRemark,
      }}
    >
      {children}
    </SocietyContext.Provider>
  );
}

export function useSociety() {
  const ctx = useContext(SocietyContext);
  if (!ctx) throw new Error('useSociety must be used inside SocietyProvider');
  return ctx;
}

export const HOME_DEFAULT_REMARK = INITIAL_HOME_REMARK;
