'use client';

import { useContext } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { SidebarContext } from './SideBarBase';

function initialsOf(firstName: string, lastName: string): string {
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
}

export default function SideBarUser() {
  const { user, isLoading, logout } = useAuth();
  const router = useRouter();
  const expanded = useContext(SidebarContext);

  if (isLoading) {
    return (
      <div className="flex flex-col gap-2">
        <div className="flex items-center py-2 px-3">
          <div className="h-10 w-10 shrink-0 rounded-full bg-muted animate-pulse" />
          <div
            className={`h-4 overflow-hidden transition-all bg-muted rounded-sm animate-pulse ${
              expanded ? 'w-24 ml-5' : 'w-0'
            }`}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      {user && (
        <button
          type="button"
          onClick={() => router.push('/account/edit')}
          title="Profile"
          className="flex items-center py-2 px-3 rounded-md hover:bg-accent transition-colors cursor-pointer"
        >
          <span className="h-[24px] w-[24px] shrink-0 rounded-full bg-brand/10 text-brand flex items-center justify-center font-semibold text-sm">
            {initialsOf(user.first_name, '')}
          </span>
          <span
            className={`overflow-hidden whitespace-nowrap transition-all font-medium ${expanded ? 'ml-5' : 'w-0'}`}
          >
            {`${user.first_name} ${user.last_name}`.trim()}
          </span>
        </button>
      )}
      <button
        type="button"
        onClick={() => logout()}
        title="Logout"
        className="flex items-center py-2 px-3 rounded-md hover:bg-accent transition-colors cursor-pointer"
      >
        <Image
          src="/navbar/logout-svgrepo-com.svg"
          alt="Logout"
          width={24}
          height={24}
        />
        <span
          className={`overflow-hidden whitespace-nowrap transition-all font-medium ${expanded ? 'ml-5' : 'w-0'}`}
        >
          Logout
        </span>
      </button>
    </div>
  );
}
