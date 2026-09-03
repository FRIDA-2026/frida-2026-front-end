export interface PrivacyProfile {
  id: number;
  name: string;
  level?: string | null;
  strategy_params?: {
    epsilon?: number;
    [key: string]: unknown;
  };
  created_at?: string;
  updated_at?: string;
}

export interface ListProfilesResponse {
  items: PrivacyProfile[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}
