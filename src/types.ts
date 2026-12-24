export type ServiceId = 'overview' | 'format' | 'blurb' | 'scout' | 'promote' | 'storymap';

export interface ManuscriptDocument {
  title: string;
  author: string;
  subtitle: string;
  fileName: string;
  format: 'txt' | 'md' | 'rtf' | 'docx' | 'pasted';
  content: string;
  wordCount: number;
  updatedAt: string;
}

export type MapProvenance = 'found' | 'imagined';

export interface StoryCharacter {
  id: string;
  name: string;
  role: string;
  traits: string[];
  evidence: string;
  visualDescriptor: string;
}

export interface StoryRelationship {
  from: string;
  to: string;
  label: string;
  evidence: string;
}

export interface StoryMapData {
  id: string;
  title: string;
  provenance: MapProvenance;
  imaginedMode?: 'seed' | 'full' | 'prompts';
  imaginedNudge?: string;
  createdAt: string;
  summary: string;
  characters: StoryCharacter[];
  relationships: StoryRelationship[];
  prompts?: string[];
}

export interface GroundingMetadata {
  title: string;
  provenance: MapProvenance;
  characterCount: number;
}

export interface BlurbResult {
  hookLine: string;
  backCoverCopy: string;
  shortPitch: string;
  taglines: string[];
  categories: string[];
  keywords: string[];
  compNote: string;
  groundedWith: GroundingMetadata | null;
}

export interface ScoutSource {
  url: string;
  title: string;
}

export interface ScoutVersion {
  id: string;
  createdAt: string;
  title: string;
  feeling: string;
  angle: string;
  signals: string[];
  script: string;
  sources: ScoutSource[];
  wordCount: number;
  note: string;
  finalized?: boolean;
}

export interface PromoteShot {
  shotNumber: number;
  durationSeconds: number;
  beat: string;
  narrationLine: string;
  visualDirection: string;
  stockQuery: string;
  characterFeatured: string;
  mood: string;
}

export interface ThumbnailHook {
  headline: string;
  subline: string;
  angle: string;
}

export interface PromoteResult {
  videoTitle: string;
  totalDurationSeconds: number;
  musicMood: string;
  characterVisualKeys: Array<{
    characterName: string;
    stockSearchQuery: string;
  }>;
  shots: PromoteShot[];
  thumbnailHooks: ThumbnailHook[];
  groundedWith: GroundingMetadata | null;
}

export interface NarrateSegment {
  shotNumber: number;
  timecodeStart: string;
  timecodeEnd: string;
  spokenText: string;
  deliveryNote: string;
}

export interface NarrateResult {
  deliveryBrief: string;
  segments: NarrateSegment[];
  fullScript: string;
  voiceTone: string;
  wpm: number;
  groundedWith: GroundingMetadata | null;
}

export interface ParsedChapter {
  number: number;
  title: string;
  paragraphs: string[];
}
