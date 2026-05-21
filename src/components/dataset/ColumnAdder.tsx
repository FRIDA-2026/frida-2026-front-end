'use client'

import { useState } from "react";
import { AdderProps } from "@/components/pages/datasets/create/ItemContainer";
import AdderShell from "@/components/ui/inputFields/adders/AdderShell";

type Props = AdderProps<string> & {
  allColumns: string[];
};

export default function ColumnAdder({ items, setItems, allColumns }: Props) {
  const [selected, setSelected] = useState<string[]>(items);

  function toggleColumn(column: string) {
    setSelected((current) =>
      current.includes(column)
        ? current.filter((item) => item !== column)
        : [...current, column]
    );
  }

  function handleSave() {
    setItems(selected);
    return true;
  }

  return (
    <AdderShell
      title="Column"
      onOpen={() => setSelected(items)}
      onSave={handleSave}
    >
      <div className="flex flex-col gap-4">
        <p className="text-sm text-slate-600">
          Select the columns that should be included in the anonymization.
        </p>

        <div className="grid gap-3 [grid-template-columns:repeat(auto-fit,minmax(160px,1fr))] max-h-[320px] overflow-auto pr-1">
          {allColumns.map((column) => (
            <label
              key={column}
              className="flex items-center gap-3 rounded-xl border border-sky-100 bg-white px-3 py-3 text-sm text-slate-700 shadow-sm transition hover:border-sky-300 hover:bg-sky-50"
            >
              <input
                type="checkbox"
                checked={selected.includes(column)}
                onChange={() => toggleColumn(column)}
                className="accent-[#1e6eb4]"
              />
              <span className="truncate">{column}</span>
            </label>
          ))}
        </div>
      </div>
    </AdderShell>
  );
}