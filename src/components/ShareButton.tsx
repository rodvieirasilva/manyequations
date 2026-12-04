import { useState, useRef, useEffect } from 'react';
import { Check, Copy, Download, FileText, Share2 } from 'lucide-react';
import type { Equation } from '@/types/equation';
import { equationToJson, equationToMarkdown } from '@/lib/export-ai';
import { useLocale } from '@/lib/i18n';
import { useToast } from './Toast';

interface ShareButtonProps {
  equation: Equation;
}

export function ShareButton({ equation }: ShareButtonProps) {
  const { t } = useLocale();
  const { showToast } = useToast();
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    window.addEventListener('mousedown', onOutside);
    return () => window.removeEventListener('mousedown', onOutside);
  }, []);

  const copyText = async (text: string, label: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    showToast(`${label} copied to clipboard.`, 'success');
    window.setTimeout(() => setCopied(false), 2000);
    setOpen(false);
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: equation.name,
          text: `Check out ${equation.name} on Many Equations`,
          url: window.location.href,
        });
        setOpen(false);
        return;
      } catch {
        // Fallback to copy link if user cancels or share fails
      }
    }
    await copyText(window.location.href, 'Link');
  };

  const handleDownloadJson = () => {
    const json = equationToJson(equation);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${equation.id || 'equation'}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('JSON downloaded.', 'success');
    setOpen(false);
  };

  return (
    <div className="relative" ref={menuRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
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
          className="absolute right-0 z-30 mt-2 w-56 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg dark:border-slate-800 dark:bg-slate-900"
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
            onClick={() => void copyText(window.location.href, 'Link')}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <Copy className="h-4 w-4 text-slate-500" />
            {t.copyLink}
          </button>
          <button
            type="button"
            role="menuitem"
            data-testid="copy-ai-markdown-btn"
            onClick={() => void copyText(equationToMarkdown(equation), 'AI Markdown')}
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
