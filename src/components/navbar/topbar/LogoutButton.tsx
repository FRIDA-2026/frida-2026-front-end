import { handleLogout } from '@/actions/auth/handleLogout';
import Image from 'next/image';

export default function LogoutButton() {
  return (
    <form action={handleLogout} className="flex items-center">
      <button
        type="submit"
        className="hover:bg-white p-1 rounded-sm transition-colors cursor-pointer"
      >
        <Image
          src="/navbar/exit-logout-sign-out-svgrepo-com.svg"
          alt="Logout"
          width={20}
          height={20}
        />
      </button>
    </form>
  );
}
