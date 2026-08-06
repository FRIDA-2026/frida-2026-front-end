import { AnonymizationResultState } from '@/models/states/AnonymizationResultState';
import { ConfigurationMode } from '@/models/anonymization/ConfigurationMode';
import { requestAnonymizationService } from '@/services/dataset/RequestAnonymizationService';

export default function handleAnonymizeDataset(
  payload: FormData,
  configuration_mode: ConfigurationMode,
): Promise<AnonymizationResultState> {
  // TODO: implement real integration with backend
  if (configuration_mode === ConfigurationMode.GUIDED)
    return Promise.resolve({
      type: 'success',
      configurationMode: configuration_mode,
    });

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
      error:
        e instanceof Error
          ? e.message
          : 'An unexpected error occurred. Please try again.',
    }));
}
