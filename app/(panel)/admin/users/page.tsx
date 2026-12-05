import type { Metadata } from "next";
import { StaffUsersPage } from "@/features/panel";

export const metadata: Metadata = {
  title: "مدیریت کاربران و نقش‌ها | دکتر بابک معتقدی",
};

export default function AdminUsersRoute() {
  return <StaffUsersPage />;
}
