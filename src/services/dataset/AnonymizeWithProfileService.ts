import { apiClientFetch } from '@/lib/apiClientFetch';
import type {
  AnonymizeWithProfileRequest,
  AnonymizeWithProfileResponse,
} from '@/models/anonymization/PrivacyProfile';

export function anonymizeWithProfileService(
  datasetId: string | number,
  payload: AnonymizeWithProfileRequest,
): Promise<AnonymizeWithProfileResponse> {
  return apiClientFetch<AnonymizeWithProfileResponse>(
    `/api/anonymization/${datasetId}/anonymize-with-profile`,
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
  );
}
