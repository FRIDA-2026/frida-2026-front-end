'use client';

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/shadcn/tooltip';
import { useCallback, useEffect, useRef, useState } from 'react';

export interface SliderToggleOption {
  label: string;
  value: string;
  description?: string;
}

interface SliderToggleProps {
  options: SliderToggleOption[];
  active: string;
  onChange: (value: string) => void;
}

export function SliderToggle({ options, active, onChange }: SliderToggleProps) {
  const tabRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const [sliderStyle, setSliderStyle] = useState({ left: 0, width: 0 });

  const setTabRef = useCallback(
    (value: string) => (el: HTMLButtonElement | null) => {
      if (el) tabRefs.current.set(value, el);
      else tabRefs.current.delete(value);
    },
    [],
  );

  useEffect(() => {
    const el = tabRefs.current.get(active);
    if (el) {
      setSliderStyle({ left: el.offsetLeft, width: el.offsetWidth });
    }
  }, [active]);

  return (
    <div
      className="relative inline-flex bg-muted p-1 rounded-lg"
      role="tablist"
      aria-label="View"
    >
      <div
        className="absolute top-1 bottom-1 rounded-md bg-brand text-white shadow-sm transition-[left,width] duration-200"
        style={{ left: sliderStyle.left, width: sliderStyle.width }}
      />
      {options.map((opt) => {
        const isActive = active === opt.value;
        const optionButton = (
          <button
            key={opt.value}
            ref={setTabRef(opt.value)}
            type="button"
            role="tab"
            aria-selected={isActive}
            className="relative z-10 px-4 py-1.5 text-sm rounded-md transition-colors cursor-pointer"
            style={{ color: isActive ? 'white' : undefined }}
            onClick={() => {
              if (!isActive) onChange(opt.value);
            }}
          >
            {opt.label}
          </button>
        );
        return opt.description ? (
          <Tooltip key={opt.value}>
            <TooltipTrigger asChild>{optionButton}</TooltipTrigger>
            <TooltipContent>{opt.description}</TooltipContent>
          </Tooltip>
        ) : (
          optionButton
        );
      })}
    </div>
  );
}
