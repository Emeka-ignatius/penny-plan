"use client";
import { navItems, sidebarItems } from "@/lib/const";
import { ModeToggle } from "../toggle-mode";
import { Skeleton } from "../ui/skeleton";
import { NavbarButton } from "./navbar-button";
import { Session } from "next-auth";

interface SidebarClientProps {
  session: Session | null;
}

export default function Sidebar({ session }: SidebarClientProps) {
  const Role = session?.user.role;

  if (session?.user.role === "loading") {
    return (
      <div className="no-scrollbar fixed z-10 hidden h-full w-52 justify-between overflow-y-scroll bg-secondary px-0 md:px-5 md:flex">
        <div className="flex h-full w-full flex-col gap-3 pt-20">
          {[1, 2, 3, 4, 5, 6, 7].map((i) => (
            <Skeleton key={i} className="h-10 w-full rounded bg-primary/30" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="hidden fixed md:grid gap-5 justify-between md:text-left h-[calc(100%-80px)] w-52 md:w-[300px]">
      <div className="flex h-full w-full flex-col gap-3 pt-20">
        {(Role?.toLowerCase() === "user" ? 
        sidebarItems 
        : navItems)
        .map((link, i) => (
          <NavbarButton 
          key={i} 
          title={link.name} 
          href={link.href} 
          icon={link.icon} />
        ))}
        {/* <ModeToggle /> */}
      </div>
    </div>
  );
}
