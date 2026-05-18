import SideBar from "./sidebar/SideBar";
import SideBarItem from "./sidebar/SideBarItem";
import TopBar from "./topbar/TopBar";
import { getCookie } from "@/lib/auth/getCookie";
import { StoredCookies } from "@/models/auth/StoredCookies";

export default async function Navbar() {
  const homeIcon = "/navbar/home-svgrepo-com.svg";
  const datasetIcon = "/navbar/database-svgrepo-com.svg";
  const editIcon = "/navbar/pencil-svgrepo-com.svg";
  const usersIcon = "/navbar/user-svgrepo-com.svg";
  
  const role = await getCookie(StoredCookies.role);
  
  return (
    <>
      {
        role &&
        <SideBar>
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
        </SideBar>
      }
      <TopBar />
    </>
  )
}