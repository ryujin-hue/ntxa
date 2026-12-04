import { mock } from './mock.js';

const rawBase = (import.meta.env.VITE_API_BASE_URL || '').trim();
export const API_BASE = rawBase.replace(/\/+$/, '');

const listeners = new Set();
let backendMode = 'unknown'; // 'live' | 'mock' | 'unknown'
let lastError = null;

export function onModeChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function setMode(mode, error = null) {
  if (backendMode === mode && lastError === error) return;
  backendMode = mode;
  lastError = error;
  listeners.forEach((fn) => fn(mode, error));
}

export function getBackendMode() {
  return backendMode;
}

export function getLastError() {
  return lastError;
}

export function isConfigured() {
  return API_BASE.length > 0;
}

async function request(method, path, body, options = {}) {
  if (!isConfigured()) throw new Error('NO_BACKEND');

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), options.timeout || 12000);
  try {
    const init = { method, headers: {}, signal: controller.signal };
    if (body instanceof FormData) {
      init.body = body;
    } else if (body !== undefined) {
      init.headers['Content-Type'] = 'application/json';
      init.body = JSON.stringify(body);
    }
    const res = await fetch(`${API_BASE}${path}`, init);
    const text = await res.text();
    let data = null;
    if (text) {
      try {
        data = JSON.parse(text);
      } catch {
        data = text;
      }
    }
    if (!res.ok) {
      const message = (data && data.error) || `Terjadi kesalahan (${res.status})`;
      const err = new Error(message);
      err.status = res.status;
      throw err;
    }
    return data;
  } finally {
    clearTimeout(timeout);
  }
}

/**
 * Runs a live request, and transparently falls back to the mock backend when the
 * RaesyaCode server cannot be reached. HTTP errors from a reachable server are
 * surfaced to the caller (they are user-actionable, not connectivity issues).
 */
async function call(live, fallback, options = {}) {
  if (!isConfigured()) {
    setMode('mock');
    return fallback();
  }
  try {
    const result = await live();
    setMode('live');
    return result;
  } catch (err) {
    if (err.status) {
      setMode('live', err.message);
      throw err;
    }
    setMode('mock', err.message);
    return fallback(options);
  }
}

const q = (params) => {
  const search = new URLSearchParams();
  Object.entries(params || {}).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') search.set(k, String(v));
  });
  const s = search.toString();
  return s ? `?${s}` : '';
};

export const api = {
  // ----- system -----
  health: () => call(() => request('GET', '/api/health'), () => mock.health()),
  stats: () => call(() => request('GET', '/api/stats'), () => mock.stats()),
  systemInfo: () => call(() => request('GET', '/api/system/info'), () => mock.systemInfo()),
  saveSystemSettings: (body) => call(() => request('PUT', '/api/system/settings', body), () => mock.saveSystemSettings(body)),
  restart: () => call(() => request('POST', '/api/system/restart'), () => mock.restart()),
  backup: () => call(() => request('GET', '/api/system/backup'), () => mock.backup()),
  restore: (file) => {
    const form = new FormData();
    form.append('file', file);
    return call(() => request('POST', '/api/system/restore', form), () => mock.restore(file));
  },

  // ----- logs -----
  logs: (params) => call(() => request('GET', `/api/logs${q(params)}`), () => mock.logs(params)),
  clearLogs: () => call(() => request('DELETE', '/api/logs'), () => mock.clearLogs()),

  // ----- bots -----
  bots: () => call(() => request('GET', '/api/bots'), () => mock.bots()),
  bot: (id) => call(() => request('GET', `/api/bots/${id}`), () => mock.bot(id)),
  createBot: (body) => call(() => request('POST', '/api/bots', body), () => mock.createBot(body)),
  updateBot: (id, body) => call(() => request('PUT', `/api/bots/${id}`, body), () => mock.updateBot(id, body)),
  deleteBot: (id) => call(() => request('DELETE', `/api/bots/${id}`), () => mock.deleteBot(id)),
  botAction: (id, action) =>
    call(() => request('POST', `/api/bots/${id}/${action}`), () => mock.botAction(id, action)),

  // ----- bot settings & rules -----
  settings: (id) => call(() => request('GET', `/api/bots/${id}/settings`), () => mock.settings(id)),
  saveSettings: (id, body) => call(() => request('PUT', `/api/bots/${id}/settings`, body), () => mock.saveSettings(id, body)),
  rules: (id) => call(() => request('GET', `/api/bots/${id}/rules`), () => mock.rules(id)),
  createRule: (id, body) => call(() => request('POST', `/api/bots/${id}/rules`, body), () => mock.createRule(id, body)),
  updateRule: (id, ruleId, body) =>
    call(() => request('PUT', `/api/bots/${id}/rules/${ruleId}`, body), () => mock.updateRule(id, ruleId, body)),
  toggleRule: (id, ruleId) =>
    call(() => request('POST', `/api/bots/${id}/rules/${ruleId}/toggle`), () => mock.toggleRule(id, ruleId)),
  deleteRule: (id, ruleId) =>
    call(() => request('DELETE', `/api/bots/${id}/rules/${ruleId}`), () => mock.deleteRule(id, ruleId)),

  // ----- custom code -----
  code: (id) => call(() => request('GET', `/api/bots/${id}/code`), () => mock.code(id)),
  saveCode: (id, body) => call(() => request('PUT', `/api/bots/${id}/code`, body), () => mock.saveCode(id, body)),
  testCode: (id, body) => call(() => request('POST', `/api/bots/${id}/code/test`, body || {}), () => mock.testCode(id)),

  // ----- groups & broadcast (backend extension routes) -----
  groups: () => call(() => request('GET', '/api/groups'), () => mock.groups()),
  updateGroup: (id, body) => call(() => request('PATCH', `/api/groups/${id}`, body), () => mock.updateGroup(id, body)),
  broadcast: (body) => call(() => request('POST', '/api/broadcast', body), () => mock.broadcast(body)),

  // ----- sticker studio -----
  stickers: () => call(() => request('GET', '/api/stickers'), () => mock.stickers()),
  createSticker: (body) => call(() => request('POST', '/api/stickers', body), () => mock.createSticker(body)),

  // ----- external bots (.zip upload) -----
  external: () => call(() => request('GET', '/api/external'), () => mock.external()),
  createExternal: (form) => call(() => request('POST', '/api/external', form), () => mock.createExternal(form)),
  externalAction: (id, action) =>
    call(() => request('POST', `/api/external/${id}/${action}`, {}), () => mock.externalAction(id, action)),
  deleteExternal: (id) => call(() => request('DELETE', `/api/external/${id}`), () => mock.deleteExternal(id)),
};

export async function probeBackend() {
  if (!isConfigured()) {
    setMode('mock');
    return 'mock';
  }
  try {
    await request('GET', '/api/health', undefined, { timeout: 5000 });
    setMode('live');
    return 'live';
  } catch (err) {
    setMode(err.status ? 'live' : 'mock', err.message);
    return err.status ? 'live' : 'mock';
  }
}
