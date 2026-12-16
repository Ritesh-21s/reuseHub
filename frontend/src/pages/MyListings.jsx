import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { PlusCircle, Trash2, Eye } from 'lucide-react';
import api from '../api/axios';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';
import ErrorMessage from '../components/common/ErrorMessage';
import ConfirmationDialog from '../components/common/ConfirmationDialog';

const STATUS_TABS = ['all', 'active', 'unavailable', 'sold', 'rented', 'completed'];

const MyListings = () => {
  const [listings, setListings] = useState([]);
  const [activeTab, setActiveTab] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchMyListings = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get(`/listings/my?status=${activeTab}`);
      setListings(data.data.listings || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load your listings.');
    } finally {
      setLoading(false);
    }
  }, [activeTab]);

  useEffect(() => {
    fetchMyListings();
  }, [fetchMyListings]);

  const handleStatusChange = async (id, status) => {
    try {
      await api.patch(`/listings/${id}/status`, { status });
      fetchMyListings();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update status.');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/listings/${deleteTarget._id}`);
      setDeleteTarget(null);
      fetchMyListings();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete listing.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Listings</h1>
          <p className="text-sm text-slate-500">Manage your shared academic resources</p>
        </div>
        <Link
          to="/list-item"
          className="inline-flex items-center gap-2 rounded-xl bg-primary-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-primary-700"
        >
          <PlusCircle className="h-4 w-4" />
          List New Item
        </Link>
      </div>

      {/* Tabs */}
      <div className="mb-6 flex flex-wrap gap-2">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className={`rounded-xl px-4 py-2 text-xs font-semibold capitalize transition ${
              activeTab === tab
                ? 'bg-primary-600 text-white'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <ErrorMessage message={error} />

      {loading ? (
        <LoadingSpinner />
      ) : listings.length === 0 ? (
        <EmptyState
          title="No listings in this category"
          description="Create a new listing to start sharing with students."
        />
      ) : (
        <div className="space-y-4">
          {listings.map((item) => (
            <div
              key={item._id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:flex-row sm:items-center"
            >
              <div className="flex items-center gap-4">
                <img
                  src={item.images?.[0]?.url || 'https://placehold.co/120x90'}
                  alt={item.title}
                  className="h-20 w-24 rounded-xl object-cover"
                />
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-primary-50 px-2.5 py-0.5 text-xs font-semibold uppercase text-primary-700">
                      {item.listingType}
                    </span>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium capitalize text-slate-700">
                      {item.status}
                    </span>
                  </div>
                  <h3 className="mt-1 text-base font-semibold text-slate-900">{item.title}</h3>
                  <p className="text-xs text-slate-500">
                    {item.category} • {item.condition}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={item.status}
                  onChange={(e) => handleStatusChange(item._id, e.target.value)}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700"
                >
                  <option value="active">Mark Available</option>
                  <option value="unavailable">Mark Unavailable</option>
                  <option value="sold">Mark Sold</option>
                  <option value="rented">Mark Rented</option>
                  <option value="completed">Mark Completed</option>
                </select>

                <Link
                  to={`/listings/${item._id}`}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  <Eye className="h-3.5 w-3.5" />
                  View
                </Link>

                <button
                  type="button"
                  onClick={() => setDeleteTarget(item)}
                  className="inline-flex items-center gap-1 rounded-xl border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-100"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmationDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Listing"
        message={`Are you sure you want to permanently delete "${deleteTarget?.title}"? This will also remove its images from Cloudinary.`}
        confirmText="Delete"
        danger
        loading={deleting}
      />
    </div>
  );
};

export default MyListings;
