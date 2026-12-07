import { useState } from 'react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export function ResilientImage({
  src,
  alt,
  className = '',
  fallbackTitle = 'Beauty of Joseon',
}: ResilientImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#FDE8F0] via-[#FFF4F7] to-[#FAD6E4] p-6 text-center ${className}`}
      >
        <svg
          width="36"
          height="36"
          viewBox="0 0 36 36"
          fill="none"
          aria-hidden="true"
          className="text-[#D63B74]"
        >
          <path
            d="M18 4C19.8 9.2 22.8 11.4 27 11.5C23.5 14.5 22.5 18 24.5 22.5C20.5 20.5 17.5 21.5 18 27C18.5 21.5 15.5 20.5 11.5 22.5C13.5 18 12.5 14.5 9 11.5C13.2 11.4 16.2 9.2 18 4Z"
            fill="currentColor"
            fillOpacity="0.22"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <circle cx="18" cy="15.5" r="2.2" fill="currentColor" />
        </svg>
        <span className="font-display text-sm font-medium text-[#2D121D]">
          {fallbackTitle}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
