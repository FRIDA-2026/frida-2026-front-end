'use client';

import * as RadioGroupPrimitive from '@radix-ui/react-radio-group';

interface SelectionButtonProps {
  label: string;
  value: string;
}
export default function SelectionButton({
  label,
  value,
}: SelectionButtonProps) {
  return (
    <RadioGroupPrimitive.Item
      value={value}
      className="cursor-pointer rounded-md border border-border px-3 py-2 text-center text-sm       
        transition-all duration-300 ease-in-out                                                     
        hover:-translate-y-1 hover:scale-102 hover:bg-background                                    
        active:translate-y-1 active:scale-97                                                        
        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand                    
        data-[state=checked]:border-brand-dark                                                      
        data-[state=checked]:bg-brand-accent                                                        
        data-[state=checked]:font-semibold                                                          
        data-[state=checked]:text-white"
    >
      {label}
    </RadioGroupPrimitive.Item>
  );
}
