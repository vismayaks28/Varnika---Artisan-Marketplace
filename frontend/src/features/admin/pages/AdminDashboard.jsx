import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Store,
  Package,
  ShoppingBag,
  MessageSquare,
  IndianRupee,
  ArrowRight,
} from 'lucide-react';
import { adminApi } from '../../../api/adminApi';
import { extractApiError, formatCurrency } from '../../../utils/formatters';
import Loading from '../../../components/Loading';
import ErrorMessage from '../../../components/ErrorMessage';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    adminApi
      .getDashboard()
      .then((res) => setStats(res.data))
      .catch((err) => setError(extractApiError(err, 'Unable to load admin overview.').message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loading text="Loading marketplace overview..." />;
  if (error) return <ErrorMessage message={error} />;

  const kpis = [
    {
      label: 'Pending Seller Reviews',
      value: stats.pending_sellers,
      icon: ShieldCheck,
      accent: 'text-terracotta bg-terracotta-light',
      to: '/admin/sellers',
    },
    {
      label: 'Verified Studios',
      value: stats.approved_sellers,
      icon: Store,
      accent: 'text-forest bg-forest-light',
      to: '/admin/sellers',
    },
    {
      label: 'Open Enquiries',
      value: stats.pending_enquiries,
      icon: MessageSquare,
      accent: 'text-[#876423] bg-gold-light',
      to: '/admin/enquiries',
    },
    {
      label: 'Total Orders',
      value: stats.total_orders,
      icon: ShoppingBag,
      accent: 'text-forest bg-forest-light',
      to: '/admin/orders',
    },
    {
      label: 'Gross Merchandise Value',
      value: formatCurrency(stats.total_gmv),
      icon: IndianRupee,
      accent: 'text-terracotta bg-terracotta-light',
      to: '/admin/orders',
    },
    {
      label: 'Catalog Products',
      value: stats.total_products,
      icon: Package,
      accent: 'text-ink bg-ivory-dark',
      to: '/admin/catalog',
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-terracotta">
          Marketplace Operations
        </p>
        <h1 className="mt-1 font-serif text-3xl font-semibold text-ink">Admin Overview</h1>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {kpis.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.label}
              to={item.to}
              className="card-surface flex items-center justify-between p-5 transition-all hover:-translate-y-0.5 hover:border-forest hover:shadow-md"
            >
              <div>
                <p className="text-xs font-medium text-ink-muted">{item.label}</p>
                <p className="mt-1.5 font-serif text-2xl font-semibold text-ink">{item.value}</p>
              </div>
              <span className={`rounded-lg p-3 ${item.accent}`}>
                <Icon className="h-5 w-5" />
              </span>
            </Link>
          );
        })}
      </div>

      {/* Recent Seller Applications */}
      <div className="card-surface p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-xl font-semibold text-ink">
            Recent Artisan Applications
          </h2>
          <Link
            to="/admin/sellers"
            className="inline-flex items-center gap-1 text-xs font-semibold text-forest hover:underline"
          >
            Review All Applications
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {!stats.recent_applications || stats.recent_applications.length === 0 ? (
          <p className="mt-4 text-sm text-ink-muted">No seller applications submitted yet.</p>
        ) : (
          <div className="mt-4 divide-y divide-ivory-border">
            {stats.recent_applications.map((app) => (
              <div
                key={app.id}
                className="flex flex-col justify-between gap-2 py-3.5 sm:flex-row sm:items-center"
              >
                <div>
                  <p className="font-serif text-base font-semibold text-ink">{app.brand_name}</p>
                  <p className="text-xs text-ink-muted">
                    {app.artisan_name} &middot; {app.craft_specialty} &middot;{' '}
                    {app.manufacturing_location}
                  </p>
                </div>
                <span
                  className={`w-fit rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                    app.verification_status === 'approved'
                      ? 'bg-forest-light text-forest'
                      : app.verification_status === 'rejected'
                      ? 'bg-red-50 text-red-700'
                      : 'bg-gold-light text-[#876423]'
                  }`}
                >
                  {app.verification_status.replace('_', ' ')}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}