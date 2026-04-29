import SideBar from "./sidebar/SideBar";
import SideBarItem from "./sidebar/SideBarItem";
import TopBar from "./topbar/TopBar";

export default function Navbar() {
  const homeIcon = "/navbar/home-svgrepo-com.svg";
  const datasetIcon = "/navbar/database-svgrepo-com.svg";
  
  return (
    <>
      <SideBar>
        <SideBarItem
          label="Home"
          altText="home"
          iconPath={homeIcon}
        />
        <SideBarItem
          label="Datasets"
          altText="datasets"
          iconPath={datasetIcon}
        />
      </SideBar>
      <TopBar />
    </>
  )
}