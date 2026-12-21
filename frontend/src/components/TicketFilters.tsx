import { PRIORITIES, STATUSES } from "../constants";
import type { TicketPriority, TicketStatus } from "../types";

interface TicketFiltersProps {
  status: TicketStatus | "all";
  priority: TicketPriority | "all";
  onStatusChange: (value: string) => void;
  onPriorityChange: (value: string) => void;
}

function label(value: string) {
  const text = value.replace("_", " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function TicketFilters({
  status,
  priority,
  onStatusChange,
  onPriorityChange,
}: TicketFiltersProps) {
  return (
    <div className="flex flex-wrap gap-4 mb-4">
      <label>
        Status{" "}
        <select
          value={status}
          onChange={(e) => onStatusChange(e.target.value)}
          className="bg-white border border-gray-300 rounded p-2"
        >
          <option value="all">All</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {label(s)}
            </option>
          ))}
        </select>
      </label>

      <label>
        Priority{" "}
        <select
          value={priority}
          onChange={(e) => onPriorityChange(e.target.value)}
          className="bg-white border border-gray-300 rounded p-2"
        >
          <option value="all">All</option>
          {PRIORITIES.map((p) => (
            <option key={p} value={p}>
              {label(p)}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}

export default TicketFilters;