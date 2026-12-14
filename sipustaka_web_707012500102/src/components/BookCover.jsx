import { useState } from "react";

// Menampilkan sampul dari GET /api/books/{id}/cover (book.cover_url).
// Jika buku belum punya sampul / gambar gagal dimuat, tampil placeholder.
export default function BookCover({ book, className = "" }) {
  const [failed, setFailed] = useState(false);

  if (book.cover_url && !failed) {
    // ?v=updated_at memaksa browser memuat ulang sampul setelah diganti
    const src = `${book.cover_url}?v=${encodeURIComponent(book.updated_at || "")}`;
    return (
      <img
        src={src}
        alt={`Sampul ${book.judul}`}
        onError={() => setFailed(true)}
        className={`object-cover ${className}`}
      />
    );
  }

  return (
    <div
      className={`flex flex-col items-center justify-center bg-gradient-to-br from-primary-100 to-primary-300 text-primary-800 dark:from-primary-900 dark:to-primary-800 dark:text-primary-200 ${className}`}
    >
      <svg
        className="w-10 h-10 mb-1 opacity-70"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25"
        />
      </svg>
      <span className="text-xs">Tanpa sampul</span>
    </div>
  );
}
