import {
  LayoutDashboard,
  Building2,
  Users,
  PhoneCall,
  UserPlus,
  UserCog,
} from "lucide-react";

export const NAVIGATIONS = [
  {
    label: "Overview",
    hideLabel: true,
    items: [
      {
        title: "Overview",
        path: "/dashboard",
        icon: LayoutDashboard,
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
      },
      {
        title: "AI Voice Calls",
        path: "/dashboard/conversations",
        icon: PhoneCall,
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
        adminOnly: true,
      },
      {
        title: "Employees",
        path: "/dashboard/employees",
        icon: UserPlus,
        adminOnly: true,
      },
      {
        title: "My Profile",
        path: "/dashboard/profile",
        icon: UserCog,
      },
    ],
  },
];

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
