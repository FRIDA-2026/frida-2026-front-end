'use client';

import { useToast } from '@/components/ui/alerts/toastNotification/Toast';
import { useEffect, useRef, useState } from 'react';

type TaskData = {
  task_id: string;
  task_type: string;
  status: string;
  meta_data?: {
    progress?: number;
    stage?: string;
    dataset_id?: number;
    file_size_mb?: number;
  };
  error_message?: string | null;
};

const STAGE_LABELS: Record<string, string> = {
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
  const [data, setData] = useState<TaskData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  const toast = useToast();
  const errorShownRef = useRef(false);

  useEffect(() => {
    const poll = async () => {
      try {
        const res = await fetch(`/api/tasks/${taskId}`);
        if (!res.ok) throw new Error('Failed to fetch status');
        const json = await res.json();
        setData(json);

        // Stop polling when done
        if (json.status === 'SUCCESS' || json.status === 'FAILURE') {
          if (intervalRef.current) clearInterval(intervalRef.current);
          if (json.status === 'SUCCESS') onCompleteRef.current?.();
        }
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Error');
        if (intervalRef.current) clearInterval(intervalRef.current);
      }
    };

    poll(); // immediate first poll
    intervalRef.current = setInterval(poll, 2000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [taskId]);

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
  const stageLabel = STAGE_LABELS[stage] || 'Processing...';
  const isDone = data?.status === 'SUCCESS';
  const isFailed = data?.status === 'FAILURE';
  // ponytail: never show 0 bar width — looks stuck even when queued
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
