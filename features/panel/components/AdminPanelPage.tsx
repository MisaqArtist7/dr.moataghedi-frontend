import { RoleGuard } from "@/features/auth";
import { StaffPanelWorkspace } from "./StaffPanelWorkspace";

export function AdminPanelPage() {
  return (
    <RoleGuard allowedRoles={["SUPER_ADMIN"]}>
      <StaffPanelWorkspace mode="admin" />
    </RoleGuard>
  );
}
