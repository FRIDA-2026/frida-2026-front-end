'use client';

import { useState } from 'react';
import SliderVisual from './pieces/SliderVisual';

interface FormSegmentedSliderProps {
  label: string;
}

export default function FormSegmentedSlider({
  label,
}: FormSegmentedSliderProps) {
  const min = 0;
  const max = 2;
  const [value, setValue] = useState(1);

  return (
    <div className="flex flex-col gap-5">
      <h3 className="text-lg font-semibold">{label}</h3>

      <div className="flex gap-3 transition-all items-center">
        <h3 className="text-sm cursor-pointer" onClick={() => setValue(0)}>
          High Utility
        </h3>

        <div className="relative flex h-10 w-full items-center">
          <SliderVisual value={value} total={max} />

          <input
            className="absolute inset-0 w-full h-full z-10 cursor-pointer opacity-0"
            type="range"
            step={1}
            min={min}
            max={max}
            value={value}
            onChange={(event) => setValue(Number(event.target.value))}
          />
        </div>

        <h3
          className="text-sm text-right cursor-pointer"
          onClick={() => setValue(2)}
        >
          High Privacy
        </h3>
      </div>
    </div>
  );
}
