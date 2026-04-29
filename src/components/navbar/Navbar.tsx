import SideBar from "./sidebar/SideBar";
import SideBarItem from "./sidebar/SideBarItem";
import TopBar from "./topbar/TopBar";

export default function Navbar() {
  const homeIcon = "/navbar/home-svgrepo-com.svg";
  const datasetIcon = "/navbar/database-svgrepo-com.svg";
  const editIcon = "/navbar/pencil-svgrepo-com.svg"
  
  return (
    <>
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
        <SideBarItem
          label="Profile"
          altText="profile"
          iconPath={editIcon}
          route="/account/edit"
        />
      </SideBar>
      <TopBar />
    </>
  )
}