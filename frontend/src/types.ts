export type Role = "employee" | "agent" | "admin";
export type TicketStatus = "open" | "in_progress" | "resolved" | "closed";
export type TicketPriority = "low" | "medium" | "high" | "urgent";

export interface User {
  id: number;
  name: string;
  email: string;
  role: Role;
  is_active: boolean;
}

export interface Ticket {
  id: number;
  title: string;
  description: string;
  priority: TicketPriority;
  status: TicketStatus;
  category: string;
  created_by: number;
  assigned_to: number | null;
  created_at: string;
  updated_at: string;
  resolved_at: string | null;
  due_at: string;
}

export interface TicketListResponse {
  tickets: Ticket[];
  total_count: number;
  page: number;
  page_size: number;
  has_next: boolean;
}

export interface Comment {
  id: number;
  ticket_id: number;
  author_id: number;
  body: string;
  is_internal: boolean;
  created_at: string;
}

export interface TicketDetail extends Ticket {
  comments: Comment[];
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
}

export interface SLAReportItem {
  ticket_id: number;
  title: string;
  priority: TicketPriority;
  due_at: string;
  hours_overdue: number;
  assigned_to: number | null;
}

export interface TicketCreateInput {
  title: string;
  description: string;
  priority: TicketPriority;
  category: string;
}

export interface CommentCreateInput {
  body: string;
  is_internal: boolean;
}