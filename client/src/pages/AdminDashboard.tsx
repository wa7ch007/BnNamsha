import { useEffect, useState } from 'react';
import api from '../api/client';
import { useAdminAuth } from '../context/AdminAuthContext';
import AdminListingModal from '../components/AdminListingModal';
import type { Listing, ListingStatus } from '../types/listing';

const STATUS_LABELS: Record<ListingStatus, string> = {
  pending: 'قيد المراجعة',
  approved: 'معتمد',
  rejected: 'مرفوض',
};

const STATUS_COLORS: Record<ListingStatus, string> = {
  pending: 'bg-brand-yellow/30 text-brand-black',
  approved: 'bg-green-100 text-green-700',
  rejected: 'bg-red-100 text-brand-red',
};

const FILTERS: { value: ListingStatus | 'all'; label: string }[] = [
  { value: 'all', label: 'الكل' },
  { value: 'pending', label: 'قيد المراجعة' },
  { value: 'approved', label: 'معتمد' },
  { value: 'rejected', label: 'مرفوض' },
];

export default function AdminDashboard() {
  const { email, logout } = useAdminAuth();
  const [listings, setListings] = useState<Listing[]>([]);
  const [filter, setFilter] = useState<ListingStatus | 'all'>('all');
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Listing | null>(null);

  useEffect(() => {
    setLoading(true);
    api
      .get<Listing[]>('/admin/listings')
      .then((res) => setListings(res.data))
      .finally(() => setLoading(false));
  }, []);

  const filtered = filter === 'all' ? listings : listings.filter((l) => l.status === filter);

  function handleUpdated(updated: Listing) {
    setListings((prev) => prev.map((l) => (l._id === updated._id ? updated : l)));
    setSelected(updated);
  }

  function handleDeleted(id: string) {
    setListings((prev) => prev.filter((l) => l._id !== id));
    setSelected(null);
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <div className="flex items-center justify-between mb-8 flex-wrap gap-3">
        <h1 className="font-cairo font-extrabold text-2xl md:text-3xl text-brand-black">لوحة تحكم الإدارة</h1>
        <div className="flex items-center gap-3">
          <span className="text-sm text-brand-black/60">{email}</span>
          <button
            onClick={logout}
            className="text-sm font-bold text-brand-red border border-brand-red px-3 py-1.5 rounded-lg hover:bg-brand-red hover:text-white transition"
          >
            تسجيل الخروج
          </button>
        </div>
      </div>

      <div className="flex gap-2 mb-6 flex-wrap">
        {FILTERS.map((f) => (
          <button
            key={f.value}
            onClick={() => setFilter(f.value)}
            className={`px-4 py-2 rounded-lg font-bold text-sm transition ${
              filter === f.value ? 'bg-brand-black text-white' : 'bg-white text-brand-black border border-black/10'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {loading && <p className="text-brand-black/60">جاري التحميل...</p>}

      {!loading && filtered.length === 0 && <p className="text-brand-black/60">لا توجد عقارات في هذا القسم.</p>}

      {!loading && filtered.length > 0 && (
        <div className="bg-white rounded-2xl border border-black/5 overflow-x-auto">
          <table className="w-full text-sm min-w-[640px]">
            <thead>
              <tr className="border-b border-black/10 text-brand-black/60 text-right">
                <th className="px-4 py-3">العنوان</th>
                <th className="px-4 py-3">الخدمة</th>
                <th className="px-4 py-3">السعر</th>
                <th className="px-4 py-3">الحالة</th>
                <th className="px-4 py-3">تاريخ الإرسال</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((listing) => (
                <tr
                  key={listing._id}
                  onClick={() => setSelected(listing)}
                  className="border-b border-black/5 last:border-0 hover:bg-brand-cream cursor-pointer"
                >
                  <td className="px-4 py-3 font-bold">{listing.title}</td>
                  <td className="px-4 py-3">{listing.serviceType === 'sale' ? 'للبيع' : 'للإيجار'}</td>
                  <td className="px-4 py-3">{new Intl.NumberFormat('ar-SA').format(listing.price)} ريال</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-bold ${STATUS_COLORS[listing.status]}`}>
                      {STATUS_LABELS[listing.status]}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-brand-black/60">
                    {new Intl.DateTimeFormat('ar-SA').format(new Date(listing.createdAt))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selected && (
        <AdminListingModal
          listing={selected}
          onClose={() => setSelected(null)}
          onUpdated={handleUpdated}
          onDeleted={handleDeleted}
        />
      )}
    </div>
  );
}
