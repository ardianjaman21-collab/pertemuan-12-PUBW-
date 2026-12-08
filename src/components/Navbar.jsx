import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

export default function Navbar() {
  const { token, user, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate("/login");
  }

  const linkClass = ({ isActive }) =>
    `text-sm font-medium ${
      isActive ? "text-primary-700" : "text-gray-600 hover:text-primary-700"
    }`;

  return (
    <header className="sticky top-0 z-50 border-b border-gray-200 bg-white">
      <nav className="mx-auto flex max-w-screen-xl items-center justify-between px-4 py-3">
        <div className="flex items-center gap-6">
          <Link to="/" className="text-2xl font-bold text-gray-900">
            Si<span className="text-primary-600">Pustaka</span>
          </Link>
          <NavLink to="/" end className={linkClass}>
            Daftar Buku
          </NavLink>
          {token && (
            <NavLink to="/loans" className={linkClass}>
              Peminjaman Saya
            </NavLink>
          )}
        </div>

        <div className="flex items-center gap-3">
          {token ? (
            <>
              {user?.name && (
                <span className="hidden text-sm text-gray-700 md:inline">
                  Halo, <b>{user.name}</b>
                </span>
              )}
              <Link to="/books/new" className="btn-primary">
                Tambah Buku
              </Link>
              <button onClick={handleLogout} className="btn-outline">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-outline">
                Login
              </Link>
              <Link to="/register" className="btn-primary">
                Register
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
