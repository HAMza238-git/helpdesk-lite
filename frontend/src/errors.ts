import { ApiError } from "./api";

type Overrides = Partial<Record<number, string>>;

// One place that turns any error into a sentence for the screen.
// A screen can pass its own wording for a status, such as { 403: "..." }.
export function describeError(error: unknown, overrides: Overrides = {}): string {
  if (error instanceof ApiError) {
    const custom = overrides[error.status];
    if (custom) return custom;

    if (error.status === 403) return "You don't have permission to do that.";
    if (error.status === 404) return "That item no longer exists.";
    if (error.status === 409) return error.message; // the backend explains the conflict
  }

  // fetch rejects with a TypeError when no response arrives at all
  if (error instanceof TypeError) {
    return "Can't reach the server. Check your connection and try again.";
  }

  return error instanceof Error ? error.message : "Something went wrong.";
}