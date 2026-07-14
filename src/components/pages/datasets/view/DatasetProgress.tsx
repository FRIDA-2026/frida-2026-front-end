'use client';

import { useRouter } from 'next/navigation';
import TaskProgress from '@/components/ui/TaskProgress';
import { useActiveTask } from '@/hooks/useActiveTask';

export default function DatasetProgress({ datasetId }: { datasetId: number }) {
  const { taskId, loading } = useActiveTask(datasetId);
  const router = useRouter();

  if (loading) {
    return (
      <div className="rounded-xl border border-border bg-card p-6 space-y-4 animate-pulse">
        <div className="h-4 w-32 bg-muted rounded" />
        <div className="h-2 bg-muted rounded-full" />
      </div>
    );
  }

  if (!taskId) {
    return (
      <div className="rounded-xl border border-border bg-card p-4 text-sm text-muted-foreground">
        No active processing task found. The anonymization may have completed or
        failed. Try refreshing the page.
      </div>
    );
  }

  return <TaskProgress taskId={taskId} onComplete={() => router.refresh()} />;
}
