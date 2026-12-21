import { useState, type FormEvent } from "react";
import { Link, Navigate } from "react-router-dom";
import { registerRequest } from "../api";
import { useAuth } from "../auth/useAuth";

function RegisterPage() {
  const { user, isLoading, login } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (isLoading) return <p className="p-6">Loading...</p>;
  if (user) return <Navigate to="/tickets" replace />;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      await registerRequest(name, email, password);
      await login(email, password); // then go straight in
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed");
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
        <h2 className="text-xl font-bold">Create account</h2>

        <label htmlFor="name">Name</label>
        <input
          id="name"
          autoComplete="name"
          required
          minLength={2}
          maxLength={100}
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="border border-gray-300 rounded p-2"
        />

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

        <label htmlFor="password">Password (8 to 72 characters)</label>
        <input
          id="password"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          maxLength={72}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="border border-gray-300 rounded p-2"
        />

        <button
          type="submit"
          disabled={isSubmitting}
          className="bg-blue-900 text-white rounded p-2 mt-2 disabled:opacity-40"
        >
          {isSubmitting ? "Creating account..." : "Register"}
        </button>

        {error && <p role="alert" className="text-red-700">{error}</p>}

        <p className="text-center mt-2">
          Already registered?{" "}
          <Link to="/login" className="text-blue-900 underline">
            Log in
          </Link>
        </p>
      </form>
    </div>
  );
}

export default RegisterPage;