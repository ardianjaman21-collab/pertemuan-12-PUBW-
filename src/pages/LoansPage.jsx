import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { apiRequest } from "../api/client";

export default function LoansPage() {
  const location = useLocation();
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadLoans() {
      try {
        const data = await apiRequest("/loans");
        setLoans(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    loadLoans();
  }, []);

  async function handleReturn(loan) {
    setError("");
    setBusyId(loan.id);
    try {
      const updated = await apiRequest(`/loans/${loan.id}`, {
        method: "PATCH",
        body: JSON.stringify({ status: "Dikembalikan" }),
      });
      setLoans((current) => current.map((l) => (l.id === loan.id ? updated : l)));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(loan) {
    if (!window.confirm("Hapus data peminjaman ini?")) return;
    setError("");
    setBusyId(loan.id);
    try {
      await apiRequest(`/loans/${loan.id}`, { method: "DELETE" });
      setLoans((current) => current.filter((l) => l.id !== loan.id));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <section>
      <h1 className="mb-6 text-3xl font-extrabold text-gray-900">Peminjaman Saya</h1>

      {location.state?.message && (
        <div className="alert-success">{location.state.message}</div>
      )}
      {error && (
        <div className="alert-error">
          <b>Error:</b> {error}
        </div>
      )}

      {loading ? (
        <p className="py-10 text-center text-gray-500">Memuat data peminjaman...</p>
      ) : loans.length === 0 ? (
        <div className="card text-center">
          <p className="text-gray-500">Anda belum meminjam buku.</p>
          <Link to="/" className="btn-primary mt-4">Lihat Daftar Buku</Link>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-100 text-gray-700">
              <tr>
                <th className="px-4 py-3">Judul Buku</th>
                <th className="px-4 py-3">Tanggal Pinjam</th>
                <th className="px-4 py-3">Tanggal Kembali</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loans.map((loan) => (
                <tr key={loan.id} className="border-t border-gray-100">
                  <td className="px-4 py-3 font-medium text-gray-900">
                    <Link to={`/books/${loan.book_id}`} className="hover:text-primary-600">
                      {loan.book?.judul || `Buku #${loan.book_id}`}
                    </Link>
                  </td>
                  <td className="px-4 py-3">{loan.tanggal_pinjam}</td>
                  <td className="px-4 py-3">{loan.tanggal_kembali || "-"}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        loan.status === "Dipinjam"
                          ? "bg-amber-100 text-amber-800"
                          : "bg-emerald-100 text-emerald-800"
                      }`}
                    >
                      {loan.status}
                    </span>
                  </td>
                  <td className="flex gap-2 px-4 py-3">
                    {loan.status === "Dipinjam" && (
                      <button onClick={() => handleReturn(loan)}
                        disabled={busyId === loan.id} className="btn-primary">
                        Kembalikan
                      </button>
                    )}
                    <button onClick={() => handleDelete(loan)}
                      disabled={busyId === loan.id} className="btn-danger">
                      Hapus
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
