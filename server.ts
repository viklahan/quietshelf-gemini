import 'dotenv/config';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const MODEL = 'gemini-helium';

function getAiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey.trim() === '') {
    throw new Error(
      'No Gemini API key is configured yet. Add GEMINI_API_KEY in Settings > Secrets to use AI services (Format works completely offline without a key).'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function getErrorMessage(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('GEMINI_API_KEY is not configured') || raw.includes('No Gemini API key')) {
    return { status: 400, message: raw };
  }
  if (raw.includes('API_KEY_INVALID') || raw.includes('PERMISSION_DENIED') || raw.includes('403')) {
    return {
      status: 403,
      message: 'Your Gemini API key was rejected. Please verify it in Settings > Secrets.',
    };
  }
  if (raw.includes('RESOURCE_EXHAUSTED') || raw.includes('429')) {
    return {
      status: 429,
      message: 'Rate limit reached on the Gemini API. Wait a moment or check your key quota in Settings > Secrets.',
    };
  }
  return { status: 500, message: raw || 'An unexpected server error occurred.' };
}

function formatGroundingBlock(storyMap: {
  provenance?: 'found' | 'imagined';
  title?: string;
  characters?: Array<{
    name: string;
    role: string;
    traits?: string[];
    visualDescriptor?: string;
  }>;
  relationships?: Array<{
    from: string;
    to: string;
    label: string;
  }>;
} | null | undefined): string {
  if (!storyMap || !Array.isArray(storyMap.characters) || storyMap.characters.length === 0) {
    return '';
  }
  const provenanceLabel =
    storyMap.provenance === 'imagined'
      ? 'IMAGINED CAST (explicitly opted-in by writer; treat as draft/invented truth)'
      : 'CONFIRMED FOUND CAST (extracted directly from the manuscript)';

  const chars = storyMap.characters
    .map(
      (c) =>
        `- ${c.name} (${c.role})${c.traits?.length ? ` — Traits: ${c.traits.join(', ')}` : ''}${
          c.visualDescriptor ? ` — Visual stock cue: ${c.visualDescriptor}` : ''
        }`
    )
    .join('\n');

  const rels = (storyMap.relationships || [])
    .map((r) => `- ${r.from} -> ${r.to}: ${r.label}`)
    .join('\n');

  return `\n\n--- GROUNDING STORY MAP (${provenanceLabel}) ---\nUse these exact character names, roles, and relationships consistently. Do not rename or invent contradictory roles.\nCharacters:\n${chars}\n${rels ? `Relationships:\n${rels}` : ''}\n--- END GROUNDING STORY MAP ---\n`;
}

function parseJsonSafe<T>(text: string | undefined, fallbackError: string): T {
  const cleaned = (text || '')
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  if (!cleaned) {
    throw new Error(fallbackError);
  }
  return JSON.parse(cleaned) as T;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '10mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      service: 'quiet-shelf',
      model: MODEL,
      hasApiKey: Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim()),
    });
  });

  // 1. BLURB — Back-cover copy, taglines, store categories & keywords
  app.post('/api/blurb', async (req, res) => {
    try {
      const { text, title, author, tone = 'warm', storyMap } = req.body ?? {};
      if (!text || typeof text !== 'string' || text.trim().length < 40) {
        res.status(400).json({ error: 'Please provide at least a short manuscript excerpt (40+ characters).' });
        return;
      }

      const ai = getAiClient();
      const grounding = formatGroundingBlock(storyMap);
      const excerpt = text.slice(0, 24000);

      const interaction = await ai.interactions.create({
        model: MODEL,
        store: false,
        system_instruction:
          'You are a senior literary publishing copywriter. Write restrained, compelling, bookstore-ready back-cover copy with zero clichés, zero exclamation-mark hype, and complete faithfulness to the manuscript and any provided Story Map.',
        input: `Book Title: ${title || 'Untitled Manuscript'}\nAuthor: ${author || 'Unknown Author'}\nRequested Tone: ${tone}${grounding}\n\nManuscript Excerpt:\n${excerpt}\n\nGenerate bookstore-ready marketing metadata in JSON.`,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              hookLine: { type: 'string', description: 'One evocative opening line for the top of the back cover.' },
              backCoverCopy: {
                type: 'string',
                description: 'Full back-cover blurb (2-3 crisp paragraphs, 130-190 words) separated by double newlines.',
              },
              shortPitch: {
                type: 'string',
                description: 'A tight 45-65 word catalog / retailer summary.',
              },
              taglines: {
                type: 'array',
                items: { type: 'string' },
                description: '3 distinct, restrained taglines suitable for cover bands or ads.',
              },
              categories: {
                type: 'array',
                items: { type: 'string' },
                description: '3 bookstore shelf categories (e.g. Literary Fiction / Historical Suspense).',
              },
              keywords: {
                type: 'array',
                items: { type: 'string' },
                description: '7 specific storefront search keywords/phrases (no single generic words).',
              },
              compNote: {
                type: 'string',
                description: 'One quiet sentence describing the ideal reader and reading atmosphere.',
              },
            },
            required: ['hookLine', 'backCoverCopy', 'shortPitch', 'taglines', 'categories', 'keywords', 'compNote'],
          },
        },
      });

      const data = parseJsonSafe<Record<string, unknown>>(
        interaction.output_text,
        'Blurb generation returned an empty response.'
      );
      res.json({
        ...data,
        groundedWith: storyMap
          ? {
              title: storyMap.title || 'Saved Story Map',
              provenance: storyMap.provenance === 'imagined' ? 'imagined' : 'found',
              characterCount: storyMap.characters?.length || 0,
            }
          : null,
      });
    } catch (err) {
      const { status, message } = getErrorMessage(err);
      res.status(status).json({ error: message });
    }
  });

  // 2. STORY MAP (THE MIRROR) — Reflects ONLY what is on the page, never invents
  app.post('/api/storymap', async (req, res) => {
    try {
      const { text, title } = req.body ?? {};
      if (!text || typeof text !== 'string' || text.trim().length < 40) {
        res.status(400).json({ error: 'Provide manuscript text so Story Map can reflect what is on the page.' });
        return;
      }

      const ai = getAiClient();
      const excerpt = text.slice(0, 28000);

      const interaction = await ai.interactions.create({
        model: MODEL,
        store: false,
        system_instruction:
          'You are Story Map, an editorial mirror. STRICT HONESTY RULE: Reflect ONLY characters, roles, traits, and relationships explicitly supported by the text. NEVER invent characters, backstories, names, or relationships not present in the manuscript. If the text has no named characters or relationships, return empty arrays and state clearly in summary that nothing was found on the page. Provide a short verbatim quote or exact textual anchor in evidence for every character and relationship.',
        input: `Manuscript Title: ${title || 'Untitled Manuscript'}\n\nManuscript Text:\n${excerpt}\n\nExtract only explicitly evidenced characters and relationships.`,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              summary: {
                type: 'string',
                description: 'Concise factual note describing what was found on the page (never speculating).',
              },
              characters: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    id: { type: 'string' },
                    name: { type: 'string' },
                    role: { type: 'string', description: 'Role strictly evidenced on the page (e.g. Protagonist, Harbor Master, Sister).' },
                    traits: { type: 'array', items: { type: 'string' } },
                    evidence: { type: 'string', description: 'Short verbatim quote or direct textual reference from the manuscript.' },
                    visualDescriptor: {
                      type: 'string',
                      description: 'Neutral stock-footage search descriptor grounded strictly in stated age/appearance/setting (or setting-only if appearance is unstated).',
                    },
                  },
                  required: ['id', 'name', 'role', 'traits', 'evidence', 'visualDescriptor'],
                },
              },
              relationships: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    from: { type: 'string', description: 'Character name' },
                    to: { type: 'string', description: 'Character name' },
                    label: { type: 'string', description: 'Short relationship label (2-4 words)' },
                    evidence: { type: 'string', description: 'Short textual anchor supporting this relationship.' },
                  },
                  required: ['from', 'to', 'label', 'evidence'],
                },
              },
            },
            required: ['summary', 'characters', 'relationships'],
          },
        },
      });

      const parsed = parseJsonSafe<{
        summary: string;
        characters: Array<Record<string, unknown>>;
        relationships: Array<Record<string, unknown>>;
      }>(interaction.output_text, 'Story Map returned an empty response.');

      res.json({
        id: `map_${Date.now()}`,
        title: title || 'Untitled Manuscript',
        provenance: 'found',
        createdAt: new Date().toISOString(),
        summary: parsed.summary,
        characters: parsed.characters || [],
        relationships: parsed.relationships || [],
      });
    } catch (err) {
      const { status, message } = getErrorMessage(err);
      res.status(status).json({ error: message });
    }
  });

  // 3. IMAGINE (THE OPT-IN DOOR) — Explicitly invents cast or prompts, permanently stamped IMAGINED
  app.post('/api/imagine', async (req, res) => {
    try {
      const { notes = '', mode = 'seed', nudge = '', title = '', rerollNonce = 1 } = req.body ?? {};
      const ai = getAiClient();

      const modeInstructions: Record<string, string> = {
        seed: 'Expand the writer’s sparse notes into a cohesive, grounded cast of 4-6 invented characters and their tensions. Keep every character distinct with a concrete habit or contradiction.',
        full: 'Dream up a complete, original 5-7 character ensemble with layered alliances, secrets, and narrative friction inspired by the genre nudge and notes.',
        prompts: 'Create a tight 3-4 character starter cast PLUS 5 sharp "what if" story prompts designed to unlock scenes for the writer.',
      };

      const interaction = await ai.interactions.create({
        model: MODEL,
        store: false,
        system_instruction:
          'You are the opt-in Imagine studio inside Quiet Shelf. You are explicitly invited by the writer to invent fresh character casts and relationship webs. Everything you create will be visibly stamped IMAGINED so it is never confused with manuscript fact. Avoid clichés and generic fantasy/thriller names.',
        input: `Mode: ${mode}\nGuidance: ${modeInstructions[String(mode)] || modeInstructions.seed}\nGenre / Mood Nudge: ${
          nudge || 'Quiet literary drama'
        }\nVariation Seed: ${rerollNonce}\nWriter Notes:\n${String(notes).slice(0, 12000) || '(Blank page — invent from the nudge alone)'}`,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              suggestedTitle: { type: 'string' },
              summary: { type: 'string', description: 'Premise overview of the imagined cast.' },
              characters: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    id: { type: 'string' },
                    name: { type: 'string' },
                    role: { type: 'string' },
                    traits: { type: 'array', items: { type: 'string' } },
                    evidence: { type: 'string', description: 'Short note explaining why this character was imagined to serve the premise.' },
                    visualDescriptor: { type: 'string', description: 'Stock-footage visual search descriptor for consistent promo casting.' },
                  },
                  required: ['id', 'name', 'role', 'traits', 'evidence', 'visualDescriptor'],
                },
              },
              relationships: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    from: { type: 'string' },
                    to: { type: 'string' },
                    label: { type: 'string' },
                    evidence: { type: 'string' },
                  },
                  required: ['from', 'to', 'label', 'evidence'],
                },
              },
              prompts: {
                type: 'array',
                items: { type: 'string' },
                description: '3-5 concrete scene/story prompts (especially rich in prompts mode).',
              },
            },
            required: ['suggestedTitle', 'summary', 'characters', 'relationships', 'prompts'],
          },
        },
      });

      const parsed = parseJsonSafe<{
        suggestedTitle: string;
        summary: string;
        characters: Array<Record<string, unknown>>;
        relationships: Array<Record<string, unknown>>;
        prompts: string[];
      }>(interaction.output_text, 'Imagine returned an empty response.');

      res.json({
        id: `imagined_${Date.now()}`,
        title: title?.trim() || parsed.suggestedTitle || 'Imagined Cast',
        provenance: 'imagined',
        imaginedMode: mode,
        imaginedNudge: nudge || '',
        createdAt: new Date().toISOString(),
        summary: parsed.summary,
        characters: parsed.characters || [],
        relationships: parsed.relationships || [],
        prompts: parsed.prompts || [],
      });
    } catch (err) {
      const { status, message } = getErrorMessage(err);
      res.status(status).json({ error: message });
    }
  });

  // 4. SCOUT — Start from a feeling, read live public discussions/search signals via Google Search, draft 800-1000 word script
  app.post('/api/scout', async (req, res) => {
    try {
      const { feeling, context = '' } = req.body ?? {};
      if (!feeling || typeof feeling !== 'string' || !feeling.trim()) {
        res.status(400).json({ error: 'Choose or enter a feeling to scout.' });
        return;
      }

      const ai = getAiClient();
      const interaction = await ai.interactions.create({
        model: MODEL,
        store: false,
        tools: [{ type: 'google_search' }],
        system_instruction:
          'You are Scout, an editorial story researcher and essayist for Quiet Shelf. You survey recent public discussions, essays, forums, and search curiosity around a human feeling, distill a fresh non-cliché angle, and write an evocative, spoken-ready 800 to 1,000 word narrative script with quiet literary authority. Follow the exact output section markers requested.',
        input: `Core feeling: "${feeling.trim()}"\nOptional writer direction: "${String(context).trim() || 'Open literary & human-interest lens'}"\n\nStep 1: Search recent public conversations, articles, and what people have been asking or sharing online lately about "${feeling.trim()}".\nStep 2: Output using EXACTLY these five markers (no markdown code fences around the whole output):\n\n===TITLE===\n(A sharp, understated 4-9 word title)\n\n===ANGLE===\n(2-3 sentences stating the specific tension or unexpected angle you found in recent public discourse)\n\n===SIGNALS===\n- (Signal 1: what people are searching or debating right now)\n- (Signal 2: a recurring emotional friction or question)\n- (Signal 3: a quiet detail or counter-intuitive observation)\n- (Signal 4: a timely cultural anchor)\n\n===SCRIPT===\n(Write a complete, publishable, spoken-ready narrative script between 800 and 1,000 words. Use short rhythmic paragraphs, concrete imagery, zero clickbait clichés like "In today's fast-paced world", and end on a resonant closing image.)`,
      });

      const raw = interaction.output_text || '';
      const extractSection = (label: string, nextLabels: string[]) => {
        const startMarker = `===${label}===`;
        const idx = raw.indexOf(startMarker);
        if (idx === -1) return '';
        const after = raw.slice(idx + startMarker.length);
        let endIdx = after.length;
        for (const next of nextLabels) {
          const nIdx = after.indexOf(`===${next}===`);
          if (nIdx !== -1 && nIdx < endIdx) endIdx = nIdx;
        }
        return after.slice(0, endIdx).trim();
      };

      const title = extractSection('TITLE', ['ANGLE', 'SIGNALS', 'SCRIPT']) || `On ${feeling.trim()}`;
      const angle = extractSection('ANGLE', ['SIGNALS', 'SCRIPT']) || 'An understated narrative exploration grounded in recent public conversation.';
      const signalsRaw = extractSection('SIGNALS', ['SCRIPT']);
      const signals = signalsRaw
        .split('\n')
        .map((line) => line.replace(/^[-*•\d.]+\s*/, '').trim())
        .filter(Boolean);
      const script = extractSection('SCRIPT', []) || raw.trim();

      // Extract grounded web citations from Gemini Search grounding
      const seenUrls = new Set<string>();
      const sources: Array<{ url: string; title: string }> = [];
      for (const step of interaction.steps ?? []) {
        if (step.type === 'model_output') {
          for (const block of step.content ?? []) {
            if (block.type === 'text') {
              for (const ann of block.annotations ?? []) {
                if (ann.type === 'url_citation' && ann.url && !seenUrls.has(ann.url)) {
                  seenUrls.add(ann.url);
                  sources.push({
                    url: ann.url,
                    title: ann.title || new URL(ann.url).hostname,
                  });
                }
              }
            }
          }
        }
      }

      res.json({
        title,
        feeling: feeling.trim(),
        angle,
        signals,
        script,
        sources: sources.slice(0, 8),
        wordCount: script.split(/\s+/).filter(Boolean).length,
      });
    } catch (err) {
      const { status, message } = getErrorMessage(err);
      res.status(status).json({ error: message });
    }
  });

  // 4b. SCOUT REVISE — Iterative draft revision
  app.post('/api/scout/revise', async (req, res) => {
    try {
      const { title, feeling, angle, script, instruction } = req.body ?? {};
      if (!script || !instruction) {
        res.status(400).json({ error: 'Both a current draft and a revision note are required.' });
        return;
      }

      const ai = getAiClient();
      const interaction = await ai.interactions.create({
        model: MODEL,
        store: false,
        system_instruction:
          'You are a careful developmental editor revising a spoken-ready 800-1000 word narrative script for a writer. Honor the writer’s revision note precisely while preserving the strongest imagery and keeping the draft around 800-1,000 words unless the writer explicitly asks to shorten or lengthen it.',
        input: `Title: ${title || 'Untitled'}\nFeeling: ${feeling || ''}\nAngle: ${angle || ''}\n\nWriter's Revision Note: ${instruction}\n\nCurrent Draft:\n${script}\n\nReturn JSON with the revised script, optional updated title, and a concise 1-sentence editorial summary of changes.`,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              title: { type: 'string' },
              script: { type: 'string' },
              changeNote: { type: 'string', description: 'One concise sentence summarizing the editorial revision made.' },
            },
            required: ['title', 'script', 'changeNote'],
          },
        },
      });

      const parsed = parseJsonSafe<{ title: string; script: string; changeNote: string }>(
        interaction.output_text,
        'Revision returned an empty response.'
      );

      res.json({
        title: parsed.title || title,
        script: parsed.script,
        changeNote: parsed.changeNote,
        wordCount: parsed.script.split(/\s+/).filter(Boolean).length,
      });
    } catch (err) {
      const { status, message } = getErrorMessage(err);
      res.status(status).json({ error: message });
    }
  });

  // 5. PROMOTE — Turn a manuscript/script into a stock-footage shot list + thumbnail hooks
  app.post('/api/promote', async (req, res) => {
    try {
      const { text, title = 'Untitled Piece', pacing = 'cinematic', storyMap } = req.body ?? {};
      if (!text || typeof text !== 'string' || text.trim().length < 40) {
        res.status(400).json({ error: 'Please provide a manuscript excerpt or finalized Scout script (40+ characters).' });
        return;
      }

      const ai = getAiClient();
      const grounding = formatGroundingBlock(storyMap);
      const excerpt = text.slice(0, 22000);

      const interaction = await ai.interactions.create({
        model: MODEL,
        store: false,
        system_instruction:
          'You are a promo video director and stock-footage producer for Quiet Shelf. Build a cohesive 7-10 shot stock-footage shot list for a 45-75 second book/essay promo video. CRITICAL GROUNDING RULE: When a Story Map is provided, define one canonical stock-footage search phrase per recurring character and REUSE that exact phrase verbatim across every segment where that character appears so the same person keeps a consistent visual look across the entire video. Also extract 4 crisp YouTube thumbnail hooks.',
        input: `Piece Title: ${title}\nPacing Style: ${pacing}${grounding}\n\nSource Text:\n${excerpt}\n\nReturn structured JSON for the shot list, character look guide, and thumbnail hooks.`,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              videoTitle: { type: 'string' },
              totalDurationSeconds: { type: 'integer' },
              musicMood: { type: 'string', description: 'Brief score/soundscape direction.' },
              characterVisualKeys: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    characterName: { type: 'string' },
                    stockSearchQuery: { type: 'string', description: 'Consistent stock-footage search query reused across shots.' },
                  },
                  required: ['characterName', 'stockSearchQuery'],
                },
              },
              shots: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    shotNumber: { type: 'integer' },
                    durationSeconds: { type: 'integer' },
                    beat: { type: 'string', description: 'Short narrative beat label (e.g. Opening Hook, Turning Point).' },
                    narrationLine: { type: 'string', description: 'Spoken line or on-screen text caption for this shot.' },
                    visualDirection: { type: 'string', description: 'Specific camera framing, movement, and lighting direction.' },
                    stockQuery: {
                      type: 'string',
                      description: 'Exact stock-footage search query (reusing characterVisualKeys verbatim when a character appears).',
                    },
                    characterFeatured: { type: 'string', description: 'Name of featured character, or "Environment" if none.' },
                    mood: { type: 'string' },
                  },
                  required: [
                    'shotNumber',
                    'durationSeconds',
                    'beat',
                    'narrationLine',
                    'visualDirection',
                    'stockQuery',
                    'characterFeatured',
                    'mood',
                  ],
                },
              },
              thumbnailHooks: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    headline: { type: 'string', description: '2-5 high-impact words for a 1280x720 YouTube thumbnail.' },
                    subline: { type: 'string', description: 'Short 3-6 word secondary eyebrow or subtitle.' },
                    angle: { type: 'string', description: 'Why this hook pulls viewers in.' },
                  },
                  required: ['headline', 'subline', 'angle'],
                },
              },
            },
            required: ['videoTitle', 'totalDurationSeconds', 'musicMood', 'characterVisualKeys', 'shots', 'thumbnailHooks'],
          },
        },
      });

      const parsed = parseJsonSafe<Record<string, unknown>>(
        interaction.output_text,
        'Promote shot list generation returned an empty response.'
      );

      res.json({
        ...parsed,
        groundedWith: storyMap
          ? {
              title: storyMap.title || 'Saved Story Map',
              provenance: storyMap.provenance === 'imagined' ? 'imagined' : 'found',
              characterCount: storyMap.characters?.length || 0,
            }
          : null,
      });
    } catch (err) {
      const { status, message } = getErrorMessage(err);
      res.status(status).json({ error: message });
    }
  });

  // 5b. NARRATE STUDIO — Voice-over drafting on top of a shot list
  app.post('/api/narrate', async (req, res) => {
    try {
      const { videoTitle, shots, voiceTone = 'intimate', wpm = 135, groundedWith } = req.body ?? {};
      if (!Array.isArray(shots) || shots.length === 0) {
        res.status(400).json({ error: 'Generate a shot list in Promote before drafting voice-over narration.' });
        return;
      }

      const ai = getAiClient();
      const shotSummary = shots
        .map(
          (s: { shotNumber: number; durationSeconds: number; beat: string; narrationLine: string; visualDirection: string }) =>
            `Shot ${s.shotNumber} (${s.durationSeconds}s) — ${s.beat}: "${s.narrationLine}" | Visual: ${s.visualDirection}`
        )
        .join('\n');

      const interaction = await ai.interactions.create({
        model: MODEL,
        store: false,
        system_instruction:
          'You are a literary voice-over director. Craft a natural, spoken-word narration script paced to fit each shot’s exact duration at the requested speaking rate (WPM). Include subtle delivery cues (like [soft pause] or [slower]) and crisp phonetic/breathing cadence so a writer or voice actor can record it in one take.',
        input: `Video Title: ${videoTitle || 'Promo Video'}\nVoice Tone: ${voiceTone}\nTarget Speaking Rate: ${wpm} words per minute\n\nShot List:\n${shotSummary}\n\nReturn structured JSON with timed voice-over cues aligned to every shot.`,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              deliveryBrief: { type: 'string', description: '2-sentence voice direction for mic proximity, pacing, and emotional posture.' },
              segments: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    shotNumber: { type: 'integer' },
                    timecodeStart: { type: 'string', description: 'MM:SS start timecode' },
                    timecodeEnd: { type: 'string', description: 'MM:SS end timecode' },
                    spokenText: { type: 'string', description: 'Exact words to speak aloud, with optional subtle cues like [beat].' },
                    deliveryNote: { type: 'string', description: 'Short vocal direction (e.g. unhurried, drop pitch on final word).' },
                  },
                  required: ['shotNumber', 'timecodeStart', 'timecodeEnd', 'spokenText', 'deliveryNote'],
                },
              },
              fullScript: { type: 'string', description: 'Clean continuous narration script ready to read from a teleprompter.' },
            },
            required: ['deliveryBrief', 'segments', 'fullScript'],
          },
        },
      });

      const parsed = parseJsonSafe<Record<string, unknown>>(
        interaction.output_text,
        'Narration drafting returned an empty response.'
      );

      res.json({
        ...parsed,
        voiceTone,
        wpm,
        groundedWith: groundedWith || null,
      });
    } catch (err) {
      const { status, message } = getErrorMessage(err);
      res.status(status).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Quiet Shelf listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Quiet Shelf server:', err);
  process.exit(1);
});
