import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { extractApiError } from '../../utils/formatters';
import { PAGE_SHOWCASE_IMAGES } from '../../utils/craftMedia';
import ErrorMessage from '../../components/ErrorMessage';

export default function Login() {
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
      const user = await login({ email, password, expected_role: 'buyer' });
      navigate(user.role === 'seller' ? '/seller/dashboard' : '/buyer/dashboard', {
        replace: true,
      });
    } catch (err) {
      setError(extractApiError(err, 'Invalid buyer email or password.').message);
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
            src={PAGE_SHOWCASE_IMAGES.buyerLogin}
            alt="Handcrafted Indian artisan wares"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
          <div className="absolute right-6 bottom-6 left-6 text-white">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-gold-light">
              <ShieldCheck className="h-4 w-4" />
              Verified Craftsmanship
            </p>
            <p className="mt-1.5 font-serif text-lg font-medium leading-snug">
              Direct from independent Indian artisan studios to your home.
            </p>
          </div>
        </div>

        {/* Right 60% Form Panel */}
        <div className="p-8 sm:p-10 lg:col-span-7 lg:p-12">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-terracotta">
            Collector Sign In
          </p>
          <h1 className="mt-1.5 font-serif text-3xl font-semibold text-ink">
            Welcome Back to Varnika
          </h1>
          <p className="mt-2 text-sm text-ink-muted">
            Sign in to access your saved wishlist, shopping cart, delivery addresses, and orders.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <ErrorMessage message={error} />

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-ink">
                Email Address
              </label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="input-field mt-1"
              />
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label htmlFor="password" className="block text-sm font-medium text-ink">
                  Password
                </label>
                <Link
                  to="/forgot-password"
                  className="text-xs font-semibold text-forest hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative mt-1">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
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

            <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
              {submitting ? 'Signing In...' : 'Sign In'}
            </button>
          </form>

          <div className="mt-6 space-y-2 border-t border-ivory-border pt-5 text-center text-sm text-ink-muted">
            <p>
              New to Varnika?{' '}
              <Link to="/register" className="font-semibold text-terracotta hover:underline">
                Create Buyer Account
              </Link>
            </p>
            <p className="text-xs">
              Are you an artisan or craft studio?{' '}
              <Link to="/sell" className="font-semibold text-forest hover:underline">
                Visit Seller Studio Portal
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}