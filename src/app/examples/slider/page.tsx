'use client';

import FormBox from '@/components/ui/form/FormBox';
import FormSegmentedSlider from '@/components/ui/form/FormSegmentedSlider/FormSegmentedSlider';
import { useState } from 'react';

export interface SliderOptions {
  value: number;
  label: string;
  description: string;
}

export default function SliderExamplePage() {
  const levels: SliderOptions[] = [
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
        options={levels}
        value={privacyLevel}
        setValue={setPrivacyLevel}
      />
    </FormBox>
  );
}
