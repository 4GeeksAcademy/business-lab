import { Suspense } from "react";
import CandidateForm from "@/components/candidate-form";

interface PageProps { params: Promise<{ id: string }>; searchParams: Promise<{ returnTo?: string }> }
function safeReturnTo(value?: string) { return value?.startsWith("/") && !value.startsWith("//") ? value : "/"; }

export default function EditCandidatePage({ params, searchParams }: PageProps) {
  return <Suspense fallback={<main className="min-h-screen bg-slate-50 px-4 py-10 text-center">Cargando formulario…</main>}>
    {Promise.all([params, searchParams]).then(([{ id }, query]) => {
      const returnTo = safeReturnTo(query.returnTo);
      return <main className="min-h-screen bg-slate-50 px-4 py-10 text-slate-900 sm:px-8"><div className="mx-auto max-w-3xl space-y-6"><p className="text-sm font-semibold uppercase tracking-[0.18em] text-indigo-700">Nexova · Valencia</p><h1 className="text-3xl font-bold">Editar candidatura</h1><CandidateForm mode="edit" id={id} returnTo={returnTo} /></div></main>;
    })}
  </Suspense>;
}
