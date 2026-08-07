import { ConfigurationMode } from '../anonymization/ConfigurationMode';

export type AnonymizationResultState =
  | { type: 'success'; taskId?: string; configurationMode: ConfigurationMode }
  | { type: 'fail'; error: string };
