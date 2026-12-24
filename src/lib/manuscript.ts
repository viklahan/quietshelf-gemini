import JSZip from 'jszip';
import type { ManuscriptDocument, ParsedChapter } from '../types';

export function countWords(text: string): number {
  return text.trim() ? text.trim().split(/\s+/).length : 0;
}

/**
 * Strip basic RTF control sequences into clean prose paragraphs.
 */
export function parseRtfToText(rtf: string): string {
  let out = rtf
    .replace(/\\par[d]?/g, '\n\n')
    .replace(/\\line/g, '\n')
    .replace(/\\tab/g, '  ')
    .replace(/\\'([0-9a-fA-F]{2})/g, (_m, hex) => String.fromCharCode(parseInt(hex, 16)))
    .replace(/\\u(-?\d+)\??/g, (_m, num) => String.fromCharCode(Number(num) < 0 ? Number(num) + 65536 : Number(num)))
    .replace(/\{\\\*[^{}]*\}/g, '')
    .replace(/\{\\fonttbl[\s\S]*?\}/g, '')
    .replace(/\{\\colortbl[\s\S]*?\}/g, '')
    .replace(/\{\\stylesheet[\s\S]*?\}/g, '')
    .replace(/\\[a-z]+-?\d* ?/gi, '')
    .replace(/[{}]/g, '');

  out = out
    .replace(/\r\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
  return out;
}

/**
 * Extract readable text paragraphs from a .docx archive using JSZip.
 */
export async function parseDocxToText(arrayBuffer: ArrayBuffer): Promise<string> {
  const zip = await JSZip.loadAsync(arrayBuffer);
  const docFile = zip.file('word/document.xml');
  if (!docFile) {
    throw new Error('This DOCX file is missing word/document.xml.');
  }
  const xml = await docFile.async('string');
  const parser = new DOMParser();
  const doc = parser.parseFromString(xml, 'application/xml');
  const paragraphNodes = Array.from(doc.getElementsByTagNameNS('*', 'p'));

  const paragraphs: string[] = [];
  for (const p of paragraphNodes) {
    const textNodes = Array.from(p.getElementsByTagNameNS('*', 't'));
    const line = textNodes.map((t) => t.textContent || '').join('');
    if (line.trim()) {
      paragraphs.push(line.trim());
    }
  }
  return paragraphs.join('\n\n');
}

export async function ingestManuscriptFile(file: File): Promise<ManuscriptDocument> {
  const name = file.name;
  const ext = name.split('.').pop()?.toLowerCase() || 'txt';
  let content = '';
  let format: ManuscriptDocument['format'] = 'txt';

  if (ext === 'docx') {
    const buffer = await file.arrayBuffer();
    content = await parseDocxToText(buffer);
    format = 'docx';
  } else if (ext === 'rtf') {
    const raw = await file.text();
    content = parseRtfToText(raw);
    format = 'rtf';
  } else {
    content = (await file.text()).replace(/\r\n/g, '\n').trim();
    format = ext === 'md' ? 'md' : 'txt';
  }

  const baseTitle = name
    .replace(/\.[^.]+$/, '')
    .replace(/[-_]+/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());

  return {
    title: baseTitle || 'Untitled Manuscript',
    author: 'Author Name',
    subtitle: '',
    fileName: name,
    format,
    content,
    wordCount: countWords(content),
    updatedAt: new Date().toISOString(),
  };
}

/**
 * Split raw manuscript prose into clean chapters for Format preview and EPUB export.
 */
export function splitIntoChapters(text: string): ParsedChapter[] {
  const normalized = text.replace(/\r\n/g, '\n').trim();
  if (!normalized) return [];

  const blocks = normalized
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter(Boolean);

  const chapterHeadingRegex =
    /^(?:#{1,2}\s+|chapter\s+(?:\d+|[ivxlcdm]+|one|two|three|four|five|six|seven|eight|nine|ten)\b|part\s+(?:\d+|[ivxlcdm]+)\b|prologue\b|epilogue\b)/i;

  const chapters: ParsedChapter[] = [];
  let current: ParsedChapter | null = null;

  for (const block of blocks) {
    const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);
    const firstLine = lines[0] || '';
    const isHeading =
      lines.length <= 2 &&
      firstLine.length <= 90 &&
      (chapterHeadingRegex.test(firstLine) || (/^[A-Z0-9\s:—–-]+$/.test(firstLine) && firstLine.length >= 4 && firstLine.length <= 48));

    if (isHeading) {
      if (current && current.paragraphs.length > 0) {
        chapters.push(current);
      }
      const cleanTitle = firstLine.replace(/^#{1,3}\s+/, '').trim();
      const rest = lines.slice(1);
      current = {
        number: chapters.length + 1,
        title: cleanTitle,
        paragraphs: rest.length > 0 ? [rest.join(' ')] : [],
      };
    } else {
      if (!current) {
        current = {
          number: 1,
          title: 'Chapter One',
          paragraphs: [],
        };
      }
      current.paragraphs.push(block.replace(/\n/g, ' '));
    }
  }

  if (current && (current.paragraphs.length > 0 || chapters.length === 0)) {
    chapters.push(current);
  }

  return chapters.length > 0
    ? chapters
    : [{ number: 1, title: 'Chapter One', paragraphs: blocks }];
}
