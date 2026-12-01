import { tryFirebaseAuth } from "@/lib/firebase";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

/** Backend qaytargan xato: { error: { code, message, details } } */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly details?: unknown,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

type ErrorBody = { error?: { code?: string; message?: string; details?: unknown } };

async function request<T>(
  path: string,
  init: RequestInit,
  forceFreshToken: boolean,
): Promise<T> {
  // Firebase sozlanmagan bo'lsa `null` keladi: so'rov anonim ketadi va
  // backend 401 qaytaradi — sahifani yiqitishdan ko'ra tushunarli.
  const user = tryFirebaseAuth()?.currentUser ?? null;

  const headers = new Headers(init.headers);
  if (init.body) headers.set("content-type", "application/json");
  if (user) {
    // Firebase tokenni o'zi kesh qiladi va muddati tugaganda yangilaydi.
    // forceFreshToken = true bo'lsa keshni chetlab o'tadi (401 dan keyin).
    headers.set("authorization", `Bearer ${await user.getIdToken(forceFreshToken)}`);
  }

  const res = await fetch(`${BASE_URL}${path}`, { ...init, headers });

  if (res.status === 204) return undefined as T;

  const body = (await res.json().catch(() => null)) as (ErrorBody & T) | null;

  if (!res.ok) {
    throw new ApiError(
      res.status,
      body?.error?.code ?? "UNKNOWN",
      body?.error?.message ?? `HTTP ${res.status}`,
      body?.error?.details,
    );
  }

  return body as T;
}

/**
 * Backend'ga so'rov yuboradi va Firebase tokenini o'zi qo'shadi.
 *
 * 401 kelganda tokenni majburan yangilab bir marta qayta urinadi: token 1 soat
 * yaroqli, uzoq ochiq turgan sahifada eskisi bilan so'rov ketishi mumkin.
 */
export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  try {
    return await request<T>(path, init, false);
  } catch (err) {
    if (err instanceof ApiError && err.status === 401 && tryFirebaseAuth()?.currentUser) {
      return request<T>(path, init, true);
    }
    throw err;
  }
}

export const apiGet = <T>(path: string) => api<T>(path);

export const apiSend = <T>(method: "POST" | "PATCH" | "DELETE", path: string, data?: unknown) =>
  api<T>(path, { method, ...(data === undefined ? {} : { body: JSON.stringify(data) }) });
