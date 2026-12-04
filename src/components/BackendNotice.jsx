import { PlugZap, RefreshCw, Server, Settings } from 'lucide-react';
import { Link } from 'react-router-dom';

import { Button } from './ui.jsx';

/**
 * Honest state for a dashboard with no usable backend: states exactly what is
 * missing and how to fix it, instead of pretending data exists.
 */
export default function BackendNotice({ configured, error, onRetry, checking, compact = false }) {
  const title = !configured ? 'Backend Tidak Disambung' : 'Backend Tidak Menjawab';

  const detail = !configured
    ? 'Tetapkan URL backend NTXA dalam halaman Settings untuk menyambungkan papan pemuka ini. TIADA data dipaparkan kerana tiada sumber data sebenar.'
    : error?.message ||
      'Pelanggan tidak dapat menghubungi pelayan. Pastikan backend sedang berjalan dan URL adalah betul.';

  return (
    <div className="rounded-card border border-line bg-surface">
      <div
        className={
          'flex flex-col items-start gap-4 px-5 py-8 sm:flex-row sm:items-center ' +
          (compact ? 'sm:py-5' : '')
        }
      >
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-line bg-raised">
          {configured ? (
            <PlugZap className="h-5 w-5 text-amber-500" aria-hidden />
          ) : (
            <Server className="h-5 w-5 text-subtle" aria-hidden />
          )}
        </span>

        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold tracking-tight text-fg">{title}</p>
          <p className="mt-1 max-w-xl text-xs leading-relaxed text-muted">{detail}</p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {configured && (
            <Button size="sm" variant="secondary" icon={RefreshCw} onClick={onRetry} loading={checking}>
              Cuba lagi
            </Button>
          )}
          <Link
            to="/builder?tab=settings"
            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-line bg-raised px-3 text-[13px] font-medium text-fg transition-colors hover:border-line-strong"
          >
            <Settings className="h-4 w-4" aria-hidden />
            Tetapan
          </Link>
        </div>
      </div>
    </div>
  );
}
