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

export default async function handleAnonymizeDataset(
  payload: FormData,
  configuration_mode: ConfigurationMode,
): Promise<AnonymizationResultState> {
  try {
    let res: { task_id?: string };

    if (configuration_mode === ConfigurationMode.GUIDED) {
      const datasetId = Number(payload.get('dataset_id'));
      const profileId = Number(payload.get('profile_id'));
      const columns = parseColumns(payload.get('columns'));

      if (!datasetId || !profileId) {
        return {
          type: 'fail',
          error: 'Dataset and privacy profile are required.',
        };
      }

      if (columns.length === 0) {
        return {
          type: 'fail',
          error: 'At least one column must be selected.',
        };
      }

      res = await anonymizeWithProfileService(datasetId, {
        columns,
        profile_id: profileId,
      });
    } else {
      res = await requestAnonymizationService(payload);
    }

    return {
      type: 'success',
      taskId: res.task_id,
      configurationMode: configuration_mode,
    };
  } catch (e) {
    return {
      type: 'fail',
      error: resolveApiErrorMessage(e, UNEXPECTED_ERROR_MESSAGE),
    };
  }
}
