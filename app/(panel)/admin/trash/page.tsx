import type { Metadata } from "next";
import { StaffTrashPage } from "@/features/panel";

export const metadata: Metadata = {
  title: "سطل زباله و بازیابی | دکتر بابک معتقدی",
  description:
    "مشاهده، بازگردانی یا حذف دائم تیکت‌ها، نوبت‌های ویزیت حذف‌شده و کاربران مسدود.",
};

export default function AdminTrashRoute() {
  return <StaffTrashPage />;
}
