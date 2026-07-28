'use client';

import SliderVisual from './pieces/SliderVisual';
import { SliderOption } from '@/models/form/FormSegmentedSlider/SliderOption';
import SliderOptionButton from './pieces/SliderOptionButton';
import { KeyboardEvent, useRef } from 'react';

interface FormSegmentedSliderProps {
  label: string;
  description: string;
  options: SliderOption[];
  value: number;
  setValue: (value: number) => void;
}

export function FormSegmentedSlider({
  label,
  description,
  options,
  value,
  setValue,
}: FormSegmentedSliderProps) {
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const tabbableIndex = value >= 0 ? value : 0;
  function handleOptionKeyDown(event: KeyboardEvent, currentIndex: number) {
    let nextIndex: number | undefined;
    switch (event.key) {
      case 'ArrowRight':
        nextIndex = (currentIndex + 1) % options.length;
        break;
      case 'ArrowLeft':
        nextIndex = (currentIndex - 1 + options.length) % options.length;
        break;
      case 'ArrowDown':
      case 'ArrowUp':

      case 'Home':
        nextIndex = 0;
        break;
      case 'End':
        nextIndex = options.length - 1;
        break;
    }

    if (nextIndex === undefined) return;
    event.preventDefault();
    buttonRefs.current[nextIndex]?.focus();
  }

  const min = 0;
  const max = options.length - 1;

  return (
    <div className="flex flex-col gap-7">
      <div className="flex flex-col">
        <h3 className="text-lg font-semibold">{label}</h3>
        <p className="text-sm text-gray-500">{description}</p>
      </div>

      <div className="flex flex-col gap-4">
        <div
          className="grid w-full grid-flow-col auto-cols-fr gap-10 overflow-x-auto"
          role="group"
          aria-label={label}
        >
          {options.map((option, index) => (
            <SliderOptionButton
              key={index}
              option={option}
              value={value}
              setValue={setValue}
              buttonRef={(element) => {
                buttonRefs.current[index] = element;
              }}
              tabIndex={index === tabbableIndex ? 0 : -1}
              onKeyDown={(event) => handleOptionKeyDown(event, index)}
            />
          ))}
        </div>

        <div className="flex gap-3 transition-all items-center">
          <div className="relative flex h-10 w-full items-center">
            <SliderVisual value={value} total={max} />

            <input
              className="absolute inset-0 w-full h-full z-10 cursor-pointer opacity-0"
              type="range"
              tabIndex={-1}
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
