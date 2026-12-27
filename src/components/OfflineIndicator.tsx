import { useEffect, useState } from 'react';
import { WifiOff } from 'lucide-react';

export function OfflineIndicator() {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  );

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);

    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);

    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  if (isOnline) return null;

  return (
    <div className="fixed bottom-4 left-4 z-50 flex items-center gap-2 bg-[#141414] text-white border border-[#c81e1e] px-3 py-2 text-xs font-semibold shadow-lg">
      <WifiOff className="w-3.5 h-3.5 text-[#fde68a]" />
      <span>अफलाइन मोड — क्याश गरिएको सामग्री देखिँदैछ।</span>
    </div>
  );
}
