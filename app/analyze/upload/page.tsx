"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, type ChangeEvent } from "react";
import { request, NetworkError } from "../../../components/api";
import { NetworkModal } from "../../../components/NetworkModal";
import { Shell } from "../../../components/Shell";
import { checkFiles, RETENTION_NOTICE, type UploadLimits } from "../../../lib/limits";
import { SAMPLES } from "../../../lib/samples";

export default function Upload() {
  const router = useRouter();
  const fileInput = useRef<HTMLInputElement>(null);
  const cameraInput = useRef<HTMLInputElement>(null);
  const sending = useRef(false);
  const retry = useRef<() => void>(() => {});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [offline, setOffline] = useState(false);
  const [showSamples, setShowSamples] = useState(false);
  const [simulateError, setSimulateError] = useState(false);

  async function send(source: { files: File[] } | { sample: string }, key: string) {
    if (sending.current) return;
    sending.current = true;
    setBusy(true);
    setError(null);
    retry.current = () => void send(source, key);
    try {
      const form = new FormData();
      if ("files" in source) {
        const limits = await request<UploadLimits>("/api/analysis/config");
        const problem = checkFiles(source.files, limits);
        if (problem) throw new Error(problem);
        source.files.forEach((file) => form.append("files", file));
      } else {
        form.append("sample", source.sample);
      }
      if (simulateError) form.append("simulateError", "1");
      const { id } = await request<{ id: string }>("/api/contracts/upload", {
        method: "POST",
        body: form,
        headers: { "x-request-key": key },
      });
      router.push(`/analyze/${id}`);
      return; // 화면이 바뀔 때까지 버튼을 잠가 둔다.
    } catch (e) {
      if (e instanceof NetworkError) setOffline(true);
      else setError((e as Error).message);
    }
    sending.current = false;
    setBusy(false);
  }

  const picked = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (files.length) void send({ files }, crypto.randomUUID()); // 선택을 취소하면 아무것도 하지 않는다.
  };

  return (
    <Shell tab="analyze" title="촬영·업로드" back={() => router.push("/analyze")}>
      <h1>계약서 전체가 보이도록 촬영해 주세요</h1>
      <p className="sub">흔들림 없이, 글자가 또렷하게 보이면 정확하게 읽을 수 있어요.</p>
      <div className="shot" role="status">
        {busy ? "올리는 중이에요…" : "계약서 사진이나 PDF를 골라 주세요"}
      </div>
      <p className="note">{RETENTION_NOTICE} 저장은 로그인 후 선택할 수 있어요.</p>
      {error && (
        <p className="note error" role="alert">
          {error}
        </p>
      )}

      <input ref={fileInput} type="file" accept="image/jpeg,image/png,application/pdf" multiple hidden onChange={picked} />
      <input ref={cameraInput} type="file" accept="image/*" capture="environment" hidden onChange={picked} />
      <button className="btn primary" disabled={busy} onClick={() => fileInput.current?.click()}>
        파일 선택
      </button>
      <button className="btn" disabled={busy} onClick={() => cameraInput.current?.click()}>
        촬영하기
      </button>
      <p className="sub">카메라를 쓸 수 없으면 「파일 선택」으로 올려 주세요.</p>

      <button className="btn" disabled={busy} aria-expanded={showSamples} onClick={() => setShowSamples((v) => !v)}>
        예시 데이터 채우기
      </button>
      {showSamples &&
        SAMPLES.map((sample) => (
          <button
            className="card"
            key={sample.id}
            disabled={busy}
            onClick={() => void send({ sample: sample.id }, crypto.randomUUID())}
          >
            <strong>{sample.label}</strong>
            <span className="sub">개인정보가 없는 가상 계약서</span>
          </button>
        ))}
      <label className="toggle">
        <input type="checkbox" checked={simulateError} onChange={(e) => setSimulateError(e.target.checked)} />
        오류 Fallback 체험 (읽기 실패를 일부러 만들어요)
      </label>

      {offline && (
        <NetworkModal
          onClose={() => setOffline(false)}
          onRetry={() => {
            setOffline(false);
            retry.current();
          }}
        />
      )}
    </Shell>
  );
}
