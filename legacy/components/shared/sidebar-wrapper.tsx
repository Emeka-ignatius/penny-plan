// app/components/SidebarWrapper.tsx
import { auth } from "@/auth";
import Sidebar from "./sidebar";

export default async function SidebarWrapper() {
  const session = await auth();
  return <Sidebar session={session} />;
}
