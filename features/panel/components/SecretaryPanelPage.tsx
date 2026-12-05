import { RoleGuard } from "@/features/auth";
import { StaffPanelWorkspace } from "./StaffPanelWorkspace";

export function SecretaryPanelPage() {
  return (
    <RoleGuard allowedRoles={["SECRETARY", "SUPER_ADMIN"]}>
      <StaffPanelWorkspace mode="secretary" />
    </RoleGuard>
  );
}
