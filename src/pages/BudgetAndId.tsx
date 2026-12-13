import React, { useState } from 'react';
import {
  Camera,
  Download,
  Lock,
  LogOut,
  Plus,
  QrCode,
  Sheet,
  Trash2,
  UserCog,
} from 'lucide-react';
import { AppHeader } from '../components/AppHeader';
import { ModalCloseButton, ModalShell } from '../components/ModalShell';
import { useSociety } from '../context/SocietyContext';

export function BudgetAndId() {
  const {
    session,
    budgetPreviewRole,
    budgetFunds,
    budgetExpense,
    budgetSaving,
    budgetLedger,
    supervisorRemark,
    updateAvatarFor,
    addBudgetEntry,
    postSupervisorRemark,
    logoutUser,
    deleteCurrentAccount,
    showToast,
  } = useSociety();

  const [showQr, setShowQr] = useState(false);
  const [addBudgetOpen, setAddBudgetOpen] = useState(false);
  const [budgetTitle, setBudgetTitle] = useState('');
  const [budgetType, setBudgetType] = useState<'funds' | 'expense' | 'saving'>('funds');
  const [budgetAmount, setBudgetAmount] = useState('5000');

  const [remarkInput, setRemarkInput] = useState('');
  const [csvModalOpen, setCsvModalOpen] = useState(false);
  const [csvPreviewText, setCsvPreviewText] = useState('');
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);

  const isLeader = budgetPreviewRole === 'president' || budgetPreviewRole === 'vp';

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

  const openBudgetModalWithType = (type: 'funds' | 'expense' | 'saving') => {
    if (!isLeader) {
      showToast('Restricted to President & Vice President');
      return;
    }
    setBudgetType(type);
    setAddBudgetOpen(true);
  };

  const handleAddBudgetSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLeader) {
      showToast('Only President & VP can modify budget');
      return;
    }
    addBudgetEntry(budgetTitle, budgetType, parseInt(budgetAmount, 10) || 5000);
    setBudgetTitle('');
    setAddBudgetOpen(false);
  };

  const handleOpenCsvExport = () => {
    if (!isLeader) {
      showToast('Restricted to President & Vice President');
      return;
    }
    const lines = ['Description,Amount'];
    budgetLedger.forEach((row) => {
      const prefix = row.type === 'funds' ? '+ ' : row.type === 'expense' ? '- ' : '= ';
      lines.push(`"${row.title}","${prefix}PKR ${row.amount.toLocaleString('en-US')}"`);
    });
    lines.push(
      '',
      `"TOTAL FUNDS","PKR ${budgetFunds.toLocaleString('en-US')}"`,
      `"TOTAL EXPENSE","PKR ${budgetExpense.toLocaleString('en-US')}"`,
      `"SAVING","PKR ${budgetSaving.toLocaleString('en-US')}"`
    );
    setCsvPreviewText(lines.join('\n'));
    setCsvModalOpen(true);
  };

  const handleCopyCsv = () => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(csvPreviewText).catch(() => {});
    }
    setCsvModalOpen(false);
    showToast('Budget CSV copied to clipboard');
  };

  const handleDownloadCsvFile = () => {
    const blob = new Blob([csvPreviewText], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'eblite-budget-ledger.csv';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Downloaded eblite-budget-ledger.csv');
  };

  const handlePostRemark = (e: React.FormEvent) => {
    e.preventDefault();
    if (!remarkInput.trim()) return;
    postSupervisorRemark(remarkInput);
    setRemarkInput('');
  };

  return (
    <div className="min-h-screen w-full max-w-md md:max-w-5xl mx-auto flex flex-col">
      <AppHeader variant="budget" onExportCsv={handleOpenCsvExport} />

      <main className="px-4 md:px-6 pt-4 pb-28 grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
        {/* Left Column: Digital Member ID + Account Controls */}
        <div className="flex flex-col gap-4">
          {/* Digital Member ID Card with Profile Picture Upload */}
          <section aria-label="Digital Member ID Card">
            <article className="bg-primary-container text-on-primary-container border border-primary rounded-3xl p-4 shadow-md flex flex-col gap-3 animate-fade-up">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <label
                    htmlFor="id-avatar-input"
                    className="relative w-12 h-12 rounded-full bg-inverse-surface text-primary font-headline text-base font-bold flex items-center justify-center shrink-0 cursor-pointer overflow-hidden border-2 border-primary"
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
                    <span className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-primary text-on-primary flex items-center justify-center shadow-sm">
                      <Camera className="w-3 h-3" aria-hidden="true" />
                    </span>
                    <input
                      id="id-avatar-input"
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarUpload}
                      className="sr-only"
                    />
                  </label>
                  <div className="min-w-0">
                    <p className="font-label text-xs font-semibold">EBLITE DIGITAL ID · UAJK</p>
                    <h1 className="font-headline text-xl font-bold truncate">{session.name}</h1>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => showToast('Downloading Digital Member ID Pass...')}
                    className="px-3 py-1.5 rounded-full bg-surface-container-lowest text-on-surface border border-primary font-label text-xs font-semibold inline-flex items-center gap-1 active:scale-95 transition-transform cursor-pointer min-h-[36px]"
                  >
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>ID</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowQr((s) => !s)}
                    className="px-3 py-1.5 rounded-full bg-primary text-on-primary font-label text-xs font-semibold inline-flex items-center gap-1 hover:bg-active-amber active:scale-95 transition-transform cursor-pointer min-h-[36px]"
                  >
                    <QrCode className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{showQr ? 'Show ID' : 'Show QR'}</span>
                  </button>
                </div>
              </div>

              {!showQr ? (
                <div className="grid grid-cols-2 gap-2 pt-3 border-t border-primary">
                  <div>
                    <p className="font-label text-xs font-semibold text-on-surface-variant">
                      Roll Number
                    </p>
                    <p className="font-mono text-sm font-medium tabular-nums">{session.roll}</p>
                  </div>
                  <div>
                    <p className="font-label text-xs font-semibold text-on-surface-variant">
                      Department
                    </p>
                    <p className="font-label text-sm font-semibold">
                      {session.dept === 'BMET' ? 'Biomedical Engg.' : 'Electrical Engg.'}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="pt-3 border-t border-primary flex items-center justify-between gap-3">
                  <div>
                    <p className="font-label text-xs font-semibold">Verified Member Pass</p>
                    <p className="font-mono text-sm font-medium tabular-nums">
                      EBLITE-{session.roll}
                    </p>
                  </div>
                  <QrCode className="w-9 h-9 text-on-primary-container" aria-hidden="true" />
                </div>
              )}
            </article>
          </section>

          {/* Account & Session Controls */}
          <section
            aria-label="Account Controls"
            className="bg-surface-container-lowest border border-outline-variant rounded-3xl p-4 flex flex-col gap-3 animate-fade-up"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <h2 className="font-title text-base font-semibold">Account &amp; Session</h2>
                <p className="font-label text-xs font-semibold text-on-surface-variant truncate">
                  Signed in as {session.name} · {session.roll}
                </p>
              </div>
              <UserCog className="w-5 h-5 text-on-surface-variant shrink-0" aria-hidden="true" />
            </div>
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={logoutUser}
                className="py-2.5 px-3 rounded-full bg-secondary text-on-secondary border border-secondary-container font-label text-xs font-semibold inline-flex items-center justify-center gap-1.5 hover:bg-secondary-container active:scale-95 transition-transform cursor-pointer min-h-[42px]"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
                <span>Logout</span>
              </button>
              <button
                type="button"
                onClick={() => setDeleteModalOpen(true)}
                className="py-2.5 px-3 rounded-full bg-tertiary text-on-tertiary border border-tertiary-container font-label text-xs font-semibold inline-flex items-center justify-center gap-1.5 hover:bg-tertiary-container active:scale-95 transition-transform cursor-pointer min-h-[42px]"
              >
                <Trash2 className="w-4 h-4" aria-hidden="true" />
                <span>Delete Account</span>
              </button>
            </div>
          </section>
        </div>

        {/* Right Column: Budget Vault + Supervisor Remarks */}
        <div className="flex flex-col gap-4">
          {/* Budget Vault (Restricted to President & Vice President) */}
          <section
            aria-label="Budget Vault"
            className="bg-tertiary text-on-tertiary border border-tertiary-container rounded-3xl p-4 flex flex-col gap-3.5 animate-fade-up"
          >
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="font-title text-lg font-semibold">Budget Vault</h2>
                <p className="font-label text-xs font-semibold text-on-surface-variant">
                  President &amp; VP Only · Direct Control
                </p>
              </div>
              {isLeader && (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setAddBudgetOpen(true)}
                    className="px-3 py-1.5 rounded-full bg-surface-container-lowest text-on-surface border border-tertiary-container font-label text-xs font-semibold inline-flex items-center gap-1 active:scale-95 transition-transform cursor-pointer min-h-[36px]"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Update</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleOpenCsvExport}
                    className="px-3 py-1.5 rounded-full bg-primary text-on-primary font-label text-xs font-semibold inline-flex items-center gap-1 shadow-sm hover:bg-active-amber active:scale-95 transition-transform cursor-pointer min-h-[36px]"
                  >
                    <Sheet className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>CSV</span>
                  </button>
                </div>
              )}
            </div>

            {isLeader ? (
              <div className="flex flex-col gap-3">
                <div className="grid grid-cols-3 gap-2">
                  <div className="bg-surface-container-lowest rounded-2xl p-2.5 border border-tertiary-container">
                    <span className="font-label text-xs font-semibold text-on-surface-variant">
                      Funds
                    </span>
                    <p className="font-mono text-xs sm:text-sm font-semibold tabular-nums text-on-surface mt-1">
                      PKR {budgetFunds.toLocaleString('en-US')}
                    </p>
                  </div>
                  <div className="bg-surface-container-lowest rounded-2xl p-2.5 border border-tertiary-container">
                    <span className="font-label text-xs font-semibold text-on-surface-variant">
                      Expense
                    </span>
                    <p className="font-mono text-xs sm:text-sm font-semibold tabular-nums text-on-surface mt-1">
                      PKR {budgetExpense.toLocaleString('en-US')}
                    </p>
                  </div>
                  <div className="bg-primary-container rounded-2xl p-2.5 border border-primary">
                    <span className="font-label text-xs font-semibold text-on-primary-container">
                      Saving
                    </span>
                    <p className="font-mono text-xs sm:text-sm font-semibold tabular-nums text-on-primary-container mt-1">
                      PKR {budgetSaving.toLocaleString('en-US')}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => openBudgetModalWithType('funds')}
                    className="py-2 px-2 rounded-full bg-surface-container-lowest text-on-surface border border-tertiary-container font-label text-xs font-semibold hover:bg-surface-container-low active:scale-95 transition-transform cursor-pointer"
                  >
                    + Funds
                  </button>
                  <button
                    type="button"
                    onClick={() => openBudgetModalWithType('expense')}
                    className="py-2 px-2 rounded-full bg-surface-container-lowest text-on-surface border border-tertiary-container font-label text-xs font-semibold hover:bg-surface-container-low active:scale-95 transition-transform cursor-pointer"
                  >
                    + Expense
                  </button>
                  <button
                    type="button"
                    onClick={() => openBudgetModalWithType('saving')}
                    className="py-2 px-2 rounded-full bg-primary text-on-primary font-label text-xs font-semibold hover:bg-active-amber active:scale-95 transition-transform cursor-pointer"
                  >
                    Set Saving
                  </button>
                </div>

                <div className="flex flex-col divide-y divide-tertiary-container">
                  {budgetLedger.map((entry) => {
                    const prefix =
                      entry.type === 'funds' ? '+ ' : entry.type === 'expense' ? '- ' : '= ';
                    return (
                      <div
                        key={entry.id}
                        className="flex items-center justify-between py-2 gap-2"
                      >
                        <span className="font-body text-sm truncate">{entry.title}</span>
                        <span className="font-mono text-xs sm:text-sm font-medium tabular-nums shrink-0">
                          {prefix}PKR {entry.amount.toLocaleString('en-US')}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="bg-surface-container-lowest rounded-2xl p-4 border border-tertiary-container flex items-center gap-3 text-on-surface">
                <Lock className="w-6 h-6 text-on-surface-variant shrink-0" aria-hidden="true" />
                <div>
                  <p className="font-title text-base font-semibold">
                    Restricted to President &amp; VP
                  </p>
                  <p className="font-body text-sm text-on-surface-variant">
                    Funds, Expense, and Saving totals are visible only to the Society President and
                    Vice President.
                  </p>
                </div>
              </div>
            )}
          </section>

          {/* Supervisor Official Remarks (Lavender) */}
          <section
            aria-label="Supervisor Official Remarks"
            className="bg-secondary text-on-secondary border border-secondary-container rounded-3xl p-4 flex flex-col gap-3 animate-fade-up"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-title text-base font-semibold">Supervisor Official Remarks</h2>
              <span className="px-2.5 py-1 rounded-full bg-secondary-container text-on-secondary-container font-label text-xs font-semibold">
                Dr. Kamran
              </span>
            </div>
            <p className="font-body text-sm">{supervisorRemark}</p>
            <form onSubmit={handlePostRemark} className="flex items-center gap-2 pt-1">
              <input
                type="text"
                value={remarkInput}
                onChange={(e) => setRemarkInput(e.target.value)}
                placeholder="Post official supervisor remark..."
                className="flex-1 min-w-0 rounded-full bg-surface-container-lowest border border-outline-variant px-3.5 py-2 font-body text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-full bg-primary text-on-primary font-label text-xs font-semibold hover:bg-active-amber active:scale-95 transition-transform cursor-pointer min-h-[38px]"
              >
                Post
              </button>
            </form>
          </section>
        </div>
      </main>

      {/* Add / Update Budget Modal */}
      <ModalShell
        open={addBudgetOpen}
        onClose={() => setAddBudgetOpen(false)}
        titleId="add-budget-title"
      >
        <header className="flex items-center justify-between mb-3">
          <h2 id="add-budget-title" className="font-title text-lg font-semibold">
            Update Funds / Expense / Saving
          </h2>
          <ModalCloseButton onClick={() => setAddBudgetOpen(false)} />
        </header>
        <form onSubmit={handleAddBudgetSubmit} className="flex flex-col gap-2.5">
          <input
            type="text"
            value={budgetTitle}
            onChange={(e) => setBudgetTitle(e.target.value)}
            placeholder="Description (e.g. Lab Kit Grant)"
            className="w-full rounded-xl bg-surface-container-low border border-outline-variant px-3 py-2.5 font-body text-sm"
          />
          <div className="grid grid-cols-2 gap-2">
            <select
              value={budgetType}
              onChange={(e) => setBudgetType(e.target.value as 'funds' | 'expense' | 'saving')}
              className="w-full rounded-xl bg-surface-container-low border border-outline-variant px-3 py-2.5 font-body text-sm"
            >
              <option value="funds">+ Funds (Income)</option>
              <option value="expense">- Expense</option>
              <option value="saving">Set Saving Total</option>
            </select>
            <input
              type="number"
              value={budgetAmount}
              onChange={(e) => setBudgetAmount(e.target.value)}
              placeholder="5000"
              className="w-full rounded-xl bg-surface-container-low border border-outline-variant px-3 py-2.5 font-mono text-sm"
            />
          </div>
          <footer className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setAddBudgetOpen(false)}
              className="px-4 py-2 rounded-full bg-surface-container-low text-on-surface font-label text-sm font-semibold cursor-pointer min-h-[40px]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-full bg-primary text-on-primary font-label text-sm font-semibold hover:bg-active-amber cursor-pointer min-h-[40px]"
            >
              Save
            </button>
          </footer>
        </form>
      </ModalShell>

      {/* Confirm Delete Account Modal */}
      <ModalShell
        open={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        titleId="delete-acc-title"
        role="alertdialog"
      >
        <header className="flex items-center justify-between mb-2">
          <h2 id="delete-acc-title" className="font-title text-lg font-semibold">
            Delete Your Account?
          </h2>
          <ModalCloseButton onClick={() => setDeleteModalOpen(false)} />
        </header>
        <p className="font-body text-sm text-on-surface-variant mb-4">
          This permanently removes your EBLITE Society profile, Digital ID, and attendance points.
          This cannot be undone.
        </p>
        <footer className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => setDeleteModalOpen(false)}
            className="px-4 py-2 rounded-full bg-surface-container-low text-on-surface font-label text-sm font-semibold cursor-pointer min-h-[40px]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              setDeleteModalOpen(false);
              deleteCurrentAccount();
            }}
            className="px-4 py-2 rounded-full bg-inverse-surface text-primary font-label text-sm font-semibold cursor-pointer min-h-[40px]"
          >
            Yes, Delete
          </button>
        </footer>
      </ModalShell>

      {/* In-App CSV Export Preview Modal */}
      <ModalShell
        open={csvModalOpen}
        onClose={() => setCsvModalOpen(false)}
        titleId="csv-preview-title"
      >
        <header className="flex items-center justify-between mb-2">
          <h2 id="csv-preview-title" className="font-title text-lg font-semibold">
            Budget Ledger CSV
          </h2>
          <ModalCloseButton onClick={() => setCsvModalOpen(false)} />
        </header>
        <pre className="bg-surface-container-low border border-outline-variant rounded-xl p-3 font-mono text-xs overflow-x-auto mb-3 whitespace-pre-wrap">
          {csvPreviewText}
        </pre>
        <footer className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={handleDownloadCsvFile}
            className="px-3.5 py-2 rounded-full bg-surface-container-low text-on-surface font-label text-xs font-semibold hover:bg-surface-container cursor-pointer min-h-[40px]"
          >
            Download .csv
          </button>
          <button
            type="button"
            onClick={handleCopyCsv}
            className="px-4 py-2 rounded-full bg-primary text-on-primary font-label text-xs font-semibold hover:bg-active-amber cursor-pointer min-h-[40px]"
          >
            Copy CSV
          </button>
        </footer>
      </ModalShell>
    </div>
  );
}
