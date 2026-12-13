import React from 'react';
import { FolderKanban, Home, QrCode, Users, Wallet } from 'lucide-react';
import { useSociety } from '../context/SocietyContext';
import { ScreenId } from '../types/eblite';

const NAV_ITEMS: Array<{
  id: Exclude<ScreenId, 'auth'>;
  label: string;
  Icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}> = [
  { id: 'home', label: 'Home', Icon: Home },
  { id: 'directory', label: 'Directory', Icon: Users },
  { id: 'events', label: 'Events', Icon: QrCode },
  { id: 'vault', label: 'Vault', Icon: FolderKanban },
  { id: 'budget', label: 'Budget', Icon: Wallet },
];

export function BottomDock() {
  const { activeScreen, setActiveScreen } = useSociety();

  return (
    <nav
      aria-label="Primary"
      className="fixed bottom-4 left-4 right-4 z-40 max-w-md md:max-w-lg mx-auto"
    >
      <div className="grid grid-cols-5 gap-1 p-1.5 rounded-full bg-surface-container-lowest/95 backdrop-blur-md border border-outline-variant shadow-xl">
        {NAV_ITEMS.map(({ id, label, Icon }) => {
          const isActive = activeScreen === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setActiveScreen(id)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex flex-col items-center justify-center py-1.5 px-1 rounded-full transition-colors duration-150 cursor-pointer min-h-[44px] ${
                isActive
                  ? 'bg-primary text-on-primary shadow-sm'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low'
              }`}
            >
              <Icon className="w-[18px] h-[18px]" strokeWidth={isActive ? 2.4 : 2} aria-hidden="true" />
              <span className="font-label text-[11px] leading-[14px] font-semibold mt-0.5 whitespace-nowrap">
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
