import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin } from 'lucide-react';
import { productApi } from '../../../api/productApi';
import { getCategoryMedia } from '../../../utils/craftMedia';
import Loading from '../../../components/Loading';

export default function Categories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    productApi
      .getCategories()
      .then((res) => setCategories(res.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loading text="Loading Indian craft traditions..." />;

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="border-b border-ivory-border pb-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-terracotta">
          Indian Craft Disciplines
        </p>
        <h1 className="mt-1 font-serif text-3xl font-semibold text-ink sm:text-4xl">
          Explore All Craft Categories
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-muted">
          From wheel-thrown pottery and handloom textiles to hammered brassware, carved woodwork,
          and folk paintings—select a craft discipline below to explore verified studio pieces.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((cat) => {
          const media = getCategoryMedia(cat.value);
          return (
            <Link
              key={cat.value}
              to={`/shop?category=${cat.value}`}
              className="card-surface group flex flex-col overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:border-terracotta hover:shadow-lg"
            >
              <div className="relative aspect-[16/10] overflow-hidden bg-ivory-dark">
                <img
                  src={media.image}
                  alt={cat.label}
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
                <span className="absolute top-3.5 right-3.5 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-forest shadow-sm">
                  {cat.product_count} Product{cat.product_count === 1 ? '' : 's'}
                </span>
                <p className="absolute bottom-3 left-4 flex items-center gap-1 text-xs font-medium text-white">
                  <MapPin className="h-3.5 w-3.5" />
                  {media.region}
                </p>
              </div>

              <div className="flex flex-1 flex-col justify-between p-6">
                <div>
                  <h2 className="font-serif text-xl font-semibold text-ink group-hover:text-terracotta">
                    {cat.label}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-ink-muted">{media.tagline}</p>
                </div>

                <div className="mt-5 flex items-center gap-1.5 border-t border-ivory-border pt-4 text-xs font-semibold text-terracotta">
                  Browse {cat.label}
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}