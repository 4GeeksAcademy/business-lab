export const RECORD_STATUSES = [
  "received",
  "in_progress",
  "selected",
  "discarded",
] as const;

export type RecordStatus = (typeof RECORD_STATUSES)[number];

export const RECORD_STAGES = [
  "pending",
  "review",
  "personal_interview",
  "technical_interview",
  "offer_presented",
] as const;

export type RecordStage = (typeof RECORD_STAGES)[number];

export interface CandidateRecord {
  id: string;
  full_name: string;
  email: string;
  position: string;
  status: RecordStatus;
  stage: RecordStage;
}

export interface RecordsResponse {
  total: number;
  page: number;
  limit: number;
  data: CandidateRecord[];
}

export interface RecordsFilters {
  status?: RecordStatus;
  stage?: RecordStage;
  search?: string;
  page?: number;
}

export const STATUS_LABELS: Record<RecordStatus, string> = {
  received: "Recibida",
  in_progress: "En proceso",
  selected: "Seleccionada",
  discarded: "Descartada",
};

export const STAGE_LABELS: Record<RecordStage, string> = {
  pending: "Pendiente de revisión",
  review: "En revisión",
  personal_interview: "Entrevista personal",
  technical_interview: "Entrevista técnica",
  offer_presented: "Oferta presentada",
};
