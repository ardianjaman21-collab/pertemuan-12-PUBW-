import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { apiRequest } from "../api/client";

export default function BookFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [form, setForm] = useState({
    judul: "",
    penulis: "",
    penerbit: "",
    tahun_terbit: "",
    stok: "",
  });
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [currentCover, setCurrentCover] = useState("");
  const [removeCover, setRemoveCover] = useState(false);
  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isEdit) return;
    async function loadBook() {
      try {
        const data = await apiRequest(`/books/${id}`);
        setForm({
          judul: data.judul,
          penulis: data.penulis,
          penerbit: data.penerbit,
          tahun_terbit: data.tahun_terbit,
          stok: data.stok,
        });
        setCurrentCover(data.cover_url || "");
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    loadBook();
  }, [id, isEdit]);

  useEffect(() => {
    if (!file) {
      setPreview("");
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  function handleChange(event) {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  }

  function handleFileChange(event) {
    const selected = event.target.files[0] || null;
    setFile(selected);
    if (selected) setRemoveCover(false);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    const formData = new FormData();
    Object.entries(form).forEach(([key, value]) => formData.append(key, value));
    if (file) formData.append("cover", file);

    if (isEdit) {
      formData.append("_method", "PATCH");
      if (!file && removeCover) formData.append("remove_cover", "1");
    }

    try {
      const data = await apiRequest(isEdit ? `/books/${id}` : "/books", {
        method: "POST",
        body: formData,
      });
      navigate(`/books/${data.id ?? id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return <p className="py-10 text-center text-gray-500">Memuat form...</p>;
  }

  const shownCover = preview || (!removeCover && currentCover ? currentCover : "");

  return (
    <section className="card mx-auto max-w-2xl">
      <Link
        to={isEdit ? `/books/${id}` : "/"}
        className="text-sm text-gray-500 hover:text-primary-600"
      >
        ← Batal dan kembali
      </Link>
      <h1 className="mt-3 mb-6 text-2xl font-bold text-gray-900">
        {isEdit ? "Edit Buku" : "Tambah Buku Baru"}
      </h1>

      {error && (
        <div className="alert-error">
          <b>Error:</b> {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label htmlFor="judul" className="label">Judul Buku</label>
          <input id="judul" name="judul" className="input" maxLength={200}
            value={form.judul} onChange={handleChange} />
        </div>
        <div>
          <label htmlFor="penulis" className="label">Penulis</label>
          <input id="penulis" name="penulis" className="input" maxLength={150}
            value={form.penulis} onChange={handleChange} />
        </div>
        <div>
          <label htmlFor="penerbit" className="label">Penerbit</label>
          <input id="penerbit" name="penerbit" className="input" maxLength={150}
            value={form.penerbit} onChange={handleChange} />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="tahun_terbit" className="label">Tahun Terbit</label>
            <input id="tahun_terbit" name="tahun_terbit" className="input"
              value={form.tahun_terbit} onChange={handleChange} />
          </div>
          <div>
            <label htmlFor="stok" className="label">Stok</label>
            <input id="stok" name="stok" className="input"
              value={form.stok} onChange={handleChange} />
          </div>
        </div>

        <div>
          <label htmlFor="cover" className="label">
            Sampul (opsional, jpg/jpeg/png, maks. 2 MB)
          </label>
          <input id="cover" name="cover" type="file" className="input"
            accept=".jpg,.jpeg,.png" onChange={handleFileChange} />

          {shownCover && (
            <img src={shownCover} alt="Pratinjau sampul"
              className="mt-3 h-48 rounded-lg border border-gray-200 object-cover" />
          )}

          {isEdit && currentCover && !file && (
            <label className="mt-3 flex items-center gap-2 text-sm text-gray-700">
              <input type="checkbox" checked={removeCover}
                onChange={(e) => setRemoveCover(e.target.checked)} />
              Hapus sampul saat ini
            </label>
          )}
        </div>

        <button type="submit" disabled={submitting} className="btn-primary w-full">
          {submitting ? "Menyimpan..." : isEdit ? "Simpan Perubahan" : "Simpan Buku"}
        </button>
      </form>
    </section>
  );
}
