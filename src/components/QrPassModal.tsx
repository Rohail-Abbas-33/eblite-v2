import { Download } from 'lucide-react';
import { EbliteLogo } from './EbliteLogo';
import { ModalCloseButton, ModalShell } from './ModalShell';
import { useSociety } from '../context/SocietyContext';
import { SocietyEvent } from '../types/eblite';

interface QrPassModalProps {
  open: boolean;
  onClose: () => void;
  mode: 'home' | 'event';
  event?: SocietyEvent | null;
}

export function QrPassModal({ open, onClose, mode, event }: QrPassModalProps) {
  const { session, simulateGateScan, showToast } = useSociety();

  const handleSavePass = () => {
    showToast('Event QR Pass saved to device');
    onClose();
  };

  const handleGateScan = () => {
    simulateGateScan();
    onClose();
  };

  return (
    <ModalShell open={open} onClose={onClose} titleId="qr-modal-title">
      <header className="flex items-start justify-between gap-2 mb-3">
        <div>
          <h2 id="qr-modal-title" className="font-title text-lg font-semibold text-on-surface">
            {mode === 'home' ? 'Instant QR Entry Pass' : 'Event QR Pass'}
          </h2>
          <p className="font-label text-xs font-semibold text-on-surface-variant">
            {mode === 'home'
              ? `${session.name} · ${session.roll}`
              : event?.title || 'Annual Robotics & ECG Expo'}
          </p>
        </div>
        <ModalCloseButton onClick={onClose} />
      </header>

      {mode === 'event' && (
        <div className="rounded-xl bg-secondary text-on-secondary border border-secondary-container p-3 mb-3 font-body text-sm">
          {event
            ? `${event.location} · ${event.spot} · ${event.start} – ${event.end} · Chief Guest: ${event.guest}`
            : 'UAJK Main Hall · Auditorium Stage · 2:00 PM – 5:30 PM · Chief Guest: Engr. Tariq Mahmood (Dean)'}
        </div>
      )}

      <div className="bg-primary-container border border-primary rounded-2xl p-4 flex flex-col items-center gap-2.5 mb-4">
        <div className="flex items-center gap-1.5">
          <EbliteLogo size="sm" />
          <span className="font-label text-xs font-semibold text-on-primary-container">
            EBLITE · EE &amp; BMET PASS
          </span>
        </div>

        {/* Crisp Inline Vector QR Matrix */}
        <svg
          viewBox="0 0 120 120"
          className="w-36 h-36 bg-surface-container-lowest p-2 rounded-xl border border-outline-variant"
          role="img"
          aria-label={`QR Code for ${session.roll}`}
        >
          <rect x="8" y="8" width="28" height="28" fill="#191C1F" />
          <rect x="14" y="14" width="16" height="16" fill="#FFFFFF" />
          <rect x="18" y="18" width="8" height="8" fill="#191C1F" />
          <rect x="84" y="8" width="28" height="28" fill="#191C1F" />
          <rect x="90" y="14" width="16" height="16" fill="#FFFFFF" />
          <rect x="94" y="18" width="8" height="8" fill="#191C1F" />
          <rect x="8" y="84" width="28" height="28" fill="#191C1F" />
          <rect x="14" y="90" width="16" height="16" fill="#FFFFFF" />
          <rect x="18" y="94" width="8" height="8" fill="#191C1F" />
          <rect x="44" y="12" width="8" height="8" fill="#191C1F" />
          <rect x="60" y="12" width="12" height="8" fill="#191C1F" />
          <rect x="48" y="28" width="16" height="8" fill="#191C1F" />
          <rect x="12" y="48" width="12" height="8" fill="#191C1F" />
          <rect x="32" y="44" width="16" height="16" fill="#191C1F" />
          <rect x="56" y="48" width="12" height="12" fill="#191C1F" />
          <rect x="76" y="44" width="12" height="8" fill="#191C1F" />
          <rect x="96" y="48" width="16" height="12" fill="#191C1F" />
          <rect x="44" y="68" width="12" height="12" fill="#191C1F" />
          <rect x="64" y="68" width="16" height="8" fill="#191C1F" />
          <rect x="88" y="68" width="20" height="12" fill="#191C1F" />
          <rect x="44" y="92" width="20" height="12" fill="#191C1F" />
          <rect x="72" y="88" width="12" height="16" fill="#191C1F" />
          <rect x="92" y="92" width="16" height="16" fill="#191C1F" />
        </svg>

        <span className="font-mono text-[13px] font-medium text-on-primary-container tabular-nums">
          EBLITE-UAJK-{session.roll}
        </span>

        {mode === 'event' && (
          <span className="px-3 py-1 rounded-full bg-inverse-surface text-primary font-mono text-xs font-medium tabular-nums">
            +{event?.pts ?? 20} pts · Verified Entry
          </span>
        )}
      </div>

      {mode === 'home' ? (
        <footer className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={handleGateScan}
            className="w-full py-2.5 px-4 rounded-full bg-primary text-on-primary font-label text-sm font-semibold hover:bg-active-amber active:scale-95 transition-transform cursor-pointer"
          >
            Simulate Gate Scan (+20 pts)
          </button>
        </footer>
      ) : (
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={handleSavePass}
            className="py-2.5 px-3 rounded-full bg-surface-container-low text-on-surface border border-outline-variant font-label text-xs font-semibold inline-flex items-center justify-center gap-1.5 hover:bg-surface-container active:scale-95 transition-transform cursor-pointer"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>Save Pass</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="py-2.5 px-3 rounded-full bg-primary text-on-primary font-label text-xs font-semibold hover:bg-active-amber cursor-pointer"
          >
            Done
          </button>
        </div>
      )}
    </ModalShell>
  );
}
