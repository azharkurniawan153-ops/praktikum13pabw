import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { apiRequest } from "../api/client";
import { ErrorAlert, SuccessAlert, Spinner } from "../components/Alert";
import BookCover from "../components/BookCover";
import StatusBadge from "../components/StatusBadge";
import { formatDate } from "../lib/format";

// Halaman ini juga dipakai untuk menguji 403:
// buka /loans/{id peminjaman milik akun lain} -> Laravel membalas 403.
export default function LoanDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loan, setLoan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    async function loadLoan() {
      try {
        const data = await apiRequest(`/loans/${id}`);
        setLoan(data);
      } catch (err) {
        setLoadError(err); // 403 / 404 dari Laravel
      } finally {
        setLoading(false);
      }
    }

    loadLoan();
  }, [id]);

  async function handleReturn() {
    setError(null);
    setSuccess("");
    setBusy(true);
    try {
      const updated = await apiRequest(`/loans/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ status: "Dikembalikan" }),
      });
      setLoan(updated);
      setSuccess("Buku berhasil ditandai dikembalikan.");
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete() {
    const confirmed = window.confirm(
      "Hapus data peminjaman ini? Tindakan ini tidak dapat dibatalkan.",
    );
    if (!confirmed) return;

    setError(null);
    setBusy(true);
    try {
      await apiRequest(`/loans/${id}`, { method: "DELETE" });
      navigate("/loans");
    } catch (err) {
      setError(err);
      setBusy(false);
    }
  }

  if (loading) return <Spinner text="Memuat peminjaman..." />;

  if (!loan) {
    return (
      <div className="card max-w-2xl mx-auto my-12 p-8 text-center">
        <ErrorAlert error={loadError || "Peminjaman tidak ditemukan"} />
        <Link
          to="/loans"
          className="text-primary-600 dark:text-primary-400 hover:underline font-medium"
        >
          ← Kembali ke peminjaman saya
        </Link>
      </div>
    );
  }

  return (
    <article className="card max-w-3xl mx-auto p-6 sm:p-8">
      <Link
        to="/loans"
        className="text-sm font-medium text-gray-500 dark:text-gray-400 hover:text-primary-600"
      >
        ← Kembali ke Peminjaman Saya
      </Link>

      <div className="mt-6 flex flex-col gap-6 sm:flex-row">
        {loan.book && (
          <BookCover
            book={loan.book}
            className="w-40 h-56 rounded-lg shrink-0 border border-gray-200 dark:border-gray-700"
          />
        )}
        <div className="flex-1">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white">
              {loan.book?.judul ?? `Buku #${loan.book_id}`}
            </h1>
            <StatusBadge status={loan.status} />
          </div>
          <p className="text-gray-600 dark:text-gray-300">{loan.book?.penulis}</p>

          <dl className="mt-5 grid grid-cols-[150px_1fr] gap-y-2 text-sm">
            <dt className="text-gray-500 dark:text-gray-400">ID peminjaman</dt>
            <dd className="text-gray-900 dark:text-white">#{loan.id}</dd>
            <dt className="text-gray-500 dark:text-gray-400">Tanggal pinjam</dt>
            <dd className="text-gray-900 dark:text-white">
              {formatDate(loan.tanggal_pinjam)}
            </dd>
            <dt className="text-gray-500 dark:text-gray-400">Tanggal kembali</dt>
            <dd className="text-gray-900 dark:text-white">
              {formatDate(loan.tanggal_kembali)}
            </dd>
          </dl>

          <div className="mt-6">
            <SuccessAlert>{success}</SuccessAlert>
            <ErrorAlert error={error} />
          </div>

          <div className="flex flex-wrap gap-3">
            {loan.status === "Dipinjam" && (
              <button onClick={handleReturn} disabled={busy} className="btn-success">
                Tandai Dikembalikan
              </button>
            )}
            <button onClick={handleDelete} disabled={busy} className="btn-danger">
              Hapus Peminjaman
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
