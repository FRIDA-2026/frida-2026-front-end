'use client'

type Props = {
  columns: string[];
  selected: string[];
  onChange: (cols: string[]) => void;
};

export default function ColumnSelector({ columns, selected, onChange }: Props) {
  function toggle(col: string) {
    if (selected.includes(col)) {
      onChange(selected.filter(c => c !== col));
    } else {
      onChange([...selected, col]);
    }
  }

  return (
    <div>
      <h3>Selecione as colunas</h3>

      {columns.map(col => (
        <label key={col} style={{ display: "block" }}>
          <input
            type="checkbox"
            checked={selected.includes(col)}
            onChange={() => toggle(col)}
          />
          {col}
        </label>
      ))}
    </div>
  );
}