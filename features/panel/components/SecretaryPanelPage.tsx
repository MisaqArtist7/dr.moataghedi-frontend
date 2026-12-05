import { RoleGuard } from "@/features/auth";
import { StaffOverview } from "./StaffOverview";

export function SecretaryPanelPage() {
  return (
    <RoleGuard allowedRoles={["SECRETARY", "SUPER_ADMIN"]}>
      <StaffOverview mode="secretary" />
    </RoleGuard>
  );
}
