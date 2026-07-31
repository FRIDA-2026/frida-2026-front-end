'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useTransition,
} from 'react';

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

function readPositiveNumber(
  searchParams: URLSearchParams | null,
  key: string,
  defaultValue: number,
): number {
  const raw = Number(searchParams?.get(key));
  return raw > 0 ? raw : defaultValue;
}

function readSort(
  searchParams: URLSearchParams | null,
  defaultSort: 'asc' | 'desc' | '',
): 'asc' | 'desc' | '' {
  const raw = searchParams?.get('sort') ?? defaultSort;
  return raw === 'asc' || raw === 'desc' ? raw : '';
}

function parseFilters(
  searchParams: URLSearchParams | null,
): Record<string, string | string[]> {
  const filters: Record<string, string | string[]> = {};
  searchParams?.forEach((value, key) => {
    if (!key.startsWith('filter_')) return;
    const filterName = key.replace('filter_', '');
    filters[filterName] = value.includes(',') ? value.split(',') : value;
  });
  return filters;
}

function buildSortPatch(
  columnId: string,
  sortBy: string,
  sort: 'asc' | 'desc' | '',
  defaultPage: number,
): Record<string, string | undefined> {
  const page = String(defaultPage);
  if (sortBy === columnId) {
    if (sort === 'asc') return { sort: 'desc', sort_by: columnId, page };
    if (sort === 'desc') return { sort: undefined, sort_by: undefined, page };
    return { sort: 'asc', sort_by: columnId, page };
  }
  return { sort: 'asc', sort_by: columnId, page };
}

function buildFilterPatch(
  id: string,
  value: string | string[],
  defaultPage: number,
): Record<string, string | undefined> {
  const filterValue = Array.isArray(value)
    ? value.length > 0
      ? value.join(',')
      : undefined
    : value || undefined;
  return { page: String(defaultPage), [`filter_${id}`]: filterValue };
}

function applyPatchToParams(
  params: URLSearchParams,
  patch: Record<string, string | undefined>,
  defaultPage: number,
): URLSearchParams {
  for (const [k, v] of Object.entries(patch)) {
    if (v && v !== '' && !(k === 'page' && Number(v) === defaultPage)) {
      params.set(k, v);
    } else {
      params.delete(k);
    }
  }
  return params;
}

function buildUrl(pathname: string, params: URLSearchParams): string {
  const qs = params.toString();
  return qs ? `${pathname}?${qs}` : pathname;
}

function readPaginatedParams(
  searchParams: URLSearchParams | null,
  defaults: {
    defaultPage: number;
    defaultPerPage: number;
    defaultSort: 'asc' | 'desc' | '';
    defaultSortBy: string;
  },
) {
  return {
    page: readPositiveNumber(searchParams, 'page', defaults.defaultPage),
    perPage: readPositiveNumber(
      searchParams,
      'per_page',
      defaults.defaultPerPage,
    ),
    sort: readSort(searchParams, defaults.defaultSort),
    sortBy: searchParams?.get('sort_by') ?? defaults.defaultSortBy,
    search: searchParams?.get('search') ?? '',
  };
}

function usePushParams(defaultPage: number) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [, startTransition] = useTransition();

  return useCallback(
    (patch: Record<string, string | undefined>) => {
      const params = applyPatchToParams(
        new URLSearchParams(searchParams?.toString() || ''),
        patch,
        defaultPage,
      );

      startTransition(() => {
        router.replace(buildUrl(pathname, params), { scroll: false });
      });
    },
    [defaultPage, pathname, router, searchParams],
  );
}

function useDebouncedSearch(
  defaultPage: number,
  debounceMs: number,
  searchDraft: string,
  pushParams: (patch: Record<string, string | undefined>) => void,
) {
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    debounceTimerRef.current = setTimeout(() => {
      pushParams({
        page: String(defaultPage),
        search: searchDraft || undefined,
      });
    }, debounceMs);
    return () => {
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchDraft]);
}

function useSearchState(search: string) {
  const [searchDraft, setSearchDraft] = useState(search);

  useEffect(() => {
    setSearchDraft(search);
  }, [search]);

  return { searchDraft, setSearchDraft };
}

function usePageActions(
  pushParams: (patch: Record<string, string | undefined>) => void,
  defaultPage: number,
) {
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

  return useMemo(() => ({ setPage, setPerPage }), [setPage, setPerPage]);
}

function useSortAction(
  pushParams: (patch: Record<string, string | undefined>) => void,
  sortBy: string,
  sort: 'asc' | 'desc' | '',
  defaultPage: number,
) {
  return useCallback(
    (columnId: string) => {
      pushParams(buildSortPatch(columnId, sortBy, sort, defaultPage));
    },
    [pushParams, sortBy, sort, defaultPage],
  );
}

function useFilterActions(
  pushParams: (patch: Record<string, string | undefined>) => void,
  defaultPage: number,
  searchParams: URLSearchParams | null,
  pathname: string,
  router: ReturnType<typeof useRouter>,
) {
  const setFilter = useCallback(
    (id: string, value: string | string[]) => {
      pushParams(buildFilterPatch(id, value, defaultPage));
    },
    [pushParams, defaultPage],
  );

  const clearFilters = useCallback(() => {
    const params = new URLSearchParams(searchParams?.toString() || '');
    for (const key of params.keys()) {
      if (key.startsWith('filter_')) params.delete(key);
    }
    params.set('page', String(defaultPage));

    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  }, [searchParams, pathname, router, defaultPage]);

  return useMemo(
    () => ({ setFilter, clearFilters }),
    [setFilter, clearFilters],
  );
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

  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const [isPending] = useTransition();

  const { page, perPage, sort, sortBy, search } = readPaginatedParams(
    searchParams,
    { defaultPage, defaultPerPage, defaultSort, defaultSortBy },
  );

  const { searchDraft, setSearchDraft } = useSearchState(search);

  const pushParams = usePushParams(defaultPage);
  useDebouncedSearch(defaultPage, debounceMs, searchDraft, pushParams);

  const { setPage, setPerPage } = usePageActions(pushParams, defaultPage);
  const setSort = useSortAction(pushParams, sortBy, sort, defaultPage);
  const { setFilter, clearFilters } = useFilterActions(
    pushParams,
    defaultPage,
    searchParams,
    pathname,
    router,
  );

  const filters = parseFilters(searchParams);

  return useMemo(
    () => ({
      page,
      perPage,
      search: searchDraft,
      sort,
      sortBy,
      filters,
      isPending,
      setPage,
      setPerPage,
      setSearch: setSearchDraft,
      setSort,
      setFilter,
      clearFilters,
    }),
    [
      page,
      perPage,
      searchDraft,
      sort,
      sortBy,
      filters,
      isPending,
      setPage,
      setPerPage,
      setSearchDraft,
      setSort,
      setFilter,
      clearFilters,
    ],
  );
}
