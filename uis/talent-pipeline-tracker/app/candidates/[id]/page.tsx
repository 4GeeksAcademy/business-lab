import { Suspense } from "react";
import CandidateDetail from "@/components/candidate-detail";

interface CandidatePageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ returnTo?: string }>;
}

export default function CandidatePage({ params, searchParams }: CandidatePageProps) {
  return (
    <Suspense fallback={<main className="min-h-screen bg-slate-50 px-4 py-10 text-center text-slate-600">Cargando candidatura…</main>}>
      {Promise.all([params, searchParams]).then(([{ id }, query]) => {
        const returnTo = query.returnTo?.startsWith("/") && !query.returnTo.startsWith("//")
          ? query.returnTo
          : "/";
        return <CandidateDetail id={id} returnTo={returnTo} />;
      })}
    </Suspense>
  );
}