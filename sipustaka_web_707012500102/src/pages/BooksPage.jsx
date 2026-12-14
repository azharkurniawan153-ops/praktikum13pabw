import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { apiRequest } from "../api/client";
import { useAuth } from "../auth/AuthContext";
import { ErrorAlert, SuccessAlert, Spinner } from "../components/Alert";
import BookCover from "../components/BookCover";

export default function BooksPage() {
  const { token } = useAuth();
  const location = useLocation();
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [query, setQuery] = useState("");

  useEffect(() => {
    async function loadBooks() {
      try {
        // GET /api/books bersifat publik, tidak membutuhkan token
        const data = await apiRequest("/books");
        setBooks(data);
      } catch (err) {
        setError(err);
      } finally {
        setLoading(false);
      }
    }

    loadBooks();
  }, []);

  const keyword = query.trim().toLowerCase();
  const visibleBooks = keyword
    ? books.filter((b) =>
        [b.judul, b.penulis, b.penerbit].some((v) =>
          String(v).toLowerCase().includes(keyword),
        ),
      )
    : books;

  return (
    <section>
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white">
            Koleksi Buku
          </h1>
          <p className="mt-1 text-gray-500 dark:text-gray-400">
            Data buku diambil langsung dari REST API NestJS SiPustaka.
          </p>
        </div>
        <div className="flex gap-3">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari judul, penulis, penerbit..."
            className="input sm:w-72"
            aria-label="Cari buku"
          />
          {token && (
            <Link to="/books/new" className="btn-primary whitespace-nowrap">
              + Tambah Buku
            </Link>
          )}
        </div>
      </div>

      <SuccessAlert>{location.state?.message}</SuccessAlert>
      <ErrorAlert error={error} />

      {loading ? (
        <Spinner text="Memuat daftar buku..." />
      ) : visibleBooks.length === 0 ? (
        <div className="text-center py-16 rounded-xl border border-dashed border-gray-300 dark:border-gray-700">
          <h3 className="text-lg font-medium text-gray-900 dark:text-white">
            {books.length === 0 ? "Belum ada buku" : "Buku tidak ditemukan"}
          </h3>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            {books.length === 0
              ? token
                ? "Mulai tambahkan buku pertama Anda."
                : "Login untuk menambahkan buku."
              : "Coba kata kunci pencarian yang lain."}
          </p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {visibleBooks.map((book) => (
            <article
              key={book.id}
              className="card overflow-hidden flex flex-col hover:shadow-md transition-shadow"
            >
              <Link to={`/books/${book.id}`}>
                <BookCover book={book} className="w-full h-56" />
              </Link>
              <div className="p-4 flex flex-col flex-1">
                <h2 className="text-lg font-bold leading-snug text-gray-900 dark:text-white hover:text-primary-600 dark:hover:text-primary-400">
                  <Link to={`/books/${book.id}`}>{book.judul}</Link>
                </h2>
                <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">
                  {book.penulis}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {book.penerbit} · {book.tahun_terbit}
                </p>
                <div className="mt-auto pt-4 flex items-center justify-between">
                  <span
                    className={`text-xs font-medium px-2.5 py-0.5 rounded-sm ${
                      book.stok > 0
                        ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300"
                        : "bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300"
                    }`}
                  >
                    {book.stok > 0 ? `Stok ${book.stok}` : "Stok habis"}
                  </span>
                  <Link
                    to={`/books/${book.id}`}
                    className="text-sm font-medium text-primary-600 dark:text-primary-400 hover:underline"
                  >
                    Detail →
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
