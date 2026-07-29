'use client';

import { SliderToggle } from '@/components/ui/data-display/SliderToggle';
import FormBox from '@/components/ui/form/FormBox';
import { useState } from 'react';

export default function PrivacyLevelExamplePage() {
  const [privacyLevel, setPrivacyLevel] = useState<string>('balanced');

  return (
    <FormBox>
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
        }}
      />
    </FormBox>
  );
}
