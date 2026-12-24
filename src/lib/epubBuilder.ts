import JSZip from 'jszip';
import type { ParsedChapter } from '../types';

export interface EpubTheme {
  id: 'cozy' | 'literary' | 'noir' | 'folio' | 'minimal';
  name: string;
  tagline: string;
  pageBg: string;
  inkColor: string;
  mutedColor: string;
  accentColor: string;
  ornament: string;
  headingFont: string;
  bodyFont: string;
  epubCss: string;
}

export const EPUB_THEMES: EpubTheme[] = [
  {
    id: 'literary',
    name: 'Literary Folio',
    tagline: 'Classical book serif, generous leading, small-caps lead-ins',
    pageBg: '#FCFBF8',
    inkColor: '#1B1A18',
    mutedColor: '#66635B',
    accentColor: '#1B4332',
    ornament: '❧',
    headingFont: '"Cormorant Garamond", Georgia, serif',
    bodyFont: 'Georgia, "Times New Roman", serif',
    epubCss: `
      body { font-family: Georgia, "EB Garamond", serif; font-size: 1.05em; line-height: 1.48; color: #1b1a18; margin: 1.4em 1.2em; }
      h1.chapter-title { font-family: Georgia, serif; font-size: 1.75em; font-weight: normal; text-align: center; margin: 2.2em 0 1.4em; letter-spacing: 0.03em; }
      p { margin: 0; text-indent: 1.35em; text-align: justify; widows: 2; orphans: 2; }
      p.first-para { text-indent: 0; }
      span.dropcap { float: left; font-size: 3.1em; line-height: 0.85; padding-right: 0.14em; font-weight: bold; }
      span.lead-in { font-variant: small-caps; letter-spacing: 0.06em; }
      .scene-break { text-align: center; margin: 1.6em 0; color: #66635b; letter-spacing: 0.35em; }
      .running-note { font-size: 0.78em; color: #66635b; text-transform: uppercase; letter-spacing: 0.14em; text-align: center; margin-bottom: 0.4em; }
    `,
  },
  {
    id: 'cozy',
    name: 'Cozy Press',
    tagline: 'Warm linen paper, friendly margins, delicate fleuron scene breaks',
    pageBg: '#FAF6EE',
    inkColor: '#29221B',
    mutedColor: '#756658',
    accentColor: '#9A4A2E',
    ornament: '✦  ·  ✦',
    headingFont: '"Fraunces", Georgia, serif',
    bodyFont: 'Georgia, Cambria, serif',
    epubCss: `
      body { font-family: Cambria, Georgia, serif; font-size: 1.06em; line-height: 1.55; color: #29221b; margin: 1.5em 1.25em; }
      h1.chapter-title { font-family: Georgia, serif; font-size: 1.65em; font-style: italic; font-weight: normal; text-align: center; margin: 2em 0 1.3em; color: #3a2d20; }
      p { margin: 0; text-indent: 1.25em; widows: 2; orphans: 2; }
      p.first-para { text-indent: 0; }
      span.dropcap { float: left; font-size: 2.9em; line-height: 0.85; padding-right: 0.14em; color: #9a4a2e; }
      span.lead-in { font-variant: small-caps; letter-spacing: 0.05em; }
      .scene-break { text-align: center; margin: 1.7em 0; color: #9a4a2e; }
      .running-note { font-size: 0.75em; color: #756658; text-align: center; letter-spacing: 0.12em; }
    `,
  },
  {
    id: 'noir',
    name: 'Noir Dossier',
    tagline: 'Crisp high-contrast slate typography for thrillers and espionage',
    pageBg: '#F4F5F7',
    inkColor: '#111317',
    mutedColor: '#525866',
    accentColor: '#111317',
    ornament: '—  ◇  —',
    headingFont: '"Plus Jakarta Sans", Helvetica, sans-serif',
    bodyFont: 'Georgia, "Times New Roman", serif',
    epubCss: `
      body { font-family: Georgia, serif; font-size: 1.02em; line-height: 1.44; color: #111317; margin: 1.3em 1.1em; }
      h1.chapter-title { font-family: Helvetica, Arial, sans-serif; font-size: 1.4em; font-weight: bold; letter-spacing: 0.08em; text-transform: uppercase; border-bottom: 1px solid #111317; padding-bottom: 0.5em; margin: 2em 0 1.4em; }
      p { margin: 0 0 0.35em; text-indent: 1.2em; widows: 2; orphans: 2; }
      p.first-para { text-indent: 0; }
      span.dropcap { float: left; font-family: Helvetica, Arial, sans-serif; font-size: 2.8em; line-height: 0.86; padding-right: 0.16em; font-weight: bold; }
      span.lead-in { font-variant: small-caps; letter-spacing: 0.06em; }
      .scene-break { text-align: center; margin: 1.5em 0; color: #525866; }
      .running-note { font-family: Helvetica, Arial, sans-serif; font-size: 0.72em; letter-spacing: 0.16em; color: #525866; }
    `,
  },
  {
    id: 'folio',
    name: 'Archival Monograph',
    tagline: 'Museum-grade balanced spreads with subtle rule lines',
    pageBg: '#FFFFFF',
    inkColor: '#161618',
    mutedColor: '#63666F',
    accentColor: '#374151',
    ornament: '§',
    headingFont: '"Fraunces", Georgia, serif',
    bodyFont: 'Georgia, Palatino, serif',
    epubCss: `
      body { font-family: Palatino, Georgia, serif; font-size: 1.04em; line-height: 1.5; color: #161618; margin: 1.5em 1.3em; }
      h1.chapter-title { font-family: Palatino, Georgia, serif; font-size: 1.6em; font-weight: normal; text-align: left; margin: 2em 0 1.2em; border-top: 1px solid #d4d4d8; padding-top: 0.8em; }
      p { margin: 0; text-indent: 1.4em; text-align: justify; widows: 2; orphans: 2; }
      p.first-para { text-indent: 0; }
      span.dropcap { float: left; font-size: 3em; line-height: 0.85; padding-right: 0.15em; }
      span.lead-in { font-variant: small-caps; letter-spacing: 0.07em; }
      .scene-break { text-align: center; margin: 1.6em 0; color: #63666f; }
      .running-note { font-size: 0.74em; color: #63666f; letter-spacing: 0.12em; }
    `,
  },
  {
    id: 'minimal',
    name: 'Clean Modern',
    tagline: 'Uncluttered sans-serif headers and airy paragraph spacing',
    pageBg: '#FFFFFF',
    inkColor: '#18181B',
    mutedColor: '#71717A',
    accentColor: '#1D4ED8',
    ornament: '·  ·  ·',
    headingFont: '"Plus Jakarta Sans", sans-serif',
    bodyFont: '"Plus Jakarta Sans", sans-serif',
    epubCss: `
      body { font-family: -apple-system, Helvetica, Arial, sans-serif; font-size: 1em; line-height: 1.6; color: #18181b; margin: 1.4em 1.2em; }
      h1.chapter-title { font-size: 1.5em; font-weight: 600; margin: 2em 0 1.2em; }
      p { margin: 0 0 0.85em; text-indent: 0; widows: 2; orphans: 2; }
      p.first-para { text-indent: 0; }
      span.dropcap { font-weight: 700; }
      span.lead-in { font-weight: 600; }
      .scene-break { text-align: center; margin: 1.6em 0; color: #71717a; letter-spacing: 0.3em; }
      .running-note { font-size: 0.75em; color: #71717a; }
    `,
  },
];

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function formatOpeningParagraphXml(text: string, enableDropCap: boolean): string {
  const trimmed = text.trim();
  if (!enableDropCap || trimmed.length < 10) {
    return `<p class="first-para">${escapeXml(trimmed)}</p>`;
  }
  const firstChar = trimmed[0];
  const rest = trimmed.slice(1);
  const words = rest.split(/\s+/);
  const leadWords = words.slice(0, 3).join(' ');
  const remainder = words.slice(3).join(' ');
  return `<p class="first-para"><span class="dropcap">${escapeXml(firstChar)}</span><span class="lead-in">${escapeXml(
    leadWords
  )}</span>${remainder ? ' ' + escapeXml(remainder) : ''}</p>`;
}

