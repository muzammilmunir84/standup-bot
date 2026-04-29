export interface StandupRecord {
  id: string;
  raw_input: string;
  formatted_output: string;
  created_at: string;
}

export interface GenerateStandupRequest {
  raw_input: string;
}

export interface GenerateStandupResponse {
  success: boolean;
  data?: StandupRecord;
  error?: string;
}
