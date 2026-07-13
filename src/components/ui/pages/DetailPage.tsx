import * as React from 'react';
import { PageHeader } from '@/components/ui/layout/PageHeader';
import { cn } from '@/lib/utils';

interface DetailField {
  label: string;
  value: React.ReactNode;
  span?: 'full' | 'half';
}

interface DetailSection {
  label?: string;
  fields: DetailField[];
}

interface DetailPageProps {
  title: string;
  subtitle?: string;
  backHref?: string;
  actions?: React.ReactNode;
  sections: DetailSection[];
  children?: React.ReactNode;
  className?: string;
}

export function DetailPage({
  title,
  subtitle,
  backHref,
  actions,
  sections,
  children,
  className,
}: DetailPageProps) {
  return (
    <div className={cn('space-y-6', className)}>
      <PageHeader
        title={title}
        subtitle={subtitle}
        backHref={backHref}
        actions={actions}
      />

      {sections.map((section, si) => (
        <section
          key={si}
          aria-label={section.label ?? `Section ${si + 1}`}
          className="rounded-lg border bg-card text-card-foreground shadow-sm"
        >
          {section.label && (
            <div className="border-b px-6 py-4">
              <h2 className="text-lg font-semibold">{section.label}</h2>
            </div>
          )}

          <dl className="divide-y">
            {section.fields.map((field, fi) => (
              <div
                key={fi}
                className={cn(
                  'px-6 py-4 grid grid-cols-1 sm:grid-cols-3 gap-2',
                  field.span === 'full' ? 'sm:grid-cols-1' : 'sm:grid-cols-3',
                )}
              >
                <dt className="text-sm font-medium text-muted-foreground">
                  {field.label}
                </dt>
                <dd
                  className={cn(
                    'text-sm sm:col-span-2',
                    field.span === 'full' && 'sm:col-span-1',
                  )}
                >
                  {field.value ?? (
                    <span className="text-muted-foreground italic">
                      Not provided
                    </span>
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      ))}

      {children}
    </div>
  );
}
