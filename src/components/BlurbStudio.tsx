import React, { useEffect, useState } from 'react';
import { Copy, Check, Download, AlertTriangle, Sparkles } from 'lucide-react';
import type { BlurbResult, ManuscriptDocument, StoryMapData } from '../types';

interface BlurbStudioProps {
  manuscript: ManuscriptDocument;
  savedMap: StoryMapData | null;
  onOpenStoryMap: () => void;
}

const TONES = [
  { id: 'warm', label: 'Warm' },
  { id: 'literary', label: 'Literary' },
  { id: 'atmospheric', label: 'Atmospheric' },
  { id: 'suspenseful', label: 'Suspenseful' },
  { id: 'commercial', label: 'Commercial' },
] as const;

export const BlurbStudio: React.FC<BlurbStudioProps> = ({
  manuscript,
  savedMap,
  onOpenStoryMap,
}) => {
  const [tone, setTone] = useState<(typeof TONES)[number]['id']>('literary');
  const [useGrounding, setUseGrounding] = useState<boolean>(
    Boolean(savedMap && savedMap.provenance === 'found')
  );
  const [result, setResult] = useState<BlurbResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  useEffect(() => {
    if (!savedMap) {
      setUseGrounding(false);
    } else if (savedMap.provenance === 'found') {
      setUseGrounding(true);
    } else {
      setUseGrounding(false);
    }
  }, [savedMap?.id, savedMap?.provenance]);

  const handleGenerate = async () => {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch('/api/blurb', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: manuscript.title,
          author: manuscript.author,
          text: manuscript.content,
          tone,
          storyMap: useGrounding && savedMap ? savedMap : null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not generate blurb copy.');
      }
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to generate blurb.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async (label: string, text: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedField(label);
    setTimeout(() => setCopiedField(null), 1800);
  };

  const handleExportMarkdown = () => {
    if (!result) return;
    const stamp =
      result.groundedWith?.provenance === 'imagined'
        ? '\n> Notice: Grounded on an IMAGINED Story Map (invented cast).\n'
        : '';
    const md = `# ${manuscript.title} — Back-Cover Copy & Metadata\nAuthor: ${manuscript.author}${stamp}\n\n## Opening Hook\n${result.hookLine}\n\n## Back-Cover Copy\n${result.backCoverCopy}\n\n## Short Catalog Summary\n${result.shortPitch}\n\n## Taglines\n${result.taglines.map((t) => `- ${t}`).join('\n')}\n\n## Store Categories\n${result.categories.map((c) => `- ${c}`).join('\n')}\n\n## Store Keywords\n${result.keywords.join(', ')}\n\n## Reader Profile\n${result.compNote}\n`;
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${manuscript.title.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'book'}-blurb.md`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-[1320px] mx-auto px-6 lg:px-10 py-10 space-y-8">
      {/* Editorial Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-[#D8D1C3]">
        <div>
          <p className="text-[11px] font-mono-tabular uppercase tracking-[0.2em] text-[#7D7468]">
            Vol. II · Blurb · Jacket Copy, Taglines &amp; Shelf Metadata
          </p>
          <h1 className="font-serif-display text-4xl font-semibold text-[#181614] mt-1">
            Back-Cover &amp; Catalog Studio
          </h1>
          <p className="text-sm text-[#5E584F] mt-1.5 max-w-2xl">
            Distill &ldquo;{manuscript.title}&rdquo; into quiet, bookstore-ready jacket copy. Ground with a saved Story
            Map so names and roles never drift.
          </p>
        </div>
        {result && (
          <button
            type="button"
            onClick={handleExportMarkdown}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-medium text-[#181614] bg-[#FAF8F3] border border-[#CFC7B7] hover:border-[#181614] rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Export Markdown
          </button>
        )}
      </div>

      {/* Control Plate */}
      <div className="bg-[#FAF8F3] border border-[#D8D1C3] p-6 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2">
            <p className="text-[11px] font-mono-tabular uppercase tracking-wider text-[#7D7468]">Jacket Voice</p>
            <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#E9E4D8] rounded-sm">
              {TONES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTone(t.id)}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    tone === t.id ? 'bg-[#FAF8F3] text-[#181614]' : 'text-[#5E584F] hover:text-[#181614]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={handleGenerate}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 text-xs font-medium tracking-wide text-[#FAF8F3] bg-[#4E2320] hover:bg-[#3A1917] disabled:opacity-50 rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            {loading ? 'Composing Jacket Copy...' : 'Compose Back-Cover Copy'}
          </button>
        </div>

        {/* Story Map Grounding */}
        <div className="pt-5 border-t border-[#E4DEC9] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          {savedMap ? (
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={useGrounding}
                onChange={(e) => setUseGrounding(e.target.checked)}
                className="mt-1 h-4 w-4 accent-[#1B4332]"
              />
              <div>
                <p className="text-sm font-medium text-[#181614]">
                  Ground with Story Map: &ldquo;{savedMap.title}&rdquo;{' '}
                  <span
                    className={`text-xs font-mono-tabular ml-1 ${
                      savedMap.provenance === 'imagined' ? 'text-[#A62626] font-semibold' : 'text-[#1B4332]'
                    }`}
                  >
                    ({savedMap.provenance === 'imagined' ? 'IMAGINED — Opt-in' : 'FOUND — Default'})
                  </span>
                </p>
                <p className="text-xs text-[#5E584F] mt-0.5">
                  {savedMap.provenance === 'imagined'
                    ? 'This map was invented by Imagine. Opting in stamps the blurb as grounded on an imagined cast.'
                    : `Locks ${savedMap.characters.length} verified characters so names and relationships stay true to the manuscript.`}
                </p>
              </div>
            </label>
          ) : (
            <div className="flex flex-wrap items-center justify-between w-full gap-3">
              <p className="text-xs text-[#5E584F]">
                No Story Map saved yet. Blurb will read directly from &ldquo;{manuscript.title}&rdquo; (
                {manuscript.wordCount.toLocaleString()} words).
              </p>
              <button
                type="button"
                onClick={onOpenStoryMap}
                className="text-xs font-medium text-[#1B4332] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                Reflect a Story Map first
              </button>
            </div>
          )}
        </div>
      </div>

      {error && (
        <div className="p-4 text-sm text-[#8C1D18] bg-[#FDF2F2] border border-[#EAB8B5]">{error}</div>
      )}

      {/* Results: Tactile Clothbound Book-Jacket Back-Cover Proof + Store Metadata */}
      {result && (
        <div className="space-y-8">
          {result.groundedWith?.provenance === 'imagined' && (
            <div className="p-4 bg-[#FDF4F3] border border-[#DFB2AE] flex items-center gap-2.5 text-xs text-[#A62626] font-medium">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>
                IMAGINED STAMP: Grounded using an invented cast from Imagine (&ldquo;{result.groundedWith.title}&rdquo;).
              </span>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Authentic Clothbound Back-Cover Jacket Proof */}
            <div className="lg:col-span-7 cloth-book relative bg-[#1D1B18] text-[#F4EFE4] p-9 sm:p-12 space-y-7">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-4 border border-[#D8BA88]/25"
              />

              <div className="relative z-10 flex items-center justify-between text-[11px] font-mono-tabular uppercase tracking-[0.16em] text-[#C8BEAE]">
                <span>
                  {result.categories[0] || 'Literary Fiction'} · {tone}
                </span>
                <button
                  type="button"
                  onClick={() => handleCopy('blurb', `${result.hookLine}\n\n${result.backCoverCopy}`)}
                  className="inline-flex items-center gap-1.5 text-[#E5D5B5] hover:text-white cursor-pointer"
                >
                  {copiedField === 'blurb' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedField === 'blurb' ? 'Copied' : 'Copy Jacket'}
                </button>
              </div>

              <h2 className="relative z-10 font-serif-display italic text-3xl sm:text-[34px] font-normal text-[#F7F1E5] leading-[1.2]">
                &ldquo;{result.hookLine}&rdquo;
              </h2>

              <div className="relative z-10 space-y-4 text-[15px] leading-[1.8] text-[#DED7CA]">
                {result.backCoverCopy.split(/\n{2,}/).map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
              </div>

              {/* Back-cover colophon footer */}
              <div className="relative z-10 pt-6 border-t border-[#D8BA88]/20 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="font-serif-display text-lg text-[#FAF8F3]">{manuscript.title}</p>
                  <p className="text-xs text-[#B5AB9B]">{manuscript.author} · Quiet Shelf Press</p>
                </div>
                <p className="font-mono-tabular text-[10px] tracking-[0.18em] uppercase text-[#C8BEAE]">
                  {result.groundedWith
                    ? `CAST ${result.groundedWith.provenance.toUpperCase()}`
                    : 'DIRECT MANUSCRIPT'}
                </p>
              </div>
            </div>

            {/* Right Catalog & Metadata Sheet */}
            <div className="lg:col-span-5 space-y-6">
              <div className="bg-[#FAF8F3] border border-[#D8D1C3] p-6 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-serif-display text-xl font-semibold text-[#181614]">Retailer Catalog Pitch</h3>
                  <button
                    type="button"
                    onClick={() => handleCopy('pitch', result.shortPitch)}
                    className="text-xs text-[#5E584F] hover:text-[#181614] cursor-pointer"
                  >
                    {copiedField === 'pitch' ? 'Copied' : 'Copy'}
                  </button>
                </div>
                <p className="text-sm text-[#4A453D] leading-relaxed">{result.shortPitch}</p>
              </div>

              <div className="bg-[#FAF8F3] border border-[#D8D1C3] p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-serif-display text-xl font-semibold text-[#181614]">Cover &amp; Ad Taglines</h3>
                  <button
                    type="button"
                    onClick={() => handleCopy('taglines', result.taglines.join('\n'))}
                    className="text-xs text-[#5E584F] hover:text-[#181614] cursor-pointer"
                  >
                    {copiedField === 'taglines' ? 'Copied' : 'Copy All'}
                  </button>
                </div>
                <ol className="divide-y divide-[#E4DEC9]">
                  {result.taglines.map((line, i) => (
                    <li key={i} className="py-3 first:pt-0 last:pb-0 flex gap-3 text-[#181614]">
                      <span className="font-mono-tabular text-xs text-[#7D7468] pt-1">0{i + 1}.</span>
                      <span className="font-serif-display text-lg leading-snug">{line}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="bg-[#FAF8F3] border border-[#D8D1C3] p-6 space-y-5">
                <div className="space-y-2">
                  <h3 className="font-serif-display text-xl font-semibold text-[#181614]">Bookstore Shelves</h3>
                  <ul className="space-y-1.5 text-sm text-[#4A453D]">
                    {result.categories.map((cat, i) => (
                      <li key={i}>{cat}</li>
                    ))}
                  </ul>
                </div>

                <div className="pt-4 border-t border-[#E4DEC9] space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="font-serif-display text-xl font-semibold text-[#181614]">Store Keywords</h3>
                    <button
                      type="button"
                      onClick={() => handleCopy('keywords', result.keywords.join(', '))}
                      className="text-xs text-[#5E584F] hover:text-[#181614] cursor-pointer"
                    >
                      {copiedField === 'keywords' ? 'Copied' : 'Copy CSV'}
                    </button>
                  </div>
                  <p className="text-xs font-mono-tabular leading-relaxed text-[#4A453D]">
                    {result.keywords.join(' · ')}
                  </p>
                </div>

                <div className="pt-4 border-t border-[#E4DEC9] space-y-1">
                  <p className="text-[11px] font-mono-tabular uppercase tracking-wider text-[#7D7468]">
                    Reader Atmosphere
                  </p>
                  <p className="font-serif-display italic text-base text-[#4A453D] leading-relaxed">
                    {result.compNote}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
