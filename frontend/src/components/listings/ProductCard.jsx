import { Link } from 'react-router-dom';
import { MapPin, Tag, User } from 'lucide-react';

const TYPE_STYLES = {
  sell: 'bg-emerald-100 text-emerald-800',
  rent: 'bg-sky-100 text-sky-800',
  exchange: 'bg-amber-100 text-amber-800',
  lend: 'bg-purple-100 text-purple-800',
};

const getDisplayPrice = (listing) => {
  if (listing.listingType === 'sell') {
    return `₹${listing.sellDetails?.price ?? 0}`;
  }
  if (listing.listingType === 'rent') {
    return `₹${listing.rentDetails?.pricePerDay ?? 0}/day`;
  }
  if (listing.listingType === 'exchange') {
    return 'Exchange';
  }
  if (listing.listingType === 'lend') {
    return listing.lendDetails?.isFree ? 'Free Lend' : `₹${listing.lendDetails?.lendingPrice ?? 0}`;
  }
  return '';
};

const ProductCard = ({ listing }) => {
  const primaryImage =
    listing.images?.find((img) => img.isPrimary)?.url ||
    listing.images?.[0]?.url ||
    'https://placehold.co/400x300?text=ReuseHub';

  const isAvailable = listing.status === 'active';

  return (
    <Link
      to={`/listings/${listing._id}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition hover:-translate-y-0.5 hover:border-primary-200 hover:shadow-md"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
        <img
          src={primaryImage}
          alt={listing.title}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
        />
        <span
          className={`absolute left-3 top-3 rounded-full px-2.5 py-0.5 text-xs font-semibold uppercase ${
            TYPE_STYLES[listing.listingType] || 'bg-slate-100 text-slate-700'
          }`}
        >
          {listing.listingType}
        </span>
        <span
          className={`absolute right-3 top-3 rounded-full px-2.5 py-0.5 text-xs font-medium ${
            isAvailable ? 'bg-white/95 text-primary-700' : 'bg-slate-900/80 text-white'
          }`}
        >
          {isAvailable ? 'Available' : listing.status}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="line-clamp-1 text-base font-semibold text-slate-900 group-hover:text-primary-600">
            {listing.title}
          </h3>
          <span className="shrink-0 text-sm font-bold text-primary-600">
            {getDisplayPrice(listing)}
          </span>
        </div>

        <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1 rounded-md bg-slate-50 px-2 py-0.5">
            <Tag className="h-3 w-3" />
            {listing.category}
          </span>
          <span className="rounded-md bg-slate-50 px-2 py-0.5">{listing.condition}</span>
        </div>

        <div className="mt-auto space-y-1 border-t border-slate-100 pt-3 text-xs text-slate-500">
          <div className="flex items-center gap-1.5 truncate">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            <span className="truncate">{listing.pickupDetails?.college || 'Campus'}</span>
          </div>
          <div className="flex items-center gap-1.5 truncate">
            <User className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            <span className="truncate">{listing.owner?.fullName || 'Student'}</span>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;
