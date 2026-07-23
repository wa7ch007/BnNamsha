import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api/client';
import ImageGallery from '../components/ImageGallery';
import WhatsAppButton from '../components/WhatsAppButton';
import type { Listing } from '../types/listing';
import { buildWhatsAppLink, seekerInterestMessage } from '../utils/whatsapp';

export default function PropertyDetail() {
  const { id } = useParams<{ id: string }>();
  const [listing, setListing] = useState<Listing | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setNotFound(false);

    api
      .get<Listing>(`/listings/${id}`)
      .then((res) => {
        if (!cancelled) setListing(res.data);
      })
      .catch(() => {
        if (!cancelled) setNotFound(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) {
    return <div className="max-w-6xl mx-auto px-4 py-16 text-brand-black/60">جاري التحميل...</div>;
  }

  if (notFound || !listing) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-16 text-center">
        <p className="text-brand-black/70 mb-4">لم يتم العثور على هذا العقار.</p>
        <Link to="/" className="text-brand-navy font-bold hover:underline">
          العودة للرئيسية
        </Link>
      </div>
    );
  }

  const tagLabel = listing.serviceType === 'sale' ? 'للبيع' : 'للإيجار';
  const priceLabel =
    listing.serviceType === 'rent'
      ? `${new Intl.NumberFormat('ar-SA').format(listing.price)} ريال / سنويًا`
      : `${new Intl.NumberFormat('ar-SA').format(listing.price)} ريال`;
  const dateLabel = new Intl.DateTimeFormat('ar-SA', { year: 'numeric', month: 'long', day: 'numeric' }).format(
    new Date(listing.createdAt)
  );
  const whatsappHref = buildWhatsAppLink(
    seekerInterestMessage(listing.title, window.location.href)
  );

  return (
    <div className="max-w-6xl mx-auto px-4 py-10 grid grid-cols-1 gap-10 lg:grid-cols-5">
      <div className="lg:col-span-3">
        <ImageGallery images={listing.images} title={listing.title} />
      </div>

      <div className="lg:col-span-2">
        <span className="inline-block bg-brand-red text-white text-sm font-bold px-3 py-1 rounded-full mb-3">
          {tagLabel}
        </span>
        <h1 className="font-cairo font-extrabold text-2xl md:text-3xl text-brand-black mb-2">
          {listing.title}
        </h1>
        <p className="text-brand-black/60 mb-4">{listing.location}</p>

        <p className="font-cairo font-extrabold text-2xl text-brand-navy mb-6">{priceLabel}</p>

        <div className="grid grid-cols-2 gap-3 mb-6">
          <div className="bg-brand-cream rounded-xl p-3 border border-black/5">
            <p className="text-xs text-brand-black/50 mb-1">نوع العقار</p>
            <p className="font-bold">{listing.propertyType}</p>
          </div>
          {listing.rooms ? (
            <div className="bg-brand-cream rounded-xl p-3 border border-black/5">
              <p className="text-xs text-brand-black/50 mb-1">عدد الغرف</p>
              <p className="font-bold">{listing.rooms}</p>
            </div>
          ) : null}
          {listing.furnished ? (
            <div className="bg-brand-cream rounded-xl p-3 border border-black/5">
              <p className="text-xs text-brand-black/50 mb-1">حالة الفرش</p>
              <p className="font-bold">{listing.furnished}</p>
            </div>
          ) : null}
          <div className="bg-brand-cream rounded-xl p-3 border border-black/5 col-span-2">
            <p className="text-xs text-brand-black/50 mb-1">تاريخ الإدراج</p>
            <p className="font-bold">{dateLabel}</p>
          </div>
        </div>

        <div className="mb-6">
          <h2 className="font-bold text-lg mb-2">الوصف</h2>
          <p className="text-brand-black/80 leading-relaxed whitespace-pre-line">{listing.description}</p>
        </div>

        <WhatsAppButton href={whatsappHref} className="w-full sm:w-auto" />
      </div>
    </div>
  );
}
