export const ConfigurationMode = {
  GUIDED: 'guided',
  EXPERT: 'expert',
} as const;

export type ConfigurationMode =
  (typeof ConfigurationMode)[keyof typeof ConfigurationMode];
