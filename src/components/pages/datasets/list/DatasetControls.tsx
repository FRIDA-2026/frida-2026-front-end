'use client';

import { Button } from '@/components/ui/shadcn/button';
import { Plus, Search } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';

interface DatasetControlsProps {
  currentView: 'all' | 'mine';
  currentSearch: string;
}

export function DatasetControls({
  currentView,
  currentSearch,
}: DatasetControlsProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [inputValue, setInputValue] = useState(currentSearch);

  useEffect(() => {
    setInputValue(currentSearch);
  }, [currentSearch]);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (inputValue !== currentSearch) {
        const params = new URLSearchParams(searchParams.toString());

        if (inputValue.trim()) {
          params.set('search', inputValue.trim());
        } else {
          params.delete('search');
        }

        params.delete('page');

        if (params.get('view') === 'all') {
          params.delete('view');
        }

        router.push(`${pathname}?${params.toString()}`);
      }
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [inputValue, currentSearch, pathname, router, searchParams]);

  const allParams = new URLSearchParams();
  if (currentSearch) allParams.set('search', currentSearch);
  const allUrl = allParams.toString()
    ? `/datasets?${allParams.toString()}`
    : '/datasets';

  const mineParams = new URLSearchParams();
  mineParams.set('view', 'mine');
  if (currentSearch) mineParams.set('search', currentSearch);
  const mineUrl = `/datasets?${mineParams.toString()}`;

  return (
    <div className="flex flex-col lg:flex-row gap-4 items-center w-full">
      <div className="flex bg-muted p-1 rounded-lg w-full lg:w-87.5 shrink-0 h-11 border border-border">
        <Link
          href={allUrl}
          className={`flex-1 flex items-center justify-center px-4 py-2 text-sm font-medium rounded-md transition-all ${
            currentView !== 'mine'
              ? 'hover:bg-[#004EB5] bg-[#005FC9] text-white shadow-sm font-semibold'
              : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          All datasets
        </Link>
        <Link
          href={mineUrl}
          className={`flex-1 flex items-center justify-center px-4 py-2 text-sm font-medium rounded-md transition-all ${
            currentView === 'mine'
              ? 'hover:bg-[#004EB5] bg-[#005FC9] text-white shadow-sm font-semibold'
              : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          My datasets
        </Link>
      </div>

      <div className="relative w-full flex-1 h-11">
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Search dataset by title..."
          className="w-full h-full pl-11 pr-4 py-2 border border-input bg-background rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all shadow-sm"
        />
        <div className="absolute left-1.5 top-1/2 -translate-y-1/2 p-1.5 text-muted-foreground">
          <Search className="h-4 w-4" />
        </div>
      </div>

      <Button
        asChild
        className="w-full lg:w-auto shrink-0 h-11 shadow-md transition-all active:scale-95 cursor-pointer hover:bg-[#004EB5] bg-[#005FC9] text-white font-semibold"
      >
        <Link href="/datasets/create">
          <Plus className="mr-2 h-5 w-5" />
          New Dataset
        </Link>
      </Button>
    </div>
  );
}
