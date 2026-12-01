import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Store } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { extractApiError } from '../../utils/formatters';
import { PAGE_SHOWCASE_IMAGES } from '../../utils/craftMedia';
import ErrorMessage from '../../components/ErrorMessage';

export default function SellerLogin() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login({ email, password, expected_role: 'seller' });
      navigate('/seller/dashboard', { replace: true });
    } catch (err) {
      setError(extractApiError(err, 'Invalid seller credentials.').message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="border-b border-ivory-border bg-gradient-to-b from-[#F4EDE2] to-ivory px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <div className="card-surface mx-auto grid max-w-5xl grid-cols-1 overflow-hidden lg:grid-cols-12">
        {/* Left 40% Full-Height Rectangular Craft Image */}
        <div className="relative hidden bg-ivory-dark lg:col-span-5 lg:block">
          <img
            src={PAGE_SHOWCASE_IMAGES.sellerLogin}
            alt="Artisan studio workspace"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
          <div className="absolute right-6 bottom-6 left-6 text-white">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-gold-light">
              <Store className="h-4 w-4" />
              Varnika Artisan Studio Ledger
            </p>
            <p className="mt-1.5 font-serif text-lg font-medium leading-snug">
              Manage your brand storefront, craft inventory, and direct studio orders.
            </p>
          </div>
        </div>

        {/* Right 60% Form Panel */}
        <div className="p-8 sm:p-10 lg:col-span-7 lg:p-12">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-forest">
            Artisan Partner Portal
          </p>
          <h1 className="mt-1.5 font-serif text-3xl font-semibold text-ink">
            Seller Studio Sign In
          </h1>
          <p className="mt-2 text-sm text-ink-muted">
            Sign in to manage your craft brand profile, inventory, seasonal offers, and customer orders.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <ErrorMessage message={error} />

            <div>
              <label className="block text-sm font-medium text-ink">Registered Seller Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input-field mt-1"
              />
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label className="block text-sm font-medium text-ink">Password</label>
                <Link
                  to="/forgot-password"
                  className="text-xs font-semibold text-forest hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative mt-1">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input-field pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute top-1/2 right-3 -translate-y-1/2 text-ink-muted hover:text-ink"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={submitting} className="btn-forest w-full py-3">
              {submitting ? 'Signing In...' : 'Enter Seller Studio'}
            </button>
          </form>

          <div className="mt-6 space-y-2 border-t border-ivory-border pt-5 text-center text-sm text-ink-muted">
            <p>
              Don&apos;t have a seller account yet?{' '}
              <Link to="/seller/apply" className="font-semibold text-forest hover:underline">
                Apply to Become a Seller
              </Link>
            </p>
            <p className="text-xs">
              Looking to shop?{' '}
              <Link to="/login" className="font-semibold text-terracotta hover:underline">
                Buyer Sign In
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}