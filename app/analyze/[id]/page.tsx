"use client";

import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { request, NetworkError } from "../../../components/api";
import { EditSheet, type EditTarget } from "../../../components/EditSheet";
import { NetworkModal } from "../../../components/NetworkModal";
import { Shell } from "../../../components/Shell";
import { formatDate, formatDeposit, formatRent, missingFields, type Fields } from "../../../lib/fields";
import { FAILURE_MESSAGES, READING_STEPS, readingPhase, type FailureReason } from "../../../lib/reading";

type Extraction = {
  status: "uploaded" | "reading" | "done" | "failed";
  reason: FailureReason | null;
  sample: boolean;
  extracted: Fields;
  confirmed: Fields;
};

export default function Review() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const base = `/api/contracts/${id}`;

  const [data, setData] = useState<Extraction | null>(null);
  const [failure, setFailure] = useState<FailureReason | null>(null);
  const [gone, setGone] = useState<string | null>(null);
  const [manual, setManual] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [reading, setReading] = useState(true);

  const [editing, setEditing] = useState<EditTarget | null>(null);
  const [saving, setSaving] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [showMissing, setShowMissing] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const [offline, setOffline] = useState<(() => void) | null>(null);

  const controller = useRef<AbortController | null>(null);
  const busy = useRef(false);

  /** force: 「다시 시도」. 실패한 것도 같은 파일로 다시 읽는다. */
  const read = useCallback(async (force = false) => {
    controller.current?.abort();
    const current = new AbortController();
    controller.current = current;
    setReading(true);
    setFailure(null);
    setElapsed(0);
    const started = Date.now();
    const timer = setInterval(() => {
      const ms = Date.now() - started;
      setElapsed(ms);
      if (readingPhase(ms).timedOut) {
        setFailure("timeout");
        setReading(false);
        current.abort();
      }
    }, 250);
    current.signal.addEventListener("abort", () => clearInterval(timer));

    try {
      let result = await request<Extraction>(`${base}/extraction`, { signal: current.signal });
      if (force || result.status === "uploaded" || result.status === "reading") {
        result = await request<Extraction>(`${base}/extract`, { method: "POST", signal: current.signal });
      }
      if (current.signal.aborted) return;
      setData(result);
      setFailure(result.reason);
      if (result.status === "failed" && Object.values(result.confirmed).some((v) => v !== null)) setManual(true);
      setReading(false);
    } catch (e) {
      if (current.signal.aborted) return;
      if (e instanceof NetworkError) setFailure("network");
      else setGone((e as Error).message);
      setReading(false);
    } finally {
      clearInterval(timer);
    }
  }, [base]);

  useEffect(() => {
    void read();
    return () => controller.current?.abort();
  }, [read]);

  const cancel = async () => {
    controller.current?.abort();
    await request(base, { method: "DELETE" }).catch(() => {});
    router.push("/analyze/upload");
  };

  // 시간 초과처럼 읽은 결과를 받지 못한 경우가 있어, 입력 전에 서버 상태를 다시 가져온다.
  const startManual = async () => {
    try {
      const result = await request<Extraction>(`${base}/extraction`);
      if (result.status === "reading") {
        setSubmitError("아직 읽기를 정리하는 중이에요. 잠시 후 다시 눌러 주세요.");
        return;
      }
      setSubmitError(null);
      setData(result);
      setManual(true);
    } catch (e) {
      if (e instanceof NetworkError) setOffline(() => () => void startManual());
      else setGone((e as Error).message);
    }
  };

  const save = async (patch: Partial<Fields>) => {
    if (busy.current) return;
    busy.current = true;
    setSaving(true);
    setEditError(null);
    try {
      const result = await request<Extraction>(`${base}/fields`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      setData(result);
      setEditing(null);
      setAccepted(false);
      setSubmitError(null);
    } catch (e) {
      // 확정값은 바꾸지 않았으므로 화면에는 이전 값이 그대로 남는다.
      if (e instanceof NetworkError) setOffline(() => () => void save(patch));
      else setEditError((e as Error).message);
    } finally {
      busy.current = false;
      setSaving(false);
    }
  };

  const submit = async () => {
    if (!data || busy.current) return;
    if (missingFields(data.confirmed).length > 0) {
      setShowMissing(true);
      return;
    }
    busy.current = true;
    setSubmitting(true);
    setSubmitError(null);
    try {
      await request(`${base}/analysis`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirm: true }),
      });
      setAccepted(true);
    } catch (e) {
      if (e instanceof NetworkError) setOffline(() => () => void submit());
      setSubmitError(e instanceof NetworkError ? "분석 요청을 보내지 못했어요." : (e as Error).message);
    } finally {
      busy.current = false;
      setSubmitting(false);
    }
  };

  const back = () => router.push("/analyze/upload");
  const closeSheet = useCallback(() => {
    setEditing(null);
    setEditError(null);
  }, []);
  const open = (target: EditTarget) => {
    setEditError(null);
    setEditing(target);
  };

  const overlays = (
    <>
      {editing && data && (
        <EditSheet
          target={editing}
          fields={data.confirmed}
          saving={saving}
          error={editError}
          onSave={save}
          onClose={closeSheet}
        />
      )}
      {offline && (
        <NetworkModal
          onClose={() => setOffline(null)}
          onRetry={() => {
            setOffline(null);
            offline();
          }}
        />
      )}
    </>
  );

  if (gone) {
    return (
      <Shell tab="analyze" title="정보 확인·수정" back={back}>
        <div className="center-block">
          <p className="mark">!</p>
          <p role="alert">{gone}</p>
          <button className="btn primary" onClick={back}>
            다시 올리기
          </button>
        </div>
      </Shell>
    );
  }

  if (reading) {
    const phase = readingPhase(elapsed);
    return (
      <Shell tab="analyze" title="정보 확인·수정" back={() => void cancel()}>
        <h1>계약서를 읽고 있어요</h1>
        <ol className="steps" aria-live="polite">
          {READING_STEPS.map((label, i) => (
            <li key={label} className={i < phase.step ? "past" : i === phase.step ? "now" : ""}>
              {i < phase.step ? "✓" : i === phase.step ? "●" : "○"} {label}
            </li>
          ))}
        </ol>
        {phase.slow && <p className="note warn">조금 더 걸리고 있어요</p>}
        {[0, 1, 2, 3].map((i) => (
          <div className="skeleton" key={i} aria-hidden="true" />
        ))}
        {phase.showCancel && (
          <button className="btn" onClick={() => void cancel()}>
            취소
          </button>
        )}
      </Shell>
    );
  }

  const fields = data?.confirmed;

  if (failure && !manual) {
    const masking = failure === "masking";
    const retry = () => {
      if (failure === "blur" || masking) back();
      else void read(true);
    };
    return (
      <Shell tab="analyze" title="정보 확인·수정" back={back}>
        <div className="center-block">
          <p className="mark">!</p>
          <h1>계약서를 읽지 못했어요</h1>
          <p role="alert">{FAILURE_MESSAGES[failure]}</p>
          <button className="btn primary" onClick={retry}>
            {masking ? "다시 촬영" : "다시 시도"}
          </button>
          <button className="btn" onClick={() => void startManual()}>
            직접 입력
          </button>
          {submitError && <p className="note">{submitError}</p>}
        </div>
        {overlays}
      </Shell>
    );
  }

  if (!data || !fields) return null;

  if (!manual && data.status === "done" && missingFields(fields).length === 5) {
    return (
      <Shell tab="analyze" title="정보 확인·수정" back={back}>
        <div className="center-block">
          <p className="mark">?</p>
          <h1>읽은 항목이 없어요</h1>
          <p>계약서가 아니거나 핵심 부분이 잘렸을 수 있어요. 계약서 전체가 보이게 다시 찍어 주세요.</p>
          <button className="btn primary" onClick={back}>
            다시 촬영
          </button>
          <button className="btn" onClick={() => setManual(true)}>
            직접 입력
          </button>
        </div>
      </Shell>
    );
  }

  const missing = missingFields(fields);
  const rows: { target: EditTarget; label: string; value: string | null }[] = [
    { target: "contract_type", label: "계약 유형", value: fields.contract_type },
    { target: "deposit", label: "보증금", value: fields.deposit === null ? null : formatDeposit(fields.deposit) },
    { target: "monthly_rent", label: "월세", value: fields.monthly_rent === null ? null : formatRent(fields.monthly_rent) },
    {
      target: "period",
      label: "계약 기간",
      value:
        fields.start_date && fields.end_date ? `${formatDate(fields.start_date)} ~ ${formatDate(fields.end_date)}` : null,
    },
  ];

  return (
    <Shell
      tab="analyze"
      title="정보 확인·수정"
      back={back}
      footer={
        <>
          <button className="btn" onClick={back}>
            다시 촬영
          </button>
          <button className="btn primary" onClick={() => void submit()} disabled={submitting || accepted}>
            {submitting ? "보내는 중…" : "확인 완료 · 분석 시작"}
          </button>
        </>
      }
    >
      <h1>{manual ? "계약 정보를 입력해 주세요" : "AI가 읽은 내용이 맞나요?"}</h1>
      <p className="sub">틀린 곳은 직접 고칠 수 있어요. 확인 후 분석이 시작돼요.</p>
      {data.sample && <span className="badge">예시 데이터</span>}
      {accepted && (
        <p className="note ok" role="status">
          분석 요청이 접수됐어요. 쉬운 해설 기능은 다음 단계에서 제공돼요.
        </p>
      )}
      {submitError && (
        <p className="note error" role="alert">
          {submitError} 값은 그대로 있어요. 「확인 완료 · 분석 시작」을 눌러 다시 시도해 주세요.
        </p>
      )}
      {showMissing && missing.length > 0 && (
        <p className="note warn" role="alert">
          빈 항목이 있어요. 「확인 필요」 항목을 채워 주세요.
        </p>
      )}
      <dl style={{ display: "contents" }}>
        {rows.map((row) => (
          <div className={`card row${row.value === null ? " missing" : ""}`} key={row.target}>
            <div>
              <dt>{row.label}</dt>
              <dd>{row.value ?? "확인 필요"}</dd>
            </div>
            <button className="text-button" onClick={() => open(row.target)} aria-label={`${row.label} 수정`}>
              수정
            </button>
          </div>
        ))}
      </dl>
      <p className="note warn">금액이 계약서와 다르면 해설을 보여드릴 수 없어요. 꼭 확인해 주세요.</p>
      {overlays}
    </Shell>
  );
}
