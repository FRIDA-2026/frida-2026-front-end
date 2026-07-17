'use client';

import { ArrowRight } from 'lucide-react';
import Link from 'next/link';

import { PageContainer } from '@/components/ui/layout/PageContainer';
import { PageHeader } from '@/components/ui/layout/PageHeader';

const examples = [
  {
    href: '/examples/form',
    title: 'Form',
    description:
      'Form components with Server Actions, Zod validation, accessibility and responsiveness.',
  },
  {
    href: '/examples/table',
    title: 'Table List',
    description:
      'Paginated table with TanStack Table, search, column sorting, filters and pagination.',
  },
  {
    href: '/examples/cards',
    title: 'Card List',
    description:
      'Paginated card grid with search, view toggle and responsive pagination.',
  },
  {
    href: '/examples/certificates',
    title: 'Certificates',
    description:
      'Certificate cards and modal preview using the same card layout pattern.',
  },
  {
    href: '/examples/detail',
    title: 'Detail Page',
    description:
      'Detail view with labeled sections, field grid, actions and back navigation.',
  },
  {
    href: '/examples/error',
    title: 'Error Page',
    description:
      'Error states with custom messages, retry action and back navigation.',
  },
];

export default function ExamplesPage() {
  return (
    <PageContainer>
      <PageHeader
        title="Examples"
        subtitle="Component library usage demonstrations."
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {examples.map((example) => (
          <Link
            key={example.href}
            href={example.href}
            className="group rounded-lg border bg-card text-card-foreground shadow-sm p-6 hover:shadow-md transition-shadow"
          >
            <h3 className="font-semibold text-lg group-hover:text-brand transition-colors">
              {example.title}
            </h3>
            <p className="text-sm text-muted-foreground mt-2">
              {example.description}
            </p>
            <div className="flex items-center gap-1 text-sm text-brand mt-4">
              View example <ArrowRight className="h-3.5 w-3.5" />
            </div>
          </Link>
        ))}
      </div>
    </PageContainer>
  );
}
