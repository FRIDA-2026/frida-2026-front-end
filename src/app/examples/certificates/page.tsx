'use client';

import { useState } from 'react';
import { FileCheck2 } from 'lucide-react';

import { CertificateCard } from '@/components/pages/certificates';
import CertificateModal from '@/components/ui/modals/CertificateModal';
import { CardListPage } from '@/components/ui/pages/CardListPage';

interface ExampleCertificate {
  id: number;
  certificateTitle: string;
  datasetTitle: string;
  createdAt: string;
  method: string;
  requester: string;
  description: string;
  keywords: string[];
}

const certificates: ExampleCertificate[] = [
  {
    id: 1,
    certificateTitle: 'Anonymization Certificate',
    datasetTitle: 'Dataset da Silva',
    createdAt: '2026-07-12',
    method: 'k-anonymity',
    requester: 'Admin',
    description:
      'Certificate generated after the dataset completed the anonymization flow.',
    keywords: ['k-anonymity', 'privacy', 'audit'],
  },
  {
    id: 2,
    certificateTitle: 'Deletion Certificate',
    datasetTitle: 'Dataset Clinical 18',
    createdAt: '2026-07-10',
    method: 'physical deletion',
    requester: 'Research Team',
    description:
      'Proof of deletion with metadata and audit trail details for compliance.',
    keywords: ['deletion', 'compliance', 'audit'],
  },
  {
    id: 3,
    certificateTitle: 'Anonymization Certificate',
    datasetTitle: 'Health Sample 2026',
    createdAt: '2026-07-08',
    method: 'differential privacy',
    requester: 'Supervisor',
    description:
      'Example document showing the certificate card actions and modal summary.',
    keywords: ['differential privacy', 'noise', 'report'],
  },
  {
    id: 4,
    certificateTitle: 'Deletion Certificate',
    datasetTitle: 'Dataset Rural Care',
    createdAt: '2026-07-05',
    method: 'secure wipe',
    requester: 'Admin',
    description:
      'A second certificate flavor to verify the layout and modal variants.',
    keywords: ['secure wipe', 'retention', 'verified'],
  },
   {
    id: 5,
    certificateTitle: 'Deletion Certificate',
    datasetTitle: 'Dataset Rural Care',
    createdAt: '2026-07-05',
    method: 'secure wipe',
    requester: 'Admin',
    description:
      'A second certificate flavor to verify the layout and modal variants.',
    keywords: ['secure wipe', 'retention', 'verified'],
  },
   {
    id: 6,
    certificateTitle: 'Deletion Certificate',
    datasetTitle: 'Dataset Rural Care',
    createdAt: '2026-07-05',
    method: 'secure wipe',
    requester: 'Admin',
    description:
      'A second certificate flavor to verify the layout and modal variants.',
    keywords: ['secure wipe', 'retention', 'verified'],
  },
   {
    id: 7,
    certificateTitle: 'Deletion Certificate',
    datasetTitle: 'Dataset Rural Care',
    createdAt: '2026-07-05',
    method: 'secure wipe',
    requester: 'Admin',
    description:
      'A second certificate flavor to verify the layout and modal variants.',
    keywords: ['secure wipe', 'retention', 'verified'],
  },
   {
    id: 8,
    certificateTitle: 'Deletion Certificate',
    datasetTitle: 'Dataset Rural Care',
    createdAt: '2026-07-05',
    method: 'secure wipe',
    requester: 'Admin',
    description:
      'A second certificate flavor to verify the layout and modal variants.',
    keywords: ['secure wipe', 'retention', 'verified'],
  },
   {
    id: 9,
    certificateTitle: 'Deletion Certificate',
    datasetTitle: 'Dataset Rural Care',
    createdAt: '2026-07-05',
    method: 'secure wipe',
    requester: 'Admin',
    description:
      'A second certificate flavor to verify the layout and modal variants.',
    keywords: ['secure wipe', 'retention', 'verified'],
  },
];

export default function CertificatesExamplePage() {
  const [activeCertificate, setActiveCertificate] = useState<
    ExampleCertificate | null
  >(null);

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Certificates</h1>
        <p className="text-muted-foreground">
          Preview of the certificate card and modal components with mock data.
        </p>
      </div>

      <CardListPage
        title="Certificate cards"
        subtitle="Interactive preview of the reusable card shell used by the certificates page."
        backHref="/examples"
        items={certificates}
        total={certificates.length}
        searchable={false}
        columns={{ mobile: 1, lg: 2, xl: 2 }}
        emptyState={{
          icon: FileCheck2,
          title: 'No certificates found',
          description: 'This should never happen in the example preview.',
        }}
        renderCard={(certificate) => (
          <CertificateCard
            title={certificate.certificateTitle}
            subtitle={certificate.datasetTitle}
            description={certificate.description}
            keywords={certificate.keywords}
            actions={[
                {
                    label: 'Anonymization Certificate',
                    onClick: () => setActiveCertificate(certificate),
                    onDownload: () => console.log('Download Anonymization')
                },
                {
                    label: 'Deletion Certificate',
                    onClick: () => setActiveCertificate(certificate),
                    onDownload: () => console.log('Download Deletion'),
                },
            ]}
            footerLabel={`${certificate.createdAt} • ${certificate.requester} • ${certificate.method}`}
          />
        )}
      />

      <CertificateModal
        isOpen={!!activeCertificate}
        title={activeCertificate?.certificateTitle}
        subtitle={`Certificate for ${activeCertificate?.datasetTitle}`}
        onClose={() => setActiveCertificate(null)}
        primaryAction={{
        label: 'Download certificate',
        onClick: () => setActiveCertificate(null),
      }}
    />
    </div>
  );
}
