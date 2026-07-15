'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';

export function useQueryParams() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();

  function setQueryParam(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());

    if (value) {
      params.append(key, value);
    } else {
      params.delete(key);
    }

    router.replace(`${pathname}?${params}`);
  }

  return { searchParams, setQueryParam };
}
