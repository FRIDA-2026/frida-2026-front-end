'use client';

import { useContext, useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import ConfirmationModal from '@/components/ui/modals/ConfirmationModal';
import { SidebarContext } from './SideBarBase';

function initialsOf(firstName: string, lastName: string): string {
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
}

export default function SideBarUser() {
  const { user, isLoading, logout } = useAuth();
  const router = useRouter();
  const expanded = useContext(SidebarContext);
  const [confirmLogoutOpen, setConfirmLogoutOpen] = useState(false);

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
            className={`overflow-hidden whitespace-nowrap transition-all font-medium text-left ${
              expanded ? 'ml-5 min-w-0 flex-1 truncate' : 'w-0'
            }`}
          >
            {`${user.first_name} ${user.last_name}`.trim()}
          </span>
        </button>
      )}
      <button
        type="button"
        onClick={() => setConfirmLogoutOpen(true)}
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
          className={`overflow-hidden whitespace-nowrap transition-all font-medium text-left ${
            expanded ? 'ml-5 min-w-0 flex-1 truncate' : 'w-0'
          }`}
        >
          Logout
        </span>
      </button>
      <ConfirmationModal
        isOpen={confirmLogoutOpen}
        title="Log out?"
        message="Are you sure you want to log out of your session?"
        confirmLabel="Log out"
        onConfirm={() => {
          setConfirmLogoutOpen(false);
          void logout();
        }}
        onCancel={() => setConfirmLogoutOpen(false)}
      />
    </div>
  );
}
