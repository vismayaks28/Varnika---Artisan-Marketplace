import { useEffect, useState } from 'react';
import { Send } from 'lucide-react';
import { adminApi } from '../../../api/adminApi';
import { extractApiError } from '../../../utils/formatters';
import Loading from '../../../components/Loading';
import ErrorMessage from '../../../components/ErrorMessage';

export default function AdminEnquiries() {
  const [enquiries, setEnquiries] = useState([]);
  const [replyDrafts, setReplyDrafts] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [savingId, setSavingId] = useState(null);

  const loadEnquiries = () => {
    setLoading(true);
    adminApi
      .getEnquiries()
      .then((res) => {
        const list = res.data || [];
        setEnquiries(list);
        const drafts = {};
        list.forEach((e) => {
          drafts[e.id] = e.seller_reply || '';
        });
        setReplyDrafts(drafts);
      })
      .catch((err) => setError(extractApiError(err, 'Unable to load customer enquiries.').message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadEnquiries();
  }, []);

  const handleReply = async (id) => {
    setSavingId(id);
    try {
      await adminApi.updateEnquiry(id, {
        seller_reply: replyDrafts[id] || '',
        status: 'replied',
      });
      loadEnquiries();
    } catch (err) {
      setError(extractApiError(err, 'Unable to save reply.').message);
    } finally {
      setSavingId(null);
    }
  };

  if (loading) return <Loading text="Loading customer enquiries..." />;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-terracotta">
          Support &amp; Custom Requests
        </p>
        <h1 className="mt-1 font-serif text-3xl font-semibold text-ink">Customer Enquiries</h1>
      </div>

      <ErrorMessage message={error} />

      {enquiries.length === 0 ? (
        <div className="card-surface p-10 text-center text-sm text-ink-muted">
          No customer enquiries have been submitted yet.
        </div>
      ) : (
        <div className="space-y-4">
          {enquiries.map((enq) => (
            <div key={enq.id} className="card-surface p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-serif text-lg font-semibold text-ink">{enq.product_name}</h2>
                  <p className="text-xs text-ink-muted">
                    Studio: <strong className="text-forest">{enq.brand_name}</strong> &middot; From:{' '}
                    {enq.buyer_name} ({enq.buyer_email})
                  </p>
                </div>
                <span
                  className={`rounded-full px-3 py-0.5 text-xs font-semibold capitalize ${
                    enq.status === 'pending'
                      ? 'bg-gold-light text-[#876423]'
                      : 'bg-forest-light text-forest'
                  }`}
                >
                  {enq.status}
                </span>
              </div>

              <p className="mt-3 rounded-lg bg-ivory p-3.5 text-sm text-ink">{enq.message}</p>

              <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                <input
                  type="text"
                  value={replyDrafts[enq.id] ?? ''}
                  onChange={(e) =>
                    setReplyDrafts((prev) => ({ ...prev, [enq.id]: e.target.value }))
                  }
                  placeholder="Write an admin or studio response..."
                  className="input-field flex-1 text-sm"
                />
                <button
                  type="button"
                  disabled={savingId === enq.id}
                  onClick={() => handleReply(enq.id)}
                  className="btn-forest py-2 text-xs"
                >
                  <Send className="h-3.5 w-3.5" />
                  Save Response
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}