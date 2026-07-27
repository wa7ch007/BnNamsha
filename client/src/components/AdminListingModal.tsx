import { useState } from 'react';
import api from '../api/client';
import type { Listing, PropertyType } from '../types/listing';
import { SAUDI_CITIES } from '../constants/saudiCities';

const PROPERTY_TYPES: PropertyType[] = ['شقة', 'فيلا', 'أرض', 'محل'];
const DEED_NUMBER_PATTERN = /^\d{10,20}$/;

const STATUS_LABELS: Record<string, string> = {
  pending: 'قيد المراجعة',
  approved: 'معتمد',
  rejected: 'مرفوض',
};

interface Props {
  listing: Listing;
  onClose: () => void;
  onUpdated: (updated: Listing) => void;
  onDeleted: (id: string) => void;
}

export default function AdminListingModal({ listing, onClose, onUpdated, onDeleted }: Props) {
  const [editMode, setEditMode] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [title, setTitle] = useState(listing.title);
  const [city, setCity] = useState(listing.city);
  const [location, setLocation] = useState(listing.location);
  const [deedNumber, setDeedNumber] = useState(listing.deedNumber ?? '');
  const [price, setPrice] = useState(String(listing.price));
  const [propertyType, setPropertyType] = useState(listing.propertyType);
  const [rooms, setRooms] = useState(listing.rooms ? String(listing.rooms) : '');
  const [furnished, setFurnished] = useState<'مفروش' | 'غير مفروش' | ''>(listing.furnished ?? '');
  const [description, setDescription] = useState(listing.description);
  const [ownerName, setOwnerName] = useState(listing.ownerName);
  const [ownerPhone, setOwnerPhone] = useState(listing.ownerPhone);

  async function updateStatus(status: 'approved' | 'rejected') {
    setSaving(true);
    setError(null);
    try {
      const { data } = await api.patch<Listing>(`/admin/listings/${listing._id}`, { status });
      onUpdated(data);
    } catch {
      setError('تعذر تحديث الحالة');
    } finally {
      setSaving(false);
    }
  }

  async function saveEdits() {
    if (deedNumber && !DEED_NUMBER_PATTERN.test(deedNumber)) {
      setError('رقم الصك يجب أن يتكون من 10 إلى 20 رقمًا.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const { data } = await api.patch<Listing>(`/admin/listings/${listing._id}`, {
        title,
        city,
        location,
        deedNumber,
        price,
        propertyType,
        rooms,
        furnished: propertyType === 'شقة' ? furnished : '',
        description,
        ownerName,
        ownerPhone,
      });
      onUpdated(data);
      setEditMode(false);
    } catch {
      setError('تعذر حفظ التعديلات');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!window.confirm('هل أنت متأكد من حذف هذا العقار نهائيًا؟')) return;
    setSaving(true);
    try {
      await api.delete(`/admin/listings/${listing._id}`);
      onDeleted(listing._id);
    } catch {
      setError('تعذر حذف العقار');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div
        className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <span className="text-xs font-bold px-3 py-1 rounded-full bg-brand-cream border border-black/10">
            {STATUS_LABELS[listing.status]}
          </span>
          <button onClick={onClose} className="text-brand-black/50 hover:text-brand-black text-2xl leading-none">
            ×
          </button>
        </div>

        {listing.images.length > 0 && (
          <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 mb-4">
            {listing.images.map((img) => (
              <img key={img} src={img} alt="صورة العقار" className="w-full aspect-square object-cover rounded-lg" />
            ))}
          </div>
        )}

        {!editMode ? (
          <div className="space-y-3">
            <h2 className="font-cairo font-extrabold text-xl">{listing.title}</h2>
            <p className="text-brand-black/60">
              {listing.city} — {listing.location}
            </p>
            <p className="font-bold text-brand-navy">
              {new Intl.NumberFormat('ar-SA').format(listing.price)} ريال
              {listing.serviceType === 'rent' ? ' / سنويًا' : ''}
            </p>
            <div className="flex gap-2 text-sm">
              <span className="bg-brand-cream px-2 py-1 rounded-md">{listing.propertyType}</span>
              {listing.rooms ? <span className="bg-brand-cream px-2 py-1 rounded-md">{listing.rooms} غرف</span> : null}
              {listing.furnished ? (
                <span className="bg-brand-cream px-2 py-1 rounded-md">{listing.furnished}</span>
              ) : null}
              <span className="bg-brand-cream px-2 py-1 rounded-md">
                {listing.serviceType === 'sale' ? 'للبيع' : 'للإيجار'}
              </span>
            </div>
            <p className="text-brand-black/80 whitespace-pre-line">{listing.description}</p>
            <div className="border-t border-black/10 pt-3 text-sm text-brand-black/70">
              <p>المالك: {listing.ownerName}</p>
              <p dir="ltr" className="text-right">
                {listing.ownerPhone}
              </p>
              <p>
                رقم الصك: <span dir="ltr">{listing.deedNumber ?? '—'}</span>
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full border border-black/15 rounded-lg px-3 py-2"
              placeholder="العنوان"
            />
            <select
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full border border-black/15 rounded-lg px-3 py-2 bg-white"
            >
              {SAUDI_CITIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <input
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full border border-black/15 rounded-lg px-3 py-2"
              placeholder="الموقع"
            />
            <input
              value={deedNumber}
              onChange={(e) => setDeedNumber(e.target.value.replace(/[^\d]/g, ''))}
              maxLength={20}
              dir="ltr"
              className="w-full border border-black/15 rounded-lg px-3 py-2 text-right"
              placeholder="رقم وثيقة ملكية العقار (الصك)"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                type="number"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full border border-black/15 rounded-lg px-3 py-2"
                placeholder="السعر"
              />
              <select
                value={propertyType}
                onChange={(e) => setPropertyType(e.target.value as PropertyType)}
                className="w-full border border-black/15 rounded-lg px-3 py-2 bg-white"
              >
                {PROPERTY_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>
            <input
              type="number"
              value={rooms}
              onChange={(e) => setRooms(e.target.value)}
              className="w-full sm:w-1/2 border border-black/15 rounded-lg px-3 py-2"
              placeholder="عدد الغرف"
            />
            {propertyType === 'شقة' && (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setFurnished('مفروش')}
                  className={`flex-1 py-2 rounded-lg font-bold border-2 transition ${
                    furnished === 'مفروش'
                      ? 'bg-brand-black text-white border-brand-black'
                      : 'bg-white text-brand-black border-black/10'
                  }`}
                >
                  مفروش
                </button>
                <button
                  type="button"
                  onClick={() => setFurnished('غير مفروش')}
                  className={`flex-1 py-2 rounded-lg font-bold border-2 transition ${
                    furnished === 'غير مفروش'
                      ? 'bg-brand-black text-white border-brand-black'
                      : 'bg-white text-brand-black border-black/10'
                  }`}
                >
                  غير مفروش
                </button>
              </div>
            )}
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              className="w-full border border-black/15 rounded-lg px-3 py-2"
              placeholder="الوصف"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                className="w-full border border-black/15 rounded-lg px-3 py-2"
                placeholder="اسم المالك"
              />
              <input
                value={ownerPhone}
                onChange={(e) => setOwnerPhone(e.target.value)}
                dir="ltr"
                className="w-full border border-black/15 rounded-lg px-3 py-2 text-right"
                placeholder="رقم التواصل"
              />
            </div>
          </div>
        )}

        {error && <p className="text-brand-red font-bold text-sm mt-3">{error}</p>}

        <div className="flex flex-wrap gap-2 mt-6 pt-4 border-t border-black/10">
          {editMode ? (
            <>
              <button
                onClick={saveEdits}
                disabled={saving}
                className="bg-brand-navy text-white font-bold px-4 py-2 rounded-lg disabled:opacity-60"
              >
                حفظ التعديلات
              </button>
              <button
                onClick={() => setEditMode(false)}
                className="bg-brand-cream text-brand-black font-bold px-4 py-2 rounded-lg"
              >
                إلغاء
              </button>
            </>
          ) : (
            <>
              {listing.status !== 'approved' && (
                <button
                  onClick={() => updateStatus('approved')}
                  disabled={saving}
                  className="bg-green-600 text-white font-bold px-4 py-2 rounded-lg disabled:opacity-60"
                >
                  اعتماد
                </button>
              )}
              {listing.status !== 'rejected' && (
                <button
                  onClick={() => updateStatus('rejected')}
                  disabled={saving}
                  className="bg-brand-red text-white font-bold px-4 py-2 rounded-lg disabled:opacity-60"
                >
                  رفض
                </button>
              )}
              <button
                onClick={() => setEditMode(true)}
                className="bg-brand-yellow text-brand-black font-bold px-4 py-2 rounded-lg"
              >
                تعديل
              </button>
              <button
                onClick={handleDelete}
                disabled={saving}
                className="bg-transparent text-brand-red font-bold px-4 py-2 rounded-lg border border-brand-red disabled:opacity-60"
              >
                حذف نهائي
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
