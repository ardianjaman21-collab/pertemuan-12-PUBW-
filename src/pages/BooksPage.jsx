import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest, coverSrc } from "../api/client";
import { useAuth } from "../auth/AuthContext";

export default function BooksPage() {
  const { token } = useAuth();
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadBooks() {
      try {
        const data = await apiRequest("/books");
        setBooks(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    loadBooks();
  }, []);

  return (
    <section>
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-extrabold text-gray-900">Koleksi Buku SiPustaka</h1>
        <p className="mt-2 text-gray-500">
          Daftar buku perpustakaan kampus yang diambil langsung dari REST API Laravel.
        </p>
        {token && (
          <Link to="/books/new" className="btn-primary mt-4">
            + Tambah Buku
          </Link>
        )}
      </div>

      {error && (
        <div className="alert-error">
          <b>Error:</b> {error}
        </div>
      )}

      {loading ? (
        <p className="py-10 text-center text-gray-500">Memuat data buku...</p>
      ) : books.length === 0 ? (
        <p className="py-10 text-center text-gray-500">Belum ada buku.</p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {books.map((book) => (
            <article key={book.id} className="card flex flex-col p-4">
              {coverSrc(book) ? (
                <img
                  src={coverSrc(book)}
                  alt={`Sampul ${book.judul}`}
                  className="mb-4 h-56 w-full rounded-lg border border-gray-200 object-cover"
                />
              ) : (
                <div className="mb-4 flex h-56 w-full items-center justify-center rounded-lg bg-gray-100 text-sm text-gray-400">
                  Tanpa sampul
                </div>
              )}
              <h2 className="text-lg font-bold text-gray-900">
                <Link to={`/books/${book.id}`} className="hover:text-primary-600">
                  {book.judul}
                </Link>
              </h2>
              <p className="text-sm text-gray-600">{book.penulis}</p>
              <p className="text-xs text-gray-500">
                {book.penerbit} · {book.tahun_terbit}
              </p>
              <p className="mt-2 text-sm font-medium">
                Stok:{" "}
                <span className={book.stok > 0 ? "text-emerald-600" : "text-red-600"}>
                  {book.stok}
                </span>
              </p>
              <Link to={`/books/${book.id}`} className="btn-outline mt-4">
                Lihat Detail
              </Link>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
