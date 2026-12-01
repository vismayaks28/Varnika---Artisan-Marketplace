import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  AlertCircle,
  FileText,
  MapPin,
  Mail,
  Phone,
  ShoppingBag,
  Trash2,
} from 'lucide-react';
import { adminApi } from '../../../api/adminApi';
import { extractApiError, resolveImageUrl } from '../../../utils/formatters';
import Loading from '../../../components/Loading';
import ErrorMessage from '../../../components/ErrorMessage';

const STATUS_TABS = [
  { value: '', label: 'All Studios' },
  { value: 'pending', label: 'Pending Review' },
  { value: 'info_required', label: 'Info Required' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' },
];

export default function AdminSellers() {
  const [sellers, setSellers] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [notesById, setNotesById] = useState({});
  const [savingId, setSavingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  const fetchSellers = (status = statusFilter) => {
    setLoading(true);
    setError('');
    adminApi
      .getSellers(status)
      .then((res) => {
        const list = res.data || [];
        setSellers(list);
        const initialNotes = {};
        list.forEach((s) => {
          initialNotes[s.id] = s.admin_notes || '';
        });
        setNotesById(initialNotes);
      })
      .catch((err) => setError(extractApiError(err, 'Unable to load seller applications.').message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchSellers(statusFilter);
  }, [statusFilter]);

  const handleDecision = async (sellerId, verification_status) => {
    setSavingId(sellerId);
    setFeedback('');
    setError('');
    try {
      await adminApi.verifySeller(sellerId, {
        verification_status,
        admin_notes: notesById[sellerId] || '',
      });
      setFeedback(`Updated studio status to "${verification_status.replace('_', ' ')}".`);
      fetchSellers(statusFilter);
    } catch (err) {
      setError(extractApiError(err, 'Failed to update seller status.').message);
    } finally {
      setSavingId(null);
    }
  };

  const handleRemoveAccount = async (seller) => {
    const confirmed = window.confirm(
      `Permanently remove seller account "${seller.brand_name}" (${seller.email}) and all of its products? This action cannot be undone.`
    );
    if (!confirmed) return;

    setSavingId(seller.id);
    setFeedback('');
    setError('');
    try {
      const res = await adminApi.deleteSeller(seller.id);
      setFeedback(res.data?.detail || `Removed seller account "${seller.brand_name}".`);
      fetchSellers(statusFilter);
    } catch (err) {
      setError(extractApiError(err, 'Failed to remove seller account.').message);
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-terracotta">
          Studio Curation
        </p>
        <h1 className="mt-1 font-serif text-3xl font-semibold text-ink">
          Seller Verification &amp; Accounts
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Inspect studio credentials, monitor customer orders per seller, approve storefronts, or
          remove accounts.
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab.value}
            type="button"
            onClick={() => setStatusFilter(tab.value)}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
              statusFilter === tab.value
                ? 'bg-forest text-ivory'
                : 'border border-ivory-border bg-white text-ink-muted hover:text-ink'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <ErrorMessage message={error} />
      {feedback && (
        <div className="rounded-md border border-[#BFD6C9] bg-forest-light px-4 py-3 text-sm font-medium text-forest">
          {feedback}
        </div>
      )}

      {loading ? (
        <Loading text="Loading artisan applications..." />
      ) : sellers.length === 0 ? (
        <div className="card-surface p-10 text-center text-sm text-ink-muted">
          No seller applications found under this filter.
        </div>
      ) : (
        <div className="space-y-6">
          {sellers.map((seller) => (
            <div key={seller.id} className="card-surface p-6">
              <div className="flex flex-col justify-between gap-4 border-b border-ivory-border pb-4 sm:flex-row sm:items-start">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h2 className="font-serif text-xl font-semibold text-ink">
                      {seller.brand_name}
                    </h2>
                    <span
                      className={`rounded-full px-3 py-0.5 text-xs font-semibold capitalize ${
                        seller.verification_status === 'approved'
                          ? 'bg-forest-light text-forest'
                          : seller.verification_status === 'rejected'
                          ? 'bg-red-50 text-red-700'
                          : 'bg-gold-light text-[#876423]'
                      }`}
                    >
                      {seller.verification_status.replace('_', ' ')}
                    </span>
                  </div>

                  <p className="mt-1 text-sm font-medium text-forest">{seller.craft_specialty}</p>

                  {/* Seller Performance & Order Metrics */}
                  <div className="mt-3 flex flex-wrap gap-3">
                    <span className="inline-flex items-center gap-1.5 rounded-md bg-ivory-dark px-3 py-1 text-xs font-semibold text-ink">
                      <ShoppingBag className="h-3.5 w-3.5 text-terracotta" />
                      {seller.customer_order_count ?? 0} Customer Order(s) ({seller.units_sold ?? 0}{' '}
                      items sold)
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-md bg-ivory-dark px-3 py-1 text-xs font-semibold text-ink">
                      {seller.product_count} Listed Product(s)
                    </span>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-4 text-xs text-ink-muted">
                    <span>
                      Applicant: <strong className="text-ink">{seller.artisan_name}</strong>
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Mail className="h-3.5 w-3.5" />
                      {seller.email}
                    </span>
                    {seller.phone && (
                      <span className="inline-flex items-center gap-1">
                        <Phone className="h-3.5 w-3.5" />
                        {seller.phone}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-terracotta" />
                      {seller.manufacturing_location}
                    </span>
                  </div>
                </div>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-ink-muted">
                {seller.brand_description}
              </p>

              {/* Uploaded Verification Documents */}
              <div className="mt-4 flex flex-wrap gap-3">
                {seller.identity_document && (
                  <a
                    href={resolveImageUrl(seller.identity_document)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-md border border-ivory-border bg-ivory px-3 py-2 text-xs font-semibold text-ink hover:border-forest"
                  >
                    <FileText className="h-4 w-4 text-forest" />
                    View Identity / Business Document
                  </a>
                )}
                {seller.workshop_evidence && (
                  <a
                    href={resolveImageUrl(seller.workshop_evidence)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-md border border-ivory-border bg-ivory px-3 py-2 text-xs font-semibold text-ink hover:border-forest"
                  >
                    <FileText className="h-4 w-4 text-terracotta" />
                    View Workshop Craft Evidence
                  </a>
                )}
              </div>

              {seller.additional_notes && (
                <p className="mt-3 rounded bg-ivory-dark px-3 py-2 text-xs text-ink">
                  <strong>Applicant Notes:</strong> {seller.additional_notes}
                </p>
              )}

              {/* Admin Notes & Action Controls */}
              <div className="mt-5 border-t border-ivory-border pt-4">
                <label className="block text-xs font-semibold uppercase tracking-wider text-ink-muted">
                  Administrator Review Note (Visible to Seller)
                </label>
                <input
                  type="text"
                  value={notesById[seller.id] ?? ''}
                  onChange={(e) =>
                    setNotesById((prev) => ({ ...prev, [seller.id]: e.target.value }))
                  }
                  placeholder="Optional feedback or requested clarification..."
                  className="input-field mt-1.5 text-sm"
                />

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap gap-2.5">
                    <button
                      type="button"
                      disabled={savingId === seller.id}
                      onClick={() => handleDecision(seller.id, 'approved')}
                      className="btn-forest py-2 text-xs"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      Approve Studio
                    </button>

                    <button
                      type="button"
                      disabled={savingId === seller.id}
                      onClick={() => handleDecision(seller.id, 'info_required')}
                      className="btn-secondary py-2 text-xs"
                    >
                      <AlertCircle className="h-4 w-4 text-[#876423]" />
                      Request More Info
                    </button>

                    <button
                      type="button"
                      disabled={savingId === seller.id}
                      onClick={() => handleDecision(seller.id, 'rejected')}
                      className="inline-flex items-center gap-1.5 rounded-md border border-red-200 bg-red-50 px-4 py-2 text-xs font-semibold text-red-700 hover:bg-red-100"
                    >
                      <XCircle className="h-4 w-4" />
                      Reject
                    </button>
                  </div>

                  <button
                    type="button"
                    disabled={savingId === seller.id}
                    onClick={() => handleRemoveAccount(seller)}
                    className="inline-flex items-center gap-1.5 rounded-md border border-red-300 bg-white px-3.5 py-2 text-xs font-semibold text-red-700 hover:bg-red-600 hover:text-white"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove Seller Account
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}