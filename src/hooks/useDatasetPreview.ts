'use client';

import { getPreview } from '@/services/dataset/getPreviewClientService';
import { type PreviewData } from '@/models/dataset/PreviewData';
import { useEffect, useState } from 'react';

export function useDatasetPreview(datasetId: number) {
  const [data, setData] = useState<PreviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const fetchPreview = async () => {
      setLoading(true);
      try {
        const d = await getPreview(datasetId);
        if (!cancelled) setData(d);
      } catch (e: unknown) {
        if (!cancelled)
          setError(e instanceof Error ? e.message : 'Unknown error');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchPreview();

    return () => {
      cancelled = true;
    };
  }, [datasetId]);

  return { data, loading, error };
}
