import { io } from 'socket.io-client';

import { getApiBaseUrl, isConfigured, onBackendStatus } from './api.js';

let socket = null;
let connected = false;

const statusListeners = new Set();
const logListeners = new Set();
const stateListeners = new Set();

function emitStatus() {
  statusListeners.forEach((fn) => fn(connected));
}

export function onSocketStatus(fn) {
  statusListeners.add(fn);
  fn(connected);
  return () => statusListeners.delete(fn);
}

export function onRealtimeLog(fn) {
  logListeners.add(fn);
  return () => logListeners.delete(fn);
}

export function onBotState(fn) {
  stateListeners.add(fn);
  return () => stateListeners.delete(fn);
}

function teardown() {
  if (socket) {
    socket.removeAllListeners();
    socket.disconnect();
    socket = null;
  }
  connected = false;
  emitStatus();
}

function handleLog(row) {
  logListeners.forEach((fn) => fn(row));
}

function handleState(snap) {
  stateListeners.forEach((fn) => fn(snap));
}

/**
 * Opens the realtime connection. Returns null when no backend is configured -
 * the UI then renders an honest "not connected" state instead of fake events.
 */
export function connectSocket() {
  if (socket) return socket;

  const base = getApiBaseUrl();
  if (!base || !isConfigured()) {
    connected = false;
    emitStatus();
    return null;
  }

  socket = io(base, {
    transports: ['websocket', 'polling'],
    reconnectionDelay: 1000,
    reconnectionDelayMax: 8000,
    timeout: 8000,
  });

  socket.on('connect', () => {
    connected = true;
    emitStatus();
  });
  socket.on('disconnect', () => {
    connected = false;
    emitStatus();
  });
  socket.on('connect_error', () => {
    connected = false;
    emitStatus();
  });
  socket.on('log', handleLog);
  socket.on('bot:state', handleState);
  socket.on('ext:state', handleState);

  return socket;
}

export function disconnectSocket() {
  teardown();
}

/** Reconnects using the current backend URL (after it is changed in Settings). */
export function reconnectSocket() {
  teardown();
  return connectSocket();
}

export function isSocketConnected() {
  return connected;
}

// A changed or cleared backend URL must tear down the old connection.
onBackendStatus((status) => {
  if (status === 'unconfigured') teardown();
});
