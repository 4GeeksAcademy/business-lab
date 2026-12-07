"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { createRecord, getRecord, replaceRecord } from "@/lib/records-api";
import type { CandidateRecord, CandidateRecordInput } from "@/types/record";

type FormValues = Omit<
  CandidateRecordInput,
  "experience_years" | "linkedin_url" | "cv_url"
> & {
  experience_years: string;
  linkedin_url: string;
  cv_url: string;
};
const emptyValues: FormValues = { full_name: "", email: "", phone: "", position: "", linkedin_url: "", cv_url: "", experience_years: "" };

export default function CandidateForm({ mode, id, returnTo }: { mode: "create" | "edit"; id?: string; returnTo: string }) {
  const router = useRouter();
  const [values, setValues] = useState<FormValues>(emptyValues);
  const [loading, setLoading] = useState(mode === "edit");
  const [loadError, setLoadError] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (mode !== "edit" || !id) return;
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      void getRecord(id, controller.signal).then((record: CandidateRecord) => {
        if (controller.signal.aborted) return;
        setValues({
          full_name: record.full_name ?? "", email: record.email ?? "", phone: record.phone ?? "",
          position: record.position ?? "", linkedin_url: record.linkedin_url ?? "", cv_url: record.cv_url ?? "",
          experience_years: record.experience_years == null ? "" : String(record.experience_years),
        });
      }).catch((cause: unknown) => {
        if (!controller.signal.aborted) setLoadError(cause instanceof Error ? cause.message : "No se pudo cargar la candidatura.");
      }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
    }, 0);
    return () => { window.clearTimeout(timer); controller.abort(); };
  }, [id, mode]);

  function setField(field: keyof FormValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setError(""); setSuccess("");
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!event.currentTarget.reportValidity()) return;
    const experience = Number(values.experience_years);
    if (!Number.isFinite(experience) || experience < 0) {
      setError("La experiencia debe ser un número igual o mayor que 0.");
      return;
    }
    const input: CandidateRecordInput = {
      full_name: values.full_name.trim(), email: values.email.trim(), phone: values.phone.trim(),
      position: values.position.trim(), linkedin_url: values.linkedin_url.trim() || null,
      cv_url: values.cv_url.trim() || null, experience_years: experience,
    };
    setSaving(true); setError(""); setSuccess("");
    try {
      const record = mode === "create" ? await createRecord(input) : await replaceRecord(id!, input);
      setSuccess(mode === "create" ? "Candidatura creada correctamente. Abriendo ficha…" : "Cambios guardados correctamente. Volviendo a la ficha…");
      router.push(mode === "create"
        ? `/candidates/${encodeURIComponent(record.id)}?returnTo=${encodeURIComponent(returnTo)}`
        : `/candidates/${encodeURIComponent(record.id)}?returnTo=${encodeURIComponent(returnTo)}&updated=1`);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "No se pudieron guardar los cambios.");
      setSaving(false);
    }
  }

  if (loading) return <p role="status" className="py-10 text-center text-slate-600">Cargando datos de la candidatura…</p>;
  if (loadError) return <section role="alert" className="rounded-2xl border border-red-200 bg-white p-6"><p className="font-semibold">No se pudo cargar la candidatura</p><p className="mt-2 text-red-700">{loadError}</p><Link className="mt-4 inline-block text-indigo-700 underline" href={`/candidates/${encodeURIComponent(id!)}?returnTo=${encodeURIComponent(returnTo)}`}>Volver a la ficha</Link></section>;

  const inputClass = "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";
  return <form onSubmit={submit} className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
    <div className="grid gap-5 sm:grid-cols-2">
      <label className="space-y-1 text-sm font-medium">Nombre completo *<input className={inputClass} autoComplete="name" required maxLength={200} value={values.full_name} onChange={(e) => setField("full_name", e.target.value)} /></label>
      <label className="space-y-1 text-sm font-medium">Email *<input className={inputClass} type="email" autoComplete="email" required value={values.email} onChange={(e) => setField("email", e.target.value)} /></label>
      <label className="space-y-1 text-sm font-medium">Teléfono *<input className={inputClass} type="tel" autoComplete="tel" required value={values.phone} onChange={(e) => setField("phone", e.target.value)} /></label>
      <label className="space-y-1 text-sm font-medium">Puesto *<input className={inputClass} required maxLength={200} value={values.position} onChange={(e) => setField("position", e.target.value)} /></label>
      <label className="space-y-1 text-sm font-medium">Años de experiencia *<input className={inputClass} type="number" min="0" step="0.1" required value={values.experience_years} onChange={(e) => setField("experience_years", e.target.value)} /></label>
      <label className="space-y-1 text-sm font-medium">LinkedIn (opcional)<input className={inputClass} type="url" placeholder="https://…" value={values.linkedin_url} onChange={(e) => setField("linkedin_url", e.target.value)} /></label>
      <label className="space-y-1 text-sm font-medium sm:col-span-2">URL del CV (opcional)<input className={inputClass} type="url" placeholder="https://…" value={values.cv_url} onChange={(e) => setField("cv_url", e.target.value)} /></label>
    </div>
    <p className="text-sm text-slate-500">Los campos marcados con * son obligatorios. El estado y la etapa no se modifican en este formulario.</p>
    {error && <p role="alert" className="text-red-700">{error}</p>}{success && <p role="status" className="text-green-700">{success}</p>}
    <div className="flex flex-wrap gap-3"><button disabled={saving} className="rounded-lg bg-indigo-700 px-4 py-2 font-medium text-white hover:bg-indigo-800 disabled:opacity-50">{saving ? "Guardando…" : mode === "create" ? "Crear candidatura" : "Guardar cambios"}</button><Link className="rounded-lg border border-slate-300 px-4 py-2 font-medium text-slate-700 hover:bg-slate-50" href={mode === "edit" && id ? `/candidates/${encodeURIComponent(id)}?returnTo=${encodeURIComponent(returnTo)}` : returnTo}>Cancelar</Link></div>
  </form>;
}
