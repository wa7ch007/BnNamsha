import { useRef, useState, type DragEvent, type FormEvent } from 'react';
import { isAxiosError } from 'axios';
import api from '../api/client';
import LocationPicker from '../components/LocationPicker';
import { SAUDI_CITIES } from '../constants/saudiCities';
import { buildWhatsAppLink, ownerSubmissionMessage } from '../utils/whatsapp';

const MAX_IMAGES = 10;
const MIN_IMAGES = 5;
const MIN_YEARLY_RENT = 4000;
const PROPERTY_TYPES = ['شقة', 'فيلا', 'أرض', 'محل'];
const DEED_NUMBER_PATTERN = /^\d{10,20}$/;

interface ImageFile {
  file: File;
  previewUrl: string;
}

export default function ListProperty() {
  const [serviceType, setServiceType] = useState<'sale' | 'rent'>('sale');
  const [images, setImages] = useState<ImageFile[]>([]);
  const [city, setCity] = useState('');
  const [location, setLocation] = useState('');
  const [deedNumber, setDeedNumber] = useState('');
  const [price, setPrice] = useState('');
  const [propertyType, setPropertyType] = useState('');
  const [rooms, setRooms] = useState('');
  const [furnished, setFurnished] = useState<'مفروش' | 'غير مفروش' | ''>('');
  const [description, setDescription] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [ownerPhone, setOwnerPhone] = useState('');

  const [isDragging, setIsDragging] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const showsRooms = propertyType === 'شقة' || propertyType === 'فيلا';
  const showsFurnished = propertyType === 'شقة';

  function addFiles(fileList: FileList | null) {
    if (!fileList) return;
    const incoming = Array.from(fileList).filter((f) => f.type.startsWith('image/'));
    setImages((prev) => {
      const combined = [...prev, ...incoming.map((file) => ({ file, previewUrl: URL.createObjectURL(file) }))];
      return combined.slice(0, MAX_IMAGES);
    });
  }

  function removeImage(index: number) {
    setImages((prev) => {
      const copy = [...prev];
      URL.revokeObjectURL(copy[index].previewUrl);
      copy.splice(index, 1);
      return copy;
    });
  }

  function handleDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setIsDragging(false);
    addFiles(e.dataTransfer.files);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (images.length < MIN_IMAGES) {
      setError(`الرجاء إضافة ${MIN_IMAGES} صور على الأقل (بحد أقصى ${MAX_IMAGES}).`);
      return;
    }
    if (!city || !location || !deedNumber || !price || !propertyType || !description || !ownerName || !ownerPhone) {
      setError('الرجاء تعبئة جميع الحقول المطلوبة.');
      return;
    }
    if (!DEED_NUMBER_PATTERN.test(deedNumber)) {
      setError('رقم وثيقة ملكية العقار (الصك) يجب أن يتكون من 10 إلى 20 رقمًا فقط.');
      return;
    }
    if (serviceType === 'rent' && Number(price) < MIN_YEARLY_RENT) {
      setError(
        `السعر يُدخل كسعر سنوي، ويجب ألا يقل عن ${MIN_YEARLY_RENT} ريال. الرجاء التأكد من إدخال السعر السنوي الصحيح.`
      );
      return;
    }
    if (showsFurnished && !furnished) {
      setError('الرجاء تحديد ما إذا كانت الشقة مفروشة أو غير مفروشة.');
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('serviceType', serviceType);
      formData.append('city', city);
      formData.append('location', location);
      formData.append('deedNumber', deedNumber);
      formData.append('price', price);
      formData.append('propertyType', propertyType);
      if (showsRooms && rooms) formData.append('rooms', rooms);
      if (showsFurnished && furnished) formData.append('furnished', furnished);
      formData.append('description', description);
      formData.append('ownerName', ownerName);
      formData.append('ownerPhone', ownerPhone);
      images.forEach((img) => formData.append('images', img.file));

      await api.post('/listings', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      const waLink = buildWhatsAppLink(
        ownerSubmissionMessage({
          serviceType,
          location,
          price,
          propertyType,
          furnished: showsFurnished && furnished ? furnished : undefined,
          ownerName,
          ownerPhone,
        })
      );
      window.open(waLink, '_blank', 'noopener,noreferrer');

      setSubmitted(true);
    } catch (err) {
      const message =
        isAxiosError(err) && err.response?.data?.message
          ? err.response.data.message
          : 'حدث خطأ أثناء إرسال الطلب. الرجاء المحاولة مرة أخرى.';
      setError(message);
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <div className="bg-brand-yellow/20 border-2 border-brand-yellow rounded-2xl p-10">
          <div className="text-5xl mb-4">✅</div>
          <h1 className="font-cairo font-extrabold text-2xl text-brand-black mb-3">
            تم استلام طلبك، سيتم التواصل معك قريبًا
          </h1>
          <p className="text-brand-black/70">
            شكرًا لثقتك في مفتاح للعقارات. سيقوم فريقنا بمراجعة بيانات عقارك والتواصل معك في أقرب وقت.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <h1 className="font-cairo font-extrabold text-2xl md:text-3xl text-brand-black mb-2">أضف عقارك</h1>
      <p className="text-brand-black/60 mb-8">
        عبّئ البيانات التالية وسنتواصل معك في أقرب وقت لعرض عقارك على منصتنا.
      </p>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block font-bold mb-2">نوع الخدمة</label>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setServiceType('sale')}
              className={`flex-1 py-3 rounded-xl font-bold border-2 transition ${
                serviceType === 'sale'
                  ? 'bg-brand-black text-white border-brand-black'
                  : 'bg-white text-brand-black border-black/10'
              }`}
            >
              للبيع
            </button>
            <button
              type="button"
              onClick={() => setServiceType('rent')}
              className={`flex-1 py-3 rounded-xl font-bold border-2 transition ${
                serviceType === 'rent'
                  ? 'bg-brand-red text-white border-brand-red'
                  : 'bg-white text-brand-black border-black/10'
              }`}
            >
              للإيجار
            </button>
          </div>
        </div>

        <div>
          <label className="block font-bold mb-2">
            صور العقار <span className="text-brand-black/50 font-normal">(٥ إلى ١٠ صور)</span>
          </label>
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition ${
              isDragging ? 'border-brand-red bg-brand-red/5' : 'border-black/20 bg-white'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              hidden
              onChange={(e) => addFiles(e.target.files)}
            />
            <p className="text-brand-black/60">اسحب الصور هنا أو اضغط للاختيار</p>
            <p className="text-xs text-brand-black/40 mt-1">{images.length} / {MAX_IMAGES} صورة</p>
          </div>

          {images.length > 0 && (
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-3 mt-4">
              {images.map((img, index) => (
                <div key={img.previewUrl} className="relative aspect-square rounded-lg overflow-hidden group">
                  <img src={img.previewUrl} alt={`معاينة ${index + 1}`} className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeImage(index);
                    }}
                    className="absolute top-1 end-1 bg-black/60 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm opacity-0 group-hover:opacity-100 transition"
                    aria-label="إزالة الصورة"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div>
          <label className="block font-bold mb-2">المدينة</label>
          <select
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="w-full border border-black/15 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-brand-yellow bg-white"
          >
            <option value="" disabled>
              اختر المدينة
            </option>
            {SAUDI_CITIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block font-bold mb-2">الموقع</label>
          <LocationPicker value={location} onChange={setLocation} />
        </div>

        <div>
          <label className="block font-bold mb-2">رقم وثيقة ملكية العقار</label>
          <input
            type="text"
            inputMode="numeric"
            value={deedNumber}
            onChange={(e) => setDeedNumber(e.target.value.replace(/[^\d]/g, ''))}
            placeholder="أدخل رقم الصك من 10 الى 20 رقما"
            maxLength={20}
            className="w-full border border-black/15 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-brand-yellow"
          />
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block font-bold mb-2">
              السعر (ريال سعودي){serviceType === 'rent' ? ' بالسنة' : ''}
            </label>
            <input
              type="number"
              min="0"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="w-full border border-black/15 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-brand-yellow"
            />
            {serviceType === 'rent' && (
              <p className="text-xs text-brand-black/50 mt-1">
                يُدخل السعر سنويًا (لسنة كاملة)، ويجب ألا يقل عن {MIN_YEARLY_RENT} ريال.
              </p>
            )}
          </div>
          <div>
            <label className="block font-bold mb-2">نوع العقار</label>
            <select
              value={propertyType}
              onChange={(e) => setPropertyType(e.target.value)}
              className="w-full border border-black/15 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-brand-yellow bg-white"
            >
              <option value="" disabled>
                اختر نوع العقار
              </option>
              {PROPERTY_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>
        </div>

        {showsRooms && (
          <div>
            <label className="block font-bold mb-2">عدد الغرف</label>
            <input
              type="number"
              min="0"
              value={rooms}
              onChange={(e) => setRooms(e.target.value)}
              className="w-full sm:w-1/2 border border-black/15 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-brand-yellow"
            />
          </div>
        )}

        {showsFurnished && (
          <div>
            <label className="block font-bold mb-2">حالة الفرش</label>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setFurnished('مفروش')}
                className={`flex-1 py-3 rounded-xl font-bold border-2 transition ${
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
                className={`flex-1 py-3 rounded-xl font-bold border-2 transition ${
                  furnished === 'غير مفروش'
                    ? 'bg-brand-black text-white border-brand-black'
                    : 'bg-white text-brand-black border-black/10'
                }`}
              >
                غير مفروش
              </button>
            </div>
          </div>
        )}

        <div>
          <label className="block font-bold mb-2">الوصف</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={5}
            className="w-full border border-black/15 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-brand-yellow"
          />
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block font-bold mb-2">اسم المالك</label>
            <input
              type="text"
              value={ownerName}
              onChange={(e) => setOwnerName(e.target.value)}
              className="w-full border border-black/15 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-brand-yellow"
            />
          </div>
          <div>
            <label className="block font-bold mb-2">رقم التواصل</label>
            <input
              type="tel"
              dir="ltr"
              value={ownerPhone}
              onChange={(e) => setOwnerPhone(e.target.value)}
              placeholder="05xxxxxxxx"
              className="w-full border border-black/15 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-brand-yellow text-right"
            />
          </div>
        </div>

        {error && <p className="text-brand-red font-bold">{error}</p>}

        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-brand-yellow text-brand-black font-bold text-lg py-4 rounded-xl shadow hover:brightness-95 transition disabled:opacity-60"
        >
          {submitting ? 'جاري الإرسال...' : 'إرسال الطلب'}
        </button>
      </form>
    </div>
  );
}
