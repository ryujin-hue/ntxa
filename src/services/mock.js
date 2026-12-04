// Mock backend: an in-memory replica of the RaesyaCode REST + realtime surface.
// Used automatically when the real backend cannot be reached, so the dashboard is
// fully explorable without a running Node server.

const now = Date.now();
const iso = (msAgo = 0) => new Date(now - msAgo).toISOString();

const BOT_SEED = [
  {
    id: 1,
    name: 'Raesya Store',
    phone: '6281234567890',
    description: 'Bot penjualan utama, katalog produk dan tracking pesanan.',
    method: 'qr',
    msg_in: 1842,
    msg_out: 1710,
    created_at: iso(86400000 * 21),
    status: 'connected',
    linkedNumber: '6281234567890',
    connectedAt: now - 1000 * 60 * 47,
    uptimeSec: 1000 * 60 * 47,
    qr: null,
    pairingCode: null,
    lastError: null,
    sessionSaved: true,
  },
  {
    id: 2,
    name: 'Bantuan CS',
    phone: '6289876543210',
    description: 'Auto reply pertanyaan umum, jam kerja 08.00-17.00 WIB.',
    method: 'pairing',
    msg_in: 631,
    msg_out: 604,
    created_at: iso(86400000 * 9),
    status: 'connected',
    linkedNumber: '6289876543210',
    connectedAt: now - 1000 * 60 * 12,
    uptimeSec: 1000 * 60 * 12,
    qr: null,
    pairingCode: null,
    lastError: null,
    sessionSaved: true,
  },
  {
    id: 3,
    name: 'Admin Grup',
    phone: '6285551234567',
    description: 'Moderasi grup: anti-link, welcome message, dan tag all.',
    method: 'qr',
    msg_in: 4027,
    msg_out: 3890,
    created_at: iso(86400000 * 40),
    status: 'disconnected',
    linkedNumber: null,
    connectedAt: null,
    uptimeSec: 0,
    qr: null,
    pairingCode: null,
    lastError: 'Connection closed by server',
    sessionSaved: true,
  },
  {
    id: 4,
    name: 'Stiker Harian',
    phone: '6287778899001',
    description: 'Kirim stiker audio dan non-audio ke grup komunitas.',
    method: 'qr',
    msg_in: 318,
    msg_out: 297,
    created_at: iso(86400000 * 2),
    status: 'stopped',
    linkedNumber: null,
    connectedAt: null,
    uptimeSec: 0,
    qr: null,
    pairingCode: null,
    lastError: null,
    sessionSaved: false,
  },
];

const RULES_SEED = {
  1: [
    {
      id: 101,
      bot_id: 1,
      type: 'auto_reply',
      name: 'Auto reply darurat',
      keyword: '',
      match_type: 'contains',
      reply: 'Halo {{nama}}! Pesan Anda sudah kami terima. Tim kami akan membalas dalam 1x24 jam.',
      items: [],
      enabled: true,
      priority: 10,
      created_at: iso(86400000 * 20),
    },
    {
      id: 102,
      bot_id: 1,
      type: 'keyword',
      name: 'Cek status pesanan',
      keyword: 'status',
      match_type: 'contains',
      reply: 'Pesanan Anda sedang diproses. Nomor resi akan dikirim shortly setelah dikirim.',
      items: [],
      enabled: true,
      priority: 5,
      created_at: iso(86400000 * 19),
    },
    {
      id: 103,
      bot_id: 1,
      type: 'menu',
      name: 'Menu utama',
      keyword: 'menu',
      match_type: 'exact',
      reply: '',
      items: [
        { label: 'Lihat katalog', reply: 'Berikut katalog produk terbaru kami.' },
        { label: 'Cek ongkir', reply: 'Mohon kirim nama kota tujuan Anda.' },
        { label: 'Hubungi admin', reply: 'Admin akan menghubungi Anda sebentar lagi.' },
      ],
      enabled: true,
      priority: 8,
      created_at: iso(86400000 * 18),
    },
    {
      id: 104,
      bot_id: 1,
      type: 'command',
      name: 'Perintah stiker',
      keyword: 'stiker',
      match_type: 'contains',
      reply: '',
      items: [],
      enabled: false,
      priority: 1,
      created_at: iso(86400000 * 15),
    },
  ],
  2: [
    {
      id: 201,
      bot_id: 2,
      type: 'auto_reply',
      name: 'Di luar jam kerja',
      keyword: '',
      match_type: 'contains',
      reply: 'Terima kasih sudah menghubungi. Kami akan membalas pada jam kerja 08.00-17.00 WIB.',
      items: [],
      enabled: true,
      priority: 10,
      created_at: iso(86400000 * 8),
    },
    {
      id: 202,
      bot_id: 2,
      type: 'command',
      name: 'Perintah sound',
      keyword: 'sound',
      match_type: 'contains',
      reply: '',
      items: [],
      enabled: true,
      priority: 3,
      created_at: iso(86400000 * 7),
    },
  ],
};

