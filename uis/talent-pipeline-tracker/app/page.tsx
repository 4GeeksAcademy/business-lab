import { Suspense } from "react";
import RecordsList from "@/components/records-list";

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 text-slate-900 sm:px-8">
      <div className="mx-auto max-w-6xl space-y-8">
        <header>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-indigo-700">Nexova · Valencia</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Talent Pipeline Tracker</h1>
          <p className="mt-2 text-slate-600">Proceso de selección · Asistente de Dirección</p>
        </header>
        <Suspense fallback={<p role="status" className="py-8 text-center text-slate-600">Cargando filtros…</p>}>
          <RecordsList />
        </Suspense>
      </div>
    </main>
  );
}
