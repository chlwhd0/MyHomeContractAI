/**
 * 공개 사이트의 요금을 막는 최소한의 제한. 서버 인스턴스마다 따로 세므로 완전하지 않다.
 * 실제 상한은 Claude Console의 사용 한도로 건다.
 */
const WINDOW_MS = 10 * 60 * 1000;
export const PER_CLIENT = 10;
export const PER_DAY = 200;

const clients = new Map<string, number[]>();
let day = { start: 0, count: 0 };

export function allow(client: string, now = Date.now()): boolean {
  if (now - day.start > 24 * 60 * 60 * 1000) {
    day = { start: now, count: 0 };
    clients.clear();
  }
  const recent = (clients.get(client) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= PER_CLIENT || day.count >= PER_DAY) return false;
  clients.set(client, [...recent, now]);
  day.count++;
  return true;
}
