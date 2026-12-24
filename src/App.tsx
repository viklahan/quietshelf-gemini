import React, { useEffect, useState } from 'react';
import type { ManuscriptDocument, ScoutVersion, ServiceId, StoryMapData } from './types';
import { SAMPLE_MANUSCRIPT } from './lib/sampleManuscript';
import { OverviewStudio } from './components/OverviewStudio';
import { FormatStudio } from './components/FormatStudio';
import { BlurbStudio } from './components/BlurbStudio';
import { ScoutStudio } from './components/ScoutStudio';
import { PromoteStudio } from './components/PromoteStudio';
import { StoryMapStudio } from './components/StoryMapStudio';
import { ManuscriptDrawer } from './components/ManuscriptDrawer';

const STORAGE_KEYS = {
  manuscript: 'quiet_shelf_manuscript_v1',
  storyMap: 'quiet_shelf_storymap_v1',
  scoutVersions: 'quiet_shelf_scout_versions_v1',
};

const NAV_ITEMS: Array<{ id: ServiceId; label: string }> = [
  { id: 'format', label: 'Format' },
  { id: 'blurb', label: 'Blurb' },
  { id: 'scout', label: 'Scout' },
  { id: 'promote', label: 'Promote' },
  { id: 'storymap', label: 'Story Map' },
];

function loadStoredJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function App() {
  const [activeService, setActiveService] = useState<ServiceId>('overview');
  const [manuscript, setManuscript] = useState<ManuscriptDocument>(() =>
    loadStoredJson<ManuscriptDocument>(STORAGE_KEYS.manuscript, SAMPLE_MANUSCRIPT)
  );
  const [savedMap, setSavedMap] = useState<StoryMapData | null>(() =>
    loadStoredJson<StoryMapData | null>(STORAGE_KEYS.storyMap, null)
  );
  const [scoutVersions, setScoutVersions] = useState<ScoutVersion[]>(() =>
    loadStoredJson<ScoutVersion[]>(STORAGE_KEYS.scoutVersions, [])
  );
  const [handedOffScout, setHandedOffScout] = useState<ScoutVersion | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.manuscript, JSON.stringify(manuscript));
    } catch {
      // ignore storage quota errors
    }
  }, [manuscript]);

  useEffect(() => {
    try {
      if (savedMap) {
        localStorage.setItem(STORAGE_KEYS.storyMap, JSON.stringify(savedMap));
      } else {
        localStorage.removeItem(STORAGE_KEYS.storyMap);
      }
    } catch {
      // ignore storage errors
    }
  }, [savedMap]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.scoutVersions, JSON.stringify(scoutVersions.slice(0, 200)));
    } catch {
      // ignore storage errors
    }
  }, [scoutVersions]);

  const handleSaveScoutVersion = (version: ScoutVersion) => {
    setScoutVersions((prev) => [version, ...prev].slice(0, 200));
  };

  const handleFinalizeToPromote = (version: ScoutVersion) => {
    setHandedOffScout(version);
    setActiveService('promote');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectService = (id: ServiceId) => {
    setActiveService(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F1EA] text-[#181614]">
      {/* Strict 3-Zone Editorial Top Bar */}
      <header className="sticky top-0 z-30 bg-[#F4F1EA]/95 backdrop-blur-sm border-b border-[#D8D1C3]">
        <div className="max-w-[1320px] mx-auto px-6 lg:px-10 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-element wordmark */}
          <button
            type="button"
            onClick={() => handleSelectService('overview')}
            className="font-serif-display text-2xl font-semibold tracking-tight text-[#181614] hover:text-[#1B4332] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Quiet Shelf
          </button>

          {/* Zone 2: 5 crisp single-line editorial nav links */}
          <nav
            className="hidden md:flex items-center gap-8 text-[13px] font-medium tracking-wide text-[#5E584F]"
            aria-label="Primary services"
          >
            {NAV_ITEMS.map((item) => {
              const active = activeService === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectService(item.id)}
                  className={`py-1 transition-colors border-b whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'text-[#181614] border-[#1B4332] font-semibold'
                      : 'border-transparent hover:text-[#181614] hover:border-[#B8AF9F]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="px-4 py-2 text-xs font-medium tracking-wide text-[#FAF8F3] bg-[#181614] hover:bg-[#1B4332] rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Load Manuscript
            </button>
          </div>
        </div>

        {/* Mobile compact nav row */}
        <nav
          className="md:hidden flex items-center gap-5 px-6 py-2.5 overflow-x-auto border-t border-[#E4DEC9] text-xs font-medium text-[#5E584F]"
          aria-label="Mobile services"
        >
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelectService(item.id)}
              className={`whitespace-nowrap shrink-0 ${
                activeService === item.id ? 'text-[#1B4332] font-semibold' : 'hover:text-[#181614]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>
      </header>

      {/* Active Studio Surface */}
      <main className="flex-1">
        {activeService === 'overview' && (
          <OverviewStudio
            manuscript={manuscript}
            savedMap={savedMap}
            scoutVersionCount={scoutVersions.length}
            onSelectService={handleSelectService}
            onOpenManuscript={() => setDrawerOpen(true)}
          />
        )}
        {activeService === 'format' && (
          <FormatStudio
            manuscript={manuscript}
            onUpdateManuscript={setManuscript}
            onOpenManuscript={() => setDrawerOpen(true)}
          />
        )}
        {activeService === 'blurb' && (
          <BlurbStudio
            manuscript={manuscript}
            savedMap={savedMap}
            onOpenStoryMap={() => handleSelectService('storymap')}
          />
        )}
        {activeService === 'scout' && (
          <ScoutStudio
            versions={scoutVersions}
            onSaveVersion={handleSaveScoutVersion}
            onFinalizeToPromote={handleFinalizeToPromote}
          />
        )}
        {activeService === 'promote' && (
          <PromoteStudio
            manuscript={manuscript}
            savedMap={savedMap}
            handedOffScout={handedOffScout}
          />
        )}
        {activeService === 'storymap' && (
          <StoryMapStudio
            manuscript={manuscript}
            savedMap={savedMap}
            onSaveMap={setSavedMap}
            onClearSavedMap={() => setSavedMap(null)}
          />
        )}
      </main>

      {/* Archival Colophon Footer */}
      <footer className="border-t border-[#D8D1C3] mt-20">
        <div className="max-w-[1320px] mx-auto px-6 lg:px-10 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#6B6459]">
          <p className="font-serif-display italic text-sm text-[#4A453D]">
            Quiet Shelf — An open-source publishing atelier for independent writers. MIT License.
          </p>
          <div className="flex items-center gap-6">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectService(item.id)}
                className="hover:text-[#181614] transition-colors cursor-pointer"
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </footer>

      <ManuscriptDrawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        manuscript={manuscript}
        onUpdate={setManuscript}
      />
    </div>
  );
}

export default App;
