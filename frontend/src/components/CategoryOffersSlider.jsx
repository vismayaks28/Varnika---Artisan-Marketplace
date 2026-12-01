import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  Leaf,
  ShieldCheck,
  PackageCheck,
  ArrowRight,
} from 'lucide-react';

const OFFER_SLIDES = [
  {
    id: 'pottery',
    eyebrow: 'EARTH-FIRED & HAND-THROWN. DIRECT FROM KILNS.',
    headline: 'Seasonal Studio Offers on Pottery & Ceramics',
    subtitle:
      'Explore wheel-thrown terracotta cookware, Jaipur blue pottery, and wood-fired stoneware directly from verified potter families.',
    ctaLabel: 'EXPLORE POTTERY OFFERS',
    ctaLink: '/shop?category=pottery&discounted=true',
    fallbackLink: '/shop?category=pottery',
    image:
      'https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=1000&q=85',
    bgClass: 'bg-[#E9ECE4]',
  },
  {
    id: 'textiles',
    eyebrow: 'NATURAL DYED & HANDWOVEN. HERITAGE LOOMS.',
    headline: 'Artisan Offers on Handloom & Textiles',
    subtitle:
      'Discover hand-spun cottons, block-printed table linens, and heirloom weaves crafted in small batches across Indian clusters.',
    ctaLabel: 'EXPLORE TEXTILE OFFERS',
    ctaLink: '/shop?category=textiles&discounted=true',
    fallbackLink: '/shop?category=textiles',
    image:
      'https://images.unsplash.com/photo-1606760227091-3dd870d97f1d?auto=format&fit=crop&w=1000&q=85',
    bgClass: 'bg-[#EFE8DC]',
  },
  {
    id: 'metalwork',
    eyebrow: 'HAMMERED BY HAND. TIMELESS BELL METAL & BRASS.',
    headline: 'Curated Studio Offers on Brass & Metalwork',
    subtitle:
      'From Moradabad etched brassware to Bastar Dhokra lost-wax sculptures—bring warm metallic craft into your home.',
    ctaLabel: 'EXPLORE METALWORK OFFERS',
    ctaLink: '/shop?category=metalwork&discounted=true',
    fallbackLink: '/shop?category=metalwork',
    image:
      'https://images.unsplash.com/photo-1584589167171-541ce45f1eea?auto=format&fit=crop&w=1000&q=85',
    bgClass: 'bg-[#ECE7DF]',
  },
  {
    id: 'woodwork',
    eyebrow: 'SUSTAINABLY CARVED. TRADITIONAL JOINERY.',
    headline: 'Workshop Offers on Carved Woodwork & Decor',
    subtitle:
      'Intricately chiseled rosewood boxes, teak serving trays, and sculptural home accents made by master woodworkers.',
    ctaLabel: 'EXPLORE WOODWORK OFFERS',
    ctaLink: '/shop?category=woodwork&discounted=true',
    fallbackLink: '/shop?category=woodwork',
    image:
      'https://images.unsplash.com/photo-1595428774223-ef52624120d2?auto=format&fit=crop&w=1000&q=85',
    bgClass: 'bg-[#E8ECE6]',
  },
  {
    id: 'jewelry',
    eyebrow: 'SMALL-BATCH ADORNMENT. HAND-FORGED IN INDIA.',
    headline: 'Special Studio Offers on Handcrafted Jewellery',
    subtitle:
      'Silver filigree, temple-inspired brass, and natural stone pieces shaped with generations-old goldsmith techniques.',
    ctaLabel: 'EXPLORE JEWELLERY OFFERS',
    ctaLink: '/shop?category=jewelry&discounted=true',
    fallbackLink: '/shop?category=jewelry',
    image:
      'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=1000&q=85',
    bgClass: 'bg-[#F1EAE0]',
  },
];

export default function CategoryOffersSlider() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  // Auto-slide every 10 seconds (10,000 ms)
  useEffect(() => {
    if (paused) return;
    const interval = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % OFFER_SLIDES.length);
    }, 10000);
    return () => clearInterval(interval);
  }, [paused]);

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + OFFER_SLIDES.length) % OFFER_SLIDES.length);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % OFFER_SLIDES.length);
  };

  const slide = OFFER_SLIDES[activeIndex];

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className={`relative overflow-hidden rounded-2xl border border-ivory-border transition-colors duration-700 ${slide.bgClass}`}
    >
      <div className="grid grid-cols-1 items-center lg:grid-cols-12">
        {/* Left Offer Copy & Trust Badges (matching reference banner layout) */}
        <div className="space-y-5 p-8 sm:p-12 lg:col-span-6 lg:py-14 lg:pl-14">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-forest">
            {slide.eyebrow}
          </p>

          <h2 className="font-serif text-3xl font-semibold leading-tight text-ink sm:text-4xl">
            {slide.headline}
          </h2>

          <p className="max-w-lg text-sm leading-relaxed text-ink-muted sm:text-base">
            {slide.subtitle}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              to={slide.ctaLink}
              className="btn-forest px-6 py-3 text-xs font-semibold tracking-wider uppercase"
            >
              {slide.ctaLabel}
            </Link>
            <Link
              to={slide.fallbackLink}
              className="inline-flex items-center gap-1 text-xs font-semibold text-ink hover:text-terracotta"
            >
              View All in Category
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {/* 3 Sustainability / Craft Guarantee Icons */}
          <div className="grid grid-cols-3 gap-3 border-t border-black/10 pt-5 text-xs font-medium text-ink">
            <div className="flex items-center gap-2">
              <Leaf className="h-4 w-4 shrink-0 text-forest" />
              <span>100% Handcrafted</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 shrink-0 text-forest" />
              <span>Verified Studios</span>
            </div>
            <div className="flex items-center gap-2">
              <PackageCheck className="h-4 w-4 shrink-0 text-forest" />
              <span>Plastic-Free Packing</span>
            </div>
          </div>
        </div>

        {/* Right Craft Showcase Image */}
        <div className="relative h-72 sm:h-96 lg:col-span-6 lg:h-[430px]">
          <img
            key={slide.id}
            src={slide.image}
            alt={slide.headline}
            className="h-full w-full object-cover transition-opacity duration-700"
          />
          <div className="pointer-events-none absolute inset-y-0 left-0 hidden w-20 bg-gradient-to-r from-[#E9ECE4]/70 to-transparent lg:block" />
        </div>
      </div>

      {/* Left / Right Slide Controls */}
      <button
        type="button"
        onClick={handlePrev}
        aria-label="Previous offer slide"
        className="absolute top-1/2 left-3 -translate-y-1/2 rounded-full border border-ivory-border bg-white/90 p-2 text-ink shadow-sm transition-transform hover:scale-105 hover:bg-white"
      >
        <ChevronLeft className="h-4 w-4" />
      </button>

      <button
        type="button"
        onClick={handleNext}
        aria-label="Next offer slide"
        className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full border border-ivory-border bg-white/90 p-2 text-ink shadow-sm transition-transform hover:scale-105 hover:bg-white"
      >
        <ChevronRight className="h-4 w-4" />
      </button>

      {/* Slide Progress Dots */}
      <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full bg-white/85 px-3 py-1.5 backdrop-blur">
        {OFFER_SLIDES.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setActiveIndex(idx)}
            aria-label={`Show ${item.id} offer`}
            className={`h-2 rounded-full transition-all duration-300 ${
              idx === activeIndex ? 'w-6 bg-forest' : 'w-2 bg-ink/25 hover:bg-ink/50'
            }`}
          />
        ))}
      </div>
    </div>
  );
}