"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { EXAMPLE, useApp } from "../lib/app-state";
import { missingFields, type Fields } from "../lib/fields";
import { request, NetworkError } from "./api";
import { Shell } from "./Shell";

type Loaded = { fields: Fields; sample: boolean };

/** 해설 화면이 쓸 확정값. 서버의 임시 보관에 없으면 저장한 기록을 쓴다. */
export function useContract(id: string) {
  const router = useRouter();
  const app = useApp();
  const [live, setLive] = useState<Loaded | null>(null);
  const [error, setError] = useState<string | null>(null);
  const saved = id === EXAMPLE.id ? EXAMPLE : app.saved.find((s) => s.id === id);
  const stored = app.loggedIn && saved ? { fields: saved.fields, sample: saved.sample } : null;

  const load = useCallback(async () => {
    if (id === EXAMPLE.id) return;
    setError(null);
    try {
      const state = await request<{ sample: boolean; confirmed: Fields }>(`/api/contracts/${id}/extraction`);
      if (missingFields(state.confirmed).length > 0) router.replace(`/analyze/${id}`);
      else setLive({ fields: state.confirmed, sample: state.sample });
    } catch (e) {
      setError(e instanceof NetworkError ? "연결이 끊겼어요. 다시 시도해 주세요." : (e as Error).message);
    }
  }, [id, router]);

  useEffect(() => {
    void load();
  }, [load]);

  const contract = live ?? (error || id === EXAMPLE.id ? stored : null);
  const fallback = (
    <Shell tab="analyze" title="계약 해설" back={() => router.push("/analyze")}>
      {error || (id === EXAMPLE.id && !stored) ? (
        <div className="center-block">
          <p className="mark">!</p>
          <p role="alert">{error ?? "로그인 후 볼 수 있어요."}</p>
          <button className="btn primary" onClick={() => void load()}>
            다시 시도
          </button>
          <button className="btn" onClick={() => router.push("/analyze/upload")}>
            다시 올리기
          </button>
        </div>
      ) : (
        [0, 1, 2].map((i) => <div className="skeleton" key={i} aria-hidden="true" />)
      )}
    </Shell>
  );
  return { contract, saved: stored ? saved : undefined, fallback };
}
