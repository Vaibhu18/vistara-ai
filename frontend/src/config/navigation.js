import { IoGridOutline, IoBusinessOutline, IoPeopleOutline, IoCallOutline, IoPersonAddOutline, IoPersonCircleOutline } from "react-icons/io5";

export const NAVIGATION = [
  { title: "Overview", path: "/dashboard", icon: IoGridOutline, end: true },
  { title: "Leads", path: "/dashboard/leads", icon: IoPeopleOutline },
  { title: "AI calls", path: "/dashboard/conversations", icon: IoCallOutline },
  { title: "Properties", path: "/dashboard/properties", icon: IoBusinessOutline },
  { title: "Employees", path: "/dashboard/employees", icon: IoPersonAddOutline, adminOnly: true },
  { title: "My profile", path: "/dashboard/profile", icon: IoPersonCircleOutline },
];
