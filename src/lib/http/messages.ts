/**
 * Single source of truth for user-facing error messages.
 *
 * Import these constants instead of writing inline strings. Shared messages
 * (connection, session, authentication, generic failures) live here; a message
 * used by exactly one service can stay as the `fallback` argument of
 * `resolveApiErrorMessage`, colocated with its owner.
 *
 * Naming: `<FEATURE>_FAILED_MESSAGE` or `<ERROR>_MESSAGE`. UI text in English;
 * no em-dashes in committable files.
 *
 * @example
 * ```ts
 * import { USER_UPDATE_FAILED_MESSAGE, UNAUTHENTICATED_MESSAGE } from '@/lib/http/messages';
 *
 * throw new Error(
 *   resolveApiErrorMessage(e, USER_UPDATE_FAILED_MESSAGE, {
 *     byKind: { auth: UNAUTHENTICATED_MESSAGE },
 *   }),
 * );
 * ```
 */

// Generic transport errors (fetch layer, apiErrorResponse, route handlers)
export const CONNECTION_ERROR_MESSAGE =
  'Unable to connect to the server. Please try again later.';
export const UNAUTHORIZED_MESSAGE = 'Unauthorized';
export const REQUEST_FAILED_MESSAGE = 'Request failed. Please try again.';
export const SERVICE_UNAVAILABLE_MESSAGE = 'Service unavailable';
export const UNEXPECTED_ERROR_MESSAGE =
  'An unexpected error occurred. Please try again.';

// Authentication and session
export const UNAUTHENTICATED_MESSAGE =
  'You must be logged in to perform this action.';
export const SESSION_EXPIRED_MESSAGE =
  'Your session has expired. Please log in again.';
export const SESSION_EXPIRED_SHORT_MESSAGE =
  'Session expired. Please log in again.';
export const AUTHENTICATION_FAILED_MESSAGE =
  'Authentication failed. Please try again.';
export const LOGIN_FAILED_MESSAGE = 'Login failed. Please try again later.';
export const LOGOUT_FAILED_MESSAGE = 'Logout failed. Please try again later.';

// Account, activation and password recovery
export const PASSWORD_UPDATE_FAILED_MESSAGE =
  'Password update failed. Please try again later.';
export const ACCOUNT_ALREADY_ACTIVATED_MESSAGE =
  'Your account is already activated or the token is invalid.';
export const ACCOUNT_ACTIVATION_FAILED_MESSAGE =
  'Account activation failed. Please try again later.';
export const EMAIL_RESEND_FAILED_MESSAGE =
  'Unable to resend the email. Please try again later.';
export const EMAIL_SEND_FAILED_MESSAGE =
  'Unable to send the email. Please try again later.';

// Datasets
export const DATASET_CREATION_FAILED_MESSAGE =
  'Dataset creation failed. Please try again later.';
export const DATASET_DOWNLOAD_FAILED_MESSAGE =
  'Failed to download the dataset file.';
export const DATASET_DELETE_FAILED_MESSAGE =
  'Failed to delete the dataset. Please try again later.';
export const DATASET_DELETE_INVALID_PASSWORD_MESSAGE = 'Incorrect password.';
export const DATASET_DELETE_PASSWORD_REQUIRED_MESSAGE =
  'Verify your password and try again.';
export const DATASET_NOT_FOUND_OR_DELETED_MESSAGE =
  'Dataset not found or already deleted.';
export const DATASET_NOT_FOUND_MESSAGE = 'Dataset not found.';

// Anonymization
export const DATASET_FILE_REQUIRED_MESSAGE = 'Dataset file is required.';
export const FORBIDDEN_MESSAGE = 'Forbidden.';
export const UNKNOWN_ALGORITHM_MESSAGE = 'Unknown algorithm.';
export const INVALID_COLUMNS_PAYLOAD_MESSAGE = 'Invalid columns payload.';
export const PROFILES_FETCH_FAILED_MESSAGE = 'Failed to load privacy profiles.';
export const FAILED_TO_ANONYMIZE_MESSAGE = 'Failed to anonymize dataset.';

// Certificates
export const CERTIFICATES_FETCH_FAILED_MESSAGE =
  'Failed to fetch certificates. Please try again later.';

// User profile
export const USER_UPDATE_FAILED_MESSAGE =
  'User update failed. Please try again later.';
