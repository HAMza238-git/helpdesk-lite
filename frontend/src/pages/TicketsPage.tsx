import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Link, useSearchParams } from "react-router-dom";
import { fetchTickets } from "../api";
import EmptyState from "../components/EmptyState";
import ErrorMessage from "../components/ErrorMessage";
import Loading from "../components/Loading";
import Pagination from "../components/Pagination";
import TicketFilters from "../components/TicketFilters";
import TicketList from "../components/TicketList";
import { parsePage, parsePriority, parseStatus } from "../constants";

const PAGE_SIZE = 10;

function TicketsPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const page = parsePage(searchParams.get("page"));
  const status = parseStatus(searchParams.get("status"));
  const priority = parsePriority(searchParams.get("priority"));
  const hasFilters = status !== "all" || priority !== "all";

  const { data, isPending, isError, error, isPlaceholderData, refetch } = useQuery({
    queryKey: ["tickets", page, PAGE_SIZE, status, priority],
    queryFn: () => fetchTickets({ page, pageSize: PAGE_SIZE, status, priority }),
    placeholderData: keepPreviousData,
  });

  function changeFilter(key: "status" | "priority", value: string) {
    const params = new URLSearchParams(searchParams);
    if (value === "all") {
      params.delete(key);
    } else {
      params.set(key, value);
    }
    params.delete("page"); // a new filter always starts at page 1
    setSearchParams(params);
  }

  function goToPage(newPage: number) {
    const params = new URLSearchParams(searchParams);
    if (newPage <= 1) {
      params.delete("page");
    } else {
      params.set("page", String(newPage));
    }
    setSearchParams(params);
  }

  function renderEmpty() {
    if (page > 1) {
      return (
        <EmptyState title="This page is empty" description="There are no tickets this far down.">
          <button
            onClick={() => goToPage(1)}
            className="bg-blue-900 text-white rounded px-3 py-2"
          >
            Go to page 1
          </button>
        </EmptyState>
      );
    }

    if (hasFilters) {
      return (
        <EmptyState
          title="No tickets match these filters"
          description="Try a different status or priority."
        >
          <button
            onClick={() => setSearchParams({})}
            className="bg-blue-900 text-white rounded px-3 py-2"
          >
            Clear filters
          </button>
        </EmptyState>
      );
    }

    return (
      <EmptyState title="No tickets yet" description="Tickets you can see will appear here.">
        <Link to="/tickets/new" className="bg-blue-900 text-white rounded px-3 py-2">
          Create a ticket
        </Link>
      </EmptyState>
    );
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-3xl font-bold text-blue-900">Tickets</h1>
        <Link to="/tickets/new" className="bg-blue-900 text-white rounded px-3 py-2">
          Create ticket
        </Link>
      </div>

      <TicketFilters
        status={status}
        priority={priority}
        onStatusChange={(value) => changeFilter("status", value)}
        onPriorityChange={(value) => changeFilter("priority", value)}
      />

      {isPending && <Loading label="Loading tickets..." />}
      {isError && <ErrorMessage error={error} onRetry={() => refetch()} />}

      {data &&
        (data.tickets.length === 0 ? (
          renderEmpty()
        ) : (
          <>
            <div className={isPlaceholderData ? "opacity-60 transition-opacity" : ""}>
              <TicketList tickets={data.tickets} />
            </div>
            <Pagination
              page={page}
              pageSize={PAGE_SIZE}
              totalCount={data.total_count}
              hasNext={data.has_next}
              isBusy={isPlaceholderData}
              onPageChange={goToPage}
            />
          </>
        ))}
    </div>
  );
}

export default TicketsPage;