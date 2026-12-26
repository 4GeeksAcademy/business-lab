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
  phone?: string;
  linkedin_url?: string | null;
  cv_url?: string | null;
  experience_years?: number;
  notes_count?: number;
  applied_at?: string;
  updated_at?: string;
}

export interface CandidateNote {
  id: string;
  record_id: string;
  content: string;
  created_at: string;
}

export interface NotesResponse {
  data: CandidateNote[];
  meta: { total: number };
}

export type CandidateRecordPatch =
  | { status: RecordStatus }
  | { stage: RecordStage };

export interface CandidateRecordInput {
  full_name: string;
  email: string;
  phone: string;
  position: string;
  linkedin_url: string | null;
  cv_url: string | null;
  experience_years: number;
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
