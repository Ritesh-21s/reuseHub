import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Check, X, Ban, CheckCircle2, Star } from 'lucide-react';
import api from '../api/axios';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';
import ErrorMessage from '../components/common/ErrorMessage';
import Modal from '../components/common/Modal';

const STATUS_BADGE = {
  pending: 'bg-amber-100 text-amber-800',
  accepted: 'bg-emerald-100 text-emerald-800',
  rejected: 'bg-red-100 text-red-700',
  cancelled: 'bg-slate-200 text-slate-700',
  completed: 'bg-primary-100 text-primary-800',
};

const MyRequests = () => {
  const [tab, setTab] = useState('received');
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reviewTarget, setReviewTarget] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewMsg, setReviewMsg] = useState('');

  const fetchRequests = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get(`/requests/${tab}`);
      setRequests(data.data.requests || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load requests.');
    } finally {
      setLoading(false);
    }
  }, [tab]);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  const handleAction = async (id, action) => {
    setError('');
    try {
      await api.patch(`/requests/${id}/${action}`);
      fetchRequests();
    } catch (err) {
      setError(err.response?.data?.message || `Failed to ${action} request.`);
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!reviewTarget) return;
    setError('');
    try {
      await api.post('/reviews', {
        transactionRequestId: reviewTarget._id,
        rating,
        comment,
      });
      setReviewTarget(null);
      setComment('');
      setReviewMsg('Review submitted! Thank you.');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit review.');
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">My Requests</h1>
        <p className="text-sm text-slate-500">
          Manage rental, exchange, and lending requests
        </p>
      </div>

      <div className="mb-6 flex gap-2">
        <button
          type="button"
          onClick={() => setTab('received')}
          className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
            tab === 'received'
              ? 'bg-primary-600 text-white'
              : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
          }`}
        >
          Received Requests
        </button>
        <button
          type="button"
          onClick={() => setTab('sent')}
          className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
            tab === 'sent'
              ? 'bg-primary-600 text-white'
              : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
          }`}
        >
          Sent Requests
        </button>
      </div>

      <ErrorMessage message={error} />
      {reviewMsg && (
        <div className="mb-4 rounded-xl border border-primary-200 bg-primary-50 px-4 py-3 text-sm text-primary-700">
          {reviewMsg}
        </div>
      )}

      {loading ? (
        <LoadingSpinner />
      ) : requests.length === 0 ? (
        <EmptyState
          title={`No ${tab} requests`}
          description={
            tab === 'received'
              ? 'Requests from other students for your listings will appear here.'
              : 'Requests you send for other listings will appear here.'
          }
        />
      ) : (
        <div className="space-y-4">
          {requests.map((req) => {
            const otherUser = tab === 'received' ? req.requester : req.owner;
            const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!reviewTarget) return;
    setError('');
    try {
      await api.post('/reviews', {
        transactionRequestId: reviewTarget._id,
        rating,
        comment,
      });
      setReviewTarget(null);
      setComment('');
      setReviewMsg('Review submitted! Thank you.');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit review.');
    }
  };

  return (
              <div
                key={req._id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:flex-row sm:items-center"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold uppercase text-slate-700">
                      {req.requestType}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                        STATUS_BADGE[req.status] || 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {req.status}
                    </span>
                  </div>

                  <Link
                    to={`/listings/${req.listing?._id}`}
                    className="block text-base font-semibold text-slate-900 hover:text-primary-600"
                  >
                    {req.listing?.title || 'Listing'}
                  </Link>

                  <p className="text-xs text-slate-500">
                    {tab === 'received' ? 'From' : 'To'}:{' '}
                    <span className="font-medium text-slate-700">{otherUser?.fullName}</span> (
                    {otherUser?.college})
                  </p>

                  {req.requestType === 'rent' && req.rentPeriod?.startDate && (
                    <p className="text-xs text-slate-600">
                      Dates: {new Date(req.rentPeriod.startDate).toLocaleDateString()} –{' '}
                      {new Date(req.rentPeriod.returnDate).toLocaleDateString()}
                    </p>
                  )}
                  {req.requestType === 'exchange' && req.exchangeOffer?.offeredItem && (
                    <p className="text-xs text-slate-600">
                      Offered: <strong>{req.exchangeOffer.offeredItem}</strong>
                    </p>
                  )}
                  {req.requestType === 'lend' && req.lendPeriod?.borrowDate && (
                    <p className="text-xs text-slate-600">
                      Borrow: {new Date(req.lendPeriod.borrowDate).toLocaleDateString()} –{' '}
                      {new Date(req.lendPeriod.expectedReturnDate).toLocaleDateString()}
                    </p>
                  )}
                  {req.message && (
                    <p className="text-xs italic text-slate-500">&ldquo;{req.message}&rdquo;</p>
                  )}
                </div>

                <div className="flex flex-wrap gap-2">
                  {tab === 'received' && req.status === 'pending' && (
                    <>
                      <button
                        type="button"
                        onClick={() => handleAction(req._id, 'accept')}
                        className="inline-flex items-center gap-1 rounded-xl bg-primary-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-primary-700"
                      >
                        <Check className="h-3.5 w-3.5" />
                        Accept
                      </button>
                      <button
                        type="button"
                        onClick={() => handleAction(req._id, 'reject')}
                        className="inline-flex items-center gap-1 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-600 hover:bg-red-100"
                      >
                        <X className="h-3.5 w-3.5" />
                        Reject
                      </button>
                    </>
                  )}

                  {tab === 'sent' && req.status === 'pending' && (
                    <button
                      type="button"
                      onClick={() => handleAction(req._id, 'cancel')}
                      className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <Ban className="h-3.5 w-3.5" />
                      Cancel
                    </button>
                  )}

                  {req.status === 'accepted' && (
                    <button
                      type="button"
                      onClick={() => handleAction(req._id, 'complete')}
                      className="inline-flex items-center gap-1 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Mark Completed
                    </button>
                  )}

                  {req.status === 'completed' && (
                    <button
                      type="button"
                      onClick={() => setReviewTarget(req)}
                      className="inline-flex items-center gap-1 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-800 hover:bg-amber-100"
                    >
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      Leave Review
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal
        isOpen={Boolean(reviewTarget)}
        onClose={() => setReviewTarget(null)}
        title="Rate & Review Transaction"
      >
        <form onSubmit={handleSubmitReview} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">Rating</label>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  className="p-1"
                >
                  <Star
                    className={`h-6 w-6 ${
                      star <= rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Review (Optional)
            </label>
            <textarea
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share your experience..."
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setReviewTarget(null)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-primary-600 px-5 py-2 text-sm font-semibold text-white hover:bg-primary-700"
            >
              Submit Review
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default MyRequests;
