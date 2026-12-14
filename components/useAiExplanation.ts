"use client";

import { useEffect, useState } from "react";
import type { Check, Clause } from "../lib/explain";
import type { Fields } from "../lib/fields";
import { request } from "./api";

type Explanation = { checks: Check[]; clauses: Clause[] };
export type AiState = { status: "loading" } | { status: "ai"; data: Explanation } | { status: "fallback" };

const running = new Map<string, Promise<Explanation>>();

/** 같은 값의 해설은 이 탭에서 한 번만 요청한다. */
export function useAiExplanation(id: string, fields: Fields | undefined): AiState {
  const [state, setState] = useState<AiState>({ status: "loading" });
  const key = fields ? `ai:${id}:${JSON.stringify(fields)}` : null;

  useEffect(() => {
    if (!key) return;
    let active = true;
    const stored = sessionStorage.getItem(key);
    if (stored) {
      setState({ status: "ai", data: JSON.parse(stored) as Explanation });
      return;
    }
    setState({ status: "loading" });
    let promise = running.get(key);
    if (!promise) {
      promise = request<Explanation>(`/api/contracts/${id}/explain`, {
        method: "POST",
        signal: AbortSignal.timeout(90_000),
      }).finally(() => running.delete(key));
      running.set(key, promise);
    }
    promise.then(
      (data) => {
        sessionStorage.setItem(key, JSON.stringify(data));
        if (active) setState({ status: "ai", data });
      },
      () => active && setState({ status: "fallback" }),
    );
    return () => {
      active = false;
    };
  }, [id, key]);

  return state;
}
