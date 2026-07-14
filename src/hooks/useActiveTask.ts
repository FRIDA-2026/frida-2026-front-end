'use client';

import { getActiveTask } from '@/services/dataset/getActiveTaskClientService';
import { useEffect, useState } from 'react';

export function useActiveTask(datasetId: number) {
  const [taskId, setTaskId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    getActiveTask(datasetId)
      .then((data) => {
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

  return { taskId, loading };
}
