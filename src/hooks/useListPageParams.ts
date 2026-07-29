'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

function buildSortPatch(
  columnId: string,
  sortBy: string,
  sort: string,
): Record<string, string> {
  if (sortBy === columnId) {
    if (sort === '') return { sort: 'asc', sort_by: columnId, page: '1' };
    if (sort === 'asc') return { sort: 'desc', sort_by: columnId, page: '1' };
    return { sort: '', sort_by: '' };
  }
  return { sort: 'asc', sort_by: columnId, page: '1' };
}

function readSort(raw: string): string {
  return raw === 'asc' || raw === 'desc' ? raw : '';
}

function getString(sp: URLSearchParams, key: string): string {
  return sp.get(key) ?? '';
}

function getPositiveNumber(
  sp: URLSearchParams,
  key: string,
  fallback: number,
): number {
  const raw = Number(sp.get(key));
  return Number.isFinite(raw) && raw > 0 ? raw : fallback;
}

function applyPatchToParams(
  params: URLSearchParams,
  patch: Record<string, string>,
): URLSearchParams {
  for (const [key, value] of Object.entries(patch)) {
    if (!value || (key === 'page' && value === '1')) params.delete(key);
    else params.set(key, value);
  }
  return params;
}

function buildListUrl(params: URLSearchParams): string {
  const qs = params.toString();
  return qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
}

function usePushParams() {
  const router = useRouter();
  const sp = useSearchParams();
  return useCallback(
    (patch: Record<string, string>) => {
      const params = applyPatchToParams(
        new URLSearchParams(sp?.toString() ?? ''),
        patch,
      );
      router.replace(buildListUrl(params), { scroll: false });
    },
    [router, sp],
  );
}

function useDebouncedSearch(
  searchDraft: string,
  search: string,
  pushParams: (patch: Record<string, string>) => void,
) {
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
}

function usePageActions(pushParams: (patch: Record<string, string>) => void) {
  const onPageChange = useCallback(
    (nextPage: number) => pushParams({ page: String(nextPage) }),
    [pushParams],
  );

  const onPerPageChange = useCallback(
    (value: number) => pushParams({ page: '1', per_page: String(value) }),
    [pushParams],
  );

  return useMemo(
    () => ({ onPageChange, onPerPageChange }),
    [onPageChange, onPerPageChange],
  );
}

function useSortAction(
  sortBy: string,
  sort: string,
  pushParams: (patch: Record<string, string>) => void,
) {
  return useCallback(
    (columnId: string) => {
      pushParams(buildSortPatch(columnId, sortBy, sort));
    },
    [pushParams, sortBy, sort],
  );
}

function readListParams(sp: URLSearchParams, defaultPerPage: number) {
  return {
    page: getPositiveNumber(sp, 'page', 1),
    perPage: getPositiveNumber(sp, 'per_page', defaultPerPage),
    search: getString(sp, 'search'),
    sort: readSort(getString(sp, 'sort')),
    sortBy: getString(sp, 'sort_by'),
  };
}

export function useListPageParams(defaultPerPage = 10) {
  const sp = useSearchParams() ?? new URLSearchParams();
  const { page, perPage, search, sort, sortBy } = readListParams(
    sp,
    defaultPerPage,
  );

  const [searchDraft, setSearchDraft] = useState(search);

  useEffect(() => {
    setSearchDraft(search);
  }, [search]);

  const pushParams = usePushParams();
  useDebouncedSearch(searchDraft, search, pushParams);

  const { onPageChange, onPerPageChange } = usePageActions(pushParams);
  const onToggleSort = useSortAction(sortBy, sort, pushParams);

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
