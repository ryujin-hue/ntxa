import { io } from 'socket.io-client';
import { API_BASE, isConfigured, onModeChange } from './api.js';
import { subscribeMock } from './mock.js';

let socket = null;
let unsubscribeMock = null;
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

function handleLog(row) {
  logListeners.forEach((fn) => fn(row));
}

function handleState(snap) {
  stateListeners.forEach((fn) => fn(snap));
}

export function connectSocket() {
  if (socket) return socket;

  if (isConfigured()) {
    socket = io(API_BASE, {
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
    socket.on('log', handleLog);
    socket.on('bot:state', handleState);
    socket.on('ext:state', handleState);
    socket.on('connect_error', () => {
      connected = false;
      emitStatus();
    });
  }

  // Mock stream is always available so the realtime panel stays alive in demo mode.
  unsubscribeMock = subscribeMock(handleLog);

  onModeChange((mode) => {
    if (mode === 'mock' && socket) {
      socket.disconnect();
      socket = null;
      connected = false;
      emitStatus();
    }
  });

  return socket;
}

export function disconnectSocket() {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
  if (unsubscribeMock) {
    unsubscribeMock();
    unsubscribeMock = null;
  }
  connected = false;
  emitStatus();
}

export function isSocketConnected() {
  return connected;
}
