import { cookies } from "next/headers";

export const ACCESS_TOKEN_COOKIE = "clientlane_access_token";

export type ApiError = {
  message: string;
  status?: number;
};

export function getApiBaseUrl() {
  return process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8080";
}

export async function getServerAccessToken() {
  const cookieStore = await cookies();
  return cookieStore.get(ACCESS_TOKEN_COOKIE)?.value ?? null;
}

export async function serverApiFetch<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  const token = await getServerAccessToken();
  return serverApiFetchWithToken<T>(path, token, init);
}

export async function serverApiFetchWithToken<T>(
  path: string,
  token: string | null,
  init?: RequestInit,
): Promise<T> {
  const headers = new Headers(init?.headers);
  headers.set("Content-Type", "application/json");

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const res = await fetch(`${getApiBaseUrl()}${path}`, {
    ...init,
    headers,
    cache: "no-store",
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    const message = text ? safeMessage(text) : `Request failed (${res.status})`;
    const err: ApiError = { message, status: res.status };
    throw err;
  }

  return (await res.json()) as T;
}

function safeMessage(text: string) {
  try {
    const parsed = JSON.parse(text);
    if (parsed?.message) {
      if (Array.isArray(parsed.message)) {
        return parsed.message.join(", ");
      }
      return parsed.message;
    }
    return text;
  } catch {
    return text;
  }
}

