import type { GameData, GameInput, GameSummary } from './shared/api';

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function request<T>(path: string, init: RequestInit = {}, editorKey?: string): Promise<T> {
  const headers = new Headers(init.headers);
  if (editorKey) headers.set('x-editor-key', editorKey);
  if (init.body && typeof init.body === 'string') headers.set('content-type', 'application/json');
  let res: Response;
  try {
    res = await fetch(path, { ...init, headers });
  } catch {
    throw new ApiError(0, 'Nepodarilo sa spojiť so serverom. Skontroluj pripojenie na internet.');
  }
  if (res.status === 204) return undefined as T;
  const data = (await res.json().catch(() => null)) as (T & { error?: string }) | null;
  if (!res.ok) throw new ApiError(res.status, data?.error ?? `Chyba servera (${res.status}).`);
  return data as T;
}

export const fetchGame = (id: string) => request<GameData>(`/api/games/${encodeURIComponent(id)}`);

/** Volania editora – každé nesie tajný kľúč z adresy /editor/<kľúč>. */
export function editorApi(key: string) {
  return {
    list: () => request<GameSummary[]>('/api/admin/games', {}, key),
    get: (id: string) => request<GameData>(`/api/admin/games/${encodeURIComponent(id)}`, {}, key),
    create: (g: GameInput) => request<GameData>('/api/admin/games', { method: 'POST', body: JSON.stringify(g) }, key),
    update: (id: string, g: GameInput) =>
      request<GameData>(`/api/admin/games/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(g) }, key),
    remove: (id: string) => request<void>(`/api/admin/games/${encodeURIComponent(id)}`, { method: 'DELETE' }, key),
    uploadImage: (blob: Blob) =>
      request<{ id: string }>('/api/admin/images', { method: 'POST', body: blob, headers: { 'content-type': blob.type } }, key),
  };
}

export type EditorApi = ReturnType<typeof editorApi>;
