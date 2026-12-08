import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiRequest } from "../api/client";

export default function RegisterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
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
      await apiRequest("/auth/register", {
        method: "POST",
        body: JSON.stringify(form),
      });
      navigate("/login", {
        state: { message: "Registrasi berhasil. Silakan login dengan akun Anda." },
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="card mx-auto my-10 max-w-md">
      <h1 className="mb-1 text-center text-2xl font-bold text-gray-900">Buat Akun Baru</h1>
      <p className="mb-6 text-center text-sm text-gray-500">
        Daftar untuk meminjam buku di SiPustaka.
      </p>

      {error && (
        <div className="alert-error">
          <b>Error:</b> {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="name" className="label">Nama Lengkap</label>
          <input id="name" name="name" type="text" className="input"
            value={form.name} onChange={handleChange} required />
        </div>
        <div>
          <label htmlFor="email" className="label">Alamat Email</label>
          <input id="email" name="email" type="email" className="input"
            value={form.email} onChange={handleChange} required />
        </div>
        <div>
          <label htmlFor="password" className="label">Kata Sandi (min. 8 karakter)</label>
          <input id="password" name="password" type="password" className="input"
            value={form.password} onChange={handleChange} minLength={8} required />
        </div>
        <button type="submit" disabled={submitting} className="btn-primary w-full">
          {submitting ? "Mendaftarkan akun..." : "Daftar sekarang"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-gray-500">
        Sudah punya akun?{" "}
        <Link to="/login" className="font-medium text-primary-600 hover:underline">
          Login di sini
        </Link>
      </p>
    </section>
  );
}
