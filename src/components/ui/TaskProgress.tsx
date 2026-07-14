'use client';

import { useToast } from '@/components/ui/alerts/toastNotification/Toast';
import { useEffect, useRef } from 'react';
import { useTaskPolling } from '@/hooks/useTaskPolling';
import type { TaskStage } from '@/models/task/TaskData';

const STAGE_LABELS: Record<TaskStage, string> = {
  queued: 'Queued for processing...',
  validating: 'Validating file...',
  processing: 'Processing dataset...',
  anonymizing: 'Anonymizing data...',
  saving: 'Saving results...',
  complete: 'Complete!',
};

export default function TaskProgress({
  taskId,
  onComplete,
}: {
  taskId: string;
  onComplete?: () => void;
}) {
  const { data, error } = useTaskPolling(taskId, onComplete);

  const toast = useToast();
  const errorShownRef = useRef(false);

  useEffect(() => {
    if (error && !errorShownRef.current) {
      toast.error(`Failed to load task status: ${error}`);
      errorShownRef.current = true;
    }
  }, [error, toast]);

  if (error) {
    return null;
  }

  const progress = data?.meta_data?.progress ?? 0;
  const stage = data?.meta_data?.stage ?? '';
  const stageLabel = STAGE_LABELS[stage as TaskStage] || 'Processing...';
  const isDone = data?.status === 'SUCCESS';
  const isFailed = data?.status === 'FAILURE';
  const barWidth = Math.max(
    progress || (data?.status === 'PENDING' ? 2 : 0),
    2,
  );

  return (
    <div className="rounded-xl border border-border bg-card p-6 space-y-4">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium">
          {isDone
            ? '✅ Processing complete'
            : isFailed
              ? '❌ Processing failed'
              : stageLabel}
        </span>
        <span className="text-sm text-muted-foreground font-mono">
          {progress}%
        </span>
      </div>

      <div className="w-full bg-muted rounded-full h-2.5 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${
            isFailed ? 'bg-destructive' : 'bg-[#005FC9]'
          }`}
          style={{ width: `${barWidth}%` }}
        />
      </div>

      {isFailed && data?.error_message && (
        <p className="text-sm text-destructive">{data.error_message}</p>
      )}
    </div>
  );
}
