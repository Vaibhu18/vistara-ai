import {
  LayoutDashboard,
  Building2,
  Users,
  PhoneCall,
  UserPlus,
  UserCog,
} from "lucide-react";
import {
  IoGridOutline,
  IoBusinessOutline,
  IoPeopleOutline,
  IoCallOutline,
  IoPersonAddOutline,
  IoPersonCircleOutline,
} from "react-icons/io5";

export const NAVIGATIONS = [
  {
    label: "Overview",
    hideLabel: true,
    items: [
      {
        title: "Overview",
        path: "/dashboard",
        icon: LayoutDashboard,
        reactIcon: IoGridOutline,
        end: true,
      },
    ],
  },
  {
    label: "Properties & Inventory",
    items: [
      {
        title: "Properties",
        path: "/dashboard/properties",
        icon: Building2,
        reactIcon: IoBusinessOutline,
      },
    ],
  },
  {
    label: "Leads & AI Voice",
    items: [
      {
        title: "Customer Leads",
        path: "/dashboard/leads",
        icon: Users,
        reactIcon: IoPeopleOutline,
      },
      {
        title: "AI Voice Calls",
        path: "/dashboard/conversations",
        icon: PhoneCall,
        reactIcon: IoCallOutline,
      },
    ],
  },
  {
    label: "Administration",
    items: [
      {
        title: "Listing Requests",
        path: "/dashboard/listing-requests",
        icon: UserPlus,
        reactIcon: IoBusinessOutline,
        adminOnly: true,
      },
      {
        title: "Employees",
        path: "/dashboard/employees",
        icon: UserPlus,
        reactIcon: IoPersonAddOutline,
        adminOnly: true,
      },
      {
        title: "My Profile",
        path: "/dashboard/profile",
        icon: UserCog,
        reactIcon: IoPersonCircleOutline,
      },
    ],
  },
];

// Flat list for backwards compatibility
export const NAVIGATION = [
  { title: "Overview", path: "/dashboard", icon: IoGridOutline, end: true },
  { title: "Properties", path: "/dashboard/properties", icon: IoBusinessOutline },
  { title: "Leads", path: "/dashboard/leads", icon: IoPeopleOutline },
  { title: "AI calls", path: "/dashboard/conversations", icon: IoCallOutline },
  { title: "Employees", path: "/dashboard/employees", icon: IoPersonAddOutline, adminOnly: true },
  { title: "My profile", path: "/dashboard/profile", icon: IoPersonCircleOutline },
];

export const getVisibleChildren = (item) =>
  (item.children || []).filter((child) => !child.hidden);

export const isPathActive = (pathname, path) =>
  Boolean(path) && (pathname === path || (path !== "/dashboard" && pathname.startsWith(path + "/")));

export const isItemActive = (pathname, item) => {
  if (item.end || item.path === "/dashboard") {
    return pathname === "/dashboard";
  }
  return isPathActive(pathname, item.basePath || item.path);
};

export const getRouteDetails = (pathname) => {
  for (const group of NAVIGATIONS) {
    for (const item of group.items) {
      if (item.path && item.path === pathname) {
        return {
          group: group.label,
          parent: null,
          title: item.title,
          icon: item.icon,
          path: item.path,
        };
      }
      if (item.path && item.path !== "/dashboard" && pathname.startsWith(item.path + "/")) {
        const subTitle = pathname
          .split("/")
          .pop()
          .replace(/-/g, " ")
          .replace(/\b\w/g, (c) => c.toUpperCase());
        return {
          group: group.label,
          parent: item.title,
          parentPath: item.path,
          title: subTitle,
          icon: item.icon,
          path: pathname,
        };
      }
      if (item.children) {
        for (const child of item.children) {
          if (child.path === pathname) {
            return {
              group: group.label,
              parent: item.title,
              parentPath: item.basePath,
              title: child.title,
              icon: child.icon || item.icon,
              path: child.path,
            };
          }
        }
      }
    }
  }
  return null;
};
