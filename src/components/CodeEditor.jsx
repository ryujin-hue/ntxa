import { useRef, useState } from 'react';
import { Play, Save, Upload } from 'lucide-react';

import { Button, Field, Notice, Select, Switch, Textarea } from './ui.jsx';

const PLACEHOLDER = [
  'module.exports = async (msg, bot) => {',
  "  if (msg.body === 'ping') return bot.reply('pong');",
  '  return null;',
  '};',
].join('\n');

export default function CodeEditor({ code, onSave, onTest, busy }) {
  const [source, setSource] = useState(code && code.code ? code.code : '');
  const [enabled, setEnabled] = useState(!!(code && code.enabled));
  const [mode, setMode] = useState((code && code.mode) || 'first');
  const [result, setResult] = useState(null);
  const fileRef = useRef(null);

  const handleFile = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setSource(String(reader.result || ''));
    reader.readAsText(file);
  };

  const runTest = async () => {
    setResult(null);
    const res = await onTest({ code: source, enabled, mode });
    setResult(res);
  };

  const sizeKb = (new Blob([source]).size / 1024).toFixed(1);

  return (
    <div className="space-y-4 p-4 sm:p-5">
      <Notice tone="neutral" title="Kode kustom per bot">
        Handler berjalan pada runner terisolasi dengan izin minimal. Maksimal 200 KB per bot.
      </Notice>

      <Field label="Kode handler (.js)" htmlFor="code-src" hint={sizeKb + ' KB'}>
        <Textarea
          id="code-src"
          rows={16}
          value={source}
          onChange={(e) => setSource(e.target.value)}
          spellCheck={false}
          className="text-[12px] leading-relaxed"
          placeholder={PLACEHOLDER}
        />
      </Field>

      <div className="flex flex-wrap items-center gap-2">
        <input
          ref={fileRef}
          type="file"
          accept=".js,text/javascript,application/javascript"
          className="hidden"
          onChange={(e) => {
            handleFile(e.target.files && e.target.files[0]);
            e.target.value = '';
          }}
        />
        <Button size="sm" variant="secondary" icon={Upload} onClick={() => fileRef.current && fileRef.current.click()}>
          Unggah .js
        </Button>
        <Button
          size="sm"
          variant="secondary"
          icon={Save}
          loading={busy === 'save'}
          onClick={() => onSave({ code: source, enabled, mode })}
        >
          Simpan
        </Button>
        <Button size="sm" variant="secondary" icon={Play} loading={busy === 'test'} onClick={runTest}>
          Uji kode
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-lg border border-line bg-raised px-3.5 py-3">
          <Switch
            checked={enabled}
            onChange={setEnabled}
            label="Aktifkan kode kustom"
            description="Runner dimuat ulang otomatis setiap kali kode disimpan."
          />
        </div>
        <Field label="Mode eksekusi" htmlFor="code-mode">
          <Select id="code-mode" value={mode} onChange={(e) => setMode(e.target.value)}>
            <option value="first">first - kode pertama yang mengembalikan balasan dieksekusi</option>
            <option value="all">all - semua handler dijalankan berurutan</option>
          </Select>
        </Field>
      </div>

      {result && (
        <div
          className={
            'rounded-lg border px-3.5 py-3 ' +
            (result.ok ? 'border-accent/30 bg-accent/5' : 'border-red-500/30 bg-red-500/5')
          }
        >
          <p className={'text-xs font-medium ' + (result.ok ? 'text-accent' : 'text-red-500')}>
            {result.ok ? 'Uji berhasil' : 'Uji gagal'}
          </p>
          <p className="mt-1 font-mono text-2xs leading-relaxed text-muted">{result.output || result.error}</p>
        </div>
      )}
    </div>
  );
}
