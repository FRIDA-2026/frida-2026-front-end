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
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  canChooseAlgorithm,
  selectedAlgorithm,
  onAlgorithmChange,
}: AlgorithmSelectorProps) {
  return (
    <section className="flex flex-col gap-3 rounded-2xl border border-slate-400 bg-white p-6 shadow-sm">
      <div>
        <p className="text-base font-semibold text-slate-900">
          Anonymization algorithm
        </p>
      </div>

      <select
        name="algorithm"
        className="w-full rounded-xl border border-slate-400 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-slate-400 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500"
        value={algorithm}
        onChange={(e) => onAlgorithmChange(e.target.value)}
        title="Select the desired algorithm"
        aria-label="Anonymization algorithm"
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
        <p className="text-sm text-slate-600">
          {selectedAlgorithm.description}
        </p>
      ) : null}
    </section>
  );
}
