import { useEffect, useState } from 'react';
import { adminApi } from '../../../api/adminApi';
import { extractApiError, formatCurrency } from '../../../utils/formatters';
import Loading from '../../../components/Loading';
import ErrorMessage from '../../../components/ErrorMessage';

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    adminApi
      .getOrders()
      .then((res) => setOrders(res.data || []))
      .catch((err) => setError(extractApiError(err, 'Unable to load platform orders.').message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loading text="Loading platform orders..." />;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-terracotta">
          Fulfillment Oversight
        </p>
        <h1 className="mt-1 font-serif text-3xl font-semibold text-ink">Platform Orders</h1>
      </div>

      <ErrorMessage message={error} />

      {orders.length === 0 ? (
        <div className="card-surface p-10 text-center text-sm text-ink-muted">
          No customer orders have been placed yet.
        </div>
      ) : (
        <div className="card-surface overflow-x-auto">
          <table className="min-w-full divide-y divide-ivory-border text-left text-sm">
            <thead className="bg-ivory-dark text-xs font-semibold uppercase tracking-wider text-ink-muted">
              <tr>
                <th className="px-4 py-3">Order #</th>
                <th className="px-4 py-3">Collector</th>
                <th className="px-4 py-3">Destination</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ivory-border">
              {orders.map((ord) => (
                <tr key={ord.id}>
                  <td className="px-4 py-3.5 font-semibold text-ink">{ord.order_number}</td>
                  <td className="px-4 py-3.5">
                    <p className="font-medium text-ink">{ord.buyer_name}</p>
                    <p className="text-xs text-ink-muted">{ord.buyer_email}</p>
                  </td>
                  <td className="px-4 py-3.5 text-ink-muted">{ord.shipping_city}</td>
                  <td className="px-4 py-3.5 font-serif font-semibold text-ink">
                    {formatCurrency(ord.total_amount)}
                  </td>
                  <td className="px-4 py-3.5">
                    <span className="rounded-full bg-forest-light px-2.5 py-0.5 text-xs font-semibold capitalize text-forest">
                      {ord.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}