import React, { useEffect, useState } from 'react';
import { Film, Image as ImageIcon, Mic, AlertTriangle, Download, Copy, Check } from 'lucide-react';
import type {
  ManuscriptDocument,
  NarrateResult,
  PromoteResult,
  ScoutVersion,
  StoryMapData,
} from '../types';
import { ThumbnailStudio } from './ThumbnailStudio';

interface PromoteStudioProps {
  manuscript: ManuscriptDocument;
  savedMap: StoryMapData | null;
  handedOffScout: ScoutVersion | null;
}

export const PromoteStudio: React.FC<PromoteStudioProps> = ({
  manuscript,
  savedMap,
  handedOffScout,
}) => {
  const [sourceKind, setSourceKind] = useState<'manuscript' | 'scout'>(
    handedOffScout ? 'scout' : 'manuscript'
  );
  const [pacing, setPacing] = useState<'calm' | 'cinematic' | 'brisk'>('cinematic');
  const [useGrounding, setUseGrounding] = useState<boolean>(
    Boolean(savedMap && savedMap.provenance === 'found')
  );

  const [shotList, setShotList] = useState<PromoteResult | null>(null);
  const [subStudio, setSubStudio] = useState<'shots' | 'thumbnail' | 'narrate'>('shots');

  const [voiceTone, setVoiceTone] = useState<'intimate' | 'documentary' | 'dramatic' | 'warm'>('intimate');
  const [wpm, setWpm] = useState(135);
  const [narration, setNarration] = useState<NarrateResult | null>(null);
  const [narrating, setNarrating] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (handedOffScout) {
      setSourceKind('scout');
    }
  }, [handedOffScout?.id]);

  useEffect(() => {
    if (!savedMap) {
      setUseGrounding(false);
    } else if (savedMap.provenance === 'found') {
      setUseGrounding(true);
    } else {
      setUseGrounding(false);
    }
  }, [savedMap?.id, savedMap?.provenance]);

  const activeSourceTitle =
    sourceKind === 'scout' && handedOffScout ? handedOffScout.title : manuscript.title;
  const activeSourceText =
    sourceKind === 'scout' && handedOffScout ? handedOffScout.script : manuscript.content;

  const handleBuildShotList = async () => {
    setError(null);
    setLoading(true);
    setNarration(null);
    try {
      const res = await fetch('/api/promote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: activeSourceTitle,
          text: activeSourceText,
          pacing,
          storyMap: useGrounding && savedMap ? savedMap : null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not generate shot list.');
      }
      setShotList(data);
      setSubStudio('shots');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to build shot list.');
    } finally {
      setLoading(false);
    }
  };

  const handleDraftNarration = async () => {
    if (!shotList) return;
    setError(null);
    setNarrating(true);
    try {
      const res = await fetch('/api/narrate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          videoTitle: shotList.videoTitle,
          shots: shotList.shots,
          voiceTone,
          wpm,
          groundedWith: shotList.groundedWith,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not draft voice-over script.');
      }
      setNarration(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to draft voice-over.');
    } finally {
      setNarrating(false);
    }
  };

  const handleCopy = async (id: string, text: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1600);
  };

  const handleExportShotListJson = () => {
    if (!shotList) return;
    const blob = new Blob([JSON.stringify(shotList, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeSourceTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'promo'}-shotlist.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleExportNarrationTxt = () => {
    if (!narration || !shotList) return;
    const content = `${shotList.videoTitle} — Voice-Over Script (${narration.voiceTone}, ${narration.wpm} WPM)\n\nDelivery Brief:\n${narration.deliveryBrief}\n\nTimed Cues:\n${narration.segments
      .map((s) => `[${s.timecodeStart} - ${s.timecodeEnd}] Shot ${s.shotNumber} (${s.deliveryNote})\n${s.spokenText}`)
      .join('\n\n')}\n\n--- TELEPROMPTER CONTINUOUS SCRIPT ---\n\n${narration.fullScript}\n`;
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeSourceTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'promo'}-narration.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-[1320px] mx-auto px-6 lg:px-10 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-[#D8D1C3]">
        <div>
          <p className="text-[11px] font-mono-tabular uppercase tracking-[0.2em] text-[#7D7468]">
            Vol. IV · Promote · Contact Sheet · Thumbnail Studio · Narrate
          </p>
          <h1 className="font-serif-display text-4xl font-semibold text-[#181614] mt-1">
            Promo Darkroom &amp; Shot List
          </h1>
          <p className="text-sm text-[#5E584F] mt-1.5 max-w-2xl">
            Turn a manuscript or finalized Scout script into a stock-footage shot list. Once generated, Thumbnail Studio
            and Narrate open directly on top of it.
          </p>
        </div>

        {shotList && (
          <div className="inline-flex items-center p-1 bg-[#E9E4D8] border border-[#D8D1C3] rounded-sm shrink-0">
            <button
              type="button"
              onClick={() => setSubStudio('shots')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                subStudio === 'shots' ? 'bg-[#FAF8F3] text-[#181614]' : 'text-[#5E584F] hover:text-[#181614]'
              }`}
            >
              <Film className="w-3.5 h-3.5" />
              Shot List ({shotList.shots.length})
            </button>
            <button
              type="button"
              onClick={() => setSubStudio('thumbnail')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                subStudio === 'thumbnail' ? 'bg-[#FAF8F3] text-[#181614]' : 'text-[#5E584F] hover:text-[#181614]'
              }`}
            >
              <ImageIcon className="w-3.5 h-3.5" />
              Thumbnail Studio
            </button>
            <button
              type="button"
              onClick={() => setSubStudio('narrate')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                subStudio === 'narrate' ? 'bg-[#FAF8F3] text-[#181614]' : 'text-[#5E584F] hover:text-[#181614]'
              }`}
            >
              <Mic className="w-3.5 h-3.5" />
              Narrate
            </button>
          </div>
        )}
      </div>

      {/* Generator Controls */}
      <div className="bg-[#FAF8F3] border border-[#D8D1C3] p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex flex-wrap items-center gap-6">
            <div>
              <p className="text-[11px] font-mono-tabular uppercase tracking-wider text-[#7D7468] mb-1.5">
                Source Material
              </p>
              <div className="inline-flex items-center p-1 bg-[#E9E4D8] rounded-sm">
                <button
                  type="button"
                  onClick={() => setSourceKind('manuscript')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    sourceKind === 'manuscript'
                      ? 'bg-[#FAF8F3] text-[#181614]'
                      : 'text-[#5E584F] hover:text-[#181614]'
                  }`}
                >
                  Manuscript ({manuscript.title.slice(0, 22)})
                </button>
                <button
                  type="button"
                  onClick={() => setSourceKind('scout')}
                  disabled={!handedOffScout}
                  className={`px-3 py-1.5 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 disabled:opacity-45 cursor-pointer ${
                    sourceKind === 'scout'
                      ? 'bg-[#FAF8F3] text-[#181614]'
                      : 'text-[#5E584F] hover:text-[#181614]'
                  }`}
                >
                  {handedOffScout ? `Scout: ${handedOffScout.title.slice(0, 20)}` : 'No Finalized Scout Script'}
                </button>
              </div>
            </div>

            <div>
              <p className="text-[11px] font-mono-tabular uppercase tracking-wider text-[#7D7468] mb-1.5">
                Edit Pacing
              </p>
              <div className="inline-flex items-center p-1 bg-[#E9E4D8] rounded-sm">
                {(['calm', 'cinematic', 'brisk'] as const).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPacing(p)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-sm capitalize transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      pacing === p ? 'bg-[#FAF8F3] text-[#181614]' : 'text-[#5E584F] hover:text-[#181614]'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleBuildShotList}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 text-xs font-medium tracking-wide text-[#FAF8F3] bg-[#222831] hover:bg-[#1B4332] disabled:opacity-50 rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Film className="w-4 h-4" />
            {loading ? 'Building Shot List...' : shotList ? 'Rebuild Shot List' : 'Generate Shot List'}
          </button>
        </div>

        {savedMap && (
          <div className="pt-4 border-t border-[#E4DEC9]">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={useGrounding}
                onChange={(e) => setUseGrounding(e.target.checked)}
                className="mt-1 h-4 w-4 accent-[#1B4332]"
              />
              <div>
                <p className="text-sm font-medium text-[#181614]">
                  Ground stock-footage cast with Story Map: &ldquo;{savedMap.title}&rdquo;{' '}
                  <span
                    className={`text-xs font-mono-tabular ml-1 ${
                      savedMap.provenance === 'imagined' ? 'text-[#A62626] font-semibold' : 'text-[#1B4332]'
                    }`}
                  >
                    ({savedMap.provenance === 'imagined' ? 'IMAGINED — Opt-in' : 'FOUND — Default'})
                  </span>
                </p>
                <p className="text-xs text-[#5E584F] mt-0.5">
                  Reuses the exact same stock-footage search query per character across every segment so each person
                  keeps a consistent look through the entire film.
                </p>
              </div>
            </label>
          </div>
        )}
      </div>

      {error && (
        <div className="p-4 text-sm text-[#8C1D18] bg-[#FDF2F2] border border-[#EAB8B5]">{error}</div>
      )}

      {shotList && (
        <div className="space-y-6">
          {shotList.groundedWith?.provenance === 'imagined' && (
            <div className="p-4 bg-[#FDF4F3] border border-[#DFB2AE] flex items-center gap-2.5 text-xs text-[#A62626] font-medium">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>
                IMAGINED STAMP: Character look descriptors in this shot list come from an invented Imagine map (&ldquo;
                {shotList.groundedWith.title}&rdquo;).
              </span>
            </div>
          )}

          {/* SUB-STUDIO 1: SHOT LIST */}
          {subStudio === 'shots' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-serif-display text-3xl font-semibold text-[#181614]">{shotList.videoTitle}</h2>
                  <p className="text-xs text-[#5E584F] font-mono-tabular mt-1">
                    {shotList.shots.length} shots · ~{shotList.totalDurationSeconds}s total · Score: {shotList.musicMood}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleExportShotListJson}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#181614] bg-[#FAF8F3] border border-[#CFC7B7] hover:border-[#181614] rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  Export shotlist.json
                </button>
              </div>

              {shotList.characterVisualKeys && shotList.characterVisualKeys.length > 0 && (
                <div className="bg-[#FAF8F3] border border-[#D8D1C3] p-5 space-y-3">
                  <p className="text-[11px] font-mono-tabular uppercase tracking-wider text-[#7D7468]">
                    Consistent Character Stock-Footage Keys (reused verbatim across segments)
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {shotList.characterVisualKeys.map((ck, idx) => (
                      <div key={idx} className="p-3.5 bg-[#F4F1EA] border border-[#DFD8C8]">
                        <p className="font-serif-display text-lg font-semibold text-[#181614]">{ck.characterName}</p>
                        <p className="text-xs font-mono-tabular text-[#4A453D] mt-1">{ck.stockSearchQuery}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="bg-[#FAF8F3] border border-[#D8D1C3] overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[#D8D1C3] bg-[#EFECE3] text-[11px] font-mono-tabular uppercase tracking-wider text-[#5E584F]">
                        <th className="py-3.5 px-5 w-16">Shot</th>
                        <th className="py-3.5 px-4 w-20">Dur.</th>
                        <th className="py-3.5 px-4">Beat &amp; Spoken Line</th>
                        <th className="py-3.5 px-4">Camera &amp; Mood</th>
                        <th className="py-3.5 px-5">Stock Footage Query</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E4DEC9] text-sm">
                      {shotList.shots.map((shot) => (
                        <tr key={shot.shotNumber} className="align-top hover:bg-[#F4F1EA]/70">
                          <td className="py-4 px-5 font-mono-tabular text-xs text-[#7D7468]">
                            {String(shot.shotNumber).padStart(2, '0')}
                          </td>
                          <td className="py-4 px-4 font-mono-tabular text-xs text-[#181614]">
                            {shot.durationSeconds}s
                          </td>
                          <td className="py-4 px-4 space-y-1 max-w-xs">
                            <p className="text-xs font-medium text-[#5E584F]">
                              {shot.beat} · {shot.characterFeatured}
                            </p>
                            <p className="text-[#181614] leading-relaxed">&ldquo;{shot.narrationLine}&rdquo;</p>
                          </td>
                          <td className="py-4 px-4 text-xs text-[#4A453D] leading-relaxed max-w-xs">
                            {shot.visualDirection}
                            <span className="block font-serif-display italic text-sm text-[#7D7468] mt-1">
                              {shot.mood}
                            </span>
                          </td>
                          <td className="py-4 px-5">
                            <div className="flex items-start justify-between gap-2 bg-[#EFECE3] border border-[#DFD8C8] px-3 py-2">
                              <span className="font-mono-tabular text-xs text-[#181614]">{shot.stockQuery}</span>
                              <button
                                type="button"
                                onClick={() => handleCopy(`q-${shot.shotNumber}`, shot.stockQuery)}
                                className="text-[#5E584F] hover:text-[#181614] shrink-0 cursor-pointer"
                                aria-label={`Copy stock query for shot ${shot.shotNumber}`}
                              >
                                {copiedId === `q-${shot.shotNumber}` ? (
                                  <Check className="w-3.5 h-3.5 text-[#1B4332]" />
                                ) : (
                                  <Copy className="w-3.5 h-3.5" />
                                )}
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* SUB-STUDIO 2: THUMBNAIL STUDIO */}
          {subStudio === 'thumbnail' && (
            <ThumbnailStudio
              videoTitle={shotList.videoTitle}
              hooks={shotList.thumbnailHooks || []}
              imaginedStamp={shotList.groundedWith?.provenance === 'imagined'}
            />
          )}

          {/* SUB-STUDIO 3: NARRATE STUDIO */}
          {subStudio === 'narrate' && (
            <div className="space-y-6">
              <div className="bg-[#FAF8F3] border border-[#D8D1C3] p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div className="flex flex-wrap items-center gap-6">
                  <div>
                    <p className="text-[11px] font-mono-tabular uppercase tracking-wider text-[#7D7468] mb-1.5">
                      Voice Posture
                    </p>
                    <div className="inline-flex items-center p-1 bg-[#E9E4D8] rounded-sm">
                      {(['intimate', 'documentary', 'dramatic', 'warm'] as const).map((t) => (
                        <button
                          key={t}
                          type="button"
                          onClick={() => setVoiceTone(t)}
                          className={`px-3 py-1.5 text-xs font-medium rounded-sm capitalize transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            voiceTone === t ? 'bg-[#FAF8F3] text-[#181614]' : 'text-[#5E584F] hover:text-[#181614]'
                          }`}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="min-w-[180px]">
                    <label className="block text-xs font-medium text-[#5E584F] mb-1.5" htmlFor="narrate-wpm">
                      Speaking pace: <span className="font-mono-tabular text-[#181614]">{wpm} WPM</span>
                    </label>
                    <input
                      id="narrate-wpm"
                      type="range"
                      min={110}
                      max={165}
                      step={5}
                      value={wpm}
                      onChange={(e) => setWpm(Number(e.target.value))}
                      className="w-full accent-[#1B4332]"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  {narration && (
                    <button
                      type="button"
                      onClick={handleExportNarrationTxt}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-medium text-[#181614] bg-[#E9E4D8] hover:bg-[#DDD6C6] rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Download TXT
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleDraftNarration}
                    disabled={narrating}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-medium tracking-wide text-[#FAF8F3] bg-[#1B4332] hover:bg-[#143326] disabled:opacity-50 rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Mic className="w-3.5 h-3.5" />
                    {narrating ? 'Drafting Voice-Over...' : narration ? 'Redraft Voice-Over' : 'Draft Voice-Over'}
                  </button>
                </div>
              </div>

              {narration ? (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                  <div className="lg:col-span-7 bg-[#FAF8F3] border border-[#D8D1C3] p-6 space-y-5">
                    <div className="pb-4 border-b border-[#E4DEC9]">
                      <p className="text-[11px] font-mono-tabular uppercase tracking-wider text-[#7D7468]">
                        Vocal Delivery Brief
                      </p>
                      <p className="text-sm text-[#181614] mt-1 leading-relaxed">{narration.deliveryBrief}</p>
                    </div>
                    <div className="divide-y divide-[#E4DEC9]">
                      {narration.segments.map((seg) => (
                        <div key={seg.shotNumber} className="py-4 first:pt-0 last:pb-0 space-y-1.5">
                          <div className="flex items-center justify-between text-xs text-[#5E584F] font-mono-tabular">
                            <span>
                              Shot {String(seg.shotNumber).padStart(2, '0')} · {seg.timecodeStart} – {seg.timecodeEnd}
                            </span>
                            <span className="font-serif-display italic text-sm text-[#7D7468]">
                              {seg.deliveryNote}
                            </span>
                          </div>
                          <p className="text-[15px] leading-relaxed text-[#181614]">{seg.spokenText}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="lg:col-span-5 bg-[#FAF8F3] border border-[#D8D1C3] p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-serif-display text-xl font-semibold text-[#181614]">
                        Continuous Recording Read
                      </h3>
                      <button
                        type="button"
                        onClick={() => handleCopy('full-vo', narration.fullScript)}
                        className="text-xs text-[#5E584F] hover:text-[#181614] cursor-pointer"
                      >
                        {copiedId === 'full-vo' ? 'Copied' : 'Copy Script'}
                      </button>
                    </div>
                    <p className="text-sm leading-[1.9] text-[#2A2622] whitespace-pre-line">
                      {narration.fullScript}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="bg-[#FAF8F3] border border-[#D8D1C3] p-12 text-center space-y-2">
                  <p className="font-serif-display text-2xl font-semibold text-[#181614]">
                    Ready for the recording booth
                  </p>
                  <p className="text-sm text-[#5E584F]">
                    Choose a voice posture and speaking pace, then select <strong>Draft Voice-Over</strong> to align
                    narration cues across every shot.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
