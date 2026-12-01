import { useEffect, useState } from 'react';
import { Search, Eye, EyeOff, Trash2, CheckCircle2, Clock } from 'lucide-react';
import { adminApi } from '../../../api/adminApi';
import { extractApiError, formatCurrency, resolveImageUrl } from '../../../utils/formatters';
import Loading from '../../../components/Loading';
import ErrorMessage from '../../../components/ErrorMessage';

export default function AdminCatalog() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  const loadProducts = (query = search) => {
    setLoading(true);
    setError('');
    adminApi
      .getProducts(query)
      .then((res) => setProducts(res.data || []))
      .catch((err) => setError(extractApiError(err, 'Unable to load admin catalog.').message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadProducts('');
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    loadProducts(search);
  };

  const handleToggleVisibility = async (product) => {
    setFeedback('');
    try {
      await adminApi.updateProduct(product.id, { is_available: !product.is_available });
      setFeedback(
        `"${product.name}" is now ${!product.is_available ? 'visible in storefront' : 'hidden'}.`
      );
      loadProducts(search);
    } catch (err) {
      setError(extractApiError(err, 'Could not update product status.').message);
    }
  };

  const handleDeleteProduct = async (product) => {
    if (!window.confirm(`Remove "${product.name}" permanently from the catalog?`)) return;
    setFeedback('');
    try {
      await adminApi.deleteProduct(product.id);
      setFeedback(`Removed "${product.name}" from catalog.`);
      loadProducts(search);
    } catch (err) {
      setError(extractApiError(err, 'Could not remove product.').message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-terracotta">
            Catalog Governance
          </p>
          <h1 className="mt-1 font-serif text-3xl font-semibold text-ink">
            All Marketplace Products
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Inspect every product submitted by studios, monitor order counts, or hide/remove
            listings.
          </p>
        </div>

        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search product title..."
              className="input-field pl-9 text-sm"
            />
          </div>
          <button type="submit" className="btn-forest px-4 py-2 text-xs">
            Filter
          </button>
        </form>
      </div>

      <ErrorMessage message={error} />
      {feedback && (
        <div className="rounded-md border border-[#BFD6C9] bg-forest-light px-4 py-3 text-sm font-medium text-forest">
          {feedback}
        </div>
      )}

      {loading ? (
        <Loading text="Loading admin catalog..." />
      ) : products.length === 0 ? (
        <div className="card-surface p-10 text-center text-sm text-ink-muted">
          No products found in the catalog yet.
        </div>
      ) : (
        <div className="card-surface overflow-x-auto">
          <table className="min-w-full divide-y divide-ivory-border text-left text-sm">
            <thead className="bg-ivory-dark text-xs font-semibold uppercase tracking-wider text-ink-muted">
              <tr>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Brand Studio</th>
                <th className="px-4 py-3">Price &amp; Stock</th>
                <th className="px-4 py-3">Orders</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ivory-border">
              {products.map((item) => (
                <tr key={item.id}>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-3">
                      {item.image ? (
                        <img
                          src={resolveImageUrl(item.image)}
                          alt={item.name}
                          className="h-12 w-12 rounded-md border border-ivory-border object-cover"
                        />
                      ) : (
                        <div className="flex h-12 w-12 items-center justify-center rounded-md bg-ivory-dark text-xs text-ink-muted">
                          No img
                        </div>
                      )}
                      <div>
                        <p className="font-serif font-semibold text-ink">{item.name}</p>
                        <p className="text-xs text-ink-muted">{item.category}</p>
                      </div>
                    </div>
                  </td>

                  <td className="px-4 py-3.5">
                    <p className="font-medium text-ink">{item.brand_name}</p>
                    {item.brand_verified ? (
                      <span className="inline-flex items-center gap-1 text-xs text-forest">
                        <CheckCircle2 className="h-3 w-3" /> Verified Studio
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs text-[#876423]">
                        <Clock className="h-3 w-3" /> Unverified Studio
                      </span>
                    )}
                  </td>

                  <td className="px-4 py-3.5">
                    <p className="font-semibold text-ink">{formatCurrency(item.price)}</p>
                    <p className="text-xs text-ink-muted">{item.stock_quantity} in stock</p>
                  </td>

                  <td className="px-4 py-3.5 font-semibold text-ink">{item.orders_count}</td>

                  <td className="px-4 py-3.5">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        item.is_available
                          ? 'bg-forest-light text-forest'
                          : 'bg-ivory-dark text-ink-muted'
                      }`}
                    >
                      {item.is_available ? 'Active' : 'Hidden'}
                    </span>
                  </td>

                  <td className="px-4 py-3.5 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleToggleVisibility(item)}
                        className="inline-flex items-center gap-1 rounded-md border border-ivory-border px-2.5 py-1.5 text-xs font-semibold text-ink hover:border-forest"
                        title={item.is_available ? 'Hide from Storefront' : 'Show in Storefront'}
                      >
                        {item.is_available ? (
                          <>
                            <EyeOff className="h-3.5 w-3.5" /> Hide
                          </>
                        ) : (
                          <>
                            <Eye className="h-3.5 w-3.5" /> Show
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteProduct(item)}
                        className="inline-flex items-center gap-1 rounded-md border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100"
                        title="Delete Product"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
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