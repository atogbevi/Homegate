export interface Visit {
    id: number;
    visitor_name: string | null;
    target_resident: string | null;
    visit_reason: string | null;
    message: string | null;
    transcript: string;
    created_at: string;
  }
  