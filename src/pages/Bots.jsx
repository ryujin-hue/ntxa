import { useCallback, useEffect, useState } from 'react';
import { Bot, Plus, QrCode, KeyRound } from 'lucide-react';

import BackendNotice from '../components/BackendNotice.jsx';
import BotCard from '../components/BotCard.jsx';
import { Button, Card, EmptyState, Field, Input, Modal, Notice, Textarea } from '../components/ui.jsx';
import { api } from '../services/api.js';
import { useBackend } from '../lib/backend.js';
import { toast } from '../lib/toast.js';

export default function Bots() {
  const backend = useBackend();
  const [bots, setBots] = useState([]);
  const [loadError, setLoadError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(null);
  const [creating, setCreating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ name: '', phone: '', description: '', method: 'qr' });
  const [formError, setFormError] = useState('');

  const load = useCallback(async () => {
    try {
      const data = await api.bots();
      setBots(Array.isArray(data) ? data : []);
      setLoadError(null);
    } catch (err) {
      setLoadError(err);
      setBots([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleAction = async (id, action) => {
    setBusy(action);
    try {
      await api.botAction(id, action);
      toast(`Perintah "${action}" diterima server.`, 'success');
      await load();
    } catch (err) {
      toast(err.message || `Gagal menjalankan "${action}".`, 'error');
    } finally {
      setBusy(null);
    }
  };

  const handleUpdate = async (id, payload) => {
    try {
      await api.updateBot(id, payload);
      toast('Perubahan bot disimpan.', 'success');
      await load();
    } catch (err) {
      toast(err.message || 'Gagal menyimpan perubahan.', 'error');
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.deleteBot(id);
      toast('Bot dihapus.', 'success');
      await load();
    } catch (err) {
      toast(err.message || 'Gagal menghapus bot.', 'error');
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    setFormError('');
    const phone = form.phone.replace(/D/g, '');
    if (!form.name.trim()) {
      setFormError('Nama bot wajib diisi.');
      return;
    }
    if (phone.length < 8 || phone.length > 15) {
      setFormError('Nomor WhatsApp tidak valid. Contoh: 6281234567890 (tanpa 0 di depan).');
      return;
    }
    setSaving(true);
    try {
      await api.createBot({ name: form.name.trim(), phone, description: form.description.trim(), method: form.method });
      toast(`Bot "${form.name.trim()}" dibuat.`, 'success');
      setCreating(false);
      setForm({ name: '', phone: '', description: '', method: 'qr' });
      await load();
    } catch (err) {
      setFormError(err.message || 'Gagal membuat bot.');
    } finally {
      setSaving(false);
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

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs text-muted">
            {loading ? 'Memuat…' : `${bots.length} bot terdaftar · satu nomor = satu session`}
          </p>
        </div>
        <Button variant="primary" icon={Plus} onClick={() => setCreating(true)}>
          Bot Baru
        </Button>
      </div>

      {bots.length === 0 && !loading ? (
        <Card>
          <EmptyState
            icon={Bot}
            title="Belum ada bot"
            description="Buat bot pertama dan pindai QR code atau gunakan pairing code untuk menautkan nomor WhatsApp."
            action={
              <Button variant="primary" icon={Plus} onClick={() => setCreating(true)}>
                Buat bot pertama
              </Button>
            }
          />
        </Card>
      ) : (
        <div className="space-y-4">
          {bots.map((bot) => (
            <BotCard
              key={bot.id}
              bot={bot}
              busy={busy}
              onAction={handleAction}
              onUpdate={handleUpdate}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      <Modal
        open={creating}
        onClose={() => setCreating(false)}
        title="Bot baru"
        description="Satu nomor WhatsApp hanya boleh dipakai satu bot."
        size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => setCreating(false)}>
              Batal
            </Button>
            <Button variant="primary" onClick={submit} loading={saving}>
              Buat & sambungkan
            </Button>
          </>
        }
      >
        <form onSubmit={submit} className="space-y-4">
          {formError && <Notice tone="danger" title="Tidak dapat membuat bot">{formError}</Notice>}

          <Field label="Nama bot" htmlFor="new-name">
            <Input
              id="new-name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Contoh: Toko Utama"
              maxLength={60}
              autoFocus
            />
          </Field>

          <Field label="Nomor WhatsApp" htmlFor="new-phone" hint="Kode negara tanpa 0">
            <Input
              id="new-phone"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="6281234567890"
              className="font-mono"
              inputMode="numeric"
            />
          </Field>

          <Field label="Deskripsi" htmlFor="new-desc">
            <Textarea
              id="new-desc"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Fungsi bot, cakupan grup, atau catatan internal."
              maxLength={300}
              rows={3}
            />
          </Field>

          <div>
            <p className="label mb-2">Metode koneksi</p>
            <div className="grid gap-2 sm:grid-cols-2">
              {[
                { value: 'qr', label: 'QR Code', icon: QrCode, hint: 'Pindai dari ponsel lain atau lewat galeri.' },
                { value: 'pairing', label: 'Pairing Code', icon: KeyRound, hint: 'Masukkan kode 8 digit di ponsel.' },
              ].map((opt) => {
                const active = form.method === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setForm({ ...form, method: opt.value })}
                    className={`flex items-start gap-3 rounded-lg border p-3 text-left transition-colors
                      ${active ? 'border-accent/50 bg-accent/5' : 'border-line bg-raised hover:border-line-strong'}`}
                  >
                    <opt.icon className={`mt-0.5 h-4 w-4 shrink-0 ${active ? 'text-accent' : 'text-subtle'}`} aria-hidden />
                    <span className="min-w-0">
                      <span className="block text-[13px] font-medium text-fg">{opt.label}</span>
                      <span className="mt-0.5 block text-xs leading-relaxed text-muted">{opt.hint}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
}
