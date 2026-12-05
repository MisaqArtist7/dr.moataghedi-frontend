import { RoleGuard } from "@/features/auth";
import { StaffConsultationsView } from "./StaffConsultationsView";
import { StaffTicketsView } from "./StaffTicketsView";
import { StaffUsersView } from "./StaffUsersView";

export function StaffTicketsPage() {
  return (
    <RoleGuard allowedRoles={["SECRETARY", "SUPER_ADMIN"]}>
      <StaffTicketsView />
    </RoleGuard>
  );
}

export function StaffConsultationsPage() {
  return (
    <RoleGuard allowedRoles={["SECRETARY", "SUPER_ADMIN"]}>
      <StaffConsultationsView />
    </RoleGuard>
  );
}

export function StaffUsersPage() {
  return (
    <RoleGuard allowedRoles={["SECRETARY", "SUPER_ADMIN"]}>
      <StaffUsersView />
    </RoleGuard>
  );
}
