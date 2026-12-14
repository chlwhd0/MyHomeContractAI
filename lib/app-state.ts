"use client";

import { useSyncExternalStore } from "react";
import type { Fields } from "./fields";
import type { Snapshots } from "./snapshot";

/**
 * 모의 로그인·저장·이용권. 실제 인증·서버 저장·결제 방식은 미확정이라 이 브라우저에만 둔다.
 */
export type Saved = { id: string; fields: Fields; sample: boolean; date: string; example?: boolean; snapshots?: Snapshots };
export type AppState = {
  loggedIn: boolean;
  saved: Saved[];
  paid: string[];
  alerts: { renew: boolean; expiry: boolean };
  large: boolean;
};

export const EXAMPLE: Saved = {
  id: "example",
  example: true,
  sample: true,
  date: "2026.12.05",
  fields: {
    contract_type: "반전세 (주택)",
    deposit: 80_000_000,
    monthly_rent: 300_000,
    start_date: "2027-03-02",
    end_date: "2028-03-01",
  },
};

const KEY = "naejip-app";
const INITIAL: AppState = { loggedIn: false, saved: [], paid: [], alerts: { renew: false, expiry: false }, large: false };
let cache: { raw: string | null; state: AppState } = { raw: null, state: INITIAL };
const listeners = new Set<() => void>();

function read(): AppState {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {
    return cache.state; // 저장이 막힌 브라우저에서는 화면을 닫을 때까지만 기억한다.
  }
  if (raw !== cache.raw) {
    try {
      cache = { raw, state: { ...INITIAL, ...JSON.parse(raw ?? "{}") } };
    } catch {
      cache = { raw, state: INITIAL };
    }
  }
  return cache.state;
}

export function update(change: (state: AppState) => Partial<AppState>) {
  const next = { ...read(), ...change(read()) };
  const raw = JSON.stringify(next);
  cache = { raw, state: next };
  try {
    localStorage.setItem(KEY, raw);
  } catch {
    cache.raw = null;
  }
  listeners.forEach((l) => l());
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};

export const useApp = () => useSyncExternalStore(subscribe, read, () => INITIAL);

/** 저장한 기록에 해설 원본을 남긴다. 이미 있는 원본은 덮어쓰지 않는다. */
export function keep(id: string, snapshots: Snapshots) {
  update((s) => ({
    saved: s.saved.map((r) => (r.id === id ? { ...r, snapshots: { ...snapshots, ...r.snapshots } } : r)),
  }));
}

export const today = () => {
  const d = new Date();
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, "0")}.${String(d.getDate()).padStart(2, "0")}`;
};
