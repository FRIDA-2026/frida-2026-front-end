'use client';
import { AnonymizationAlgorithm } from '@/models/dataset/Anonymization';

interface AlgorithmSelectorProps {
  algorithms: AnonymizationAlgorithm[];
  algorithm: string;
  canChooseAlgorithm: boolean;
  selectedAlgorithm: AnonymizationAlgorithm | undefined;
  onAlgorithmChange: (value: string) => void;
}

export default function AlgorithmSelector({
  algorithms,
  algorithm,
  canChooseAlgorithm,
  selectedAlgorithm,
  onAlgorithmChange,
}: AlgorithmSelectorProps) {
  return (
    <section className="flex flex-col gap-3 rounded-2xl border border-input bg-card p-6 shadow-sm">
      <div>
        <p className="text-base font-semibold text-foreground">
          Anonymization algorithm
        </p>
      </div>

      <select
        name="algorithm"
        className="w-full rounded-xl border border-input bg-card px-4 py-3 text-foreground outline-none transition focus:border-input disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground"
        value={algorithm}
        onChange={(e) => onAlgorithmChange(e.target.value)}
        title="Select the desired algorithm"
        aria-label="Anonymization algorithm"
        disabled={!canChooseAlgorithm}
      >
        <option value="" disabled>
          Select
        </option>
        {algorithms.map((item) => (
          <option key={item.name} value={item.name}>
            {item.display_name}
          </option>
        ))}
      </select>

      {selectedAlgorithm?.description ? (
        <p className="text-sm text-muted-foreground">
          {selectedAlgorithm.description}
        </p>
      ) : null}
    </section>
  );
}
