import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/shadcn/tooltip';
import { SliderOption } from '@/models/form/FormSegmentedSlider/SliderOption';
import { KeyboardEventHandler, RefCallback } from 'react';

interface OptionLabelProps {
  option: SliderOption;
  value: number;
  setValue: (value: number) => void;
  buttonRef: RefCallback<HTMLButtonElement>;
  tabIndex: number;
  onKeyDown: KeyboardEventHandler<HTMLButtonElement>;
}

export default function SliderOptionButton({
  option,
  value,
  setValue,
  buttonRef,
  tabIndex,
  onKeyDown,
}: OptionLabelProps) {
  const optionButton = (
    <button
      className={`cursor-pointer px-3 py-2 
        border transition-all duration-500 rounded-md text-sm text-center
        ${
          option.value === value
            ? 'border-brand-dark bg-brand-accent text-white font-semibold'
            : 'border-border hover:bg-background'
        }`}
      ref={buttonRef}
      tabIndex={tabIndex}
      onKeyDown={onKeyDown}
      aria-pressed={option.value === value}
      onClick={() => setValue(option.value)}
      type="button"
    >
      {option.label}
    </button>
  );

  return option.description ? (
    <Tooltip>
      <TooltipTrigger asChild>{optionButton}</TooltipTrigger>
      <TooltipContent>{option.description}</TooltipContent>
    </Tooltip>
  ) : (
    optionButton
  );
}
