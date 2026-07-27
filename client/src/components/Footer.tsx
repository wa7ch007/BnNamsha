export default function Footer() {
  return (
    <footer className="bg-brand-navy text-white mt-16">
      <div className="max-w-6xl mx-auto px-4 py-10 grid grid-cols-1 gap-8 md:grid-cols-3">
        <div>
          <h3 className="font-cairo font-extrabold text-xl mb-2">
            <span className="text-brand-yellow">مفتاح</span> للعقارات
          </h3>
          <p className="text-sm text-white/80 leading-relaxed">
            منصة عقارية موثوقة في المملكة العربية السعودية، متخصصة في بيع وإيجار
            العقارات بمختلف أنواعها.
          </p>
        </div>

        <div>
          <h4 className="font-bold mb-2 text-brand-yellow">روابط سريعة</h4>
          <ul className="space-y-1 text-sm text-white/80">
            <li>
              <a href="/for-sale" className="hover:text-brand-yellow">
                عقارات للبيع
              </a>
            </li>
            <li>
              <a href="/for-rent" className="hover:text-brand-yellow">
                عقارات للإيجار
              </a>
            </li>
            <li>
              <a href="/list-property" className="hover:text-brand-yellow">
                أضف عقارك
              </a>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="font-bold mb-2 text-brand-yellow">تواصل معنا</h4>
          <p className="text-sm text-white/80 mb-1 text-end" dir="ltr">
            +966 55 130 0626
          </p>
          <p className="text-sm text-white/80">المملكة العربية السعودية</p>
        </div>
      </div>
      <div className="border-t border-white/10 text-center text-xs text-white/60 py-4">
        © {new Date().getFullYear()} مفتاح للعقارات. جميع الحقوق محفوظة.
      </div>
    </footer>
  );
}
