'use client';

import { FormSegmentedSlider } from '@/components/ui/form';
import FormBox from '@/components/ui/form/FormBox';
import { SliderOption } from '@/models/form/FormSegmentedSlider/SliderOption';
import { useState } from 'react';

export default function SliderExamplePage() {
  const levels: SliderOption[] = [
    {
      value: 0,
      label: 'High Utility',
      description: 'High utility, low privacy',
    },
    {
      value: 1,
      label: 'Balanced',
      description: 'Medium utility, medium privacy',
    },
    {
      value: 2,
      label: 'High Privacy',
      description: 'Low utility, high privacy',
    },
  ];

  const [privacyLevel, setPrivacyLevel] = useState<number>(1);

  return (
    <FormBox>
      <div className="flex flex-col gap-7">
        <div className="flex flex-col">
          <h3 className="text-lg font-semibold">Privacy Level</h3>
          <p className="text-sm text-gray-500">
            Adjust the privacy level to your preference. Higher = more privacy,
            lower = more utility.
          </p>
        </div>

        <FormSegmentedSlider
          options={levels}
          value={privacyLevel}
          setValue={setPrivacyLevel}
        />
      </div>
    </FormBox>
  );
}
