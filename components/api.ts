export class NetworkError extends Error {}

export async function request<T>(url: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, init);
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    throw new NetworkError();
  }
  // 배포 서버는 한 번에 받는 용량이 약 4MB라, 넘으면 앱에 닿기 전에 거절된다.
  if (response.status === 413) throw new Error("파일 용량이 너무 커요. 합쳐서 4MB 이하로 올려 주세요.");
  const body = await response.json().catch(() => null);
  if (!response.ok) throw new Error(body?.error ?? "서버에서 문제가 생겼어요. 잠시 후 다시 시도해 주세요.");
  return body as T;
}
