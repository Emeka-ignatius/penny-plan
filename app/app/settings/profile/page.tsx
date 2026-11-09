import type { Metadata } from "next";
import { ProfileScreen } from "../_components/profile-screen";

export const metadata: Metadata = { title: "Profile", robots: { index: false } };

export default function ProfilePage() {
  return <ProfileScreen />;
}
