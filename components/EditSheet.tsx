"use client";

import { useEffect, useState, type ReactNode } from "react";
import { CONTRACT_TYPES, daysInMonth, type Fields } from "../lib/fields";

export type EditTarget = "contract_type" | "deposit" | "monthly_rent" | "period";

type Props = {
  target: EditTarget;
  fields: Fields;
  saving: boolean;
  error: string | null;
  onSave: (patch: Partial<Fields>) => void;
  onClose: () => void;
};

/** M-EDIT-01: 바깥을 누르거나 「취소」하면 창만 닫고 값은 바꾸지 않는다. */
export function EditSheet(props: Props) {
  const { target, onClose } = props;
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="scrim" onClick={(e) => e.target === e.currentTarget && onClose()}>
      {target === "contract_type" ? (
        <TypeSheet {...props} />
      ) : target === "period" ? (
        <PeriodSheet {...props} />
      ) : (
        <AmountSheet {...props} />
      )}
    </div>
  );
}

function Sheet({ title, help, error, children }: { title: string; help: string; error: string | null; children: ReactNode }) {
  return (
    <div className="sheet" role="dialog" aria-modal="true" aria-label={title}>
      <h2>{title}</h2>
      <p className="sub">{help}</p>
      {error && (
        <p className="note error" role="alert">
          {error}
        </p>
      )}
      {children}
    </div>
  );
}

function TypeSheet({ fields, saving, error, onSave, onClose }: Props) {
  return (
    <Sheet title="계약 유형 수정" help="AI가 잘못 읽었다면 맞는 유형을 골라 주세요." error={error}>
      <div className="options">
        {CONTRACT_TYPES.map((type) => (
          <button
            key={type}
            disabled={saving}
            aria-pressed={fields.contract_type === type}
            onClick={() => onSave({ contract_type: type })}
          >
            {type}
          </button>
        ))}
      </div>
      <button className="btn" onClick={onClose}>
        취소
      </button>
    </Sheet>
  );
}

function AmountSheet({ target, saving, error, onSave, onClose }: Props) {
  const isDeposit = target === "deposit";
  const unit = isDeposit ? "만원" : "원";
  const [digits, setDigits] = useState("");
  const press = (key: string) =>
    setDigits((current) => {
      const next = (current + key).replace(/^0+(?=\d)/, "");
      return next.length > 9 ? current : next;
    });

  return (
    <Sheet
      title={isDeposit ? "보증금 수정" : "월세 수정"}
      help={isDeposit ? "만원 단위로 입력해 주세요. 예: 1500 → 1500만원" : "원 단위로 입력해 주세요. 예: 500000 → 500,000원"}
      error={error}
    >
      <output className="amount" aria-live="polite">
        {digits ? Number(digits).toLocaleString("ko-KR") : ""} {unit}
      </output>
      <div className="keys">
        {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((key) => (
          <button key={key} onClick={() => press(key)}>
            {key}
          </button>
        ))}
        <button onClick={() => setDigits("")}>전체 지우기</button>
        <button onClick={() => press("0")}>0</button>
        <button onClick={() => press("00")}>00</button>
        <button style={{ gridColumn: 3 }} onClick={() => setDigits((d) => d.slice(0, -1))} aria-label="한 글자 지우기">
          ←
        </button>
      </div>
      <div className="sheet-actions">
        <button className="btn" onClick={onClose}>
          취소
        </button>
        <button
          className="btn primary"
          disabled={saving || digits === ""}
          onClick={() => {
            const won = Number(digits) * (isDeposit ? 10_000 : 1);
            onSave(isDeposit ? { deposit: won } : { monthly_rent: won });
          }}
        >
          입력 완료
        </button>
      </div>
    </Sheet>
  );
}

type Parts = { year: number; month: number; day: number };

function toParts(value: string | null, addYears: number): Parts {
  if (value) {
    const [year, month, day] = value.split("-").map(Number);
    return { year, month, day };
  }
  const now = new Date();
  return { year: now.getFullYear() + addYears, month: now.getMonth() + 1, day: Math.min(now.getDate(), 28) };
}

const toDate = ({ year, month, day }: Parts) =>
  `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

function step(parts: Parts, key: keyof Parts, delta: number): Parts {
  const next = { ...parts };
  const wrap = (v: number, max: number) => ((v - 1 + max) % max) + 1;
  if (key === "year") next.year = Math.min(2100, Math.max(2000, next.year + delta));
  if (key === "month") next.month = wrap(next.month + delta, 12);
  if (key === "day") next.day = wrap(next.day + delta, daysInMonth(next.year, next.month));
  next.day = Math.min(next.day, daysInMonth(next.year, next.month));
  return next;
}

function PeriodSheet({ fields, saving, error, onSave, onClose }: Props) {
  const [start, setStart] = useState(() => toParts(fields.start_date, 0));
  const [end, setEnd] = useState(() => toParts(fields.end_date, 2));
  const units = [
    ["year", "년"],
    ["month", "월"],
    ["day", "일"],
  ] as const;

  return (
    <Sheet title="계약 기간 수정" help="▲ ▼를 눌러 날짜를 맞춰 주세요." error={error}>
      {(
        [
          ["시작일", start, setStart],
          ["종료일", end, setEnd],
        ] as const
      ).map(([label, parts, set]) => (
        <fieldset key={label} style={{ border: 0 }}>
          <legend>
            <strong>{label}</strong>
          </legend>
          <div className="stepper">
            {units.map(([key, unit]) => (
              <div key={key}>
                <button aria-label={`${label} ${unit} 올리기`} onClick={() => set(step(parts, key, 1))}>
                  ▲
                </button>
                <span>
                  {parts[key]}
                  {unit}
                </span>
                <button aria-label={`${label} ${unit} 내리기`} onClick={() => set(step(parts, key, -1))}>
                  ▼
                </button>
              </div>
            ))}
          </div>
        </fieldset>
      ))}
      <div className="sheet-actions">
        <button className="btn" onClick={onClose}>
          취소
        </button>
        <button
          className="btn primary"
          disabled={saving}
          onClick={() => onSave({ start_date: toDate(start), end_date: toDate(end) })}
        >
          선택 완료
        </button>
      </div>
    </Sheet>
  );
}
