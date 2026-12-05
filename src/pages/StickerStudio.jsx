import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Crop,
  Film,
  Image as ImageIcon,
  Music,
  Scissors,
  Sparkles,
  Trash2,
  Upload,
  Wand2,
} from 'lucide-react';

import BackendNotice from '../components/BackendNotice.jsx';
import RouteNotice from '../components/RouteNotice.jsx';
import { Badge, Button, Card, CardHeader, Field, Input, Notice, Switch, Tabs } from '../components/ui.jsx';
import { api } from '../services/api.js';
import { useBackend } from '../lib/backend.js';
import { formatBytes } from '../lib/format.js';
import { toast } from '../lib/toast.js';

const SOUND_VIDEO_TYPES = ['video/mp4', 'image/gif', 'image/webp'];
const SOUND_AUDIO_TYPES = ['audio/mpeg', 'audio/ogg', 'audio/wav', 'audio/x-wav', 'audio/mp4'];
const IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'];

const MAX_BYTES = 1024 * 1024; // 1.0 MB

const CROP_MODES = [
  { value: 'full', label: 'Full', hint: 'Seluruh gambar tanpa dipotong' },
  { value: 'crop', label: 'Crop', hint: 'Isi penuh 512×512, bagian tepi terpotong' },
  { value: 'circle', label: 'Circle', hint: 'Bentuk lingkaran transparan' },
];

function FileDrop({ label, accept, file, onSelect, onClear, hint, icon: Icon, maxBytes, sizeError }) {
  const inputRef = useRef(null);

  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-3">
        <span className="label">{label}</span>
        {file && (
          <span className={`font-mono text-2xs ${sizeError ? 'text-danger' : 'text-subtle'}`}>{formatBytes(file.size)}</span>
        )}
      </div>

      {file ? (
        <div className="flex items-center gap-3 rounded-lg border border-line bg-raised px-3 py-2.5">
          <Icon className="h-4 w-4 shrink-0 text-muted" aria-hidden />
          <span className="min-w-0 flex-1 truncate font-mono text-xs text-fg">{file.name}</span>
          <Button size="xs" variant="ghost" icon={Trash2} onClick={onClear}>
            <span className="sr-only">Hapus</span>
          </Button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-line bg-raised px-4 py-6 text-xs text-muted transition-colors hover:border-line-strong hover:text-fg"
        >
          <Upload className="h-4 w-4" aria-hidden />
          Pilih file
        </button>
      )}

      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onSelect(f);
          e.target.value = '';
        }}
      />

      {hint && <p className="mt-1.5 text-2xs leading-relaxed text-subtle">{hint}</p>}
    </div>
  );
}

