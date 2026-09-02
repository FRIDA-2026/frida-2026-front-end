export type PrivacyLevel =
  | 'HIGH_PRIVACY'
  | 'BALANCED'
  | 'HIGH_UTILITY'
  | 'high_privacy'
  | 'balanced'
  | 'high_utility';

export interface PrivacyProfile {
  id: number;
  name: string;
  level: PrivacyLevel | string;
  strategy_params: {
    epsilon: number;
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

export interface AnonymizeWithProfileRequest {
  columns: string[];
  profile_id: number;
}

export interface AnonymizeWithProfileResponse {
  task_id: string;
}

export interface BackgroundTaskStatusResponse {
  task_id: string;
  type: string;
  status: 'PENDING' | 'PROCESSING' | 'SUCCESS' | 'FAILURE';
  result?: Record<string, unknown> | string | null;
  meta_data?: {
    dataset_id?: number;
    progress?: number;
    stage?: string;
    columns?: string[];
    profile_id?: number;
    [key: string]: unknown;
  };
}
