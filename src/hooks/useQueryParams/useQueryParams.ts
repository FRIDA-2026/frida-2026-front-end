import { useCallback, useEffect, useRef } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';

export function useQueryParams() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const searchParamsRef = useRef(searchParams);
  useEffect(() => {
    searchParamsRef.current = searchParams;
  });

  const setQueryParam = useCallback(
    (key: string, value: string) => {
      const params = new URLSearchParams(searchParamsRef.current.toString());

      if (value) {
        params.set(key, value);
      } else {
        params.delete(key);
      }

      router.replace(`${pathname}?${params}`);
    },
    [router, pathname],
  );

  const setQueryParams = useCallback(
    (values: Record<string, string>) => {
      const params = new URLSearchParams(searchParamsRef.current.toString());

      Object.entries(values).forEach(([key, value]) => {
        if (value) {
          params.set(key, value);
        } else {
          params.delete(key);
        }
      });

      const query = params.toString();
      router.replace(query ? `${pathname}?${query}` : pathname);
    },
    [router, pathname],
  );

  return { searchParams, setQueryParam, setQueryParams };
}
