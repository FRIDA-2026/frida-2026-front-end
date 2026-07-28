interface SliderVisualProps {
  value: number;
  total: number;
}

export default function SliderVisual({ value, total }: SliderVisualProps) {
  const progress =
    total > 0 ? Math.min(100, Math.max(0, (value / total) * 100)) : 0;

  // math to better align visual thumb with actual input thumb
  const thumbWidthRem = 1.5;
  const thumbOffsetRem = (0.5 - progress / 100) * thumbWidthRem;

  return (
    <div className="relative h-5 w-full">
      {/* thumb */}
      <div
        className="absolute top-1/2 z-2 flex h-11 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-sm bg-brand transition-all"
        style={{ left: `calc(${progress}% + ${thumbOffsetRem}rem)` }}
      >
        {/* details */}
        <div className="flex gap-1">
          <div className="bg-brand-dark w-1 h-5" />
          <div className="bg-brand-dark w-1 h-5" />
        </div>
      </div>

      {/* underlying bars */}
      {/* segments */}
      <div>
        {/* lower limit */}
        <div className="absolute left-0 top-1/2 h-5 w-1 -translate-x-1/2 -translate-y-1/2 rounded-xs bg-brand" />

        {/* lower limit */}
        <div className="absolute left-1/2 top-1/2 h-3 w-1 -translate-x-1/2 -translate-y-1/2 rounded-xs transition-all bg-slate-300" />

        {/* upper limit */}
        <div className="absolute left-full top-1/2 h-5 w-1 -translate-x-1/2 -translate-y-1/2 rounded-xs bg-slate-300" />
      </div>

      {/* blue bar*/}
      <div
        className="absolute left-0 top-1/2 z-1 h-3 -translate-y-1/2 bg-brand transition-all"
        style={{ width: `${progress}%` }}
      />

      {/* gray bar*/}
      <div className="absolute left-0 top-1/2 h-1 w-full -translate-y-1/2 rounded-full bg-slate-300" />
    </div>
  );
}
