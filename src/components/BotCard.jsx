import { useState } from 'react';
import {
  Bot,
  Copy,
  Pencil,
  Play,
  RefreshCw,
  RotateCw,
  Square,
  Trash2,
} from 'lucide-react';

import ConnectionPanel from './ConnectionPanel.jsx';
import { Badge, Button, Field, Input, Modal, StatusDot, Textarea } from './ui.jsx';
import { formatDuration, formatNumber } from '../lib/format.js';

export default function BotCard({ bot, busy, onAction, onUpdate, onDelete }) {
  const [editing, setEditing] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [name, setName] = useState(bot.name);
  const [description, setDescription] = useState(bot.description || '');

  const status = bot.state?.status || 'stopped';
  const running = status === 'connected' || status === 'connecting';

  const save = async () => {
    await onUpdate(bot.id, { name, description });
    setEditing(false);
  };

  return (
    <div className="rounded-card border border-line bg-surface">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line px-4 py-3.5">
        <div className="flex min-w-0 items-start gap-3">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-line bg-raised">
            <Bot className="h-4 w-4 text-muted" aria-hidden />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="truncate text-sm font-semibold tracking-tight text-fg">{bot.name}</h3>
              <StatusDot status={status} label={status} />
              <Badge mono>#{bot.id}</Badge>
            </div>
            <p className="mt-1 truncate font-mono text-2xs text-subtle">{bot.phone}</p>
            {bot.description && <p className="mt-1.5 line-clamp-2 max-w-md text-xs leading-relaxed text-muted">{bot.description}</p>}
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-1.5">
          <Button
            size="xs"
            variant="secondary"
            icon={Play}
            disabled={running}
            loading={busy === 'start'}
            onClick={() => onAction(bot.id, 'start')}
            title="Start bot"
          >
            Start
          </Button>
          <Button
            size="xs"
            variant="secondary"
            icon={Square}
            disabled={status === 'stopped'}
            loading={busy === 'stop'}
            onClick={() => onAction(bot.id, 'stop')}
            title="Stop bot"
          >
            Stop
          </Button>
          <Button
            size="xs"
            variant="secondary"
            icon={RotateCw}
            loading={busy === 'restart'}
            onClick={() => onAction(bot.id, 'restart')}
            title="Restart bot"
          >
            Restart
          </Button>
          <Button
            size="xs"
            variant="secondary"
            icon={RefreshCw}
            loading={busy === 'reconnect'}
            onClick={() => onAction(bot.id, 'reconnect')}
            title="Reconnect bot"
          >
            Reconnect
          </Button>
          <Button size="xs" variant="ghost" icon={Pencil} onClick={() => setEditing(true)} title="Ubah bot">
            <span className="sr-only">Ubah</span>
          </Button>
          <Button size="xs" variant="danger" icon={Trash2} onClick={() => setConfirming(true)} title="Hapus bot">
            <span className="sr-only">Hapus</span>
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 divide-x divide-line border-b border-line sm:grid-cols-4">
        <div className="px-4 py-2.5">
          <p className="label">Pesan masuk</p>
          <p className="num mt-1 text-sm text-fg">{formatNumber(bot.msg_in)}</p>
        </div>
        <div className="px-4 py-2.5">
          <p className="label">Pesan keluar</p>
          <p className="num mt-1 text-sm text-fg">{formatNumber(bot.msg_out)}</p>
        </div>
        <div className="px-4 py-2.5">
          <p className="label">Uptime</p>
          <p className="num mt-1 text-sm text-fg">{formatDuration(bot.state?.uptimeSec)}</p>
        </div>
        <div className="px-4 py-2.5">
          <p className="label">Metode</p>
          <p className="mt-1 text-sm text-fg">{bot.method === 'pairing' ? 'Pairing Code' : 'QR Code'}</p>
        </div>
      </div>

      <div className="p-4">
        <ConnectionPanel bot={bot} busy={busy} onAction={(action) => onAction(bot.id, action)} />
      </div>

      <Modal
        open={editing}
        onClose={() => setEditing(false)}
        title="Ubah bot"
        description="Nama dan deskripsi yang tampil di dashboard."
        footer={
          <>
            <Button variant="ghost" onClick={() => setEditing(false)}>
              Batal
            </Button>
            <Button variant="primary" onClick={save} disabled={!name.trim()}>
              Simpan
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Field label="Nama bot" htmlFor={`name-${bot.id}`}>
            <Input id={`name-${bot.id}`} value={name} onChange={(e) => setName(e.target.value)} maxLength={60} />
          </Field>
          <Field label="Deskripsi" htmlFor={`desc-${bot.id}`}>
            <Textarea id={`desc-${bot.id}`} value={description} onChange={(e) => setDescription(e.target.value)} maxLength={300} />
          </Field>
          <Field label="Nomor WhatsApp" hint="Tidak dapat diubah">
            <Input value={bot.phone} disabled readOnly className="font-mono" />
          </Field>
        </div>
      </Modal>

      <Modal
        open={confirming}
        onClose={() => setConfirming(false)}
        title="Hapus bot"
        description="Session, aturan, dan kode kustom bot ini akan dihapus permanen dari server."
        footer={
          <>
            <Button variant="ghost" onClick={() => setConfirming(false)}>
              Batal
            </Button>
            <Button variant="danger" icon={Trash2} onClick={() => { setConfirming(false); onDelete(bot.id); }}>
              Hapus bot
            </Button>
          </>
        }
      >
        <p className="text-xs leading-relaxed text-muted">
          Bot <span className="font-mono text-fg">{bot.name}</span> ({bot.phone}) akan dihapus beserta session Baileys-nya.
          Tindakan ini tidak dapat dibatalkan.
        </p>
      </Modal>
    </div>
  );
}
