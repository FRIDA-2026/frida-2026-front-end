'use client';

import { RadioGroup } from '@/components/ui/shadcn/radio-group';
import { SliderToggleOption } from '@/components/ui/data-display/SliderToggle';
import FormBox from '@/components/ui/form/FormBox';
import { useState } from 'react';
import ProgressBar from './ProgressBar';
import SelectionButton from '@/components/ui/buttons/SelectionButton';

export default function PrivacyLevelExamplePage() {
  const options: Record<string, SliderToggleOption> = {
    high_utility: {
      value: 'high_utility',
      label: 'High Utility',
      description: 'High utility, low privacy',
    },
    balanced: {
      value: 'balanced',
      label: 'Balanced',
      description: 'Medium utility, medium privacy',
    },

    high_privacy: {
      value: 'high_privacy',
      label: 'High Privacy',
      description: 'Low utility, high privacy',
    },
  };

  const heatLevelRelation: Record<string, number> = {
    high_utility: 10,
    balanced: 50,
    high_privacy: 100,
  };

  const [selectedOption, setSelectedOption] = useState<SliderToggleOption>(
    options.balanced,
  );
  const [heatLevel, setHeatLevel] = useState<number>(
    heatLevelRelation[selectedOption.value],
  );

  return (
    <FormBox>
      <div className="flex flex-col gap-7">
        <div className="flex flex-col">
          <h3 className="text-lg font-semibold">Privacy Level</h3>
          <p className="text-sm text-gray-500">
            Adjust the privacy level to your preference.
          </p>
        </div>

        <RadioGroup
          aria-label="Privacy level"
          orientation="horizontal"
          value={selectedOption.value}
          onValueChange={(value) => {
            setSelectedOption(options[value]);
            setHeatLevel(heatLevelRelation[value]);
          }}
          className="grid w-full grid-flow-col auto-cols-fr gap-10"
        >
          {Object.values(options).map((option) => (
            <SelectionButton
              key={option.value}
              label={option.label}
              value={option.value}
            />
          ))}
        </RadioGroup>

        <ProgressBar
          heatLevel={heatLevel}
          lowerLimitLabel="<- More Utility"
          upperLimitLabel="More Privacy ->"
          hint={selectedOption.description}
        />
      </div>
    </FormBox>
  );
}
