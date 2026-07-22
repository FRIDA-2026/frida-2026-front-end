'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { asNumber, asString } from '@/services/data-table/params';

export function useListPageParams(defaultPerPage = 10) {
  const router = useRouter();
  const sp = useSearchParams();

  const page = asNumber(sp?.get('page') ?? undefined, 1);
  const perPage = asNumber(sp?.get('per_page') ?? undefined, defaultPerPage);
  const search = asString(sp?.get('search') ?? undefined);
  const sortRaw = asString(sp?.get('sort') ?? undefined);
  const sort = sortRaw === 'asc' || sortRaw === 'desc' ? sortRaw : '';
  const sortBy = asString(sp?.get('sort_by') ?? undefined);

  const [searchDraft, setSearchDraft] = useState(search);

  useEffect(() => {
    setSearchDraft(search);
  }, [search]);

  const pushParams = useCallback(
    (patch: Record<string, string>) => {
      const params = new URLSearchParams(sp?.toString() ?? '');
      for (const [key, value] of Object.entries(patch)) {
        if (!value || (key === 'page' && value === '1')) params.delete(key);
        else params.set(key, value);
      }
      const qs = params.toString();
      router.replace(
        qs ? `${window.location.pathname}?${qs}` : window.location.pathname,
        { scroll: false },
      );
    },
    [router, sp],
  );

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      if (searchDraft !== search)
        pushParams({ page: '1', search: searchDraft });
    }, 300);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchDraft]);

  const onToggleSort = useCallback(
    (columnId: string) => {
      if (sortBy === columnId) {
        if (sort === '')
          pushParams({ sort: 'asc', sort_by: columnId, page: '1' });
        else if (sort === 'asc')
          pushParams({ sort: 'desc', sort_by: columnId, page: '1' });
        else pushParams({ sort: '', sort_by: '' });
      } else {
        pushParams({ sort: 'asc', sort_by: columnId, page: '1' });
      }
    },
    [pushParams, sortBy, sort],
  );

  const onPageChange = useCallback(
    (nextPage: number) => pushParams({ page: String(nextPage) }),
    [pushParams],
  );
  const onPerPageChange = useCallback(
    (value: number) => pushParams({ page: '1', per_page: String(value) }),
    [pushParams],
  );

  return {
    page,
    perPage,
    search: searchDraft,
    sort,
    sortBy,
    onSearchChange: setSearchDraft,
    onPageChange,
    onPerPageChange,
    onToggleSort,
  };
}
