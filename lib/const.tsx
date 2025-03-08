import {
  BarChart2Icon,
  ChartBarIcon,
  HelpCircle,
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
    name: "Help",
    icon: HelpCircle,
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
  { name: "Trends", href: "/trends", icon: BarChart2Icon },
  {name: "Help", href: "/help", icon: HelpCircle},
];
