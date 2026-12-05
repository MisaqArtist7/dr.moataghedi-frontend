export { SupportPage } from "./components/SupportPage";
export { SupportQuestionForm } from "./components/SupportQuestionForm";
export {
  createSupportTicket,
  fetchMyTickets,
  fetchMyTicketById,
  sendPatientTicketMessage,
  closeMyTicket,
  deleteMyTicket,
  fetchAllTickets,
  fetchStaffTicketById,
  sendStaffTicketReply,
  updateTicketStatus,
} from "./services/support.service";
export {
  TICKET_STATUS_LABELS,
  TICKET_STATUS_STYLES,
  getTicketMessageText,
  type SupportTicketItem,
  type TicketMessageItem,
} from "./types/support.types";
