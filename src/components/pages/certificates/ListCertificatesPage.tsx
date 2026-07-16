'use client';

import { DataTableSearchBar } from '@/components/ui/data-display';
import { SliderToggle } from '@/components/ui/data-display/SliderToggle';
import { FormSelect } from '@/components/ui/form';
import { PageContainer, PageHeader } from '@/components/ui/layout';
import { useDebounce } from '@/hooks/useDebounce';
import { useQueryParams } from '@/hooks/useQueryParams/useQueryParams';
import { AnonymizationAlgorithm } from '@/models/dataset/Anonymization';
import { useEffect, useState } from 'react';

interface ListCertificatesPageProps {
  anonymization_algorithms: AnonymizationAlgorithm[];
}

export default function ListCertificatesPage({
  anonymization_algorithms,
}: ListCertificatesPageProps) {
  const { searchParams, setQueryParam } = useQueryParams();

  // certificate type query param
  const certificateType = searchParams?.get('certificate_type') ?? '';

  // search query param
  const [searchBarValue, setSearchBarValue] = useState<string>('');
  const debouncedSearch = useDebounce(searchBarValue, 500);

  useEffect(() => {
    setQueryParam('search', debouncedSearch);
  }, [debouncedSearch]);

  function handleSearchBarChange(value: string) {
    setSearchBarValue(value);
  }

  // dropdown menus
  const [datasetCreatedAt, setDatasetCreatedAt] = useState(
    searchParams?.get('order_by') ?? '',
  );

  const [anonymizationMethod, setAnonymizationMethod] = useState(
    searchParams?.get('anonymization_method') ?? '',
  );
  const anonymizationMethods = anonymization_algorithms.map((algorithm) => ({
    label: algorithm.display_name,
    value: algorithm.name,
  }));

  // strings
  const pageTitle = 'Certificates';
  const pageSubtitle =
    'View and download certificates for the anonymization and deletion of your datasets';
  return (
    <PageContainer>
      <PageHeader title={pageTitle} subtitle={pageSubtitle} />

      <div className="flex gap-5">
        <SliderToggle
          options={[
            {
              label: 'All',
              value: '',
            },
            {
              label: 'Anonymization',
              value: 'anonymization',
            },
            {
              label: 'Deletion',
              value: 'deletion',
            },
          ]}
          active={certificateType}
          onChange={(value) => setQueryParam('certificate_type', value)}
        />
        <DataTableSearchBar
          value={searchBarValue}
          onChange={handleSearchBarChange}
          placeholder="Search certificate by dataset title..."
        />
      </div>

      <div className="flex gap-5">
        <FormSelect
          name="order_by"
          label="Order by:"
          options={[
            { label: 'Newest', value: '' },
            { label: 'Oldest', value: 'oldest' },
          ]}
          value={datasetCreatedAt}
          onValueChange={(value) => {
            setDatasetCreatedAt(value);
            setQueryParam('created_at', value);
          }}
          placeholder="Newest"
          orientation="horizontal"
        />

        <FormSelect
          name="anonymization_method"
          label="Anonymization method:"
          options={anonymizationMethods}
          value={anonymizationMethod}
          onValueChange={(value) => {
            setAnonymizationMethod(value);
            setQueryParam('anonymization_method', value);
          }}
          placeholder="All"
          orientation="horizontal"
        />
      </div>
    </PageContainer>
  );
}
