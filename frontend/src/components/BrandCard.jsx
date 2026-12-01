import { Link } from 'react-router-dom';
import { MapPin, BadgeCheck, Clock, ArrowRight } from 'lucide-react';
import { resolveImageUrl } from '../utils/formatters';

export default function BrandCard({ brand }) {
  return (
    <div className="card-surface group flex flex-col justify-between p-6 transition-all duration-300 hover:-translate-y-1 hover:border-terracotta hover:shadow-lg">
      <div>
        <div className="flex items-center gap-4">
          {brand.brand_logo ? (
            <img
              src={resolveImageUrl(brand.brand_logo)}
              alt={brand.brand_name}
              className="h-16 w-16 shrink-0 rounded-tl-2xl rounded-br-2xl border border-ivory-border object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-tl-2xl rounded-br-2xl bg-terracotta-light font-serif text-2xl font-bold text-terracotta">
              {brand.brand_name?.[0]?.toUpperCase() || 'V'}
            </div>
          )}

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <h3 className="truncate font-serif text-lg font-semibold text-ink group-hover:text-terracotta">
                {brand.brand_name}
              </h3>
            </div>

            <div className="mt-1 flex flex-wrap items-center gap-2">
              {brand.is_verified ? (
                <span className="inline-flex items-center gap-1 rounded bg-forest-light px-2 py-0.5 text-[11px] font-semibold text-forest">
                  <BadgeCheck className="h-3 w-3" />
                  Verified Studio
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded bg-gold-light px-2 py-0.5 text-[11px] font-semibold text-[#876423]">
                  <Clock className="h-3 w-3" />
                  Registered Studio
                </span>
              )}
            </div>

            <p className="mt-1.5 flex items-center gap-1 text-xs text-ink-muted">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-terracotta" />
              <span className="truncate">{brand.manufacturing_location}</span>
            </p>
          </div>
        </div>

        {brand.craft_specialty && (
          <p className="mt-4 inline-block rounded bg-ivory-dark px-2.5 py-1 text-xs font-semibold text-forest">
            {brand.craft_specialty}
          </p>
        )}

        <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-ink-muted">
          {brand.brand_description || `Independent Indian craft studio led by ${brand.artisan_name}.`}
        </p>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-ivory-border pt-3.5">
        <span className="text-xs font-medium text-ink-muted">
          {brand.product_count} published work{brand.product_count === 1 ? '' : 's'}
        </span>
        <Link
          to={`/brands/${brand.id}`}
          className="inline-flex items-center gap-1 text-xs font-semibold text-terracotta hover:underline"
        >
          Visit Studio
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
        </Link>
      </div>
    </div>
  );
}