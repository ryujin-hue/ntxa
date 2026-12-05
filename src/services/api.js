/**
 * REST client for the NTXA backend.
 *
 * The backend URL is resolved at request time so it can be changed at runtime
 * from the Settings page and persisted in localStorage. When no backend is
 * configured - or the server cannot be reached - requests fail loudly with a
 * typed error so the UI can show an honest "not connected" state.
 */

const STORAGE_KEY = 'ntxa.apiBaseUrl';
const ENV_BASE = (import.meta.env.VITE_API_BASE_URL || '').trim();

export const BACKEND_UNCONFIGURED = 'BACKEND_UNCONFIGURED';
export const BACKEND_UNREACHABLE = 'BACKEND_UNREACHABLE';
export const BACKEND_HTTP_ERROR = 'BACKEND_HTTP_ERROR';

/* ----------------------------- base url handling ---------------------------- */

function sanitize(url) {
  return String(url || '').trim().replace(/\/+$/, '');
}

export function getApiBaseUrl() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored && stored.trim()) return sanitize(stored);
  } catch {
    /* localStorage unavailable */
  }
  return sanitize(ENV_BASE);
}

export function setApiBaseUrl(url) {
  const clean = sanitize(url);
  try {
    if (clean) localStorage.setItem(STORAGE_KEY, clean);
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* ignore */
  }
  return clean;
}

export function isConfigured() {
  return getApiBaseUrl().length > 0;
}

/* ----------------------------- connection state ---------------------------- */

const statusListeners = new Set();

let status = isConfigured() ? 'unknown' : 'unconfigured';
let lastError = null;

function setStatus(next, error = null) {
  if (status === next && lastError === error) return;
  status = next;
  lastError = error;
  statusListeners.forEach((fn) => fn(status, error));
}

export function getBackendStatus() {
  return status;
}

export function getLastError() {
  return lastError;
}

export function onBackendStatus(fn) {
  statusListeners.add(fn);
  return () => statusListeners.delete(fn);
}

function backendError(code, message) {
  const err = new Error(message);
  err.code = code;
  return err;
}

/* --------------------------------- requests -------------------------------- */

async function request(method, path, body, options = {}) {
  const base = getApiBaseUrl();

  if (!base) {
    const err = backendError(BACKEND_UNCONFIGURED, 'Backend belum disambung. Tetapkan URL backend dalam halaman Settings.');
    setStatus('unconfigured', err.message);
    throw err;
  }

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

    let res;
    try {
      res = await fetch(`${base}${path}`, init);
    } catch (cause) {
      const err = backendError(BACKEND_UNREACHABLE, `Tidak dapat menghubungi backend di ${base}. Periksa URL, VPN, atau tunnel.`);
      err.cause = cause;
      setStatus('disconnected', err.message);
      throw err;
    }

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
      const message = (data && data.error) || `Permintaan gagal (${res.status})`;
      const err = backendError(BACKEND_HTTP_ERROR, message);
      err.status = res.status;
      setStatus('connected', err.message);
      throw err;
    }

    setStatus('connected', null);
    return data;
  } catch (err) {
    if (err.code === BACKEND_UNCONFIGURED || err.code === BACKEND_UNREACHABLE || err.code === BACKEND_HTTP_ERROR) throw err;
    const wrapped = backendError(BACKEND_UNREACHABLE, `Permintaan ke ${base} gagal: ${err.message}`);
    setStatus('disconnected', wrapped.message);
    throw wrapped;
  } finally {
    clearTimeout(timeout);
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
  health: () => request('GET', '/api/health'),
  stats: () => request('GET', '/api/stats'),
  systemInfo: () => request('GET', '/api/system/info'),
  saveSystemSettings: (body) => request('PUT', '/api/system/settings', body),
  restart: () => request('POST', '/api/system/restart'),
  backup: () => request('GET', '/api/system/backup'),
  restore: (file) => {
    const form = new FormData();
    form.append('file', file);
    return request('POST', '/api/system/restore', form);
  },

  // ----- logs -----
  logs: (params) => request('GET', `/api/logs${q(params)}`),
  clearLogs: () => request('DELETE', '/api/logs'),

  // ----- bots -----
  bots: () => request('GET', '/api/bots'),
  bot: (id) => request('GET', `/api/bots/${id}`),
  createBot: (body) => request('POST', '/api/bots', body),
  updateBot: (id, body) => request('PUT', `/api/bots/${id}`, body),
  deleteBot: (id) => request('DELETE', `/api/bots/${id}`),
  botAction: (id, action) => request('POST', `/api/bots/${id}/${action}`),

  // ----- bot settings & rules -----
  settings: (id) => request('GET', `/api/bots/${id}/settings`),
  saveSettings: (id, body) => request('PUT', `/api/bots/${id}/settings`, body),
  rules: (id) => request('GET', `/api/bots/${id}/rules`),
  createRule: (id, body) => request('POST', `/api/bots/${id}/rules`, body),
  updateRule: (id, ruleId, body) => request('PUT', `/api/bots/${id}/rules/${ruleId}`, body),
  toggleRule: (id, ruleId) => request('POST', `/api/bots/${id}/rules/${ruleId}/toggle`),
  deleteRule: (id, ruleId) => request('DELETE', `/api/bots/${id}/rules/${ruleId}`),

  // ----- custom code -----
  code: (id) => request('GET', `/api/bots/${id}/code`),
  saveCode: (id, body) => request('PUT', `/api/bots/${id}/code`, body),
  testCode: (id, body) => request('POST', `/api/bots/${id}/code/test`, body || {}),

  // ----- groups & broadcast -----
  groups: () => request('GET', '/api/groups'),
  updateGroup: (id, body) => request('PATCH', `/api/groups/${id}`, body),
  broadcast: (body) => request('POST', '/api/broadcast', body),

  // ----- sticker studio -----
  stickers: () => request('GET', '/api/stickers'),
  createSticker: (body) => request('POST', '/api/stickers', body),
  sendSticker: (id, body) => request('POST', `/api/stickers/${id}/send`, body),

  // ----- external bots (.zip upload) -----
  external: () => request('GET', '/api/external'),
  createExternal: (form) => request('POST', '/api/external', form),
  externalAction: (id, action) => request('POST', `/api/external/${id}/${action}`, {}),
  deleteExternal: (id) => request('DELETE', `/api/external/${id}`),
};

/** Probes the configured backend and updates the connection status. */
export async function probeBackend() {
  if (!isConfigured()) {
    const err = backendError(
      BACKEND_UNCONFIGURED,
      'Backend belum disambung. Tetapkan URL backend dalam halaman Settings.',
    );
    setStatus('unconfigured', err);
    return 'unconfigured';
  }
  try {
    await request('GET', '/api/health', undefined, { timeout: 6000 });
    return 'connected';
  } catch (err) {
    return err.code === BACKEND_HTTP_ERROR ? 'connected' : 'disconnected';
  }
}
