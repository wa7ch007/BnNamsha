import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';
import type { Listing } from '../types/listing';

export default function Home() {
  const [listingCount, setListingCount] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    api
      .get<Listing[]>('/listings')
      .then((res) => {
        if (!cancelled) setListingCount(res.data.length);
      })
      .catch(() => {
        if (!cancelled) setListingCount(null);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div>
      <section className="bg-brand-yellow">
        <div className="max-w-6xl mx-auto px-4 py-16 md:py-24 text-center">
          <h1 className="font-cairo font-extrabold text-3xl md:text-5xl text-brand-black mb-4">
            <span className="text-brand-red">مفتاح</span> للعقارات
          </h1>
          <p className="text-brand-black/80 text-lg md:text-xl max-w-2xl mx-auto mb-8 font-medium">
            وجهتك الموثوقة لبيع وإيجار العقارات في جميع أنحاء المملكة — شقق، فلل، أراضٍ، ومحلات تجارية.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-6">
            <Link
              to="/for-sale"
              className="w-full sm:w-auto bg-brand-black text-white font-bold text-lg px-10 py-4 rounded-xl shadow hover:bg-brand-black/90 transition"
            >
              للبيع
            </Link>
            <Link
              to="/for-rent"
              className="w-full sm:w-auto bg-brand-red text-white font-bold text-lg px-10 py-4 rounded-xl shadow hover:brightness-95 transition"
            >
              للإيجار
            </Link>
          </div>

          <Link
            to="/list-property"
            className="inline-block bg-white text-brand-navy font-bold px-6 py-3 rounded-lg shadow border-2 border-brand-navy hover:bg-brand-navy hover:text-white transition"
          >
            أضف عقارك
          </Link>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 py-14 grid grid-cols-1 gap-6 md:grid-cols-3 text-center">
        <div className="bg-white rounded-2xl p-6 border border-black/5 shadow-sm">
          <div className="text-brand-red font-cairo font-extrabold text-3xl mb-2">
            +{listingCount !== null ? new Intl.NumberFormat('ar-SA').format(listingCount) : '٠'}
          </div>
          <p className="text-brand-black/70">عقار متاح حاليًا للبيع والإيجار</p>
        </div>
        <div className="bg-white rounded-2xl p-6 border border-black/5 shadow-sm">
          <div className="text-brand-red font-cairo font-extrabold text-3xl mb-2">السعودية</div>
          <p className="text-brand-black/70">نخدم أفضل المدن والأحياء في المملكة</p>
        </div>
        <div className="bg-white rounded-2xl p-6 border border-black/5 shadow-sm">
          <div className="text-brand-red font-cairo font-extrabold text-3xl mb-2">تواصل مباشر</div>
          <p className="text-brand-black/70">عبر واتساب على مدار الساعة</p>
        </div>
      </section>
    </div>
  );
}
