import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { ArrowLeft, CheckCircle2, Eye, Send } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { CATEGORIES, CONDITIONS, LISTING_TYPES } from '../utils/constants';
import FormInput from '../components/common/FormInput';
import ErrorMessage from '../components/common/ErrorMessage';
import ImageUploader from '../components/listings/ImageUploader';

const ListItem = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [images, setImages] = useState([]);
  const [previewMode, setPreviewMode] = useState(false);
  const [previewData, setPreviewData] = useState(null);
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    watch,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      category: 'Books',
      condition: 'Good',
      listingType: 'sell',
      sellDetails: { negotiable: false },
      lendDetails: { isFree: true, lendingPrice: 0 },
      pickupDetails: {
        college: user?.college || '',
        campusLocation: '',
        preferredLocation: '',
        instructions: '',
      },
    },
  });

  const listingType = watch('listingType');
  const isLendFree = watch('lendDetails.isFree');

  const onPreview = (data) => {
    setServerError('');
    if (images.length === 0) {
      setServerError('Please upload at least one image of your item.');
      return;
    }
    setPreviewData({ ...data, images });
    setPreviewMode(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const onPublish = async () => {
    if (!previewData) return;
    setSubmitting(true);
    setServerError('');
    try {
      const payload = {
        title: previewData.title,
        description: previewData.description,
        category: previewData.category,
        brand: previewData.brand || '',
        condition: previewData.condition,
        listingType: previewData.listingType,
        images: previewData.images,
        pickupDetails: previewData.pickupDetails,
      };

      if (previewData.listingType === 'sell') payload.sellDetails = previewData.sellDetails;
      if (previewData.listingType === 'rent') payload.rentDetails = previewData.rentDetails;
      if (previewData.listingType === 'exchange') payload.exchangeDetails = previewData.exchangeDetails;
      if (previewData.listingType === 'lend') payload.lendDetails = previewData.lendDetails;

      const { data } = await api.post('/listings', payload);
      navigate(`/listings/${data.data.listing._id}`, {
        state: { justPublished: true },
      });
    } catch (err) {
      setServerError(err.response?.data?.message || 'Failed to publish listing.');
      setPreviewMode(false);
    } finally {
      setSubmitting(false);
    }
  };

  if (previewMode && previewData) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-100 px-3 py-1 text-xs font-semibold text-primary-700">
              <Eye className="h-3.5 w-3.5" />
              Listing Preview
            </span>
            <h1 className="mt-2 text-2xl font-bold text-slate-900">Review before publishing</h1>
          </div>
          <button
            type="button"
            onClick={() => setPreviewMode(false)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <ArrowLeft className="h-4 w-4" />
            Back & Edit
          </button>
        </div>

        <ErrorMessage message={serverError} />

        <div className="mt-4 space-y-6 rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            {previewData.images.map((img, i) => (
              <img
                key={i}
                src={img.url}
                alt={`Preview ${i + 1}`}
                className={`h-28 w-full rounded-xl object-cover ${
                  img.isPrimary ? 'ring-2 ring-primary-500' : ''
                }`}
              />
            ))}
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-primary-600 px-3 py-0.5 text-xs font-semibold uppercase text-white">
                {previewData.listingType}
              </span>
              <span className="rounded-full bg-slate-100 px-3 py-0.5 text-xs font-medium text-slate-700">
                {previewData.category}
              </span>
              <span className="rounded-full bg-slate-100 px-3 py-0.5 text-xs font-medium text-slate-700">
                {previewData.condition}
              </span>
            </div>
            <h2 className="mt-3 text-xl font-bold text-slate-900">{previewData.title}</h2>
            {previewData.brand && (
              <p className="text-sm text-slate-500">Brand: {previewData.brand}</p>
            )}
            <p className="mt-3 whitespace-pre-line text-sm text-slate-600">
              {previewData.description}
            </p>
          </div>

          <div className="rounded-xl bg-slate-50 p-4 text-sm">
            <h3 className="font-semibold text-slate-900">Pricing & Terms</h3>
            {previewData.listingType === 'sell' && (
              <p className="mt-1 text-slate-700">
                Selling Price: <strong>₹{previewData.sellDetails?.price}</strong>
                {previewData.sellDetails?.negotiable ? ' (Negotiable)' : ''}
              </p>
            )}
            {previewData.listingType === 'rent' && (
              <p className="mt-1 text-slate-700">
                ₹{previewData.rentDetails?.pricePerDay}/day • Min {previewData.rentDetails?.minDuration} days, Max {previewData.rentDetails?.maxDuration} days
              </p>
            )}
            {previewData.listingType === 'exchange' && (
              <p className="mt-1 text-slate-700">
                Desired Item: <strong>{previewData.exchangeDetails?.desiredItem}</strong>
              </p>
            )}
            {previewData.listingType === 'lend' && (
              <p className="mt-1 text-slate-700">
                {previewData.lendDetails?.isFree ? 'Free Lending' : `₹${previewData.lendDetails?.lendingPrice}`} • Expected duration: {previewData.lendDetails?.expectedDuration}
              </p>
            )}
          </div>

          <div className="rounded-xl bg-slate-50 p-4 text-sm">
            <h3 className="font-semibold text-slate-900">Pickup Details</h3>
            <p className="mt-1 text-slate-700">
              {previewData.pickupDetails?.college} — {previewData.pickupDetails?.campusLocation} ({previewData.pickupDetails?.preferredLocation})
            </p>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setPreviewMode(false)}
              className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Edit Details
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={onPublish}
              className="inline-flex items-center gap-2 rounded-xl bg-primary-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-700 disabled:opacity-60"
            >
              <Send className="h-4 w-4" />
              {submitting ? 'Publishing...' : 'Publish Listing'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">List a Resource</h1>
        <p className="mt-1 text-sm text-slate-500">
          Share your unused academic or technical items with fellow students.
        </p>
      </div>

      <ErrorMessage message={serverError} />

      <form onSubmit={handleSubmit(onPreview)} className="mt-5 space-y-8">
        {/* Basic Details */}
        <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm space-y-4">
          <h2 className="text-lg font-semibold text-slate-900">Basic Details</h2>

          <FormInput
            label="Item Name"
            placeholder="e.g., Casio fx-991EX Scientific Calculator"
            error={errors.title?.message}
            {...register('title', { required: 'Item name is required', minLength: { value: 3, message: 'Min 3 characters' } })}
          />

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">Description</label>
            <textarea
              rows={4}
              placeholder="Describe the item's condition, included accessories, and any helpful details..."
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-100"
              {...register('description', { required: 'Description is required', minLength: { value: 10, message: 'Min 10 characters' } })}
            />
            {errors.description && <p className="mt-1 text-xs text-red-600">{errors.description.message}</p>}
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Category</label>
              <select
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-primary-500 focus:outline-none"
                {...register('category')}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Condition</label>
              <select
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-primary-500 focus:outline-none"
                {...register('condition')}
              >
                {CONDITIONS.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <FormInput label="Brand (Optional)" placeholder="e.g., Casio, Arduino" {...register('brand')} />
          </div>
        </section>

        {/* Images */}
        <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
          <ImageUploader images={images} onChange={setImages} />
        </section>

        {/* Listing Type */}
        <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm space-y-5">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              What would you like to do with this resource?
            </h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-4">
              {LISTING_TYPES.map((type) => (
                <label
                  key={type.value}
                  className={`cursor-pointer rounded-xl border p-3.5 transition ${
                    listingType === type.value
                      ? 'border-primary-600 bg-primary-50/60 ring-2 ring-primary-200'
                      : 'border-slate-200 hover:border-primary-300'
                  }`}
                >
                  <input
                    type="radio"
                    value={type.value}
                    className="sr-only"
                    {...register('listingType')}
                  />
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-900">{type.label}</span>
                    {listingType === type.value && (
                      <CheckCircle2 className="h-4 w-4 text-primary-600" />
                    )}
                  </div>
                  <p className="mt-1 text-xs text-slate-500">{type.description}</p>
                </label>
              ))}
            </div>
          </div>

          {/* Dynamic Fields */}
          {listingType === 'sell' && (
            <div className="grid gap-4 border-t border-slate-100 pt-4 sm:grid-cols-2">
              <FormInput
                label="Selling Price (₹)"
                type="number"
                min="0"
                {...register('sellDetails.price', { required: 'Selling price is required' })}
              />
              <FormInput
                label="Original Price (Optional, ₹)"
                type="number"
                min="0"
                {...register('sellDetails.originalPrice')}
              />
              <label className="flex items-center gap-2 text-sm text-slate-700 sm:col-span-2">
                <input type="checkbox" className="rounded text-primary-600" {...register('sellDetails.negotiable')} />
                Price is negotiable
              </label>
            </div>
          )}

          {listingType === 'rent' && (
            <div className="grid gap-4 border-t border-slate-100 pt-4 sm:grid-cols-3">
              <FormInput
                label="Price per Day (₹)"
                type="number"
                min="0"
                {...register('rentDetails.pricePerDay', { required: 'Price per day is required' })}
              />
              <FormInput
                label="Price per Week (Optional, ₹)"
                type="number"
                min="0"
                {...register('rentDetails.pricePerWeek')}
              />
              <FormInput
                label="Security Deposit (Optional, ₹)"
                type="number"
                min="0"
                {...register('rentDetails.securityDeposit')}
              />
              <FormInput
                label="Min Duration (Days)"
                type="number"
                min="1"
                {...register('rentDetails.minDuration', { required: 'Min duration is required' })}
              />
              <FormInput
                label="Max Duration (Days)"
                type="number"
                min="1"
                {...register('rentDetails.maxDuration', { required: 'Max duration is required' })}
              />
            </div>
          )}

          {listingType === 'exchange' && (
            <div className="grid gap-4 border-t border-slate-100 pt-4 sm:grid-cols-2">
              <FormInput
                label="Desired Item"
                placeholder="e.g., Engineering Mechanics Textbook"
                {...register('exchangeDetails.desiredItem', { required: 'Desired item is required' })}
              />
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Preferred Category</label>
                <select
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900"
                  {...register('exchangeDetails.preferredCategory')}
                >
                  <option value="">Any Category</option>
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <FormInput
                label="Exchange Conditions"
                placeholder="e.g., Must be in good condition"
                {...register('exchangeDetails.exchangeConditions')}
              />
              <FormInput
                label="Additional Description"
                placeholder="Any extra notes..."
                {...register('exchangeDetails.additionalDescription')}
              />
            </div>
          )}

          {listingType === 'lend' && (
            <div className="grid gap-4 border-t border-slate-100 pt-4 sm:grid-cols-2">
              <label className="flex items-center gap-2 text-sm text-slate-700 sm:col-span-2">
                <input type="checkbox" className="rounded text-primary-600" {...register('lendDetails.isFree')} />
                Free lending (no fee)
              </label>
              {!isLendFree && (
                <FormInput
                  label="Lending Price (₹)"
                  type="number"
                  min="0"
                  {...register('lendDetails.lendingPrice')}
                />
              )}
              <FormInput
                label="Expected Borrowing Duration"
                placeholder="e.g., 2 weeks, 1 semester"
                {...register('lendDetails.expectedDuration', { required: 'Expected duration is required' })}
              />
              <FormInput
                label="Security Deposit (Optional, ₹)"
                type="number"
                min="0"
                {...register('lendDetails.securityDeposit')}
              />
            </div>
          )}
        </section>

        {/* Pickup Details */}
        <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm space-y-4">
          <h2 className="text-lg font-semibold text-slate-900">Pickup Details</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormInput
              label="College Name"
              {...register('pickupDetails.college', { required: 'College name is required' })}
            />
            <FormInput
              label="Campus Location"
              placeholder="e.g., Main Campus / North Block"
              {...register('pickupDetails.campusLocation', { required: 'Campus location is required' })}
            />
            <FormInput
              label="Preferred Pickup Location"
              placeholder="e.g., Central Library Entrance"
              {...register('pickupDetails.preferredLocation', { required: 'Preferred pickup location is required' })}
            />
            <FormInput
              label="Additional Instructions (Optional)"
              placeholder="e.g., Available after 4 PM"
              {...register('pickupDetails.instructions')}
            />
          </div>
        </section>

        <div className="flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-primary-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-700"
          >
            <Eye className="h-4 w-4" />
            Preview Listing
          </button>
        </div>
      </form>
    </div>
  );
};

export default ListItem;
