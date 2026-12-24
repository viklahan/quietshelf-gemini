import React, { useState } from 'react';
import { ArrowRight, Upload } from 'lucide-react';
import type { ManuscriptDocument, ServiceId, StoryMapData } from '../types';
import { STUDIO_ASSETS } from '../lib/assets';

interface OverviewStudioProps {
  manuscript: ManuscriptDocument;
  savedMap: StoryMapData | null;
  scoutVersionCount: number;
  onSelectService: (id: ServiceId) => void;
  onOpenManuscript: () => void;
}

interface ShelfVolume {
  id: ServiceId;
  roman: string;
  title: string;
  subtitle: string;
  editionNote: string;
  clothBg: string;
  inkText: string;
  ruleColor: string;
  mutedText: string;
}

const SHELF_VOLUMES: ShelfVolume[] = [
  {
    id: 'format',
    roman: 'I',
    title: 'Format',
    subtitle: 'Deterministic EPUB 3 typesetting with five press themes and zero AI.',
    editionNote: 'DOCX · RTF · TXT',
    clothBg: '#1D352A',
    inkText: '#F5EFE3',
    ruleColor: 'rgba(216, 186, 136, 0.35)',
    mutedText: 'rgba(245, 239, 227, 0.72)',
  },
  {
    id: 'blurb',
    roman: 'II',
    title: 'Blurb',
    subtitle: 'Bookstore back-cover copy, catalog summaries, taglines, and keywords.',
    editionNote: 'Story-Map Grounded',
    clothBg: '#4E2320',
    inkText: '#F7F0E6',
    ruleColor: 'rgba(232, 198, 165, 0.35)',
    mutedText: 'rgba(247, 240, 230, 0.72)',
  },
  {
    id: 'scout',
    roman: 'III',
    title: 'Scout',
    subtitle: 'Begin from a feeling, survey live public signals, and draft 900 words.',
    editionNote: '200 Local Drafts',
    clothBg: '#E6DFCE',
    inkText: '#1A1815',
    ruleColor: 'rgba(26, 24, 21, 0.2)',
    mutedText: 'rgba(26, 24, 21, 0.68)',
  },
  {
    id: 'promote',
    roman: 'IV',
    title: 'Promote',
    subtitle: 'Stock-footage shot lists unlocking Thumbnail Studio and Narrate.',
    editionNote: '1280×720 · Voice-Over',
    clothBg: '#222831',
    inkText: '#F2EFE9',
    ruleColor: 'rgba(214, 206, 190, 0.3)',
    mutedText: 'rgba(242, 239, 233, 0.72)',
  },
  {
    id: 'storymap',
    roman: 'V',
    title: 'Story Map',
    subtitle: 'A mirror that reflects only the page—plus the opt-in Imagine door.',
    editionNote: 'Found vs. Imagined',
    clothBg: '#1B1917',
    inkText: '#E8D9B5',
    ruleColor: 'rgba(232, 217, 181, 0.32)',
    mutedText: 'rgba(232, 217, 181, 0.72)',
  },
];

