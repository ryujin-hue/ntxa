import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ArchiveRestore,
  Bot,
  Download,
  FileArchive,
  FileCode,
  RefreshCw,
  Save,
  Server,
  Upload,
} from 'lucide-react';

import BackendNotice from '../components/BackendNotice.jsx';
import CodeEditor from '../components/CodeEditor.jsx';
import RuleEditor from '../components/RuleEditor.jsx';
import {
  Badge,
  Button,
  Card,
  CardHeader,
  EmptyState,
  Field,
  Input,
  Notice,
  Select,
  Tabs,
} from '../components/ui.jsx';
import { api } from '../services/api.js';
import { useBackend } from '../lib/backend.js';
import { formatBytes, formatDuration } from '../lib/format.js';
import { toast } from '../lib/toast.js';

const TAB_IDS = ['rules', 'code', 'upload', 'settings'];

export default function Builder() {
  const backend = useBackend();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = TAB_IDS.includes(searchParams.get('tab')) ? searchParams.get('tab') : 'rules';
  const [tab, setTab] = useState(initialTab);
  const [urlInput, setUrlInput] = useState(backend.url);
  const [loadError, setLoadError] = useState(null);
  const [bots, setBots] = useState([]);
  const [botId, setBotId] = useState('');
  const [rules, setRules] = useState([]);
  const [code, setCode] = useState(null);
  const [busy, setBusy] = useState(null);
  const [info, setInfo] = useState(null);
  const [port, setPort] = useState('');
  const [savingPort, setSavingPort] = useState(false);
  const [zipFile, setZipFile] = useState(null);
  const [zipName, setZipName] = useState('');
  const [uploading, setUploading] = useState(false);
  const [external, setExternal] = useState([]);
  const [restoring, setRestoring] = useState(false);
  const [backupBusy, setBackupBusy] = useState(false);
  const zipRef = { current: null };
  const restoreRef = { current: null };

  const loadBots = useCallback(async () => {
    try {
      const data = await api.bots();
      const list = Array.isArray(data) ? data : [];
      setBots(list);
      setBotId((prev) => prev || (list[0] ? String(list[0].id) : ''));
      setLoadError(null);
    } catch (err) {
      setLoadError(err);
      setBots([]);
    }
  }, []);

  useEffect(() => {
    loadBots();
  }, [loadBots]);

  const loadRules = useCallback(async () => {
    if (!botId) return;
    try {
      const data = await api.rules(botId);
      setRules(Array.isArray(data) ? data : []);
    } catch {
      setRules([]);
    }
  }, [botId]);

  useEffect(() => {
    setUrlInput(backend.url);
  }, [backend.url]);

  const loadCode = useCallback(async () => {
    if (!botId) return;
    try {
      const data = await api.code(botId);
      setCode(data);
    } catch {
      setCode(null);
    }
  }, [botId]);

  const loadSystem = useCallback(async () => {
    try {
      const data = await api.systemInfo();
      setInfo(data);
      setPort(String(data && data.configuredPort ? data.configuredPort : 3000));
    } catch {
      setInfo(null);
    }
  }, []);

  const loadExternal = useCallback(async () => {
    try {
      const data = await api.external();
      setExternal(Array.isArray(data) ? data : []);
    } catch {
      setExternal([]);
    }
  }, []);

  useEffect(() => {
    loadRules();
  }, [loadRules]);

  useEffect(() => {
    loadCode();
  }, [loadCode]);

  useEffect(() => {
    loadSystem();
    loadExternal();
  }, [loadSystem, loadExternal]);

  const createRule = async (payload) => {
    await api.createRule(botId, payload);
    toast('Aturan dibuat.', 'success');
    await loadRules();
  };

  const toggleRule = async (ruleId) => {
    setBusy('toggle-' + ruleId);
    try {
      await api.toggleRule(botId, ruleId);
      await loadRules();
    } catch (err) {
      toast(err.message || 'Gagal mengubah status aturan.', 'error');
    } finally {
      setBusy(null);
    }
  };

  const deleteRule = async (ruleId) => {
    setBusy('delete-' + ruleId);
    try {
      await api.deleteRule(botId, ruleId);
      toast('Aturan dihapus.', 'success');
      await loadRules();
    } catch (err) {
      toast(err.message || 'Gagal menghapus aturan.', 'error');
    } finally {
      setBusy(null);
    }
  };

  const saveCode = async (payload) => {
    setBusy('save');
    try {
      await api.saveCode(botId, payload);
      toast('Kode kustom disimpan.', 'success');
      await loadCode();
    } catch (err) {
      toast(err.message || 'Gagal menyimpan kode.', 'error');
    } finally {
      setBusy(null);
    }
  };

  const testCode = async (payload) => {
    setBusy('test');
    try {
      const res = await api.testCode(botId, payload);
      return res || { ok: false, error: 'Tidak ada respons dari server.' };
    } catch (err) {
      return { ok: false, error: err.message };
    } finally {
      setBusy(null);
    }
  };

  const savePort = async () => {
    setSavingPort(true);
    try {
      await api.saveSystemSettings({ port: Number(port) });
      toast('Port disimpan. Restart server untuk menerapkan.', 'success');
      await loadSystem();
    } catch (err) {
      toast(err.message || 'Gagal menyimpan port.', 'error');
    } finally {
      setSavingPort(false);
    }
  };

  const downloadBackup = async () => {
    setBackupBusy(true);
    try {
      const data = await api.backup();
      if (typeof data === 'string' && data.startsWith('http')) {
        window.open(data, '_blank', 'noopener');
      } else {
        const blob = new Blob([data], { type: 'application/zip' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'ntxa-backup.zip';
        a.click();
        URL.revokeObjectURL(url);
      }
      toast('Backup diunduh.', 'success');
    } catch (err) {
      toast(err.message || 'Gagal membuat backup.', 'error');
    } finally {
      setBackupBusy(false);
    }
  };

  const restoreBackup = async (file) => {
    if (!file) return;
    setRestoring(true);
    try {
      await api.restore(file);
      toast('Backup siap diterapkan. Restart server untuk menyelesaikan restore.', 'success');
    } catch (err) {
      toast(err.message || 'Gagal memulihkan backup.', 'error');
    } finally {
      setRestoring(false);
    }
  };

  const uploadZip = async () => {
    if (!zipFile || !zipName.trim()) {
      toast('Pilih file ZIP dan isi nama project.', 'warn');
      return;
    }
    setUploading(true);
    try {
      const form = new FormData();
      form.append('file', zipFile);
      form.append('name', zipName.trim());
      await api.createExternal(form);
      toast('Bot eksternal berhasil dibuat dari arsip ZIP.', 'success');
      setZipFile(null);
      setZipName('');
      await loadExternal();
    } catch (err) {
      toast(err.message || 'Gagal mengunggah ZIP.', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleZip = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    setZipFile(file);
    if (!zipName.trim()) setZipName(file.name.replace(/\.zip$/i, ''));
    e.target.value = '';
  };

  const restart = async () => {
    try {
      await api.restart();
      toast('Perintah restart dikirim ke server.', 'success');
    } catch (err) {
      toast(err.message || 'Gagal me-restart server.', 'error');
    }
  };

  const tabs = [
    { value: 'rules', label: 'Bot Builder' },
    { value: 'code', label: 'Kode Kustom' },
    { value: 'upload', label: 'Upload Bot (.zip)' },
    { value: 'settings', label: 'Sistem & Backup' },
  ];

  useEffect(() => {
    const next = searchParams.get('tab');
    if (TAB_IDS.includes(next)) setTab(next);
  }, [searchParams]);

  const changeTab = (next) => {
    setTab(next);
    setSearchParams(next === 'rules' ? {} : { tab: next }, { replace: true });
  };

  const saveBackendUrl = async () => {
    try {
      await backend.saveUrl(urlInput);
      toast('URL backend disimpan dalam localStorage.', 'success');
      await loadBots();
      await loadSystem();
    } catch (err) {
      toast(err.message || 'Gagal menyimpan URL backend.', 'error');
    }
  };

  if (loadError && backend.isDown && tab !== 'settings') {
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
      <div className="flex flex-wrap items-center gap-2">
        <Select value={botId} onChange={(e) => setBotId(e.target.value)} className="h-9 w-auto min-w-[190px] py-0 text-xs">
          {bots.length === 0 && <option value="">Tidak ada bot</option>}
          {bots.map((b) => (
            <option key={b.id} value={String(b.id)}>
              {b.name} (#{b.id})
            </option>
          ))}
        </Select>
        {botId && <Badge mono>Bot #{botId}</Badge>}
      </div>

      <Tabs value={tab} onChange={changeTab} tabs={tabs} />

      {tab === 'rules' && (
        <RuleEditor rules={rules} onCreate={createRule} onToggle={toggleRule} onDelete={deleteRule} busy={busy} />
      )}

      {tab === 'code' && (
        <Card className="overflow-hidden">
          <CardHeader
            title="Kode Kustom"
            description="Unggah atau tulis handler JavaScript yang berjalan setelah aturan built-in."
            icon={FileCode}
          />
          {code ? (
            <CodeEditor code={code} onSave={saveCode} onTest={testCode} busy={busy} />
          ) : (
            <EmptyState icon={FileCode} title="Belum ada kode" description="Pilih bot lain untuk memuat kode kustomnya." />
          )}
        </Card>
      )}

      {tab === 'upload' && (
        <div className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader
              title="Upload Bot (.zip)"
              description="Arsip ZIP berisi project bot eksternal dengan package.json dan entry point."
              icon={FileArchive}
            />
            <div className="space-y-4 p-4 sm:p-5">
              <Field label="Nama project" htmlFor="zip-name">
                <Input
                  id="zip-name"
                  value={zipName}
                  onChange={(e) => setZipName(e.target.value)}
                  placeholder="Contoh: bot-reminder"
                  maxLength={60}
                />
              </Field>

              <div>
                <p className="label mb-1.5">Arsip ZIP</p>
                {zipFile ? (
                  <div className="flex items-center gap-3 rounded-lg border border-line bg-raised px-3 py-2.5">
                    <FileArchive className="h-4 w-4 shrink-0 text-muted" aria-hidden />
                    <span className="min-w-0 flex-1 truncate font-mono text-xs text-fg">{zipFile.name}</span>
                    <span className="shrink-0 font-mono text-2xs text-subtle">{formatBytes(zipFile.size)}</span>
                  </div>
                ) : (
                  <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-line bg-raised px-4 py-6 text-xs text-muted transition-colors hover:border-line-strong hover:text-fg">
                    <Upload className="h-4 w-4" aria-hidden />
                    Pilih arsip .zip
                    <input type="file" accept=".zip,application/zip" className="hidden" onChange={handleZip} />
                  </label>
                )}
              </div>

              <Button variant="primary" icon={Upload} onClick={uploadZip} loading={uploading} disabled={!zipFile}>
                Unggah dan pasang
              </Button>
            </div>
          </Card>

          <Card className="overflow-hidden">
            <CardHeader title="Bot Eksternal" description="Project yang sudah terpasang di server." icon={Bot} />
            {external.length === 0 ? (
              <EmptyState icon={Bot} title="Belum ada bot eksternal" description="Unggah arsip ZIP untuk memasang bot pertama." />
            ) : (
              <div className="divide-y divide-line">
                {external.map((x) => (
                  <div key={x.id} className="flex items-center justify-between gap-3 px-4 py-3">
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-medium text-fg">{x.name}</p>
                      <p className="mt-0.5 truncate font-mono text-2xs text-subtle">{x.folder}</p>
                    </div>
                    <Badge tone={x.status === 'running' ? 'accent' : 'neutral'}>{x.status}</Badge>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      )}

      {tab === 'settings' && (
        <div className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader
              title="Backend API"
              description="Alamat server NTXA melalui Cloudflare Tunnel. Disimpan dalam localStorage pelayar ini."
              icon={Server}
            />
            <div className="space-y-4 p-4 sm:p-5">
              <Field label="URL Backend" htmlFor="api-url" hint="tanpa garis miring di hujung">
                <Input
                  id="api-url"
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  placeholder="https://your-tunnel.trycloudflare.com"
                  className="font-mono"
                />
              </Field>

              <div className="flex flex-wrap items-center gap-2">
                <Button variant="primary" icon={Save} onClick={saveBackendUrl} loading={backend.checking}>
                  Simpan & sambung
                </Button>
                <Button variant="secondary" icon={RefreshCw} onClick={backend.refresh} loading={backend.checking}>
                  Uji sambungan
                </Button>
              </div>

              <Notice
                tone={backend.status === 'connected' ? 'accent' : backend.status === 'unconfigured' ? 'warn' : 'danger'}
                title={
                  backend.status === 'connected'
                    ? 'Backend disambung'
                    : backend.status === 'unconfigured'
                      ? 'Backend tidak disambung'
                      : 'Backend tidak menjawab'
                }
              >
                {backend.status === 'connected'
                  ? 'Semua permintaan REST dan aliran log Socket.IO dihantar ke backend di atas.'
                  : backend.status === 'unconfigured'
                    ? 'Tiada URL backend ditetapkan. Semua modul akan memaparkan keadaan kosong sehingga URL disimpan.'
                    : backend.error || 'Pelanggan tidak dapat menghubungi pelavan.'}
              </Notice>

              {info && (
                <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5 border-t border-line pt-4 text-xs">
                  <dt className="text-muted">Versi</dt>
                  <dd className="num text-right text-fg">{info.app && info.app.version}</dd>
                  <dt className="text-muted">Node.js</dt>
                  <dd className="num text-right text-fg">{info.node}</dd>
                  <dt className="text-muted">Platform</dt>
                  <dd className="num text-right text-fg">{info.platform}</dd>
                  <dt className="text-muted">Uptime</dt>
                  <dd className="num text-right text-fg">{formatDuration(info.uptimeSec)}</dd>
                  <dt className="text-muted">Ukuran DB</dt>
                  <dd className="num text-right text-fg">
                    {info.database ? formatBytes(info.database.sizeBytes) : '-'}
                  </dd>
                  <dt className="text-muted">Session</dt>
                  <dd className="num text-right text-fg">{info.sessions ? info.sessions.count : 0}</dd>
                </dl>
              )}
            </div>
          </Card>

          <div className="space-y-4">
            <Card>
              <CardHeader title="Port Server" description="Diperlukan 1024-65535. Perubahan berlaku setelah restart." icon={Server} />
              <div className="flex flex-wrap items-end gap-3 p-4 sm:p-5">
                <Field label="Port" htmlFor="port" className="w-32">
                  <Input id="port" type="number" min={1024} max={65535} value={port} onChange={(e) => setPort(e.target.value)} className="font-mono" />
                </Field>
                <Button variant="primary" icon={Save} onClick={savePort} loading={savingPort}>
                  Simpan
                </Button>
                <Button variant="secondary" icon={RefreshCw} onClick={restart}>
                  Restart server
                </Button>
              </div>
            </Card>

            <Card>
              <CardHeader title="Backup & Restore" description="Cadangan berisi database, session, dan konfigurasi." icon={ArchiveRestore} />
              <div className="space-y-3 p-4 sm:p-5">
                <div className="flex flex-wrap gap-2">
                  <Button variant="secondary" icon={Download} onClick={downloadBackup} loading={backupBusy}>
                    Unduh backup
                  </Button>
                  <label className="inline-flex cursor-pointer select-none items-center justify-center gap-2 rounded-lg border border-line bg-raised px-3.5 py-2 text-sm font-medium text-fg transition-colors hover:border-line-strong">
                    <Upload className="h-4 w-4" aria-hidden />
                    {restoring ? 'Memulihkan...' : 'Pulihkan dari .zip'}
                    <input
                      type="file"
                      accept=".zip,application/zip"
                      className="hidden"
                      onChange={(e) => {
                        restoreBackup(e.target.files && e.target.files[0]);
                        e.target.value = '';
                      }}
                    />
                  </label>
                </div>
                <p className="text-2xs leading-relaxed text-subtle">
                  Restore menerapkan backup lalu mewajibkan restart server sebelum data baru aktif.
                </p>
              </div>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
