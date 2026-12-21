interface PaginationProps {
  page: number;
  pageSize: number;
  totalCount: number;
  hasNext: boolean;
  isBusy: boolean;
  onPageChange: (page: number) => void;
}

function Pagination({
  page,
  pageSize,
  totalCount,
  hasNext,
  isBusy,
  onPageChange,
}: PaginationProps) {
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));

  return (
    <nav className="flex items-center justify-center gap-4 mt-6" aria-label="Pagination">
      <button
        disabled={page === 1 || isBusy}
        onClick={() => onPageChange(page - 1)}
        className="bg-blue-900 text-white rounded px-3 py-2 disabled:opacity-40"
      >
        Previous
      </button>

      <span>
        Page {page} of {totalPages}
      </span>

      <button
        disabled={!hasNext || isBusy}
        onClick={() => onPageChange(page + 1)}
        className="bg-blue-900 text-white rounded px-3 py-2 disabled:opacity-40"
      >
        Next
      </button>
    </nav>
  );
}

export default Pagination;