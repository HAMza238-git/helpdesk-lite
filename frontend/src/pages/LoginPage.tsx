import { useState, type FormEvent } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../auth/useAuth";

function LoginPage() {
  const { user, isLoading, login } = useAuth();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? "/tickets";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (isLoading) return <p className="p-6">Loading...</p>;
  if (user) return <Navigate to={from} replace />;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      await login(email, password);
      // On success, `user` is set and the redirect above runs.
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
      setIsSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-100 p-4">
      <h1 className="text-3xl font-bold text-blue-900 text-center mt-6">HelpDesk Lite</h1>

      <form
        onSubmit={handleSubmit}
        className="w-full max-w-xs mx-auto mt-10 p-6 flex flex-col gap-2 bg-white border border-gray-300 rounded-lg"
      >
        <h2 className="text-xl font-bold">Log in</h2>

        <label htmlFor="email">Email</label>
        <input
          id="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="border border-gray-300 rounded p-2"
        />

        <label htmlFor="password">Password</label>
        <input
          id="password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="border border-gray-300 rounded p-2"
        />

        <button
          type="submit"
          disabled={isSubmitting}
          className="bg-blue-900 text-white rounded p-2 mt-2 disabled:opacity-40"
        >
          {isSubmitting ? "Logging in..." : "Log in"}
        </button>

        {error && <p role="alert" className="text-red-700">{error}</p>}

        <p className="text-center mt-2">
          No account?{" "}
          <Link to="/register" className="text-blue-900 underline">
            Register
          </Link>
        </p>
      </form>
    </div>
  );
}

export default LoginPage;