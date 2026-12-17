import React, { useState, useEffect } from 'react';

/**
 * Robust Product Image with fallback to Tactile Roasted Coffee Bean SVG.
 * Handles null src, empty strings, network 404s, and image load errors gracefully.
 */
export function ProductImage({
  src,
  alt = 'Product image',
  className = 'w-9 h-9',
  rounded = 'rounded-lg',
  iconSize = 20,
}) {
  const [hasError, setHasError] = useState(false);

  // Reset error state if the src changes (e.g. after uploading a new image)
  useEffect(() => {
    setHasError(false);
  }, [src]);

  const showFallback = !src || hasError;

  return (
    <div
      className={`relative overflow-hidden flex items-center justify-center flex-shrink-0 bg-[#F5F0E8] border border-[#E7E5E4] ${rounded} ${className}`}
    >
      {showFallback ? (
        <svg
          width={iconSize}
          height={iconSize}
          viewBox="0 0 24 24"
          fill="none"
          className="flex-shrink-0 select-none"
          aria-hidden="true"
        >
          {/* Roasted Coffee Bean Silhouette */}
          <path
            d="M18.5 5.5C15.8 2.8 10.6 3.6 6.9 7.3C3.2 11 2.4 16.2 5.1 18.9C7.8 21.6 13 20.8 16.7 17.1C20.4 13.4 21.2 8.2 18.5 5.5Z"
            fill="#6D381A"
          />
          {/* Golden Crema Center Crease */}
          <path
            d="M5.5 18.5C8 16.5 9.5 13.5 12 12C14.5 10.5 16 7.5 18.5 5.5"
            stroke="#FEF3C7"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      ) : (
        <img
          src={src}
          alt={alt}
          onError={() => setHasError(true)}
          className="w-full h-full object-cover"
          loading="lazy"
        />
      )}
    </div>
  );
}

export default ProductImage;
