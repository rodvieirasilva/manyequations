import { useState, useRef, useEffect } from 'react';
import { Check, Copy, Download, FileText, Share2 } from 'lucide-react';
import type { Equation } from '@/types/equation';
import { equationToJson, equationToMarkdown } from '@/lib/export-ai';
import { resolveLocalizedText, useLocale } from '@/lib/i18n';
import { useToast } from './Toast';

interface ShareButtonProps {
  equation: Equation;
}

export function ShareButton({ equation }: ShareButtonProps) {
  const { locale, t } = useLocale();
  const localizedName = resolveLocalizedText(equation.name, locale);
  const { showToast } = useToast();
  const [open, setOpen] = useState(false);
  const [alignRight, setAlignRight] = useState(true);
  const [copied, setCopied] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onOutside = (e: Event) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    window.addEventListener('pointerdown', onOutside);
    return () => window.removeEventListener('pointerdown', onOutside);
  }, []);

  const copyText = async (text: string) => {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
    } else {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopied(true);
    showToast(t.toastCopiedToClipboard, 'success');
    window.setTimeout(() => setCopied(false), 2000);
    setOpen(false);
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: localizedName,
          text: `Check out ${localizedName} on Many Equations`,
          url: window.location.href,
        });
        setOpen(false);
        return;
      } catch {
        // Fallback to copy link if user cancels or share fails
      }
    }
    await copyText(window.location.href);
  };

  const handleDownloadJson = () => {
    const json = equationToJson(equation, locale);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${equation.id || 'equation'}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(t.toastJsonDownloaded, 'success');
    setOpen(false);
  };

  const toggleOpen = () => {
    setOpen((prev) => {
      const next = !prev;
      if (next && menuRef.current) {
        const rect = menuRef.current.getBoundingClientRect();
        const fitsLeft = rect.left + 224 <= window.innerWidth - 16;
        const fitsRight = rect.right >= 240;
        setAlignRight(!fitsLeft && fitsRight);
      }
      return next;
    });
  };

  return (
    <div className="relative" ref={menuRef}>
      <button
        type="button"
        onClick={toggleOpen}
        aria-expanded={open}
        aria-haspopup="menu"
        data-testid="share-menu-trigger"
        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
      >
        {copied ? <Check className="h-4 w-4 text-emerald-500" /> : <Share2 className="h-4 w-4" />}
        {t.shareExport}
      </button>

      {open && (
        <div
          role="menu"
          data-testid="share-menu-dropdown"
          className={`absolute ${alignRight ? 'right-0' : 'left-0'} z-30 mt-2 w-56 max-w-[calc(100vw-2rem)] rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg dark:border-slate-800 dark:bg-slate-900`}
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => void handleNativeShare()}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <Share2 className="h-4 w-4 text-indigo-500" />
            Share Link
          </button>
          <button
            type="button"
            role="menuitem"
            data-testid="copy-link-btn"
            onClick={() => void copyText(window.location.href)}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <Copy className="h-4 w-4 text-slate-500" />
            {t.copyLink}
          </button>
          <button
            type="button"
            role="menuitem"
            data-testid="copy-ai-markdown-btn"
            onClick={() => void copyText(equationToMarkdown(equation, locale))}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <FileText className="h-4 w-4 text-emerald-500" />
            {t.copyMarkdown}
          </button>
          <button
            type="button"
            role="menuitem"
            data-testid="download-json-btn"
            onClick={handleDownloadJson}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <Download className="h-4 w-4 text-blue-500" />
            {t.downloadJson}
          </button>
        </div>
      )}
    </div>
  );
}
