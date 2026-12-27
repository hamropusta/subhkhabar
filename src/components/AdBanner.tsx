import type { Advertisement, AdPosition } from '../types/portal';
import { MediaImage } from './MediaImage';

interface AdBannerProps {
  ads: Advertisement[];
  position: AdPosition;
  variant: 'horizontal' | 'sidebar' | 'square' | 'in_content';
  defaultLabel: string;
  onTrackClick: (ad: Advertisement) => void;
  isAdmin?: boolean;
  onManageAd?: (position: AdPosition) => void;
}

export function isAdCurrentlyActive(ad: Advertisement, now = new Date()): boolean {
  if (!ad.isActive) return false;
  const pad = (n: number) => String(n).padStart(2, '0');
  const today = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  if (ad.startDate && ad.startDate > today) return false;
  if (ad.expiryDate && ad.expiryDate < today) return false;
  return true;
}

export function getAdStatus(ad: Advertisement, now = new Date()): 'active' | 'expired' | 'scheduled' | 'paused' {
  if (!ad.isActive) return 'paused';
  const pad = (n: number) => String(n).padStart(2, '0');
  const today = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  if (ad.expiryDate && ad.expiryDate < today) return 'expired';
  if (ad.startDate && ad.startDate > today) return 'scheduled';
  return 'active';
}

export function AdBanner({
  ads,
  position,
  variant,
  defaultLabel,
  onTrackClick,
  isAdmin,
  onManageAd,
}: AdBannerProps) {
  const ad = ads.find((item) => item.position === position && isAdCurrentlyActive(item));

  const heightClass =
    variant === 'horizontal'
      ? 'h-[88px] sm:h-[100px] w-full'
      : variant === 'sidebar'
        ? 'h-[360px] lg:h-[420px] xl:h-[460px] w-full'
        : variant === 'square'
          ? 'aspect-[400/330] w-full'
          : 'h-[90px] w-full';

  if (ad?.imageUrl) {
    return (
      <div className="w-full">
        <a
          href={ad.targetUrl || '#'}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => onTrackClick(ad)}
          className={`group relative block overflow-hidden bg-[#dedede] ${heightClass}`}
          title={ad.title}
        >
          <MediaImage
            src={ad.imageUrl}
            alt={ad.title}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          />
          <span className="absolute top-2 right-2 bg-black/65 text-white text-[10px] px-1.5 py-0.5 tracking-wide">
            विज्ञापन
          </span>
        </a>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => {
        if (ad) onTrackClick(ad);
        if (isAdmin && onManageAd) onManageAd(position);
      }}
      className={`group flex flex-col items-center justify-center bg-[#dfdfdf] hover:bg-[#d6d6d6] transition-colors text-[#8f8f8f] select-none w-full ${heightClass} ${
        isAdmin ? 'cursor-pointer' : 'cursor-default'
      }`}
      aria-label={ad ? `${ad.title} (${ad.sizeLabel})` : `Advertisement slot ${defaultLabel}`}
    >
      <span
        className={`font-masthead tracking-wide tabular-nums text-[#969696] ${
          variant === 'horizontal' || variant === 'in_content'
            ? 'text-2xl sm:text-3xl md:text-4xl'
            : 'text-2xl sm:text-3xl'
        }`}
      >
        {ad?.sizeLabel || defaultLabel}
      </span>
      {isAdmin && (
        <span className="mt-1 text-[11px] font-sans text-neutral-600 opacity-0 group-hover:opacity-100 transition-opacity">
          विज्ञापन अपलोड गर्न क्लिक गर्नुहोस्
        </span>
      )}
    </button>
  );
}
