'use client';

import {
  DataTablePagination,
  DataTableSearchBar,
} from '@/components/ui/data-display';
import { SliderToggle } from '@/components/ui/data-display/SliderToggle';
import { FormSelect } from '@/components/ui/form';
import { PageContainer, PageHeader } from '@/components/ui/layout';
import { useDebounce } from '@/hooks/useDebounce';
import { useQueryParams } from '@/hooks/useQueryParams/useQueryParams';
import { AnonymizationAlgorithm } from '@/models/dataset/Anonymization';
import { useEffect, useState } from 'react';
import NoCertificatesWarning from './parts/warnings/NoCertificatesWarning';
import { GetCertificatesByDatasetResponse } from '@/models/certificates/GetCertificatesByDatasetResponse';
import { CertificateCard } from './parts/card/CertificateCard';
import { Certificate } from '@/models/certificates/items/certificate/Certificate';
import { downloadCertificate } from '@/services/certificates/certificateFile';
import CertificateModal from './parts/modal/CertificateModal';

interface ListCertificatesPageProps {
  data: GetCertificatesByDatasetResponse;
  handleOnClick: (certificateId: number) => Promise<Certificate>;
  anonymization_algorithms: AnonymizationAlgorithm[];
}

export default function ListCertificatesPage({
  data,
  handleOnClick,
  anonymization_algorithms,
}: ListCertificatesPageProps) {
  const { searchParams, setQueryParam, setQueryParams } = useQueryParams();
  const total_certificates = data.total;

  // certificate type query param
  const certificateType = searchParams?.get('certificate_type') ?? '';

  // search query param
  const [searchBarValue, setSearchBarValue] = useState<string>(
    searchParams?.get('dataset_name') ?? '',
  );
  const debouncedSearch = useDebounce(searchBarValue, 500);

  useEffect(() => {
    setQueryParams({
      dataset_name: debouncedSearch,
      offset: '0',
    });
  }, [debouncedSearch]);

  function handleSearchBarChange(value: string) {
    setSearchBarValue(value);
  }

  // dropdown menus
  const sortBy = searchParams?.get('sort_by') ?? '';
  const algorithm = searchParams?.get('algorithm') ?? '';

  const anonymizationMethods = [
    { label: 'All', value: '' },
    ...anonymization_algorithms.map((algorithm) => ({
      label: algorithm.display_name,
      value: algorithm.name,
    })),
  ];

  // pagination
  const limit: number = Number(searchParams.get('limit') ?? 6);
  const offset: number = Number(searchParams.get('offset') ?? 0);
  const currentPage: number = offset / limit + 1;

  const totalPages: number = Math.max(1, Math.ceil(total_certificates / limit));

  // modal control
  const [activeCertificate, setActiveCertificate] =
    useState<Certificate | null>(null);

  // card listing
  const safeGrid = `grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-8`;

  // strings
  const pageTitle = 'Certificates';
  const pageSubtitle =
    'View and download certificates for the anonymization and deletion of your datasets';
  return (
    <PageContainer>
      <PageHeader title={pageTitle} subtitle={pageSubtitle} />

      {total_certificates > 0 ? (
        <>
          <div className="flex gap-5">
            <SliderToggle
              options={[
                {
                  label: 'All',
                  value: '',
                },
                {
                  label: 'Anonymization',
                  value: 'ANONYMIZATION',
                },
                {
                  label: 'Deletion',
                  value: 'DELETION',
                },
              ]}
              active={certificateType}
              onChange={(value) => {
                setQueryParams({
                  certificate_type: value,
                  offset: '0',
                });
              }}
            />
            <DataTableSearchBar
              value={searchBarValue}
              onChange={handleSearchBarChange}
              placeholder="Search certificate by dataset title..."
            />
          </div>

          <div className="flex gap-5">
            <FormSelect
              name="sort_by"
              label="Sort by:"
              options={[
                { label: 'Newest', value: 'desc' },
                { label: 'Oldest', value: 'asc' },
              ]}
              value={sortBy}
              onValueChange={(value) => {
                setQueryParams({
                  sort_by: value,
                  offset: '0',
                });
              }}
              placeholder="Newest"
              orientation="horizontal"
            />

            <FormSelect
              name="algorithm"
              label="Algorithm:"
              options={anonymizationMethods}
              value={algorithm}
              onValueChange={(value) => {
                setQueryParams({
                  algorithm: value,
                  offset: '0',
                });
              }}
              placeholder="All"
              orientation="horizontal"
            />
          </div>

          <div className={safeGrid}>
            {data.items.map((item) => (
              <CertificateCard
                key={item.dataset_id}
                groupedCertificate={item}
                actions={[
                  {
                    label: 'Anonymization Certificate',
                    disabled: !item.anonymization_certificate,
                    onClick: () => {
                      if (item.anonymization_certificate) {
                        handleOnClick(item.anonymization_certificate.id).then(
                          (certificate) => {
                            setActiveCertificate(certificate);
                          },
                        );
                      }
                    },
                    onDownload: () => {
                      if (item.anonymization_certificate) {
                        downloadCertificate(item.anonymization_certificate.id);
                      }
                    },
                  },
                  {
                    label: 'Deletion Certificate',
                    disabled: !item.deletion_certificate,
                    onClick: () => {
                      if (item.deletion_certificate) {
                        handleOnClick(item.deletion_certificate.id).then(
                          (certificate) => {
                            setActiveCertificate(certificate);
                          },
                        );
                      }
                    },
                    onDownload: () => {
                      if (item.deletion_certificate) {
                        downloadCertificate(item.deletion_certificate.id);
                      }
                    },
                  },
                ]}
              />
            ))}
          </div>

          <DataTablePagination
            page={currentPage}
            onPageChange={(page) => {
              setQueryParam('offset', String((page - 1) * limit));
            }}
            perPage={limit}
            perPageOptions={[6, 12, 18, 24, 30]}
            onPerPageChange={(newLimit) => {
              setQueryParams({
                limit: String(newLimit),
                offset: '0',
              });
            }}
            total={total_certificates}
            onPrevPage={() => {
              const newPage = Math.max(1, currentPage - 1);
              setQueryParam('offset', String((newPage - 1) * limit));
            }}
            onNextPage={() => {
              const newPage = Math.min(totalPages, currentPage + 1);
              setQueryParam('offset', String((newPage - 1) * limit));
            }}
          />

          <CertificateModal
            certificate={activeCertificate}
            isOpen={!!activeCertificate}
            onClose={() => setActiveCertificate(null)}
            primaryAction={() => {
              if (activeCertificate) {
                downloadCertificate(activeCertificate.id);
              }
            }}
          />
        </>
      ) : (
        <NoCertificatesWarning />
      )}
    </PageContainer>
  );
}
