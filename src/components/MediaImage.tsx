import { useState } from 'react';
import { Newspaper } from 'lucide-react';
import { isValidImageSrc } from '../lib/nepaliDate';

interface MediaImageProps {
  src?: string;
  alt: string;
  className?: string;
  objectPosition?: string;
  loading?: 'lazy' | 'eager';
  dark?: boolean;
}

export function MediaImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  objectPosition,
  loading = 'lazy',
  dark = false,
}: MediaImageProps) {
  const [failed, setFailed] = useState(false);

  if (!isValidImageSrc(src) || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center p-4 text-center ${
          dark
            ? 'bg-gradient-to-br from-[#2a2a2a] to-[#171717] text-neutral-400'
            : 'bg-gradient-to-br from-neutral-100 to-neutral-200 text-neutral-500'
        } ${className}`}
        aria-label={alt}
      >
        <Newspaper className="w-6 h-6 mb-2 opacity-60" />
        <span className="text-xs font-medium line-clamp-2 max-w-[180px]">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
      style={objectPosition ? { objectPosition } : undefined}
    />
  );
}
