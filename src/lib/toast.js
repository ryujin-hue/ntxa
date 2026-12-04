import { useEffect, useState } from 'react';

let listeners = new Set();
let items = [];
let seq = 0;

function emit() {
  const snapshot = items;
  listeners.forEach((fn) => fn(snapshot));
}

export function toast(message, tone = 'info') {
  const id = ++seq;
  items = [...items, { id, message, tone }];
  emit();
  setTimeout(() => {
    items = items.filter((t) => t.id !== id);
    emit();
  }, 4200);
  return id;
}

export function dismissToast(id) {
  items = items.filter((t) => t.id !== id);
  emit();
}

export function useToasts() {
  const [snapshot, setSnapshot] = useState(items);
  useEffect(() => {
    listeners.add(setSnapshot);
    return () => {
      listeners.delete(setSnapshot);
    };
  }, []);
  return snapshot;
}
