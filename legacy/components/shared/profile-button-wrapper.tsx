// app/components/SidebarWrapper.tsx
import { auth } from "@/auth";
import ProfileButton from "../layout/profile-button";

export default async function SidebarWrapper() {
  const session = await auth();
  return <ProfileButton session={session} />;
}

