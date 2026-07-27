interface SliderVisualProps {
  value: number;
  total: number;
}

export default function SliderVisual({ value, total }: SliderVisualProps) {
  const progress = value / total === 0 ? '0' : `${value}/${total}`;

  return (
    <div className="relative h-full w-full">
      <div
        className={`absolute inset-0 w-${progress} bg-brand h-2 z-1 rounded-full`}
      />
      <div className="absolute inset-0 w-full bg-slate-300 h-1 z-0 rounded-full" />
    </div>
  );
}
