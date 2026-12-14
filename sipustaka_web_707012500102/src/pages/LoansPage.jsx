import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../api/client";
import { ErrorAlert, SuccessAlert, Spinner } from "../components/Alert";
import BookCover from "../components/BookCover";
import StatusBadge from "../components/StatusBadge";
import { formatDate } from "../lib/format";

export default function LoansPage() {
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState("");
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    async function loadLoans() {
      try {
        // GET /api/loans: hanya peminjaman milik pengguna yang login
        const data = await apiRequest("/loans");
        setLoans(data);
      } catch (err) {
        setError(err);
      } finally {
        setLoading(false);
      }
    }

    loadLoans();
  }, []);

  async function handleReturn(loan) {
    setError(null);
    setSuccess("");
    setBusyId(loan.id);
    try {
      // PATCH /api/loans/{id}: status menjadi Dikembalikan, stok buku +1
      const updated = await apiRequest(`/loans/${loan.id}`, {
        method: "PATCH",
        body: JSON.stringify({ status: "Dikembalikan" }),
      });
      setLoans((current) => current.map((l) => (l.id === loan.id ? updated : l)));
      setSuccess(`"${loan.book?.judul}" berhasil ditandai dikembalikan.`);
    } catch (err) {
      setError(err);
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(loan) {
    const confirmed = window.confirm(
      "Hapus data peminjaman ini? Tindakan ini tidak dapat dibatalkan.",
    );
    if (!confirmed) return;

    setError(null);
    setSuccess("");
    setBusyId(loan.id);
    try {
      await apiRequest(`/loans/${loan.id}`, { method: "DELETE" });
      setLoans((current) => current.filter((l) => l.id !== loan.id));
      setSuccess("Data peminjaman berhasil dihapus.");
    } catch (err) {
      setError(err); // 403 / 404 ditampilkan apa adanya dari Laravel
    } finally {
      setBusyId(null);
    }
  }

  return (
    <section>
      <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white">
        Peminjaman Saya
      </h1>
      <p className="mt-1 mb-8 text-gray-500 dark:text-gray-400">
        Daftar buku yang Anda pinjam beserta statusnya.
      </p>

      <SuccessAlert>{success}</SuccessAlert>
      <ErrorAlert error={error} />

      {loading ? (
        <Spinner text="Memuat peminjaman..." />
      ) : loans.length === 0 ? (
        <div className="text-center py-16 rounded-xl border border-dashed border-gray-300 dark:border-gray-700">
          <h3 className="text-lg font-medium text-gray-900 dark:text-white">
            Belum ada peminjaman
          </h3>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Pilih buku di daftar lalu tekan "Pinjam Buku".
          </p>
          <Link to="/" className="btn-primary mt-5">
            Lihat Koleksi Buku
          </Link>
        </div>
      ) : (
        <ul className="space-y-4">
          {loans.map((loan) => (
            <li
              key={loan.id}
              className="card p-4 flex flex-col gap-4 sm:flex-row sm:items-center"
            >
              {loan.book && (
                <BookCover book={loan.book} className="w-20 h-28 rounded-md shrink-0" />
              )}
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                    {loan.book?.judul ?? `Buku #${loan.book_id}`}
                  </h2>
                  <StatusBadge status={loan.status} />
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-300">
                  {loan.book?.penulis}
                </p>
                <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                  Dipinjam: {formatDate(loan.tanggal_pinjam)} · Dikembalikan:{" "}
                  {formatDate(loan.tanggal_kembali)}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link to={`/loans/${loan.id}`} className="btn-secondary">
                  Detail
                </Link>
                {loan.status === "Dipinjam" && (
                  <button
                    onClick={() => handleReturn(loan)}
                    disabled={busyId === loan.id}
                    className="btn-success"
                  >
                    Dikembalikan
                  </button>
                )}
                <button
                  onClick={() => handleDelete(loan)}
                  disabled={busyId === loan.id}
                  className="btn-danger"
                >
                  Hapus
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
