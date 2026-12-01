import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Sparkles } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { extractApiError } from '../../utils/formatters';
import { PAGE_SHOWCASE_IMAGES } from '../../utils/craftMedia';
import ErrorMessage from '../../components/ErrorMessage';

export default function Register() {
  const { registerBuyer } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    location: '',
    password: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setFieldErrors({});
    setSubmitting(true);

    try {
      await registerBuyer(form);
      navigate('/buyer/dashboard', { replace: true });
    } catch (err) {
      const parsed = extractApiError(err, 'Could not create buyer account.');
      setError(parsed.message);
      setFieldErrors(parsed.fieldErrors);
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
            src={PAGE_SHOWCASE_IMAGES.buyerRegister}
            alt="Indian artisan craft collection"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
          <div className="absolute right-6 bottom-6 left-6 text-white">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-gold-light">
              <Sparkles className="h-4 w-4" />
              Collector Membership
            </p>
            <p className="mt-1.5 font-serif text-lg font-medium leading-snug">
              Save favourite pieces, track orders, and commission bespoke studio works.
            </p>
          </div>
        </div>

        {/* Right 60% Form Panel */}
        <div className="p-8 sm:p-10 lg:col-span-7 lg:p-12">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-terracotta">
            Join as a Collector
          </p>
          <h1 className="mt-1.5 font-serif text-3xl font-semibold text-ink">
            Create Your Buyer Account
          </h1>
          <p className="mt-2 text-sm text-ink-muted">
            Explore small-batch pottery, handlooms, brassware, and woodwork across India.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <ErrorMessage message={error} />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-ink">First Name *</label>
                <input
                  name="first_name"
                  type="text"
                  required
                  value={form.first_name}
                  onChange={handleChange}
                  className="input-field mt-1"
                />
                {fieldErrors.first_name && (
                  <p className="mt-1 text-xs text-red-700">{fieldErrors.first_name}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-ink">Last Name *</label>
                <input
                  name="last_name"
                  type="text"
                  required
                  value={form.last_name}
                  onChange={handleChange}
                  className="input-field mt-1"
                />
                {fieldErrors.last_name && (
                  <p className="mt-1 text-xs text-red-700">{fieldErrors.last_name}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-ink">Email Address *</label>
                <input
                  name="email"
                  type="email"
                  required
                  value={form.email}
                  onChange={handleChange}
                  className="input-field mt-1"
                />
                {fieldErrors.email && (
                  <p className="mt-1 text-xs text-red-700">{fieldErrors.email}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-ink">Phone Number *</label>
                <input
                  name="phone"
                  type="tel"
                  required
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="+91 98765 43210"
                  className="input-field mt-1"
                />
                {fieldErrors.phone && (
                  <p className="mt-1 text-xs text-red-700">{fieldErrors.phone}</p>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-ink">City &amp; State *</label>
              <input
                name="location"
                type="text"
                required
                value={form.location}
                onChange={handleChange}
                placeholder="e.g., Bengaluru, Karnataka"
                className="input-field mt-1"
              />
              {fieldErrors.location && (
                <p className="mt-1 text-xs text-red-700">{fieldErrors.location}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-ink">
                Password (min 8 characters, mix of letters &amp; numbers) *
              </label>
              <div className="relative mt-1">
                <input
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={8}
                  value={form.password}
                  onChange={handleChange}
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
              {fieldErrors.password && (
                <p className="mt-1 text-xs text-red-700">{fieldErrors.password}</p>
              )}
            </div>

            <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
              {submitting ? 'Creating Account...' : 'Create Buyer Account'}
            </button>
          </form>

          <div className="mt-6 space-y-2 border-t border-ivory-border pt-5 text-center text-sm text-ink-muted">
            <p>
              Already have a buyer account?{' '}
              <Link to="/login" className="font-semibold text-terracotta hover:underline">
                Sign In
              </Link>
            </p>
            <p className="text-xs">
              Want to sell handmade crafts on Varnika?{' '}
              <Link to="/sell" className="font-semibold text-forest hover:underline">
                Apply as an Artisan Brand
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}