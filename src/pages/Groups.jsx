import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Clock,
  Megaphone,
  Search,
  Send,
  ShieldCheck,
  Users,
} from 'lucide-react';

import BackendNotice from '../components/BackendNotice.jsx';
import RouteNotice from '../components/RouteNotice.jsx';
import { Badge, Button, Card, CardHeader, EmptyState, Field, Input, Modal, Notice, Select, Switch, Textarea } from '../components/ui.jsx';
import { api } from '../services/api.js';
import { useBackend } from '../lib/backend.js';
import { relativeTime } from '../lib/format.js';
import { toast } from '../lib/toast.js';

const TOGGLES = [
  { key: 'antiLink', label: 'Anti-Link' },
  { key: 'welcome', label: 'Welcome Message' },
  { key: 'sticker', label: 'Bot Stiker' },
  { key: 'blocklist', label: 'Blocklist' },
];

const DAYS = [
  { value: 1, label: 'Sen' },
  { value: 2, label: 'Sel' },
  { value: 3, label: 'Rab' },
  { value: 4, label: 'Kam' },
  { value: 5, label: 'Jum' },
  { value: 6, label: 'Sab' },
  { value: 0, label: 'Min' },
];

export default function Groups() {
  const backend = useBackend();
  const [groups, setGroups] = useState([]);
  const [loadError, setLoadError] = useState(null);
  const [bots, setBots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [botFilter, setBotFilter] = useState('all');
  const [busyId, setBusyId] = useState(null);
  const [broadcastOpen, setBroadcastOpen] = useState(false);
  const [hoursOpen, setHoursOpen] = useState(false);
  const [hours, setHours] = useState(null);
  const [savingHours, setSavingHours] = useState(false);
  const [form, setForm] = useState({ message: '', groupIds: [], mode: 'all' });
  const [sending, setSending] = useState(false);

  const load = useCallback(async () => {
    try {
      const [g, b] = await Promise.all([api.groups(), api.bots()]);
      setGroups(Array.isArray(g) ? g : []);
      setBots(Array.isArray(b) ? b : []);
      setLoadError(null);
    } catch (err) {
      setLoadError(err);
      setGroups([]);
      setBots([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return groups.filter((g) => {
      if (botFilter !== 'all' && String(g.botId) !== botFilter) return false;
      if (!q) return true;
      return (
        g.name.toLowerCase().includes(q) ||
        g.id.toLowerCase().includes(q)
      );
    });
  }, [groups, query, botFilter]);

  const toggle = async (group, key, value) => {
    setBusyId(group.id);
    setGroups((prev) => prev.map((g) => (g.id === group.id ? { ...g, [key]: value } : g)));
    try {
      await api.updateGroup(group.id, { [key]: value });
    } catch (err) {
      toast(err.message || 'Gagal menyimpan pengaturan grup.', 'error');
      await load();
    } finally {
      setBusyId(null);
    }
  };

  const openHours = async () => {
    const target = bots[0];
    if (!target) {
      toast('Belum ada bot untuk diatur jam operasionalnya.', 'warn');
      return;
    }
    try {
      const s = await api.settings(target.id);
      setHours({ ...s, botId: target.id });
      setHoursOpen(true);
    } catch (err) {
      toast(err.message || 'Gagal memuat pengaturan.', 'error');
    }
  };

  const saveHours = async () => {
    setSavingHours(true);
    try {
      await api.saveSettings(hours.botId, {
        prefix: hours.prefix,
        autoReplyCooldownMin: hours.autoReplyCooldownMin,
        hours: {
          enabled: hours.hours.enabled,
          timezone: hours.hours.timezone,
          days: hours.hours.days,
          start: hours.hours.start,
          end: hours.hours.end,
          closedMessage: hours.hours.closedMessage,
        },
        blocklist: hours.blocklist,
        group: hours.group,
      });
      toast('Jam operasional disimpan.', 'success');
      setHoursOpen(false);
    } catch (err) {
      toast(err.message || 'Gagal menyimpan pengaturan.', 'error');
    } finally {
      setSavingHours(false);
    }
  };

  const toggleDay = (day) => {
    setHours((h) => {
      const days = h.hours.days.includes(day)
        ? h.hours.days.filter((d) => d !== day)
        : [...h.hours.days, day];
      return { ...h, hours: { ...h.hours, days } };
    });
  };

  const openBroadcast = () => {
    setForm({ message: '', groupIds: groups.map((g) => g.id), mode: 'all' });
    setBroadcastOpen(true);
  };

  const toggleGroupSelection = (id) => {
    setForm((f) => ({
      ...f,
      groupIds: f.groupIds.includes(id) ? f.groupIds.filter((x) => x !== id) : [...f.groupIds, id],
    }));
  };

  const sendBroadcast = async () => {
    if (!form.message.trim() || form.groupIds.length === 0) return;

    // A single broadcast request belongs to exactly one WhatsApp bot session.
    // Split selected groups by their owning bot so every request includes botId.
    const selectedGroups = groups.filter((group) => form.groupIds.includes(group.id));
    const groupsByBot = new Map();
    for (const group of selectedGroups) {
      const botId = Number(group.botId);
      if (!Number.isInteger(botId) || botId < 1 || botId > 10000000) {
        toast(`Bot ID tidak valid untuk grup "${group.name}". Muat semula senarai grup.`, 'error');
        return;
      }
      if (!groupsByBot.has(botId)) groupsByBot.set(botId, []);
      groupsByBot.get(botId).push(group.id);
    }

    if (groupsByBot.size === 0) {
      toast('Tiada grup sah untuk dihantar.', 'error');
      return;
    }

    setSending(true);
    try {
      const results = await Promise.all(
        [...groupsByBot.entries()].map(([botId, groupIds]) =>
          api.broadcast({
            botId,
            message: form.message.trim(),
            groupIds,
            mode: form.mode,
          }),
        ),
      );
      const sent = results.reduce((total, result) => total + (Number(result?.sent) || 0), 0);
      const total = results.reduce((count, result) => count + (Number(result?.total) || 0), 0);
      toast(`Broadcast dikirim ke ${sent}/${total} grup.`, 'success');
      setBroadcastOpen(false);
    } catch (err) {
      toast(err.message || 'Gagal mengirim broadcast.', 'error');
    } finally {
      setSending(false);
    }
  };

  if (loadError && backend.isDown) {
    return (
      <BackendNotice
        configured={backend.configured}
        error={backend.error || loadError}
        onRetry={backend.refresh}
        checking={backend.checking}
      />
    );
  }

  if (loadError && loadError.status === 404) {
    return (
      <RouteNotice
        endpoint="GET /api/groups"
        title="Endpoint Senarai Grup Tidak Dibekalkan"
        description="Backend sedang berjalan tetapi tidak menyediakan endpoint senarai grup. Modul ini akan mula memaparkan data sebenar sebaik sahaja backend menambahkannya."
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-0 flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-subtle" aria-hidden />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari grup atau JID…"
            className="pl-8"
          />
        </div>
        <Select value={botFilter} onChange={(e) => setBotFilter(e.target.value)} className="h-9 w-auto min-w-[150px] py-0 text-xs">
          <option value="all">Semua bot</option>
          {bots.map((b) => (
            <option key={b.id} value={String(b.id)}>
              {b.name}
            </option>
          ))}
        </Select>
        <div className="ml-auto flex items-center gap-2">
          <Button size="sm" variant="secondary" icon={Clock} onClick={openHours}>
            Jam Operasional
          </Button>
          <Button size="sm" variant="primary" icon={Megaphone} onClick={openBroadcast}>
            Broadcast
          </Button>
        </div>
      </div>

      <Card className="overflow-hidden">
        <CardHeader
          title="Grup WhatsApp"
          description="Aktifkan proteksi dan fitur bot per grup. Perubahan berlaku segera."
          icon={Users}
          actions={<Badge mono>{filtered.length} grup</Badge>}
        />

        {loading ? (
          <div className="p-8 text-center font-mono text-xs text-subtle">Memuat daftar grup…</div>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={Users}
            title="Tiada grup"
            description="Tiada grup dikemas kini daripada backend. Grup akan muncul di sini selepas bot menyertai kumpulan WhatsApp."
          />
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden overflow-x-auto lg:block">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-line">
                    <th className="px-4 py-2.5 font-medium text-subtle">Grup</th>
                    <th className="px-4 py-2.5 font-medium text-subtle">Anggota</th>
                    {TOGGLES.map((t) => (
                      <th key={t.key} className="px-4 py-2.5 text-center font-medium text-subtle">
                        {t.label}
                      </th>
                    ))}
                    <th className="px-4 py-2.5 text-right font-medium text-subtle">Aktivitas</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {filtered.map((g) => (
                    <tr key={g.id} className="transition-colors hover:bg-raised/40">
                      <td className="px-4 py-3">
                        <p className="truncate text-[13px] font-medium text-fg">{g.name}</p>
                        <p className="mt-0.5 truncate font-mono text-2xs text-subtle">{g.id}</p>
                      </td>
                      <td className="num px-4 py-3 text-xs text-muted">{g.members?.toLocaleString('en-US') ?? '—'}</td>
                      {TOGGLES.map((t) => (
                        <td key={t.key} className="px-4 py-3">
                          <div className="flex justify-center">
                            <Switch
                              id={`${g.id}-${t.key}`}
                              checked={!!g[t.key]}
                              disabled={busyId === g.id}
                              onChange={(v) => toggle(g, t.key, v)}
                              label={t.label}
                              hideLabel
                            />
                          </div>
                        </td>
                      ))}
                      <td className="px-4 py-3 text-right font-mono text-2xs text-subtle">{relativeTime(g.lastActivity)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile cards */}
            <div className="divide-y divide-line lg:hidden">
              {filtered.map((g) => (
                <div key={g.id} className="px-4 py-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-medium text-fg">{g.name}</p>
                      <p className="mt-0.5 truncate font-mono text-2xs text-subtle">{g.id}</p>
                    </div>
                    <Badge mono>{g.members?.toLocaleString('en-US') ?? '—'}</Badge>
                  </div>
                  <div className="mt-3 space-y-2.5">
                    {TOGGLES.map((t) => (
                      <Switch
                        key={t.key}
                        id={`m-${g.id}-${t.key}`}
                        checked={!!g[t.key]}
                        disabled={busyId === g.id}
                        onChange={(v) => toggle(g, t.key, v)}
                        label={t.label}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </Card>

      {/* Broadcast modal */}
      <Modal
        open={broadcastOpen}
        onClose={() => setBroadcastOpen(false)}
        title="Broadcast / Tag All"
        description="Kirim pesan yang sama ke sekumpulan grup, atau tag seluruh anggota grup."
        size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => setBroadcastOpen(false)}>
              Batal
            </Button>
            <Button
              variant="primary"
              icon={Send}
              loading={sending}
              disabled={!form.message.trim() || form.groupIds.length === 0}
              onClick={sendBroadcast}
            >
              Kirim broadcast
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Field label="Mode pengiriman" htmlFor="bc-mode">
            <Select id="bc-mode" value={form.mode} onChange={(e) => setForm({ ...form, mode: e.target.value })}>
              <option value="all">Tag semua anggota di grup terpilih</option>
              <option value="mention">Sebut @username tertentu</option>
              <option value="broadcast">Broadcast tanpa tag (tanpa terlihat di grup)</option>
            </Select>
          </Field>

          <Field label="Pesan" htmlFor="bc-message">
            <Textarea
              id="bc-message"
              rows={4}
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              placeholder="Tulis pesan broadcast…"
              maxLength={1000}
            />
          </Field>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="label">Grup tujuan</span>
              <button
                type="button"
                onClick={() =>
                  setForm((f) => ({
                    ...f,
                    groupIds: f.groupIds.length === groups.length ? [] : groups.map((g) => g.id),
                  }))
                }
                className="text-2xs font-medium text-muted transition-colors hover:text-fg"
              >
                {form.groupIds.length === groups.length ? 'Kosongkan' : 'Pilih semua'}
              </button>
            </div>
            <div className="max-h-56 space-y-1 overflow-y-auto rounded-lg border border-line bg-raised p-1.5">
              {groups.map((g) => (
                <label
                  key={g.id}
                  className="flex cursor-pointer items-center gap-2.5 rounded-md px-2 py-1.5 transition-colors hover:bg-surface"
                >
                  <input
                    type="checkbox"
                    checked={form.groupIds.includes(g.id)}
                    onChange={() => toggleGroupSelection(g.id)}
                    className="h-3.5 w-3.5 shrink-0 accent-emerald-500"
                  />
                  <span className="min-w-0 flex-1 truncate text-xs text-fg">{g.name}</span>
                  <span className="num shrink-0 text-2xs text-subtle">{g.members?.toLocaleString('en-US') ?? '—'}</span>
                </label>
              ))}
            </div>
            <p className="mt-1.5 font-mono text-2xs text-subtle">{form.groupIds.length} grup dipilih</p>
          </div>
        </div>
      </Modal>

      {/* Operational hours modal */}
      <Modal
        open={hoursOpen}
        onClose={() => setHoursOpen(false)}
        title="Jam Operasional Bot"
        description="Bot hanya merespons di dalam rentang jam yang ditentukan."
        size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => setHoursOpen(false)}>
              Batal
            </Button>
            <Button variant="primary" onClick={saveHours} loading={savingHours}>
              Simpan
            </Button>
          </>
        }
      >
        {hours && (
          <div className="space-y-4">
            <div className="rounded-lg border border-line bg-raised px-3.5 py-3">
              <Switch
                checked={hours.hours.enabled}
                onChange={(v) => setHours({ ...hours, hours: { ...hours.hours, enabled: v } })}
                label="Aktifkan jam operasional"
                description="Bot otomatis berhenti merespons di luar jam yang dipilih."
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Mulai" htmlFor="h-start">
                <Input
                  id="h-start"
                  type="time"
                  value={hours.hours.start}
                  onChange={(e) => setHours({ ...hours, hours: { ...hours.hours, start: e.target.value } })}
                  className="font-mono"
                />
              </Field>
              <Field label="Selesai" htmlFor="h-end">
                <Input
                  id="h-end"
                  type="time"
                  value={hours.hours.end}
                  onChange={(e) => setHours({ ...hours, hours: { ...hours.hours, end: e.target.value } })}
                  className="font-mono"
                />
              </Field>
            </div>

            <Field label="Zona waktu" htmlFor="h-tz" hint="Contoh: Asia/Jakarta">
              <Input
                id="h-tz"
                value={hours.hours.timezone}
                onChange={(e) => setHours({ ...hours, hours: { ...hours.hours, timezone: e.target.value } })}
                placeholder="Asia/Jakarta"
                className="font-mono"
              />
            </Field>

            <div>
              <p className="label mb-2">Hari operasional</p>
              <div className="flex flex-wrap gap-1.5">
                {DAYS.map((d) => {
                  const active = hours.hours.days.includes(d.value);
                  return (
                    <button
                      key={d.value}
                      type="button"
                      onClick={() => toggleDay(d.value)}
                      className={`h-8 w-12 rounded-md border text-xs font-medium transition-colors
                        ${active ? 'border-accent/50 bg-accent/10 text-accent' : 'border-line bg-raised text-muted hover:text-fg'}`}
                    >
                      {d.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <Field label="Pesan di luar jam operasional" htmlFor="h-msg">
              <Textarea
                id="h-msg"
                rows={3}
                value={hours.hours.closedMessage}
                onChange={(e) => setHours({ ...hours, hours: { ...hours.hours, closedMessage: e.target.value } })}
                maxLength={1000}
              />
            </Field>

            <Notice tone="neutral" title="Prefix perintah">
              Prefix global bot saat ini <span className="font-mono text-fg">{hours.prefix}</span>, jeda auto reply{' '}
              <span className="font-mono text-fg">{hours.autoReplyCooldownMin}</span> menit.
            </Notice>
          </div>
        )}
      </Modal>
    </div>
  );
}
