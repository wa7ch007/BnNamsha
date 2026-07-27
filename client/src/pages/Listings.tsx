import { useEffect, useState } from 'react';
import api from '../api/client';
import PropertyCard from '../components/PropertyCard';
import { SAUDI_CITIES } from '../constants/saudiCities';
import type { FurnishedStatus, Listing, PropertyType, ServiceType } from '../types/listing';

const PROPERTY_TYPES: PropertyType[] = ['شقة', 'فيلا', 'أرض', 'محل'];
const FURNISHED_OPTIONS: FurnishedStatus[] = ['مفروش', 'غير مفروش'];
const ROOMS_OPTIONS = ['1', '2', '3', '4', '5+'] as const;
type RoomsFilter = 'all' | (typeof ROOMS_OPTIONS)[number];

export default function Listings({ serviceType }: { serviceType: ServiceType }) {
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [propertyTypeFilter, setPropertyTypeFilter] = useState<'all' | PropertyType>('all');
  const [furnishedFilter, setFurnishedFilter] = useState<'all' | FurnishedStatus>('all');
  const [cityFilter, setCityFilter] = useState<'all' | string>('all');
  const [roomsFilter, setRoomsFilter] = useState<RoomsFilter>('all');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');

  const title = serviceType === 'sale' ? 'عقارات للبيع' : 'عقارات للإيجار';

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    setPropertyTypeFilter('all');
    setFurnishedFilter('all');
    setCityFilter('all');
    setRoomsFilter('all');
    setMinPrice('');
    setMaxPrice('');

    api
      .get<Listing[]>('/listings', { params: { serviceType } })
      .then((res) => {
        if (!cancelled) setListings(res.data);
      })
      .catch(() => {
        if (!cancelled) setError('تعذر تحميل العقارات، الرجاء المحاولة لاحقًا');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [serviceType]);

  function selectPropertyType(type: 'all' | PropertyType) {
    setPropertyTypeFilter(type);
    setFurnishedFilter('all');
  }

  const filteredListings = listings.filter((listing) => {
    if (propertyTypeFilter !== 'all' && listing.propertyType !== propertyTypeFilter) return false;
    if (propertyTypeFilter === 'شقة' && furnishedFilter !== 'all' && listing.furnished !== furnishedFilter) {
      return false;
    }
    if (cityFilter !== 'all' && listing.city !== cityFilter) return false;
    if (roomsFilter !== 'all') {
      if (listing.rooms == null) return false;
      if (roomsFilter === '5+' ? listing.rooms < 5 : listing.rooms !== Number(roomsFilter)) return false;
    }
    if (minPrice && listing.price < Number(minPrice)) return false;
    if (maxPrice && listing.price > Number(maxPrice)) return false;
    return true;
  });

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <h1 className="font-cairo font-extrabold text-2xl md:text-3xl text-brand-black mb-8 border-s-4 border-brand-yellow ps-3">
        {title}
      </h1>

      <div className="flex flex-wrap gap-2 mb-4">
        <button
          onClick={() => selectPropertyType('all')}
          className={`px-4 py-2 rounded-lg font-bold text-sm transition ${
            propertyTypeFilter === 'all'
              ? 'bg-brand-black text-white'
              : 'bg-white text-brand-black border border-black/10'
          }`}
        >
          الكل
        </button>
        {PROPERTY_TYPES.map((type) => (
          <button
            key={type}
            onClick={() => selectPropertyType(type)}
            className={`px-4 py-2 rounded-lg font-bold text-sm transition ${
              propertyTypeFilter === type
                ? 'bg-brand-black text-white'
                : 'bg-white text-brand-black border border-black/10'
            }`}
          >
            {type}
          </button>
        ))}
      </div>

      {propertyTypeFilter === 'شقة' && (
        <div className="flex flex-wrap gap-2 mb-6">
          <button
            onClick={() => setFurnishedFilter('all')}
            className={`px-3 py-1.5 rounded-lg font-bold text-xs transition ${
              furnishedFilter === 'all'
                ? 'bg-brand-red text-white'
                : 'bg-white text-brand-black border border-black/10'
            }`}
          >
            الكل
          </button>
          {FURNISHED_OPTIONS.map((option) => (
            <button
              key={option}
              onClick={() => setFurnishedFilter(option)}
              className={`px-3 py-1.5 rounded-lg font-bold text-xs transition ${
                furnishedFilter === option
                  ? 'bg-brand-red text-white'
                  : 'bg-white text-brand-black border border-black/10'
              }`}
            >
              {option}
            </button>
          ))}
        </div>
      )}

      <div className="bg-white rounded-2xl border border-black/5 p-4 mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label className="block text-xs font-bold text-brand-black/60 mb-1">المدينة</label>
          <select
            value={cityFilter}
            onChange={(e) => setCityFilter(e.target.value)}
            className="w-full border border-black/15 rounded-lg px-3 py-2 text-sm bg-white"
          >
            <option value="all">كل المدن</option>
            {SAUDI_CITIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold text-brand-black/60 mb-1">عدد الغرف</label>
          <div className="flex flex-wrap gap-1.5">
            <button
              onClick={() => setRoomsFilter('all')}
              className={`px-3 py-1.5 rounded-lg font-bold text-xs transition ${
                roomsFilter === 'all'
                  ? 'bg-brand-navy text-white'
                  : 'bg-white text-brand-black border border-black/10'
              }`}
            >
              الكل
            </button>
            {ROOMS_OPTIONS.map((option) => (
              <button
                key={option}
                onClick={() => setRoomsFilter(option)}
                className={`px-3 py-1.5 rounded-lg font-bold text-xs transition ${
                  roomsFilter === option
                    ? 'bg-brand-navy text-white'
                    : 'bg-white text-brand-black border border-black/10'
                }`}
              >
                {option}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-brand-black/60 mb-1">الحد الأدنى للسعر (ريال)</label>
          <input
            type="number"
            min="0"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            placeholder="مثال: 20000"
            className="w-full border border-black/15 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-yellow"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-brand-black/60 mb-1">الحد الأعلى للسعر (ريال)</label>
          <input
            type="number"
            min="0"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            placeholder="مثال: 30000"
            className="w-full border border-black/15 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-yellow"
          />
        </div>
      </div>

      {loading && <p className="text-brand-black/60">جاري التحميل...</p>}
      {error && <p className="text-brand-red">{error}</p>}

      {!loading && !error && listings.length > 0 && filteredListings.length === 0 && (
        <p className="text-brand-black/60">لا توجد عقارات مطابقة لهذا الفلتر.</p>
      )}

      {!loading && !error && listings.length === 0 && (
        <p className="text-brand-black/60">لا توجد عقارات متاحة حاليًا في هذا القسم.</p>
      )}

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {filteredListings.map((listing) => (
          <PropertyCard key={listing._id} listing={listing} />
        ))}
      </div>
    </div>
  );
}
