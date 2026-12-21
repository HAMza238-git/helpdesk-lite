import { useQuery } from "@tanstack/react-query";
import { Link, useLocation, useParams } from "react-router-dom";
import { fetchTicket } from "../api";
import CommentForm from "../components/CommentForm";
import ErrorMessage from "../components/ErrorMessage";
import Loading from "../components/Loading";
import TicketActions from "../components/TicketActions";

function formatDate(value: string | null) {
  return value ? new Date(value).toLocaleString() : "-";
}

function TicketDetailPage() {
  const { id } = useParams();
  const location = useLocation();
  const ticketId = Number(id);
  const isValidId = Number.isInteger(ticketId) && ticketId >= 1;

  // The list page sends its filters and page number along when you open a ticket.
  const from = (location.state as { from?: string } | null)?.from;
  const listPath = `/tickets${from?.startsWith("?") ? from : ""}`;

  const { data: ticket, isPending, isError, error, refetch } = useQuery({
    queryKey: ["ticket", ticketId],
    queryFn: () => fetchTicket(ticketId),
    enabled: isValidId,
  });

  const backLink = (
    <Link to={listPath} className="text-blue-900 underline">
      Back to tickets
    </Link>
  );

  if (!isValidId) {
    return (
      <div className="p-6">
        <p className="mb-2">Invalid ticket id.</p>
        {backLink}
      </div>
    );
  }

  return (
    <div className="p-6">
      {backLink}

      {isPending && <Loading label="Loading ticket..." />}

      {isError && (
        <ErrorMessage
          error={error}
          overrides={{
            403: "You don't have permission to view this ticket.",
            404: "Ticket not found.",
          }}
          onRetry={() => refetch()}
        />
      )}

      {ticket && (
        <article className="mt-4 bg-white border border-gray-300 rounded-lg p-6">
          <h1 className="text-3xl font-bold text-blue-900">
            #{ticket.id} {ticket.title}
          </h1>

          <p className="mt-4 whitespace-pre-wrap">{ticket.description}</p>

          <dl className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div><dt className="font-bold">Status</dt><dd>{ticket.status.replace("_", " ")}</dd></div>
            <div><dt className="font-bold">Priority</dt><dd>{ticket.priority}</dd></div>
            <div><dt className="font-bold">Category</dt><dd>{ticket.category}</dd></div>
            <div><dt className="font-bold">Assigned to</dt><dd>{ticket.assigned_to ?? "Unassigned"}</dd></div>
            <div><dt className="font-bold">Created</dt><dd>{formatDate(ticket.created_at)}</dd></div>
            <div><dt className="font-bold">Due</dt><dd>{formatDate(ticket.due_at)}</dd></div>
            <div><dt className="font-bold">Resolved</dt><dd>{formatDate(ticket.resolved_at)}</dd></div>
          </dl>

          <TicketActions ticket={ticket} />

          <h2 className="mt-8 mb-2 text-xl font-bold">Comments ({ticket.comments.length})</h2>

          {ticket.comments.length === 0 ? (
            <p>No comments yet.</p>
          ) : (
            <ul className="flex flex-col gap-3">
              {ticket.comments.map((comment) => (
                <li key={comment.id} className="border border-gray-200 rounded p-3">
                  <p className="whitespace-pre-wrap">{comment.body}</p>
                  <p className="mt-1 text-sm text-gray-600">
                    User #{comment.author_id} · {formatDate(comment.created_at)}
                    {comment.is_internal && " · Internal note"}
                  </p>
                </li>
              ))}
            </ul>
          )}

          <CommentForm ticketId={ticket.id} />
        </article>
      )}
    </div>
  );
}

export default TicketDetailPage;