import { AnonymizationResultState } from '@/models/states/AnonymizationResultState';
import { ConfigurationMode } from '@/models/anonymization/ConfigurationMode';
import { requestAnonymizationService } from '@/services/dataset/RequestAnonymizationService';
import { resolveApiErrorMessage } from '@/lib/http/errors';
import { UNEXPECTED_ERROR_MESSAGE } from '@/lib/http/messages';
import { anonymizeWithProfileSchema } from '@/schemas/dataset/AnonymizeWithProfileSchema';
import { AnonymizeWithProfile } from '@/services/dataset/AnonymizeWithProfile';

function submitGuidedAnonymization(payload: FormData) {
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

  return AnonymizeWithProfile(dataset_id, profile_id, columns);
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
