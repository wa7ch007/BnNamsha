import { useState } from "react";

export default function ImageGallery({
  images,
  title
}: {
  images: string[];
  title: string;
}) {
  const [activeIndex, setActiveIndex] = useState(0);

  if (images.length === 0) {
    return (
      <div className="w-full aspect-[4/3] bg-brand-cream border border-black/5 rounded-2xl flex items-center justify-center text-brand-black/40">
        لا توجد صور لهذا العقار
      </div>
    );
  }

  const goTo = (index: number) => {
    setActiveIndex((index + images.length) % images.length);
  };

  return (
    <div>
      <div className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden bg-brand-cream border border-black/5">
        <img
          src={images[activeIndex]}
          alt={`${title} - صورة ${activeIndex + 1}`}
          className="w-full h-full object-cover"
        />

        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => goTo(activeIndex - 1)}
              aria-label="الصورة السابقة"
              className="absolute top-1/2 -translate-y-1/2 end-3 bg-white/80 hover:bg-white text-brand-black rounded-full w-9 h-9 flex items-center justify-center shadow"
            >
              ›
            </button>
            <button
              type="button"
              onClick={() => goTo(activeIndex + 1)}
              aria-label="الصورة التالية"
              className="absolute top-1/2 -translate-y-1/2 start-3 bg-white/80 hover:bg-white text-brand-black rounded-full w-9 h-9 flex items-center justify-center shadow"
            >
              ‹
            </button>
            <span
              dir="ltr"
              className="absolute bottom-3 end-3 bg-black/60 text-white text-xs px-2 py-1 rounded-full"
            >
              {activeIndex + 1} / {images.length}
            </span>
          </>
        )}
      </div>

      {images.length > 1 && (
        <div className="flex gap-2 mt-3 overflow-x-auto pb-1">
          {images.map((img, index) => (
            <button
              key={img}
              type="button"
              onClick={() => setActiveIndex(index)}
              className={`shrink-0 w-20 h-16 rounded-lg overflow-hidden border-2 transition ${
                index === activeIndex
                  ? "border-brand-red"
                  : "border-transparent opacity-70 hover:opacity-100"
              }`}
            >
              <img
                src={img}
                alt={`مصغرة ${index + 1}`}
                className="w-full h-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
