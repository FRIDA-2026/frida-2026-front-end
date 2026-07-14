'use client';

import { type TaskData } from '@/models/task/TaskData';
import { getTaskStatus } from '@/services/task/getTaskStatusService';
import { useEffect, useRef, useState } from 'react';

export function useTaskPolling(taskId: string, onComplete?: () => void) {
  const [data, setData] = useState<TaskData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    const poll = async () => {
      try {
        const json = await getTaskStatus(taskId);
        setData(json);

        if (json.status === 'SUCCESS' || json.status === 'FAILURE') {
          if (intervalRef.current) clearInterval(intervalRef.current);
          if (json.status === 'SUCCESS') onComplete?.();
        }
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Error');
        if (intervalRef.current) clearInterval(intervalRef.current);
      }
    };

    poll();
    intervalRef.current = setInterval(poll, 2000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [taskId, onComplete]);

  return { data, error };
}
