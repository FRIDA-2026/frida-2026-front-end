'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useRef, useState, useTransition } from 'react';

interface UsePaginatedStateOptions {
  defaultPage?: number;
  defaultPerPage?: number;
  defaultSort?: 'asc' | 'desc' | '';
  defaultSortBy?: string;
  debounceMs?: number;
}

interface PaginatedState {
  page: number;
  perPage: number;
  search: string;
  sort: 'asc' | 'desc' | '';
  sortBy: string;
  filters: Record<string, string | string[]>;
  isPending: boolean;

  setPage: (page: number) => void;
  setPerPage: (perPage: number) => void;
  setSearch: (search: string) => void;
  setSort: (columnId: string) => void;
  setFilter: (id: string, value: string | string[]) => void;
  clearFilters: () => void;
}

export function usePaginatedState(
  options: UsePaginatedStateOptions = {},
): PaginatedState {
  const {
    defaultPage = 1,
    defaultPerPage = 10,
    defaultSort = '',
    defaultSortBy = '',
    debounceMs = 300,
  } = options;

  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const rawPage = Number(searchParams?.get('page'));
  const page = rawPage > 0 ? rawPage : defaultPage;

  const rawPerPage = Number(searchParams?.get('per_page'));
  const perPage = rawPerPage > 0 ? rawPerPage : defaultPerPage;

  const search = searchParams?.get('search') ?? '';
  const sort = (searchParams?.get('sort') ?? defaultSort) as
    | 'asc'
    | 'desc'
    | '';
  const sortBy = searchParams?.get('sort_by') ?? defaultSortBy;

  const [searchDraft, setSearchDraft] = useState(search);
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);

  const pushParams = useCallback(
    (patch: Record<string, string | undefined>) => {
      const params = new URLSearchParams(searchParams?.toString() || '');

      for (const [k, v] of Object.entries(patch)) {
        if (!v || v === '' || (k === 'page' && Number(v) === defaultPage)) {
          params.delete(k);
        } else {
          params.set(k, v);
        }
      }

      const qs = params.toString();
      const newUrl = qs ? `${pathname}?${qs}` : pathname;

      startTransition(() => {
        router.replace(newUrl, { scroll: false });
      });
    },
    [searchParams, pathname, router, defaultPage],
  );

  const setPage = useCallback(
    (p: number) => {
      pushParams({ page: String(p) });
    },
    [pushParams],
  );

  const setPerPage = useCallback(
    (v: number) =>
      pushParams({ page: String(defaultPage), per_page: String(v) }),
    [pushParams, defaultPage],
  );

  const setSearch = useCallback(
    (value: string) => {
      setSearchDraft(value);
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = setTimeout(() => {
        pushParams({ page: String(defaultPage), search: value || undefined });
      }, debounceMs);
    },
    [pushParams, defaultPage, debounceMs],
  );

  const setSort = useCallback(
    (columnId: string) => {
      if (sortBy === columnId) {
        if (sort === 'asc') {
          pushParams({
            sort: 'desc',
            sort_by: columnId,
            page: String(defaultPage),
          });
        } else if (sort === 'desc') {
          pushParams({
            sort: undefined,
            sort_by: undefined,
            page: String(defaultPage),
          });
        } else {
          pushParams({
            sort: 'asc',
            sort_by: columnId,
            page: String(defaultPage),
          });
        }
      } else {
        pushParams({
          sort: 'asc',
          sort_by: columnId,
          page: String(defaultPage),
        });
      }
    },
    [pushParams, sortBy, sort, defaultPage],
  );

  const setFilter = useCallback(
    (id: string, value: string | string[]) => {
      const patch: Record<string, string | undefined> = {
        page: String(defaultPage),
      };
      if (Array.isArray(value)) {
        patch[`filter_${id}`] = value.length > 0 ? value.join(',') : undefined;
      } else {
        patch[`filter_${id}`] = value || undefined;
      }
      pushParams(patch);
    },
    [pushParams, defaultPage],
  );

  const clearFilters = useCallback(() => {
    const params = new URLSearchParams(searchParams.toString());
    const keysToDelete: string[] = [];

    params.forEach((_, key) => {
      if (key.startsWith('filter_')) keysToDelete.push(key);
    });
    keysToDelete.forEach((k) => params.delete(k));
    params.set('page', String(defaultPage));

    startTransition(() => {
      router.replace(`${pathname}?${params.toString()}`, { scroll: false });
    });
  }, [searchParams, pathname, router, defaultPage]);

  const filters: Record<string, string | string[]> = {};
  searchParams.forEach((value, key) => {
    if (key.startsWith('filter_')) {
      const filterName = key.replace('filter_', '');
      filters[filterName] = value.includes(',') ? value.split(',') : value;
    }
  });

  return {
    page,
    perPage,
    search: searchDraft,
    sort,
    sortBy,
    filters,
    isPending,
    setPage,
    setPerPage,
    setSearch,
    setSort,
    setFilter,
    clearFilters,
  };
}
