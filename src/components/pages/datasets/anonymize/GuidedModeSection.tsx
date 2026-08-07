import RadioButton from '@/components/ui/buttons/RadioButton';
import { SliderToggleOption } from '@/components/ui/data-display/SliderToggle';
import ProgressBar from '@/components/ui/progress-bars/ProgressBar';
import { RadioGroup } from '@/components/ui/shadcn/radio-group';
import { useState } from 'react';

interface GuidedModeSectionProps {
  visible: boolean;
  privacyLevel: string;
  setPrivacyLevel: (privacyLevel: string) => void;
}

export default function GuidedModeSection({
  visible,
  privacyLevel,
  setPrivacyLevel,
}: GuidedModeSectionProps) {
  const options: Record<string, SliderToggleOption> = {
    high_utility: {
      value: 'high_utility',
      label: 'High Utility',
      description:
        'Retains the most detail for accurate analysis, with greater re-identification risk.',
    },
    balanced: {
      value: 'balanced',
      label: 'Balanced',
      description:
        'Reduces identifying detail while keeping the dataset broadly useful.',
    },

    high_privacy: {
      value: 'high_privacy',
      label: 'High Privacy',
      description:
        'Minimizes re-identification risk by sacrificing more analytical detail.',
    },
  };

  const progressPrivacyRelation: Record<string, number> = {
    high_utility: 10,
    balanced: 50,
    high_privacy: 100,
  };

  const [selectedOption, setSelectedOption] = useState<SliderToggleOption>(
    options[privacyLevel],
  );

  const [progress, setProgress] = useState<number>(
    progressPrivacyRelation[selectedOption.value],
  );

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
          value={selectedOption.value}
          onValueChange={(value) => {
            setPrivacyLevel(value);
            setSelectedOption(options[value]);
            setProgress(progressPrivacyRelation[value]);
          }}
          className="grid w-full grid-flow-col auto-cols-fr gap-10"
        >
          {Object.values(options).map((option) => (
            <RadioButton
              key={option.value}
              label={option.label}
              value={option.value}
            />
          ))}
        </RadioGroup>

        <ProgressBar
          heatLevel={progress}
          lowerLimitLabel="<- More Utility"
          upperLimitLabel="More Privacy ->"
          hint={selectedOption.description}
        />
      </div>
    </div>
  );
}
