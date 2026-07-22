'use client';

import { useState } from 'react';

import { CertificateCard } from '@/components/pages/certificates';
import CertificateModal from '@/components/pages/certificates/parts/modal/CertificateModal';
import { Certificate } from '@/models/certificates/items/certificate/Certificate';
import { GetCertificatesByDatasetResponse } from '@/models/certificates/GetCertificatesByDatasetResponse';

const certificates: Certificate[] = [
  {
    id: 1,
    certificate_identifier: 'CERT-ANON-2026-0001',
    dataset_id: 101,
    dataset_name: 'Dataset da Silva',
    algorithm: 'k-anonymity',
    certificate_type: 'ANONYMIZATION',
    status: 'COMPLETED',
    hash_sha256:
      'a3f5c8e21d4b7690f2a1c6e8b7d3f9450a6c2e8d1b7f4a9c3e5d6b8a0f2c4e7d',
    execution_timestamp: '2026-07-22T16:40:11.905Z',
    created_at: '2026-07-22T16:42:03.120Z',
    updated_at: '2026-07-22T16:42:03.120Z',
  },
  {
    id: 2,
    certificate_identifier: 'CERT-DEL-2026-0002',
    dataset_id: 102,
    dataset_name: 'Clinical Research 2025',
    algorithm: 'secure-deletion',
    certificate_type: 'DELETION',
    status: 'COMPLETED',
    hash_sha256:
      'b9e2d4a6c8f01357e1b3d5a7c9f24680b2d4e6a8c0f13579b1d3e5a7c9f24680',
    execution_timestamp: '2026-07-20T14:15:00.000Z',
    created_at: '2026-07-20T14:16:24.000Z',
    updated_at: '2026-07-20T14:16:24.000Z',
  },
  {
    id: 3,
    certificate_identifier: 'CERT-ANON-2026-0003',
    dataset_id: 103,
    dataset_name: 'Public Health Survey',
    algorithm: 'differential-privacy',
    certificate_type: 'ANONYMIZATION',
    status: 'COMPLETED',
    hash_sha256:
      'c7a1e3d5b9f20468c2e4a6d8b0f35791c3e5a7d9b1f24680c2e4a6d8b0f35791',
    execution_timestamp: '2026-07-18T09:30:45.000Z',
    created_at: '2026-07-18T09:32:10.000Z',
    updated_at: '2026-07-18T09:32:10.000Z',
  },
  {
    id: 4,
    certificate_identifier: 'CERT-ANON-2026-0004',
    dataset_id: 104,
    dataset_name: 'Rural Care Records',
    algorithm: 'structure-aware',
    certificate_type: 'ANONYMIZATION',
    status: 'PENDING',
    hash_sha256:
      'd5b9f1a3e7c24680d2b4f6a8e0c35791d3b5f7a9e1c24680d2b4f6a8e0c35791',
    execution_timestamp: '2026-07-16T11:05:30.000Z',
    created_at: '2026-07-16T11:05:30.000Z',
    updated_at: '2026-07-16T11:05:30.000Z',
  },
  {
    id: 5,
    certificate_identifier: 'CERT-DEL-2026-0005',
    dataset_id: 105,
    dataset_name: 'Legacy Patient Records',
    algorithm: 'secure-deletion',
    certificate_type: 'DELETION',
    status: 'COMPLETED',
    hash_sha256:
      'e3c7a1d5f9b20468e2c4a6d8f0b35791e3c5a7d9f1b24680e2c4a6d8f0b35791',
    execution_timestamp: '2026-07-14T17:20:00.000Z',
    created_at: '2026-07-14T17:21:18.000Z',
    updated_at: '2026-07-14T17:21:18.000Z',
  },
  {
    id: 6,
    certificate_identifier: 'CERT-ANON-2026-0006',
    dataset_id: 106,
    dataset_name: 'Epidemiological Sample',
    algorithm: 'proportional',
    certificate_type: 'ANONYMIZATION',
    status: 'COMPLETED',
    hash_sha256:
      'f1d3b5a7e9c20468f2d4b6a8e0c35791f3d5b7a9e1c24680f2d4b6a8e0c35791',
    execution_timestamp: '2026-07-12T08:10:15.000Z',
    created_at: '2026-07-12T08:12:40.000Z',
    updated_at: '2026-07-12T08:12:40.000Z',
  },
];

const data: GetCertificatesByDatasetResponse = {
  total: 2,
  limit: 10,
  offset: 0,
  items: [
    {
      dataset_id: 42,
      dataset_name: 'Pesquisa IBGE 2026',
      dataset_keywords: ['censo', 'pesquisa'],
      dataset_algorithm: 'k-anonymity',
      anonymization_certificate: {
        id: 315,
        certificate_identifier: 'b2c3d4e5-...',
        certificate_type: 'ANONYMIZATION',
        status: 'COMPLETED',
        execution_timestamp: '2026-06-20T14:15:00Z',
        hash_sha256: 'a7ffc6f8bf1e...',
      },
      deletion_certificate: {
        id: 316,
        certificate_identifier: 'c3d4e5f6-...',
        certificate_type: 'DELETION',
        status: 'COMPLETED',
        execution_timestamp: '2026-07-18T09:00:00Z',
        hash_sha256: 'cdc76e5c9914...',
      },
    },
    {
      dataset_id: 10,
      dataset_name: 'Dataset Deletado (Órfão)',
      dataset_keywords: [],
      dataset_algorithm: 'differential-privacy',
      anonymization_certificate: {
        id: 88,
        certificate_identifier: 'd4e5f6a7-...',
        certificate_type: 'ANONYMIZATION',
        status: 'COMPLETED',
        execution_timestamp: '2026-03-10T11:45:00Z',
        hash_sha256: '3b5d5c371295...',
      },
      deletion_certificate: null,
    },
  ],
};

export default function CertificatesExamplePage() {
  console.log(certificates);
  const [activeCertificate, setActiveCertificate] =
    useState<Certificate | null>(null);

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Certificates</h1>
        <p className="text-muted-foreground">
          Preview of the certificate card and modal components with mock data.
        </p>
      </div>

      {data.items.map((item) => (
        <CertificateCard
          key={item.dataset_id}
          groupedCertificate={item}
          actions={[
            {
              label: 'Anonymization Certificate',
              disabled: !item.anonymization_certificate,
              onClick: () => console.log('Modal'),
              onDownload: () => console.log('Download'),
            },
            {
              label: 'Deletion Certificate',
              disabled: !item.deletion_certificate,
              onClick: () => console.log('Modal'),
              onDownload: () => console.log('Download'),
            },
          ]}
        />
      ))}

      {activeCertificate ? (
        <CertificateModal
          certificate={activeCertificate}
          isOpen
          onClose={() => setActiveCertificate(null)}
          primaryAction={() =>
            console.log(`Download ${activeCertificate.certificate_identifier}`)
          }
        />
      ) : null}
    </div>
  );
}