const GROUP_SEED = [
  {
    id: '120363000000000000@g.us',
    name: 'Raesya Community',
    members: 1284,
    botId: 1,
    antiLink: true,
    welcome: true,
    sticker: false,
    blocklist: false,
    lastActivity: iso(1000 * 60 * 4),
  },
  {
    id: '120363111111111111@g.us',
    name: 'Jual BeliheiSayur',
    members: 862,
    botId: 1,
    antiLink: true,
    welcome: true,
    sticker: true,
    blocklist: false,
    lastActivity: iso(1000 * 60 * 19),
  },
  {
    id: '120363222222222222@g.us',
    name: 'Karyawan PT Maju',
    members: 214,
    botId: 2,
    antiLink: false,
    welcome: false,
    sticker: false,
    blocklist: false,
    lastActivity: iso(1000 * 60 * 55),
  },
  {
    id: '120363333333333333@g.us',
    name: 'Belajar Bareng',
    members: 5490,
    botId: 3,
    antiLink: true,
    welcome: true,
    sticker: true,
    blocklist: true,
    lastActivity: iso(1000 * 60 * 96),
  },
  {
    id: '120363444444444444@g.us',
    name: 'Anime Lovers ID',
    members: 3187,
    botId: 4,
    antiLink: false,
    welcome: false,
    sticker: true,
    blocklist: false,
    lastActivity: iso(1000 * 60 * 140),
  },
  {
    id: '120363555555555555@g.us',
    name: 'Bot Testing Group',
    members: 42,
    botId: 1,
    antiLink: false,
    welcome: true,
    sticker: false,
    blocklist: false,
    lastActivity: iso(1000 * 60 * 6),
  },
];

const LOG_SEED = [
  { id: 9001, scope: 'system', level: 'success', message: 'Server RaesyaCode siap di port 3000.', created_at: iso(1000 * 60 * 240) },
  { id: 9002, scope: 'system', level: 'info', message: 'Pemindaian database selesai. 4 bot, 6 aturan.', created_at: iso(1000 * 60 * 238) },
  { id: 9003, scope: 'bot:1', level: 'in', message: 'Pesan masuk dari 6281234567890 (Raesya Store): "status pesanan dong"', created_at: iso(1000 * 60 * 120) },
  { id: 9004, scope: 'bot:1', level: 'out', message: 'Balasan otomatis terkirim ke 6281234567890 (2 aturan cocok).', created_at: iso(1000 * 60 * 119) },
  { id: 9005, scope: 'bot:2', level: 'in', message: 'Pesan masuk dari grup "Karyawan PT Maju": "jam operasional admin?"', created_at: iso(1000 * 60 * 95) },
  { id: 9006, scope: 'bot:2', level: 'out', message: 'Balasan otomatis terkirim ke grup "Karyawan PT Maju".', created_at: iso(1000 * 60 * 94) },
  { id: 9007, scope: 'bot:3', level: 'error', message: 'Koneksi terputus: Connection closed by server. Menunggu reconnect.', created_at: iso(1000 * 60 * 72) },
  { id: 9008, scope: 'bot:1', level: 'success', message: 'Stiker non-audio (WebP) berhasil dibuat: 184 KB, pack "Anime ID".', created_at: iso(1000 * 60 * 61) },
  { id: 9009, scope: 'bot:4', level: 'warn', message: 'Bot dihentikan manual oleh operator.', created_at: iso(1000 * 60 * 48) },
  { id: 9010, scope: 'system', level: 'info', message: 'Backup harian dijadwalkan pukul 03.00 WIB.', created_at: iso(1000 * 60 * 30) },
];

