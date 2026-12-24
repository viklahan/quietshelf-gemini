import React, { useEffect, useRef, useState } from 'react';
import { Download, Upload } from 'lucide-react';
import type { ThumbnailHook } from '../types';
import { STUDIO_ASSETS } from '../lib/assets';

interface ThumbnailStudioProps {
  videoTitle: string;
  hooks: ThumbnailHook[];
  imaginedStamp: boolean;
}

type LayoutId = 'split' | 'cinematic' | 'monograph';

export const ThumbnailStudio: React.FC<ThumbnailStudioProps> = ({
  videoTitle,
  hooks,
  imaginedStamp,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const uploadInputRef = useRef<HTMLInputElement | null>(null);

  const [headline, setHeadline] = useState(hooks[0]?.headline || videoTitle);
  const [subline, setSubline] = useState(hooks[0]?.subline || 'Quiet Shelf Edition');
  const [layout, setLayout] = useState<LayoutId>('cinematic');
  const [accentColor, setAccentColor] = useState('#D8BA88');
  const [selectedBackdropId, setSelectedBackdropId] = useState<string>(STUDIO_ASSETS.backdrops[0].id);
  const [uploadedImageUrl, setUploadedImageUrl] = useState<string | null>(null);

  const activeImageSrc =
    uploadedImageUrl ||
    STUDIO_ASSETS.backdrops.find((b) => b.id === selectedBackdropId)?.src ||
    STUDIO_ASSETS.backdrops[0].src;

  useEffect(() => {
    if (hooks.length > 0 && !headline) {
      setHeadline(hooks[0].headline);
      setSubline(hooks[0].subline);
    }
  }, [hooks, headline]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 1280;
    const H = 720;

    const drawWrappedText = (
      text: string,
      x: number,
      y: number,
      maxWidth: number,
      lineHeight: number,
      maxLines = 3
    ) => {
      const words = text.trim().split(/\s+/);
      const lines: string[] = [];
      let current = '';
      for (const word of words) {
        const test = current ? `${current} ${word}` : word;
        if (ctx.measureText(test).width > maxWidth && current) {
          lines.push(current);
          current = word;
          if (lines.length >= maxLines - 1) break;
        } else {
          current = test;
        }
      }
      if (current && lines.length < maxLines) lines.push(current);

      lines.forEach((line, idx) => {
        ctx.fillText(line, x, y + idx * lineHeight);
      });
      return lines.length;
    };

    const renderScene = (img?: HTMLImageElement) => {
      ctx.clearRect(0, 0, W, H);

      if (layout === 'cinematic') {
        if (img) {
          const scale = Math.max(W / img.width, H / img.height);
          const sw = img.width * scale;
          const sh = img.height * scale;
          ctx.drawImage(img, (W - sw) / 2, (H - sh) / 2, sw, sh);
        } else {
          ctx.fillStyle = '#181614';
          ctx.fillRect(0, 0, W, H);
        }

        const grad = ctx.createLinearGradient(0, 0, W, H);
        grad.addColorStop(0, 'rgba(18, 16, 14, 0.9)');
        grad.addColorStop(0.55, 'rgba(18, 16, 14, 0.48)');
        grad.addColorStop(1, 'rgba(18, 16, 14, 0.25)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, W, H);

        ctx.fillStyle = accentColor;
        ctx.fillRect(84, 148, 78, 5);

        ctx.fillStyle = '#E5DED0';
        ctx.font = '600 26px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(subline.toUpperCase(), 84, 208);

        ctx.fillStyle = '#FAF8F3';
        ctx.font = '600 94px "Cormorant Garamond", Georgia, serif';
        drawWrappedText(headline, 84, 312, 800, 98, 3);
      } else if (layout === 'split') {
        ctx.fillStyle = '#181614';
        ctx.fillRect(0, 0, W, H);

        if (img) {
          ctx.save();
          ctx.beginPath();
          ctx.rect(580, 0, 700, H);
          ctx.clip();
          const scale = Math.max(700 / img.width, H / img.height);
          const sw = img.width * scale;
          const sh = img.height * scale;
          ctx.drawImage(img, 580 + (700 - sw) / 2, (H - sh) / 2, sw, sh);
          ctx.restore();
        }

        const edgeGrad = ctx.createLinearGradient(560, 0, 720, 0);
        edgeGrad.addColorStop(0, '#181614');
        edgeGrad.addColorStop(1, 'rgba(24, 22, 20, 0)');
        ctx.fillStyle = edgeGrad;
        ctx.fillRect(560, 0, 160, H);

        ctx.fillStyle = accentColor;
        ctx.fillRect(72, 164, 68, 5);

        ctx.fillStyle = '#CFC7B7';
        ctx.font = '600 23px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(subline.toUpperCase(), 72, 218);

        ctx.fillStyle = '#FAF8F3';
        ctx.font = '600 84px "Cormorant Garamond", Georgia, serif';
        drawWrappedText(headline, 72, 316, 495, 88, 4);
      } else {
        ctx.fillStyle = '#F4F1EA';
        ctx.fillRect(0, 0, W, H);

        ctx.save();
        ctx.beginPath();
        ctx.rect(56, 56, W - 112, 405);
        ctx.clip();
        if (img) {
          const scale = Math.max((W - 112) / img.width, 405 / img.height);
          const sw = img.width * scale;
          const sh = img.height * scale;
          ctx.drawImage(img, 56 + (W - 112 - sw) / 2, 56 + (405 - sh) / 2, sw, sh);
        } else {
          ctx.fillStyle = '#D8D1C3';
          ctx.fillRect(56, 56, W - 112, 405);
        }
        ctx.restore();

        ctx.strokeStyle = '#181614';
        ctx.lineWidth = 2;
        ctx.strokeRect(56, 56, W - 112, 405);

        ctx.fillStyle = accentColor === '#FAF8F3' ? '#1B4332' : accentColor === '#D8BA88' ? '#1B4332' : accentColor;
        ctx.font = '600 23px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(subline.toUpperCase(), 56, 518);

        ctx.fillStyle = '#181614';
        ctx.font = '600 78px "Cormorant Garamond", Georgia, serif';
        drawWrappedText(headline, 56, 600, W - 112, 78, 2);
      }

      if (imaginedStamp) {
        ctx.fillStyle = 'rgba(166, 38, 38, 0.94)';
        ctx.fillRect(W - 280, H - 56, 240, 34);
        ctx.fillStyle = '#FAF8F3';
        ctx.font = '600 15px "IBM Plex Mono", monospace';
        ctx.fillText('IMAGINED CAST', W - 242, H - 33);
      }
    };

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => renderScene(img);
    img.onerror = () => renderScene();
    img.src = activeImageSrc;
  }, [headline, subline, layout, accentColor, activeImageSrc, imaginedStamp]);

  const handleUploadFace = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setUploadedImageUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDownloadPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(headline || 'thumbnail').toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40)}-1280x720.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Left Controls */}
      <div className="lg:col-span-5 bg-[#FAF8F3] border border-[#D8D1C3] p-6 space-y-5">
        <div className="flex items-center justify-between">
          <h3 className="font-serif-display text-2xl font-semibold text-[#181614]">Thumbnail Studio</h3>
          <button
            type="button"
            onClick={handleDownloadPng}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium tracking-wide text-[#FAF8F3] bg-[#1B4332] hover:bg-[#143326] rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Export PNG
          </button>
        </div>

        {hooks.length > 0 && (
          <div className="space-y-2">
            <p className="text-[11px] font-mono-tabular uppercase tracking-wider text-[#7D7468]">
              Extracted Hooks from Shot List
            </p>
            <div className="space-y-1.5">
              {hooks.map((h, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => {
                    setHeadline(h.headline);
                    setSubline(h.subline);
                  }}
                  className={`w-full text-left p-3 border transition-colors cursor-pointer ${
                    headline === h.headline
                      ? 'border-[#1B4332] bg-[#1B4332]/8'
                      : 'border-[#DFD8C8] hover:border-[#A89F8E]'
                  }`}
                >
                  <p className="font-serif-display text-lg font-semibold text-[#181614] leading-snug">{h.headline}</p>
                  <p className="text-xs text-[#5E584F] mt-0.5">{h.subline}</p>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="space-y-3 pt-3 border-t border-[#E4DEC9]">
          <div>
            <label className="block text-xs font-medium text-[#5E584F] mb-1" htmlFor="thumb-headline">
              Headline
            </label>
            <input
              id="thumb-headline"
              type="text"
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-[#F4F1EA] border border-[#CFC7B7] rounded-sm focus:outline-none focus:border-[#1B4332]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#5E584F] mb-1" htmlFor="thumb-subline">
              Eyebrow / Subline
            </label>
            <input
              id="thumb-subline"
              type="text"
              value={subline}
              onChange={(e) => setSubline(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-[#F4F1EA] border border-[#CFC7B7] rounded-sm focus:outline-none focus:border-[#1B4332]"
            />
          </div>
        </div>

        <div className="space-y-2 pt-3 border-t border-[#E4DEC9]">
          <p className="text-[11px] font-mono-tabular uppercase tracking-wider text-[#7D7468]">Layout Template</p>
          <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#E9E4D8] rounded-sm">
            {(
              [
                { id: 'cinematic', label: 'Full-Bleed' },
                { id: 'split', label: 'Split Frame' },
                { id: 'monograph', label: 'Monograph' },
              ] as const
            ).map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => setLayout(l.id)}
                className={`py-1.5 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  layout === l.id ? 'bg-[#FAF8F3] text-[#181614]' : 'text-[#5E584F] hover:text-[#181614]'
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2.5 pt-3 border-t border-[#E4DEC9]">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-mono-tabular uppercase tracking-wider text-[#7D7468]">
              Backdrop or Portrait
            </p>
            <button
              type="button"
              onClick={() => uploadInputRef.current?.click()}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#1B4332] hover:underline cursor-pointer"
            >
              <Upload className="w-3 h-3" />
              Upload Portrait / Photo
            </button>
            <input
              ref={uploadInputRef}
              type="file"
              accept="image/*"
              onChange={handleUploadFace}
              className="hidden"
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {STUDIO_ASSETS.backdrops.map((b) => {
              const active = !uploadedImageUrl && selectedBackdropId === b.id;
              return (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => {
                    setUploadedImageUrl(null);
                    setSelectedBackdropId(b.id);
                  }}
                  className={`overflow-hidden border text-left transition-colors cursor-pointer ${
                    active ? 'border-[#1B4332] ring-1 ring-[#1B4332]' : 'border-[#D8D1C3]'
                  }`}
                >
                  <img src={b.src} alt={b.alt} referrerPolicy="no-referrer" className="w-full h-12 object-cover" />
                  <span className="block px-1.5 py-1 text-[10px] font-medium text-[#181614] truncate">{b.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-[#E4DEC9]">
          <span className="text-xs font-medium text-[#5E584F]">Rule Accent</span>
          <div className="flex items-center gap-2">
            {['#D8BA88', '#1B4332', '#A62626', '#FAF8F3'].map((color) => (
              <button
                key={color}
                type="button"
                onClick={() => setAccentColor(color)}
                aria-label={`Select accent color ${color}`}
                className={`w-6 h-6 rounded-full border cursor-pointer ${
                  accentColor === color ? 'ring-2 ring-offset-2 ring-[#181614]' : 'border-[#CFC7B7]'
                }`}
                style={{ backgroundColor: color }}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Right Darkroom Light-Table Canvas */}
      <div className="lg:col-span-7 space-y-3">
        <div className="bg-[#1B1917] border border-[#342E27] p-4 sm:p-5">
          <canvas
            ref={canvasRef}
            width={1280}
            height={720}
            className="w-full h-auto border border-[#342E27] bg-[#181614]"
          />
        </div>
        <div className="flex items-center justify-between text-xs text-[#6B6459] font-mono-tabular px-1">
          <span>Output canvas: 1280 × 720 px (16:9 YouTube standard)</span>
          <span>Lossless PNG export</span>
        </div>
      </div>
    </div>
  );
};
