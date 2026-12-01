import { Link } from 'react-router-dom';
import {
  Compass,
  ShieldCheck,
  Hammer,
  HeartHandshake,
  Sparkles,
  MapPin,
  Store,
  CheckCircle2,
} from 'lucide-react';
import { PAGE_SHOWCASE_IMAGES } from '../../../utils/craftMedia';
import { useScrollReveal } from '../../../hooks/useScrollReveal';

function RevealBlock({ children, className = '' }) {
  const [ref, isVisible] = useScrollReveal();
  return (
    <section
      ref={ref}
      className={`reveal-section ${isVisible ? 'is-visible' : ''} ${className}`}
    >
      {children}
    </section>
  );
}

const JOURNEY_CHAPTERS = [
  {
    step: 'Chapter I',
    title: 'The Observation: Master Craft Hidden Behind Middlemen',
    text: 'Across India—from terracotta potter clusters in Kutch and blue-pottery kilns in Jaipur to handloom weavers in Varanasi and bell-metal casters in Bastar—extraordinary objects are shaped by families who have refined their skill over generations. Yet most makers remained invisible behind layers of distributors, losing both fair margins and credit for their craft.',
  },
  {
    step: 'Chapter II',
    title: 'The Idea: A Digital Studio Where Provenance Comes First',
    text: 'We built Varnika with a simple conviction: when a collector brings a handmade object into their home, they should know the hands that shaped it, the earth or fibre it came from, and the region that nurtured that tradition. Instead of an anonymous mass catalog, every product on Varnika is anchored to a real artisan brand page.',
  },
  {
    step: 'Chapter III',
    title: 'The Craft Experience: Built for Both Makers & Collectors',
    text: 'For buyers, Varnika offers a calm, transparent shopping experience—high-resolution craft photography, honest material and dimension specifications, persistent wishlists, and direct multi-studio checkout. For artisans, Varnika provides a dedicated Studio Ledger to manage inventory, seasonal offers, custom requests, and order fulfillment without technical friction.',
  },
];

const WHAT_WE_DO = [
  {
    title: 'Manual Workshop Verification',
    description:
      'Every artisan brand submits workshop locations, craft specialty details, and identity evidence before receiving our Verified Studio badge and publishing access.',
    icon: ShieldCheck,
    cardClass: 'bg-forest text-ivory',
    descClass: 'text-ivory/85',
  },
  {
    title: '100% Direct Studio Fulfillment',
    description:
      'When you place an order, items route straight to each maker’s studio. There are no warehouse markups—just direct care from the workshop to your doorstep.',
    icon: HeartHandshake,
    cardClass: 'bg-terracotta text-white',
    descClass: 'text-white/85',
  },
  {
    title: 'Living Heritage Documentation',
    description:
      'We preserve the story behind each piece—highlighting raw materials, regional techniques, care rituals, and customization options supplied by the maker.',
    icon: Hammer,
    cardClass: 'bg-[#EDE6DA] text-ink border border-ivory-border',
    descClass: 'text-ink-muted',
  },
];

