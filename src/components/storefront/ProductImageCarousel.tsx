'use client';

import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { ProductImage } from '@/types';

interface Props {
  images: ProductImage[];
  alt?: string;
}

export function ProductImageCarousel({ images, alt = 'Product image' }: Props) {
  const [current, setCurrent] = useState(0);
  const [autoplay, setAutoplay] = useState(true);

  useEffect(() => {
    if (!autoplay || images.length <= 1) return;

    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % images.length);
    }, 3000);

    return () => clearInterval(timer);
  }, [autoplay, images.length]);

  if (!images.length) {
    return <div className="aspect-[4/3] rounded-2xl bg-stone-100" />;
  }

  const goToPrev = () => {
    setAutoplay(false);
    setCurrent((prev) => (prev - 1 + images.length) % images.length);
  };

  const goToNext = () => {
    setAutoplay(false);
    setCurrent((prev) => (prev + 1) % images.length);
  };

  return (
    <div
      className="group relative aspect-[4/3] overflow-hidden rounded-2xl"
      style={{ background: '#F9F9F9', border: '1.5px solid rgba(49,27,146,0.12)' }}
      onMouseEnter={() => setAutoplay(false)}
      onMouseLeave={() => setAutoplay(true)}
    >
      {/* Images */}
      <div className="relative h-full w-full">
        {images.map((img, idx) => (
          <img
            key={img.id}
            src={img.image_url}
            alt={img.alt_text || alt}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${
              idx === current ? 'opacity-100' : 'opacity-0'
            }`}
          />
        ))}
      </div>

      {/* Navigation Buttons */}
      {images.length > 1 && (
        <>
          <button
            onClick={goToPrev}
            className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full p-2 text-white opacity-0 transition-opacity group-hover:opacity-100"
            style={{ background: 'rgba(49,27,146,0.7)', backdropFilter: 'blur(4px)' }}
            aria-label="Previous image"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            onClick={goToNext}
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-2 text-white opacity-0 transition-opacity group-hover:opacity-100"
            style={{ background: 'rgba(49,27,146,0.7)', backdropFilter: 'blur(4px)' }}
            aria-label="Next image"
          >
            <ChevronRight className="h-5 w-5" />
          </button>

          {/* Dots */}
          <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-1.5">
            {images.map((_, idx) => (
              <button
                key={idx}
                onClick={() => {
                  setCurrent(idx);
                  setAutoplay(false);
                }}
                className={`h-2 rounded-full transition-all ${
                  idx === current ? 'w-5' : 'w-2'
                }`}
                style={{
                  background: idx === current ? '#311B92' : 'rgba(49,27,146,0.3)',
                }}
                aria-label={`Go to image ${idx + 1}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

