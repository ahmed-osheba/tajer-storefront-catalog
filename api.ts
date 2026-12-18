// Thin fetch wrapper: JSON in, typed JSON out, server problem details turned into an Arabic error message.

export class ApiError extends Error {
  constructor(public status: number, message: string, public fields: Record<string, string[]> = {}) {
    super(message);
  }
}

type Query = Record<string, string | number | boolean | undefined | null>;

export async function getJson<T>(path: string, query: Query = {}, signal?: AbortSignal): Promise<T> {
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(query)) if (v !== undefined && v !== null && v !== '' && v !== false) qs.set(k, String(v));
  const url = qs.size ? `${path}?${qs}` : path;

  let res: Response;
  try {
    res = await fetch(url, { headers: { Accept: 'application/json' }, signal });
  } catch (e) {
    if ((e as Error).name === 'AbortError') throw e;
    throw new ApiError(0, 'تعذر الاتصال بالخادم. تأكد من تشغيل الـ API ثم حاول مرة أخرى.');
  }
  if (res.ok) return (await res.json()) as T;

  let body: { title?: string; errors?: Record<string, string[]> } = {};
  try { body = await res.json(); } catch { /* not JSON */ }
  const fields = body.errors ?? {};
  // Validation problems carry a general title plus per-field messages; show the specific one when there is one.
  const first = Object.values(fields)[0]?.[0];
  throw new ApiError(res.status, first ?? body.title ?? 'حدث خطأ غير متوقع', fields);
}
