import { useMemo, useState } from 'react';
import { Headphones, Image as ImageIcon, Play } from 'lucide-react';
import type { ActiveRoute, MediaItem, MediaKind } from '../types/portal';
import { MediaImage } from './MediaImage';

interface MultimediaHubProps {
  media: MediaItem[];
  initialTab?: 'all' | 'video' | 'short' | 'podcast' | 'gallery' | 'audio';
  onPlayMedia: (item: MediaItem) => void;
  onNavigate: (route: ActiveRoute) => void;
}

const TABS: { id: 'all' | MediaKind; label: string }[] = [
  { id: 'all', label: 'सबै सामग्री' },
  { id: 'video', label: 'भिडियो ग्यालरी' },
  { id: 'short', label: 'शर्ट्स' },
  { id: 'podcast', label: 'पोडकास्ट' },
  { id: 'gallery', label: 'फोटो ग्यालरी' },
  { id: 'audio', label: 'अडियो समाचार' },
];

export function MultimediaHub({
  media,
  initialTab = 'all',
  onPlayMedia,
  onNavigate,
}: MultimediaHubProps) {
  const [tab, setTab] = useState<'all' | MediaKind>(initialTab);

  const items = useMemo(() => {
    const active = media.filter((m) => m.isActive);
    if (tab === 'all') return active;
    if (tab === 'video') return active.filter((m) => m.kind === 'video' || m.kind === 'playlist');
    return active.filter((m) => m.kind === tab);
  }, [media, tab]);

  return (
    <main className="bg-[#181818] text-white min-h-[70vh] py-10">
      <div className="portal-container">
        <div className="mb-8 pb-6 border-b border-neutral-700 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <button
              type="button"
              onClick={() => onNavigate({ view: 'home' })}
              className="text-xs text-neutral-400 hover:text-white mb-2 inline-block cursor-pointer"
            >
              ← गृहपृष्ठमा फर्कनुहोस्
            </button>
            <h1 className="text-3xl font-bold text-white">मल्टिमिडिया हब</h1>
            <p className="text-sm text-neutral-400 mt-1">
              वृत्तचित्र, भिडियो रिपोर्ट, पोडकास्ट, शर्ट्स र फोटो ग्यालरी संग्रह।
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`px-3.5 py-1.5 text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                  tab === t.id
                    ? 'bg-white text-[#141414] border-white'
                    : 'bg-transparent text-neutral-300 border-neutral-600 hover:border-white hover:text-white'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {items.map((item) => (
            <article
              key={item.id}
              onClick={() => onPlayMedia(item)}
              className="group bg-white text-[#141414] overflow-hidden cursor-pointer flex flex-col"
            >
              <div
                className={`relative w-full overflow-hidden bg-neutral-900 ${
                  item.kind === 'short' ? 'aspect-[9/12]' : 'aspect-[16/10]'
                }`}
              >
                <MediaImage
                  src={item.thumbnailUrl}
                  alt={item.title}
                  dark
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
                {item.duration && (
                  <span className="absolute bottom-2 right-2 bg-black/80 text-white text-[10px] px-1.5 py-0.5 tabular-nums">
                    {item.duration}
                  </span>
                )}
              </div>
              <div className="p-4 flex flex-col flex-1">
                <div className="text-[11px] text-neutral-500 mb-1">
                  {item.groupLabelNp} · {item.publishedDateNp}
                </div>
                <h2 className="text-sm font-bold text-[#141414] leading-snug line-clamp-2 group-hover:text-[#c81e1e] transition-colors">
                  {item.title}
                </h2>
                <div className="mt-auto pt-3 inline-flex items-center gap-1.5 text-xs font-medium text-neutral-700">
                  {item.kind === 'podcast' || item.kind === 'audio' ? (
                    <>
                      <Headphones className="w-3.5 h-3.5" />
                      <span>Listen Audio</span>
                    </>
                  ) : item.kind === 'gallery' ? (
                    <>
                      <ImageIcon className="w-3.5 h-3.5" />
                      <span>View Gallery</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5 fill-[#141414]" />
                      <span>Watch Video</span>
                    </>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>

        {items.length === 0 && (
          <div className="py-16 text-center text-neutral-400">
            यस श्रेणीमा सामग्री फेला परेन।
          </div>
        )}
      </div>
    </main>
  );
}
