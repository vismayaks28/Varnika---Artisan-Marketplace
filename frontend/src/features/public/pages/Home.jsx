import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  MapPin,
  ShieldCheck,
  Sparkles,
  Store,
} from 'lucide-react';
import { productApi } from '../../../api/productApi';
import { HERO_SHOWCASE_IMAGES, getCategoryMedia } from '../../../utils/craftMedia';
import { resolveImageUrl } from '../../../utils/formatters';
import ProductCard from '../../../components/ProductCard';
import Loading from '../../../components/Loading';

export default function Home() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([
      productApi.list({ ordering: '-created_at' }).catch(() => ({ data: { results: [] } })),
      productApi.getCategories().catch(() => ({ data: [] })),
      productApi.getBrands().catch(() => ({ data: [] })),
    ])
      .then(([prodRes, catRes, brandRes]) => {
        if (!active) return;
        const prodList = Array.isArray(prodRes.data)
          ? prodRes.data
          : prodRes.data?.results || [];
        setProducts(prodList.slice(0, 8));
        setCategories(Array.isArray(catRes.data) ? catRes.data.slice(0, 8) : []);
        const brandList = Array.isArray(brandRes.data)
          ? brandRes.data
          : brandRes.data?.results || [];
        setBrands(brandList.slice(0, 6));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="bg-ivory text-ink">
      {/* Hero Banner */}
      <section className="border-b border-ivory-border bg-gradient-to-b from-[#F4EDE2] to-ivory">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-20">
          <div className="lg:col-span-6">
            <p className="inline-flex items-center gap-2 rounded-full border border-ivory-border bg-white px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-terracotta">
              <Sparkles className="h-3.5 w-3.5" />
              Direct From Verified Craft Studios
            </p>
            <h1 className="mt-5 font-serif text-4xl font-semibold leading-tight text-ink sm:text-5xl lg:text-[54px]">
              Heirloom Indian Craftsmanship for Thoughtful Homes.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-ink-muted sm:text-lg">
              Discover wheel-thrown pottery, handloom weaves, hammered kansa bronze, and carved
              teak created in small batches by verified studios across India.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link to="/shop" className="btn-primary px-7 py-3.5 text-sm">
                Explore Marketplace
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/brands" className="btn-secondary px-7 py-3.5 text-sm">
                Browse Verified Brands
              </Link>
            </div>

            <div className="mt-10 grid grid-cols-3 gap-6 border-t border-ivory-border pt-6">
              <div>
                <p className="font-serif text-2xl font-semibold text-ink">100%</p>
                <p className="mt-0.5 text-xs text-ink-muted">Studio-Verified Brands</p>
              </div>
              <div>
                <p className="font-serif text-2xl font-semibold text-ink">Direct</p>
                <p className="mt-0.5 text-xs text-ink-muted">Zero Middleman Markup</p>
              </div>
              <div>
                <p className="font-serif text-2xl font-semibold text-ink">Bespoke</p>
                <p className="mt-0.5 text-xs text-ink-muted">Custom Studio Commissions</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative mx-auto max-w-lg">
              <div className="overflow-hidden rounded-t-full border-4 border-white bg-ivory-dark shadow-xl">
                <img
                  src={HERO_SHOWCASE_IMAGES.mainArch}
                  alt="Handcrafted Indian pottery and artisan vessels"
                  className="h-[440px] w-full object-cover sm:h-[500px]"
                />
              </div>
              <div className="card-surface -mt-12 mr-4 ml-auto max-w-xs p-4 sm:mr-0">
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-forest">
                  <ShieldCheck className="h-4 w-4" />
                  Authenticated Provenance
                </p>
                <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                  Every studio on Varnika undergoes workshop and identity verification before
                  listing handcrafted editions.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Staggered Craft Strip */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-terracotta">
              Regional Craft Traditions
            </p>
            <h2 className="mt-1.5 font-serif text-3xl font-semibold text-ink">
              Curated by Material &amp; Discipline
            </h2>
          </div>
          <Link
            to="/categories"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest hover:underline"
          >
            View All Craft Categories
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 items-end gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {HERO_SHOWCASE_IMAGES.staggeredStrip.map((item) => (
            <Link
              key={item.category}
              to={`/shop?category=${item.category}`}
              className="group relative overflow-hidden rounded-xl border border-ivory-border bg-white shadow-sm"
            >
              <img
                src={item.image}
                alt={item.title}
                className={`${item.heightClass} w-full object-cover transition-transform duration-500 group-hover:scale-105`}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
              <div className="absolute right-4 bottom-4 left-4 text-white">
                <p className="text-[11px] font-semibold uppercase tracking-widest text-gold-light">
                  {item.subtitle}
                </p>
                <h3 className="mt-0.5 font-serif text-xl font-semibold">{item.title}</h3>
              </div>
            </Link>
          ))}
        </div>

        {categories.length > 0 && (
          <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
            {categories.map((cat) => {
              const media = getCategoryMedia(cat.value);
              return (
                <Link
                  key={cat.value}
                  to={`/shop?category=${cat.value}`}
                  className="card-surface flex flex-col items-center p-3 text-center transition-all hover:-translate-y-0.5 hover:border-terracotta"
                >
                  <img
                    src={media.image}
                    alt={cat.label}
                    className="h-12 w-12 rounded-full object-cover"
                  />
                  <span className="mt-2 line-clamp-1 text-xs font-semibold text-ink">
                    {cat.label}
                  </span>
                  <span className="text-[11px] text-ink-muted">{cat.count} items</span>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {/* Featured Handcrafted Works */}
      <section className="border-y border-ivory-border bg-white/60 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-terracotta">
                Curated From Studios
              </p>
              <h2 className="mt-1.5 font-serif text-3xl font-semibold text-ink">
                Featured Handcrafted Works
              </h2>
            </div>
            <Link
              to="/shop"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest hover:underline"
            >
              Browse Full Shop
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {loading ? (
            <div className="mt-8">
              <Loading text="Loading curated works..." />
            </div>
          ) : products.length === 0 ? (
            <div className="card-surface mt-8 p-12 text-center">
              <p className="font-serif text-lg font-medium text-ink">
                No approved studio products are published yet.
              </p>
              <p className="mt-1 text-sm text-ink-muted">
                Verified brands can publish handcrafted works directly from their Seller Studio.
              </p>
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Verified Craft Brands (Brand-Only Identity, No Individual Artisan Names) */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-forest">
              Authenticated Workshops
            </p>
            <h2 className="mt-1.5 font-serif text-3xl font-semibold text-ink">
              Verified Craft Brands
            </h2>
          </div>
          <Link
            to="/brands"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-terracotta hover:underline"
          >
            Explore All Brands
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {brands.length === 0 ? (
          <div className="card-surface mt-8 p-10 text-center text-sm text-ink-muted">
            Verified craft brands will appear here once approved.
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {brands.map((brand) => (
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
                        className="h-14 w-14 rounded-full border border-ivory-border object-cover"
                      />
                    ) : (
                      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-forest-light font-serif text-xl font-bold text-forest">
                        {brand.brand_name?.charAt(0) || 'V'}
                      </div>
                    )}

                    {brand.is_verified && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-forest-light px-3 py-1 text-xs font-semibold text-forest">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Verified Brand
                      </span>
                    )}
                  </div>

                  <h3 className="mt-4 font-serif text-xl font-semibold text-ink group-hover:text-terracotta">
                    {brand.brand_name}
                  </h3>
                  <p className="mt-1 text-xs font-semibold text-forest">{brand.craft_specialty}</p>
                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-ink-muted">
                    {brand.brand_description}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-ivory-border pt-3 text-xs text-ink-muted">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-terracotta" />
                    {brand.manufacturing_location}
                  </span>
                  <span className="font-semibold text-ink">
                    {brand.product_count ?? 0} works
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Studio Philosophy & Seller Onboarding Banner */}
      <section className="border-t border-ivory-border bg-[#F4EDE2] py-16">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-5">
            <img
              src={HERO_SHOWCASE_IMAGES.artisanStudio}
              alt="Indian craft workshop studio"
              className="h-80 w-full rounded-2xl border-4 border-white object-cover shadow-md"
            />
          </div>
          <div className="lg:col-span-7">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-forest">
              <Store className="h-4 w-4" />
              For Independent Studios &amp; Craft Collectives
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-ink">
              Partner With Varnika to Reach Discerning Collectors
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-ink-muted sm:text-base">
              We verify every studio&apos;s craft authenticity and workshop heritage so buyers can
              collect directly from your brand with complete trust. Apply to open your dedicated
              Seller Studio.
            </p>
            <div className="mt-6 flex flex-wrap gap-4">
              <Link to="/sell" className="btn-forest px-6 py-3 text-sm">
                Apply to Sell on Varnika
              </Link>
              <Link to="/about" className="btn-secondary px-6 py-3 text-sm">
                Read Our Craft Charter
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}