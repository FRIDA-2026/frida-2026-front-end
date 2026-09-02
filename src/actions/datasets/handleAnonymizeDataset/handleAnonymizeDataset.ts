import { AnonymizationResultState } from '@/models/states/AnonymizationResultState';
import { ConfigurationMode } from '@/models/anonymization/ConfigurationMode';
import { requestAnonymizationService } from '@/services/dataset/RequestAnonymizationService';
import { anonymizeWithProfileService } from '@/services/dataset/AnonymizeWithProfileService';
import { resolveApiErrorMessage } from '@/lib/http/errors';
import { UNEXPECTED_ERROR_MESSAGE } from '@/lib/http/messages';

function parseColumns(raw: FormDataEntryValue | null): string[] {
  if (typeof raw !== 'string') return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function handleGuidedAnonymization(
  payload: FormData,
): Promise<{ task_id?: string }> {
  const datasetId = Number(payload.get('dataset_id'));
  const profileId = Number(payload.get('profile_id'));
  const columns = parseColumns(payload.get('columns'));

  if (!datasetId || !profileId) {
    return Promise.reject(
      new Error('Dataset and privacy profile are required.'),
    );
  }

  if (columns.length === 0) {
    return Promise.reject(new Error('At least one column must be selected.'));
  }

  return anonymizeWithProfileService(datasetId, {
    columns,
    profile_id: profileId,
  });
}

export default function handleAnonymizeDataset(
  payload: FormData,
  configuration_mode: ConfigurationMode,
): Promise<AnonymizationResultState> {
  const taskPromise =
    configuration_mode === ConfigurationMode.GUIDED
      ? handleGuidedAnonymization(payload)
      : requestAnonymizationService(payload);

  return taskPromise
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
