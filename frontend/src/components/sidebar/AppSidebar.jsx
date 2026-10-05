import { Sidebar } from "@/components/ui/sidebar";
import Header from "./Header";
import Content from "./Content";
import Footer from "./Footer";

const AppSidebar = () => {
  return (
    <Sidebar collapsible="icon" className="border-sidebar-border bg-sidebar">
      <Header />
      <Content />
      <Footer />
    </Sidebar>
  );
};

export default AppSidebar;
