import { useCallback, useEffect, useState } from 'react';

import {
  BACKEND_UNCONFIGURED,
  BACKEND_UNREACHABLE,
  getApiBaseUrl,
  getBackendStatus,
  getLastError,
  isConfigured,
  onBackendStatus,
  probeBackend,
  setApiBaseUrl,
} from '../services/api.js';
import { connectSocket, disconnectSocket, onSocketStatus, reconnectSocket } from '../services/socket.js';

/** True when the failure means "no usable backend" rather than a user error. */
export function isBackendDown(error) {
  if (!error) return false;
  return error.code === BACKEND_UNCONFIGURED || error.code === BACKEND_UNREACHABLE;
}

export function useBackend() {
  const [status, setStatus] = useState(getBackendStatus());
  const [error, setError] = useState(getLastError());
  const [url, setUrl] = useState(getApiBaseUrl());
  const [live, setLive] = useState(false);
  const [checking, setChecking] = useState(false);

  useEffect(
    () =>
      onBackendStatus((next, err) => {
        setStatus(next);
        setError(err);
      }),
    [],
  );

  useEffect(() => onSocketStatus(setLive), []);

  const refresh = useCallback(async () => {
    setChecking(true);
    const next = await probeBackend();
    setUrl(getApiBaseUrl());
    setChecking(false);
    return next;
  }, []);

  const saveUrl = useCallback(
    async (nextUrl) => {
      setApiBaseUrl(nextUrl);
      setUrl(getApiBaseUrl());
      reconnectSocket();
      return refresh();
    },
    [refresh],
  );

  useEffect(() => {
    connectSocket();
    refresh();
    return () => disconnectSocket();
  }, [refresh]);

  const down = status === 'unconfigured' || status === 'disconnected' || isBackendDown(error);

  return {
    status,
    error,
    url,
    live,
    checking,
    configured: isConfigured(),
    isDown: down,
    saveUrl,
    refresh,
  };
}
