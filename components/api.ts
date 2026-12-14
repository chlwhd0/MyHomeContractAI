export class NetworkError extends Error {}

export async function request<T>(url: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, init);
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    throw new NetworkError();
  }
  const body = await response.json().catch(() => null);
  if (!response.ok) throw new Error(body?.error ?? "서버에서 문제가 생겼어요. 잠시 후 다시 시도해 주세요.");
  return body as T;
}
