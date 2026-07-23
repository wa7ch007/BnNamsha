import { Link } from 'react-router-dom';
import type { Listing } from '../types/listing';

function formatPrice(price: number, serviceType: 'sale' | 'rent') {
  const formatted = new Intl.NumberFormat('ar-SA').format(price);
  return serviceType === 'rent' ? `${formatted} ريال / سنويًا` : `${formatted} ريال`;
}

export default function PropertyCard({ listing }: { listing: Listing }) {
  const cover = listing.images[0];
  const tagLabel = listing.serviceType === 'sale' ? 'للبيع' : 'للإيجار';

  return (
    <Link
      to={`/property/${listing._id}`}
      className="group block bg-white rounded-2xl overflow-hidden shadow-sm border border-black/5 hover:shadow-lg transition-shadow"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-brand-cream">
        {cover ? (
          <img
            src={cover}
            alt={listing.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-brand-black/40">
            لا توجد صورة
          </div>
        )}
        <span className="absolute top-3 start-3 bg-brand-red text-white text-xs font-bold px-3 py-1 rounded-full shadow">
          {tagLabel}
        </span>
      </div>

      <div className="p-4">
        <h3 className="font-bold text-brand-black text-lg mb-1 line-clamp-1">{listing.title}</h3>
        <p className="text-sm text-brand-black/60 mb-2 line-clamp-1">{listing.location}</p>
        <p className="font-cairo font-extrabold text-brand-navy mb-2">
          {formatPrice(listing.price, listing.serviceType)}
        </p>
        <div className="flex items-center gap-2 text-xs text-brand-black/70">
          <span className="bg-brand-yellow/30 px-2 py-1 rounded-md font-semibold">
            {listing.propertyType}
          </span>
          {listing.rooms ? (
            <span className="bg-brand-cream px-2 py-1 rounded-md border border-black/5">
              {listing.rooms} غرف
            </span>
          ) : null}
        </div>
      </div>
    </Link>
  );
}
