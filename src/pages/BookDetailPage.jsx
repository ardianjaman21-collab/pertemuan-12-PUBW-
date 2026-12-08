import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { apiRequest, coverSrc } from "../api/client";
import { useAuth } from "../auth/AuthContext";

export default function BookDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token } = useAuth();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadBook() {
      try {
        const data = await apiRequest(`/books/${id}`);
        setBook(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    loadBook();
  }, [id]);

  // Pinjam buku: POST /loans dengan tanggal hari ini (format Y-m-d)
  async function handleBorrow() {
    setError("");
    setBusy(true);
    try {
      await apiRequest("/loans", {
        method: "POST",
        body: JSON.stringify({
          book_id: book.id,
          tanggal_pinjam: new Date().toLocaleDateString("en-CA"),
        }),
      });
      navigate("/loans", { state: { message: "Buku berhasil dipinjam." } });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete() {
    const confirmed = window.confirm(
      "Hapus buku ini beserta sampulnya? Tindakan ini tidak dapat dibatalkan.",
    );
    if (!confirmed) return;

    setError("");
    setBusy(true);
    try {
      await apiRequest(`/books/${id}`, { method: "DELETE" });
      navigate("/");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return <p className="py-10 text-center text-gray-500">Memuat buku...</p>;
  }

  if (!book) {
    return (
      <div className="card mx-auto max-w-xl text-center">
        <div className="alert-error">{error || "Buku tidak ditemukan"}</div>
        <Link to="/" className="font-medium text-primary-600 hover:underline">
          ← Kembali ke daftar buku
        </Link>
      </div>
    );
  }

  return (
    <article className="card mx-auto max-w-3xl">
      <Link to="/" className="text-sm text-gray-500 hover:text-primary-600">
        ← Kembali ke semua buku
      </Link>

      {error && <div className="alert-error mt-4">{error}</div>}

      <div className="mt-6 flex flex-col gap-6 sm:flex-row">
        {coverSrc(book) ? (
          <img
            src={coverSrc(book)}
            alt={`Sampul ${book.judul}`}
            className="h-72 w-52 rounded-lg border border-gray-200 object-cover"
          />
        ) : (
          <div className="flex h-72 w-52 items-center justify-center rounded-lg bg-gray-100 text-sm text-gray-400">
            Tanpa sampul
          </div>
        )}

        <div className="flex-1">
          <h1 className="text-3xl font-extrabold text-gray-900">{book.judul}</h1>
          <dl className="mt-4 space-y-2 text-sm text-gray-700">
            <div><dt className="inline font-semibold">Penulis: </dt><dd className="inline">{book.penulis}</dd></div>
            <div><dt className="inline font-semibold">Penerbit: </dt><dd className="inline">{book.penerbit}</dd></div>
            <div><dt className="inline font-semibold">Tahun terbit: </dt><dd className="inline">{book.tahun_terbit}</dd></div>
            <div><dt className="inline font-semibold">Stok: </dt><dd className="inline">{book.stok}</dd></div>
          </dl>

          <div className="mt-6 flex flex-wrap gap-3">
            {token ? (
              <>
                <button onClick={handleBorrow} disabled={busy || book.stok < 1} className="btn-primary">
                  {book.stok < 1 ? "Stok habis" : busy ? "Memproses..." : "Pinjam Buku"}
                </button>
                <Link to={`/books/${id}/edit`} className="btn-outline">Edit Buku</Link>
                <button onClick={handleDelete} disabled={busy} className="btn-danger">Hapus Buku</button>
              </>
            ) : (
              <Link to="/login" state={{ from: `/books/${id}` }} className="btn-primary">
                Login untuk meminjam
              </Link>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
