import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <section className="card max-w-screen-md mx-auto my-12 p-8 text-center">
      <h1 className="mb-4 text-7xl tracking-tight font-extrabold lg:text-9xl text-primary-600 dark:text-primary-500">
        404
      </h1>
      <p className="mb-4 text-3xl tracking-tight font-bold text-gray-900 md:text-4xl dark:text-white">
        Halaman Tidak Ditemukan
      </p>
      <p className="mb-8 text-lg font-light text-gray-500 dark:text-gray-400">
        Maaf, rute frontend yang Anda tuju tidak tersedia atau telah
        dipindahkan.
      </p>
      <Link to="/" className="btn-primary">
        Kembali ke Beranda
      </Link>
    </section>
  );
}
