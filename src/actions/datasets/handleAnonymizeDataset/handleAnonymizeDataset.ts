import { AnonymizationResultState } from '@/models/states/AnonymizationResultState';
import { ConfigurationMode } from '@/models/anonymization/ConfigurationMode';
import { requestAnonymizationService } from '@/services/dataset/RequestAnonymizationService';
import { anonymizeWithProfileService } from '@/services/dataset/AnonymizeWithProfileService';
import { resolveApiErrorMessage } from '@/lib/http/errors';
import { UNEXPECTED_ERROR_MESSAGE } from '@/lib/http/messages';

export default function handleAnonymizeDataset(
  payload: FormData,
  configuration_mode: ConfigurationMode,
): Promise<AnonymizationResultState> {
  if (configuration_mode === ConfigurationMode.GUIDED) {
    const datasetIdRaw = payload.get('dataset_id');
    const profileIdRaw = payload.get('profile_id');
    const columnsRaw = payload.get('columns');

    const datasetId = Number(datasetIdRaw);
    const profileId = Number(profileIdRaw);

    if (!datasetId || !profileId) {
      return Promise.resolve({
        type: 'fail',
        error: 'Dataset and privacy profile are required.',
      });
    }

    let columns: string[] = [];
    if (typeof columnsRaw === 'string') {
      try {
        columns = JSON.parse(columnsRaw);
      } catch {
        columns = [];
      }
    }

    if (columns.length === 0) {
      return Promise.resolve({
        type: 'fail',
        error: 'At least one column must be selected.',
      });
    }

    return anonymizeWithProfileService(datasetId, {
      columns,
      profile_id: profileId,
    })
      .then(
        (res) =>
          ({
            type: 'success',
            taskId: res.task_id,
            configurationMode: configuration_mode,
          }) as const,
      )
      .catch((e) => ({
        type: 'fail',
        error: resolveApiErrorMessage(e, UNEXPECTED_ERROR_MESSAGE),
      }));
  }

  return requestAnonymizationService(payload)
    .then(
      (res) =>
        ({
          type: 'success',
          taskId: res.task_id,
          configurationMode: configuration_mode,
        }) as const,
    )
    .catch((e) => ({
      type: 'fail',
      error: resolveApiErrorMessage(e, UNEXPECTED_ERROR_MESSAGE),
    }));
}
