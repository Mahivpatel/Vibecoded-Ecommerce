'use client';

import { useState } from 'react';

export function ImageGallery({ images }: { images: { url: string; altText: string | null }[] }) {
  const [activeImage, setActiveImage] = useState(images[0]?.url || 'https://images.unsplash.com/photo-1587202372545-5d9e56360c77?w=1000&q=80');

  if (!images || images.length === 0) {
    return (
      <div className="w-full h-96 bg-gray-100 rounded-2xl flex items-center justify-center">
        <span className="text-gray-400">No image available</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Main Image */}
      <div className="w-full aspect-square bg-gray-50 rounded-2xl overflow-hidden border border-gray-100 flex items-center justify-center">
        <img 
          src={activeImage} 
          alt="Product" 
          className="w-full h-full object-cover transition-opacity duration-300"
        />
      </div>

      {/* Thumbnails */}
      {images.length > 1 && (
        <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
          {images.map((img, idx) => (
            <button
              key={idx}
              onClick={() => setActiveImage(img.url)}
              className={`relative w-20 h-20 rounded-xl overflow-hidden border-2 transition-all flex-shrink-0 ${
                activeImage === img.url ? 'border-teal-500 ring-2 ring-teal-500/50' : 'border-transparent hover:border-teal-200'
              }`}
            >
              <img 
                src={img.url} 
                alt={img.altText || `Thumbnail ${idx + 1}`} 
                className="w-full h-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
