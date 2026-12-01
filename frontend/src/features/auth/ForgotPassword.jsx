import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, KeyRound } from 'lucide-react';
import { authApi } from '../../api/authApi';
import { extractApiError } from '../../utils/formatters';
import { PAGE_SHOWCASE_IMAGES } from '../../utils/craftMedia';
import ErrorMessage from '../../components/ErrorMessage';

export default function ForgotPassword() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: '',
    phone: '',
    new_password: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSubmitting(true);
    try {
      const res = await authApi.resetPassword(form);
      setSuccess(res.data?.detail || 'Password reset successfully.');
      setTimeout(() => navigate('/login'), 1800);
    } catch (err) {
      setError(
        extractApiError(
          err,
          'Could not verify your account details. Please check your email and phone number.'
        ).message
      );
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
            src={PAGE_SHOWCASE_IMAGES.forgotPassword}
            alt="Varnika Handcrafted Studio"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
          <div className="absolute right-6 bottom-6 left-6 text-white">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-gold-light">
              <KeyRound className="h-4 w-4" />
              Account Security
            </p>
            <p className="mt-1.5 font-serif text-lg font-medium leading-snug">
              Verify your registered email and phone number to restore access.
            </p>
          </div>
        </div>

        {/* Right 60% Form Panel */}
        <div className="p-8 sm:p-10 lg:col-span-7 lg:p-12">
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-muted hover:text-ink"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Sign In
          </Link>

          <p className="mt-4 text-xs font-semibold uppercase tracking-[0.2em] text-terracotta">
            Account Recovery
          </p>
          <h1 className="mt-1.5 font-serif text-3xl font-semibold text-ink">
            Reset Your Password
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-ink-muted">
            Verify your registered email address and phone number to set a new password for your
            buyer or seller account.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <ErrorMessage message={error} />
            {success && (
              <div className="rounded-md border border-[#BFD6C9] bg-forest-light px-4 py-3 text-sm font-medium text-forest">
                {success} Redirecting to sign in...
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-ink">Registered Email *</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@example.com"
                className="input-field mt-1"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-ink">
                Registered Phone Number *
              </label>
              <input
                type="tel"
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+91 98765 43210"
                className="input-field mt-1"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-ink">
                New Password (minimum 8 characters) *
              </label>
              <div className="relative mt-1">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={8}
                  value={form.new_password}
                  onChange={(e) => setForm({ ...form, new_password: e.target.value })}
                  placeholder="Enter new password"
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
              {submitting ? 'Updating Password...' : 'Reset Password'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}