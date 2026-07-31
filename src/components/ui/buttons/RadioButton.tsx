'use client';

import * as RadioGroupPrimitive from '@radix-ui/react-radio-group';

interface SelectionButtonProps {
  label: string;
  value: string;
}
export default function RadioButton({ label, value }: SelectionButtonProps) {
  return (
    <RadioGroupPrimitive.Item
      value={value}
      className="cursor-pointer rounded-md border border-border py-1 text-center text-sm       
        transition-all duration-300 ease-in-out                                                     
        hover:-translate-y-1 hover:scale-102 hover:bg-background                                    
        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand                    
        data-[state=checked]:border-brand-dark                                                      
        data-[state=checked]:bg-brand
        data-[state=checked]:font-medium
        data-[state=checked]:text-white"
    >
      {label}
    </RadioGroupPrimitive.Item>
  );
}
