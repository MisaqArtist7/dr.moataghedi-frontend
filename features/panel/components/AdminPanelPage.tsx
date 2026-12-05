import { RoleGuard } from "@/features/auth";
import { StaffOverview } from "./StaffOverview";

export function AdminPanelPage() {
  return (
    <RoleGuard allowedRoles={["SUPER_ADMIN"]}>
      <StaffOverview mode="admin" />
    </RoleGuard>
  );
}
