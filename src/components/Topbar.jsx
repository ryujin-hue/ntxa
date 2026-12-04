import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Menu, Moon, Radio, Sun } from 'lucide-react';

import { onSocketStatus } from '../services/socket.js';

const TITLES = {
  '/': { title: 'Dashboard & Monitor', hint: 'Ringkasan bot, trafik pesan, dan log realtime.' },
  '/bots': { title: 'Create & Manage Bot', hint: 'Sambungkan session WhatsApp baru dan kendalikan bot.' },
  '/stickers': { title: 'Sticker Studio', hint: 'Hasilkan stiker audio dan non-audio siap kirim.' },
  '/groups': { title: 'Group & Management', hint: 'Kelola proteksi, broadcast, dan jam operasional grup.' },
  '/builder': { title: 'Bot Builder & Settings', hint: 'Susun aturan balasan, kode kustom, dan konfigurasi sistem.' },
};

export default function Topbar({ theme, onToggleTheme, onOpenMenu }) {
  const { pathname } = useLocation();
  const [connected, setConnected] = useState(false);

  useEffect(() => onSocketStatus(setConnected), []);

  const meta = TITLES[pathname] || { title: 'RaesyaCode', hint: '' };

  return (
    <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-line bg-canvas/85 px-4 backdrop-blur-md sm:px-6">
      <button
        type="button"
        onClick={onOpenMenu}
        aria-label="Buka menu"
        className="-ml-1 rounded-md p-1.5 text-muted transition-colors hover:bg-raised hover:text-fg lg:hidden"
      >
        <Menu className="h-5 w-5" aria-hidden />
      </button>

      <div className="min-w-0 flex-1">
        <h1 className="truncate text-sm font-semibold tracking-tight text-fg">{meta.title}</h1>
        <p className="hidden truncate text-xs text-subtle sm:block">{meta.hint}</p>
      </div>

      <span
        className="hidden items-center gap-1.5 rounded-md border border-line bg-surface px-2 py-1 md:inline-flex"
        title={connected ? 'Terhubung ke server realtime' : 'Realtime terputus — displaying log terakhir'}
      >
        <Radio className={`h-3 w-3 ${connected ? 'text-accent' : 'text-subtle'}`} aria-hidden />
        <span className="font-mono text-2xs uppercase tracking-wider text-muted">
          {connected ? 'live' : 'offline'}
        </span>
      </span>

      <button
        type="button"
        onClick={onToggleTheme}
        aria-label={theme === 'dark' ? 'Tukar ke tema cerah' : 'Tukar ke tema gelap'}
        className="rounded-md border border-line bg-surface p-1.5 text-muted transition-colors hover:border-line-strong hover:text-fg"
      >
        {theme === 'dark' ? <Sun className="h-4 w-4" aria-hidden /> : <Moon className="h-4 w-4" aria-hidden />}
      </button>
    </header>
  );
}
