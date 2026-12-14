// Pesan error: menampilkan kode status HTTP (jika ada) + pesan dari Laravel
export function ErrorAlert({ error }) {
  if (!error) return null;
  const message = typeof error === "string" ? error : error.message;
  const status = typeof error === "string" ? null : error.status;

  return (
    <div
      role="alert"
      className="p-4 mb-5 text-sm text-red-800 rounded-lg bg-red-50 border border-red-200 dark:bg-gray-900 dark:text-red-400 dark:border-red-900"
    >
      <span className="font-semibold">
        {status ? `Error ${status}:` : "Error:"}
      </span>{" "}
      {message}
    </div>
  );
}

export function SuccessAlert({ children }) {
  if (!children) return null;
  return (
    <div
      role="status"
      className="p-4 mb-5 text-sm text-emerald-800 rounded-lg bg-emerald-50 border border-emerald-200 dark:bg-gray-900 dark:text-emerald-400 dark:border-emerald-900"
    >
      {children}
    </div>
  );
}

export function Spinner({ text = "Memuat..." }) {
  return (
    <div className="py-16 text-center">
      <div className="inline-block w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin"></div>
      <p className="mt-4 text-gray-500 dark:text-gray-400">{text}</p>
    </div>
  );
}
