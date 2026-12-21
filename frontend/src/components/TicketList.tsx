import { Link, useLocation } from "react-router-dom";
import type { ReactNode } from "react";
import type { Ticket, TicketPriority, TicketStatus } from "../types";

const PRIORITY_STYLES: Record<TicketPriority, string> = {
  low: "bg-gray-100 text-gray-800",
  medium: "bg-blue-100 text-blue-800",
  high: "bg-orange-100 text-orange-800",
  urgent: "bg-red-100 text-red-800",
};

const STATUS_STYLES: Record<TicketStatus, string> = {
  open: "bg-yellow-100 text-yellow-800",
  in_progress: "bg-blue-100 text-blue-800",
  resolved: "bg-green-100 text-green-800",
  closed: "bg-gray-100 text-gray-800",
};

function Badge({ className, children }: { className: string; children: ReactNode }) {
  return (
    <span className={`inline-block rounded px-2 py-0.5 text-sm whitespace-nowrap ${className}`}>
      {children}
    </span>
  );
}

interface TicketListProps {
  tickets: Ticket[];
}

function TicketList({ tickets }: TicketListProps) {
  const location = useLocation();

  if (tickets.length === 0) {
    return <p>No tickets found.</p>;
  }

  return (
    <div className="overflow-x-auto bg-white border border-gray-300 rounded-lg">
      <table className="w-full text-left">
        <thead className="bg-gray-100">
          <tr>
            <th className="p-3">Ticket</th>
            <th className="p-3">Title</th>
            <th className="p-3">Priority</th>
            <th className="p-3">Status</th>
            <th className="p-3">Category</th>
            <th className="p-3">Assigned to</th>
            <th className="p-3">Due</th>
          </tr>
        </thead>
        <tbody>
          {tickets.map((ticket) => (
            <tr key={ticket.id} className="border-t border-gray-200 hover:bg-gray-50">
              <td className="p-3">
                <Link
                  to={`/tickets/${ticket.id}`}
                  state={{ from: location.search }}
                  className="text-blue-900 underline"
                >
                  #{ticket.id}
                </Link>
              </td>
              <td className="p-3">
                <Link
                  to={`/tickets/${ticket.id}`}
                  state={{ from: location.search }}
                  className="font-bold hover:underline"
                >
                  {ticket.title}
                </Link>
              </td>
              <td className="p-3">
                <Badge className={PRIORITY_STYLES[ticket.priority]}>{ticket.priority}</Badge>
              </td>
              <td className="p-3">
                <Badge className={STATUS_STYLES[ticket.status]}>
                  {ticket.status.replace("_", " ")}
                </Badge>
              </td>
              <td className="p-3">{ticket.category}</td>
              <td className="p-3">{ticket.assigned_to ?? "Unassigned"}</td>
              <td className="p-3 whitespace-nowrap">
                {new Date(ticket.due_at).toLocaleDateString()}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default TicketList;