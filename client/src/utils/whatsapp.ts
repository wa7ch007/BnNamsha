// TODO: replace with your own WhatsApp Business number (was the previous agency's — do not reuse it).
const WHATSAPP_NUMBER = '966500000000';

export function buildWhatsAppLink(message: string) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export function seekerInterestMessage(propertyTitle: string, propertyUrl: string) {
  return `أنا مهتم بهذا العقار: ${propertyTitle}\n${propertyUrl}`;
}

export function ownerSubmissionMessage(details: {
  serviceType: 'sale' | 'rent';
  location: string;
  price: string;
  propertyType: string;
  furnished?: string;
  ownerName: string;
  ownerPhone: string;
}) {
  const serviceLabel = details.serviceType === 'sale' ? 'للبيع' : 'للإيجار';
  const priceLabel = details.serviceType === 'rent' ? `${details.price} ريال / سنويًا` : `${details.price} ريال`;
  const lines = [
    'طلب إدراج عقار جديد - مفتاح للعقارات',
    `نوع الخدمة: ${serviceLabel}`,
    `نوع العقار: ${details.propertyType}`,
  ];
  if (details.furnished) {
    lines.push(`حالة الفرش: ${details.furnished}`);
  }
  lines.push(
    `الموقع: ${details.location}`,
    `السعر: ${priceLabel}`,
    `اسم المالك: ${details.ownerName}`,
    `رقم التواصل: ${details.ownerPhone}`
  );
  return lines.join('\n');
}
