import { AnonymizationResultState } from '@/models/states/AnonymizationResultState';
import { ConfigurationMode } from '@/models/anonymization/ConfigurationMode';
import { requestAnonymizationService } from '@/services/dataset/RequestAnonymizationService';
import { apiClientFetch } from '@/lib/apiClientFetch';
import { resolveApiErrorMessage } from '@/lib/http/errors';
import { UNEXPECTED_ERROR_MESSAGE } from '@/lib/http/messages';
import { anonymizeWithProfileSchema } from '@/schemas/dataset/AnonymizeWithProfileSchema';

export default async function handleAnonymizeDataset(
  payload: FormData,
  configuration_mode: ConfigurationMode,
): Promise<AnonymizationResultState> {
  try {
    let taskId: string | undefined;

    if (configuration_mode === ConfigurationMode.GUIDED) {
      const parsed = anonymizeWithProfileSchema.safeParse({
        dataset_id: payload.get('dataset_id'),
        profile_id: payload.get('profile_id'),
        columns: payload.get('columns'),
      });

      if (!parsed.success) {
        throw new Error(
          parsed.error.issues[0]?.message ?? 'Invalid guided configuration.',
        );
      }

      const { dataset_id, profile_id, columns } = parsed.data;

      const res = await apiClientFetch<{ task_id: string }>(
        `/api/anonymization/${dataset_id}/anonymize-with-profile`,
        {
          method: 'POST',
          body: JSON.stringify({ columns, profile_id }),
        },
      );
      taskId = res.task_id;
    } else {
      const res = await requestAnonymizationService(payload);
      taskId = res.task_id;
    }

    return {
      type: 'success',
      taskId,
      configurationMode: configuration_mode,
    };
  } catch (e) {
    return {
      type: 'fail',
      error: resolveApiErrorMessage(e, UNEXPECTED_ERROR_MESSAGE),
    };
  }
}
