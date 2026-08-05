import { Suspense } from 'react';
import SideBarBase from './SideBarBase';
import SideBarItem from './SideBarItem';
import SideBarUser from './SideBarUser';
import { getCookie } from '@/lib/auth/getCookie';
import { StoredCookies } from '@/models/auth/StoredCookies';

function SideBarContent({ role }: { role: string | null }) {
  const homeIcon = '/navbar/home-svgrepo-com.svg';
  const datasetIcon = '/navbar/database-svgrepo-com.svg';
  const certificatesIcon = '/navbar/certificate-svgrepo-com.svg';
  const editIcon = '/navbar/pencil-svgrepo-com.svg';
  const usersIcon = '/navbar/user-svgrepo-com.svg';

  return (
    <SideBarBase footer={<SideBarUser />}>
      <SideBarItem label="Home" altText="home" iconPath={homeIcon} route="/" />
      <SideBarItem
        label="Datasets"
        altText="datasets"
        iconPath={datasetIcon}
        route="/datasets"
      />
      <SideBarItem
        label="Certificates"
        altText="certificates"
        iconPath={certificatesIcon}
        route="/certificates"
      />
      {role === 'ADMIN' && (
        <SideBarItem
          label="Users"
          altText="users"
          iconPath={usersIcon}
          route="/admin/users"
        />
      )}
      <SideBarItem
        label="Profile"
        altText="profile"
        iconPath={editIcon}
        route="/account/edit"
      />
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
