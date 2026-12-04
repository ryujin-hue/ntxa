import { useEffect, useState } from 'react';
import { CheckCircle2, Copy, Loader2, Play, QrCode, RefreshCw, Smartphone, TriangleAlert } from 'lucide-react';

import { Badge, Button, Notice } from './ui.jsx';
import { formatDuration } from '../lib/format.js';
import { toast } from '../lib/toast.js';

const STEPS_QR = [
  'Buka WhatsApp di ponsel yang akan ditautkan.',
  'Ketuk ikon tiga titik, lalu Perangkat tertaut.',
  'Pilih Tautkan perangkat, lalu pindai kode ini.',
];

const STEPS_PAIRING = [
  'Buka WhatsApp di ponsel yang akan ditautkan.',
  'Ketuk Perangkat tertaut, lalu Tautkan dengan nomor telepon.',
  'Masukkan kode di atas, lalu konfirmasi di ponsel.',
];

export default function ConnectionPanel({ bot, busy, onAction }) {
  const [qrError, setQrError] = useState(false);
  const state = bot?.state || {};
  const method = bot?.method || 'qr';

  useEffect(() => {
    setQrError(false);
  }, [state.qr]);

  const copy = async (text) => {
    try {
      await navigator.clipboard.writeText(String(text).replace(/-/g, ''));
      toast('Kode disalin ke papan klip.', 'success');
    } catch {
      toast('Tidak bisa menyalin otomatis, salin manual.', 'error');
    }
  };

  let body;
  if (state.status === 'connected') {
    body = (
      <div className="flex items-start gap-3">
        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-accent" aria-hidden />
        <div>
          <p className="text-[13px] font-medium text-fg">WhatsApp tersambung</p>
          <p className="mt-1 text-xs leading-relaxed text-muted">
            Nomor tertaut <span className="font-mono text-fg">{state.linkedNumber || bot.phone}</span>. Bot sudah menerima
            dan membalas pesan sesuai aturan di Bot Builder.
          </p>
        </div>
      </div>
    );
  } else if (state.status === 'connecting' && state.qr && method === 'qr') {
    body = (
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        <div className="shrink-0">
          {qrError ? (
            <div className="flex h-56 w-56 items-center justify-center rounded-card border border-line bg-raised p-3 text-center">
              <p className="text-xs leading-relaxed text-muted">Kode QR gagal dimuat. Muat ulang bot untuk mendapat QR baru.</p>
            </div>
          ) : (
            <img
              src={state.qr}
              alt="Kode QR WhatsApp"
              onError={() => setQrError(true)}
              className="h-56 w-56 rounded-card border border-line bg-white p-2"
            />
          )}
        </div>
        <ol className="list-decimal space-y-1.5 pl-5 text-xs leading-relaxed text-muted">
          {STEPS_QR.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>
      </div>
    );
  } else if (state.status === 'connecting' && state.pairingCode) {
    body = (
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-3">
          <span className="rounded-card border border-line bg-raised px-4 py-3 font-mono text-2xl font-semibold tracking-[0.3em] text-fg">
            {state.pairingCode}
          </span>
          <Button size="sm" variant="secondary" icon={Copy} onClick={() => copy(state.pairingCode)}>
            Salin
          </Button>
        </div>
        <ol className="list-decimal space-y-1.5 pl-5 text-xs leading-relaxed text-muted">
          {STEPS_PAIRING.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>
      </div>
    );
  } else if (state.status === 'connecting') {
    body = (
      <div className="flex items-center gap-3 text-muted">
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
        <span className="text-xs">Menyiapkan koneksi ke WhatsApp…</span>
      </div>
    );
  } else if (state.status === 'disconnected') {
    body = (
      <div className="space-y-3">
        <Notice tone="warn" title="Koneksi terputus">
          {state.lastError || 'Session terputus. Sambungkan ulang untuk melanjutkan.'}
        </Notice>
        <Button size="sm" variant="primary" icon={RefreshCw} loading={busy === 'reconnect'} onClick={() => onAction('reconnect')}>
          Reconnect
        </Button>
      </div>
    );
  } else {
    body = (
      <div className="space-y-3">
        <p className="text-xs leading-relaxed text-muted">
          Bot sedang berhenti. Mulai untuk menampilkan {method === 'pairing' ? 'pairing code' : 'kode QR'} atau menyambung
          kembali memakai session tersimpan.
        </p>
        <Button size="sm" variant="primary" icon={Play} loading={busy === 'start'} onClick={() => onAction('start')}>
          Start
        </Button>
      </div>
    );
  }

  return (
    <div className="rounded-card border border-line bg-raised p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h3 className="flex items-center gap-2 text-[13px] font-semibold text-fg">
          <Smartphone className="h-4 w-4 text-muted" aria-hidden />
          Koneksi WhatsApp
        </h3>
        <div className="flex items-center gap-2">
          <Badge tone="neutral">{method === 'pairing' ? 'Pairing Code' : 'QR Code'}</Badge>
          {state.status === 'connected' && <Badge tone="accent">{formatDuration(state.uptimeSec)} uptime</Badge>}
        </div>
      </div>
      {body}
    </div>
  );
}
