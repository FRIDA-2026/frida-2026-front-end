'use client';

import { ErrorPage } from '@/components/ui/pages/ErrorPage';
import { PageContainer } from '@/components/ui/layout/PageContainer';

export default function ErrorExamplePage() {
  return (
    <PageContainer>
      <div className="space-y-12">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight mb-1">
            Generic Error
          </h2>
          <p className="text-muted-foreground text-sm mb-6">
            Default error state with retry and back navigation.
          </p>
          <div className="rounded-lg border">
            <ErrorPage backHref="/examples" onRetry={() => {}} />
          </div>
        </div>

        <div>
          <h2 className="text-2xl font-semibold tracking-tight mb-1">
            Not Found Error
          </h2>
          <p className="text-muted-foreground text-sm mb-6">
            Custom error for missing resources.
          </p>
          <div className="rounded-lg border">
            <ErrorPage
              title="Dataset not found"
              message="The dataset you are looking for does not exist or may have been removed."
              backHref="/examples"
              backLabel="Back to datasets"
            />
          </div>
        </div>

        <div>
          <h2 className="text-2xl font-semibold tracking-tight mb-1">
            Access Denied
          </h2>
          <p className="text-muted-foreground text-sm mb-6">
            Custom error for unauthorized access.
          </p>
          <div className="rounded-lg border">
            <ErrorPage
              title="Access denied"
              message="You do not have permission to access this resource. Contact your administrator if you believe this is a mistake."
              backHref="/examples"
              backLabel="Go back"
            />
          </div>
        </div>
      </div>
    </PageContainer>
  );
}
