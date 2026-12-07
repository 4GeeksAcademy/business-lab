import type {
  CandidateNote,
  CandidateRecord,
  CandidateRecordPatch,
  CandidateRecordInput,
  NotesResponse,
  RecordsFilters,
  RecordsResponse,
} from "@/types/record";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  if (!API_URL) throw new Error("Falta configurar NEXT_PUBLIC_API_URL.");
  const response = await fetch(`${API_URL.replace(/\/$/, "")}${path}`, {
    ...init,
    cache: "no-store",
    headers: { ...(init?.body ? { "Content-Type": "application/json" } : {}), ...init?.headers },
  });
  if (!response.ok) {
    let detail = "";
    try {
      const body = (await response.json()) as { detail?: string };
      detail = body.detail ? `: ${body.detail}` : "";
    } catch {
      // Keep the status message when the API response is not JSON.
    }
    throw new Error(`La operación no se completó (${response.status})${detail}.`);
  }
  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

function recordPath(id: string) {
  return `/records/${encodeURIComponent(id)}`;
}

export async function getRecords(
  filters: RecordsFilters,
  signal?: AbortSignal,
): Promise<RecordsResponse> {
  if (!API_URL) throw new Error("Falta configurar NEXT_PUBLIC_API_URL.");

  const url = new URL(`${API_URL.replace(/\/$/, "")}/records`);
  url.searchParams.set("page", String(filters.page ?? 1));
  url.searchParams.set("limit", "20");
  if (filters.status) url.searchParams.set("status", filters.status);
  if (filters.stage) url.searchParams.set("stage", filters.stage);
  if (filters.search) url.searchParams.set("search", filters.search);

  const response = await fetch(url, { signal, cache: "no-store" });
  if (!response.ok) {
    throw new Error(`No se pudieron cargar las candidaturas (${response.status}).`);
  }

  return (await response.json()) as RecordsResponse;
}

export function getRecord(id: string, signal?: AbortSignal) {
  return request<CandidateRecord>(recordPath(id), { signal });
}

export function updateRecord(id: string, patch: CandidateRecordPatch) {
  return request<CandidateRecord>(recordPath(id), {
    method: "PATCH",
    body: JSON.stringify(patch),
  });
}

export function createRecord(input: CandidateRecordInput) {
  return request<CandidateRecord>("/records", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function replaceRecord(id: string, input: CandidateRecordInput) {
  return request<CandidateRecord>(recordPath(id), {
    method: "PUT",
    body: JSON.stringify(input),
  });
}

export function getNotes(id: string, signal?: AbortSignal) {
  return request<NotesResponse>(`${recordPath(id)}/notes`, { signal });
}

export function createNote(id: string, content: string) {
  return request<CandidateNote>(`${recordPath(id)}/notes`, {
    method: "POST",
    body: JSON.stringify({ content }),
  });
}

export function deleteNote(id: string, noteId: string) {
  return request<void>(`${recordPath(id)}/notes/${encodeURIComponent(noteId)}`, {
    method: "DELETE",
  });
}
