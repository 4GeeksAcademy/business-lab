"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  RECORD_STAGES,
  RECORD_STATUSES,
  STAGE_LABELS,
  STATUS_LABELS,
  type CandidateNote,
  type CandidateRecord,
  type RecordStage,
  type RecordStatus,
} from "@/types/record";
import { createNote, deleteNote, getNotes, getRecord, updateRecord } from "@/lib/records-api";

function displayDate(value?: string) {
  if (!value) return "No disponible";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat("es-ES", { dateStyle: "long" }).format(date);
}

function ExternalValue({ href, label }: { href?: string | null; label: string }) {
  if (!href) return <span className="text-slate-500">No disponible</span>;
  return <a className="break-all text-indigo-700 underline" href={href} target="_blank" rel="noreferrer">{label}</a>;
}

export default function CandidateDetail({ id, returnTo }: { id: string; returnTo: string }) {
  const [record, setRecord] = useState<CandidateRecord | null>(null);
  const [notes, setNotes] = useState<CandidateNote[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [noteText, setNoteText] = useState("");
  const [noteBusy, setNoteBusy] = useState(false);
  const [noteMessage, setNoteMessage] = useState("");
  const [noteError, setNoteError] = useState("");
  const [statusBusy, setStatusBusy] = useState(false);
  const [stageBusy, setStageBusy] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [stageMessage, setStageMessage] = useState("");
  const [statusError, setStatusError] = useState("");
  const [stageError, setStageError] = useState("");

  const load = useCallback(async (signal: AbortSignal) => {
    setLoading(true);
    setLoadError("");
    setNotFound(false);
    try {
      const [candidate, notesResponse] = await Promise.all([getRecord(id, signal), getNotes(id, signal)]);
      if (signal.aborted) return;
      setRecord(candidate);
      setNotes(notesResponse.data);
    } catch (error) {
      if (signal.aborted) return;
      const message = error instanceof Error ? error.message : "Error inesperado al cargar la candidatura.";
      setNotFound(message.includes("(404)"));
      setLoadError(message);
    } finally {
      if (!signal.aborted) setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => void load(controller.signal), 0);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [load]);

  async function changeStatus(value: RecordStatus) {
    if (!record || value === record.status) return;
    setStatusBusy(true); setStatusMessage(""); setStatusError("");
    try {
      const updated = await updateRecord(id, { status: value });
      setRecord(updated); setStatusMessage("Estado actualizado correctamente.");
    } catch (error) { setStatusError(error instanceof Error ? error.message : "No se pudo actualizar el estado."); }
    finally { setStatusBusy(false); }
  }

  async function changeStage(value: RecordStage) {
    if (!record || value === record.stage) return;
    setStageBusy(true); setStageMessage(""); setStageError("");
    try {
      const updated = await updateRecord(id, { stage: value });
      setRecord(updated); setStageMessage("Etapa actualizada correctamente.");
    } catch (error) { setStageError(error instanceof Error ? error.message : "No se pudo actualizar la etapa."); }
    finally { setStageBusy(false); }
  }

  async function addNote(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const content = noteText.trim();
    if (!content) return;
    setNoteBusy(true); setNoteError(""); setNoteMessage("");
    try {
      await createNote(id, content);
      const response = await getNotes(id);
      setNotes(response.data); setNoteText(""); setNoteMessage("Nota agregada correctamente.");
    } catch (error) { setNoteError(error instanceof Error ? error.message : "No se pudo agregar la nota."); }
    finally { setNoteBusy(false); }
  }

  async function removeNote(noteId: string) {
    setNoteBusy(true); setNoteError(""); setNoteMessage("");
    try {
      await deleteNote(id, noteId);
      setNotes((current) => current.filter((note) => note.id !== noteId));
      setNoteMessage("Nota eliminada correctamente.");
    } catch (error) { setNoteError(error instanceof Error ? error.message : "No se pudo eliminar la nota."); }
    finally { setNoteBusy(false); }
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 text-slate-900 sm:px-8">
      <div className="mx-auto max-w-5xl space-y-6">
        <Link href={returnTo} className="inline-flex rounded text-sm font-medium text-indigo-700 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700">← Volver al listado</Link>
        {loading && <p role="status" className="py-10 text-center text-slate-600">Cargando candidatura y notas…</p>}
        {!loading && loadError && (
          <section className="rounded-2xl border border-slate-200 bg-white p-6" role="alert">
            <h1 className="text-xl font-semibold">{notFound ? "Candidatura no encontrada" : "No se pudo cargar la candidatura"}</h1>
            <p className="mt-2 text-red-700">{loadError}</p>
            {!notFound && <button className="mt-4 rounded-lg bg-indigo-700 px-4 py-2 text-white" onClick={() => { const controller = new AbortController(); void load(controller.signal); }}>Reintentar</button>}
          </section>
        )}
        {!loading && record && (
          <>
            <header className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-4"><p className="text-sm font-semibold uppercase tracking-[0.18em] text-indigo-700">Nexova · Valencia</p><Link href={`/candidates/${encodeURIComponent(id)}/edit?returnTo=${encodeURIComponent(returnTo)}`} className="rounded-lg border border-indigo-700 px-4 py-2 text-sm font-medium text-indigo-700 hover:bg-indigo-50">Editar candidatura</Link></div>
              <h1 className="mt-2 text-3xl font-bold">{record.full_name}</h1>
              <p className="mt-1 text-slate-600">{record.position}</p>
            </header>

            <section aria-labelledby="candidate-info" className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 id="candidate-info" className="text-xl font-semibold">Datos de candidatura</h2>
              <dl className="mt-5 grid gap-5 sm:grid-cols-2">
                <div><dt className="text-sm text-slate-500">Email</dt><dd><a className="break-all text-indigo-700 underline" href={`mailto:${record.email}`}>{record.email}</a></dd></div>
                <div><dt className="text-sm text-slate-500">Teléfono</dt><dd>{record.phone || "No disponible"}</dd></div>
                <div><dt className="text-sm text-slate-500">Puesto</dt><dd>{record.position}</dd></div>
                <div><dt className="text-sm text-slate-500">LinkedIn</dt><dd><ExternalValue href={record.linkedin_url} label="Ver perfil" /></dd></div>
                <div><dt className="text-sm text-slate-500">CV</dt><dd><ExternalValue href={record.cv_url} label="Abrir CV" /></dd></div>
                <div><dt className="text-sm text-slate-500">Experiencia</dt><dd>{record.experience_years ?? "No disponible"} {record.experience_years === undefined ? "" : record.experience_years === 1 ? "año" : "años"}</dd></div>
                <div><dt className="text-sm text-slate-500">Fecha de candidatura</dt><dd>{displayDate(record.applied_at)}</dd></div>
              </dl>
            </section>

            <section className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:grid-cols-2" aria-label="Estado y etapa">
              <label className="space-y-2 text-sm font-medium text-slate-700">Estado
                <select disabled={statusBusy} value={record.status} onChange={(event) => void changeStatus(event.target.value as RecordStatus)} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2">
                  {RECORD_STATUSES.map((item) => <option key={item} value={item}>{STATUS_LABELS[item]}</option>)}
                </select>
                <span role="status" className="block text-green-700">{statusBusy ? "Guardando estado…" : statusMessage}</span>
                {statusError && <span role="alert" className="block text-red-700">{statusError}</span>}
              </label>
              <label className="space-y-2 text-sm font-medium text-slate-700">Etapa
                <select disabled={stageBusy} value={record.stage} onChange={(event) => void changeStage(event.target.value as RecordStage)} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2">
                  {RECORD_STAGES.map((item) => <option key={item} value={item}>{STAGE_LABELS[item]}</option>)}
                </select>
                <span role="status" className="block text-green-700">{stageBusy ? "Guardando etapa…" : stageMessage}</span>
                {stageError && <span role="alert" className="block text-red-700">{stageError}</span>}
              </label>
            </section>

            <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm" aria-labelledby="notes-heading">
              <div><h2 id="notes-heading" className="text-xl font-semibold">Notas internas</h2><p className="text-sm text-slate-500">Visibles únicamente en esta vista de detalle.</p></div>
              <form onSubmit={addNote} className="space-y-3">
                <label htmlFor="note-content" className="block text-sm font-medium">Nueva nota</label>
                <textarea id="note-content" value={noteText} onChange={(event) => setNoteText(event.target.value)} required minLength={1} rows={3} className="w-full rounded-lg border border-slate-300 px-3 py-2" />
                <button disabled={noteBusy || !noteText.trim()} className="rounded-lg bg-indigo-700 px-4 py-2 font-medium text-white disabled:opacity-50">{noteBusy ? "Guardando…" : "Agregar nota"}</button>
                {noteMessage && <p role="status" className="text-green-700">{noteMessage}</p>}{noteError && <p role="alert" className="text-red-700">{noteError}</p>}
              </form>
              <ul className="divide-y divide-slate-200">
                {notes.map((note) => <li key={note.id} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-start sm:justify-between"><div><p className="whitespace-pre-wrap">{note.content}</p><time className="text-sm text-slate-500" dateTime={note.created_at}>{displayDate(note.created_at)}</time></div><button type="button" disabled={noteBusy} onClick={() => void removeNote(note.id)} className="self-start text-sm font-medium text-red-700 underline disabled:opacity-50">Eliminar</button></li>)}
                {notes.length === 0 && <li className="py-4 text-slate-500">Todavía no hay notas internas.</li>}
              </ul>
            </section>
          </>
        )}
      </div>
    </main>
  );
}