function CanvasPreview({ source, kind, cropMode = 'full', quality = 80, audio = false }) {
  const canvasRef = useRef(null);
  const urlRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !source) return undefined;

    const ctx = canvas.getContext('2d');
    const isVideo = kind === 'sound-video';
    const element = document.createElement(isVideo ? 'video' : 'img');
    if (isVideo) {
      element.muted = true;
      element.playsInline = true;
    }

    let cancelled = false;

    const draw = () => {
      if (cancelled) return;
      const w = element.naturalWidth || element.videoWidth;
      const h = element.naturalHeight || element.videoHeight;
      if (!w || !h) return;

      canvas.width = 512;
      canvas.height = 512;
      ctx.clearRect(0, 0, 512, 512);

      if (kind === 'sound-video') {
        ctx.fillStyle = '#111113';
        ctx.fillRect(0, 0, 512, 512);
        const scale = Math.min(512 / w, 512 / h);
        const dw = w * scale;
        const dh = h * scale;
        ctx.drawImage(element, (512 - dw) / 2, (512 - dh) / 2, dw, dh);
        return;
      }

      if (cropMode === 'circle') {
        ctx.save();
        ctx.beginPath();
        ctx.arc(256, 256, 256, 0, Math.PI * 2);
        ctx.clip();
        ctx.drawImage(element, 0, 0, 512, 512);
        ctx.restore();
        return;
      }

      if (cropMode === 'crop') {
        const side = Math.min(w, h);
        ctx.drawImage(element, (w - side) / 2, (h - side) / 2, side, side, 0, 0, 512, 512);
        return;
      }

      const scale = Math.min(512 / w, 512 / h);
      const dw = w * scale;
      const dh = h * scale;
      ctx.drawImage(element, (512 - dw) / 2, (512 - dh) / 2, dw, dh);
    };

    const onReady = () => {
      if (isVideo) {
        draw();
        element.play().catch(() => {});
      } else {
        draw();
      }
    };

    const objectUrl = URL.createObjectURL(source);
    urlRef.current = objectUrl;
    element.src = objectUrl;

    if (isVideo) {
      element.addEventListener('loadeddata', onReady);
    } else {
      element.addEventListener('load', onReady);
    }

    return () => {
      cancelled = true;
      if (isVideo) element.pause();
      element.removeEventListener('loadeddata', onReady);
      element.removeEventListener('load', onReady);
      URL.revokeObjectURL(objectUrl);
    };
  }, [source, kind, cropMode]);

  return (
    <div className="space-y-2">
      <div className="relative overflow-hidden rounded-card border border-line bg-canvas">
        <canvas ref={canvasRef} width={512} height={512} className="block h-auto w-full" style={{ aspectRatio: '1 / 1' }} />
        {!source && (
          <div className="absolute inset-0 flex items-center justify-center">
            <p className="font-mono text-xs text-subtle">Pratonton 512×512</p>
          </div>
        )}
      </div>
      <div className="flex items-center justify-between">
        <span className="font-mono text-2xs text-subtle">512 × 512 px</span>
        {!audio && <span className="font-mono text-2xs text-subtle">WebP · kualiti {quality}%</span>}
        {audio && <span className="font-mono text-2xs text-subtle">WebP + audio track</span>}
      </div>
    </div>
  );
}

