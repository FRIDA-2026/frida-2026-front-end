import SideBar from "./sidebar/SideBar";
import SideBarItem from "./sidebar/SideBarItem";
import TopBar from "./topbar/TopBar";

export default function Navbar(){
  return (
    <>
      <SideBar>
        <SideBarItem label="Home" />
        <SideBarItem label="Datasets" />
        <SideBarItem label="Settings" />
      </SideBar>
      <TopBar />
    </>
  )
}