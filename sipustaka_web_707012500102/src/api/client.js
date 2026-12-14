const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:8000/api";

// Satu pintu untuk semua request ke REST API SiPustaka (auth, books, loans)
export async function apiRequest(path, options = {}) {
  const token = localStorage.getItem("access_token");
  const isFormData = options.body instanceof FormData;

  const headers = {
    // Accept wajib agar Laravel selalu membalas dalam format JSON
    Accept: "application/json",
    // FormData (upload sampul) tidak boleh diberi Content-Type manual
    ...(isFormData ? {} : { "Content-Type": "application/json" }),
    ...options.headers,
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers,
    });
  } catch {
    // fetch() hanya gagal (throw) bila server tidak dapat dihubungi / CORS
    throw new Error(
      "Tidak dapat terhubung ke server. Pastikan backend NestJS (npm run start:dev) sedang berjalan.",
    );
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    // 401 pada request bertoken = token sudah tidak berlaku (bukan salah password login)
    if (
      response.status === 401 &&
      token &&
      !path.startsWith("/auth/login")
    ) {
      localStorage.removeItem("access_token");
      localStorage.removeItem("user");
      window.dispatchEvent(new Event("auth:expired"));
    }

    // Error validasi 422 Laravel: { message, errors: { field: [pesan] } }
    const validationMessage = data?.errors
      ? Object.values(data.errors).flat().join(" ")
      : "";

    const fallback = {
      401: "Sesi tidak berlaku, silakan login kembali.",
      403: "Anda tidak memiliki izin untuk melakukan aksi ini.",
      404: "Data tidak ditemukan.",
      409: "Data sudah ada (konflik).",
    }[response.status];

    const message =
      validationMessage ||
      data?.message ||
      fallback ||
      `Request gagal dengan status ${response.status}`;

    const error = new Error(message);
    error.status = response.status;
    error.errors = data?.errors || null;
    throw error;
  }

  return data;
}
