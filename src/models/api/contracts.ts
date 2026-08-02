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

/** Confidence of a heuristic recommendation. */
export type Confidence = 'high' | 'medium' | 'low';

/** Parameter values of a strategy. */
export type StrategyParams = Record<string, number>;

/** Lifecycle status of a background task. */
export type TaskStatus =
  | 'PENDING'
  | 'STARTED'
  | 'SUCCESS'
  | 'FAILURE'
  | 'RETRY'
  | 'REVOKED';

/** Pipeline stage of a background task, reported through the task metadata. */
export type TaskStage =
  | 'queued'
  | 'validating'
  | 'processing'
  | 'anonymizing'
  | 'saving'
  | 'complete';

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

/** Request body of POST /datasets/{id}/recommend. */
export interface RecommendRequest {
  /** Columns the user selected for anonymization. */
  columns: string[];
  /** Profile that supplies the parameter mapping for the recommendations. */
  profile_id: number;
}

/** Recommendation for a single column. */
export interface ColumnRecommendation {
  /** Column the recommendation applies to. */
  column: string;
  /** Recommended strategy, or null when the column could not be classified. */
  suggested_strategy: Strategy | null;
  /** Confidence of the classification, or null for unclassified columns. */
  confidence: Confidence | null;
  /** Strategy parameters derived from the profile, or null for unclassified columns. */
  params: StrategyParams | null;
  /** Human-readable reason, present only when suggested_strategy is null. */
  reason?: string;
}

/** Response of POST /datasets/{id}/recommend. */
export interface RecommendResponse {
  /** One entry per requested column, in the same order as the request. */
  recommendations: ColumnRecommendation[];
}

/** Manual strategy assignment for one column, replacing the recommendation. */
export interface ColumnOverride {
  /** Strategy the user assigned. */
  strategy: Strategy;
  /** Parameter values for that strategy. */
  params: StrategyParams;
}

/** Request body of POST /datasets/{id}/anonymize-with-profile. */
export interface AnonymizeWithProfileRequest {
  /** Columns to anonymize; every column must resolve to a strategy. */
  columns: string[];
  /** Profile to apply, built-in or expert. */
  profile_id: number;
  /** Manual per-column overrides keyed by column name. */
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

/** Request body of POST /profiles. */
export interface CreateProfileRequest {
  /** Human-readable name. */
  name: string;
  /** Privacy level; required for regular profiles. */
  level: PrivacyLevel;
  /** Default parameters per strategy. */
  strategy_params: Partial<Record<Strategy, StrategyParams>>;
  /** Admin only; marks the profile as a system profile when true. */
  is_builtin?: boolean;
}

/** Request body of PUT /profiles/{id}. */
export type UpdateProfileRequest = CreateProfileRequest;

/** Response of GET /profiles and GET /profiles/builtin. */
export type ProfileListResponse = PrivacyProfile[];

/** Response of GET /profiles/{id}. */
export type ProfileResponse = PrivacyProfile;

/** Response of POST /profiles. */
export type CreateProfileResponse = PrivacyProfile;

/** Response of PUT /profiles/{id}. */
export type UpdateProfileResponse = PrivacyProfile;

/** Response of DELETE /profiles/{id}. The endpoint responds with 204 No Content. */
export type DeleteProfileResponse = void;

/** Request body of POST /profiles/expert. */
export interface ExpertProfileRequest {
  /** Human-readable name of the expert profile. */
  name: string;
  /** Per-strategy parameters; expert profiles have no level. */
  strategy_params: Partial<Record<Strategy, StrategyParams>>;
}

/** Response of POST /profiles/expert. */
export interface ExpertProfileResponse {
  /** Identifier of the created expert profile. */
  profile_id: number;
}

/** Definition of a privacy level shown in the segmented control. */
export interface ProfileLevel {
  /** Identifier of the privacy level. */
  level: PrivacyLevel;
  /** Display label for the segmented control. */
  label: string;
  /** Short description of the trade-off for this level. */
  description: string;
  /** Parameters per strategy for this level. */
  strategy_params: Partial<Record<Strategy, StrategyParams>>;
}

/** Response of GET /profiles/levels. */
export type ProfileLevelsResponse = ProfileLevel[];

/** Parameter schema of a strategy, used to build the override form. */
export interface StrategyParamSchema {
  /** Parameter name as accepted by the backend. */
  name: string;
  /** Expected value type of the parameter (for example number). */
  type: string;
  /** Whether the parameter must be provided. */
  required: boolean;
  /** Human-readable description shown in the override panel. */
  description: string;
  /** Optional numeric bounds for validation (for example { min: 0, max: 1 }). */
  constraints?: Record<string, number>;
}

/** Description of an available strategy. */
export interface StrategySchema {
  /** Strategy identifier in snake_case. */
  name: Strategy;
  /** Human-readable label. */
  display_name: string;
  /** Short description of what the strategy does. */
  description: string;
  /** Parameter schemas used to build the override form. */
  params: StrategyParamSchema[];
}

/** Response of GET /anonymization/algorithms. */
export type StrategiesResponse = StrategySchema[];

/** Progress metadata of a background task. */
export interface TaskMetaData {
  /** Progress percentage, 0 to 100. */
  progress?: number;
  /** Current pipeline stage. */
  stage?: TaskStage;
  /** Dataset being processed. */
  dataset_id?: number;
  /** Size of the file in megabytes. */
  file_size_mb?: number;
}

/** Response of GET /tasks/{id}. */
export interface TaskResponse {
  /** Identifier of the background task. */
  task_id: string;
  /** Type of the background task (for example process_dataset). */
  task_type: string;
  /** Lifecycle status of the task. */
  status: TaskStatus;
  /** Progress metadata populated while the task runs. */
  meta_data?: TaskMetaData;
  /** Failure message, present only when status is FAILURE. */
  error_message?: string | null;
}
