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
import { useToast } from '@/components/ui/alerts/toastNotification/Toast';
import CertificateModal from './parts/modal/CertificateModal';

const safeGrid = 'grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-8';
const pageTitle = 'Certificates';
const pageSubtitle =
  'View and download certificates for the anonymization and deletion of your datasets';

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
  const toast = useToast();
  const total_certificates = data.total;

  // certificate type query param
  const certificateType = searchParams?.get('certificate_type') ?? '';

  // search query param
  const [isDirty, setIsDirty] = useState(false);
  const [searchBarValue, setSearchBarValue] = useState<string>(
    searchParams?.get('dataset_name') ?? '',
  );
  const debouncedSearch = useDebounce(searchBarValue, 500);

  useEffect(() => {
    if (isDirty) {
      setQueryParams({
        dataset_name: debouncedSearch,
        page: '',
      });
    }
  }, [debouncedSearch, isDirty, setQueryParams]);

  function handleSearchBarChange(value: string) {
    setIsDirty(true);
    setSearchBarValue(value);
  }

  // dropdown menus
  const order = searchParams?.get('order') ?? '';
  const algorithm = searchParams?.get('algorithm') ?? '';

  const anonymizationMethods = [
    { label: 'All', value: '' },
    ...anonymization_algorithms.map((algorithm) => ({
      label: algorithm.display_name,
      value: algorithm.name,
    })),
  ];

  // pagination (URL params: page/per_page per project standard)
  const perPage: number = data.limit;
  const currentPage: number = Number(searchParams?.get('page') ?? '1');
  const totalPages: number = Math.max(
    1,
    Math.ceil(total_certificates / perPage),
  );

  // modal control
  const [activeCertificate, setActiveCertificate] =
    useState<Certificate | null>(null);

  return (
    <PageContainer>
      <PageHeader title={pageTitle} subtitle={pageSubtitle} />

      <div className="flex md:flex-row sm:flex-col gap-5">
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
              page: '',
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
          name="order"
          label="Order by:"
          options={[
            { label: 'Newest', value: 'desc' },
            { label: 'Oldest', value: 'asc' },
          ]}
          value={order}
          onValueChange={(value) => {
            setQueryParams({
              order: value,
              page: '',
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
              page: '',
            });
          }}
          placeholder="All"
          orientation="horizontal"
        />
      </div>
      <div className={safeGrid}>
        {total_certificates > 0 ? (
          <>
            {data.items.map((item, key) => (
              <CertificateCard
                key={key}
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
                    onDownload: async () => {
                      if (item.anonymization_certificate) {
                        try {
                          await downloadCertificate(
                            item.anonymization_certificate.id,
                          );
                          toast.success('Certificate downloaded successfully.');
                        } catch {
                          toast.error('Failed to download certificate.');
                        }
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
                    onDownload: async () => {
                      if (item.deletion_certificate) {
                        try {
                          await downloadCertificate(
                            item.deletion_certificate.id,
                          );
                          toast.success('Certificate downloaded successfully.');
                        } catch {
                          toast.error('Failed to download certificate.');
                        }
                      }
                    },
                  },
                ]}
              />
            ))}
          </>
        ) : (
          <div className="col-span-3">
            <NoCertificatesWarning />
          </div>
        )}
      </div>

      <DataTablePagination
        page={currentPage}
        onPageChange={(page) => {
          setQueryParam('page', page === 1 ? '' : String(page));
        }}
        perPage={perPage}
        perPageOptions={[6, 12, 18, 24, 30]}
        onPerPageChange={(newPerPage) => {
          setQueryParams({
            per_page: newPerPage === 6 ? '' : String(newPerPage),
            page: '',
          });
        }}
        total={total_certificates}
        onPrevPage={() => {
          const newPage = Math.max(1, currentPage - 1);
          setQueryParam('page', newPage === 1 ? '' : String(newPage));
        }}
        onNextPage={() => {
          const newPage = Math.min(totalPages, currentPage + 1);
          setQueryParam('page', String(newPage));
        }}
      />

      <CertificateModal
        certificate={activeCertificate}
        isOpen={!!activeCertificate}
        onClose={() => setActiveCertificate(null)}
        primaryAction={async () => {
          if (activeCertificate) {
            try {
              await downloadCertificate(activeCertificate.id);
              toast.success('Certificate downloaded successfully.');
            } catch {
              toast.error('Failed to download certificate.');
            }
          }
        }}
      />
    </PageContainer>
  );
}
