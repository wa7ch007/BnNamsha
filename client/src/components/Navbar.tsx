import { Link, NavLink } from 'react-router-dom';

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `px-3 py-2 rounded-md font-bold transition-colors ${
    isActive ? 'text-brand-red' : 'text-brand-black hover:text-brand-red'
  }`;

export default function Navbar() {
  return (
    <header className="bg-brand-cream border-b-4 border-brand-yellow sticky top-0 z-40">
      <nav className="max-w-6xl mx-auto flex items-center justify-between px-4 py-3">
        <Link to="/" className="flex items-center gap-2">
          <span className="font-cairo font-extrabold text-xl md:text-2xl text-brand-black">
            <span className="text-brand-red">مفتاح</span> للعقارات
          </span>
        </Link>

        <div className="hidden md:flex items-center gap-1">
          <NavLink to="/for-sale" className={navLinkClass}>
            للبيع
          </NavLink>
          <NavLink to="/for-rent" className={navLinkClass}>
            للإيجار
          </NavLink>
        </div>

        <Link
          to="/list-property"
          className="bg-brand-yellow text-brand-black font-bold px-4 py-2 rounded-lg shadow hover:brightness-95 transition"
        >
          أضف عقارك
        </Link>
      </nav>
      <div className="md:hidden flex items-center justify-center gap-1 pb-2">
        <NavLink to="/for-sale" className={navLinkClass}>
          للبيع
        </NavLink>
        <NavLink to="/for-rent" className={navLinkClass}>
          للإيجار
        </NavLink>
      </div>
    </header>
  );
}
