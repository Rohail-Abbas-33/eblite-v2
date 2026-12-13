import React, { useState } from 'react';
import {
  Activity,
  CloudOff,
  Code2,
  Download,
  FileText,
  FolderKanban,
  Upload,
} from 'lucide-react';
import { AppHeader } from '../components/AppHeader';
import { ModalCloseButton, ModalShell } from '../components/ModalShell';
import { useSociety } from '../context/SocietyContext';
import { Department, StudyResource } from '../types/eblite';

export function StudyVault() {
  const { studyResources, addStudyResource, showToast } = useSociety();

  const [deptFilter, setDeptFilter] = useState<'all' | Department>('all');
  const [uploadOpen, setUploadOpen] = useState(false);

  const [newTitle, setNewTitle] = useState('');
  const [newDept, setNewDept] = useState<Department>('EE');
  const [newUrl, setNewUrl] = useState('');
  const [fileMeta, setFileMeta] = useState('No file chosen · Zero-bloat preview');
  const [fileLabel, setFileLabel] = useState<string | undefined>(undefined);

  const filtered = studyResources.filter(
    (r) => deptFilter === 'all' || r.dept === deptFilter
  );

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const kb = Math.max(1, Math.round(file.size / 1024));
    const label = `${file.name} (${kb} KB)`;
    setFileMeta(`${file.name} (${kb} KB · Ready)`);
    setFileLabel(label);
    if (!newTitle.trim()) {
      setNewTitle(file.name.replace(/\.[^.]+$/, ''));
    }
  };

  const handleSaveResource = (e: React.FormEvent) => {
    e.preventDefault();
    const title = newTitle.trim() || 'Control Systems Notes';
    const sourceLabel = fileLabel || newUrl.trim() || 'drive.google.com/eblite-notes';
    addStudyResource({
      title,
      dept: newDept,
      sourceLabel,
      url: newUrl.trim() || undefined,
      sourceType: fileLabel ? 'file' : 'url',
    });
    setNewTitle('');
    setNewUrl('');
    setFileMeta('No file chosen · Zero-bloat preview');
    setFileLabel(undefined);
    setUploadOpen(false);
  };

  const cardClasses: Record<StudyResource['variant'], string> = {
    primary: 'bg-primary-container text-on-primary-container border-primary',
    secondary: 'bg-secondary text-on-secondary border-secondary-container',
    tertiary: 'bg-tertiary text-on-tertiary border-tertiary-container',
  };

  const renderIcon = (icon: StudyResource['icon']) => {
    switch (icon) {
      case 'ecg_heart':
        return <Activity className="w-6 h-6 shrink-0" aria-hidden="true" />;
      case 'code':
        return <Code2 className="w-6 h-6 shrink-0" aria-hidden="true" />;
      case 'description':
        return <FileText className="w-6 h-6 shrink-0" aria-hidden="true" />;
      default:
        return <FolderKanban className="w-6 h-6 shrink-0" aria-hidden="true" />;
    }
  };

  return (
    <div className="min-h-screen w-full max-w-md md:max-w-5xl mx-auto flex flex-col">
      <AppHeader variant="vault" />

      <main className="px-4 md:px-6 pt-4 pb-28 flex flex-col gap-4">
        <div className="flex items-center justify-between gap-2">
          <h1 className="font-headline text-xl font-bold">Study Vault</h1>
          <button
            type="button"
            onClick={() => setUploadOpen(true)}
            className="px-3.5 py-2 rounded-full bg-primary text-on-primary font-label text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-active-amber active:scale-95 transition-transform cursor-pointer min-h-[40px]"
          >
            <Upload className="w-4 h-4" aria-hidden="true" />
            <span>Upload</span>
          </button>
        </div>

        {/* Zero-Storage Guarantee Banner */}
        <section className="bg-primary-container text-on-primary-container border border-primary rounded-2xl p-3.5 flex items-center gap-3 animate-fade-up">
          <CloudOff className="w-5 h-5 shrink-0" aria-hidden="true" />
          <p className="font-body text-sm">
            Upload from device (zero-bloat preview) or paste Drive, GitHub, and lab manual
            URLs—plus direct download.
          </p>
        </section>

        {/* Department Filter Chips */}
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              ['all', `All (${studyResources.length})`],
              ['EE', 'EE'],
              ['BMET', 'BMET'],
              ['Shared', 'Shared'],
            ] as const
          ).map(([key, label]) => {
            const active = deptFilter === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setDeptFilter(key)}
                className={`px-3.5 py-2 rounded-full font-label text-xs font-semibold active:scale-95 transition-all cursor-pointer min-h-[38px] ${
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

        {/* Resource Cards */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {filtered.map((res) => (
            <article
              key={res.id}
              className={`${cardClasses[res.variant]} border rounded-3xl p-4 flex flex-col justify-between gap-3 animate-fade-up`}
            >
              <div>
                <header className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="font-title text-base font-semibold">{res.title}</h2>
                    <p className="font-label text-xs font-semibold text-on-surface-variant">
                      {res.subtitle}
                    </p>
                  </div>
                  {renderIcon(res.icon)}
                </header>
                <p className="font-body text-sm mt-2">{res.description}</p>
              </div>

              <footer className="flex items-center justify-between gap-2 pt-2">
                <span className="font-mono text-xs font-medium text-on-surface-variant truncate">
                  {res.sourceLabel}
                </span>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => showToast(`Downloading ${res.title}...`)}
                    className="px-3 py-1.5 rounded-full bg-surface-container-lowest text-on-surface border border-outline-variant font-label text-xs font-semibold inline-flex items-center gap-1 hover:bg-surface-container-low active:scale-95 transition-transform cursor-pointer min-h-[36px]"
                  >
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Download</span>
                  </button>
                  {res.sourceType === 'url' && (
                    <a
                      href={res.url || 'https://drive.google.com'}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => showToast(`Opening ${res.title}...`)}
                      className="px-3.5 py-1.5 rounded-full bg-primary text-on-primary font-label text-xs font-semibold hover:bg-active-amber active:scale-95 transition-transform inline-flex items-center min-h-[36px]"
                    >
                      Open
                    </a>
                  )}
                </div>
              </footer>
            </article>
          ))}
        </section>
      </main>

      {/* Upload File or External URL Modal */}
      <ModalShell
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        titleId="add-link-title"
      >
        <header className="flex items-center justify-between mb-3">
          <h2 id="add-link-title" className="font-title text-lg font-semibold">
            Upload Study Material
          </h2>
          <ModalCloseButton onClick={() => setUploadOpen(false)} />
        </header>
        <form onSubmit={handleSaveResource} className="flex flex-col gap-2.5">
          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Material title (e.g. Control Systems Notes)"
            className="w-full rounded-xl bg-surface-container-low border border-outline-variant px-3 py-2.5 font-body text-sm"
          />
          <select
            value={newDept}
            onChange={(e) => setNewDept(e.target.value as Department)}
            className="w-full rounded-xl bg-surface-container-low border border-outline-variant px-3 py-2.5 font-body text-sm"
          >
            <option value="EE">EE (Electrical)</option>
            <option value="BMET">BMET (Biomedical)</option>
            <option value="Shared">Shared (EE &amp; BMET)</option>
          </select>
          <label className="flex flex-col gap-1 p-3 rounded-xl bg-secondary text-on-secondary border border-secondary-container cursor-pointer">
            <span className="font-label text-xs font-semibold">
              Direct Upload from Device (PDF / Notes / Image)
            </span>
            <input type="file" onChange={handleFileChange} className="font-mono text-xs" />
            <span className="font-mono text-xs text-on-surface-variant">{fileMeta}</span>
          </label>
          <input
            type="url"
            value={newUrl}
            onChange={(e) => setNewUrl(e.target.value)}
            placeholder="Or paste external URL (https://drive.google.com/...)"
            className="w-full rounded-xl bg-surface-container-low border border-outline-variant px-3 py-2.5 font-mono text-xs"
          />
          <footer className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setUploadOpen(false)}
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
