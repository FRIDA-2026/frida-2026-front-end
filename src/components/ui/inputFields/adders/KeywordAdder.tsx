import { useState, useRef, useEffect } from 'react';
import { AdderProps } from '../../../pages/datasets/create/ItemContainer';

export default function KeywordAdder({ items, setItems }: AdderProps<string>) {
  const [input, setInput] = useState<string>('');
  const inputRef = useRef<HTMLInputElement>(null);
  const prevLengthRef = useRef(items.length);

  useEffect(() => {
    // Only focus when items grow (add), not shrink (delete)
    if (items.length > prevLengthRef.current && inputRef.current) {
      inputRef.current.focus();
    }
    prevLengthRef.current = items.length;
  }, [items.length]);

  function add(value: string) {
    const trimmed = value.trim();
    if (!trimmed) return;
    setItems((prev) => (prev.includes(trimmed) ? prev : [...prev, trimmed]));
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      add(input);
      setInput('');
    }
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const value = e.target.value;
    // If the user pastes with commas, split and add all
    if (value.includes(',')) {
      value.split(',').forEach((part) => add(part));
      setInput('');
    } else {
      setInput(value);
    }
  }

  return (
    <div className="flex gap-2 items-center">
      <input
        ref={inputRef}
        type="text"
        value={input}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        aria-label="Add keyword"
        className="flex-1 border border-input rounded-lg px-4 py-3 text-foreground outline-none focus:border-brand focus:ring-1 focus:ring-brand transition-all"
      />
      <button
        type="button"
        onClick={() => {
          add(input);
          setInput('');
        }}
        disabled={!input.trim()}
        className="rounded-lg bg-brand px-4 py-3 font-semibold text-white shadow-md transition hover:bg-brand-dark disabled:bg-muted disabled:text-muted-foreground disabled:cursor-not-allowed cursor-pointer shrink-0"
      >
        Add
      </button>
    </div>
  );
}
