import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  BadgeCheck,
  ChevronLeft,
  ChevronRight,
  Heart,
  MapPin,
  Minus,
  Plus,
  Send,
  ShoppingBag,
  Truck,
  ShieldCheck,
  Headphones,
  X,
  ZoomIn,
  ZoomOut,
  CheckCircle2,
} from 'lucide-react';
import { productApi } from '../../../api/productApi';
import { buyerApi } from '../../../api/buyerApi';
import { useAuth } from '../../../context/AuthContext';
import { useStore } from '../../../context/StoreContext';
import {
  extractApiError,
  formatCurrency,
  resolveImageUrl,
} from '../../../utils/formatters';
import ProductCard from '../../../components/ProductCard';
import Loading from '../../../components/Loading';
import ErrorMessage from '../../../components/ErrorMessage';

export default function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, isBuyer } = useAuth();
  const { isWishlisted, toggleWishlist, addToCart } = useStore();

  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [brandProducts, setBrandProducts] = useState([]);

  // Slidable Gallery & White Lightbox Zoom State
  const [activeSlide, setActiveSlide] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [isZoomed, setIsZoomed] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 });

  const [activeTab, setActiveTab] = useState('description');
  const [quantity, setQuantity] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Custom enquiry state
  const [showEnquiryBox, setShowEnquiryBox] = useState(false);
  const [message, setMessage] = useState('');
  const [submittingEnquiry, setSubmittingEnquiry] = useState(false);
  const [enquirySuccess, setEnquirySuccess] = useState('');
  const [enquiryError, setEnquiryError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    setActiveSlide(0);
    setLightboxOpen(false);
    setIsZoomed(false);
    setActiveTab('description');
    setQuantity(1);
    setShowEnquiryBox(false);
    setEnquirySuccess('');
    setEnquiryError('');

    productApi
      .getProductById(id)
      .then((res) => {
        const prod = res.data;
        setProduct(prod);

        productApi
          .getProducts({ category: prod.category })
          .then((catRes) => {
            const list = catRes.data.results || catRes.data || [];
            setRelatedProducts(list.filter((p) => p.id !== prod.id).slice(0, 4));
          })
          .catch(() => {});

        if (prod.brand?.id) {
          productApi
            .getBrandById(prod.brand.id)
            .then((brandRes) => {
              const bList = brandRes.data.products || [];
              setBrandProducts(bList.filter((p) => p.id !== prod.id).slice(0, 4));
            })
            .catch(() => {});
        } else {
          setBrandProducts([]);
        }
      })
      .catch((err) => {
        setError(extractApiError(err, 'Unable to load product details.').message);
      })
      .finally(() => setLoading(false));
  }, [id]);

  // Keyboard navigation inside White Lightbox
  useEffect(() => {
    if (!lightboxOpen || !product) return;
    const total = 1 + (product.additional_images?.length || 0);
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setLightboxOpen(false);
        setIsZoomed(false);
      } else if (e.key === 'ArrowRight') {
        setIsZoomed(false);
        setActiveSlide((prev) => (prev + 1) % total);
      } else if (e.key === 'ArrowLeft') {
        setIsZoomed(false);
        setActiveSlide((prev) => (prev - 1 + total) % total);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxOpen, product]);

  if (loading) return <Loading text="Loading craft details..." />;
  if (error || !product) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <ErrorMessage message={error || 'Product not found.'} />
      </div>
    );
  }

  const allImages = [
    resolveImageUrl(product.image),
    ...(product.additional_images || []).map((img) => resolveImageUrl(img.image)),
  ];
  const currentImage = allImages[activeSlide] || allImages[0];

  const nextSlide = (e) => {
    if (e) e.stopPropagation();
    setIsZoomed(false);
    setActiveSlide((prev) => (prev + 1) % allImages.length);
  };

  const prevSlide = (e) => {
    if (e) e.stopPropagation();
    setIsZoomed(false);
    setActiveSlide((prev) => (prev - 1 + allImages.length) % allImages.length);
  };

  const handleMouseMoveZoom = (e) => {
    if (!isZoomed) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomOrigin({ x, y });
  };

  const inStock = product.is_available && product.stock_quantity > 0;
  const maxQty = Math.max(1, product.stock_quantity || 1);
  const wishlisted = isWishlisted(product.id);

  const handleAddToCart = async () => {
    if (!inStock) return;
    if (!isAuthenticated || !isBuyer) {
      navigate('/login');
      return;
    }
    await addToCart(product.id, quantity);
  };

  const handleBuyNow = async () => {
    if (!inStock) return;
    if (!isAuthenticated || !isBuyer) {
      navigate('/login');
      return;
    }
    const res = await addToCart(product.id, quantity);
    if (res && !res.requiresAuth) {
      navigate('/buyer/checkout');
    }
  };

  const handleWishlist = async () => {
    if (!isAuthenticated || !isBuyer) {
      navigate('/login');
      return;
    }
    await toggleWishlist(product.id);
  };

  const handleEnquirySubmit = async (e) => {
    e.preventDefault();
    setEnquiryError('');
    setEnquirySuccess('');
    if (message.trim().length < 10) {
      setEnquiryError('Please write at least 10 characters explaining your customization or bulk enquiry.');
      return;
    }
    setSubmittingEnquiry(true);
    try {
      await buyerApi.createEnquiry({ product: product.id, message: message.trim() });
      setMessage('');
      setEnquirySuccess('Your custom enquiry has been sent to the artisan.');
    } catch (err) {
      setEnquiryError(extractApiError(err, 'Could not send enquiry.').message);
    } finally {
      setSubmittingEnquiry(false);
    }
  };

  const additionalSpecs = [
    { label: 'Craft Category', value: product.category_display },
    { label: 'Craft Origin / Region', value: product.location },
    { label: 'Artisan Studio', value: product.brand?.brand_name },
    { label: 'Primary Material', value: product.material || 'Natural Studio-Sourced Material' },
    { label: 'Craft Technique', value: product.craft_technique || 'Traditional Handcrafted Process' },
    { label: 'Dimensions', value: product.dimensions || 'Hand-measured small-batch proportions' },
    { label: 'Weight', value: product.weight || 'Varies slightly by handcraft batch' },
    { label: 'Color / Finish', value: product.color || 'Natural Studio Finish' },
    { label: 'Workshop Dispatch', value: product.processing_time || 'Dispatched in 3–5 business days' },
    {
      label: 'Custom Orders',
      value: product.is_customizable ? 'Accepted on request via studio enquiry' : 'Standard studio edition',
    },
  ].filter((item) => Boolean(item.value));

  return (
    <div>
      {/* Top Breadcrumb Page Header */}
      <div className="border-b border-ivory-border bg-ivory-dark/70 py-7 text-center">
        <h1 className="font-serif text-2xl font-semibold text-ink sm:text-3xl">
          {product.category_display}
        </h1>
        <nav className="mt-1.5 flex items-center justify-center gap-2 text-xs text-ink-muted">
          <Link to="/" className="hover:text-terracotta">
            Home
          </Link>
          <span>/</span>
          <Link to="/shop" className="hover:text-terracotta">
            Shop
          </Link>
          <span>/</span>
          <span className="font-medium text-ink">Product Details</span>
        </nav>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Balanced Two-Column Product Showcase (zero awkward dead whitespace) */}
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
          {/* Left: Balanced 4:3 Slidable Gallery + Thumbnails */}
          <div className="space-y-3.5 lg:col-span-6">
            <div
              onClick={() => {
                setIsZoomed(false);
                setLightboxOpen(true);
              }}
              className="group relative aspect-[4/3] max-h-[460px] w-full cursor-zoom-in overflow-hidden rounded-xl border border-ivory-border bg-white shadow-sm"
            >
              <img
                src={currentImage}
                alt={`${product.name} - view ${activeSlide + 1}`}
                className="h-full w-full object-contain p-2 transition-transform duration-500 group-hover:scale-[1.03]"
              />

              {product.has_active_offer && product.discount_percentage > 0 && (
                <span className="absolute top-3.5 left-3.5 rounded bg-forest px-3 py-1 text-xs font-semibold text-white">
                  {product.discount_percentage}% OFF
                </span>
              )}

              {allImages.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={prevSlide}
                    aria-label="Previous image"
                    className="absolute top-1/2 left-3 -translate-y-1/2 rounded-md bg-white/95 p-2 text-ink shadow-md transition-colors hover:bg-forest hover:text-white"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={nextSlide}
                    aria-label="Next image"
                    className="absolute top-1/2 right-3 -translate-y-1/2 rounded-md bg-forest p-2 text-white shadow-md transition-colors hover:bg-forest-hover"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </>
              )}

              <span className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-md border border-ivory-border bg-white/95 px-2.5 py-1 text-xs font-semibold text-ink shadow-sm">
                <ZoomIn className="h-3.5 w-3.5 text-forest" />
                Click to Zoom ({activeSlide + 1}/{allImages.length})
              </span>
            </div>

            {allImages.length > 1 && (
              <div className="flex flex-wrap gap-2.5">
                {allImages.map((imgUrl, idx) => (
                  <button
                    key={`${imgUrl}-${idx}`}
                    type="button"
                    onClick={() => setActiveSlide(idx)}
                    className={`h-16 w-16 overflow-hidden rounded-lg border-2 bg-white transition-all ${
                      activeSlide === idx
                        ? 'border-forest shadow-sm'
                        : 'border-ivory-border opacity-75 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={imgUrl}
                      alt={`Thumbnail ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Structured Product Info, Key Specs & Purchase Controls */}
          <div className="space-y-5 lg:col-span-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-terracotta">
                {product.category_display}
              </p>
              <div className="mt-1 flex flex-wrap items-center gap-3">
                <h2 className="font-serif text-3xl font-semibold text-ink">{product.name}</h2>
                <span
                  className={`rounded-full border px-3 py-0.5 text-xs font-semibold ${
                    inStock
                      ? 'border-[#BFD6C9] bg-forest-light text-forest'
                      : 'border-red-200 bg-red-50 text-red-700'
                  }`}
                >
                  {inStock ? `In Stock (${product.stock_quantity})` : 'Out of Stock'}
                </span>
              </div>

              {product.brand && (
                <div className="mt-2 flex items-center gap-1.5 text-sm">
                  <span className="text-ink-muted">Handcrafted by</span>
                  {product.brand.id ? (
                    <Link
                      to={`/brands/${product.brand.id}`}
                      className="inline-flex items-center gap-1 font-semibold text-forest hover:underline"
                    >
                      {product.brand.brand_name}
                      {product.brand.is_verified && <BadgeCheck className="h-4 w-4 text-forest" />}
                    </Link>
                  ) : (
                    <span className="font-semibold text-ink">{product.brand.brand_name}</span>
                  )}
                </div>
              )}

              <div className="mt-4 flex flex-wrap items-baseline gap-3">
                <span className="font-serif text-2xl font-semibold text-ink">
                  {formatCurrency(product.price)}
                </span>
                {product.has_active_offer && product.original_price && (
                  <>
                    <span className="text-base text-ink-muted line-through">
                      {formatCurrency(product.original_price)}
                    </span>
                    {product.offer_label && (
                      <span className="rounded bg-terracotta-light px-2.5 py-0.5 text-xs font-semibold text-terracotta">
                        {product.offer_label}
                      </span>
                    )}
                  </>
                )}
              </div>

              <p className="mt-3 text-sm leading-relaxed text-ink-muted">
                {product.short_description || product.description}
              </p>
            </div>

            {/* Compact Craft Highlights Grid */}
            <div className="grid grid-cols-2 gap-2.5 rounded-lg border border-ivory-border bg-white p-3.5 text-xs">
              <div>
                <span className="text-ink-muted">Craft Origin:</span>{' '}
                <strong className="text-ink">{product.location}</strong>
              </div>
              {product.material && (
                <div>
                  <span className="text-ink-muted">Material:</span>{' '}
                  <strong className="text-ink">{product.material}</strong>
                </div>
              )}
              {product.craft_technique && (
                <div>
                  <span className="text-ink-muted">Technique:</span>{' '}
                  <strong className="text-ink">{product.craft_technique}</strong>
                </div>
              )}
              {product.dimensions && (
                <div>
                  <span className="text-ink-muted">Dimensions:</span>{' '}
                  <strong className="text-ink">{product.dimensions}</strong>
                </div>
              )}
              {product.sku && (
                <div>
                  <span className="text-ink-muted">Studio SKU:</span>{' '}
                  <strong className="text-ink">{product.sku}</strong>
                </div>
              )}
            </div>

            {/* Quantity Stepper + Add To Cart + Buy Now + Wishlist */}
            <div className="flex flex-wrap items-center gap-3 border-y border-ivory-border py-4">
              {inStock && (
                <div className="inline-flex items-center rounded-md border border-ivory-border bg-white">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    disabled={quantity <= 1}
                    className="px-3 py-2.5 text-ink hover:text-terracotta disabled:opacity-40"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-10 text-center text-sm font-semibold text-ink">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                    disabled={quantity >= maxQty}
                    className="px-3 py-2.5 text-ink hover:text-terracotta disabled:opacity-40"
                    aria-label="Increase quantity"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}

              <button
                type="button"
                disabled={!inStock}
                onClick={handleAddToCart}
                className="btn-forest px-6 py-3 text-xs font-semibold uppercase tracking-wider"
              >
                <ShoppingBag className="h-4 w-4" />
                {inStock ? 'Add To Cart' : 'Out of Stock'}
              </button>
{product.is_brand_verified ? (
            <div className="mt-4 flex items-center gap-2 rounded-lg border border-[#BFD6C9] bg-forest-light px-4 py-3 text-xs font-medium text-forest">
              <ShieldCheck className="h-4 w-4 shrink-0" />
              <span>
                <strong>Verified Varnika Studio:</strong> Identity and workshop credentials have
                been reviewed by our curation team.
              </span>
            </div>
          ) : (
            <div className="mt-4 rounded-lg border border-amber-300 bg-amber-50 p-4 text-xs leading-relaxed text-amber-950">
              <p className="font-semibold uppercase tracking-wider text-amber-900">
                ⚠ Unverified Seller Account — Important Buyer Notice
              </p>
              <p className="mt-1">
                {product.verification_disclaimer ||
                  'This product is listed by an unverified seller account. Please verify details carefully before purchasing—Varnika takes no responsibility or action regarding orders from unverified studios.'}
              </p>
            </div>
          )}
              <button
                type="button"
                disabled={!inStock}
                onClick={handleBuyNow}
                className="rounded-md bg-[#C8963E] px-6 py-3 text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-[#B2822E] disabled:opacity-50"
              >
                Buy Now
              </button>

              <button
                type="button"
                onClick={handleWishlist}
                className="rounded-md border border-ivory-border bg-white p-3 text-ink transition-colors hover:border-terracotta hover:text-terracotta"
                title={wishlisted ? 'Remove from Wishlist' : 'Save to Wishlist'}
              >
                <Heart
                  className={`h-4 w-4 ${wishlisted ? 'fill-terracotta text-terracotta' : ''}`}
                />
              </button>
            </div>

            {isAuthenticated && isBuyer && (
              <div>
                <button
                  type="button"
                  onClick={() => setShowEnquiryBox((v) => !v)}
                  className="text-xs font-semibold text-forest hover:underline"
                >
                  {showEnquiryBox
                    ? 'Hide Custom Enquiry Form'
                    : 'Need bespoke sizing or bulk order? Message the Artisan Studio'}
                </button>

                {showEnquiryBox && (
                  <form onSubmit={handleEnquirySubmit} className="card-surface mt-3 space-y-3 p-4">
                    <ErrorMessage message={enquiryError} />
                    {enquirySuccess && (
                      <p className="rounded bg-forest-light px-3 py-2 text-xs font-medium text-forest">
                        {enquirySuccess}
                      </p>
                    )}
                    <textarea
                      rows={3}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Ask the studio about custom dimensions, finishes, or bulk gifting..."
                      className="input-field text-xs"
                    />
                    <button type="submit" disabled={submittingEnquiry} className="btn-secondary py-2 text-xs">
                      <Send className="h-3.5 w-3.5" />
                      {submittingEnquiry ? 'Sending...' : 'Send Custom Enquiry'}
                    </button>
                  </form>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Tabbed Details Section (Description | Additional Information | Artisan Studio) */}
        <div className="mt-14">
          <div className="flex flex-wrap justify-center gap-8 border-b border-ivory-border">
            <button
              type="button"
              onClick={() => setActiveTab('description')}
              className={`border-b-2 pb-3 font-serif text-base font-semibold transition-colors ${
                activeTab === 'description'
                  ? 'border-forest text-ink'
                  : 'border-transparent text-ink-muted hover:text-ink'
              }`}
            >
              Description
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('additional')}
              className={`border-b-2 pb-3 font-serif text-base font-semibold transition-colors ${
                activeTab === 'additional'
                  ? 'border-forest text-ink'
                  : 'border-transparent text-ink-muted hover:text-ink'
              }`}
            >
              Additional Information
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('studio')}
              className={`border-b-2 pb-3 font-serif text-base font-semibold transition-colors ${
                activeTab === 'studio'
                  ? 'border-forest text-ink'
                  : 'border-transparent text-ink-muted hover:text-ink'
              }`}
            >
              Artisan Studio
            </button>
          </div>

          <div className="mx-auto max-w-4xl py-8">
            {activeTab === 'description' && (
              <div className="space-y-5 text-sm leading-relaxed text-ink-muted sm:text-base">
                <p className="whitespace-pre-line text-ink">{product.description}</p>

                {product.care_instructions && (
                  <div className="rounded-lg border border-ivory-border bg-white p-5">
                    <h3 className="font-serif text-base font-semibold text-ink">
                      Care &amp; Maintenance Ritual
                    </h3>
                    <p className="mt-1.5 whitespace-pre-line text-sm text-ink-muted">
                      {product.care_instructions}
                    </p>
                  </div>
                )}

                <ul className="space-y-2 pt-2 text-sm text-ink">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-forest" />
                    100% authentic small-batch Indian handcraft
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-forest" />
                    Dispatched directly from {product.location}
                  </li>
                </ul>
              </div>
            )}

            {activeTab === 'additional' && (
              <dl className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                {additionalSpecs.map((spec) => (
                  <div
                    key={spec.label}
                    className="rounded-lg border border-ivory-border bg-white px-4 py-3.5"
                  >
                    <dt className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                      {spec.label}
                    </dt>
                    <dd className="mt-1 text-sm font-medium text-ink">{spec.value}</dd>
                  </div>
                ))}
              </dl>
            )}

            {activeTab === 'studio' && product.brand && (
              <div className="card-surface p-6 sm:p-8">
                <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
                  <div className="flex items-start gap-4">
                    {product.brand.brand_logo ? (
                      <img
                        src={resolveImageUrl(product.brand.brand_logo)}
                        alt={product.brand.brand_name}
                        className="h-16 w-16 shrink-0 rounded-lg border border-ivory-border object-cover"
                      />
                    ) : (
                      <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg bg-terracotta-light font-serif text-2xl font-bold text-terracotta">
                        {product.brand.brand_name?.[0]?.toUpperCase() || 'V'}
                      </div>
                    )}
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-serif text-xl font-semibold text-ink">
                          {product.brand.brand_name}
                        </h3>
                        {product.brand.is_verified && (
                          <span className="inline-flex items-center gap-1 rounded bg-forest-light px-2 py-0.5 text-xs font-semibold text-forest">
                            <BadgeCheck className="h-3.5 w-3.5" />
                            Verified Brand
                          </span>
                        )}
                      </div>
                      <p className="mt-1 flex items-center gap-1 text-xs text-ink-muted">
                        <MapPin className="h-3.5 w-3.5" />
                        {product.brand.manufacturing_location}
                      </p>
                      <p className="mt-2.5 text-sm leading-relaxed text-ink-muted">
                        {product.brand.brand_description}
                      </p>
                    </div>
                  </div>

                  {product.brand.id && (
                    <Link to={`/brands/${product.brand.id}`} className="btn-secondary shrink-0">
                      Visit Studio
                    </Link>
                  )}
                </div>

                {brandProducts.length > 0 && (
                  <div className="mt-8 border-t border-ivory-border pt-6">
                    <h4 className="font-serif text-base font-semibold text-ink">
                      More Works From {product.brand.brand_name}
                    </h4>
                    <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                      {brandProducts.map((item) => (
                        <ProductCard key={`brand-${item.id}`} product={item} />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Explore Related Products */}
        {relatedProducts.length > 0 && (
          <section className="mt-12 border-t border-ivory-border pt-12">
            <div className="text-center">
              <p className="text-xs font-semibold uppercase tracking-widest text-ink-muted">
                Related Products
              </p>
              <h2 className="mt-1 font-serif text-2xl font-semibold text-ink sm:text-3xl">
                Explore <span className="text-[#B38B3F]">Related Products</span>
              </h2>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {relatedProducts.map((item) => (
                <ProductCard key={`rel-${item.id}`} product={item} />
              ))}
            </div>
          </section>
        )}

        {/* Bottom Store Guarantee Strip */}
        <div className="mt-14 grid grid-cols-1 gap-6 border-t border-ivory-border pt-10 sm:grid-cols-3">
          <div className="flex items-center gap-3.5">
            <span className="rounded-full bg-[#F2E6D0] p-3 text-[#9B7228]">
              <Truck className="h-5 w-5" />
            </span>
            <div>
              <h3 className="font-serif text-sm font-semibold text-ink">Free Shipping</h3>
              <p className="text-xs text-ink-muted">Complimentary across India above ₹2,000</p>
            </div>
          </div>

          <div className="flex items-center gap-3.5">
            <span className="rounded-full bg-[#F2E6D0] p-3 text-[#9B7228]">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <div>
              <h3 className="font-serif text-sm font-semibold text-ink">Verified Checkout</h3>
              <p className="text-xs text-ink-muted">Server-verified orders &amp; studio tracking</p>
            </div>
          </div>

          <div className="flex items-center gap-3.5">
            <span className="rounded-full bg-[#F2E6D0] p-3 text-[#9B7228]">
              <Headphones className="h-5 w-5" />
            </span>
            <div>
              <h3 className="font-serif text-sm font-semibold text-ink">Artisan Support</h3>
              <p className="text-xs text-ink-muted">Direct enquiries &amp; craft care assistance</p>
            </div>
          </div>
        </div>
      </div>

      {/* PURE WHITE BACKGROUND SLIDABLE & ZOOMABLE POPUP LIGHTBOX */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 flex flex-col bg-white"
          role="dialog"
          aria-modal="true"
        >
          <div className="flex items-center justify-between border-b border-ivory-border bg-white px-4 py-3 sm:px-8">
            <div className="text-xs font-medium text-ink-muted">
              <span className="font-serif text-sm font-semibold text-ink">{product.name}</span>
              <span className="ml-3">
                Image {activeSlide + 1} of {allImages.length}
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setIsZoomed((z) => !z)}
                className="inline-flex items-center gap-1.5 rounded-md border border-ivory-border bg-ivory px-3 py-1.5 text-xs font-semibold text-ink hover:border-forest"
              >
                {isZoomed ? (
                  <>
                    <ZoomOut className="h-4 w-4 text-terracotta" />
                    Reset Zoom (1x)
                  </>
                ) : (
                  <>
                    <ZoomIn className="h-4 w-4 text-forest" />
                    Zoom In (2x)
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setLightboxOpen(false);
                  setIsZoomed(false);
                }}
                aria-label="Close image popup"
                className="rounded-md border border-ivory-border bg-white p-2 text-ink hover:bg-ivory-dark"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          <div className="relative flex flex-1 items-center justify-center overflow-hidden bg-white p-4 sm:p-10">
            <div
              onClick={() => setIsZoomed((z) => !z)}
              onMouseMove={handleMouseMoveZoom}
              className={`relative flex h-full w-full max-w-4xl items-center justify-center overflow-hidden bg-white ${
                isZoomed ? 'cursor-zoom-out' : 'cursor-zoom-in'
              }`}
            >
              <img
                src={currentImage}
                alt={`${product.name} enlarged`}
                style={
                  isZoomed
                    ? {
                        transform: 'scale(2)',
                        transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                      }
                    : { transform: 'scale(1)' }
                }
                className="max-h-[72vh] w-auto select-none object-contain transition-transform duration-200"
              />
            </div>

            {allImages.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={prevSlide}
                  aria-label="Previous photo"
                  className="absolute left-4 rounded-full border border-ivory-border bg-white p-3 text-ink shadow-md hover:border-forest hover:text-forest sm:left-8"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={nextSlide}
                  aria-label="Next photo"
                  className="absolute right-4 rounded-full border border-ivory-border bg-white p-3 text-ink shadow-md hover:border-forest hover:text-forest sm:right-8"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </>
            )}
          </div>

          {allImages.length > 1 && (
            <div className="flex justify-center gap-3 border-t border-ivory-border bg-white px-4 py-3">
              {allImages.map((imgUrl, idx) => (
                <button
                  key={`lb-${imgUrl}-${idx}`}
                  type="button"
                  onClick={() => {
                    setIsZoomed(false);
                    setActiveSlide(idx);
                  }}
                  className={`h-14 w-14 overflow-hidden rounded-md border-2 bg-white transition-all ${
                    activeSlide === idx
                      ? 'border-forest scale-105'
                      : 'border-ivory-border opacity-65 hover:opacity-100'
                  }`}
                >
                  <img
                    src={imgUrl}
                    alt={`Popup thumb ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}