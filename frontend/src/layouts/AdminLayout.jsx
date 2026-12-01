import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  ShieldCheck,
  Package,
  MessageSquare,
  ShoppingBag,
  LogOut,
  ExternalLink,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  const navClass = ({ isActive }) =>
    `flex items-center gap-2.5 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors ${
      isActive
        ? 'bg-forest text-ivory shadow-sm'
        : 'text-ink-muted hover:bg-ivory-dark hover:text-ink'
    }`;

  return (
    <div className="min-h-screen bg-ivory text-ink">
      <header className="sticky top-0 z-30 border-b border-ivory-border bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
          <Link to="/admin/dashboard" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-md bg-forest font-serif text-lg font-bold text-ivory">
              V
            </span>
            <div>
              <span className="font-serif text-lg font-semibold text-ink">
                Varnika Curation &amp; Admin
              </span>
              <span className="block text-[11px] font-medium uppercase tracking-widest text-terracotta">
                Marketplace Governance
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-4">
            <span className="hidden text-xs text-ink-muted sm:inline">
              Signed in as <strong className="text-ink">{user?.email}</strong>
            </span>
            <Link
              to="/"
              className="inline-flex items-center gap-1 rounded-md border border-ivory-border px-3 py-1.5 text-xs font-semibold text-ink hover:border-forest"
            >
              Public Storefront
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1 rounded-md bg-terracotta-light px-3 py-1.5 text-xs font-semibold text-terracotta hover:bg-terracotta hover:text-white"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-8 sm:px-6 lg:grid-cols-12 lg:px-8">
        <aside className="lg:col-span-3">
          <nav className="card-surface space-y-1.5 p-3">
            <NavLink to="/admin/dashboard" className={navClass}>
              <LayoutDashboard className="h-4 w-4" />
              Overview
            </NavLink>
            <NavLink to="/admin/sellers" className={navClass}>
              <ShieldCheck className="h-4 w-4" />
              Seller Verification
            </NavLink>
            <NavLink to="/admin/catalog" className={navClass}>
              <Package className="h-4 w-4" />
              Catalog Products
            </NavLink>
            <NavLink to="/admin/enquiries" className={navClass}>
              <MessageSquare className="h-4 w-4" />
              Customer Enquiries
            </NavLink>
            <NavLink to="/admin/orders" className={navClass}>
              <ShoppingBag className="h-4 w-4" />
              Platform Orders
            </NavLink>
          </nav>
        </aside>

        <main className="lg:col-span-9">
          <Outlet />
        </main>
      </div>
    </div>
  );
}