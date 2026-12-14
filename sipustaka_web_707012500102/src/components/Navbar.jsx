import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

const linkClass = ({ isActive }) =>
  `text-sm font-medium px-3 py-2 rounded-lg transition-colors ${
    isActive
      ? "text-primary-700 bg-primary-50 dark:text-primary-300 dark:bg-gray-700"
      : "text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700"
  }`;

export default function Navbar() {
  const { token, user, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate("/login");
  }

  return (
    <header className="sticky top-0 z-50">
      <nav className="bg-white border-b border-gray-200 px-4 lg:px-6 py-3 dark:bg-gray-800 dark:border-gray-700 shadow-xs">
        <div className="flex flex-wrap justify-between items-center gap-3 mx-auto max-w-screen-xl">
          <div className="flex items-center gap-4">
            <Link to="/" className="flex items-center space-x-2">
              <span className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
                Si<span className="text-primary-600 dark:text-primary-500">Pustaka</span>
              </span>
            </Link>
            <div className="flex items-center gap-1">
              <NavLink to="/" end className={linkClass}>
                Buku
              </NavLink>
              {token && (
                <NavLink to="/loans" className={linkClass}>
                  Peminjaman Saya
                </NavLink>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {token ? (
              <>
                {user?.name && (
                  <span className="hidden md:inline-block text-sm text-gray-700 dark:text-gray-300 mr-1">
                    Halo,{" "}
                    <span className="font-semibold text-gray-900 dark:text-white">
                      {user.name}
                    </span>
                  </span>
                )}
                <Link to="/books/new" className="btn-primary !py-2">
                  + Tambah Buku
                </Link>
                <button
                  onClick={handleLogout}
                  className="text-sm font-medium px-3 py-2 rounded-lg text-gray-700 hover:text-red-600 hover:bg-red-50 dark:text-gray-300 dark:hover:text-red-400 dark:hover:bg-gray-700 transition-colors cursor-pointer"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn-secondary !py-2">
                  Log in
                </Link>
                <Link to="/register" className="btn-primary !py-2">
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>
    </header>
  );
}
