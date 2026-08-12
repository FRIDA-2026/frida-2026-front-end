'use client';

import { useContext, useState, useSyncExternalStore } from 'react';
import Image from 'next/image';
import { useAuth } from '@/contexts/AuthContext';
import ConfirmationModal from '@/components/ui/modals/ConfirmationModal';
import { SidebarContext } from './SideBarBase';
import SideBarItem from './SideBarItem';

function initialsOf(firstName: string, lastName: string): string {
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
}

export default function SideBarUser() {
  const { user, isLoading, logout } = useAuth();
  const expanded = useContext(SidebarContext);
  const [confirmLogoutOpen, setConfirmLogoutOpen] = useState(false);
  // The user is only known client-side (fetchUser runs in an effect), so the
  // server always renders the logged-out footer. Gate the user block on
  // hydration (false on the server, true on the client) so the first client
  // render matches the server HTML.
  const hydrated = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  if (isLoading) {
    return (
      <div className="flex flex-col gap-2">
        <div
          className={`flex items-center py-2 rounded-md pl-2 ${
            expanded ? 'pr-3' : 'pr-0'
          }`}
        >
          <div className="h-6 w-6 shrink-0 rounded-full bg-muted animate-pulse" />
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
      {user && hydrated && (
        <SideBarItem
          label={`${user.first_name} ${user.last_name}`.trim()}
          subtitle={user.email}
          title="Profile"
          route="/account/edit"
          icon={
            <span className="h-[24px] w-[24px] shrink-0 rounded-full bg-brand/10 text-brand flex items-center justify-center font-semibold text-sm">
              {initialsOf(user.first_name, '')}
            </span>
          }
        />
      )}
      <SideBarItem
        label="Logout"
        title="Logout"
        onClick={() => setConfirmLogoutOpen(true)}
        icon={
          <Image
            src="/navbar/logout-svgrepo-com.svg"
            alt="Logout"
            width={24}
            height={24}
          />
        }
      />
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
