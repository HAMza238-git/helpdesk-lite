import type {
  Comment,
  CommentCreateInput,
  SLAReportItem,
  Ticket,
  TicketCreateInput,
  TicketDetail,
  TicketListResponse,
  TicketPriority,
  TicketStatus,
  TokenResponse,
  User,
} from "./types";

const API_URL: string | undefined = import.meta.env.VITE_API_URL;

if (!API_URL) {
  throw new Error("VITE_API_URL is not set. Copy .env.example to .env.development.");
}
const TOKEN_KEY = "token";

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (token: string) => localStorage.setItem(TOKEN_KEY, token);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

export class ApiError extends Error {
  status: number;
  fieldErrors: Record<string, string>;

  constructor(status: number, message: string, fieldErrors: Record<string, string> = {}) {
    super(message);
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}
// The auth context registers a function here that runs on a 401.
let unauthorizedHandler: (() => void) | null = null;

export function setUnauthorizedHandler(handler: (() => void) | null) {
  unauthorizedHandler = handler;
}

interface RequestOptions {
  method?: string;
  body?: unknown;
  auth?: boolean; // false for login and register
}

async function request<T>(
  path: string,
  { method = "GET", body, auth = true }: RequestOptions = {}
): Promise<T> {
  const headers: Record<string, string> = {};
  const token = getToken();

  if (auth && token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers["Content-Type"] = "application/json";

  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

    if (!response.ok) {
    let message = `Request failed: ${response.status}`;
    const fieldErrors: Record<string, string> = {};

    try {
      const data = await response.json();
      if (typeof data.detail === "string") {
        message = data.detail;
      } else if (response.status === 422 && Array.isArray(data.detail)) {
        message = "Please check the values you entered.";
        for (const item of data.detail) {
          const field = Array.isArray(item.loc) ? item.loc[item.loc.length - 1] : undefined;
          if (typeof field === "string" && !(field in fieldErrors)) {
            fieldErrors[field] = String(item.msg);
          }
        }
      }
    } catch {
      // the error body wasn't JSON, so keep the default message
    }

    // A 401 on a protected call means the token is missing, wrong or expired.
    if (response.status === 401 && auth) unauthorizedHandler?.();

    throw new ApiError(response.status, message, fieldErrors);
  }

  return response.json() as Promise<T>;
}

export interface TicketFilters {
  page: number;
  pageSize: number;
  status: TicketStatus | "all";
  priority: TicketPriority | "all";
}

export function fetchTickets(filters: TicketFilters): Promise<TicketListResponse> {
  const params = new URLSearchParams({
    page: String(filters.page),
    page_size: String(filters.pageSize),
  });

  if (filters.status !== "all") params.set("status", filters.status);
  if (filters.priority !== "all") params.set("priority", filters.priority);

  return request<TicketListResponse>(`/tickets?${params}`);
}

export function fetchTicket(id: number): Promise<TicketDetail> {
  return request<TicketDetail>(`/tickets/${id}`);
}

export async function loginRequest(email: string, password: string): Promise<string> {
  const data = await request<TokenResponse>("/auth/login", {
    method: "POST",
    body: { email, password },
    auth: false,
  });
  return data.access_token;
}

export function registerRequest(name: string, email: string, password: string): Promise<User> {
  return request<User>("/auth/register", {
    method: "POST",
    body: { name, email, password },
    auth: false,
  });
}

export function fetchMe(): Promise<User> {
  return request<User>("/users/me");
}

export function createTicket(data: TicketCreateInput): Promise<Ticket> {
  return request<Ticket>("/tickets", { method: "POST", body: data });
}

export function addComment(ticketId: number, data: CommentCreateInput): Promise<Comment> {
  return request<Comment>(`/tickets/${ticketId}/comments`, { method: "POST", body: data });
}

export function assignTicket(ticketId: number, assignedTo: number): Promise<Ticket> {
  return request<Ticket>(`/tickets/${ticketId}/assign`, {
    method: "POST",
    body: { assigned_to: assignedTo },
  });
}

export function updateTicketStatus(ticketId: number, status: TicketStatus): Promise<Ticket> {
  return request<Ticket>(`/tickets/${ticketId}/status`, { method: "PATCH", body: { status } });
}

export function fetchSlaReport(): Promise<SLAReportItem[]> {
  return request<SLAReportItem[]>("/reports/sla");
}