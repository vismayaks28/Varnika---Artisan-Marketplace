import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import { extractApiError } from '../../../utils/formatters';
import { PAGE_SHOWCASE_IMAGES } from '../../../utils/craftMedia';
import ErrorMessage from '../../../components/ErrorMessage';

export default function AdminLogin() {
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
      await login({ email, password, expected_role: 'admin' });
      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      setError(extractApiError(err, 'Invalid administrator credentials.').message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="border-b border-ivory-border bg-gradient-to-b from-[#F4EDE2] to-ivory px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <div className="card-surface mx-auto grid max-w-5xl grid-cols-1 overflow-hidden lg:grid-cols-12">
        {/* Left 40% Full-Height Image */}
        <div className="relative hidden bg-ivory-dark lg:col-span-5 lg:block">
          <img
            src={PAGE_SHOWCASE_IMAGES.aboutWorkshop}
            alt="Varnika Curation & Admin"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
          <div className="absolute right-6 bottom-6 left-6 text-white">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-gold-light">
              <ShieldCheck className="h-4 w-4" />
              Curation &amp; Governance
            </p>
            <p className="mt-1.5 font-serif text-lg font-medium leading-snug">
              Verify artisan workshops, review documents, and oversee customer support.
            </p>
          </div>
        </div>

        {/* Right 60% Form */}
        <div className="p-8 sm:p-10 lg:col-span-7 lg:p-12">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-forest">
            Administrator Access
          </p>
          <h1 className="mt-1.5 font-serif text-3xl font-semibold text-ink">
            Varnika Admin Sign In
          </h1>
          <p className="mt-2 text-sm text-ink-muted">
            Sign in with your administrator or superuser credentials to manage seller approvals
            and enquiries.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <ErrorMessage message={error} />

            <div>
              <label className="block text-sm font-medium text-ink">Admin Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@varnika.in"
                className="input-field mt-1"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-ink">Password</label>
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
              {submitting ? 'Authenticating...' : 'Sign In to Admin Portal'}
            </button>
          </form>

          <div className="mt-6 border-t border-ivory-border pt-4 text-center text-xs text-ink-muted">
            <Link to="/" className="font-semibold text-terracotta hover:underline">
              &larr; Return to Public Storefront
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}