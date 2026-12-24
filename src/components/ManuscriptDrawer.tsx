import React, { useRef, useState } from 'react';
import { Upload, X, FileText, BookOpen } from 'lucide-react';
import type { ManuscriptDocument } from '../types';
import { countWords, ingestManuscriptFile } from '../lib/manuscript';
import { SAMPLE_MANUSCRIPT } from '../lib/sampleManuscript';

interface ManuscriptDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  manuscript: ManuscriptDocument;
  onUpdate: (doc: ManuscriptDocument) => void;
}

export const ManuscriptDrawer: React.FC<ManuscriptDrawerProps> = ({
  isOpen,
  onClose,
  manuscript,
  onUpdate,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [title, setTitle] = useState(manuscript.title);
  const [author, setAuthor] = useState(manuscript.author);
  const [subtitle, setSubtitle] = useState(manuscript.subtitle);
  const [content, setContent] = useState(manuscript.content);
  const [fileName, setFileName] = useState(manuscript.fileName);
  const [format, setFormat] = useState<ManuscriptDocument['format']>(manuscript.format);
  const [error, setError] = useState<string | null>(null);
  const [loadingFile, setLoadingFile] = useState(false);

  if (!isOpen) return null;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setLoadingFile(true);
    try {
      const parsed = await ingestManuscriptFile(file);
      setTitle(parsed.title);
      setAuthor(manuscript.author || parsed.author);
      setSubtitle(manuscript.subtitle || '');
      setContent(parsed.content);
      setFileName(parsed.fileName);
      setFormat(parsed.format);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to read that file. Try DOCX, RTF, TXT, or MD.');
    } finally {
      setLoadingFile(false);
    }
  };

  const handleLoadSample = () => {
    setError(null);
    setTitle(SAMPLE_MANUSCRIPT.title);
    setAuthor(SAMPLE_MANUSCRIPT.author);
    setSubtitle(SAMPLE_MANUSCRIPT.subtitle);
    setContent(SAMPLE_MANUSCRIPT.content);
    setFileName(SAMPLE_MANUSCRIPT.fileName);
    setFormat(SAMPLE_MANUSCRIPT.format);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = content.trim();
    if (!cleaned) {
      setError('Add manuscript text or upload a file before placing it on the desk.');
      return;
    }
    onUpdate({
      title: title.trim() || 'Untitled Manuscript',
      author: author.trim() || 'Unknown Author',
      subtitle: subtitle.trim(),
      fileName: fileName || 'pasted-manuscript.txt',
      format,
      content: cleaned,
      wordCount: countWords(cleaned),
      updatedAt: new Date().toISOString(),
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#181614]/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Load or edit manuscript"
    >
      <div className="relative flex h-full w-full max-w-2xl flex-col bg-[#F4F1EA] shadow-2xl border-l border-[#D8D1C3]">
        <div className="flex items-center justify-between px-8 py-6 border-b border-[#D8D1C3] bg-[#FAF8F3]">
          <div>
            <h2 className="text-2xl font-serif-display font-semibold text-[#181614]">Manuscript Folio</h2>
            <p className="text-xs text-[#5E584F] mt-0.5">
              Shared local ingestion for Format, Blurb, Promote, and Story Map
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-[#5E584F] hover:text-[#181614] rounded-sm transition-colors cursor-pointer"
            aria-label="Close manuscript drawer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSave} className="flex-1 overflow-y-auto px-8 py-6 space-y-6">
          <div className="bg-[#FAF8F3] border border-[#D8D1C3] rounded-sm p-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-[#181614]">Bring a manuscript onto the desk</p>
                <p className="text-xs text-[#5E584F] mt-0.5">
                  Reads DOCX, RTF, TXT, and Markdown locally in your browser
                </p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleLoadSample}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#181614] bg-[#E9E4D8] hover:bg-[#DDD6C6] rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  Sample Novel
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={loadingFile}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-[#FAF8F3] bg-[#181614] hover:bg-[#1B4332] rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  {loadingFile ? 'Reading...' : 'Choose File'}
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".docx,.rtf,.txt,.md"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </div>
            </div>
            {fileName && (
              <div className="mt-4 pt-3 border-t border-[#E6E0D3] flex items-center justify-between text-xs text-[#5E584F]">
                <span className="inline-flex items-center gap-1.5 font-mono-tabular">
                  <FileText className="w-3.5 h-3.5" />
                  {fileName}
                </span>
                <span className="font-mono-tabular">{countWords(content).toLocaleString()} words</span>
              </div>
            )}
          </div>

          {error && (
            <div className="p-3.5 text-xs text-[#8C1D18] bg-[#FDF2F2] border border-[#EAB8B5] rounded-sm">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#5E584F] mb-1.5" htmlFor="ms-title">
                Book Title
              </label>
              <input
                id="ms-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3.5 py-2 text-sm bg-[#FAF8F3] border border-[#CFC7B7] rounded-sm focus:outline-none focus:border-[#1B4332]"
                placeholder="The Harbor Ledger"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#5E584F] mb-1.5" htmlFor="ms-author">
                Author Name
              </label>
              <input
                id="ms-author"
                type="text"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                className="w-full px-3.5 py-2 text-sm bg-[#FAF8F3] border border-[#CFC7B7] rounded-sm focus:outline-none focus:border-[#1B4332]"
                placeholder="Clara Halden"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#5E584F] mb-1.5" htmlFor="ms-subtitle">
                Subtitle (optional)
              </label>
              <input
                id="ms-subtitle"
                type="text"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                className="w-full px-3.5 py-2 text-sm bg-[#FAF8F3] border border-[#CFC7B7] rounded-sm focus:outline-none focus:border-[#1B4332]"
                placeholder="A Novel of Quiet Seas and Borrowed Names"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-medium text-[#5E584F]" htmlFor="ms-content">
                Manuscript Prose
              </label>
              <span className="text-xs text-[#6B6459] font-mono-tabular">
                Mark chapters with &ldquo;Chapter 1:&rdquo; and breaks with &ldquo;***&rdquo;
              </span>
            </div>
            <textarea
              id="ms-content"
              rows={13}
              value={content}
              onChange={(e) => {
                setContent(e.target.value);
                setFormat('pasted');
              }}
              className="w-full px-4 py-3 text-sm leading-relaxed bg-[#FAF8F3] border border-[#CFC7B7] rounded-sm focus:outline-none focus:border-[#1B4332]"
              placeholder="Paste your manuscript or upload a DOCX, RTF, or TXT file above..."
            />
          </div>
        </form>

        <div className="px-8 py-4 border-t border-[#D8D1C3] bg-[#FAF8F3] flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-[#5E584F] hover:text-[#181614] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="px-5 py-2.5 text-xs font-medium tracking-wide text-[#FAF8F3] bg-[#1B4332] hover:bg-[#143326] rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Place on Desk
          </button>
        </div>
      </div>
    </div>
  );
};
