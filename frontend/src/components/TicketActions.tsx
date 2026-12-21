import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { assignTicket, updateTicketStatus } from "../api";
import { useAuth } from "../auth/useAuth";
import { STATUSES } from "../constants";
import { describeError } from "../errors";
import type { Ticket, TicketStatus } from "../types";

function TicketActions({ ticket }: { ticket: Ticket }) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [agentId, setAgentId] = useState(user?.role === "agent" ? String(user.id) : "");

  const canManage = user?.role === "agent" || user?.role === "admin";

  function refresh() {
    queryClient.invalidateQueries({ queryKey: ["ticket", ticket.id] });
    queryClient.invalidateQueries({ queryKey: ["tickets"] });
  }

  const assign = useMutation({
    mutationFn: (id: number) => assignTicket(ticket.id, id),
    onSuccess: (_data, id) => {
      refresh();
      toast.success(`Ticket assigned to user #${id}`);
    },
  });

  const changeStatus = useMutation({
    mutationFn: (status: TicketStatus) => updateTicketStatus(ticket.id, status),
    onSuccess: (_data, status) => {
      refresh();
      toast.success(`Status changed to ${status.replace("_", " ")}`);
    },
  });

  // Employees see nothing. Hooks above must run before this return.
  if (!canManage) return null;

  const parsedId = Number(agentId);
  const validId = Number.isInteger(parsedId) && parsedId >= 1;
  const busy = assign.isPending || changeStatus.isPending;

  return (
    <section className="mt-6 border-t border-gray-200 pt-4">
      <h2 className="text-xl font-bold mb-2">Manage ticket</h2>

      <div className="flex flex-wrap items-end gap-2">
        <label>
          Assign to agent (user id){" "}
          <input
            type="number"
            min={1}
            value={agentId}
            onChange={(e) => setAgentId(e.target.value)}
            className="border border-gray-300 rounded p-2 w-24"
          />
        </label>
        <button
          disabled={!validId || busy}
          onClick={() => assign.mutate(parsedId)}
          className="bg-blue-900 text-white rounded px-3 py-2 disabled:opacity-40"
        >
          {assign.isPending ? "Assigning..." : "Assign"}
        </button>
      </div>
      {assign.isError && (
        <p role="alert" className="mt-1 text-red-700">{describeError(assign.error)}</p>
      )}

      <div className="mt-4">
        <p className="mb-1">Change status:</p>
        <div className="flex flex-wrap gap-2">
          {STATUSES.filter((s) => s !== ticket.status).map((s) => (
            <button
              key={s}
              disabled={busy}
              onClick={() => changeStatus.mutate(s)}
              className="border border-blue-900 text-blue-900 rounded px-3 py-2 hover:bg-blue-900 hover:text-white disabled:opacity-40"
            >
              {s.replace("_", " ")}
            </button>
          ))}
        </div>
        {changeStatus.isError && (
          <p role="alert" className="mt-1 text-red-700">{describeError(changeStatus.error)}</p>
        )}
      </div>
    </section>
  );
}

export default TicketActions;