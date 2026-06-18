import SideBarBase from "./pieces/SideBarBase";
import SideBarItem from "./pieces/SideBarItem";
import { getCookie } from "@/lib/auth/getCookie";
import { StoredCookies } from "@/models/auth/StoredCookies";

export default async function SideBar() {
  const homeIcon = "/navbar/home-svgrepo-com.svg";
  const datasetIcon = "/navbar/database-svgrepo-com.svg";
  const editIcon = "/navbar/pencil-svgrepo-com.svg";
  const usersIcon = "/navbar/user-svgrepo-com.svg";
  
  const role = await getCookie(StoredCookies.role);
  
  return (
    <>
      {
        role &&
        <SideBarBase>
          <SideBarItem
            label="Home"
            altText="home"
            iconPath={homeIcon}
            route="/"
          />
          <SideBarItem
            label="Datasets"
            altText="datasets"
            iconPath={datasetIcon}
            route="/datasets"
          />
            
          {role === "ADMIN" &&
            <SideBarItem
              label="Users"
              altText="users"
              iconPath={usersIcon}
              route="/admin/users"
            />}
            
          <SideBarItem
            label="Profile"
            altText="profile"
            iconPath={editIcon}
            route="/account/edit"
          />
        </SideBarBase>
      }
    </>
  )
}