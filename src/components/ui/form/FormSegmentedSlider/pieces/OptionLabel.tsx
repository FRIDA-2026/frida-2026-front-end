import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/shadcn/tooltip';
import { SliderOption } from '@/models/form/FormSegmentedSlider/SliderOption';

interface OptionLabelProps {
  option: SliderOption;
  value: number;
  setValue: (value: number) => void;
}

export default function OptionLabel({
  option,
  value,
  setValue,
}: OptionLabelProps) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          className={`cursor-pointer px-3 py-2 
            border transition-all duration-500 rounded-md text-sm text-center
            ${
              option.value === value
                ? 'border-brand-dark bg-brand-accent text-white font-semibold'
                : 'border-border hover:bg-background'
            }`}
          onClick={() => setValue(option.value)}
          tabIndex={0}
          type="button"
        >
          {option.label}
        </button>
      </TooltipTrigger>
      <TooltipContent>{option.description}</TooltipContent>
    </Tooltip>
  );
}
