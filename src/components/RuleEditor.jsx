import { useState } from 'react';
import { ListOrdered, MessageSquare, Plus, Trash2, Wand2 } from 'lucide-react';

import { Badge, Button, Card, CardHeader, EmptyState, Field, Input, Modal, Notice, Select, Switch, Textarea } from './ui.jsx';

const TYPES = [
  { value: 'auto_reply', label: 'Auto Reply', icon: Wand2, hint: 'Balasan otomatis untuk semua pesan' },
  { value: 'keyword', label: 'Keyword Reply', icon: MessageSquare, hint: 'Balasan ketika kata kunci ditemukan' },
  { value: 'menu', label: 'Menu Interaktif', icon: ListOrdered, hint: 'Menu bernomor dengan beberapa pilihan' },
  { value: 'command', label: 'Custom Command', icon: Wand2, hint: 'Perintah kustom, mis. sound' },
];

const MATCH_TYPES = [
  { value: 'contains', label: 'Mengandung' },
  { value: 'exact', label: 'Sama persis' },
  { value: 'starts', label: 'Diawali' },
];

const EMPTY_FORM = {
  type: 'auto_reply',
  name: '',
  keyword: '',
  match_type: 'contains',
  reply: '',
  items: [],
  enabled: true,
};

export default function RuleEditor({ rules, onCreate, onToggle, onDelete, busy }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState('');

  const reset = () => {
    setForm(EMPTY_FORM);
    setError('');
  };

  const openCreate = () => {
    reset();
    setOpen(true);
  };

  const save = async () => {
    setError('');
    if (!form.name.trim()) {
      setError('Nama aturan wajib diisi.');
      return;
    }
    if ((form.type === 'keyword' || form.type === 'menu') && !form.keyword.trim()) {
      setError('Keyword wajib diisi untuk jenis aturan ini.');
      return;
    }
    if (form.type === 'command' && !/^[a-z0-9_-]+$/.test(form.keyword.trim())) {
      setError('Nama perintah hanya boleh huruf kecil, angka, - dan _ (tanpa prefix).');
      return;
    }
    if (form.type !== 'menu' && !form.reply.trim()) {
      setError('Balasan wajib diisi.');
      return;
    }
    if (form.type === 'menu' && form.items.length === 0) {
      setError('Menu butuh minimal satu pilihan.');
      return;
    }

    const payload = {
      ...form,
      name: form.name.trim(),
      keyword: form.type === 'auto_reply' ? '' : form.keyword.trim(),
      reply: form.type === 'menu' ? '' : form.reply.trim(),
    };

    try {
      await onCreate(payload);
      setOpen(false);
      reset();
    } catch (err) {
      setError(err.message || 'Gagal menyimpan aturan.');
    }
  };

  const setItem = (index, patch) => {
    setForm((f) => ({
      ...f,
      items: f.items.map((it, i) => (i === index ? { ...it, ...patch } : it)),
    }));
  };

  return (
    <>
      <Card className="overflow-hidden">
        <CardHeader
          title="Aturan No-Code"
          description="Auto reply, keyword reply, menu interaktif, dan perintah kustom."
          icon={Wand2}
          actions={
            <Button size="sm" variant="primary" icon={Plus} onClick={openCreate}>
              Tambah Aturan
            </Button>
          }
        />

        {rules.length === 0 ? (
          <EmptyState
            icon={Wand2}
            title="Belum ada aturan"
            description="Tambahkan auto reply atau keyword reply agar bot mulai merespons pesan."
            action={
              <Button variant="primary" icon={Plus} onClick={openCreate}>
                Tambah aturan pertama
              </Button>
            }
          />
        ) : (
          <div className="divide-y divide-line">
            {rules.map((rule) => {
              const type = TYPES.find((t) => t.value === rule.type) || TYPES[0];
              const Icon = type.icon;
              return (
                <div key={rule.id} className="flex flex-wrap items-start gap-3 px-4 py-3.5">
                  <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-line bg-raised">
                    <Icon className="h-3.5 w-3.5 text-muted" aria-hidden />
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate text-[13px] font-medium text-fg">{rule.name || type.label}</p>
                      <Badge tone="neutral">{type.label}</Badge>
                      {rule.keyword && (
                        <Badge mono tone="accent">
                          {rule.type === 'command' ? '!' + rule.keyword : rule.keyword}
                        </Badge>
                      )}
                      {!rule.enabled && <Badge tone="warn">Nonaktif</Badge>}
                    </div>
                    {rule.reply && (
                      <p className="mt-1 line-clamp-2 max-w-xl text-xs leading-relaxed text-muted">{rule.reply}</p>
                    )}
                    {rule.items && rule.items.length > 0 && (
                      <ol className="mt-1.5 space-y-0.5">
                        {rule.items.map((it, i) => (
                          <li key={i} className="truncate font-mono text-2xs text-subtle">
                            {i + 1}. {it.label}
                          </li>
                        ))}
                      </ol>
                    )}
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <Switch
                      id={'rule-' + rule.id}
                      checked={!!rule.enabled}
                      onChange={() => onToggle(rule.id)}
                      label={rule.name || type.label}
                      disabled={busy === 'toggle-' + rule.id}
                    />
                    <Button
                      size="xs"
                      variant="danger"
                      icon={Trash2}
                      onClick={() => onDelete(rule.id)}
                      loading={busy === 'delete-' + rule.id}
                    >
                      <span className="sr-only">Hapus aturan</span>
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Aturan baru"
        description="Konfigurasi balasan bot tanpa menulis kode."
        size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Batal
            </Button>
            <Button variant="primary" onClick={save}>
              Simpan aturan
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          {error && <Notice tone="danger" title="Tidak dapat menyimpan">{error}</Notice>}

          <div>
            <p className="label mb-2">Jenis aturan</p>
            <div className="grid gap-2 sm:grid-cols-2">
              {TYPES.map((t) => {
                const active = form.type === t.value;
                return (
                  <button
                    key={t.value}
                    type="button"
                    onClick={() => setForm({ ...form, type: t.value })}
                    className={
                      'flex items-start gap-2.5 rounded-lg border p-3 text-left transition-colors ' +
                      (active ? 'border-accent/50 bg-accent/5' : 'border-line bg-raised hover:border-line-strong')
                    }
                  >
                    <t.icon className={'mt-0.5 h-4 w-4 shrink-0 ' + (active ? 'text-accent' : 'text-subtle')} aria-hidden />
                    <span className="min-w-0">
                      <span className="block text-[13px] font-medium text-fg">{t.label}</span>
                      <span className="mt-0.5 block text-2xs leading-relaxed text-subtle">{t.hint}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <Field label="Nama aturan" htmlFor="rule-name">
            <Input
              id="rule-name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Contoh: Balasan status pesanan"
              maxLength={80}
            />
          </Field>

          {(form.type === 'keyword' || form.type === 'menu' || form.type === 'command') && (
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label={form.type === 'command' ? 'Nama perintah' : 'Keyword'}
                htmlFor="rule-keyword"
                hint={form.type === 'command' ? 'tanpa prefix !' : undefined}
              >
                <Input
                  id="rule-keyword"
                  value={form.keyword}
                  onChange={(e) => setForm({ ...form, keyword: e.target.value })}
                  placeholder={form.type === 'command' ? 'sound' : 'status'}
                  className="font-mono"
                  maxLength={100}
                />
              </Field>
              {form.type !== 'command' && (
                <Field label="Jenis pencocokan" htmlFor="rule-match">
                  <Select id="rule-match" value={form.match_type} onChange={(e) => setForm({ ...form, match_type: e.target.value })}>
                    {MATCH_TYPES.map((m) => (
                      <option key={m.value} value={m.value}>
                        {m.label}
                      </option>
                    ))}
                  </Select>
                </Field>
              )}
            </div>
          )}

          {form.type === 'menu' ? (
            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="label">Pilihan menu</span>
                <Button
                  size="xs"
                  variant="secondary"
                  icon={Plus}
                  onClick={() => setForm({ ...form, items: [...form.items, { label: '', reply: '' }] })}
                >
                  Tambah
                </Button>
              </div>
              <div className="space-y-2">
                {form.items.map((item, i) => (
                  <div key={i} className="rounded-lg border border-line bg-raised p-3">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="font-mono text-2xs text-subtle">{i + 1}.</span>
                      <button
                        type="button"
                        onClick={() => setForm({ ...form, items: form.items.filter((_, x) => x !== i) })}
                        aria-label={'Hapus pilihan ' + (i + 1)}
                        className="text-subtle transition-colors hover:text-danger"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden />
                      </button>
                    </div>
                    <div className="space-y-2">
                      <Input
                        value={item.label}
                        onChange={(e) => setItem(i, { label: e.target.value })}
                        placeholder="Judul pilihan"
                        maxLength={80}
                      />
                      <Textarea
                        rows={2}
                        value={item.reply}
                        onChange={(e) => setItem(i, { reply: e.target.value })}
                        placeholder="Balasan untuk pilihan ini"
                        maxLength={2000}
                      />
                    </div>
                  </div>
                ))}
                {form.items.length === 0 && (
                  <p className="rounded-lg border border-dashed border-line px-3 py-4 text-center text-xs text-subtle">
                    Belum ada pilihan menu.
                  </p>
                )}
              </div>
            </div>
          ) : (
            <Field label="Balasan" htmlFor="rule-reply" hint="maks 2000 karakter">
              <Textarea
                id="rule-reply"
                rows={4}
                value={form.reply}
                onChange={(e) => setForm({ ...form, reply: e.target.value })}
                placeholder="Balasan yang dikirim bot. Varian: {{nama}}, {{now}}, {{bot}}"
                maxLength={2000}
              />
            </Field>
          )}

          <div className="rounded-lg border border-line bg-raised px-3.5 py-3">
            <Switch
              checked={form.enabled}
              onChange={(v) => setForm({ ...form, enabled: v })}
              label="Aktifkan aturan ini"
              description="Aturan nonaktif akan diabaikan saat bot memproses pesan."
            />
          </div>
        </div>
      </Modal>
    </>
  );
}
