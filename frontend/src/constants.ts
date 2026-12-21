import type { TicketPriority, TicketStatus } from "./types";

export const STATUSES: TicketStatus[] = ["open", "in_progress", "resolved", "closed"];
export const PRIORITIES: TicketPriority[] = ["low", "medium", "high", "urgent"];

export function parseStatus(value: string | null): TicketStatus | "all" {
  return STATUSES.find((s) => s === value) ?? "all";
}

export function parsePriority(value: string | null): TicketPriority | "all" {
  return PRIORITIES.find((p) => p === value) ?? "all";
}

export function parsePage(value: string | null): number {
  const n = Number(value);
  return Number.isInteger(n) && n >= 1 ? n : 1;
}