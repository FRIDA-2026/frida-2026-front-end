/**
 * API contract for the Data Formats and Privacy Profiles initiatives.
 *
 * Single source of truth for the request and response shapes shared with
 * the backend team. Backend endpoints are served under the /api/v1 prefix.
 *
 * Field names follow the backend JSON wire format and are written in
 * snake_case.
 *
 * Roadmap naming notes:
 * - Strategies were previously exposed as "algorithms" with kebab-case
 *   names (structure-aware, k-anonymity, differential-privacy). They are
 *   now "strategies" with snake_case names (structure_aware, k_anonymity,
 *   differential_privacy).
 * - The guided flow UI shows privacy levels (high_privacy, balanced,
 *   high_utility). The API identifies the same concept through profile_id:
 *   every level maps to the built-in profile with that level. Expert
 *   profiles have no level, so their level field is null.
 * - Column overrides use the "strategy" key. The audit snapshot previously
 *   used "method"; the API only uses "strategy".
 */

/** Supported dataset file formats. The backend converts every format to a canonical Parquet file. */
export type DatasetFormat = 'csv' | 'xlsx' | 'json' | 'parquet' | 'sqlite';

/** Privacy levels shown in the guided flow segmented control. */
export type PrivacyLevel = 'high_privacy' | 'balanced' | 'high_utility';

/** Anonymization strategies. Previously called algorithms with kebab-case names. */
export type Strategy =
  | 'proportional'
  | 'structure_aware'
  | 'k_anonymity'
  | 'differential_privacy';

/** Parameter values of a strategy. */
export type StrategyParams = Record<string, number>;

/** Multipart form data for POST /datasets/{id}/upload. The file is sent under the field name "file". */
export type UploadDatasetRequest = FormData;

/** Schema of a single column, returned by the upload endpoint. */
export interface ColumnSchema {
  /** Column name as it appears in the uploaded file. */
  name: string;
  /** Backend dtype of the column (for example Int64, Float64, Utf8). */
  dtype: string;
  /** Number of rows with a null value in this column. */
  null_count: number;
  /** Number of distinct non-null values in this column. */
  unique_count: number;
  /** Smallest numeric value when the column is numeric, otherwise null. */
  min_value: number | null;
  /** Largest numeric value when the column is numeric, otherwise null. */
  max_value: number | null;
}

/** Response of POST /datasets/{id}/upload. */
export interface UploadDatasetResponse {
  /** Original file name as uploaded. */
  file_name: string;
  /** Per-column schema used to render the selection table. */
  columns: ColumnSchema[];
  /** Size of the uploaded file in megabytes. */
  file_size_mb: number;
}

/** Query parameters for GET /datasets/{id}/download. */
export type DownloadDatasetRequest = {
  /** Target export format. */
  format: DatasetFormat;
};

/** Binary file response of GET /datasets/{id}/download. The file name comes from the Content-Disposition header. */
export type DownloadDatasetResponse = Blob;

/** Manual strategy assignment for one column, replacing the recommendation. */
export interface ColumnOverride {
  /** Strategy the user assigned. */
  strategy: Strategy;
  /** Parameter values for that strategy. */
  params: StrategyParams;
}

/**
 * Request body of POST /datasets/{id}/anonymize-with-profile.
 * Used by guided mode only; expert mode keeps the existing manual submit flow.
 */
export interface AnonymizeWithProfileRequest {
  /** Columns to anonymize; every column must resolve to a strategy. */
  columns: string[];
  /** Built-in profile of the selected level; the backend applies its pre-defined params. */
  profile_id: number;
  /** Optional per-column tweaks on top of the profile params. */
  overrides: Record<string, ColumnOverride>;
}

/** Response of POST /datasets/{id}/anonymize-with-profile. */
export interface AnonymizeWithProfileResponse {
  /** Identifier of the background task; poll GET /tasks/{id} for progress. */
  task_id: string;
}

/** Error body returned when selected columns have no assigned strategy. */
export interface UnmatchedColumnsError {
  /** Columns that need a strategy assigned or to be deselected. */
  unmatched_columns: Array<{ column: string; reason: string }>;
}

/** A saved privacy configuration, built-in or user-owned. */
export interface PrivacyProfile {
  /** Unique identifier of the profile. */
  id: number;
  /** Human-readable name shown in lists and selectors. */
  name: string;
  /** Privacy level, or null for expert profiles. */
  level: PrivacyLevel | null;
  /** Default parameters per strategy; only configured strategies are present. */
  strategy_params: Partial<Record<Strategy, StrategyParams>>;
  /** True for the three seeded profiles; protected from deletion. */
  is_builtin: boolean;
  /** Owner user id, or null for built-in profiles. */
  owner_id: number | null;
  /** Whether the profile is active and selectable. */
  is_active: boolean;
}

/** Response of GET /profiles. */
export type ProfileListResponse = PrivacyProfile[];

/** Response of GET /profiles/{id}. */
export type ProfileResponse = PrivacyProfile;
