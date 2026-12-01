import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, MapPin, CreditCard } from 'lucide-react';
import { orderApi } from '../../../api/orderApi';
import { extractApiError, formatCurrency, formatDate, resolveImageUrl } from '../../../utils/formatters';
import Loading from '../../../components/Loading';
import ErrorMessage from '../../../components/ErrorMessage';
import StatusBadge from '../../../components/StatusBadge';

export default function OrderDetails() {
  const { orderNumber } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    orderApi
      .getOrderDetail(orderNumber)
      .then((res) => setOrder(res.data))
      .catch((err) => setError(extractApiError(err, 'Order not found.').message))
      .finally(() => setLoading(false));
  }, [orderNumber]);

  if (loading) return <Loading text="Loading order details..." />;
  if (error || !order) return <ErrorMessage message={error || 'Order not found.'} />;

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/buyer/orders"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to My Orders
        </Link>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <h1 className="font-serif text-2xl font-semibold text-ink sm:text-3xl">
            Order {order.order_number}
          </h1>
          <StatusBadge status={order.status} />
        </div>
        <p className="mt-1 text-xs text-ink-muted">Placed on {formatDate(order.created_at)}</p>
      </div>

      {/* Items & Studio Fulfillment Tracking */}
      <div className="card-surface divide-y divide-ivory-border p-6">
        <h2 className="pb-3 font-serif text-lg font-semibold text-ink">
          Handcrafted Items &amp; Studio Fulfillment
        </h2>

        {order.items.map((item) => (
          <div
            key={item.id}
            className="flex flex-col justify-between gap-4 py-4 sm:flex-row sm:items-center"
          >
            <div className="flex items-start gap-4">
              <img
                src={resolveImageUrl(item.product_image)}
                alt={item.product_name}
                className="h-16 w-16 shrink-0 rounded border border-ivory-border object-cover"
              />
              <div>
                <Link
                  to={`/products/${item.product}`}
                  className="font-serif text-base font-semibold text-ink hover:text-terracotta"
                >
                  {item.product_name}
                </Link>
                <p className="text-xs text-ink-muted">
                  Artisan Studio: <span className="font-semibold text-forest">{item.brand_name}</span>
                </p>
                <p className="mt-1 text-xs text-ink">
                  {formatCurrency(item.unit_price)} &times; {item.quantity}
                </p>
                {item.tracking_note && (
                  <p className="mt-1.5 rounded bg-forest-light px-2.5 py-1 text-xs font-medium text-forest">
                    Studio Note: {item.tracking_note}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-4 sm:flex-col sm:items-end sm:gap-1.5">
              <StatusBadge status={item.status} />
              <span className="font-serif text-base font-semibold text-ink">
                {formatCurrency(item.line_total)}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Shipping & Payment Summary */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="card-surface p-6">
          <h3 className="flex items-center gap-2 font-serif text-base font-semibold text-ink">
            <MapPin className="h-4 w-4 text-terracotta" />
            Delivery Address
          </h3>
          <p className="mt-3 text-sm font-semibold text-ink">{order.shipping_full_name}</p>
          <p className="text-xs text-ink-muted">{order.shipping_phone}</p>
          <p className="mt-2 text-sm leading-relaxed text-ink">
            {order.shipping_house_building}, {order.shipping_street}, {order.shipping_city},{' '}
            {order.shipping_state} - {order.shipping_pincode}, {order.shipping_country}
          </p>
        </div>

        <div className="card-surface p-6">
          <h3 className="flex items-center gap-2 font-serif text-base font-semibold text-ink">
            <CreditCard className="h-4 w-4 text-forest" />
            Payment &amp; Totals
          </h3>
          <dl className="mt-3 space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-ink-muted">Payment Status</dt>
              <dd className="font-semibold capitalize text-forest">
                {order.payment_status.replace('_', ' ')}
              </dd>
            </div>
            {order.payment_reference && (
              <div className="flex justify-between">
                <dt className="text-ink-muted">Reference ID</dt>
                <dd className="font-mono text-xs text-ink">{order.payment_reference}</dd>
              </div>
            )}
            <div className="flex justify-between border-t border-ivory-border pt-2">
              <dt className="text-ink-muted">Subtotal</dt>
              <dd className="text-ink">{formatCurrency(order.subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-ink-muted">Shipping</dt>
              <dd className="text-ink">{formatCurrency(order.shipping_charge)}</dd>
            </div>
            <div className="flex justify-between border-t border-ivory-border pt-2 font-semibold">
              <dt className="text-ink">Total Paid</dt>
              <dd className="font-serif text-lg text-terracotta">
                {formatCurrency(order.total_amount)}
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  );
}