export default function StickerStudio() {
  const backend = useBackend();
  const [tab, setTab] = useState('sound');

  // --- sound sticker state ---
  const [video, setVideo] = useState(null);
  const [audio, setAudio] = useState(null);
  const [packName, setPackName] = useState('');
  const [author, setAuthor] = useState('');

  // --- non-audio state ---
  const [image, setImage] = useState(null);
  const [cropMode, setCropMode] = useState('crop');
  const [quality, setQuality] = useState(80);
  const [removeBg, setRemoveBg] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [jobs, setJobs] = useState([]);
  const [bots, setBots] = useState([]);
  const [sendBotId, setSendBotId] = useState('');
  const [sendDestination, setSendDestination] = useState('');
  const [sendingStickerId, setSendingStickerId] = useState(null);
  const [loadError, setLoadError] = useState(null);

  const loadJobs = useCallback(async () => {
    try {
      const data = await api.stickers();
      setJobs(Array.isArray(data) ? data : []);
      setLoadError(null);
    } catch (err) {
      setLoadError(err);
      setJobs([]);
    }
  }, []);

  useEffect(() => {
    loadJobs();
    api.bots().then((items) => {
      const connected = (Array.isArray(items) ? items : []).filter((bot) => bot.state?.status === 'connected');
      setBots(connected);
      if (connected.length) setSendBotId(String(connected[0].id));
    }).catch(() => setBots([]));
  }, [loadJobs]);

  const videoTooBig = video ? video.size > MAX_BYTES : false;
  const audioTooBig = audio ? audio.size > MAX_BYTES : false;
  const imageTooBig = image ? image.size > MAX_BYTES : false;

  const soundTotal = (video?.size || 0) + (audio?.size || 0);

  const soundReady = Boolean(video && audio && packName.trim() && !videoTooBig && !audioTooBig);
  const imageReady = Boolean(image && !imageTooBig);

  const submitSound = async () => {
    if (!video || !audio) {
      toast('Pilih fail animasi dan trek audio terlebih dahulu.', 'error');
      return;
    }
    if (!packName.trim()) {
      toast('Pack Name wajib diisi.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const form = new FormData();
      form.append('kind', 'sound');
      form.append('media', video, video.name);
      form.append('audio', audio, audio.name);
      form.append('packName', packName.trim());
      form.append('author', author.trim());

      await api.createSticker(form);
      toast('Stiker audio berhasil dibuat dan dikirim ke API FFmpeg.', 'success');
      setVideo(null);
      setAudio(null);
      setPackName('');
      setAuthor('');
      await loadJobs();
    } catch (err) {
      toast(err.message || 'Gagal membuat stiker audio.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const submitImage = async () => {
    if (!image) {
      toast('Pilih fail gambar terlebih dahulu.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const form = new FormData();
      form.append('kind', 'image');
      form.append('media', image, image.name);
      form.append('cropMode', cropMode);
      form.append('quality', String(quality));
      form.append('removeBg', String(removeBg));

      await api.createSticker(form);
      toast('Stiker non-audio berhasil dikonversi ke WebP.', 'success');
      setImage(null);
      await loadJobs();
    } catch (err) {
      toast(err.message || 'Gagal membuat stiker non-audio.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const recentJobs = useMemo(() => jobs.slice(0, 6), [jobs]);
  const sendSticker = async (stickerId) => {
    if (!sendBotId) {
      toast('Tiada bot NTXA yang sedang bersambung ke WhatsApp.', 'error');
      return;
    }
    if (!sendDestination.trim()) {
      toast('Masukkan nombor WhatsApp penerima dengan kod negara.', 'error');
      return;
    }
    setSendingStickerId(stickerId);
    try {
      const result = await api.sendSticker(stickerId, {
        botId: Number(sendBotId),
        destination: sendDestination.trim(),
      });
      toast(result.delivery === 'sticker' ? 'Stiker berjaya dihantar ke WhatsApp.' : 'Video sound sticker berjaya dihantar ke WhatsApp.', 'success');
    } catch (err) {
      toast(err.message || 'Gagal menghantar ke WhatsApp.', 'error');
    } finally {
      setSendingStickerId(null);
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
        endpoint="GET /api/stickers"
        title="Endpoint Stiker Tidak Dibekalkan"
        description="Backend sedang berjalan tetapi tidak menyediakan endpoint stiker. Modul ini akan mula memaparkan sejarah sebenar sebaik sahaja backend menambahkannya."
      />
    );
  }

  return (
    <div className="space-y-4">
      <Tabs
        value={tab}
        onChange={setTab}
        tabs={[
          { value: 'sound', label: 'Sound Sticker', icon: Music },
          { value: 'image', label: 'Stiker Non-Audio', icon: ImageIcon },
        ]}
      />

      {recentJobs.length > 0 && (
        <Card>
          <CardHeader title="Hantar ke WhatsApp" description="Pilih bot yang sedang online dan nombor penerima dengan kod negara." icon={Music} />
          <div className="grid gap-3 p-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
            <Field label="Bot WhatsApp" htmlFor="sticker-send-bot">
              <select id="sticker-send-bot" value={sendBotId} onChange={(e) => setSendBotId(e.target.value)} className="w-full rounded-lg border border-line bg-raised px-3 py-2 text-sm text-fg">
                <option value="">Pilih bot online</option>
                {bots.map((bot) => <option key={bot.id} value={bot.id}>{bot.name} · #{bot.id}</option>)}
              </select>
            </Field>
            <Field label="Nombor penerima (kod negara)" htmlFor="sticker-send-destination">
              <Input id="sticker-send-destination" value={sendDestination} onChange={(e) => setSendDestination(e.target.value)} placeholder="60123456789" />
            </Field>
            <div className="text-xs text-subtle sm:col-span-3">Pilih stiker daripada riwayat di bawah untuk menghantarnya.</div>
          </div>
          <div className="divide-y divide-line">
            {recentJobs.map((job) => (
              <div key={job.id} className="flex items-center justify-between gap-3 px-4 py-3">
                <div className="min-w-0">
                  <p className="truncate text-xs font-medium text-fg">{job.packName || (job.kind === 'sound' ? 'Sound sticker' : 'Image sticker')}</p>
                  <p className="font-mono text-2xs text-subtle">#{job.id} · {job.kind === 'sound' ? 'Video + audio' : 'WhatsApp sticker'} · {job.sizeLabel}</p>
                </div>
                <Button size="sm" variant="secondary" onClick={() => sendSticker(job.id)} disabled={!sendBotId || !sendDestination.trim() || sendingStickerId !== null} loading={sendingStickerId === job.id}>
                  Hantar
                </Button>
              </div>
            ))}
          </div>
        </Card>
      )}

      {tab === 'sound' ? (
        <div className="grid gap-4 lg:grid-cols-[1fr_340px]">
          <Card>
            <CardHeader
              title="WhatsApp Native Sound Sticker"
              description="Animasi 512×512 dengan trek audio. FFmpeg di server akan menggabungkan keduanya menjadi satu stiker."
              icon={Music}
            />
            <div className="space-y-4 p-4 sm:p-5">
              <Notice tone="accent" title="Batas ukuran WhatsApp">
                Stiker native dibatasi <span className="font-mono">1.0 MB</span>. Checker size berjalan otomatis sebelum
                permintaan dikirim ke API FFmpeg.
              </Notice>

              <div className="grid gap-4 sm:grid-cols-2">
                <FileDrop
                  label="Animasi"
                  icon={Film}
                  accept="video/mp4,image/gif,image/webp"
                  file={video}
                  onSelect={setVideo}
                  onClear={() => setVideo(null)}
                  hint="MP4, GIF, atau WebP."
                  maxBytes={MAX_BYTES}
                  sizeError={videoTooBig}
                />
                <FileDrop
                  label="Trek audio"
                  icon={Music}
                  accept="audio/mpeg,audio/ogg,audio/wav"
                  file={audio}
                  onSelect={setAudio}
                  onClear={() => setAudio(null)}
                  hint="MP3, OGG, atau WAV."
                  maxBytes={MAX_BYTES}
                  sizeError={audioTooBig}
                />
              </div>

              {(videoTooBig || audioTooBig) && (
                <Notice tone="danger" title="File melebihi batas">
                  <span className="font-mono">
                    {[videoTooBig && `${video.name} (${formatBytes(video.size)})`, audioTooBig && `${audio.name} (${formatBytes(audio.size)})`]
                      .filter(Boolean)
                      .join(', ')}
                  </span>{' '}
                  melebihi 1.0 MB. Kompres file sebelum mengunggah.
                </Notice>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Pack Name" htmlFor="pack-name">
                  <Input
                    id="pack-name"
                    value={packName}
                    onChange={(e) => setPackName(e.target.value)}
                    placeholder="Contoh: Anime ID"
                    maxLength={60}
                  />
                </Field>
                <Field label="Author" htmlFor="pack-author">
                  <Input
                    id="pack-author"
                    value={author}
                    onChange={(e) => setAuthor(e.target.value)}
                    placeholder="Contoh: NTXA Studio"
                    maxLength={60}
                  />
                </Field>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
                <div className="font-mono text-2xs text-subtle">
                  Total <span className={soundTotal > MAX_BYTES ? 'text-danger' : 'text-muted'}>{formatBytes(soundTotal)}</span> / 1.0 MB
                </div>
                <Button variant="primary" icon={Sparkles} onClick={submitSound} disabled={!soundReady} loading={submitting}>
                  Buat Sound Sticker
                </Button>
              </div>
            </div>
          </Card>

          <div className="space-y-4">
            <Card>
              <CardHeader title="Pratonton" description="Ukuran akhir WhatsApp: 512 × 512 px." icon={ImageIcon} />
              <div className="p-4">
                <CanvasPreview source={video} kind="sound-video" audio />
              </div>
            </Card>

            {recentJobs.length > 0 && (
              <Card>
                <CardHeader title="Riwayat Stiker" icon={Film} />
                <div className="divide-y divide-line">
                  {recentJobs.map((j) => (
                    <div key={j.id} className="flex items-center justify-between gap-3 px-4 py-2.5">
                      <div className="min-w-0">
                        <p className="truncate text-xs text-fg">{j.packName || j.imageName}</p>
                        <p className="mt-0.5 truncate font-mono text-2xs text-subtle">
                          {j.kind === 'sound' ? 'Audio' : j.cropMode} · {j.sizeLabel}
                        </p>
                      </div>
                      <Badge tone="accent">Selesai</Badge>
                    </div>
                  ))}
                </div>
              </Card>
            )}
          </div>
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-[1fr_340px]">
          <Card>
            <CardHeader
              title="Stiker Non-Audio"
              description="Gambar atau GIF dikonversi ke WebP dengan mode potong dan kontrol kualiti."
              icon={ImageIcon}
            />
            <div className="space-y-4 p-4 sm:p-5">
              <FileDrop
                label="Gambar sumber"
                icon={ImageIcon}
                accept="image/png,image/jpeg,image/webp,image/gif"
                file={image}
                onSelect={setImage}
                onClear={() => setImage(null)}
                hint="PNG, JPEG, WebP, atau GIF."
                maxBytes={MAX_BYTES}
                sizeError={imageTooBig}
              />

              {imageTooBig && (
                <Notice tone="danger" title="File melebihi batas">
                  <span className="font-mono">{image.name}</span> berukuran {formatBytes(image.size)}; maksimum 1.0 MB.
                </Notice>
              )}

              <div>
                <p className="label mb-2">Mode potong</p>
                <div className="grid gap-2 sm:grid-cols-3">
                  {CROP_MODES.map((mode) => {
                    const active = cropMode === mode.value;
                    return (
                      <button
                        key={mode.value}
                        type="button"
                        onClick={() => setCropMode(mode.value)}
                        className={`rounded-lg border p-3 text-left transition-colors
                          ${active ? 'border-accent/50 bg-accent/5' : 'border-line bg-raised hover:border-line-strong'}`}
                      >
                        <span className="flex items-center gap-1.5">
                          {mode.value === 'circle' ? (
                            <span className="h-2.5 w-2.5 rounded-full border border-line-strong" aria-hidden />
                          ) : mode.value === 'crop' ? (
                            <Crop className="h-3.5 w-3.5 text-muted" aria-hidden />
                          ) : (
                            <Scissors className="h-3.5 w-3.5 text-muted" aria-hidden />
                          )}
                          <span className={`text-[13px] font-medium ${active ? 'text-fg' : 'text-muted'}`}>{mode.label}</span>
                        </span>
                        <span className="mt-1 block text-2xs leading-relaxed text-subtle">{mode.hint}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <Field label={`Kualiti WebP — ${quality}%`} htmlFor="quality">
                <input
                  id="quality"
                  type="range"
                  min={30}
                  max={100}
                  step={5}
                  value={quality}
                  onChange={(e) => setQuality(Number(e.target.value))}
                  className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-raised accent-emerald-500"
                />
              </Field>

              <div className="rounded-lg border border-line bg-raised px-3.5 py-3">
                <Switch
                  checked={removeBg}
                  onChange={setRemoveBg}
                  label="Auto Remove Background"
                  description="Hapus latar belakang otomatis sebelum dikonversi ke WebP."
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
                <div className="font-mono text-2xs text-subtle">
                  Keluaran <span className="text-muted">{cropMode}</span> · WebP · {quality}%
                </div>
                <Button variant="primary" icon={Wand2} onClick={submitImage} disabled={!imageReady} loading={submitting}>
                  Buat Stiker
                </Button>
              </div>
            </div>
          </Card>

          <Card>
            <CardHeader title="Pratonton" description="Ukuran akhir WhatsApp: 512 × 512 px." icon={ImageIcon} />
            <div className="p-4">
              <CanvasPreview source={image} kind="image" cropMode={cropMode} quality={quality} />
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
