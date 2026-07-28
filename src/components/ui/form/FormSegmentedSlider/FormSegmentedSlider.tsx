'use client';

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/shadcn/tooltip';
import SliderVisual from './pieces/SliderVisual';
import { SliderOptions } from '@/models/form/FormSegmentedSlider/SliderOptions';

interface FormSegmentedSliderProps {
  label: string;
  options: SliderOptions[];
  value: number;
  setValue: (value: number) => void;
}

export default function FormSegmentedSlider({
  label,
  options,
  value,
  setValue,
}: FormSegmentedSliderProps) {
  const min = 0;
  const max = 2;

  return (
    <div className="flex flex-col gap-5">
      <h3 className="text-lg font-semibold">{label}</h3>

      <div className="flex gap-3 transition-all items-center">
        <Tooltip>
          <TooltipTrigger asChild>
            <h3
              className="cursor-pointer text-sm"
              onClick={() => setValue(options[0].value)}
              tabIndex={0}
            >
              {options[0].label}
            </h3>
          </TooltipTrigger>
          <TooltipContent>{options[0].description}</TooltipContent>
        </Tooltip>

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

        <Tooltip>
          <TooltipTrigger asChild>
            <h3
              className="cursor-pointer text-right text-sm"
              onClick={() => setValue(options[2].value)}
              tabIndex={0}
            >
              {options[2].label}
            </h3>
          </TooltipTrigger>
          <TooltipContent>{options[2].description}</TooltipContent>
        </Tooltip>
      </div>
    </div>
  );
}