const SETTINGS_SEED = {
  1: {
    prefix: '!',
    autoReplyCooldownMin: 10,
    hours: {
      enabled: true,
      timezone: 'Asia/Jakarta',
      days: [1, 2, 3, 4, 5],
      start: '08:00',
      end: '17:00',
      closedMessage: 'Halo! Saat ini kami di luar jam operasional. Pesan Anda akan dibalas saat jam kerja.',
    },
    blocklist: [],
    group: { mode: 'command_only', welcomeNewMembers: true },
  },
  2: {
    prefix: '!',
    autoReplyCooldownMin: 5,
    hours: {
      enabled: true,
      timezone: 'Asia/Jakarta',
      days: [1, 2, 3, 4, 5, 6],
      start: '09:00',
      end: '15:00',
      closedMessage: 'Terima kasih sudah menghubungi. Kami akan membalas pada jam kerja.',
    },
    blocklist: ['6289999999999'],
    group: { mode: 'mention', welcomeNewMembers: false },
  },
  3: {
    prefix: '!',
    autoReplyCooldownMin: 15,
    hours: { enabled: false, timezone: '', days: [], start: '08:00', end: '17:00', closedMessage: '' },
    blocklist: [],
    group: { mode: 'all', welcomeNewMembers: true },
  },
  4: {
    prefix: '!',
    autoReplyCooldownMin: 10,
    hours: { enabled: false, timezone: '', days: [], start: '08:00', end: '17:00', closedMessage: '' },
    blocklist: [],
    group: { mode: 'ignore', welcomeNewMembers: false },
  },
};

const CODE_SEED = {
  1: {
    bot_id: 1,
    code: `// Handler kustom: dipanggil setiap pesan masuk.
module.exports = async (msg, bot) => {
  if (msg.body === 'ping') {
    return bot.reply('pong');
  }
  return null;
};
`,
    enabled: false,
    mode: 'first',
    updated_at: iso(1000 * 60 * 300),
  },
};

const state = {
  bots: BOT_SEED.map((b) => ({ ...b })),
  rules: JSON.parse(JSON.stringify(RULES_SEED)),
  groups: GROUP_SEED.map((g) => ({ ...g })),
  settings: JSON.parse(JSON.stringify(SETTINGS_SEED)),
  code: JSON.parse(JSON.stringify(CODE_SEED)),
  logs: LOG_SEED.map((l) => ({ ...l })),
  logId: 9100,
  stickers: [],
  external: [],
  systemInfo: {
    app: { name: 'RaesyaCode', version: '1.0.0' },
    node: 'v22.13.0',
    platform: 'linux/x64',
    uptimeSec: 1000 * 60 * 60 * 26,
    runningPort: 3000,
    configuredPort: 3000,
    portFromEnv: true,
    supervised: true,
    database: { file: 'storage/raesyacode.db', sizeBytes: 2_621_440, bots: 4, rules: 6, logs: 412 },
    sessions: { dir: 'storage/sessions', sizeBytes: 1_310_720, count: 4 },
  },
};

const clone = (v) => JSON.parse(JSON.stringify(v));
const delay = (ms = 180) => new Promise((r) => setTimeout(r, ms));

const listeners = new Set();

