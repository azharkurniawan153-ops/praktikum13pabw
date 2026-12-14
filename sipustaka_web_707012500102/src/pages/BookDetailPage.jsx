import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { apiRequest } from "../api/client";
import { useAuth } from "../auth/AuthContext";
import { ErrorAlert, SuccessAlert, Spinner } from "../components/Alert";
import BookCover from "../components/BookCover";

export default function BookDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { token } = useAuth();

  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(location.state?.message || "");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    async function loadBook() {
      try {
        // GET /api/books/{id} bersifat publik
        const data = await apiRequest(`/books/${id}`);
        setBook(data);
      } catch (err) {
        setLoadError(err); // misalnya 404 "Buku tidak ditemukan"
      } finally {
        setLoading(false);
      }
    }

    loadBook();
  }, [id]);

  async function handleBorrow() {
    setError(null);
    setSuccess("");
    setBusy(true);
    try {
      // POST /api/loans: stok berkurang 1, user_id diambil dari token
      await apiRequest("/loans", {
        method: "POST",
        body: JSON.stringify({ book_id: book.id }),
      });
      // Muat ulang buku agar stok yang tampil terbaru
      const fresh = await apiRequest(`/books/${id}`);
      setBook(fresh);
      setSuccess("Buku berhasil dipinjam.");
    } catch (err) {
      setError(err); // 422 stok habis, 401 sesi habis, dll.
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete() {
    const confirmed = window.confirm(
      "Hapus buku ini beserta sampulnya? Tindakan ini tidak dapat dibatalkan.",
    );
    if (!confirmed) return;

    setError(null);
    setSuccess("");
    setBusy(true);
    try {
      await apiRequest(`/books/${id}`, { method: "DELETE" });
      navigate("/", { state: { message: "Buku berhasil dihapus." } });
    } catch (err) {
      setError(err);
      setBusy(false);
    }
  }

  if (loading) return <Spinner text="Memuat buku..." />;

  if (!book) {
    return (
      <div className="card max-w-2xl mx-auto my-12 p-8 text-center">
        <ErrorAlert error={loadError || "Buku tidak ditemukan"} />
        <Link
          to="/"
          className="text-primary-600 dark:text-primary-400 hover:underline font-medium"
        >
          ← Kembali ke daftar buku
        </Link>
      </div>
    );
  }

  return (
    <article className="card max-w-4xl mx-auto p-6 sm:p-8">
      <Link
        to="/"
        className="text-sm font-medium text-gray-500 dark:text-gray-400 hover:text-primary-600"
      >
        ← Kembali ke Semua Buku
      </Link>

      <div className="mt-6 grid gap-8 md:grid-cols-[260px_1fr]">
        <BookCover
          book={book}
          className="w-full h-80 rounded-lg border border-gray-200 dark:border-gray-700"
        />

        <div>
          <h1 className="text-3xl font-extrabold leading-tight text-gray-900 dark:text-white">
            {book.judul}
          </h1>

          <dl className="mt-5 grid grid-cols-[110px_1fr] gap-y-2 text-sm">
            <dt className="text-gray-500 dark:text-gray-400">Penulis</dt>
            <dd className="text-gray-900 dark:text-white">{book.penulis}</dd>
            <dt className="text-gray-500 dark:text-gray-400">Penerbit</dt>
            <dd className="text-gray-900 dark:text-white">{book.penerbit}</dd>
            <dt className="text-gray-500 dark:text-gray-400">Tahun terbit</dt>
            <dd className="text-gray-900 dark:text-white">{book.tahun_terbit}</dd>
            <dt className="text-gray-500 dark:text-gray-400">Stok</dt>
            <dd>
              <span
                className={`text-xs font-medium px-2.5 py-0.5 rounded-sm ${
                  book.stok > 0
                    ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300"
                    : "bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300"
                }`}
              >
                {book.stok > 0 ? `${book.stok} tersedia` : "Habis"}
              </span>
            </dd>
          </dl>

          <div className="mt-6">
            <SuccessAlert>
              {success}
              {success === "Buku berhasil dipinjam." && (
                <>
                  {" "}
                  <Link to="/loans" className="font-semibold underline">
                    Lihat peminjaman saya
                  </Link>
                </>
              )}
            </SuccessAlert>
            <ErrorAlert error={error} />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {token ? (
              <>
                <button
                  onClick={handleBorrow}
                  disabled={busy || book.stok < 1}
                  className="btn-success"
                >
                  {book.stok < 1 ? "Stok habis" : "Pinjam Buku"}
                </button>
                {/* Ubah & hapus hanya tampil setelah login */}
                <Link to={`/books/${book.id}/edit`} className="btn-secondary">
                  Edit Buku
                </Link>
                <button
                  onClick={handleDelete}
                  disabled={busy}
                  className="btn-danger"
                >
                  Hapus Buku
                </button>
              </>
            ) : (
              <Link
                to="/login"
                state={{ from: `/books/${book.id}` }}
                className="btn-primary"
              >
                Login untuk meminjam atau mengelola buku
              </Link>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
