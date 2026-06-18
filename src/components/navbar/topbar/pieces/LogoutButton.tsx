'use client';

import { useAuth } from '@/contexts/AuthContext';
import Image from 'next/image';

export default function LogoutButton() {
  const { logout } = useAuth();

  return (
    <button
      onClick={() => logout()}
      className="flex items-center hover:bg-white p-1 rounded-sm transition-colors cursor-pointer"
      type="button"
      title="Logout"
    >
      <Image
        src="/navbar/exit-logout-sign-out-svgrepo-com.svg"
        alt="Logout"
        width={20}
        height={20}
      />
    </button>
  );
}
