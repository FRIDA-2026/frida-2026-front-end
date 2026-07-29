interface ProgressBarProps {
  heatLevel: number;
  lowerLimitLabel?: string;
  upperLimitLabel?: string;
  hint?: string;
}

export default function ProgressBar({
  heatLevel,
  lowerLimitLabel,
  upperLimitLabel,
  hint,
}: ProgressBarProps) {
  const progress = Math.min(100, Math.max(0, heatLevel));

  return (
    <div className="flex flex-col gap-5">
      <div className="relative h-4">
        <div className="absolute inset-0 rounded-full bg-border" />
        <div
          className="absolute inset-0 rounded-full bg-linear-to-r from-brand-accent to-brand-dark transition-[clip-path] duration-200"
          style={{
            clipPath: `inset(0 ${100 - progress}% 0 0 round 9999px)`,
          }}
        />
      </div>

      <div className="flex flex-col gap-3">
        <div className="flex">
          {lowerLimitLabel && (
            <p className="mr-auto text-xs text-slate-700">{lowerLimitLabel}</p>
          )}
          {upperLimitLabel && (
            <p className="ml-auto text-xs text-slate-700">{upperLimitLabel}</p>
          )}
        </div>

        {hint && (
          <div className="flex text-center justify-center text-sm text-slate-700">
            <p>{hint}</p>
          </div>
        )}
      </div>
    </div>
  );
}
