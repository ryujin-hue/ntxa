import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDownToLine, Pause, Play, Trash2 } from 'lucide-react';

import { api } from '../services/api.js';
import { onRealtimeLog } from '../services/socket.js';
import { useBackend } from '../lib/backend.js';
import { formatClock } from '../lib/format.js';
import { toast } from '../lib/toast.js';
import { Button, Select } from './ui.jsx';

const LEVELS = [
  { value: 'all', label: 'Semua level' },
  { value: 'info', label: 'Info' },
  { value: 'success', label: 'Success' },
  { value: 'warn', label: 'Warn' },
  { value: 'error', label: 'Error' },
  { value: 'in', label: 'Pesan masuk' },
  { value: 'out', label: 'Pesan keluar' },
];

const LEVEL_CLASS = {
  info: 'text-muted',
  success: 'text-accent',
  warn: 'text-amber-500',
  error: 'text-red-500',
  in: 'text-sky-400',
  out: 'text-subtle',
};

export default function LogTerminal({ bots = [], compact = false }) {
  const backend = useBackend();
  const [rows, setRows] = useState([]);
  const [scope, setScope] = useState('all');
  const [level, setLevel] = useState('all');
  const [paused, setPaused] = useState(false);
  const [autoScroll, setAutoScroll] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const bottomRef = useRef(null);
  const pausedRef = useRef(false);
  pausedRef.current = paused;

  useEffect(() => {
    let active = true;
    setRows([]);
    setLoadError(null);
    if (!backend.configured) return undefined;

    api
      .logs({ limit: 200 })
      .then((data) => {
        if (active && Array.isArray(data)) setRows(data);
      })
      .catch((err) => {
        if (active) setLoadError(err);
      });

    return () => {
      active = false;
    };
  }, [backend.configured, backend.url]);

  useEffect(
    () =>
      onRealtimeLog((row) => {
        if (!row || pausedRef.current) return;
        setRows((prev) => [row, ...prev].slice(0, 500));
      }),
    [],
  );

  useEffect(() => {
    if (autoScroll) bottomRef.current?.scrollIntoView({ block: 'end' });
  }, [rows, autoScroll]);

  const filtered = useMemo(
    () =>
      rows.filter((r) => {
        if (scope !== 'all') {
          if (scope === 'system') {
            if (r.scope !== 'system') return false;
          } else if (!String(r.scope).startsWith(scope)) return false;
        }
        if (level !== 'all' && r.level !== level) return false;
        return true;
      }),
    [rows, scope, level],
  );

  const handleClear = async () => {
    try {
      await api.clearLogs();
      setRows([]);
      toast('Log dibersihkan.', 'success');
    } catch (err) {
      toast(err.message || 'Gagal membersihkan log.', 'error');
    }
  };

  const disconnected = !backend.configured;

  return (
    <div className="flex min-h-0 flex-col">
      <div className="flex flex-wrap items-center gap-2 border-b border-line px-4 py-2.5">
        <Select
          value={scope}
          onChange={(e) => setScope(e.target.value)}
          disabled={disconnected}
          className="h-8 w-auto min-w-[150px] py-0 text-xs"
        >
          <option value="all">Semua bot</option>
          <option value="system">Sistem</option>
          {bots.map((b) => (
            <option key={b.id} value={`bot:${b.id}`}>
              {b.name}
            </option>
          ))}
        </Select>

        <Select
          value={level}
          onChange={(e) => setLevel(e.target.value)}
          disabled={disconnected}
          className="h-8 w-auto min-w-[130px] py-0 text-xs"
        >
          {LEVELS.map((l) => (
            <option key={l.value} value={l.value}>
              {l.label}
            </option>
          ))}
        </Select>

        <div className="ml-auto flex items-center gap-2">
          <span className="font-mono text-2xs text-subtle">{filtered.length} baris</span>
          <Button
            size="xs"
            variant="ghost"
            icon={paused ? Play : Pause}
            onClick={() => setPaused((p) => !p)}
            title={paused ? 'Lanjutkan aliran log' : 'Jeda aliran log'}
          >
            {paused ? 'Lanjut' : 'Jeda'}
          </Button>
          <Button size="xs" variant="ghost" icon={ArrowDownToLine} onClick={() => setAutoScroll((v) => !v)}>
            Auto-scroll
          </Button>
          <Button size="xs" variant="ghost" icon={Trash2} onClick={handleClear} disabled={disconnected}>
            Bersihkan
          </Button>
        </div>
      </div>

      <div className={`min-h-0 flex-1 overflow-y-auto bg-canvas px-4 py-3 ${compact ? 'max-h-[320px]' : 'max-h-[520px]'}`}>
        {disconnected ? (
          <div className="flex h-full flex-col items-center justify-center px-4 py-10 text-center">
            <p className="font-mono text-xs text-amber-500">Backend tidak disambung</p>
            <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-subtle">
              Tiada log langsung tersedia. Tetapkan URL backend dalam halaman Settings untuk menyambungkan aliran
              Socket.IO.
            </p>
          </div>
        ) : loadError ? (
          <div className="flex h-full flex-col items-center justify-center px-4 py-10 text-center">
            <p className="font-mono text-xs text-red-500">Gagal memuat log</p>
            <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-subtle">{loadError.message}</p>
          </div>
        ) : filtered.length === 0 ? (
          <p className="py-8 text-center font-mono text-xs text-subtle">Tiada log untuk filter ini.</p>
        ) : (
          <div className="space-y-px font-mono text-[12px] leading-relaxed">
            {filtered.map((r) => (
              <div
                key={r.id ?? `${r.created_at}-${Math.random()}`}
                className="flex flex-wrap gap-x-3 gap-y-0.5 rounded px-1 py-0.5 hover:bg-raised/60 sm:flex-nowrap"
              >
                <span className="shrink-0 text-subtle">{formatClock(new Date(r.created_at))}</span>
                <span className={`w-12 shrink-0 uppercase sm:w-14 ${LEVEL_CLASS[r.level] || 'text-muted'}`}>{r.level}</span>
                <span className="hidden w-24 shrink-0 truncate text-subtle md:inline">{r.scope}</span>
                <span className="w-full min-w-0 basis-full break-words text-fg/90 sm:basis-0 sm:flex-1">{r.message}</span>
              </div>
            ))}
            <div ref={bottomRef} />
          </div>
        )}
      </div>
    </div>
  );
}
