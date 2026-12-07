"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  RECORD_STAGES,
  RECORD_STATUSES,
  STAGE_LABELS,
  STATUS_LABELS,
  type CandidateRecord,
  type RecordStage,
  type RecordStatus,
  type RecordsResponse,
} from "@/types/record";
import { getRecords } from "@/lib/records-api";

function validStatus(value: string | null): value is RecordStatus {
  return RECORD_STATUSES.some((status) => status === value);
}

function validStage(value: string | null): value is RecordStage {
  return RECORD_STAGES.some((stage) => stage === value);
}

function RecordRow({ record, returnTo }: { record: CandidateRecord; returnTo: string }) {
  return (
    <article className="grid gap-3 border-b border-slate-200 px-5 py-5 last:border-0 md:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_170px_210px] md:items-center">
      <div className="min-w-0">
        <h2 className="truncate font-semibold text-slate-900">
          <Link
            href={`/candidates/${encodeURIComponent(record.id)}?returnTo=${encodeURIComponent(returnTo)}`}
            className="rounded-sm hover:text-indigo-700 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700"
          >
            {record.full_name}
          </Link>
        </h2>
        <p className="truncate text-sm text-slate-500">{record.email}</p>
      </div>
      <p className="text-sm text-slate-700">{record.position}</p>
      <span className="w-fit rounded-full bg-indigo-50 px-3 py-1 text-sm font-medium text-indigo-800">
        {STATUS_LABELS[record.status]}
      </span>
      <span className="text-sm text-slate-600">{STAGE_LABELS[record.stage]}</span>
    </article>
  );
}

export default function RecordsList() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const statusValue = searchParams.get("status");
  const stageValue = searchParams.get("stage");
  const searchValue = searchParams.get("search") ?? "";
  const parsedPage = Number(searchParams.get("page") ?? "1");
  const requestedPage = Number.isInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;
  const status = validStatus(statusValue) ? statusValue : undefined;
  const stage = validStage(stageValue) ? stageValue : undefined;

  const [query, setQuery] = useState(searchValue);
  const [result, setResult] = useState<RecordsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const updateUrl = useCallback(
    (key: "status" | "stage" | "search" | "page", value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value) params.set(key, value);
      else params.delete(key);
      if (key !== "page") params.delete("page");
      const queryString = params.toString();
      router.replace(queryString ? `${pathname}?${queryString}` : pathname, {
        scroll: false,
      });
      if (key === "search") setQuery(value);
    },
    [pathname, router, searchParams],
  );

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setLoading(true);
      setError(null);
      try {
        const next = await getRecords(
          { status, stage, search: searchValue.trim() || undefined, page: requestedPage },
          controller.signal,
        );
        setResult(next);
      } catch (cause) {
        if (cause instanceof Error && cause.name === "AbortError") return;
        setError(cause instanceof Error ? cause.message : "Ocurrió un error inesperado.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 180);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [requestedPage, searchValue, stage, status]);

  const pageCount = result ? Math.max(1, Math.ceil(result.total / result.limit)) : 1;
  const currentPage = result?.page ?? requestedPage;
  const changePage = (page: number) => updateUrl("page", page > 1 ? String(page) : "");

  return (
    <section className="space-y-5">
      <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm md:grid-cols-[minmax(220px,1fr)_220px_240px]">
        <label className="space-y-1 text-sm font-medium text-slate-700">
          Buscar por nombre o email
          <input
            type="search"
            value={query}
            onChange={(event) => {
              const value = event.target.value;
              updateUrl("search", value.trim());
            }}
            placeholder="Ej. Elena o correo@ejemplo.com"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 font-normal outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          />
        </label>
        <label className="space-y-1 text-sm font-medium text-slate-700">
          Estado
          <select
            value={status ?? ""}
            onChange={(event) => updateUrl("status", event.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-normal outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          >
            <option value="">Todos los estados</option>
            {RECORD_STATUSES.map((item) => (
              <option key={item} value={item}>{STATUS_LABELS[item]}</option>
            ))}
          </select>
        </label>
        <label className="space-y-1 text-sm font-medium text-slate-700">
          Etapa
          <select
            value={stage ?? ""}
            onChange={(event) => updateUrl("stage", event.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-normal outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          >
            <option value="">Todas las etapas</option>
            {RECORD_STAGES.map((item) => (
              <option key={item} value={item}>{STAGE_LABELS[item]}</option>
            ))}
          </select>
        </label>
      </div>

      <div className="flex justify-end">
        <Link href={`/candidates/new?returnTo=${encodeURIComponent(`/${searchParams.toString() ? `?${searchParams.toString()}` : ""}`)}`} className="rounded-lg bg-indigo-700 px-4 py-2 font-medium text-white hover:bg-indigo-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700">Nueva candidatura</Link>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="hidden grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_170px_210px] gap-3 border-b border-slate-200 bg-slate-50 px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500 md:grid">
          <span>Candidata/o</span><span>Puesto</span><span>Estado</span><span>Etapa</span>
        </div>
        {loading && <p role="status" className="px-5 py-8 text-center text-slate-600">Cargando candidaturas…</p>}
        {!loading && error && <p role="alert" className="px-5 py-8 text-center text-red-700">{error}</p>}
        {!loading && !error && result?.data.length === 0 && (
          <p className="px-5 py-10 text-center text-slate-600">No encontramos candidaturas con esos filtros.</p>
        )}
        {!loading && !error && result && result.data.length > 0 && (
          <>
            {result.data.map((record) => (
              <RecordRow
                key={record.id}
                record={record}
                returnTo={`/${searchParams.toString() ? `?${searchParams.toString()}` : ""}`}
              />
            ))}
          </>
        )}
        {!loading && !error && result && result.total > 0 && (
          <nav aria-label="Paginación de candidaturas" className="flex items-center justify-between border-t border-slate-100 px-5 py-3">
            <p className="text-sm text-slate-500">
              {result.total} candidaturas en total · página {currentPage} de {pageCount}
            </p>
            <div className="flex gap-2">
              <button type="button" onClick={() => changePage(currentPage - 1)} disabled={currentPage <= 1} className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40">
                Anterior
              </button>
              <button type="button" onClick={() => changePage(currentPage + 1)} disabled={currentPage >= pageCount} className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40">
                Siguiente
              </button>
            </div>
          </nav>
        )}
      </div>
    </section>
  );
}
