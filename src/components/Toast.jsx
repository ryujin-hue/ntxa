import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { useToasts, dismissToast } from '../lib/toast.js';

const TONES = {
  info: { icon: Info, className: 'border-line text-muted' },
  success: { icon: CheckCircle2, className: 'border-accent/40 text-accent' },
  warn: { icon: AlertTriangle, className: 'border-amber-500/40 text-amber-500' },
  error: { icon: XCircle, className: 'border-red-500/40 text-red-500' },
};

export default function Toast() {
  const toasts = useToasts();
  if (!toasts.length) return null;

  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-[60] flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2">
      {toasts.map((t) => {
        const tone = TONES[t.tone] || TONES.info;
        const Icon = tone.icon;
        return (
          <div
            key={t.id}
            role="status"
            className={`pointer-events-auto flex animate-fade-up items-start gap-2.5 rounded-lg border bg-surface px-3.5 py-2.5 shadow-lg shadow-black/30 ${tone.className}`}
          >
            <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
            <p className="flex-1 text-[13px] leading-relaxed text-fg">{t.message}</p>
            <button
              type="button"
              onClick={() => dismissToast(t.id)}
              aria-label="Tutup notifikasi"
              className="-mr-1 rounded p-0.5 text-subtle transition-colors hover:text-fg"
            >
              <X className="h-3.5 w-3.5" aria-hidden />
            </button>
          </div>
        );
      })}
    </div>
  );
}
