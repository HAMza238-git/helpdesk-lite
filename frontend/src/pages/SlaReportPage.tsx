import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { fetchSlaReport } from "../api";
import EmptyState from "../components/EmptyState";
import ErrorMessage from "../components/ErrorMessage";
import Loading from "../components/Loading";

function SlaReportPage() {
  const { data, isPending, isError, error, refetch } = useQuery({
    queryKey: ["sla-report"],
    queryFn: fetchSlaReport,
  });

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold text-blue-900 mb-4">SLA report</h1>

      {isPending && <Loading label="Loading report..." />}
      {isError && (
        <ErrorMessage
          error={error}
          overrides={{ 403: "Only admins can view this report." }}
          onRetry={() => refetch()}
        />
      )}

      {data &&
        (data.length === 0 ? (
          <EmptyState
            title="Nothing to report"
            description="No tickets are in the report right now."
          />
        ) : (
          <div className="overflow-x-auto bg-white border border-gray-300 rounded-lg">
            <table className="w-full text-left">
              <thead className="bg-gray-100">
                <tr>
                  <th className="p-3">Ticket</th>
                  <th className="p-3">Title</th>
                  <th className="p-3">Priority</th>
                  <th className="p-3">Due</th>
                  <th className="p-3">Hours overdue</th>
                  <th className="p-3">Assigned to</th>
                </tr>
              </thead>
              <tbody>
                {data.map((item) => (
                  <tr key={item.ticket_id} className="border-t border-gray-200">
                    <td className="p-3">
                      <Link to={`/tickets/${item.ticket_id}`} className="text-blue-900 underline">
                        #{item.ticket_id}
                      </Link>
                    </td>
                    <td className="p-3">{item.title}</td>
                    <td className="p-3">{item.priority}</td>
                    <td className="p-3">{new Date(item.due_at).toLocaleString()}</td>
                    <td className="p-3">{item.hours_overdue.toFixed(1)}</td>
                    <td className="p-3">{item.assigned_to ?? "Unassigned"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
    </div>
  );
}

export default SlaReportPage;