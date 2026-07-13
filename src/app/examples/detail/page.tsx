'use client';

import { Pencil } from 'lucide-react';
import Link from 'next/link';

import { DetailPage } from '@/components/ui/pages/DetailPage';
import { Button } from '@/components/ui/shadcn/button';
import { PageContainer } from '@/components/ui/layout/PageContainer';

const mockUser = {
  name: 'Jane Smith',
  email: 'jane.smith@example.com',
  role: 'Administrator',
  bio: 'Lead researcher in medical imaging with 10+ years of experience in data anonymization and pipeline automation.',
  memberSince: 'March 2024',
  status: 'Active',
  lastLogin: '2026-07-11 14:32',
  datasetsCount: 24,
};

export default function DetailExamplePage() {
  return (
    <PageContainer>
      <DetailPage
        title={mockUser.name}
        subtitle="User profile with detailed information"
        backHref="/examples"
        actions={
          <Button variant="outline" size="sm" asChild>
            <Link href="#">
              <Pencil className="h-4 w-4 mr-2" />
              Edit
            </Link>
          </Button>
        }
        sections={[
          {
            label: 'Profile Information',
            fields: [
              {
                label: 'Full name',
                value: mockUser.name,
                span: 'half',
              },
              {
                label: 'Email',
                value: mockUser.email,
                span: 'half',
              },
              {
                label: 'Role',
                value: mockUser.role,
                span: 'half',
              },
              {
                label: 'Datasets',
                value: mockUser.datasetsCount,
                span: 'half',
              },
              {
                label: 'Biography',
                value: mockUser.bio,
                span: 'full',
              },
            ],
          },
          {
            label: 'Account Details',
            fields: [
              {
                label: 'Status',
                value: (
                  <span className="text-success-text font-medium">
                    {mockUser.status}
                  </span>
                ),
              },
              {
                label: 'Member since',
                value: mockUser.memberSince,
              },
              {
                label: 'Last login',
                value: mockUser.lastLogin,
              },
            ],
          },
        ]}
      />
    </PageContainer>
  );
}
