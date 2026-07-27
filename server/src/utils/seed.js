// Seeds the database with demo/placeholder listings + a single admin account.
// Placeholder photos are locally generated SVGs (NOT real property photos), inlined
// as data: URIs — no filesystem or Cloudinary dependency, so this works identically
// whether run locally or against a serverless deployment.
require('dotenv').config();
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const connectDB = require('../config/db');
const Listing = require('../models/Listing');
const Admin = require('../models/Admin');

const PALETTE = ['#F7D716', '#C81E1E', '#1B2A4A', '#1A1A1A', '#FAF8F2'];

function textColorFor(bg) {
  return bg === '#F7D716' || bg === '#FAF8F2' ? '#1A1A1A' : '#FFFFFF';
}

// Generates a simple labeled placeholder image (clearly a placeholder, not a real photo).
function makePlaceholderSvg(label, index, seedKey) {
  const bg = PALETTE[index % PALETTE.length];
  const fg = textColorFor(bg);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">
  <rect width="800" height="600" fill="${bg}" />
  <text x="400" y="280" font-family="Tajawal, Cairo, Arial, sans-serif" font-size="34" font-weight="700" fill="${fg}" text-anchor="middle">${label}</text>
  <text x="400" y="330" font-family="Tajawal, Cairo, Arial, sans-serif" font-size="22" fill="${fg}" text-anchor="middle">صورة توضيحية ${index + 1}</text>
  <text x="400" y="560" font-family="Tajawal, Cairo, Arial, sans-serif" font-size="16" fill="${fg}" opacity="0.75" text-anchor="middle">مفتاح للعقارات — ${seedKey}</text>
</svg>`;
}

function makeImagesFor(seedKey, label, count) {
  const images = [];
  for (let i = 0; i < count; i++) {
    const svg = makePlaceholderSvg(label, i, seedKey);
    images.push(`data:image/svg+xml;base64,${Buffer.from(svg, 'utf8').toString('base64')}`);
  }
  return images;
}

const SALE_LISTINGS = [
  {
    seedKey: 'sale-1',
    serviceType: 'sale',
    title: 'فيلا فاخرة للبيع في حي المروج',
    location: 'حي المروج، خميس مشيط',
    price: 850000,
    propertyType: 'فيلا',
    rooms: 6,
    city: 'خميس مشيط',
    deedNumber: '1023456789',
    description:
      'فيلا حديثة التصميم بمساحة واسعة تتكون من دورين وملحق مستقل، تشطيبات فاخرة، مدخلين (رجال ونساء)، مطبخ راكب، وموقف سيارات مسقوف. تقع في موقع مميز قريب من الخدمات والمدارس.',
    imageCount: 7,
  },
  {
    seedKey: 'sale-2',
    serviceType: 'sale',
    title: 'شقة عصرية للبيع في حي النزهة',
    location: 'حي النزهة، خميس مشيط',
    price: 320000,
    propertyType: 'شقة',
    rooms: 3,
    furnished: 'غير مفروش',
    city: 'خميس مشيط',
    deedNumber: '1023456790',
    description:
      'شقة بتصميم عصري في الدور الثاني، غرفتين نوم وصالة وغرفة معيشة، مطبخ مجهز، مصعد، وموقف خاص. مناسبة للعائلات الصغيرة وقريبة من المسجد والأسواق.',
    imageCount: 6,
  },
];

const RENT_LISTINGS = [
  {
    seedKey: 'rent-1',
    serviceType: 'rent',
    title: 'شقة للإيجار السنوي في حي الصفا',
    location: 'حي الصفا، خميس مشيط',
    price: 28000,
    propertyType: 'شقة',
    rooms: 3,
    furnished: 'مفروش',
    city: 'خميس مشيط',
    deedNumber: '1023456791',
    description:
      'شقة نظيفة ومؤثثة جزئيًا للإيجار السنوي، تتكون من ثلاث غرف وصالة ومطبخ وحمامين، تكييف مركزي، وموقع هادئ قريب من الطرق الرئيسية.',
    imageCount: 5,
  },
  {
    seedKey: 'rent-2',
    serviceType: 'rent',
    title: 'محل تجاري للإيجار في حي الخالدية',
    location: 'حي الخالدية، خميس مشيط',
    price: 45000,
    propertyType: 'محل',
    rooms: null,
    city: 'خميس مشيط',
    deedNumber: '1023456792',
    description:
      'محل تجاري بواجهة زجاجية على شارع تجاري رئيسي، مساحة مناسبة لعدة أنشطة تجارية، مع مستودع صغير وحمام داخلي. إطلالة مباشرة على الشارع مع إقبال مشاة عالٍ.',
    imageCount: 5,
  },
];

async function run() {
  await connectDB();

  await Listing.deleteMany({});
  console.log('Cleared existing listings.');

  const all = [...SALE_LISTINGS, ...RENT_LISTINGS];
  for (const item of all) {
    const images = makeImagesFor(item.seedKey, item.title, item.imageCount);
    await Listing.create({
      serviceType: item.serviceType,
      title: item.title,
      images,
      city: item.city,
      location: item.location,
      deedNumber: item.deedNumber,
      price: item.price,
      propertyType: item.propertyType,
      rooms: item.rooms,
      furnished: item.furnished ?? null,
      description: item.description,
      ownerName: 'إدارة مفتاح للعقارات',
      ownerPhone: '0500000000',
      status: 'approved',
    });
  }
  console.log(`Seeded ${all.length} placeholder listings.`);

  await Admin.deleteMany({});
  const email = 'admin@miftah.sa';
  const password = crypto.randomBytes(6).toString('base64url');
  const passwordHash = await bcrypt.hash(password, 10);
  await Admin.create({ email, passwordHash });

  console.log('\n=== Admin account created ===');
  console.log(`Email:    ${email}`);
  console.log(`Password: ${password}`);
  console.log('==============================\n');

  process.exit(0);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
