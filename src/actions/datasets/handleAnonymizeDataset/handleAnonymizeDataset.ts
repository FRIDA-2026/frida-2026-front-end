import { AnonymizationResultState } from '@/models/states/AnonymizationResultState';
import { ConfigurationMode } from '@/models/anonymization/ConfigurationMode';
import { requestAnonymizationService } from '@/services/dataset/RequestAnonymizationService';
import { apiClientFetch } from '@/lib/apiClientFetch';
import { resolveApiErrorMessage } from '@/lib/http/errors';
import { UNEXPECTED_ERROR_MESSAGE } from '@/lib/http/messages';
import { anonymizeWithProfileSchema } from '@/schemas/dataset/AnonymizeWithProfileSchema';

function submitGuidedAnonymization(
  payload: FormData,
): Promise<{ task_id: string }> {
  const parsed = anonymizeWithProfileSchema.safeParse({
    dataset_id: payload.get('dataset_id'),
    profile_id: payload.get('profile_id'),
    columns: payload.get('columns'),
  });

  if (!parsed.success) {
    return Promise.reject(
      new Error(
        parsed.error.issues[0]?.message ?? 'Invalid guided configuration.',
      ),
    );
  }

  const { dataset_id, profile_id, columns } = parsed.data;

  return apiClientFetch<{ task_id: string }>(
    `/api/anonymization/${dataset_id}/anonymize-with-profile`,
    {
      method: 'POST',
      body: JSON.stringify({ columns, profile_id }),
    },
  );
}

export default function handleAnonymizeDataset(
  payload: FormData,
  configuration_mode: ConfigurationMode,
): Promise<AnonymizationResultState> {
  const taskPromise =
    configuration_mode === ConfigurationMode.GUIDED
      ? submitGuidedAnonymization(payload)
      : requestAnonymizationService(payload);

  return taskPromise
    .then((res) => ({
      type: 'success' as const,
      taskId: res.task_id,
      configurationMode: configuration_mode,
    }))
    .catch((e) => ({
      type: 'fail' as const,
      error: resolveApiErrorMessage(e, UNEXPECTED_ERROR_MESSAGE),
    }));
}
