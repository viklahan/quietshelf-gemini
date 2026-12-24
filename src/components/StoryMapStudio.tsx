import React, { useMemo, useState } from 'react';
import { Sparkles, Eye, RefreshCw, BookmarkCheck, Trash2, AlertTriangle } from 'lucide-react';
import type { ManuscriptDocument, StoryCharacter, StoryMapData } from '../types';

interface StoryMapStudioProps {
  manuscript: ManuscriptDocument;
  savedMap: StoryMapData | null;
  onSaveMap: (map: StoryMapData) => void;
  onClearSavedMap: () => void;
}

export const StoryMapStudio: React.FC<StoryMapStudioProps> = ({
  manuscript,
  savedMap,
  onSaveMap,
  onClearSavedMap,
}) => {
  const [door, setDoor] = useState<'mirror' | 'imagine'>('mirror');
  const [activeMap, setActiveMap] = useState<StoryMapData | null>(savedMap);
  const [selectedCharName, setSelectedCharName] = useState<string | null>(
    savedMap?.characters[0]?.name || null
  );

  const [imagineMode, setImagineMode] = useState<'seed' | 'full' | 'prompts'>('seed');
  const [imagineNudge, setImagineNudge] = useState('Quiet coastal mystery');
  const [imagineNotes, setImagineNotes] = useState('');
  const [rerollCount, setRerollCount] = useState(1);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [justSaved, setJustSaved] = useState(false);

  const handleReflectManuscript = async () => {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch('/api/storymap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: manuscript.title,
          text: manuscript.content,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Story Map failed to analyze the manuscript.');
      }
      setActiveMap(data);
      setSelectedCharName(data.characters?.[0]?.name || null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to generate Story Map.');
    } finally {
      setLoading(false);
    }
  };

  const handleRunImagine = async (nextReroll = rerollCount) => {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch('/api/imagine', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: imagineNotes.trim() ? '' : `${imagineNudge} Cast`,
          notes: imagineNotes,
          mode: imagineMode,
          nudge: imagineNudge,
          rerollNonce: nextReroll,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Imagine could not dream up a cast.');
      }
      setActiveMap(data);
      setSelectedCharName(data.characters?.[0]?.name || null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to run Imagine.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveToPipeline = () => {
    if (!activeMap) return;
    onSaveMap(activeMap);
    setJustSaved(true);
    setTimeout(() => setJustSaved(false), 2600);
  };

  const graphLayout = useMemo(() => {
    const chars = activeMap?.characters || [];
    const cx = 320;
    const cy = 205;
    const rx = chars.length <= 3 ? 155 : 210;
    const ry = chars.length <= 3 ? 115 : 145;

    const nodes = chars.map((c, idx) => {
      const angle = (Math.PI * 2 * idx) / Math.max(1, chars.length) - Math.PI / 2;
      return {
        character: c,
        x: chars.length === 1 ? cx : cx + Math.cos(angle) * rx,
        y: chars.length === 1 ? cy : cy + Math.sin(angle) * ry,
      };
    });

    const nodeByName = new Map(nodes.map((n) => [n.character.name.toLowerCase(), n]));
    const edges = (activeMap?.relationships || [])
      .map((rel, idx) => {
        const fromNode = nodeByName.get(rel.from.toLowerCase());
        const toNode = nodeByName.get(rel.to.toLowerCase());
        if (!fromNode || !toNode) return null;
        return { id: idx, rel, fromNode, toNode };
      })
      .filter((e): e is NonNullable<typeof e> => e !== null);

    return { nodes, edges };
  }, [activeMap]);

  const selectedCharacter: StoryCharacter | undefined = activeMap?.characters.find(
    (c) => c.name === selectedCharName
  );
  const selectedRelations = (activeMap?.relationships || []).filter(
    (r) =>
      selectedCharacter &&
      (r.from.toLowerCase() === selectedCharacter.name.toLowerCase() ||
        r.to.toLowerCase() === selectedCharacter.name.toLowerCase())
  );

  const isImagined = activeMap?.provenance === 'imagined';

  return (
    <div className="max-w-[1320px] mx-auto px-6 lg:px-10 py-10 space-y-8">
      {/* Editorial Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-[#D8D1C3]">
        <div>
          <p className="text-[11px] font-mono-tabular uppercase tracking-[0.2em] text-[#7D7468]">
            Vol. V · Story Map · The Mirror &amp; Opt-In Imagine Door
          </p>
          <h1 className="font-serif-display text-4xl font-semibold text-[#181614] mt-1">
            Cartography of Your Cast
          </h1>
          <p className="text-sm text-[#5E584F] mt-1.5 max-w-2xl">
            Story Map is a mirror: it reflects only what is evidenced on the page and never invents. Save a map to
            ground Blurb and Promote with shared cast truth.
          </p>
        </div>

        <div className="inline-flex items-center p-1 bg-[#E9E4D8] border border-[#D8D1C3] rounded-sm shrink-0">
          <button
            type="button"
            onClick={() => setDoor('mirror')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              door === 'mirror' ? 'bg-[#FAF8F3] text-[#181614] shadow-xs' : 'text-[#5E584F] hover:text-[#181614]'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            Mirror Manuscript
          </button>
          <button
            type="button"
            onClick={() => setDoor('imagine')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              door === 'imagine' ? 'bg-[#FAF8F3] text-[#8C1D18] shadow-xs' : 'text-[#5E584F] hover:text-[#181614]'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            Opt-In Imagine Door
          </button>
        </div>
      </div>

      {/* Mode Control Strip */}
      {door === 'mirror' ? (
        <div className="bg-[#FAF8F3] border border-[#D8D1C3] p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1">
            <p className="font-serif-display text-xl font-semibold text-[#181614]">
              Reflect &ldquo;{manuscript.title}&rdquo;{' '}
              <span className="font-mono-tabular text-xs font-normal text-[#7D7468]">
                ({manuscript.wordCount.toLocaleString()} words)
              </span>
            </p>
            <p className="text-xs text-[#5E584F]">
              Every character and link is anchored to verbatim quotes from your manuscript. Found maps ground Blurb and
              Promote by default.
            </p>
          </div>
          <button
            type="button"
            onClick={handleReflectManuscript}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-medium tracking-wide text-[#FAF8F3] bg-[#1B4332] hover:bg-[#143326] disabled:opacity-50 rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Eye className="w-4 h-4" />
            {loading ? 'Reading Manuscript...' : 'Reflect Story Map'}
          </button>
        </div>
      ) : (
        <div className="bg-[#FAF8F3] border border-[#D8D1C3] p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-serif-display text-2xl font-semibold text-[#181614]">The Opt-In Imagine Door</h2>
              <p className="text-xs text-[#5E584F] mt-0.5">
                Nothing to reflect yet? Dream up a cast from a seed or blank page. Everything created here stays
                permanently stamped <span className="font-semibold text-[#A62626]">IMAGINED</span> and only grounds
                other studios when you opt in.
              </p>
            </div>
            <div className="inline-flex items-center p-1 bg-[#E9E4D8] rounded-sm shrink-0">
              {(['seed', 'full', 'prompts'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setImagineMode(m)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-sm transition-colors capitalize whitespace-nowrap shrink-0 cursor-pointer ${
                    imagineMode === m ? 'bg-[#FAF8F3] text-[#181614]' : 'text-[#5E584F] hover:text-[#181614]'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="md:col-span-4">
              <label className="block text-xs font-medium text-[#5E584F] mb-1.5" htmlFor="imagine-nudge">
                Genre or atmosphere nudge
              </label>
              <input
                id="imagine-nudge"
                type="text"
                value={imagineNudge}
                onChange={(e) => setImagineNudge(e.target.value)}
                placeholder="e.g. Cozy coastal mystery, Cold War archive thriller"
                className="w-full px-3.5 py-2 text-sm bg-[#F4F1EA] border border-[#CFC7B7] rounded-sm focus:outline-none focus:border-[#1B4332]"
              />
            </div>
            <div className="md:col-span-8">
              <label className="block text-xs font-medium text-[#5E584F] mb-1.5" htmlFor="imagine-notes">
                Seed notes or rough fragments (optional)
              </label>
              <input
                id="imagine-notes"
                type="text"
                value={imagineNotes}
                onChange={(e) => setImagineNotes(e.target.value)}
                placeholder="Leave blank to invent from the nudge, or paste rough character notes..."
                className="w-full px-3.5 py-2 text-sm bg-[#F4F1EA] border border-[#CFC7B7] rounded-sm focus:outline-none focus:border-[#1B4332]"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => handleRunImagine(rerollCount)}
              disabled={loading}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-medium tracking-wide text-[#FAF8F3] bg-[#181614] hover:bg-[#4E2320] disabled:opacity-50 rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              {loading ? 'Imagining Cast...' : 'Imagine Cast'}
            </button>
            {activeMap?.provenance === 'imagined' && (
              <button
                type="button"
                onClick={() => {
                  const next = rerollCount + 1;
                  setRerollCount(next);
                  handleRunImagine(next);
                }}
                disabled={loading}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-medium text-[#181614] bg-[#E9E4D8] hover:bg-[#DDD6C6] rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Reroll Fresh Take
              </button>
            )}
          </div>
        </div>
      )}

      {error && (
        <div className="p-4 text-sm text-[#8C1D18] bg-[#FDF2F2] border border-[#EAB8B5]">{error}</div>
      )}

      {activeMap ? (
        <div className="space-y-6">
          {/* Honesty Provenance Seal */}
          <div
            className={`p-5 border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
              isImagined ? 'bg-[#FDF4F3] border-[#DFB2AE]' : 'bg-[#FAF8F3] border-[#D8D1C3]'
            }`}
          >
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
                {isImagined ? (
                  <span className="inline-flex items-center gap-1.5 text-[#A62626] font-mono-tabular uppercase tracking-wider font-semibold">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    IMAGINED — Invented, never found in manuscript
                  </span>
                ) : (
                  <span className="text-[#1B4332] font-mono-tabular uppercase tracking-wider font-semibold">
                    FOUND ON THE PAGE — Reflected strictly from manuscript evidence
                  </span>
                )}
                <span className="text-[#B8AF9F]" aria-hidden="true">
                  ·
                </span>
                <span className="text-[#5E584F] font-mono-tabular">
                  {activeMap.characters.length} characters · {activeMap.relationships.length} links
                </span>
              </div>
              <p className="text-sm text-[#181614]">{activeMap.summary}</p>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              {savedMap && (
                <button
                  type="button"
                  onClick={onClearSavedMap}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#5E584F] hover:text-[#A62626] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Clear Saved
                </button>
              )}
              <button
                type="button"
                onClick={handleSaveToPipeline}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-medium tracking-wide text-[#FAF8F3] bg-[#1B4332] hover:bg-[#143326] rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <BookmarkCheck className="w-3.5 h-3.5" />
                {justSaved
                  ? 'Saved to Pipeline'
                  : savedMap?.id === activeMap.id
                  ? 'Active in Pipeline'
                  : 'Save Map to Pipeline'}
              </button>
            </div>
          </div>

          {/* Cartographic Graph + Character Dossier */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 bg-[#FAF8F3] border border-[#D8D1C3] p-6">
              <div className="flex items-center justify-between pb-3 border-b border-[#E4DEC9]">
                <h2 className="font-serif-display text-xl font-semibold text-[#181614]">
                  Character Constellation Plate
                </h2>
                <span className="text-xs text-[#7D7468]">Select any node to inspect textual proof</span>
              </div>

              {graphLayout.nodes.length > 0 ? (
                <svg
                  viewBox="0 0 640 410"
                  className="w-full h-auto mt-3 select-none"
                  role="img"
                  aria-label="Character relationship graph"
                >
                  {/* Subtle archival cartographic grid */}
                  <defs>
                    <pattern id="archivalGrid" width="32" height="32" patternUnits="userSpaceOnUse">
                      <path d="M 32 0 L 0 0 0 32" fill="none" stroke="rgba(24,22,20,0.05)" strokeWidth="1" />
                    </pattern>
                  </defs>
                  <rect width="640" height="410" fill="url(#archivalGrid)" />

                  {graphLayout.edges.map((edge) => {
                    const isHighlighted =
                      selectedCharName &&
                      (edge.fromNode.character.name === selectedCharName ||
                        edge.toNode.character.name === selectedCharName);
                    const mx = (edge.fromNode.x + edge.toNode.x) / 2;
                    const my = (edge.fromNode.y + edge.toNode.y) / 2;
                    return (
                      <g key={edge.id}>
                        <line
                          x1={edge.fromNode.x}
                          y1={edge.fromNode.y}
                          x2={edge.toNode.x}
                          y2={edge.toNode.y}
                          stroke={isHighlighted ? (isImagined ? '#A62626' : '#1B4332') : '#C6BDAC'}
                          strokeWidth={isHighlighted ? 2 : 1.25}
                          strokeDasharray={isImagined ? '5 4' : undefined}
                        />
                        <rect
                          x={mx - 54}
                          y={my - 10}
                          width={108}
                          height={20}
                          fill="#FAF8F3"
                          stroke="#D8D1C3"
                          strokeWidth={1}
                        />
                        <text
                          x={mx}
                          y={my + 4}
                          textAnchor="middle"
                          fontSize="10"
                          fill="#4A453D"
                          fontFamily="Plus Jakarta Sans, sans-serif"
                        >
                          {edge.rel.label.length > 16 ? `${edge.rel.label.slice(0, 15)}…` : edge.rel.label}
                        </text>
                      </g>
                    );
                  })}

                  {graphLayout.nodes.map((node) => {
                    const active = node.character.name === selectedCharName;
                    return (
                      <g
                        key={node.character.name}
                        transform={`translate(${node.x}, ${node.y})`}
                        onClick={() => setSelectedCharName(node.character.name)}
                        className="cursor-pointer"
                      >
                        <circle
                          r={active ? 32 : 27}
                          fill={active ? (isImagined ? '#A62626' : '#1B4332') : '#F4F1EA'}
                          stroke={active ? (isImagined ? '#7F1D1D' : '#143326') : '#181614'}
                          strokeWidth={active ? 2 : 1.4}
                        />
                        <text
                          y={5}
                          textAnchor="middle"
                          fontSize="14"
                          fontWeight="600"
                          fill={active ? '#FAF8F3' : '#181614'}
                          fontFamily="Cormorant Garamond, Georgia, serif"
                        >
                          {node.character.name
                            .split(' ')
                            .map((w) => w[0])
                            .join('')
                            .slice(0, 2)
                            .toUpperCase()}
                        </text>
                        <text
                          y={48}
                          textAnchor="middle"
                          fontSize="12"
                          fontWeight="600"
                          fill="#181614"
                          fontFamily="Plus Jakarta Sans, sans-serif"
                        >
                          {node.character.name}
                        </text>
                        <text
                          y={62}
                          textAnchor="middle"
                          fontSize="10"
                          fill="#6B6459"
                          fontFamily="Plus Jakarta Sans, sans-serif"
                        >
                          {node.character.role.length > 22
                            ? `${node.character.role.slice(0, 21)}…`
                            : node.character.role}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              ) : (
                <div className="py-16 text-center space-y-2">
                  <p className="font-serif-display text-xl font-semibold text-[#181614]">
                    Nothing found on the page
                  </p>
                  <p className="text-xs text-[#5E584F]">
                    Story Map refused to invent names. Open the Opt-In Imagine Door if you want to brainstorm a cast.
                  </p>
                </div>
              )}
            </div>

            <div className="lg:col-span-5 space-y-6">
              {selectedCharacter && (
                <div className="bg-[#FAF8F3] border border-[#D8D1C3] p-6 space-y-4">
                  <div>
                    <p className="text-xs text-[#5E584F]">
                      {selectedCharacter.role} ·{' '}
                      <span
                        className={`font-mono-tabular font-semibold ${
                          isImagined ? 'text-[#A62626]' : 'text-[#1B4332]'
                        }`}
                      >
                        {isImagined ? 'IMAGINED' : 'FOUND'}
                      </span>
                    </p>
                    <h3 className="font-serif-display text-3xl font-semibold text-[#181614] mt-1">
                      {selectedCharacter.name}
                    </h3>
                  </div>

                  {selectedCharacter.traits.length > 0 && (
                    <div className="text-xs text-[#4A453D]">
                      <span className="font-medium text-[#181614]">Traits: </span>
                      {selectedCharacter.traits.join(' · ')}
                    </div>
                  )}

                  <div className="pt-3 border-t border-[#E4DEC9] space-y-1.5">
                    <p className="text-[11px] font-mono-tabular uppercase tracking-wider text-[#7D7468]">
                      {isImagined ? 'Premise rationale (Imagined)' : 'Verbatim Manuscript Evidence'}
                    </p>
                    <p className="font-serif-display text-lg italic text-[#181614] leading-snug">
                      &ldquo;{selectedCharacter.evidence}&rdquo;
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#E4DEC9] space-y-1">
                    <p className="text-[11px] font-mono-tabular uppercase tracking-wider text-[#7D7468]">
                      Consistent Promo Stock Cue
                    </p>
                    <p className="text-xs font-mono-tabular text-[#181614] bg-[#EFECE3] border border-[#DFD8C8] px-3 py-2">
                      {selectedCharacter.visualDescriptor}
                    </p>
                  </div>

                  {selectedRelations.length > 0 && (
                    <div className="pt-3 border-t border-[#E4DEC9] space-y-2">
                      <p className="text-[11px] font-mono-tabular uppercase tracking-wider text-[#7D7468]">
                        Mapped Ties
                      </p>
                      <div className="space-y-2">
                        {selectedRelations.map((r, i) => (
                          <div key={i} className="text-xs text-[#4A453D] leading-relaxed">
                            <span className="font-medium text-[#181614]">
                              {r.from} → {r.to}
                            </span>{' '}
                            ({r.label}) — {r.evidence}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {activeMap.prompts && activeMap.prompts.length > 0 && (
                <div className="bg-[#FAF8F3] border border-[#DFB2AE] p-6 space-y-3">
                  <p className="text-[11px] font-mono-tabular uppercase tracking-wider font-semibold text-[#A62626]">
                    IMAGINED · Scene Prompts
                  </p>
                  <ul className="space-y-2.5 text-sm text-[#181614]">
                    {activeMap.prompts.map((prompt, idx) => (
                      <li key={idx} className="flex gap-2.5 leading-relaxed">
                        <span className="text-xs font-mono-tabular text-[#7D7468] pt-0.5">0{idx + 1}.</span>
                        <span>{prompt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-[#FAF8F3] border border-[#D8D1C3] p-14 text-center space-y-2">
          <p className="font-serif-display text-2xl font-semibold text-[#181614]">
            The Story Map plate is blank
          </p>
          <p className="text-sm text-[#5E584F] max-w-lg mx-auto">
            Select <strong>Reflect Story Map</strong> to trace only the characters evidenced in your manuscript, or step
            through the <strong>Opt-In Imagine Door</strong> to dream up an ensemble.
          </p>
        </div>
      )}
    </div>
  );
};
