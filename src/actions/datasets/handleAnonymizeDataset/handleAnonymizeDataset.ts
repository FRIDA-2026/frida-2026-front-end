import { submitAnonymization } from './submitAnonymization';

export type AnonymizationResult =
  | { type: 'success'; taskId?: string }
  | { type: 'fail'; error: string };

export default function handleAnonymizeDataset(
  payload: FormData,
  configuration_mode: string,
): Promise<AnonymizationResult> {
  // TODO: implement real integration with backend
  if (configuration_mode === 'guided')
    return Promise.resolve({ type: 'success' });

  return submitAnonymization(payload)
    .then((res) => ({ type: 'success', taskId: res.task_id }) as const)
    .catch((e) => ({
      type: 'fail',
      error:
        e instanceof Error
          ? e.message
          : 'An unexpected error occurred. Please try again.',
    }));
}
