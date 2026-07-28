'use client';

import SliderVisual from './pieces/SliderVisual';
import { SliderOption } from '@/models/form/FormSegmentedSlider/SliderOption';
import OptionLabel from './pieces/OptionLabel';

interface FormSegmentedSliderProps {
  label: string;
  description: string;
  options: SliderOption[];
  value: number;
  setValue: (value: number) => void;
}

export default function FormSegmentedSlider({
  label,
  description,
  options,
  value,
  setValue,
}: FormSegmentedSliderProps) {
  const min = 0;
  const max = options.length - 1;

  return (
    <div className="flex flex-col gap-7">
      <div className="flex flex-col">
        <h3 className="text-lg font-semibold">{label}</h3>
        <p className="text-sm text-gray-500">{description}</p>
      </div>

      <div className="flex flex-col gap-4">
        <div className="grid w-full grid-flow-col auto-cols-fr gap-10 overflow-x-auto">
          {options.map((option, index) => (
            <OptionLabel
              key={index}
              option={option}
              value={value}
              setValue={setValue}
            />
          ))}
        </div>

        <div className="flex gap-3 transition-all items-center">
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
        </div>
      </div>
    </div>
  );
}
