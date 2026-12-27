import { useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
}

export function PWAInstallButton({ compact = false }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className={`inline-flex items-center gap-1.5 bg-[#c81e1e] hover:bg-[#a91616] text-white font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
          compact ? 'px-2.5 py-1.5 text-xs' : 'w-full justify-center px-3 py-2 text-xs'
        }`}
        title="Subhkhabar Android/Mobile App राख्नुहोस्"
      >
        <Download className="w-3.5 h-3.5" />
        <span>एप राख्नुहोस्</span>
      </button>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setShowGuide(true)}
        className={`inline-flex items-center gap-1.5 border border-[#c81e1e] text-[#c81e1e] hover:bg-[#c81e1e] hover:text-white font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
          compact ? 'px-2 py-1.5 text-xs' : 'w-full justify-center px-3 py-2 text-xs'
        }`}
        title={isIOS ? 'iPhone मा एप राख्ने तरिका' : 'मोबाइल एप (PWA / APK) राख्ने तरिका'}
      >
        <Smartphone className="w-3.5 h-3.5" />
        <span>{compact ? 'App' : 'मोबाइल एप राख्नुहोस्'}</span>
      </button>

      {showGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-sm bg-white border border-neutral-300 shadow-2xl p-5">
            <div className="flex items-start justify-between gap-2 border-b border-neutral-200 pb-3 mb-3">
              <div className="flex items-center gap-2">
                <img src="/images/subhkhabar-mark.svg" alt="Subhkhabar" className="w-7 h-7" />
                <h3 className="text-base font-bold text-[#141414]">Subhkhabar मोबाइल एप</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="p-1 text-neutral-500 hover:text-black cursor-pointer"
                aria-label="बन्द गर्नुहोस्"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isIOS ? (
              <ol className="text-sm text-neutral-700 space-y-2 list-decimal list-inside">
                <li>Safari को तलको <strong>Share</strong> बटन थिच्नुहोस्।</li>
                <li>तल स्क्रोल गरी <strong>Add to Home Screen</strong> छान्नुहोस्।</li>
                <li>माथिको <strong>Add</strong> थिचेपछि एप होम स्क्रिनमा बस्छ।</li>
              </ol>
            ) : (
              <ol className="text-sm text-neutral-700 space-y-2 list-decimal list-inside">
                <li>Chrome/Edge मा माथिको <strong>⋮ (Menu)</strong> बटन थिच्नुहोस्।</li>
                <li><strong>Install app</strong> वा <strong>Add to Home screen</strong> छान्नुहोस्।</li>
                <li><strong>Install</strong> थिच्नुहोस् — Subhkhabar सीधै मोबाइल एप जस्तै चल्छ।</li>
              </ol>
            )}

            <p className="mt-3 text-xs text-neutral-500 border-t border-neutral-200 pt-2.5">
              छुट्टै <strong>.APK</strong> फाइल बनाउन आफ्नो लाइभ URL लाई <strong>PWABuilder.com</strong> मा राखी Android APK डाउनलोड गर्न सकिन्छ।
            </p>

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-4 w-full py-2 text-xs font-semibold bg-[#141414] text-white hover:bg-neutral-800 cursor-pointer"
            >
              बुझें, बन्द गर्नुहोस्
            </button>
          </div>
        </div>
      )}
    </>
  );
}
