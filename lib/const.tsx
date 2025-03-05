import {
  BarChart2Icon,
  ChartBarIcon,
  HomeIcon,
  LayoutDashboard,
  Receipt,
  Settings,
  Target,
} from "lucide-react";

export const sidebarItems = [
  {
    name: "Dashboard",
    icon: LayoutDashboard,
    href: "/dashboard",
  },
  {
    name: "Goals",
    icon: Target,
    href: "/goals",
  },
  {
    name: "Expenses",
    icon: Receipt,
    href: "/expenses",
  },
  {
    name: "Trends",
    icon: ChartBarIcon,
    href: "/trends",
  },
  {
    name: "Settings",
    icon: Settings,
    href: "/settings",
  },
];

export const navItems = [
  { name: "Home", href: "/", icon: HomeIcon },
  // { name: "Trends", href: "/trends", icon: BarChart2Icon },
];
