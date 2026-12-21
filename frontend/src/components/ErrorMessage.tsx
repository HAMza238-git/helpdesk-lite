import { ApiError } from "../api";
import { describeError } from "../errors";

interface ErrorMessageProps {
  error: unknown;
  overrides?: Partial<Record<number, string>>;
  onRetry?: () => void;
}

function ErrorMessage({ error, overrides, onRetry }: ErrorMessageProps) {
  // Retrying a 403 or 404 changes nothing, so the button is only for server and network problems.
  const isClientError =
    error instanceof ApiError && error.status >= 400 && error.status < 500;

  return (
    <div role="alert" className="mt-4 bg-red-50 border border-red-300 text-red-800 rounded p-4">
      <p>{describeError(error, overrides)}</p>
      {onRetry && !isClientError && (
        <button
          onClick={onRetry}
          className="mt-2 border border-red-800 rounded px-3 py-1 hover:bg-red-800 hover:text-white"
        >
          Try again
        </button>
      )}
    </div>
  );
}

export default ErrorMessage;