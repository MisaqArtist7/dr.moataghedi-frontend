import { RoleGuard } from "@/features/auth";
import { StaffAssistantView } from "./StaffAssistantView";
import { StaffConsultationsView } from "./StaffConsultationsView";
import { StaffFaqsView } from "./StaffFaqsView";
import { StaffGalleryView } from "./StaffGalleryView";
import { StaffReviewsView } from "./StaffReviewsView";
import { StaffTicketsView } from "./StaffTicketsView";
import { StaffTrashView } from "./StaffTrashView";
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

export function StaffAssistantPage() {
  return (
    <RoleGuard allowedRoles={["SECRETARY", "SUPER_ADMIN"]}>
      <StaffAssistantView />
    </RoleGuard>
  );
}

export function StaffFaqsPage() {
  return (
    <RoleGuard allowedRoles={["SECRETARY", "SUPER_ADMIN"]}>
      <StaffFaqsView />
    </RoleGuard>
  );
}

export function StaffGalleryPage() {
  return (
    <RoleGuard allowedRoles={["SECRETARY", "SUPER_ADMIN"]}>
      <StaffGalleryView />
    </RoleGuard>
  );
}

export function StaffReviewsPage() {
  return (
    <RoleGuard allowedRoles={["SECRETARY", "SUPER_ADMIN"]}>
      <StaffReviewsView />
    </RoleGuard>
  );
}

export function StaffTrashPage() {
  return (
    <RoleGuard allowedRoles={["SECRETARY", "SUPER_ADMIN"]}>
      <StaffTrashView />
    </RoleGuard>
  );
}
