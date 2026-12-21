import { Link, Outlet } from "react-router-dom";
import { useAuth } from "../auth/useAuth";
import type { Role } from "../types";

function RequireRole({ roles }: { roles: Role[] }) {
  const { user } = useAuth();

  if (!user || !roles.includes(user.role)) {
    return (
      <div className="p-6">
        <p className="mb-2">You don't have access to this page.</p>
        <Link to="/tickets" className="text-blue-900 underline">
          Back to tickets
        </Link>
      </div>
    );
  }

  return <Outlet />;
}

export default RequireRole;