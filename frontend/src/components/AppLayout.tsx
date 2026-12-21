import { Link, Outlet } from "react-router-dom";
import { useAuth } from "../auth/useAuth";

function AppLayout() {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="flex flex-wrap items-center justify-between gap-2 bg-blue-900 text-white px-6 py-3">
        <nav className="flex items-center gap-4">
          <Link to="/tickets" className="text-xl font-bold">
            HelpDesk Lite
          </Link>
          {user?.role === "admin" && (
            <Link to="/reports/sla" className="underline">
              SLA report
            </Link>
          )}
        </nav>

        <div className="flex items-center gap-4">
          <span>
            {user?.name} ({user?.role})
          </span>
          <button
            onClick={logout}
            className="border border-white rounded px-3 py-1 hover:bg-white hover:text-blue-900"
          >
            Log out
          </button>
        </div>
      </header>

      <Outlet />
    </div>
  );
}

export default AppLayout;