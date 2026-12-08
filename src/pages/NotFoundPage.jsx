import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <section className="card mx-auto my-12 max-w-screen-md p-8 text-center">
      <h1 className="mb-4 text-7xl font-extrabold text-primary-600">404</h1>
      <p className="mb-4 text-3xl font-bold text-gray-900">Halaman Tidak Ditemukan</p>
      <p className="mb-8 text-lg text-gray-500">
        Maaf, alamat yang Anda tuju tidak tersedia atau telah dipindahkan.
      </p>
      <Link to="/" className="btn-primary">Kembali ke Beranda</Link>
    </section>
  );
}
