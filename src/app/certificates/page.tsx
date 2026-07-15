'use client';

import { useQueryParams } from '@/hooks/useQueryParams/useQueryParams';

export default function CertificatesPage() {
  const { setQueryParam } = useQueryParams();

  return (
    <>
      <button onClick={() => setQueryParam('a', 'a')}>a</button>

      <button onClick={() => setQueryParam('b', 'b')}>b</button>

      <button onClick={() => setQueryParam('a', '')}>c</button>
    </>
  );
}
