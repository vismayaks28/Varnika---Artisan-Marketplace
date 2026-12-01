import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, MapPin, Search, ArrowRight } from 'lucide-react';
import { productApi } from '../../../api/productApi';
import { extractApiError, resolveImageUrl } from '../../../utils/formatters';
import Loading from '../../../components/Loading';
import ErrorMessage from '../../../components/ErrorMessage';

export default function Brands() {
  const [brands, setBrands] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    productApi
      .getBrands()
      .then((res) => {
        if (!active) return;
        const list = Array.isArray(res.data) ? res.data : res.data?.results || [];
        setBrands(list);
      })
      .catch((err) => {
        if (active) setError(extractApiError(err, 'Unable to load craft brands.').message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const filteredBrands = brands.filter((b) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      b.brand_name?.toLowerCase().includes(q) ||
      b.craft_specialty?.toLowerCase().includes(q) ||
      b.manufacturing_location?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="bg-ivory py-12 text-ink">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Page Header */}
        <div className="flex flex-col justify-between gap-6 border-b border-ivory-border pb-8 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-terracotta">
              Verified Studio Directory
            </p>
            <h1 className="mt-2 font-serif text-3xl font-semibold text-ink sm:text-4xl">
              Craft Brands &amp; Studios
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-muted">
              Every brand listed on Varnika has passed workshop and provenance verification.
              Explore regional craft houses and view their curated collections.
            </p>
          </div>

          <div className="relative w-full md:w-80">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search brand, craft, or city..."
              className="input-field pl-10 text-sm"
            />
          </div>
        </div>

        <div className="mt-8">
          <ErrorMessage message={error} />
        </div>

        {loading ? (
          <Loading text="Loading verified craft brands..." />
        ) : filteredBrands.length === 0 ? (
          <div className="card-surface p-12 text-center">
            <p className="font-serif text-lg font-medium text-ink">
              No verified craft brands match your search.
            </p>
            <p className="mt-1 text-sm text-ink-muted">
              Try clearing the search filter or check back as new studios are verified.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredBrands.map((brand) => (
              <Link
                key={brand.id}
                to={`/brands/${brand.id}`}
                className="card-surface group flex flex-col justify-between p-6 transition-all hover:-translate-y-0.5 hover:border-forest hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    {brand.brand_logo ? (
                      <img
                        src={resolveImageUrl(brand.brand_logo)}
                        alt={brand.brand_name}
                        className="h-16 w-16 rounded-full border border-ivory-border object-cover"
                      />
                    ) : (
                      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-forest-light font-serif text-2xl font-bold text-forest">
                        {brand.brand_name?.charAt(0) || 'V'}
                      </div>
                    )}

                    {brand.is_verified && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-forest-light px-3 py-1 text-xs font-semibold text-forest">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Verified Studio
                      </span>
                    )}
                  </div>

                  <div className="mt-4">
                    <h2 className="font-serif text-xl font-semibold text-ink group-hover:text-terracotta">
                      {brand.brand_name}
                    </h2>
                    <p className="mt-1 text-xs font-semibold text-forest">
                      {brand.craft_specialty}
                    </p>
                    <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-ink-muted">
                      {brand.brand_description}
                    </p>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-ivory-border pt-4 text-xs">
                  <span className="inline-flex items-center gap-1 text-ink-muted">
                    <MapPin className="h-3.5 w-3.5 text-terracotta" />
                    {brand.manufacturing_location}
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-forest group-hover:underline">
                    {brand.product_count ?? 0} works
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}