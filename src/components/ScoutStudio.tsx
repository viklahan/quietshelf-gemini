import React, { useState } from 'react';
import { Compass, Send, History, ArrowRight, ExternalLink, CheckCircle2, RotateCcw } from 'lucide-react';
import type { ScoutVersion } from '../types';
import { countWords } from '../lib/manuscript';

interface ScoutStudioProps {
  versions: ScoutVersion[];
  onSaveVersion: (version: ScoutVersion) => void;
  onFinalizeToPromote: (version: ScoutVersion) => void;
}

const FEELING_PRESETS = ['Trust', 'Loss', 'Hope', 'Belonging', 'Forgiveness', 'Quiet Courage'];

export const ScoutStudio: React.FC<ScoutStudioProps> = ({
  versions,
  onSaveVersion,
  onFinalizeToPromote,
}) => {
  const latest = versions[0] || null;
  const [feeling, setFeeling] = useState(latest?.feeling || 'Trust');
  const [context, setContext] = useState('');
  const [activeVersion, setActiveVersion] = useState<ScoutVersion | null>(latest);
  const [editableTitle, setEditableTitle] = useState(latest?.title || '');
  const [editableScript, setEditableScript] = useState(latest?.script || '');
  const [revisionNote, setRevisionNote] = useState('');
  const [showHistory, setShowHistory] = useState(false);

  const [scouting, setScouting] = useState(false);
  const [revising, setRevising] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadVersionIntoEditor = (v: ScoutVersion) => {
    setActiveVersion(v);
    setEditableTitle(v.title);
    setEditableScript(v.script);
    setFeeling(v.feeling);
    setShowHistory(false);
  };

  const handleScout = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!feeling.trim()) return;
    setError(null);
    setScouting(true);
    try {
      const res = await fetch('/api/scout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          feeling: feeling.trim(),
          context: context.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Scout could not gather signals and draft a script.');
      }
      const nextVersion: ScoutVersion = {
        id: `scout_${Date.now()}`,
        createdAt: new Date().toISOString(),
        title: data.title,
        feeling: data.feeling,
        angle: data.angle,
        signals: data.signals || [],
        script: data.script,
        sources: data.sources || [],
        wordCount: data.wordCount || countWords(data.script),
        note: `Initial scout on "${data.feeling}"`,
      };
      onSaveVersion(nextVersion);
      loadVersionIntoEditor(nextVersion);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to run Scout.');
    } finally {
      setScouting(false);
    }
  };

  const handleRevise = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeVersion || !revisionNote.trim()) return;
    setError(null);
    setRevising(true);
    try {
      const res = await fetch('/api/scout/revise', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: editableTitle,
          feeling: activeVersion.feeling,
          angle: activeVersion.angle,
          script: editableScript,
          instruction: revisionNote.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Revision failed.');
      }
      const revisedVersion: ScoutVersion = {
        ...activeVersion,
        id: `scout_${Date.now()}`,
        createdAt: new Date().toISOString(),
        title: data.title || editableTitle,
        script: data.script,
        wordCount: data.wordCount || countWords(data.script),
        note: data.changeNote || revisionNote.trim(),
        finalized: false,
      };
      onSaveVersion(revisedVersion);
      loadVersionIntoEditor(revisedVersion);
      setRevisionNote('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to revise draft.');
    } finally {
      setRevising(false);
    }
  };

  const handleSaveManualSnapshot = () => {
    if (!activeVersion) return;
    const snap: ScoutVersion = {
      ...activeVersion,
      id: `scout_${Date.now()}`,
      createdAt: new Date().toISOString(),
      title: editableTitle.trim() || activeVersion.title,
      script: editableScript,
      wordCount: countWords(editableScript),
      note: 'Manual writer edit saved',
    };
    onSaveVersion(snap);
    setActiveVersion(snap);
  };

  const handleFinalize = () => {
    if (!activeVersion) return;
    const finalized: ScoutVersion = {
      ...activeVersion,
      id: `scout_${Date.now()}`,
      createdAt: new Date().toISOString(),
      title: editableTitle.trim() || activeVersion.title,
      script: editableScript,
      wordCount: countWords(editableScript),
      note: 'Finalized for Promote',
      finalized: true,
    };
    onSaveVersion(finalized);
    onFinalizeToPromote(finalized);
  };

  return (
    <div className="max-w-[1320px] mx-auto px-6 lg:px-10 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-[#D8D1C3]">
        <div>
          <p className="text-[11px] font-mono-tabular uppercase tracking-[0.2em] text-[#7D7468]">
            Vol. III · Scout · Search-Grounded Script Desk · 200 Local Drafts
          </p>
          <h1 className="font-serif-display text-4xl font-semibold text-[#181614] mt-1">
            Feeling-to-Script Notebook
          </h1>
          <p className="text-sm text-[#5E584F] mt-1.5 max-w-2xl">
            Start from a human feeling. Scout surveys recent public conversations and search curiosity, proposes an
            understated editorial angle, and drafts 800–1,000 words ready for Promote.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowHistory((prev) => !prev)}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-[#181614] bg-[#FAF8F3] border border-[#CFC7B7] hover:border-[#181614] rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <History className="w-3.5 h-3.5" />
          Revision Ledger ({versions.length}/200)
        </button>
      </div>

      {/* Scout Launcher */}
      <form onSubmit={handleScout} className="bg-[#FAF8F3] border border-[#D8D1C3] p-6 space-y-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-[#5E584F] mr-2">Start from a feeling:</span>
          {FEELING_PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setFeeling(preset)}
              className={`px-3 py-1.5 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                feeling.toLowerCase() === preset.toLowerCase()
                  ? 'bg-[#181614] text-[#FAF8F3]'
                  : 'bg-[#E9E4D8] text-[#4A453D] hover:text-[#181614]'
              }`}
            >
              {preset}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
          <div className="md:col-span-4">
            <label className="block text-xs font-medium text-[#5E584F] mb-1.5" htmlFor="scout-feeling">
              Feeling or emotional core
            </label>
            <input
              id="scout-feeling"
              type="text"
              value={feeling}
              onChange={(e) => setFeeling(e.target.value)}
              placeholder="e.g. Trust, Starting over, Unspoken grief"
              className="w-full px-3.5 py-2.5 text-sm bg-[#F4F1EA] border border-[#CFC7B7] rounded-sm focus:outline-none focus:border-[#1B4332]"
            />
          </div>
          <div className="md:col-span-5">
            <label className="block text-xs font-medium text-[#5E584F] mb-1.5" htmlFor="scout-context">
              Optional angle or reader lens
            </label>
            <input
              id="scout-context"
              type="text"
              value={context}
              onChange={(e) => setContext(e.target.value)}
              placeholder="e.g. Everyday friendships, small-town life, creative endurance"
              className="w-full px-3.5 py-2.5 text-sm bg-[#F4F1EA] border border-[#CFC7B7] rounded-sm focus:outline-none focus:border-[#1B4332]"
            />
          </div>
          <div className="md:col-span-3">
            <button
              type="submit"
              disabled={scouting || !feeling.trim()}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-medium tracking-wide text-[#FAF8F3] bg-[#1B4332] hover:bg-[#143326] disabled:opacity-50 rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Compass className="w-4 h-4" />
              {scouting ? 'Scouting & Drafting...' : 'Scout & Draft Script'}
            </button>
          </div>
        </div>
      </form>

      {error && (
        <div className="p-4 text-sm text-[#8C1D18] bg-[#FDF2F2] border border-[#EAB8B5]">{error}</div>
      )}

      {/* Collapsible Revision Ledger */}
      {showHistory && (
        <div className="bg-[#FAF8F3] border border-[#D8D1C3] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif-display text-xl font-semibold text-[#181614]">
              Saved Browser Revisions (newest first)
            </h2>
            <span className="text-xs text-[#7D7468] font-mono-tabular">
              {versions.length} of 200 ledger entries
            </span>
          </div>
          {versions.length === 0 ? (
            <p className="text-sm text-[#5E584F]">No scout drafts yet. Run Scout above to create draft 1.</p>
          ) : (
            <div className="max-h-64 overflow-y-auto divide-y divide-[#E4DEC9]">
              {versions.map((v, idx) => (
                <div key={v.id} className="py-3 flex flex-wrap items-center justify-between gap-4">
                  <div className="space-y-0.5">
                    <p className="text-sm font-medium text-[#181614]">
                      {v.title}{' '}
                      {v.finalized && (
                        <span className="text-xs font-mono-tabular text-[#1B4332] ml-1.5">· Finalized</span>
                      )}
                    </p>
                    <p className="text-xs text-[#5E584F] font-mono-tabular">
                      v{versions.length - idx} · {v.feeling} · {v.wordCount} words ·{' '}
                      {new Date(v.createdAt).toLocaleString()} — {v.note}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => loadVersionIntoEditor(v)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#181614] bg-[#E9E4D8] hover:bg-[#DDD6C6] rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Restore
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Active Draft Desk */}
      {activeVersion ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Research Marginalia */}
          <aside className="lg:col-span-4 space-y-6">
            <div className="bg-[#FAF8F3] border border-[#D8D1C3] p-6 space-y-4">
              <div>
                <p className="text-[11px] font-mono-tabular uppercase tracking-wider text-[#7D7468]">
                  Editorial Angle · {activeVersion.feeling}
                </p>
                <p className="font-serif-display text-lg text-[#181614] leading-snug mt-2">
                  {activeVersion.angle}
                </p>
              </div>

              {activeVersion.signals.length > 0 && (
                <div className="pt-4 border-t border-[#E4DEC9] space-y-2.5">
                  <p className="text-[11px] font-mono-tabular uppercase tracking-wider text-[#7D7468]">
                    Public &amp; Search Signals
                  </p>
                  <ul className="space-y-2 text-xs text-[#4A453D] leading-relaxed">
                    {activeVersion.signals.map((sig, idx) => (
                      <li key={idx} className="flex gap-2">
                        <span className="font-mono-tabular text-[#7D7468]">0{idx + 1}.</span>
                        <span>{sig}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {activeVersion.sources.length > 0 && (
                <div className="pt-4 border-t border-[#E4DEC9] space-y-2">
                  <p className="text-[11px] font-mono-tabular uppercase tracking-wider text-[#7D7468]">
                    Grounded Citations
                  </p>
                  <ul className="space-y-1.5">
                    {activeVersion.sources.map((src, i) => (
                      <li key={i}>
                        <a
                          href={src.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs text-[#1B4332] hover:underline break-all"
                        >
                          <ExternalLink className="w-3 h-3 shrink-0" />
                          <span>{src.title}</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <form onSubmit={handleRevise} className="bg-[#FAF8F3] border border-[#D8D1C3] p-6 space-y-3">
              <h2 className="font-serif-display text-xl font-semibold text-[#181614]">Editorial Revision Note</h2>
              <p className="text-xs text-[#5E584F]">
                Ask for tighter openings, quieter imagery, or a sharper ending. Every revision enters your ledger.
              </p>
              <textarea
                rows={3}
                value={revisionNote}
                onChange={(e) => setRevisionNote(e.target.value)}
                placeholder="e.g. Trim the opening paragraph by half and anchor the middle in one concrete everyday scene."
                className="w-full px-3.5 py-2.5 text-sm bg-[#F4F1EA] border border-[#CFC7B7] rounded-sm focus:outline-none focus:border-[#1B4332]"
              />
              <button
                type="submit"
                disabled={revising || !revisionNote.trim()}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-medium tracking-wide text-[#FAF8F3] bg-[#181614] hover:bg-[#1B4332] disabled:opacity-50 rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                {revising ? 'Revising Draft...' : 'Apply Revision'}
              </button>
            </form>
          </aside>

          {/* Right Manuscript Folio Sheet */}
          <div className="lg:col-span-8 bg-[#FAF8F3] border border-[#D8D1C3] p-7 sm:p-10 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#E4DEC9]">
              <div className="flex-1 min-w-[220px]">
                <input
                  type="text"
                  value={editableTitle}
                  onChange={(e) => setEditableTitle(e.target.value)}
                  aria-label="Script title"
                  className="w-full text-3xl font-serif-display font-semibold text-[#181614] bg-transparent focus:outline-none"
                />
                <p className="text-xs text-[#5E584F] font-mono-tabular mt-1">
                  {countWords(editableScript).toLocaleString()} words · Target 800–1,000 words · {activeVersion.note}
                </p>
              </div>
              <div className="flex items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={handleSaveManualSnapshot}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#181614] bg-[#E9E4D8] hover:bg-[#DDD6C6] rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Save Draft
                </button>
                <button
                  type="button"
                  onClick={handleFinalize}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium tracking-wide text-[#FAF8F3] bg-[#1B4332] hover:bg-[#143326] rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Finalize &amp; Open in Promote
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <textarea
              rows={22}
              value={editableScript}
              onChange={(e) => setEditableScript(e.target.value)}
              className="w-full text-[16px] leading-[1.85] text-[#1D1B18] bg-transparent focus:outline-none resize-y max-w-[68ch]"
              aria-label="Narrative script draft"
            />
          </div>
        </div>
      ) : (
        <div className="bg-[#FAF8F3] border border-[#D8D1C3] p-14 text-center space-y-2">
          <p className="font-serif-display text-2xl font-semibold text-[#181614]">
            Choose a feeling to open the notebook
          </p>
          <p className="text-sm text-[#5E584F] max-w-lg mx-auto">
            Scout surveys recent public conversations and search curiosity to propose an understated angle and draft
            your first 800–1,000 word narrative script.
          </p>
        </div>
      )}
    </div>
  );
};
