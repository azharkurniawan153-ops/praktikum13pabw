import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { apiRequest } from "../api/client";
import { ErrorAlert, Spinner } from "../components/Alert";
import BookCover from "../components/BookCover";

// Sama dengan aturan Laravel: mimes jpg,jpeg,png dan max:2048 (2 MB)
const MAX_FILE_SIZE = 2 * 1024 * 1024;
const ALLOWED_EXT = /\.(jpe?g|png)$/i;

// true  = file diperiksa dulu di frontend (lebih hemat request)
// false = file langsung dikirim sehingga pesan 422 dari Laravel yang tampil
//         (berguna untuk screenshot pengujian "terlalu besar" & "format salah")
const VALIDASI_FILE_DI_FRONTEND = true;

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
  const [currentBook, setCurrentBook] = useState(null); // buku lama (mode edit)
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [removeCover, setRemoveCover] = useState(false);
  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  // Mode edit: ambil data buku terlebih dahulu
  useEffect(() => {
    if (!isEdit) return;

    async function loadBook() {
      try {
        const data = await apiRequest(`/books/${id}`);
        setCurrentBook(data);
        setForm({
          judul: data.judul,
          penulis: data.penulis,
          penerbit: data.penerbit,
          tahun_terbit: String(data.tahun_terbit),
          stok: String(data.stok),
        });
      } catch (err) {
        setError(err);
      } finally {
        setLoading(false);
      }
    }

    loadBook();
  }, [id, isEdit]);

  // Pratinjau sampul yang baru dipilih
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

    if (selected && VALIDASI_FILE_DI_FRONTEND) {
      if (!ALLOWED_EXT.test(selected.name)) {
        setError("Sampul harus berformat jpg, jpeg, atau png.");
        event.target.value = "";
        setFile(null);
        return;
      }
      if (selected.size > MAX_FILE_SIZE) {
        setError("Ukuran sampul maksimal 2 MB.");
        event.target.value = "";
        setFile(null);
        return;
      }
    }

    setError(null);
    setFile(selected);
    if (selected) setRemoveCover(false);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);

    // multipart/form-data agar sampul dapat ikut diunggah
    const formData = new FormData();
    Object.entries(form).forEach(([key, value]) => formData.append(key, value));
    if (file) formData.append("cover", file); // nama field harus "cover"

    if (isEdit) {
      // Method spoofing: PHP hanya membaca file pada request POST
      formData.append("_method", "PATCH");
      if (!file && removeCover) formData.append("remove_cover", "1");
    }

    try {
      const data = await apiRequest(isEdit ? `/books/${id}` : "/books", {
        method: "POST",
        body: formData,
      });
      navigate(`/books/${data.id ?? id}`, {
        state: {
          message: isEdit
            ? "Perubahan buku berhasil disimpan."
            : "Buku baru berhasil ditambahkan.",
        },
      });
    } catch (err) {
      setError(err); // 422: pesan validasi Form Request Laravel
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <Spinner text="Memuat form..." />;

  // Sampul yang ditampilkan: pilihan baru > sampul lama (kecuali akan dihapus)
  const showOldCover = isEdit && currentBook?.cover_url && !file && !removeCover;

  return (
    <section className="card max-w-2xl mx-auto my-6 p-6 sm:p-8">
      <Link
        to={isEdit ? `/books/${id}` : "/"}
        className="text-sm font-medium text-gray-500 dark:text-gray-400 hover:text-primary-600"
      >
        ← Batal & Kembali
      </Link>
      <h1 className="mt-3 text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
        {isEdit ? "Edit Buku" : "Tambah Buku Baru"}
      </h1>
      <p className="mt-1 mb-6 text-sm text-gray-500 dark:text-gray-400">
        {isEdit
          ? "Perbarui data buku dan sampulnya."
          : "Tambahkan buku baru ke koleksi SiPustaka."}
      </p>

      <ErrorAlert error={error} />

      {isEdit && !currentBook ? (
        <Link to="/" className="btn-primary">
          Kembali ke daftar buku
        </Link>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          <div>
            <label htmlFor="judul" className="label">
              Judul Buku
            </label>
            <input
              id="judul"
              name="judul"
              value={form.judul}
              onChange={handleChange}
              className="input"
              placeholder="Laskar Pelangi"
              required
            />
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="penulis" className="label">
                Penulis
              </label>
              <input
                id="penulis"
                name="penulis"
                value={form.penulis}
                onChange={handleChange}
                className="input"
                placeholder="Andrea Hirata"
                required
              />
            </div>
            <div>
              <label htmlFor="penerbit" className="label">
                Penerbit
              </label>
              <input
                id="penerbit"
                name="penerbit"
                value={form.penerbit}
                onChange={handleChange}
                className="input"
                placeholder="Bentang Pustaka"
                required
              />
            </div>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="tahun_terbit" className="label">
                Tahun Terbit
              </label>
              <input
                id="tahun_terbit"
                name="tahun_terbit"
                inputMode="numeric"
                value={form.tahun_terbit}
                onChange={handleChange}
                className="input"
                placeholder="2005"
                required
              />
            </div>
            <div>
              <label htmlFor="stok" className="label">
                Stok
              </label>
              <input
                id="stok"
                name="stok"
                inputMode="numeric"
                value={form.stok}
                onChange={handleChange}
                className="input"
                placeholder="5"
                required
              />
            </div>
          </div>

          <div>
            <label htmlFor="cover" className="label">
              Sampul (opsional · jpg, jpeg, png · maks. 2 MB)
            </label>
            <input
              id="cover"
              name="cover"
              type="file"
              accept=".jpg,.jpeg,.png"
              onChange={handleFileChange}
              className="input"
            />

            {(preview || showOldCover) && (
              <div className="mt-3">
                <p className="mb-1 text-xs text-gray-500 dark:text-gray-400">
                  {preview ? "Pratinjau sampul baru:" : "Sampul saat ini:"}
                </p>
                {preview ? (
                  <img
                    src={preview}
                    alt="Pratinjau sampul"
                    className="h-48 rounded-lg border border-gray-200 dark:border-gray-700 object-cover"
                  />
                ) : (
                  <BookCover
                    book={currentBook}
                    className="h-48 w-36 rounded-lg border border-gray-200 dark:border-gray-700"
                  />
                )}
              </div>
            )}

            {isEdit && currentBook?.cover_url && !file && (
              <label className="mt-3 flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                <input
                  type="checkbox"
                  checked={removeCover}
                  onChange={(e) => setRemoveCover(e.target.checked)}
                />
                Hapus sampul saat ini
              </label>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn-primary w-full !py-3"
          >
            {submitting
              ? "Menyimpan..."
              : isEdit
                ? "Simpan Perubahan"
                : "Simpan Buku"}
          </button>
        </form>
      )}
    </section>
  );
}
