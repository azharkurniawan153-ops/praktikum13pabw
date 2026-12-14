import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiRequest } from "../api/client";
import { ErrorAlert } from "../components/Alert";

export default function RegisterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  function handleChange(event) {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      await apiRequest("/auth/register", {
        method: "POST",
        body: JSON.stringify(form),
      });
      navigate("/login", {
        state: { message: "Registrasi berhasil. Silakan login dengan akun Anda." },
      });
    } catch (err) {
      // 409: email sudah terdaftar, 422: validasi RegisterRequest
      setError(err);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="card max-w-md mx-auto my-10 p-6 sm:p-8">
      <div className="text-center mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
          Buat Akun Baru
        </h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Daftar untuk meminjam buku di SiPustaka.
        </p>
      </div>

      <ErrorAlert error={error} />

      {/* noValidate: validasi dilakukan Laravel agar respons 422 dapat diuji */}
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <label htmlFor="name" className="label">
            Nama Lengkap
          </label>
          <input
            type="text"
            id="name"
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Budi Santoso"
            className="input"
            required
          />
        </div>
        <div>
          <label htmlFor="email" className="label">
            Alamat Email
          </label>
          <input
            type="email"
            id="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            placeholder="nama@email.com"
            className="input"
            required
          />
        </div>
        <div>
          <label htmlFor="password" className="label">
            Kata Sandi (Min. 8 Karakter)
          </label>
          <input
            type="password"
            id="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            placeholder="••••••••"
            className="input"
            required
          />
        </div>
        <button type="submit" disabled={submitting} className="btn-primary w-full">
          {submitting ? "Mendaftarkan akun..." : "Daftar sekarang"}
        </button>
      </form>

      <p className="mt-6 text-sm text-center text-gray-500 dark:text-gray-400">
        Sudah memiliki akun?{" "}
        <Link
          to="/login"
          className="font-medium text-primary-600 hover:underline dark:text-primary-500"
        >
          Login di sini
        </Link>
      </p>
    </section>
  );
}
