import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Leaf,
  Menu,
  X,
  PlusCircle,
  Heart,
  Bell,
  MessageSquare,
  User,
  LogOut,
  Package,
  ClipboardList,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import NotificationDropdown from '../notifications/NotificationDropdown';

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    setProfileOpen(false);
    setMobileOpen(false);
    navigate('/login');
  };

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium transition-colors ${
      isActive ? 'text-primary-600' : 'text-slate-600 hover:text-primary-600'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-100 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link to="/" className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-600 text-white shadow-sm">
            <Leaf className="h-5 w-5" />
          </div>
          <div>
            <span className="text-lg font-bold tracking-tight text-slate-900">
              Reuse<span className="text-primary-600">Hub</span>
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-6 md:flex">
          <NavLink to="/" className={navLinkClass}>
            Home
          </NavLink>
          <NavLink to="/explore" className={navLinkClass}>
            Explore
          </NavLink>
          {isAuthenticated && (
            <>
              <NavLink to="/list-item" className={navLinkClass}>
                <span className="inline-flex items-center gap-1.5">
                  <PlusCircle className="h-4 w-4" />
                  List an Item
                </span>
              </NavLink>
              <NavLink to="/my-listings" className={navLinkClass}>
                My Listings
              </NavLink>
              <NavLink to="/my-requests" className={navLinkClass}>
                My Requests
              </NavLink>
            </>
          )}
        </nav>

        {/* Right Actions */}
        <div className="hidden items-center gap-3 md:flex">
          {isAuthenticated ? (
            <>
              <Link
                to="/wishlist"
                className="rounded-lg p-2 text-slate-600 transition hover:bg-primary-50 hover:text-primary-600"
                title="Wishlist"
              >
                <Heart className="h-5 w-5" />
              </Link>
              <Link
                to="/messages"
                className="rounded-lg p-2 text-slate-600 transition hover:bg-primary-50 hover:text-primary-600"
                title="Messages"
              >
                <MessageSquare className="h-5 w-5" />
              </Link>
              <NotificationDropdown />

              {/* Profile Dropdown */}
              <div className="relative">
                <button
                  onClick={() => setProfileOpen((prev) => !prev)}
                  className="flex items-center gap-2 rounded-full border border-slate-200 bg-white py-1 pl-1.5 pr-3 text-sm font-medium text-slate-700 transition hover:border-primary-300"
                >
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary-100 text-xs font-bold text-primary-700">
                    {user?.fullName?.charAt(0)?.toUpperCase() || 'S'}
                  </div>
                  <span className="max-w-[110px] truncate">{user?.fullName}</span>
                </button>

                {profileOpen && (
                  <div className="absolute right-0 mt-2 w-52 rounded-2xl border border-slate-100 bg-white p-1.5 shadow-lg">
                    <Link
                      to="/profile"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-slate-700 hover:bg-primary-50 hover:text-primary-700"
                    >
                      <User className="h-4 w-4" />
                      Profile
                    </Link>
                    <Link
                      to="/my-listings"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-slate-700 hover:bg-primary-50 hover:text-primary-700"
                    >
                      <Package className="h-4 w-4" />
                      My Listings
                    </Link>
                    <Link
                      to="/my-requests"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-slate-700 hover:bg-primary-50 hover:text-primary-700"
                    >
                      <ClipboardList className="h-4 w-4" />
                      My Requests
                    </Link>
                    <hr className="my-1 border-slate-100" />
                    <button
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-red-600 hover:bg-red-50"
                    >
                      <LogOut className="h-4 w-4" />
                      Logout
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="flex items-center gap-2.5">
              <Link
                to="/login"
                className="rounded-xl px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="rounded-xl bg-primary-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-primary-700"
              >
                Register
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Menu Toggle */}
        <button
          onClick={() => setMobileOpen((prev) => !prev)}
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 md:hidden"
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Nav */}
      {mobileOpen && (
        <div className="border-t border-slate-100 bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            <NavLink to="/" onClick={() => setMobileOpen(false)} className={navLinkClass}>
              Home
            </NavLink>
            <NavLink to="/explore" onClick={() => setMobileOpen(false)} className={navLinkClass}>
              Explore
            </NavLink>
            {isAuthenticated ? (
              <>
                <NavLink to="/list-item" onClick={() => setMobileOpen(false)} className={navLinkClass}>
                  List an Item
                </NavLink>
                <NavLink to="/my-listings" onClick={() => setMobileOpen(false)} className={navLinkClass}>
                  My Listings
                </NavLink>
                <NavLink to="/my-requests" onClick={() => setMobileOpen(false)} className={navLinkClass}>
                  My Requests
                </NavLink>
                <NavLink to="/messages" onClick={() => setMobileOpen(false)} className={navLinkClass}>
                  Messages
                </NavLink>
                <NavLink to="/wishlist" onClick={() => setMobileOpen(false)} className={navLinkClass}>
                  Wishlist
                </NavLink>
                <NavLink to="/notifications" onClick={() => setMobileOpen(false)} className={navLinkClass}>
                  Notifications
                </NavLink>
                <NavLink to="/profile" onClick={() => setMobileOpen(false)} className={navLinkClass}>
                  Profile
                </NavLink>
                <button
                  onClick={handleLogout}
                  className="mt-2 rounded-xl bg-red-50 px-4 py-2 text-left text-sm font-medium text-red-600"
                >
                  Logout
                </button>
              </>
            ) : (
              <div className="mt-2 flex flex-col gap-2">
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-center text-sm font-medium text-slate-700"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl bg-primary-600 px-4 py-2 text-center text-sm font-medium text-white"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
