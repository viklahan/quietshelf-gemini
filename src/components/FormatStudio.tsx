import React, { useMemo, useState } from 'react';
import { Download, Upload, BookOpen, Check } from 'lucide-react';
import type { ManuscriptDocument } from '../types';
import { splitIntoChapters } from '../lib/manuscript';
import { buildEpubBlob, EPUB_THEMES, type EpubTheme } from '../lib/epubBuilder';

interface FormatStudioProps {
  manuscript: ManuscriptDocument;
  onUpdateManuscript: (doc: ManuscriptDocument) => void;
  onOpenManuscript: () => void;
}

export const FormatStudio: React.FC<FormatStudioProps> = ({
  manuscript,
  onUpdateManuscript,
  onOpenManuscript,
}) => {
  const [selectedThemeId, setSelectedThemeId] = useState<EpubTheme['id']>('literary');
  const [dropCaps, setDropCaps] = useState(true);
  const [activeChapterIdx, setActiveChapterIdx] = useState(0);
  const [exporting, setExporting] = useState(false);
  const [exportedOnce, setExportedOnce] = useState(false);

  const chapters = useMemo(() => splitIntoChapters(manuscript.content), [manuscript.content]);
  const safeChapterIdx = Math.min(activeChapterIdx, Math.max(0, chapters.length - 1));
  const currentChapter = chapters[safeChapterIdx];
  const theme = EPUB_THEMES.find((t) => t.id === selectedThemeId) || EPUB_THEMES[0];

  const handleDownloadEpub = async () => {
    if (chapters.length === 0) return;
    setExporting(true);
    try {
      const blob = await buildEpubBlob({
        title: manuscript.title,
        author: manuscript.author,
        subtitle: manuscript.subtitle,
        theme,
        chapters,
        dropCaps,
      });
      const slug =
        manuscript.title
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '') || 'quiet-shelf-book';
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${slug}-${theme.id}.epub`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setExportedOnce(true);
      setTimeout(() => setExportedOnce(false), 3000);
    } finally {
      setExporting(false);
    }
  };

  const midpoint = currentChapter ? Math.max(2, Math.ceil(currentChapter.paragraphs.length / 2)) : 0;
  const versoParas = currentChapter ? currentChapter.paragraphs.slice(0, midpoint) : [];
  const rectoParas = currentChapter ? currentChapter.paragraphs.slice(midpoint) : [];

  const renderLeadParagraph = (text: string) => {
    const trimmed = text.trim();
    if (!dropCaps || trimmed.length < 12) {
      return <p className="leading-[1.7] text-[15px]">{trimmed}</p>;
    }
    const firstChar = trimmed[0];
    const restWords = trimmed.slice(1).split(/\s+/);
    const smallCapsWords = restWords.slice(0, 3).join(' ');
    const remainder = restWords.slice(3).join(' ');
    return (
      <p className="leading-[1.7] text-[15px]">
        <span
          className="float-left mr-2.5 mt-0.5 text-[3.35rem] leading-[0.78] font-semibold"
          style={{ fontFamily: theme.headingFont, color: theme.accentColor }}
        >
          {firstChar}
        </span>
        <span className="small-caps-lead font-medium">{smallCapsWords}</span>
        {remainder ? ` ${remainder}` : ''}
      </p>
    );
  };

  const renderParagraph = (para: string, idx: number, isChapterFirst: boolean) => {
    if (/^(\*{3,}|-{3,}|~{3,})$/.test(para.trim())) {
      return (
        <div
          key={idx}
          className="my-5 text-center text-sm tracking-[0.3em]"
          style={{ color: theme.mutedColor }}
        >
          {theme.ornament}
        </div>
      );
    }
    if (isChapterFirst) {
      return <div key={idx}>{renderLeadParagraph(para)}</div>;
    }
    return (
      <p key={idx} className="leading-[1.7] text-[15px] indent-6">
        {para}
      </p>
    );
  };

  return (
    <div className="max-w-[1320px] mx-auto px-6 lg:px-10 py-10 space-y-8">
      {/* Editorial Studio Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-[#D8D1C3]">
        <div>
          <p className="text-[11px] font-mono-tabular uppercase tracking-[0.2em] text-[#7D7468]">
            Vol. I · Format Pressroom · Deterministic EPUB 3 · Zero AI
          </p>
          <h1 className="font-serif-display text-4xl font-semibold text-[#181614] mt-1">
            EPUB Typesetting &amp; Proofing Table
          </h1>
          <p className="text-sm text-[#5E584F] mt-1.5 max-w-2xl">
            Compiles chapter hierarchy, drop caps, small-caps lead-ins, and theme CSS into a clean reflowable EPUB 3
            edition—built locally without altering a single word of your prose.
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenManuscript}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-[#181614] bg-[#FAF8F3] border border-[#CFC7B7] hover:border-[#181614] rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            Change Manuscript
          </button>
          <button
            type="button"
            onClick={handleDownloadEpub}
            disabled={exporting || chapters.length === 0}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-medium tracking-wide text-[#FAF8F3] bg-[#1B4332] hover:bg-[#143326] disabled:opacity-50 rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {exportedOnce ? <Check className="w-3.5 h-3.5" /> : <Download className="w-3.5 h-3.5" />}
            {exporting ? 'Binding EPUB...' : exportedOnce ? 'EPUB Downloaded' : 'Download EPUB'}
          </button>
        </div>
      </div>

      {/* Main 2-Column Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Binder Controls */}
        <aside className="lg:col-span-4 space-y-6 bg-[#FAF8F3] border border-[#D8D1C3] p-6">
          <div className="space-y-4">
            <h2 className="font-serif-display text-xl font-semibold text-[#181614]">Title Page &amp; Colophon</h2>
            <div>
              <label className="block text-xs text-[#5E584F] mb-1" htmlFor="fmt-title">
                Book Title
              </label>
              <input
                id="fmt-title"
                type="text"
                value={manuscript.title}
                onChange={(e) => onUpdateManuscript({ ...manuscript, title: e.target.value })}
                className="w-full px-3 py-2 text-sm bg-[#F4F1EA] border border-[#CFC7B7] rounded-sm focus:outline-none focus:border-[#1B4332]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#5E584F] mb-1" htmlFor="fmt-author">
                Author
              </label>
              <input
                id="fmt-author"
                type="text"
                value={manuscript.author}
                onChange={(e) => onUpdateManuscript({ ...manuscript, author: e.target.value })}
                className="w-full px-3 py-2 text-sm bg-[#F4F1EA] border border-[#CFC7B7] rounded-sm focus:outline-none focus:border-[#1B4332]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#5E584F] mb-1" htmlFor="fmt-subtitle">
                Subtitle
              </label>
              <input
                id="fmt-subtitle"
                type="text"
                value={manuscript.subtitle}
                onChange={(e) => onUpdateManuscript({ ...manuscript, subtitle: e.target.value })}
                className="w-full px-3 py-2 text-sm bg-[#F4F1EA] border border-[#CFC7B7] rounded-sm focus:outline-none focus:border-[#1B4332]"
              />
            </div>
          </div>

          <div className="pt-5 border-t border-[#E4DEC9] space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-serif-display text-xl font-semibold text-[#181614]">Press Theme</h2>
              <span className="text-[11px] text-[#7D7468] font-mono-tabular">5 editions</span>
            </div>
            <div className="space-y-2">
              {EPUB_THEMES.map((t) => {
                const active = t.id === selectedThemeId;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setSelectedThemeId(t.id)}
                    className={`w-full text-left p-3.5 border transition-colors cursor-pointer ${
                      active
                        ? 'border-[#1B4332] bg-[#1B4332]/8'
                        : 'border-[#DFD8C8] bg-[#F4F1EA]/60 hover:border-[#A89F8E]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-[#181614]">{t.name}</span>
                      <span className="text-xs font-mono-tabular" style={{ color: t.accentColor }} aria-hidden="true">
                        {t.ornament}
                      </span>
                    </div>
                    <p className="text-xs text-[#5E584F] mt-1 leading-snug">{t.tagline}</p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-5 border-t border-[#E4DEC9] space-y-3">
            <h2 className="font-serif-display text-xl font-semibold text-[#181614]">Micro-Typography</h2>
            <label className="flex items-center justify-between gap-3 cursor-pointer">
              <div>
                <p className="text-sm font-medium text-[#181614]">Drop Cap &amp; Small-Caps Lead-In</p>
                <p className="text-xs text-[#5E584F]">Set opening chapter paragraphs in letterpress style</p>
              </div>
              <input
                type="checkbox"
                checked={dropCaps}
                onChange={(e) => setDropCaps(e.target.checked)}
                className="h-4 w-4 accent-[#1B4332]"
              />
            </label>
          </div>

          <dl className="pt-5 border-t border-[#E4DEC9] text-xs text-[#5E584F] space-y-1.5 font-mono-tabular">
            <div className="flex justify-between">
              <dt>Detected chapters</dt>
              <dd className="text-[#181614]">{chapters.length}</dd>
            </div>
            <div className="flex justify-between">
              <dt>Word count</dt>
              <dd className="text-[#181614]">{manuscript.wordCount.toLocaleString()}</dd>
            </div>
            <div className="flex justify-between">
              <dt>Source format</dt>
              <dd className="text-[#181614]">{manuscript.format.toUpperCase()}</dd>
            </div>
          </dl>
        </aside>

        {/* Right Proofing Table with Open Book Spread */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {chapters.map((ch, idx) => (
                <button
                  key={ch.number}
                  type="button"
                  onClick={() => setActiveChapterIdx(idx)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    idx === safeChapterIdx
                      ? 'bg-[#181614] text-[#FAF8F3]'
                      : 'bg-[#FAF8F3] border border-[#D8D1C3] text-[#5E584F] hover:text-[#181614]'
                  }`}
                >
                  {ch.title.length > 26 ? `${ch.title.slice(0, 26)}…` : ch.title}
                </button>
              ))}
            </div>
            <span className="text-[11px] uppercase tracking-[0.16em] text-[#7D7468] font-mono-tabular">
              Proofing Table · Facing Spread
            </span>
          </div>

          {/* Walnut Proofing Table Surface holding the Open Hardcover Spread */}
          {currentChapter ? (
            <div className="bg-[#231D17] p-4 sm:p-8 border border-[#382F26] shadow-lg">
              <div
                className="relative grid grid-cols-1 md:grid-cols-2 shadow-2xl overflow-hidden"
                style={{ backgroundColor: theme.pageBg, color: theme.inkColor }}
              >
                {/* Realistic Center Book Gutter Shadow */}
                <div
                  aria-hidden="true"
                  className="hidden md:block pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-10 bg-gradient-to-r from-black/0 via-black/14 to-black/0 z-10"
                />

                {/* Verso (Left Page) */}
                <div className="p-8 sm:p-11 md:border-r border-[#000000]/10 flex flex-col justify-between min-h-[560px]">
                  <div>
                    <div
                      className="flex items-center justify-between text-[10px] tracking-[0.18em] uppercase pb-7"
                      style={{ color: theme.mutedColor }}
                    >
                      <span className="font-mono-tabular">{safeChapterIdx * 2 + 2}</span>
                      <span className="truncate max-w-[75%]">{manuscript.title}</span>
                    </div>

                    <div className="mb-8 text-center">
                      <p
                        className="text-[10px] font-mono-tabular tracking-[0.22em] uppercase mb-2"
                        style={{ color: theme.mutedColor }}
                      >
                        Section {String(currentChapter.number).padStart(2, '0')}
                      </p>
                      <h2
                        className="text-3xl font-normal leading-tight"
                        style={{ fontFamily: theme.headingFont }}
                      >
                        {currentChapter.title}
                      </h2>
                      <div className="mt-3 text-xs" style={{ color: theme.accentColor }}>
                        {theme.ornament}
                      </div>
                    </div>

                    <div className="space-y-3" style={{ fontFamily: theme.bodyFont }}>
                      {versoParas.map((p, idx) => renderParagraph(p, idx, idx === 0))}
                    </div>
                  </div>

                  <div
                    className="pt-8 text-center text-[11px] font-mono-tabular"
                    style={{ color: theme.mutedColor }}
                  >
                    {manuscript.author}
                  </div>
                </div>

                {/* Recto (Right Page) */}
                <div className="p-8 sm:p-11 flex flex-col justify-between min-h-[560px] border-t md:border-t-0 border-[#000000]/10">
                  <div>
                    <div
                      className="flex items-center justify-between text-[10px] tracking-[0.18em] uppercase pb-7"
                      style={{ color: theme.mutedColor }}
                    >
                      <span className="truncate max-w-[75%]">{currentChapter.title}</span>
                      <span className="font-mono-tabular">{safeChapterIdx * 2 + 3}</span>
                    </div>

                    <div className="space-y-3" style={{ fontFamily: theme.bodyFont }}>
                      {rectoParas.length > 0 ? (
                        rectoParas.map((p, idx) => renderParagraph(p, idx, false))
                      ) : (
                        <div className="py-24 text-center space-y-2" style={{ color: theme.mutedColor }}>
                          <p className="text-base italic font-serif-display">End of {currentChapter.title}</p>
                          <p className="text-xs">{theme.ornament}</p>
                        </div>
                      )}
                    </div>
                  </div>

                  <div
                    className="pt-8 text-center text-[11px] font-mono-tabular"
                    style={{ color: theme.mutedColor }}
                  >
                    {theme.name}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-[#FAF8F3] border border-[#D8D1C3] p-12 text-center space-y-3">
              <BookOpen className="w-8 h-8 mx-auto text-[#7D7468]" />
              <p className="font-serif-display text-2xl font-semibold text-[#181614]">No manuscript on the table</p>
              <p className="text-sm text-[#5E584F]">Upload a DOCX, RTF, or TXT file to proof and export your EPUB.</p>
            </div>
          )}

          <p className="font-serif-display italic text-sm text-[#5E584F]">
            Note on EPUB editions: EPUB is reflowable by design. Quiet Shelf preserves your chapter structure, drop
            caps, and theme typography while letting readers scale type cleanly across any e-reader.
          </p>
        </div>
      </div>
    </div>
  );
};
