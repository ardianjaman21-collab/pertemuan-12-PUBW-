import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { apiRequest } from "../api/client";
import { useAuth } from "../auth/AuthContext";

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function handleChange(event) {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const data = await apiRequest("/auth/login", {
        method: "POST",
        body: JSON.stringify(form),
      });
      login(data.access_token, data.user);
      navigate(location.state?.from || "/", { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="card mx-auto my-10 max-w-md">
      <h1 className="mb-1 text-center text-2xl font-bold text-gray-900">Login ke Akun Anda</h1>
      <p className="mb-6 text-center text-sm text-gray-500">
        Masuk untuk meminjam dan mengelola buku.
      </p>

      {location.state?.message && (
        <div className="alert-success">{location.state.message}</div>
      )}
      {error && (
        <div className="alert-error">
          <b>Error:</b> {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="email" className="label">Alamat Email</label>
          <input id="email" name="email" type="email" className="input"
            value={form.email} onChange={handleChange} required />
        </div>
        <div>
          <label htmlFor="password" className="label">Kata Sandi</label>
          <input id="password" name="password" type="password" className="input"
            value={form.password} onChange={handleChange} required />
        </div>
        <button type="submit" disabled={submitting} className="btn-primary w-full">
          {submitting ? "Memeriksa data..." : "Masuk sekarang"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-gray-500">
        Belum punya akun?{" "}
        <Link to="/register" className="font-medium text-primary-600 hover:underline">
          Daftar di sini
        </Link>
      </p>
    </section>
  );
}
