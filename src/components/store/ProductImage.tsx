'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { ImageOff } from 'lucide-react';

const FALLBACK_SRC =
  'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=800&q=80';

type ProductImageProps = {
  src: string | null | undefined;
  alt: string;
  className?: string;
  fill?: boolean;
  sizes?: string;
  priority?: boolean;
};

export default function ProductImage({
  src,
  alt,
  className = 'object-cover',
  fill = true,
  sizes = '(max-width: 768px) 100vw, 25vw',
  priority = false,
}: ProductImageProps) {
  const [currentSrc, setCurrentSrc] = useState(src || FALLBACK_SRC);
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-100 text-slate-400">
        <ImageOff className="w-8 h-8 mb-1" />
        <span className="text-xs font-medium">Image unavailable</span>
      </div>
    );
  }

  return (
    <Image
      src={currentSrc}
      alt={alt}
      fill={fill}
      sizes={sizes}
      priority={priority}
      className={className}
      onError={() => {
        if (currentSrc !== FALLBACK_SRC) {
          setCurrentSrc(FALLBACK_SRC);
        } else {
          setFailed(true);
        }
      }}
    />
  );
}