export default function About() {
  return (
    <div className="overflow-x-hidden">
      {/* 1. Editorial Archway Hero */}
      <section className="border-b border-ivory-border bg-gradient-to-b from-[#F4EDE2] to-ivory">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-20">
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-terracotta">
              Our Story, Journey &amp; Craft Manifesto
            </p>
            <h1 className="mt-3 font-serif text-4xl font-semibold leading-[1.14] text-ink sm:text-5xl">
              Honouring the Hands Behind India&apos;s Living Craft Traditions.
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-ink-muted sm:text-lg">
              Varnika—meaning &ldquo;one who brings colour, form, and character&rdquo;—is an
              Indian artisan marketplace created to bridge the distance between independent rural
              and urban craft studios and homes that cherish authentic handmade work.
            </p>
            <div className="mt-8 flex flex-wrap gap-3.5">
              <Link to="/shop" className="btn-primary px-6 py-3">
                <Compass className="h-4 w-4" />
                Explore the Marketplace
              </Link>
              <Link to="/brands" className="btn-secondary px-6 py-3">
                Meet Registered Studios
              </Link>
            </div>
          </div>

          <div className="flex justify-center lg:col-span-5">
            <div className="arch-frame aspect-[3/4] w-full max-w-sm overflow-hidden border border-ivory-border bg-ivory-dark shadow-lg">
              <img
                src={PAGE_SHOWCASE_IMAGES.aboutHero}
                alt="Handcrafted vessels and Indian studio pottery"
                className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. Our Journey & Experience (3 Editorial Chapters) */}
      <RevealBlock className="mx-auto max-w-7xl px-4 pt-20 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-widest text-terracotta">
            The Journey So Far
          </p>
          <h2 className="mt-1 font-serif text-3xl font-semibold text-ink sm:text-4xl">
            Why We Built Varnika &amp; What We Learned Along the Way
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-ink-muted sm:text-base">
            Building Varnika started with conversations with potters, weavers, metalworkers, and
            woodcarvers who wanted a dignified digital home—not a discount bazaar that undervalues
            weeks of handwork.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {JOURNEY_CHAPTERS.map((chapter, idx) => (
            <div
              key={chapter.step}
              className={`card-surface stagger-${idx + 1} flex flex-col justify-between p-7 transition-all duration-300 hover:-translate-y-1 hover:shadow-md`}
            >
              <div>
                <span className="inline-block rounded bg-terracotta-light px-2.5 py-1 text-xs font-semibold text-terracotta">
                  {chapter.step}
                </span>
                <h3 className="mt-4 font-serif text-xl font-semibold leading-snug text-ink">
                  {chapter.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-ink-muted">{chapter.text}</p>
              </div>
            </div>
          ))}
        </div>
      </RevealBlock>

      {/* 3. What We Really Do (Leaf-Shaped Pillars) */}
      <RevealBlock className="mx-auto max-w-7xl px-4 pt-20 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-forest">
              Our Core Work
            </p>
            <h2 className="mt-1 font-serif text-3xl font-semibold text-ink">
              What Varnika Really Does Every Day
            </h2>
          </div>
          <p className="max-w-md text-sm text-ink-muted">
            Connecting authentic Indian craft disciplines with transparent e-commerce infrastructure.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
          {WHAT_WE_DO.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className={`leaf-card stagger-${idx + 1} p-8 shadow-sm transition-transform duration-300 hover:-translate-y-1 ${item.cardClass}`}
              >
                <Icon className="h-6 w-6" />
                <h3 className="mt-4 font-serif text-2xl font-semibold">{item.title}</h3>
                <p className={`mt-3 text-sm leading-relaxed ${item.descClass}`}>
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </RevealBlock>

      {/* 4. Organic Pebble Portrait: Inside the Artisan Experience */}
      <RevealBlock className="mx-auto max-w-7xl px-4 pt-20 sm:px-6 lg:px-8">
        <div className="card-surface grid grid-cols-1 items-center gap-10 p-8 sm:p-12 lg:grid-cols-12">
          <div className="flex justify-center lg:col-span-5">
            <div className="pebble-frame aspect-square w-full max-w-sm overflow-hidden border-2 border-ivory-border bg-ivory-dark shadow-md">
              <img
                src={PAGE_SHOWCASE_IMAGES.aboutWorkshop}
                alt="Master artisan working at the studio wheel"
                className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
              />
            </div>
          </div>

          <div className="space-y-5 lg:col-span-7">
            <p className="text-xs font-semibold uppercase tracking-widest text-terracotta">
              The Varnika Standard
            </p>
            <h2 className="font-serif text-3xl font-semibold leading-tight text-ink">
              No Fake Metrics. No Mass-Produced Imitations. Just Real Craft.
            </h2>
            <p className="text-sm leading-relaxed text-ink-muted sm:text-base">
              We believe trust is earned through honesty. You will never see inflated sales
              counters, fabricated testimonials, or synthetic discounts on Varnika. Every
              product price, stock count, offer window, and brand profile comes directly from the
              studio that created it.
            </p>

            <ul className="space-y-2.5 pt-1 text-sm text-ink">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-forest" />
                Covering Pottery, Textiles, Woodwork, Brass &amp; Metalwork, Jewellery, Folk Art &amp; more
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-forest" />
                Multi-studio cart &amp; split fulfillment so every artisan manages their own orders
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-forest" />
                Direct customisation enquiries between buyers and master craftspeople
              </li>
            </ul>
          </div>
        </div>
      </RevealBlock>

      {/* 5. Closing Call to Action Banner */}
      <RevealBlock className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-ivory-border bg-forest px-6 py-12 text-ivory sm:px-12">
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-gold-light">
                <Sparkles className="h-3.5 w-3.5" />
                Become Part of the Story
              </p>
              <h2 className="mt-2 font-serif text-2xl font-semibold sm:text-3xl">
                Whether you collect handmade objects or craft them with your own hands, Varnika is
                built for you.
              </h2>
              <p className="mt-3 flex items-center gap-1.5 text-xs text-ivory/80">
                <MapPin className="h-3.5 w-3.5" />
                Connecting craft clusters across Rajasthan, Gujarat, Uttar Pradesh, Odisha, Tamil
                Nadu, Karnataka, Assam &amp; beyond.
              </p>
            </div>

            <div className="flex flex-wrap gap-3.5 shrink-0">
              <Link to="/shop" className="btn-primary px-6 py-3">
                Start Exploring Crafts
              </Link>
              <Link
                to="/sell"
                className="inline-flex items-center gap-2 rounded-md border border-ivory/35 px-5 py-3 text-sm font-semibold text-ivory transition-colors hover:bg-white/10"
              >
                <Store className="h-4 w-4" />
                Apply as an Artisan
              </Link>
            </div>
          </div>
        </div>
      </RevealBlock>
    </div>
  );
}