export function subscribeMock(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function emitLog(level, message, scope = 'system') {
  const row = { id: ++state.logId, scope, level, message, created_at: new Date().toISOString() };
  state.logs.push(row);
  if (state.logs.length > 500) state.logs.splice(0, state.logs.length - 500);
  listeners.forEach((fn) => fn(row));
  return row;
}

function nextId(list) {
  return list.reduce((m, x) => Math.max(m, x.id || 0), 0) + 1;
}

function botById(id) {
  const b = state.bots.find((x) => x.id === Number(id));
  if (!b) throw new Error('Bot tidak ditemukan');
  return b;
}

function ruleList(botId) {
  if (!state.rules[botId]) state.rules[botId] = [];
  return state.rules[botId];
}

export const mock = {
  async health() {
    await delay(80);
    return { ok: true, version: '1.0.0', mock: true };
  },

  async stats() {
    await delay();
    const bots = state.bots;
    const active = bots.filter((b) => b.status === 'connected').length;
    return {
      totalBots: bots.length,
      activeBots: active,
      offlineBots: bots.length - active,
      messagesIn: bots.reduce((a, b) => a + b.msg_in, 0),
      messagesOut: bots.reduce((a, b) => a + b.msg_out, 0),
      externalTotal: state.external.length,
      externalRunning: state.external.filter((e) => e.status === 'running').length,
      stickersToday: 24,
    };
  },

  async bots() {
    await delay();
    return clone(state.bots).map(({ qr, pairingCode, linkedNumber, connectedAt, lastError, sessionSaved, status, uptimeSec, ...rest }) => ({
      ...rest,
      state: { status, uptimeSec, lastError, linkedNumber, sessionSaved, qr: null, pairingCode: null },
    }));
  },

  async bot(id) {
    await delay();
    const b = botById(id);
    return clone(b);
  },

  async createBot(payload) {
    await delay(260);
    if (state.bots.some((b) => b.phone === payload.phone)) {
      throw new Error('Nomor ini sudah dipakai bot lain. Satu nomor = satu bot (satu session).');
    }
    const bot = {
      id: nextId(state.bots),
      name: payload.name,
      phone: payload.phone,
      description: payload.description || '',
      method: payload.method || 'qr',
      msg_in: 0,
      msg_out: 0,
      created_at: new Date().toISOString(),
      status: 'connecting',
      linkedNumber: null,
      connectedAt: null,
      uptimeSec: 0,
      qr: null,
      pairingCode: null,
      lastError: null,
      sessionSaved: false,
    };
    state.bots.push(bot);
    state.settings[bot.id] = clone(SETTINGS_SEED[1]);
    state.rules[bot.id] = [];
    emitLog('info', `Bot "${bot.name}" dibuat. Menyiapkan ${bot.method === 'pairing' ? 'pairing code' : 'QR code'}...`, `bot:${bot.id}`);
    return clone(bot);
  },

  async updateBot(id, payload) {
    await delay();
    const b = botById(id);
    if (payload.name !== undefined) b.name = payload.name;
    if (payload.description !== undefined) b.description = payload.description;
    return clone(b);
  },

  async botAction(id, action) {
    await delay(240);
    const b = botById(id);
    const scope = `bot:${b.id}`;
    if (action === 'start') {
      b.status = 'connecting';
      emitLog('info', `Bot "${b.name}" starting...`, scope);
      setTimeout(() => {
        b.status = 'connected';
        b.connectedAt = Date.now();
        b.linkedNumber = b.phone;
        b.lastError = null;
        emitLog('success', `Bot "${b.name}" tersambung ke WhatsApp.`, scope);
      }, 1400);
    } else if (action === 'stop') {
      b.status = 'stopped';
      b.connectedAt = null;
      b.uptimeSec = 0;
      emitLog('warn', `Bot "${b.name}" dihentikan manual oleh operator.`, scope);
    } else if (action === 'restart') {
      b.status = 'connecting';
      emitLog('info', `Bot "${b.name}" direstart...`, scope);
      setTimeout(() => {
        b.status = 'connected';
        b.connectedAt = Date.now();
        emitLog('success', `Bot "${b.name}" kembali tersambung.`, scope);
      }, 1400);
    } else if (action === 'reconnect') {
      b.status = 'connecting';
      emitLog('info', `Mencoba menyambung ulang "${b.name}"...`, scope);
      setTimeout(() => {
        b.status = 'connected';
        b.connectedAt = Date.now();
        emitLog('success', `Bot "${b.name}" berhasil disambung ulang.`, scope);
      }, 1400);
    }
    return clone(b);
  },

  async deleteBot(id) {
    await delay();
    const b = botById(id);
    state.bots = state.bots.filter((x) => x.id !== b.id);
    delete state.rules[b.id];
    delete state.settings[b.id];
    delete state.code[b.id];
    emitLog('warn', `Bot #${b.id} dihapus beserta session dan aturannya.`);
    return { ok: true };
  },

  async settings(id) {
    await delay(120);
    return clone(state.settings[botById(id).id] || state.settings[1]);
  },

  async saveSettings(id, payload) {
    await delay(180);
    botById(id);
    state.settings[Number(id)] = clone(payload);
    return clone(payload);
  },

  async rules(id) {
    await delay(120);
    return clone(ruleList(botById(id).id));
  },

  async createRule(id, payload) {
    await delay(180);
    const botId = botById(id).id;
    const rule = { id: nextId([...ruleList(botId), ...Object.values(state.rules).flat()]), bot_id: botId, ...payload, items: payload.items || [], enabled: payload.enabled !== false, priority: payload.priority || 0, created_at: new Date().toISOString() };
    ruleList(botId).push(rule);
    return clone(rule);
  },

  async updateRule(id, ruleId, payload) {
    await delay(160);
    const botId = botById(id).id;
    const list = ruleList(botId);
    const idx = list.findIndex((r) => r.id === Number(ruleId));
    if (idx < 0) throw new Error('Aturan tidak ditemukan');
    list[idx] = { ...list[idx], ...payload, items: payload.items || list[idx].items };
    return clone(list[idx]);
  },

  async toggleRule(id, ruleId) {
    await delay(100);
    const list = ruleList(botById(id).id);
    const rule = list.find((r) => r.id === Number(ruleId));
    if (!rule) throw new Error('Aturan tidak ditemukan');
    rule.enabled = !rule.enabled;
    return clone(rule);
  },

  async deleteRule(id, ruleId) {
    await delay(120);
    const botId = botById(id).id;
    state.rules[botId] = ruleList(botId).filter((r) => r.id !== Number(ruleId));
    return { ok: true };
  },

  async code(id) {
    await delay(120);
    return clone(state.code[botById(id).id] || { bot_id: Number(id), code: '', enabled: false, mode: 'first', updated_at: null });
  },

  async saveCode(id, payload) {
    await delay(220);
    const botId = botById(id).id;
    state.code[botId] = { bot_id: botId, code: payload.code || '', enabled: !!payload.enabled, mode: payload.mode || 'first', updated_at: new Date().toISOString() };
    emitLog('info', `Kode kustom disimpan (${payload.enabled ? 'aktif' : 'nonaktif'}, mode ${payload.mode || 'first'}).`, `bot:${botId}`);
    return clone(state.code[botId]);
  },

  async testCode(id) {
    await delay(700);
    return { ok: true, output: 'Handler berjalan tanpa error. 3 pesan simulasi diproses.', error: null };
  },

  async logs(params = {}) {
    await delay(120);
    let rows = [...state.logs].reverse();
    if (params.scope) rows = rows.filter((r) => r.scope === params.scope);
    if (params.levels) {
      const set = String(params.levels).split(',');
      rows = rows.filter((r) => set.includes(r.level));
    }
    return clone(rows.slice(0, params.limit || 200));
  },

  async clearLogs() {
    await delay(100);
    state.logs = [];
    return { ok: true };
  },

  async systemInfo() {
    await delay(140);
    return clone(state.systemInfo);
  },

  async saveSystemSettings(payload) {
    await delay(160);
    state.systemInfo.configuredPort = payload.port;
    state.systemInfo.portFromEnv = false;
    return { port: payload.port, needsRestart: true };
  },

  async restart() {
    await delay(300);
    emitLog('warn', 'Server akan restart. Halaman mungkin terputus sebentar.');
    return { ok: true };
  },

  async backup() {
    await delay(400);
    return 'mock-backup-archive';
  },

  async restore() {
    await delay(500);
    emitLog('warn', 'Backup siap diterapkan. Restart server untuk menyelesaikan restore.');
    return { ok: true, needsRestart: true };
  },

  async groups() {
    await delay(160);
    return clone(state.groups);
  },

  async updateGroup(id, payload) {
    await delay(120);
    const g = state.groups.find((x) => x.id === id);
    if (!g) throw new Error('Grup tidak ditemukan');
    Object.assign(g, payload);
    return clone(g);
  },

  async broadcast(payload) {
    await delay(600);
    const count = payload.groupIds?.length || state.groups.length;
    emitLog('success', `Broadcast dikirim ke ${count} grup.`);
    return { ok: true, sent: count };
  },

  async stickers() {
    await delay(140);
    return clone(state.stickers);
  },

  async createSticker(payload) {
    await delay(900);
    const item = {
      id: nextId(state.stickers.map((s) => ({ id: 0 }))) + 1000,
      ...payload,
      created_at: new Date().toISOString(),
    };
    state.stickers.unshift(item);
    emitLog('success', `Stiker ${payload.kind === 'sound' ? 'audio' : 'non-audio'} berhasil dibuat (${payload.sizeLabel}).`);
    return clone(item);
  },

  async external() {
    await delay(160);
    return clone(state.external);
  },

  async createExternal(payload) {
    await delay(800);
    const item = { id: nextId(state.external), name: payload.name, folder: `storage/external/${payload.name}`, env: {}, acknowledged: false, status: 'stopped', created_at: new Date().toISOString() };
    state.external.push(item);
    emitLog('success', `Bot eksternal "${payload.name}" dibuat dari arsip ZIP.`);
    return clone(item);
  },

  async externalAction(id, action) {
    await delay(320);
    const item = state.external.find((x) => x.id === Number(id));
    if (!item) throw new Error('Bot eksternal tidak ditemukan');
    if (action === 'start' || action === 'restart') item.status = 'running';
    if (action === 'stop') item.status = 'stopped';
    emitLog('success', `Bot eksternal "${item.name}" ${action}.`);
    return { ok: true };
  },

  async deleteExternal(id) {
    await delay(200);
    state.external = state.external.filter((x) => x.id !== Number(id));
    return { ok: true };
  },
};

export { state as mockState, emitLog };