export interface EpubBuildOptions {
  title: string;
  author: string;
  subtitle?: string;
  theme: EpubTheme;
  chapters: ParsedChapter[];
  dropCaps: boolean;
}

/**
 * Deterministically builds a standards-compliant EPUB 3 archive using JSZip (zero AI).
 */
export async function buildEpubBlob(options: EpubBuildOptions): Promise<Blob> {
  const { title, author, subtitle, theme, chapters, dropCaps } = options;
  const zip = new JSZip();
  const bookId = `urn:uuid:quietshelf-${Date.now()}`;
  const modified = new Date().toISOString().replace(/\.\d+Z$/, 'Z');

  // 1. mimetype MUST be stored uncompressed as first entry
  zip.file('mimetype', 'application/epub+zip', { compression: 'STORE' });

  // 2. META-INF/container.xml
  zip.file(
    'META-INF/container.xml',
    `<?xml version="1.0" encoding="UTF-8"?>
<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">
  <rootfiles>
    <rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/>
  </rootfiles>
</container>`
  );

  // 3. Theme CSS
  zip.file('OEBPS/styles.css', theme.epubCss.trim());

  // 4. Title Page
  zip.file(
    'OEBPS/titlepage.xhtml',
    `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xml:lang="en">
<head>
  <title>${escapeXml(title)}</title>
  <link rel="stylesheet" type="text/css" href="styles.css"/>
</head>
<body>
  <div style="text-align:center; margin-top: 28%;">
    <h1 class="chapter-title" style="border:none;">${escapeXml(title)}</h1>
    ${subtitle ? `<p class="first-para" style="text-align:center; font-style:italic; margin-bottom:2em;">${escapeXml(subtitle)}</p>` : ''}
    <p class="first-para" style="text-align:center; margin-top:2.5em; letter-spacing:0.12em;">${escapeXml(author)}</p>
    <p class="scene-break" style="margin-top:4em;">${escapeXml(theme.ornament)}</p>
  </div>
</body>
</html>`
  );

  // 5. Chapter XHTML files
  const manifestItems: string[] = [
    `<item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>`,
    `<item id="ncx" href="toc.ncx" media-type="application/x-dtbncx+xml"/>`,
    `<item id="css" href="styles.css" media-type="text/css"/>`,
    `<item id="titlepage" href="titlepage.xhtml" media-type="application/xhtml+xml"/>`,
  ];
  const spineItems: string[] = [`<itemref idref="titlepage"/>`];
  const navLinks: string[] = [`<li><a href="titlepage.xhtml">Title Page</a></li>`];
  const ncxPoints: string[] = [
    `<navPoint id="navPoint-0" playOrder="1"><navLabel><text>Title Page</text></navLabel><content src="titlepage.xhtml"/></navPoint>`,
  ];

  chapters.forEach((ch, idx) => {
    const fileName = `chapter-${String(idx + 1).padStart(2, '0')}.xhtml`;
    const id = `ch${idx + 1}`;
    manifestItems.push(`<item id="${id}" href="${fileName}" media-type="application/xhtml+xml"/>`);
    spineItems.push(`<itemref idref="${id}"/>`);
    navLinks.push(`<li><a href="${fileName}">${escapeXml(ch.title)}</a></li>`);
    ncxPoints.push(
      `<navPoint id="navPoint-${idx + 1}" playOrder="${idx + 2}"><navLabel><text>${escapeXml(ch.title)}</text></navLabel><content src="${fileName}"/></navPoint>`
    );

    const bodyHtml = ch.paragraphs
      .map((para, pIdx) => {
        if (/^(\*{3,}|-{3,}|~{3,})$/.test(para.trim())) {
          return `<div class="scene-break">${escapeXml(theme.ornament)}</div>`;
        }
        if (pIdx === 0) {
          return formatOpeningParagraphXml(para, dropCaps);
        }
        return `<p>${escapeXml(para)}</p>`;
      })
      .join('\n    ');

    zip.file(
      `OEBPS/${fileName}`,
      `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xml:lang="en">
<head>
  <title>${escapeXml(ch.title)}</title>
  <link rel="stylesheet" type="text/css" href="styles.css"/>
</head>
<body>
  <div class="running-note">${escapeXml(title)}</div>
  <h1 class="chapter-title">${escapeXml(ch.title)}</h1>
  ${bodyHtml}
</body>
</html>`
    );
  });

  // 6. nav.xhtml (EPUB 3 navigation)
  zip.file(
    'OEBPS/nav.xhtml',
    `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" xml:lang="en">
<head>
  <title>Table of Contents</title>
  <link rel="stylesheet" type="text/css" href="styles.css"/>
</head>
<body>
  <nav epub:type="toc" id="toc">
    <h1 class="chapter-title">Contents</h1>
    <ol>
      ${navLinks.join('\n      ')}
    </ol>
  </nav>
</body>
</html>`
  );

  // 7. toc.ncx (EPUB 2 fallback compatibility)
  zip.file(
    'OEBPS/toc.ncx',
    `<?xml version="1.0" encoding="UTF-8"?>
<ncx xmlns="http://www.daisy.org/z3986/2005/ncx/" version="2005-1">
  <head>
    <meta name="dtb:uid" content="${bookId}"/>
    <meta name="dtb:depth" content="1"/>
  </head>
  <docTitle><text>${escapeXml(title)}</text></docTitle>
  <navMap>
    ${ncxPoints.join('\n    ')}
  </navMap>
</ncx>`
  );

  // 8. content.opf
  zip.file(
    'OEBPS/content.opf',
    `<?xml version="1.0" encoding="UTF-8"?>
<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="bookid">
  <metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
    <dc:identifier id="bookid">${bookId}</dc:identifier>
    <dc:title>${escapeXml(title)}</dc:title>
    <dc:creator>${escapeXml(author)}</dc:creator>
    <dc:language>en</dc:language>
    <meta property="dcterms:modified">${modified}</meta>
  </metadata>
  <manifest>
    ${manifestItems.join('\n    ')}
  </manifest>
  <spine toc="ncx">
    ${spineItems.join('\n    ')}
  </spine>
</package>`
  );

  return zip.generateAsync({ type: 'blob', mimeType: 'application/epub+zip' });
}