export const OverviewStudio: React.FC<OverviewStudioProps> = ({
  manuscript,
  savedMap,
  scoutVersionCount,
  onSelectService,
  onOpenManuscript,
}) => {
  const [heroImgError, setHeroImgError] = useState(false);

  return (
    <div className="max-w-[1320px] mx-auto px-6 lg:px-10 py-10 lg:py-12 space-y-20">
      {/* Exhibition Broadsheet Hero */}
      <section className="relative overflow-hidden border border-[#2C2721] bg-[#191613] text-[#FAF8F3]">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch min-h-[470px]">
          {/* Left Typography Plate */}
          <div className="lg:col-span-6 p-8 sm:p-12 lg:p-14 flex flex-col justify-between relative z-10">
            <div className="space-y-6">
              <p className="text-[11px] font-mono-tabular uppercase tracking-[0.22em] text-[#D8BA88]">
                A Quiet Publishing Atelier · Five Volumes
              </p>
              <h1
                className="font-serif-display text-5xl sm:text-6xl font-medium tracking-[-0.015em] leading-[1.03] text-[#FAF8F3]"
                style={{ textWrap: 'balance' }}
              >
                Hand over the hard part.{' '}
                <span className="italic font-normal text-[#E5D5B5]">Put your story on the shelf.</span>
              </h1>
              <p className="text-[15px] text-[#D4CEC3] leading-[1.7] max-w-[46ch]">
                Bring a raw manuscript or a single quiet feeling. Format sets a reflowable clothbound EPUB without AI;
                Story Map mirrors your cast as shared truth for Blurb and Promote.
              </p>
            </div>

            <div className="pt-10 flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={() => onSelectService('format')}
                className="inline-flex items-center gap-2.5 px-6 py-3 text-xs font-medium tracking-wider uppercase text-[#181614] bg-[#F4F1EA] hover:bg-[#E5D5B5] rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Enter the Pressroom
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={onOpenManuscript}
                className="inline-flex items-center gap-2 px-3 py-3 text-xs font-medium tracking-wide text-[#E5D5B5] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                Load DOCX, RTF, or TXT
              </button>
            </div>
          </div>

          {/* Right Exhibition Photograph */}
          <div className="lg:col-span-6 relative min-h-[280px] lg:min-h-full border-t lg:border-t-0 lg:border-l border-[#342E27]">
            {!heroImgError ? (
              <>
                <img
                  src={STUDIO_ASSETS.heroShelf}
                  alt="Independent fine-press oak bookshelf filled with linen-bound cloth editions in warm window light"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgError(true)}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-[#191613]/65 via-transparent to-transparent lg:w-24 pointer-events-none" />
              </>
            ) : (
              <div className="w-full h-full flex items-end p-10 bg-[#231F1B]">
                <p className="font-serif-display italic text-2xl text-[#E5D5B5]">The Quiet Shelf Collection</p>
              </div>
            )}
          </div>
        </div>

        {/* Bottom Exhibition Utility Ribbon */}
        <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#322C25] border-t border-[#322C25] bg-[#141210] text-xs">
          <button
            type="button"
            onClick={onOpenManuscript}
            className="px-6 py-4 text-left hover:bg-[#1E1A16] transition-colors flex items-center justify-between gap-4 cursor-pointer"
          >
            <div className="min-w-0">
              <span className="block text-[10px] font-mono-tabular uppercase tracking-[0.18em] text-[#9E9587]">
                On the Desk
              </span>
              <span className="block mt-1 font-serif-display text-lg text-[#FAF8F3] truncate">
                {manuscript.title}
              </span>
            </div>
            <span className="font-mono-tabular text-[11px] text-[#C5BCB0] whitespace-nowrap shrink-0">
              {manuscript.wordCount.toLocaleString()} words
            </span>
          </button>

          <button
            type="button"
            onClick={() => onSelectService('storymap')}
            className="px-6 py-4 text-left hover:bg-[#1E1A16] transition-colors flex items-center justify-between gap-4 cursor-pointer"
          >
            <div className="min-w-0">
              <span className="block text-[10px] font-mono-tabular uppercase tracking-[0.18em] text-[#9E9587]">
                Pipeline Story Map
              </span>
              <span className="block mt-1 font-serif-display text-lg text-[#FAF8F3] truncate">
                {savedMap ? savedMap.title : 'Not yet reflected'}
              </span>
            </div>
            <span
              className={`font-mono-tabular text-[11px] whitespace-nowrap shrink-0 ${
                savedMap?.provenance === 'imagined' ? 'text-[#F09A95]' : 'text-[#C5BCB0]'
              }`}
            >
              {savedMap
                ? `${savedMap.provenance.toUpperCase()} · ${savedMap.characters.length} cast`
                : 'Mirror page'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onSelectService('scout')}
            className="px-6 py-4 text-left hover:bg-[#1E1A16] transition-colors flex items-center justify-between gap-4 cursor-pointer"
          >
            <div>
              <span className="block text-[10px] font-mono-tabular uppercase tracking-[0.18em] text-[#9E9587]">
                Scout Revision Ledger
              </span>
              <span className="block mt-1 font-serif-display text-lg text-[#FAF8F3]">
                {scoutVersionCount === 0 ? 'Ready for a feeling' : `${scoutVersionCount} saved drafts`}
              </span>
            </div>
            <span className="font-mono-tabular text-[11px] text-[#C5BCB0] whitespace-nowrap shrink-0">
              {scoutVersionCount} / 200
            </span>
          </button>
        </div>
      </section>

      {/* Signature Centerpiece: The Interactive Five-Volume Bookshelf */}
      <section className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-[#D8D1C3]">
          <div>
            <p className="text-[11px] font-mono-tabular uppercase tracking-[0.2em] text-[#7D7468]">
              Pull a Volume from the Shelf
            </p>
            <h2 className="font-serif-display text-3xl sm:text-4xl font-semibold text-[#181614] mt-1">
              Five independent studios, bound as one atelier
            </h2>
          </div>
          <p className="text-xs text-[#5E584F] max-w-sm leading-relaxed">
            Each studio works completely on its own. Select any clothbound volume below to open its workbench.
          </p>
        </div>

        {/* Five Clothbound Monograph Volumes resting on an Oak Shelf Ledge */}
        <div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5 px-2 sm:px-4">
            {SHELF_VOLUMES.map((vol) => (
              <button
                key={vol.id}
                type="button"
                onClick={() => onSelectService(vol.id)}
                className="cloth-book group relative text-left min-h-[310px] p-6 rounded-r-[4px] rounded-l-[2px] flex flex-col justify-between transition-transform duration-200 ease-out hover:-translate-y-2 cursor-pointer"
                style={{ backgroundColor: vol.clothBg, color: vol.inkText }}
              >
                {/* Debossed Inner Cover Frame */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-3 border"
                  style={{ borderColor: vol.ruleColor }}
                />

                {/* Top Roman Numeral & Spine Accent */}
                <div className="relative z-10 flex items-center justify-between pt-1">
                  <span className="font-serif-display italic text-lg" style={{ color: vol.mutedText }}>
                    Vol. {vol.roman}
                  </span>
                  <span className="font-mono-tabular text-[10px] tracking-[0.14em] uppercase" style={{ color: vol.mutedText }}>
                    {vol.editionNote}
                  </span>
                </div>

                {/* Centered Book Title */}
                <div className="relative z-10 my-6 space-y-2.5">
                  <h3 className="font-serif-display text-3xl font-semibold tracking-tight leading-none">
                    {vol.title}
                  </h3>
                  <p className="text-xs leading-relaxed" style={{ color: vol.mutedText }}>
                    {vol.subtitle}
                  </p>
                </div>

                {/* Bottom Colophon Action */}
                <div
                  className="relative z-10 pt-3 border-t flex items-center justify-between text-[11px] font-medium tracking-wide"
                  style={{ borderColor: vol.ruleColor }}
                >
                  <span>Open Studio</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                </div>
              </button>
            ))}
          </div>

          {/* Physical Oiled Oak Shelf Plank */}
          <div className="shelf-ledge h-4 w-full rounded-[2px] mt-1" aria-hidden="true" />
        </div>
      </section>

      {/* Editorial Monograph Diptych: Craft & Honesty Rule */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 pt-4 items-start">
        <div className="lg:col-span-5 space-y-6">
          <p className="text-[11px] font-mono-tabular uppercase tracking-[0.2em] text-[#7D7468]">
            Editorial Doctrine · The Map Is the Pipeline
          </p>
          <h2
            className="font-serif-display text-3xl sm:text-4xl font-semibold text-[#181614] leading-[1.12]"
            style={{ textWrap: 'balance' }}
          >
            A mirror never invents. An imagined cast never hides its stamp.
          </h2>
          <p className="text-sm text-[#4A453D] leading-[1.8]">
            Save a Story Map once and your confirmed cast becomes shared truth across Blurb and Promote—keeping every
            character name, relationship, and stock-footage visual search descriptor consistent across every segment.
          </p>

          <dl className="divide-y divide-[#D8D1C3] border-y border-[#D8D1C3] text-sm">
            <div className="py-4 flex justify-between gap-4">
              <dt className="font-medium text-[#181614]">Found Map</dt>
              <dd className="text-[#5E584F] text-right">Reflected strictly from the page · grounds by default</dd>
            </div>
            <div className="py-4 flex justify-between gap-4">
              <dt className="font-medium text-[#8C1D18]">Imagined Map</dt>
              <dd className="text-[#5E584F] text-right">Opt-in only · vermilion stamp travels everywhere</dd>
            </div>
            <div className="py-4 flex justify-between gap-4">
              <dt className="font-medium text-[#181614]">Format Engine</dt>
              <dd className="text-[#5E584F] text-right">100% deterministic EPUB 3 · never touches AI</dd>
            </div>
          </dl>

          <button
            type="button"
            onClick={() => onSelectService('storymap')}
            className="inline-flex items-center gap-2 text-sm font-medium text-[#1B4332] hover:text-[#181614] transition-colors cursor-pointer"
          >
            Inspect Story Map &amp; Imagine Door
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
          <figure className="space-y-2.5">
            <div className="overflow-hidden border border-[#D8D1C3] bg-[#E9E4D8] aspect-[4/3]">
              <img
                src={STUDIO_ASSETS.letterpressPlate}
                alt="Letterpress movable type blocks, composing stick, and linen bookbinding thread on walnut wood"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <figcaption className="font-serif-display italic text-sm text-[#5E584F]">
              Fig. 1 — Deterministic typesetting: five book themes with drop caps, small-caps lead-ins, and custom ornaments.
            </figcaption>
          </figure>

          <figure className="space-y-2.5">
            <div className="overflow-hidden border border-[#D8D1C3] bg-[#E9E4D8] aspect-[4/3]">
              <img
                src={STUDIO_ASSETS.cinemaPlate}
                alt="Writer notebook with ink lines, 35mm monochrome film strip, and brass loupe on dark wood"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <figcaption className="font-serif-display italic text-sm text-[#5E584F]">
              Fig. 2 — Promote darkroom: consistent stock-footage casting, 1280×720 Thumbnail Studio, and paced voice-over cues.
            </figcaption>
          </figure>
        </div>
      </section>
    </div>
  );
};
