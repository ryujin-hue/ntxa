import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  Bot,
  Boxes,
  CircleSlash,
  Server,
} from 'lucide-react';

import BackendNotice from '../components/BackendNotice.jsx';
import MetricCard from '../components/MetricCard.jsx';
import LogTerminal from '../components/LogTerminal.jsx';
import { Badge, Card, CardHeader, EmptyState, StatusDot } from '../components/ui.jsx';
import { api } from '../services/api.js';
import { useBackend } from '../lib/backend.js';
import { formatDuration, formatNumber, relativeTime } from '../lib/format.js';

function Skeleton({ className = '' }) {
  return <div className={`animate-pulse rounded-md bg-raised ${className}`} />;
}

export default function Dashboard() {
  const backend = useBackend();
  const [stats, setStats] = useState(null);
  const [bots, setBots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    try {
      const [s, b] = await Promise.all([api.stats(), api.bots()]);
      setStats(s);
      setBots(Array.isArray(b) ? b : []);
      setError(null);
    } catch (err) {
      setError(err);
      setStats(null);
      setBots([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    const t = setInterval(load, 15000);
    return () => clearInterval(t);
  }, [load]);

  const activeBots = bots.filter((b) => b.state?.status === 'connected');
  const offlineBots = bots.filter((b) => b.state?.status !== 'connected');

  if (error && backend.isDown) {
    return (
      <BackendNotice
        configured={backend.configured}
        error={backend.error || error}
        onRetry={backend.refresh}
        checking={backend.checking}
      />
    );
  }

  return (
    <div className="space-y-5">
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="rounded-card border border-line bg-surface p-4">
              <Skeleton className="h-3 w-20" />
              <Skeleton className="mt-3 h-7 w-14" />
            </div>
          ))
        ) : (
          <>
            <MetricCard
              label="Total Bots"
              value={formatNumber(stats?.totalBots ?? 0)}
              icon={Bot}
              hint={`${activeBots.length} aktif · ${offlineBots.length} offline`}
            />
            <MetricCard
              label="Aktif / Offline"
              value={`${stats?.activeBots ?? 0} / ${stats?.offlineBots ?? 0}`}
              icon={Activity}
              tone={(stats?.activeBots ?? 0) > 0 ? 'accent' : 'warn'}
              hint="Status session WhatsApp"
            />
            <MetricCard
              label="Pesan Masuk"
              value={formatNumber(stats?.messagesIn ?? 0)}
              icon={ArrowDownRight}
              hint="Sepanjang waktu"
            />
            <MetricCard
              label="Pesan Keluar"
              value={formatNumber(stats?.messagesOut ?? 0)}
              icon={ArrowUpRight}
              hint="Sepanjang waktu"
            />
          </>
        )}
      </section>

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <MetricCard label="Stiker Hari Ini" value={formatNumber(stats?.stickersToday ?? 0)} icon={Boxes} hint="Audio + non-audio" />
        <MetricCard label="Bot Eksternal" value={formatNumber(stats?.externalTotal ?? 0)} icon={Server} hint="Diunggah dari .zip" />
        <MetricCard label="Sedang Diproses" value={formatNumber(stats?.externalRunning ?? 0)} icon={Activity} hint="Bot eksternal aktif" />
        <MetricCard
          label="Tidak Aktif"
          value={formatNumber(offlineBots.length)}
          icon={CircleSlash}
          tone={offlineBots.length ? 'warn' : 'neutral'}
          hint="Perlu tindakan"
        />
      </section>

      <div className="grid gap-4 lg:grid-cols-[1fr_360px]">
        <Card className="flex min-h-0 flex-col overflow-hidden">
          <CardHeader
            title="Log Realtime"
            description="Aliran event Socket.IO dari backend NTXA."
            icon={Activity}
            actions={
              <Link to="/bots" className="text-xs font-medium text-muted transition-colors hover:text-fg">
                Kelola bot
              </Link>
            }
          />
          <LogTerminal bots={bots} compact />
        </Card>

        <Card className="overflow-hidden">
          <CardHeader title="Status Bot" description="Kondisi session per bot." icon={Bot} />
          <div className="divide-y divide-line">
            {bots.length === 0 && !loading ? (
              <EmptyState
                icon={Bot}
                title="Tiada bot"
                description="Belum ada bot dikemas kini daripada backend. Sambungkan session WhatsApp untuk bermula."
              />
            ) : (
              bots.map((b) => (
                <div key={b.id} className="flex items-center justify-between gap-3 px-4 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-medium text-fg">{b.name}</p>
                    <p className="mt-0.5 truncate font-mono text-2xs text-subtle">{b.phone}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <StatusDot status={b.state?.status} label={b.state?.status} />
                    {b.state?.status === 'connected' && (
                      <Badge mono>{formatDuration(b.state?.uptimeSec)}</Badge>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
          <div className="border-t border-line px-4 py-2.5">
            <p className="text-2xs text-subtle">Terakhir disegarkan {relativeTime(new Date().toISOString())}</p>
          </div>
        </Card>
      </div>
    </div>
  );
}
