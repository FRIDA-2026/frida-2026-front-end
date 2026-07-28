'use client';

import FormBox from '@/components/ui/form/FormBox';
import FormSegmentedSlider from '@/components/ui/form/FormSegmentedSlider/FormSegmentedSlider';
import { SliderOption } from '@/models/form/FormSegmentedSlider/SliderOption';
import { useState } from 'react';

export default function SliderExamplePage() {
  const levels: SliderOption[] = [
    {
      value: 0,
      label: 'High utility',
      description: 'High utility, low privacy',
    },
    {
      value: 1,
      label: 'Balanced',
      description: 'Medium utility, medium privacy',
    },
    {
      value: 2,
      label: 'High privacy',
      description: 'Low utility, high privacy',
    },
  ];

  const [privacyLevel, setPrivacyLevel] = useState<number>(1);

  return (
    <FormBox>
      <FormSegmentedSlider
        label="Privacy Level"
        description="Adjust the privacy level to your preference. Higher = more privacy, lower = more utility."
        options={levels}
        value={privacyLevel}
        setValue={setPrivacyLevel}
      />
    </FormBox>
  );
}
