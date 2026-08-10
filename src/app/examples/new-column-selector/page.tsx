'use client';

import ColumnSelector, {
  Column,
} from '@/components/pages/datasets/anonymize/ColumnSelector';
import { FormSection } from '@/components/ui/form';
import { useState } from 'react';

export default function NewColumnSelectorPage() {
  const columns: Column[] = [
    { name: 'map', dtype: 'numeric', count: '67', unique: '67' },
    { name: 'ASDASDASDASD', dtype: 'categorical', count: '67', unique: '67' },
    { name: 'example', dtype: 'numeric', count: '67', unique: '67' },
    { name: 'test', dtype: 'categorical', count: '67', unique: '67' },
    { name: 'test2', dtype: 'categorical', count: '67', unique: '67' },
    { name: 'test3', dtype: 'categorical', count: '67', unique: '67' },
    { name: 'test4', dtype: 'categorical', count: '67', unique: '67' },
    { name: 'test5', dtype: 'categorical', count: '67', unique: '67' },
    { name: 'test6', dtype: 'categorical', count: '67', unique: '67' },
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
