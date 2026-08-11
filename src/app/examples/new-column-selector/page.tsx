'use client';

import ColumnSelector from '@/components/pages/datasets/anonymize/ColumnSelector';
import { FormSection } from '@/components/ui/form';
import { ColumnSchema } from '@/models/api/contracts';
import { useState } from 'react';

export default function NewColumnSelectorPage() {
  const columns: ColumnSchema[] = [
    {
      name: 'map',
      dtype: 'numeric',
      null_count: 0,
      unique_count: 67,
      min_value: 1,
      max_value: 67,
    },
    {
      name: 'ASDASDASDASD',
      dtype: 'categorical',
      null_count: 2,
      unique_count: 5,
      min_value: null,
      max_value: null,
    },
    {
      name: 'example',
      dtype: 'numeric',
      null_count: 1,
      unique_count: 42,
      min_value: -10,
      max_value: 100,
    },
    {
      name: 'test',
      dtype: 'categorical',
      null_count: 0,
      unique_count: 3,
      min_value: null,
      max_value: null,
    },
    {
      name: 'test2',
      dtype: 'categorical',
      null_count: 4,
      unique_count: 8,
      min_value: null,
      max_value: null,
    },
    {
      name: 'test3',
      dtype: 'categorical',
      null_count: 0,
      unique_count: 12,
      min_value: null,
      max_value: null,
    },
    {
      name: 'test4',
      dtype: 'categorical',
      null_count: 6,
      unique_count: 4,
      min_value: null,
      max_value: null,
    },
    {
      name: 'test5',
      dtype: 'categorical',
      null_count: 3,
      unique_count: 10,
      min_value: null,
      max_value: null,
    },
    {
      name: 'test6',
      dtype: 'categorical',
      null_count: 1,
      unique_count: 6,
      min_value: null,
      max_value: null,
    },
  ];

  const [selectedColumns, setSelectedColumns] = useState<string[]>([]);

  return (
    <FormSection>
      <ColumnSelector
        columns={columns}
        selectedColumns={selectedColumns}
        setSelectedColumns={setSelectedColumns}
      />
    </FormSection>
  );
}
