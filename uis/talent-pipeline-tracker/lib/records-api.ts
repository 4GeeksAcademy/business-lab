import type { RecordsFilters, RecordsResponse } from "@/types/record";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export async function getRecords(
  filters: RecordsFilters,
  signal?: AbortSignal,
): Promise<RecordsResponse> {
  if (!API_URL) {
    throw new Error("Falta configurar NEXT_PUBLIC_API_URL.");
  }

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
