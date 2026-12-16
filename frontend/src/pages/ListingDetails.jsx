import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  Heart,
  MapPin,
  MessageSquare,
  Flag,
  Star,
  CheckCircle2,
  Package,
} from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorMessage from '../components/common/ErrorMessage';
import ProductCard from '../components/listings/ProductCard';
import Modal from '../components/common/Modal';
import FormInput from '../components/common/FormInput';

const ListingDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated } = useAuth();

  const [listing, setListing] = useState(null);
  const [similar, setSimilar] = useState([]);
  const [selectedImage, setSelectedImage] = useState(0);
  const [inWishlist, setInWishlist] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMsg, setActionMsg] = useState(
    location.state?.justPublished ? 'Your listing has been published!' : ''
  );
  const [reqModalOpen, setReqModalOpen] = useState(false);
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [reportReason, setReportReason] = useState('Spam or Misleading');
  const [reportDesc, setReportDesc] = useState('');
  const [reqSubmitting, setReqSubmitting] = useState(false);
  const [reqForm, setReqForm] = useState({
    startDate: '',
    returnDate: '',
    offeredItem: '',
    offeredDesc: '',
    borrowDate: '',
    expectedReturnDate: '',
    message: '',
  });

  useEffect(() => {
    const fetchDetails = async () => {
      setLoading(true);
      setError('');
      try {
        const { data } = await api.get(`/listings/${id}`);
        const item = data.data.listing;
        setListing(item);

        const simRes = await api.get(
          `/listings?category=${encodeURIComponent(item.category)}&limit=4`
        );
        setSimilar((simRes.data.data.listings || []).filter((l) => l._id !== item._id));

        if (isAuthenticated) {
          const wishRes = await api.get('/wishlist');
          const found = (wishRes.data.data.items || []).some(
            (w) => w.listing?._id === item._id
          );
          setInWishlist(found);
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load listing details.');
      } finally {
        setLoading(false);
      }
    };
    fetchDetails();
  }, [id, isAuthenticated]);

  const isOwner = user && listing?.owner?._id === user._id;
  const isAvailable = listing?.status === 'active';

  const handleToggleWishlist = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    try {
      if (inWishlist) {
        await api.delete(`/wishlist/${listing._id}`);
        setInWishlist(false);
        setActionMsg('Removed from wishlist.');
      } else {
        await api.post(`/wishlist/${listing._id}`);
        setInWishlist(true);
        setActionMsg('Saved to wishlist!');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Wishlist action failed.');
    }
  };

  const handlePrimaryAction = () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (listing.listingType === 'sell') {
      navigate(`/messages?listingId=${listing._id}&ownerId=${listing.owner?._id}`);
    } else {
      setReqModalOpen(true);
    }
  };

  const handleSubmitRequest = async (e) => {
    e.preventDefault();
    setReqSubmitting(true);
    setError('');
    try {
      const payload = {
        listingId: listing._id,
        requestType: listing.listingType,
        message: reqForm.message,
      };
      if (listing.listingType === 'rent') {
        payload.rentPeriod = { startDate: reqForm.startDate, returnDate: reqForm.returnDate };
      } else if (listing.listingType === 'exchange') {
        payload.exchangeOffer = {
          offeredItem: reqForm.offeredItem,
          description: reqForm.offeredDesc,
        };
      } else if (listing.listingType === 'lend') {
        payload.lendPeriod = {
          borrowDate: reqForm.borrowDate,
          expectedReturnDate: reqForm.expectedReturnDate,
        };
      }

      await api.post('/requests', payload);
      setReqModalOpen(false);
      setActionMsg('Request sent successfully! Track it in My Requests.');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send request.');
    } finally {
      setReqSubmitting(false);
    }
  };

  const handleSubmitReport = async (e) => {
    e.preventDefault();
    try {
      await api.post('/reports', {
        listingId: listing._id,
        reason: reportReason,
        description: reportDesc,
      });
      setReportModalOpen(false);
      setReportDesc('');
      setActionMsg('Listing reported. Thank you for keeping ReuseHub safe.');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit report.');
    }
  };

  if (loading) return <LoadingSpinner fullScreen text="Loading listing..." />;
  if (error && !listing) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <ErrorMessage message={error} />
      </div>
    );
  }
  if (!listing) return null;

  const images = listing.images || [];
  const activeImg = images[selectedImage]?.url || images[0]?.url;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {actionMsg && (
        <div className="mb-6 flex items-center gap-2 rounded-xl border border-primary-200 bg-primary-50 px-4 py-3 text-sm text-primary-700">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{actionMsg}</span>
        </div>
      )}

      <ErrorMessage message={error} />

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Image Gallery */}
        <div className="lg:col-span-7">
          <div className="overflow-hidden rounded-2xl border border-slate-100 bg-slate-100">
            <img
              src={activeImg || 'https://placehold.co/600x450?text=ReuseHub'}
              alt={listing.title}
              className="aspect-[4/3] w-full object-cover"
            />
          </div>
          {images.length > 1 && (
            <div className="mt-3 grid grid-cols-5 gap-2.5">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedImage(idx)}
                  className={`overflow-hidden rounded-xl border transition ${
                    selectedImage === idx
                      ? 'border-primary-600 ring-2 ring-primary-200'
                      : 'border-slate-200 opacity-75 hover:opacity-100'
                  }`}
                >
                  <img src={img.url} alt="" className="h-16 w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details & Actions */}
        <div className="space-y-6 lg:col-span-5">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-primary-600 px-3 py-0.5 text-xs font-semibold uppercase text-white">
                {listing.listingType}
              </span>
              <span className="rounded-full bg-slate-100 px-3 py-0.5 text-xs font-medium text-slate-700">
                {listing.category}
              </span>
              <span className="rounded-full bg-slate-100 px-3 py-0.5 text-xs font-medium text-slate-700">
                {listing.condition}
              </span>
              <span
                className={`rounded-full px-3 py-0.5 text-xs font-semibold ${
                  isAvailable
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-slate-200 text-slate-700'
                }`}
              >
                {isAvailable ? 'Available' : listing.status}
              </span>
            </div>

            <h1 className="mt-3 text-2xl font-bold text-slate-900">{listing.title}</h1>
            {listing.brand && (
              <p className="mt-1 text-sm text-slate-500">Brand: {listing.brand}</p>
            )}
          </div>

          {/* Pricing Box */}
          <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
            {listing.listingType === 'sell' && (
              <div>
                <div className="text-2xl font-bold text-primary-600">
                  ₹{listing.sellDetails?.price}
                </div>
                {listing.sellDetails?.originalPrice && (
                  <p className="text-xs text-slate-500 line-through">
                    Original: ₹{listing.sellDetails.originalPrice}
                  </p>
                )}
                {listing.sellDetails?.negotiable && (
                  <span className="mt-1 inline-block text-xs font-medium text-primary-700">
                    Price negotiable
                  </span>
                )}
              </div>
            )}
            {listing.listingType === 'rent' && (
              <div className="space-y-1 text-sm text-slate-700">
                <div className="text-2xl font-bold text-primary-600">
                  ₹{listing.rentDetails?.pricePerDay}/day
                </div>
                {listing.rentDetails?.pricePerWeek && (
                  <p>Weekly: ₹{listing.rentDetails.pricePerWeek}/week</p>
                )}
                <p>
                  Duration: {listing.rentDetails?.minDuration}–{listing.rentDetails?.maxDuration} days
                </p>
                {listing.rentDetails?.securityDeposit > 0 && (
                  <p>Security Deposit: ₹{listing.rentDetails.securityDeposit}</p>
                )}
              </div>
            )}
            {listing.listingType === 'exchange' && (
              <div className="space-y-1 text-sm text-slate-700">
                <p className="font-semibold text-slate-900">
                  Looking for: {listing.exchangeDetails?.desiredItem}
                </p>
                {listing.exchangeDetails?.exchangeConditions && (
                  <p className="text-slate-600">{listing.exchangeDetails.exchangeConditions}</p>
                )}
              </div>
            )}
            {listing.listingType === 'lend' && (
              <div className="space-y-1 text-sm text-slate-700">
                <div className="text-2xl font-bold text-primary-600">
                  {listing.lendDetails?.isFree
                    ? 'Free Lending'
                    : `₹${listing.lendDetails?.lendingPrice}`}
                </div>
                <p>Expected duration: {listing.lendDetails?.expectedDuration}</p>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          {isOwner ? (
            <div className="rounded-2xl border border-primary-200 bg-primary-50/60 p-4 text-sm text-primary-800">
              <p className="font-semibold">This is your listing.</p>
              <Link
                to="/my-listings"
                className="mt-2 inline-flex items-center gap-1.5 font-semibold text-primary-700 underline"
              >
                <Package className="h-4 w-4" />
                Manage in My Listings
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {isAvailable && (
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={handlePrimaryAction}
                    className="flex-1 rounded-xl bg-primary-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-700"
                  >
                    {listing.listingType === 'sell' && 'Make an Offer / Contact Seller'}
                    {listing.listingType === 'rent' && 'Send Rental Request'}
                    {listing.listingType === 'exchange' && 'Propose Exchange'}
                    {listing.listingType === 'lend' && 'Request to Borrow'}
                  </button>
                </div>
              )}

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => navigate(`/messages?listingId=${listing._id}&ownerId=${listing.owner?._id}`)}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  <MessageSquare className="h-4 w-4" />
                  Chat with Owner
                </button>
                <button
                  type="button"
                  onClick={handleToggleWishlist}
                  className={`inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition ${
                    inWishlist
                      ? 'border-red-200 bg-red-50 text-red-600'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <Heart className={`h-4 w-4 ${inWishlist ? 'fill-red-500 text-red-500' : ''}`} />
                  {inWishlist ? 'Saved' : 'Wishlist'}
                </button>
                <button
                  type="button"
                  onClick={() => (isAuthenticated ? setReportModalOpen(true) : navigate('/login'))}
                  className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-slate-500 hover:bg-slate-50 hover:text-red-600"
                  title="Report Listing"
                >
                  <Flag className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {/* Description */}
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
              Description
            </h2>
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-700">
              {listing.description}
            </p>
          </div>

          {/* Pickup Details */}
          <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-xs">
            <h2 className="flex items-center gap-1.5 text-sm font-semibold text-slate-900">
              <MapPin className="h-4 w-4 text-primary-600" />
              Pickup Location
            </h2>
            <p className="mt-1 text-sm text-slate-700">
              {listing.pickupDetails?.college} • {listing.pickupDetails?.campusLocation}
            </p>
            <p className="text-xs text-slate-500">
              Preferred spot: {listing.pickupDetails?.preferredLocation}
            </p>
            {listing.pickupDetails?.instructions && (
              <p className="mt-1 text-xs text-slate-500">
                Note: {listing.pickupDetails.instructions}
              </p>
            )}
          </div>

          {/* Seller Info */}
          <div className="flex items-center justify-between rounded-2xl border border-slate-100 bg-white p-4 shadow-xs">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-primary-100 font-bold text-primary-700">
                {listing.owner?.fullName?.charAt(0)?.toUpperCase() || 'S'}
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900">
                  {listing.owner?.fullName}
                </p>
                <p className="text-xs text-slate-500">
                  {listing.owner?.department} • {listing.owner?.college}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1 text-sm font-semibold text-slate-800">
              <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
              {listing.owner?.averageRating?.toFixed(1) || '0.0'}
            </div>
          </div>
        </div>
      </div>

      {/* Similar Listings */}
      {similar.length > 0 && (
        <section className="mt-14">
          <h2 className="mb-5 text-xl font-bold text-slate-900">Similar Listings</h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {similar.map((item) => (
              <ProductCard key={item._id} listing={item} />
            ))}
          </div>
        </section>
      )}

      {/* Request Modal */}
      <Modal
        isOpen={reqModalOpen}
        onClose={() => setReqModalOpen(false)}
        title={
          listing.listingType === 'rent'
            ? 'Send Rental Request'
            : listing.listingType === 'exchange'
            ? 'Propose Exchange'
            : 'Request to Borrow'
        }
      >
        <form onSubmit={handleSubmitRequest} className="space-y-4">
          {listing.listingType === 'rent' && (
            <div className="grid gap-3 sm:grid-cols-2">
              <FormInput
                label="Start Date"
                type="date"
                required
                value={reqForm.startDate}
                onChange={(e) => setReqForm({ ...reqForm, startDate: e.target.value })}
              />
              <FormInput
                label="Return Date"
                type="date"
                required
                value={reqForm.returnDate}
                onChange={(e) => setReqForm({ ...reqForm, returnDate: e.target.value })}
              />
            </div>
          )}

          {listing.listingType === 'exchange' && (
            <>
              <FormInput
                label="Item You Are Offering"
                placeholder="e.g., Data Structures Textbook"
                required
                value={reqForm.offeredItem}
                onChange={(e) => setReqForm({ ...reqForm, offeredItem: e.target.value })}
              />
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Offered Item Description
                </label>
                <textarea
                  rows={2}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
                  value={reqForm.offeredDesc}
                  onChange={(e) => setReqForm({ ...reqForm, offeredDesc: e.target.value })}
                />
              </div>
            </>
          )}

          {listing.listingType === 'lend' && (
            <div className="grid gap-3 sm:grid-cols-2">
              <FormInput
                label="Borrow Date"
                type="date"
                required
                value={reqForm.borrowDate}
                onChange={(e) => setReqForm({ ...reqForm, borrowDate: e.target.value })}
              />
              <FormInput
                label="Expected Return Date"
                type="date"
                required
                value={reqForm.expectedReturnDate}
                onChange={(e) => setReqForm({ ...reqForm, expectedReturnDate: e.target.value })}
              />
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Message to Owner
            </label>
            <textarea
              rows={3}
              placeholder="Introduce yourself and share pickup availability..."
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
              value={reqForm.message}
              onChange={(e) => setReqForm({ ...reqForm, message: e.target.value })}
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setReqModalOpen(false)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={reqSubmitting}
              className="rounded-xl bg-primary-600 px-5 py-2 text-sm font-semibold text-white hover:bg-primary-700 disabled:opacity-60"
            >
              {reqSubmitting ? 'Sending...' : 'Send Request'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Report Modal */}
      <Modal
        isOpen={reportModalOpen}
        onClose={() => setReportModalOpen(false)}
        title="Report Listing"
      >
        <form onSubmit={handleSubmitReport} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">Reason</label>
            <select
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm"
            >
              <option value="Spam or Misleading">Spam or Misleading</option>
              <option value="Inappropriate Content">Inappropriate Content</option>
              <option value="Prohibited Item">Prohibited Item</option>
              <option value="Suspected Scam">Suspected Scam</option>
              <option value="Other">Other</option>
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Additional Details (Optional)
            </label>
            <textarea
              rows={3}
              value={reportDesc}
              onChange={(e) => setReportDesc(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
              placeholder="Provide any context..."
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setReportModalOpen(false)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-red-600 px-5 py-2 text-sm font-semibold text-white hover:bg-red-700"
            >
              Submit Report
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ListingDetails;
