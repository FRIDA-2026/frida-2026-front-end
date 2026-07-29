'use client';

import { SliderToggle } from '@/components/ui/data-display/SliderToggle';
import FormBox from '@/components/ui/form/FormBox';
import { useState } from 'react';
import ProgressBar from './ProgressBar';

export default function PrivacyLevelExamplePage() {
  const heatPrivacyRelation: Record<string, number> = {
    high_utility: 10,
    balanced: 50,
    high_privacy: 100,
  };

  const [privacyLevel, setPrivacyLevel] = useState<string>('balanced');
  const [heatLevel, setHeatLevel] = useState<number>(
    heatPrivacyRelation[privacyLevel],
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

        <div>
          <SliderToggle
            options={[
              {
                value: 'high_utility',
                label: 'High Utility',
                description: 'High utility, low privacy',
              },
              {
                value: 'balanced',
                label: 'Balanced',
                description: 'Medium utility, medium privacy',
              },
              {
                value: 'high_privacy',
                label: 'High Privacy',
                description: 'Low utility, high privacy',
              },
            ]}
            active={privacyLevel}
            onChange={(value) => {
              setPrivacyLevel(value);
              setHeatLevel(heatPrivacyRelation[value]);
            }}
          />
        </div>

        {/* TODO: implement HINT */}
        <ProgressBar
          heatLevel={heatLevel}
          lowerLimitLabel="<- More Utility"
          upperLimitLabel="More Privacy ->"
        />
      </div>
    </FormBox>
  );
}
