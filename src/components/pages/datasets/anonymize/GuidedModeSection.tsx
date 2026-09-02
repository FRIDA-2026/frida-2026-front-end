import RadioButton from '@/components/ui/buttons/RadioButton';
import ProgressBar from '@/components/ui/progress-bars/ProgressBar';
import { RadioGroup } from '@/components/ui/shadcn/radio-group';
import type { PrivacyProfile } from '@/models/anonymization/PrivacyProfile';
import { useMemo } from 'react';

interface GuidedModeSectionProps {
  visible: boolean;
  profiles?: PrivacyProfile[];
  selectedProfileId: number;
  onSelectProfileId: (profileId: number) => void;
}

const DEFAULT_FALLBACK_PROFILES: PrivacyProfile[] = [
  {
    id: 3,
    name: 'High Utility',
    level: 'HIGH_UTILITY',
    strategy_params: { epsilon: 15.0 },
  },
  {
    id: 2,
    name: 'Balanced',
    level: 'BALANCED',
    strategy_params: { epsilon: 5.0 },
  },
  {
    id: 1,
    name: 'High Privacy',
    level: 'HIGH_PRIVACY',
    strategy_params: { epsilon: 1.0 },
  },
];

const LEVEL_DESCRIPTIONS: Record<string, string> = {
  high_utility:
    'Retains the most detail for accurate analysis, with greater re-identification risk.',
  balanced:
    'Reduces identifying detail while keeping the dataset broadly useful.',
  high_privacy:
    'Minimizes re-identification risk by sacrificing more analytical detail.',
};

function getProfileDescription(profile: PrivacyProfile): string {
  const norm = profile.level?.toLowerCase() ?? '';
  if (norm.includes('utility')) return LEVEL_DESCRIPTIONS.high_utility;
  if (norm.includes('privacy')) return LEVEL_DESCRIPTIONS.high_privacy;
  if (norm.includes('balanced')) return LEVEL_DESCRIPTIONS.balanced;

  if (profile.strategy_params?.epsilon != null) {
    return `Differential privacy profile with ε = ${profile.strategy_params.epsilon}.`;
  }
  return profile.name;
}

export default function GuidedModeSection({
  visible,
  profiles = [],
  selectedProfileId,
  onSelectProfileId,
}: GuidedModeSectionProps) {
  const activeProfiles = useMemo(() => {
    const list = profiles.length > 0 ? profiles : DEFAULT_FALLBACK_PROFILES;
    // Order from More Utility (higher epsilon / utility) to More Privacy (lower epsilon / privacy)
    return [...list].sort((a, b) => {
      const epsA = a.strategy_params?.epsilon ?? 0;
      const epsB = b.strategy_params?.epsilon ?? 0;
      return epsB - epsA;
    });
  }, [profiles]);

  const currentProfile =
    activeProfiles.find((p) => p.id === selectedProfileId) ?? activeProfiles[0];

  const currentIndex = activeProfiles.findIndex(
    (p) => p.id === currentProfile?.id,
  );
  const heatLevel =
    activeProfiles.length <= 1
      ? 50
      : Math.round(10 + (currentIndex / (activeProfiles.length - 1)) * 90);

  return (
    <div hidden={!visible}>
      <div className="flex flex-col gap-7">
        <div className="flex flex-col gap-1">
          <p className="font-medium text-foreground">Privacy Level</p>
          <p className="text-sm text-muted-foreground">
            Adjust the privacy level to your preference
          </p>
        </div>

        <RadioGroup
          aria-label="Privacy level"
          orientation="horizontal"
          value={String(currentProfile?.id ?? '')}
          onValueChange={(value) => onSelectProfileId(Number(value))}
          className="grid w-full grid-flow-col auto-cols-fr gap-10"
        >
          {activeProfiles.map((profile) => (
            <RadioButton
              key={profile.id}
              label={profile.name}
              value={String(profile.id)}
            />
          ))}
        </RadioGroup>

        <ProgressBar
          heatLevel={heatLevel}
          lowerLimitLabel="<- More Utility"
          upperLimitLabel="More Privacy ->"
          hint={
            currentProfile ? getProfileDescription(currentProfile) : undefined
          }
        />
      </div>
    </div>
  );
}
