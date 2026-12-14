"use client";

import { useState } from "react";
import { today } from "../lib/app-state";
import { BASIS_UPDATES, changesFor, exampleUpdate, type Change } from "../lib/basis-updates";
import type { Snapshot } from "../lib/snapshot";

/** 저장한 해설 위에 붙는 안내. 원문은 바꾸지 않고 바뀐 근거를 덧붙인다. */
export function useChanges(snapshot: Snapshot | undefined) {
  const [demo, setDemo] = useState(false);
  if (!snapshot) return { notice: null, changed: {} as Record<string, string> };

  const example = demo ? exampleUpdate(snapshot, today()) : null;
  const changes: Change[] = changesFor(snapshot, example ? [...BASIS_UPDATES, example] : BASIS_UPDATES);
  const changed = Object.fromEntries(changes.flatMap((c) => c.items.map((title) => [title, c.update.changedOn])));

  const notice = (
    <>
      <p className="note">{snapshot.createdOn}에 저장한 해설이에요. 다시 열어도 같은 내용을 보여드려요.</p>
      {changes.map(({ update, items }) => (
        <section className="card changed" key={`${update.law}${update.article}${update.changedOn}`}>
          <strong>근거가 바뀌었어요</strong>
          {update.example && <p className="note warn">가상 예시예요. 실제 법 개정이 아니에요.</p>}
          <p>
            {update.law} {update.article} · 근거 날짜 {update.changedOn}
          </p>
          <p>이전 내용: {update.before}</p>
          <p>바뀐 내용: {update.after}</p>
          <p className="sub">영향 받는 항목: {items.join(", ")}</p>
          <p className="sub">아래 해설은 저장 당시 그대로예요.</p>
          <a className="basis" href={update.url} target="_blank" rel="noreferrer">
            바뀐 근거 원문 보기
          </a>
        </section>
      ))}
      <button className="btn" onClick={() => setDemo(!demo)}>
        {demo ? "근거 변경 예시 닫기" : "근거 변경 예시 보기"}
      </button>
    </>
  );
  return { notice, changed };
}
