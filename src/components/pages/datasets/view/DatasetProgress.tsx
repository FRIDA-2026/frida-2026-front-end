'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import TaskProgress from '@/components/ui/progress-bars/TaskProgress';

export default function DatasetProgress({ datasetId }: { datasetId: number }) {
  const [taskId, setTaskId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    let cancelled = false;

    fetch(`/api/datasets/${datasetId}/active-task`)
      .then(async (res) => {
        if (!res.ok) return;
        const data = await res.json();
        if (!cancelled && data.task_id) {
          setTaskId(data.task_id);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [datasetId]);

  if (loading) {
    return (
      <div className="rounded-xl border border-border bg-card p-6 space-y-4 animate-pulse">
        <div className="h-4 w-32 bg-muted rounded" />
        <div className="h-2 bg-muted rounded-full" />
      </div>
    );
  }

  if (!taskId) {
    // Dataset is PROCESSING but no active Celery task — likely stale.
    return (
      <div className="rounded-xl border border-border bg-card p-4 text-sm text-muted-foreground">
        No active processing task found. The anonymization may have completed or
        failed. Try refreshing the page.
      </div>
    );
  }

  return <TaskProgress taskId={taskId} onComplete={() => router.refresh()} />;
}
