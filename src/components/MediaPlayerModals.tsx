import { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  Volume2,
  X,
} from 'lucide-react';
import { extractYouTubeId } from '../lib/nepaliDate';
import type { MediaItem } from '../types/portal';
import { MediaImage } from './MediaImage';

interface VideoModalProps {
  item: MediaItem;
  playlist: MediaItem[];
  onSelect: (item: MediaItem) => void;
  onClose: () => void;
}

export function VideoPlayerModal({
  item,
  playlist,
  onSelect,
  onClose,
}: VideoModalProps) {
  const ytId = extractYouTubeId(item.mediaUrl);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85">
      <div className="relative w-full max-w-4xl bg-[#141414] text-white border border-neutral-800 shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-neutral-800">
          <div className="min-w-0 pr-4">
            <div className="text-[11px] text-neutral-400">
              {item.groupLabelNp} · {item.publishedDateNp}
            </div>
            <h2 className="text-sm sm:text-base font-bold truncate">{item.title}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-neutral-400 hover:text-white cursor-pointer"
            aria-label="बन्द गर्नुहोस्"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="bg-black aspect-video w-full shrink-0">
          {ytId ? (
            <iframe
              title={item.title}
              src={`https://www.youtube.com/embed/${ytId}?autoplay=1`}
              className="w-full h-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : item.mediaUrl ? (
            <video src={item.mediaUrl} controls autoPlay className="w-full h-full" />
          ) : (
            <div className="w-full h-full relative flex items-center justify-center">
              <MediaImage
                src={item.thumbnailUrl}
                alt={item.title}
                dark
                className="w-full h-full object-cover opacity-50"
              />
              <p className="absolute bg-black/70 px-4 py-2 text-sm">
                भिडियो लिंक एडमिन ड्यासबोर्डबाट अद्यावधिक गर्न सकिन्छ।
              </p>
            </div>
          )}
        </div>

        <div className="p-4 overflow-y-auto flex-1 space-y-4">
          {item.description && (
            <p className="text-sm text-neutral-300 leading-relaxed">{item.description}</p>
          )}

          {playlist.length > 1 && (
            <div>
              <div className="text-xs font-semibold text-neutral-400 mb-2">
                अन्य भिडियोहरू
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {playlist.slice(0, 6).map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => onSelect(p)}
                    className={`flex gap-2.5 p-2 text-left transition-colors cursor-pointer ${
                      p.id === item.id
                        ? 'bg-neutral-800 border border-neutral-600'
                        : 'bg-[#1f1f1f] hover:bg-neutral-800'
                    }`}
                  >
                    <div className="w-20 aspect-[16/10] shrink-0 overflow-hidden bg-black">
                      <MediaImage src={p.thumbnailUrl} alt={p.title} dark />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-semibold line-clamp-2 leading-snug">
                        {p.title}
                      </div>
                      {p.duration && (
                        <div className="text-[10px] text-neutral-400 mt-1 tabular-nums">
                          {p.duration}
                        </div>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

interface GalleryModalProps {
  item: MediaItem;
  onClose: () => void;
}

export function GalleryLightboxModal({ item, onClose }: GalleryModalProps) {
  const images =
    item.galleryImages && item.galleryImages.length > 0
      ? item.galleryImages
      : [{ url: item.thumbnailUrl, caption: item.description || item.title }];
  const [idx, setIdx] = useState(0);
  const current = images[idx % images.length];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 text-white">
      <div className="relative w-full max-w-4xl">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="text-base sm:text-lg font-bold">{item.title}</h2>
            <p className="text-xs text-neutral-400 tabular-nums">
              तस्बिर {idx + 1} / {images.length}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-neutral-300 hover:text-white cursor-pointer"
            aria-label="बन्द गर्नुहोस्"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="relative aspect-[16/10] w-full bg-black overflow-hidden">
          <MediaImage
            src={current.url}
            alt={current.caption}
            dark
            className="w-full h-full object-contain"
          />
          {images.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => setIdx((i) => (i - 1 + images.length) % images.length)}
                className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/70 hover:bg-black text-white flex items-center justify-center cursor-pointer"
                aria-label="अघिल्लो तस्बिर"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => setIdx((i) => (i + 1) % images.length)}
                className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/70 hover:bg-black text-white flex items-center justify-center cursor-pointer"
                aria-label="अर्को तस्बिर"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}
        </div>

        <p className="mt-3 text-sm text-neutral-200 text-center">{current.caption}</p>
      </div>
    </div>
  );
}

interface AudioDockProps {
  item: MediaItem;
  onClose: () => void;
}

export function AudioPlayerDock({ item, onClose }: AudioDockProps) {
  const [playing, setPlaying] = useState(true);
  const [progress, setProgress] = useState(12);

  useEffect(() => {
    setPlaying(true);
    setProgress(12);
  }, [item.id]);

  // Smooth timer progression when playing a preview without direct MP3 stream
  useEffect(() => {
    if (!playing || item.mediaUrl?.endsWith('.mp3')) return;
    const id = window.setInterval(() => {
      setProgress((p) => (p >= 100 ? 0 : p + 0.6));
    }, 500);
    return () => window.clearInterval(id);
  }, [playing, item.mediaUrl]);

  return (
    <div className="fixed bottom-0 inset-x-0 z-40 bg-[#141414] text-white border-t border-neutral-700 shadow-2xl">
      <div className="portal-container py-3 flex items-center gap-4">
        <div className="w-12 h-12 shrink-0 overflow-hidden bg-neutral-800 hidden sm:block">
          <MediaImage src={item.thumbnailUrl} alt={item.title} dark />
        </div>

        <div className="min-w-0 flex-1">
          <div className="text-[11px] text-red-400 font-medium">
            {item.groupLabelNp} · {item.duration || '20:00'}
          </div>
          <div className="text-sm font-semibold truncate">{item.title}</div>

          {item.mediaUrl && item.mediaUrl.endsWith('.mp3') ? (
            <audio controls autoPlay src={item.mediaUrl} className="w-full h-8 mt-1" />
          ) : (
            <div className="mt-1.5 flex items-center gap-3">
              <button
                type="button"
                onClick={() => setPlaying((p) => !p)}
                className="w-7 h-7 rounded-full bg-white text-black flex items-center justify-center shrink-0 cursor-pointer"
                aria-label={playing ? 'पज' : 'प्ले'}
              >
                {playing ? (
                  <Pause className="w-3.5 h-3.5 fill-black" />
                ) : (
                  <Play className="w-3.5 h-3.5 fill-black ml-0.5" />
                )}
              </button>
              <input
                type="range"
                min={0}
                max={100}
                value={progress}
                onChange={(e) => setProgress(Number(e.target.value))}
                className="flex-1 accent-[#c81e1e] h-1 cursor-pointer"
                aria-label="Audio progress"
              />
              <Volume2 className="w-4 h-4 text-neutral-400 hidden sm:block shrink-0" />
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="p-2 text-neutral-400 hover:text-white cursor-pointer"
          aria-label="प्लेयर बन्द गर्नुहोस्"
        >
          <X className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
