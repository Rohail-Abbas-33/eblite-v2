import { CheckCircle2 } from 'lucide-react';
import { BottomDock } from './components/BottomDock';
import { SocietyProvider, useSociety } from './context/SocietyContext';
import { AuthPortal } from './pages/AuthPortal';
import { BudgetAndId } from './pages/BudgetAndId';
import { EventsCheckIn } from './pages/EventsCheckIn';
import { HomeDashboard } from './pages/HomeDashboard';
import { MemberDirectory } from './pages/MemberDirectory';
import { StudyVault } from './pages/StudyVault';

function EbliteRouter() {
  const { activeScreen, toast } = useSociety();

  return (
    <div className="min-h-screen bg-surface text-on-surface font-body antialiased">
      {activeScreen === 'auth' && <AuthPortal />}
      {activeScreen === 'home' && <HomeDashboard />}
      {activeScreen === 'directory' && <MemberDirectory />}
      {activeScreen === 'events' && <EventsCheckIn />}
      {activeScreen === 'vault' && <StudyVault />}
      {activeScreen === 'budget' && <BudgetAndId />}

      {activeScreen !== 'auth' && <BottomDock />}

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed left-4 right-4 max-w-sm mx-auto bg-inverse-surface text-inverse-on-surface rounded-full px-4 py-2.5 shadow-xl flex items-center justify-between gap-3 z-50 animate-spring-in ${
            activeScreen === 'auth' ? 'bottom-6' : 'top-4'
          }`}
        >
          <div className="flex items-center gap-2 min-w-0">
            <CheckCircle2 className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
            <span className="font-label text-xs font-semibold truncate">{toast.message}</span>
          </div>
          {toast.actionLabel && toast.onAction && (
            <button
              type="button"
              onClick={toast.onAction}
              className="px-3 py-1 rounded-full bg-primary text-on-primary font-label text-xs font-semibold shrink-0 cursor-pointer"
            >
              {toast.actionLabel}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <SocietyProvider>
      <EbliteRouter />
    </SocietyProvider>
  );
}
