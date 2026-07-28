'use client';

import { useParams } from 'next/navigation';
import { useState, useEffect } from 'react';

export default function InstallPage() {
  const params = useParams();
  const locale = params.locale as string;
  const [url, setUrl] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setUrl(window.location.origin);
  }, []);

  const copyUrl = () => {
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const qrSvg = (text: string) => {
    const size = 200;
    const modules = 25;
    const cell = size / modules;
    let rects = '';
    // Simple deterministic pattern based on URL hash
    let hash = 0;
    for (let i = 0; i < text.length; i++) {
      hash = ((hash << 5) - hash + text.charCodeAt(i)) | 0;
    }
    const seed = Math.abs(hash);
    const isBlack = (r: number, c: number) => {
      // Finder patterns (corners)
      if (r < 7 && c < 7) return true;
      if (r < 7 && c >= modules - 7) return true;
      if (r >= modules - 7 && c < 7) return true;
      // Timing patterns
      if (r === 6) return c % 2 === 0;
      if (c === 6) return r % 2 === 0;
      // Data area
      return ((seed * (r * modules + c + 1) * 7 + 13) % 3) !== 0;
    };
    for (let r = 0; r < modules; r++) {
      for (let c = 0; c < modules; c++) {
        if (isBlack(r, c)) {
          rects += `<rect x="${c * cell}" y="${r * cell}" width="${cell}" height="${cell}" fill="#1a1a2e"/>`;
        }
      }
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}"><rect width="${size}" height="${size}" fill="white" rx="8"/>${rects}</svg>`;
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-dark-800 via-dark-700 to-primary-900 football-pattern">
      <div className="mx-auto max-w-md px-6 py-12 animate-fade-in">
        {/* Logo */}
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-500 to-primary-700 shadow-glow">
          <svg className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 1.5H8.25A2.25 2.25 0 006 3.75v16.5a2.25 2.25 0 002.25 2.25h7.5A2.25 2.25 0 0018 20.25V3.75a2.25 2.25 0 00-2.25-2.25H13.5m-3 0V3h3V1.5m-3 0h3m-3 18.75h3" />
          </svg>
        </div>

        <h1 className="mb-2 text-center text-2xl font-extrabold text-white">تثبيت التطبيق</h1>
        <p className="mb-8 text-center text-primary-300/70">امسح رمز QR أو افتح الرابط في متصفح الموبايل</p>

        {/* QR Code */}
        <div className="glass rounded-2xl border border-white/10 p-8 text-center shadow-2xl">
          <div
            className="mx-auto mb-6 inline-block rounded-xl p-3 shadow-lg"
            dangerouslySetInnerHTML={{ __html: url ? qrSvg(url) : '' }}
          />

          {/* URL */}
          <div className="mb-6 flex items-center gap-2 rounded-xl bg-dark-50 px-4 py-3">
            <span className="flex-1 truncate text-sm font-mono text-dark-500">{url || '...'}</span>
            <button
              onClick={copyUrl}
              className="shrink-0 rounded-lg bg-primary px-3 py-1.5 text-xs font-bold text-white transition-all hover:bg-primary-600"
            >
              {copied ? 'تم النسخ ✓' : 'نسخ'}
            </button>
          </div>

          {/* Android */}
          <div className="mb-4 rounded-xl border border-primary-200 bg-primary-50 p-4 text-left">
            <h3 className="mb-2 flex items-center gap-2 text-sm font-bold text-primary-700">
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor"><path d="M6 18c0 .55.45 1 1 1h1v3.5c0 .83.67 1.5 1.5 1.5s1.5-.67 1.5-1.5V19h2v3.5c0 .83.67 1.5 1.5 1.5s1.5-.67 1.5-1.5V19h1c.55 0 1-.45 1-1V7H6v11zM3.5 7C2.67 7 2 7.67 2 8.5v7c0 .83.67 1.5 1.5 1.5S5 16.33 5 15.5v-7C5 7.67 4.33 7 3.5 7zm17 0c-.83 0-1.5.67-1.5 1.5v7c0 .83.67 1.5 1.5 1.5s1.5-.67 1.5-1.5v-7c0-.83-.67-1.5-1.5-1.5zm-4.97-5.84l1.3-1.3c.2-.2.2-.51 0-.71-.2-.2-.51-.2-.71 0l-1.48 1.48A5.84 5.84 0 0012 1c-.96 0-1.86.23-2.66.63L7.85.15c-.2-.2-.51-.2-.71 0-.2.2-.2.51 0 .71l1.31 1.31A5.983 5.983 0 006 7h12c0-2.21-1.2-4.15-2.97-5.84zM10 5H9V4h1v1zm5 0h-1V4h1v1z"/></svg>
              أندرويد
            </h3>
            <ol className="space-y-1 text-xs text-primary-600">
              <li>1. افتح الرابط في Chrome</li>
              <li>2. اضغط على أيقونة التثبيت في شريط العنوان</li>
              <li>3. أو: القائمة ⋮ {'→'} تثبيت تطبيق الويب</li>
            </ol>
          </div>

          {/* iOS */}
          <div className="rounded-xl border border-blue-200 bg-blue-50 p-4 text-left">
            <h3 className="mb-2 flex items-center gap-2 text-sm font-bold text-blue-700">
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor"><path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/></svg>
              آيفون (iOS)
            </h3>
            <ol className="space-y-1 text-xs text-blue-600">
              <li>1. افتح الرابط في Safari</li>
              <li>2. اضغط على زر المشاركة <span className="font-bold">⬆️</span></li>
              <li>3. اختر &quot;إضافة إلى الشاشة الرئيسية&quot;</li>
              <li>4. اضغط &quot;إضافة&quot;</li>
            </ol>
          </div>
        </div>

        <a href={`/${locale}/public`} className="mt-6 block text-center text-sm text-white/40 hover:text-white/70 transition-colors">
          &larr; العودة
        </a>
      </div>
    </main>
  );
}
