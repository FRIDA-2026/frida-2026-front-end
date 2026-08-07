import { Suspense } from 'react';
import Image from 'next/image';
import SideBarBase from './SideBarBase';
import SideBarItem from './SideBarItem';
import SideBarUser from './SideBarUser';
import { getCookie } from '@/lib/auth/getCookie';
import { StoredCookies } from '@/models/auth/StoredCookies';

function SideBarContent({ role }: { role: string | null }) {
  // const homeIcon = '/navbar/home-svgrepo-com.svg';
  const datasetIcon = '/navbar/database-svgrepo-com.svg';
  const certificatesIcon = '/navbar/certificate-svgrepo-com.svg';
  const usersIcon = '/navbar/user-svgrepo-com.svg';

  return (
    <SideBarBase footer={<SideBarUser />}>
      {/* <SideBarItem
        label="Home"
        route="/"
        icon={
          <Image
            src={homeIcon}
            alt="home"
            width={24}
            height={24}
          />
        }
      /> */}
      <SideBarItem
        label="Datasets"
        route="/datasets"
        icon={<Image src={datasetIcon} alt="datasets" width={24} height={24} />}
      />
      <SideBarItem
        label="Certificates"
        route="/certificates"
        icon={
          <Image
            src={certificatesIcon}
            alt="certificates"
            width={24}
            height={24}
          />
        }
      />
      {role === 'ADMIN' && (
        <SideBarItem
          label="Users"
          route="/admin/users"
          icon={<Image src={usersIcon} alt="users" width={24} height={24} />}
        />
      )}
    </SideBarBase>
  );
}

export default async function SideBar() {
  const role = await getCookie(StoredCookies.role);

  if (!role) return null;

  return (
    <Suspense fallback={null}>
      <SideBarContent role={role} />
    </Suspense>
  );
}
