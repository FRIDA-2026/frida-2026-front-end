'use client';

import { Badge } from '@/components/ui/shadcn/badge';
import { Button } from '@/components/ui/shadcn/button';
import { cn } from '@/lib/utils';
import { Filter, X } from 'lucide-react';
import * as React from 'react';

interface FilterOption {
  label: string;
  value: string;
}

interface FilterDef {
  id: string;
  label: string;
  options: FilterOption[];
  type: 'select' | 'checkbox';
}

type FiltersVariant = 'default' | 'button-only' | 'panel-only';

interface DataTableFiltersProps {
  filters: FilterDef[];
  activeFilters: Record<string, string | string[]>;
  onFilterChange: (id: string, value: string | string[]) => void;
  onClearFilters: () => void;
  className?: string;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  variant?: FiltersVariant;
}

export function DataTableFilters({
  filters,
  activeFilters,
  onFilterChange,
  onClearFilters,
  className,
  open: controlledOpen,
  onOpenChange,
  variant = 'default',
}: DataTableFiltersProps) {
  const [internalOpen, setInternalOpen] = React.useState(false);
  const open = controlledOpen ?? internalOpen;

  function toggle() {
    if (onOpenChange) {
      onOpenChange(!open);
    } else {
      setInternalOpen(!open);
    }
  }

  const activeCount = Object.keys(activeFilters).filter((k) => {
    const v = activeFilters[k];
    return Array.isArray(v) ? v.length > 0 : v !== '';
  }).length;

  return (
    <div className={cn(variant !== 'panel-only' && 'space-y-2', className)}>
      {variant !== 'panel-only' && (
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={toggle}
            aria-expanded={open}
            aria-label="Filters"
            className="relative"
          >
            <Filter className="h-4 w-4" />
            {activeCount > 0 && (
              <Badge
                variant="default"
                className="ml-1 h-5 px-1.5 text-xs bg-brand"
                aria-label={`${activeCount} filters active`}
              >
                {activeCount}
              </Badge>
            )}
          </Button>

          {activeCount > 0 && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onClearFilters}
              className="text-muted-foreground"
            >
              <X className="h-4 w-4 mr-1" />
              Clear
            </Button>
          )}
        </div>
      )}

      {variant !== 'button-only' && open && (
        <div
          role="region"
          aria-label="Filters panel"
          className="flex flex-wrap gap-4 p-4 bg-muted/30 rounded-lg border"
        >
          {filters.map((filter) => (
            <FilterControl
              key={filter.id}
              filter={filter}
              value={activeFilters[filter.id]}
              onChange={(val) => onFilterChange(filter.id, val)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function FilterControl({
  filter,
  value,
  onChange,
}: {
  filter: FilterDef;
  value: string | string[] | undefined;
  onChange: (value: string | string[]) => void;
}) {
  if (filter.type === 'select') {
    return (
      <SelectFilter
        filter={filter}
        value={value as string | undefined}
        onChange={onChange}
      />
    );
  }

  return (
    <CheckboxFilter
      filter={filter}
      value={value as string[] | undefined}
      onChange={onChange}
    />
  );
}

function SelectFilter({
  filter,
  value,
  onChange,
}: {
  filter: FilterDef;
  value: string | undefined;
  onChange: (value: string) => void;
}) {
  return (
    <div className="space-y-1 min-w-45">
      <label className="text-xs font-medium text-muted-foreground">
        {filter.label}
      </label>
      <select
        className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value)}
        aria-label={filter.label}
      >
        <option value="">All</option>
        {filter.options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}

function CheckboxFilter({
  filter,
  value,
  onChange,
}: {
  filter: FilterDef;
  value: string | string[] | undefined;
  onChange: (value: string[]) => void;
}) {
  const selected = Array.isArray(value) ? value : value ? [value] : [];
  const selectedSet = new Set(selected);

  return (
    <fieldset className="space-y-1 min-w-45">
      <legend className="text-xs font-medium text-muted-foreground">
        {filter.label}
      </legend>
      <div className="space-y-1">
        {filter.options.map((opt) => (
          <label
            key={opt.value}
            className="flex items-center gap-2 text-sm cursor-pointer hover:text-foreground transition-colors"
          >
            <input
              type="checkbox"
              checked={selectedSet.has(opt.value)}
              onChange={(e) => {
                const next = e.target.checked
                  ? [...selected, opt.value]
                  : selected.filter((v) => v !== opt.value);
                onChange(next);
              }}
              className="rounded border-primary"
            />
            {opt.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
