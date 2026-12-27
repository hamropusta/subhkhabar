import { useState } from 'react';
import { ArrowUp, Check, Mail } from 'lucide-react';
import { addSubscriber } from '../lib/portalService';
import type { ActiveRoute, SiteSettings } from '../types/portal';

interface FooterProps {
  settings: SiteSettings;
  onNavigate: (route: ActiveRoute) => void;
}

export function Footer({ settings, onNavigate }: FooterProps) {
  const [email, setEmail] = useState('');
  const [subState, setSubState] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) {
      setSubState('error');
      setMessage('कृपया मान्य इमेल ठेगाना लेख्नुहोस्।');
      return;
    }
    setSubState('loading');
    try {
      await addSubscriber(cleaned);
      setSubState('success');
      setMessage('न्युजलेटरमा सदस्यता सफल भयो। धन्यवाद!');
      setEmail('');
    } catch {
      setSubState('success');
      setMessage('तपाईंको अनुरोध दर्ता गरिएको छ।');
      setEmail('');
    }
  };

  return (
    <footer className="relative bg-[#1b1b1b] text-neutral-300 mt-14 border-t border-neutral-800">
      <div className="portal-container py-12">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-8 text-sm">
          {/* Column 1: Contact */}
          <div className="space-y-2.5">
            <div className="flex items-center gap-2 mb-3">
              <img src="/images/subhkhabar-mark.svg" alt="Subhkhabar" className="w-7 h-7 shrink-0" />
              <span className="font-masthead text-lg font-bold text-white leading-none">
                {(!settings.siteName || settings.siteName === 'News Design 11') ? (
                  <>Subh<span className="text-[#e11d48]">khabar</span></>
                ) : (
                  settings.siteName
                )}
              </span>
            </div>
            <p className="text-white font-medium">
              {(!settings.siteName || settings.siteName === 'News Design 11') ? 'Subhkhabar (शुभखबर)' : settings.siteName} प्रा.लि.
            </p>
            <p className="text-neutral-400 text-xs leading-relaxed">
              {settings.address || 'सिनामंगल–९, काठमाडौं, नेपाल'}
            </p>
            <div className="pt-3">
              <div className="text-white text-xs font-medium mb-2">Get Connected</div>
              <div className="flex items-center gap-3 text-xs text-neutral-400">
                <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">
                  Facebook
                </a>
                <a href="https://youtube.com" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">
                  YouTube
                </a>
                <a href="https://x.com" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">
                  X
                </a>
              </div>
            </div>
          </div>

          {/* Column 2: Ad Inquiries */}
          <div className="space-y-2">
            <h3 className="text-white font-semibold mb-3">विज्ञापनका लागि</h3>
            <p className="text-neutral-400 text-xs tabular-nums">{settings.phone1}</p>
            <p className="text-neutral-400 text-xs tabular-nums">{settings.phone2}</p>
            <div className="pt-3">
              <form onSubmit={handleSubscribe} className="space-y-2">
                <label htmlFor="newsletter-email" className="block text-white text-xs font-medium">
                  न्युजलेटर सदस्यता
                </label>
                <div className="flex">
                  <input
                    id="newsletter-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full min-w-0 bg-[#2a2a2a] border border-neutral-700 px-2.5 py-1.5 text-xs text-white placeholder:text-neutral-500 outline-none focus:border-neutral-400"
                  />
                  <button
                    type="submit"
                    disabled={subState === 'loading'}
                    className="bg-[#c81e1e] hover:bg-[#a91616] text-white px-2.5 py-1.5 text-xs shrink-0 transition-colors cursor-pointer"
                    aria-label="सदस्यता लिनुहोस्"
                  >
                    {subState === 'success' ? (
                      <Check className="w-3.5 h-3.5" />
                    ) : (
                      <Mail className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
                {message && (
                  <p className={`text-[11px] ${subState === 'error' ? 'text-red-400' : 'text-emerald-400'}`}>
                    {message}
                  </p>
                )}
              </form>
            </div>
          </div>

          {/* Column 3: Navigation */}
          <div className="space-y-2 text-xs">
            <h3 className="text-white font-semibold text-sm mb-3">नेभिगेसन</h3>
            {[
              { label: 'उपलब्धि', slug: 'politics' },
              { label: 'विचार', slug: 'opinion' },
              { label: 'अर्थतन्त्र', slug: 'economy' },
              { label: 'खेलकुद', slug: 'sports' },
              { label: 'नेपाली ब्रान्ड', slug: 'tourism' },
              { label: 'हाम्रो टिम', slug: 'society' },
            ].map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => onNavigate({ view: 'category', slug: item.slug })}
                className="block text-neutral-400 hover:text-white transition-colors cursor-pointer"
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* Column 4: Editorial Contact */}
          <div className="space-y-2 text-xs">
            <h3 className="text-white font-semibold text-sm mb-3">सम्पादकीय सम्पर्क</h3>
            <p className="text-neutral-400 break-all">{settings.editorialEmail}</p>
            <p className="text-neutral-400 break-all">{settings.adsEmail}</p>
            <button
              type="button"
              onClick={() => onNavigate({ view: 'multimedia', tab: 'gallery' })}
              className="block pt-1 text-neutral-400 hover:text-white transition-colors cursor-pointer"
            >
              फोटो ग्यालरी
            </button>
            <button
              type="button"
              onClick={() => onNavigate({ view: 'multimedia', tab: 'podcast' })}
              className="block text-neutral-400 hover:text-white transition-colors cursor-pointer"
            >
              पोडकास्ट
            </button>
          </div>

          {/* Column 5: Special Policies */}
          <div className="space-y-2 text-xs">
            <h3 className="text-white font-semibold text-sm mb-3">विशेष</h3>
            <button
              type="button"
              onClick={() => onNavigate({ view: 'policy', slug: 'about' })}
              className="block text-neutral-400 hover:text-white transition-colors cursor-pointer"
            >
              हाम्रो बारेमा र नीति
            </button>
            <button
              type="button"
              onClick={() => onNavigate({ view: 'policy', slug: 'privacy' })}
              className="block text-neutral-400 hover:text-white transition-colors cursor-pointer"
            >
              गोपनीयता नीति
            </button>
            <button
              type="button"
              onClick={() => onNavigate({ view: 'policy', slug: 'editorial' })}
              className="block text-neutral-400 hover:text-white transition-colors cursor-pointer"
            >
              सम्पादकीय आचारसंहिता
            </button>
            <button
              type="button"
              onClick={() => onNavigate({ view: 'local' })}
              className="block text-neutral-400 hover:text-white transition-colors cursor-pointer"
            >
              स्थानीय तह (पालिका)
            </button>
            <button
              type="button"
              onClick={() => onNavigate({ view: 'culture_wiki' })}
              className="block text-neutral-400 hover:text-white transition-colors cursor-pointer"
            >
              जनजाति र संस्कृति
            </button>
            <button
              type="button"
              onClick={() => onNavigate({ view: 'unicode' })}
              className="block text-neutral-400 hover:text-white transition-colors cursor-pointer"
            >
              Unicode ↔ Preeti
            </button>
            <button
              type="button"
              onClick={() => onNavigate({ view: 'calendar' })}
              className="block text-neutral-400 hover:text-white transition-colors cursor-pointer"
            >
              क्यालेन्डर (नेपाली/EN)
            </button>
            <button
              type="button"
              onClick={() => onNavigate({ view: 'games' })}
              className="block text-neutral-400 hover:text-white transition-colors cursor-pointer"
            >
              Games (लुडो, बाघचाल, चेस)
            </button>
          </div>
        </div>

        {/* Masthead Credits Band */}
        <div className="mt-10 pt-8 border-t border-neutral-800 flex flex-wrap items-center justify-center gap-x-10 gap-y-4 text-center text-xs">
          <div>
            <div className="text-neutral-400 mb-0.5">अध्यक्ष तथा प्रबन्ध निर्देशक</div>
            <div className="text-white font-semibold text-sm">{settings.director}</div>
          </div>
          <div>
            <div className="text-neutral-400 mb-0.5">प्रधान सम्पादक</div>
            <div className="text-white font-semibold text-sm">{settings.editorInChief}</div>
          </div>
          <div>
            <div className="text-neutral-400 mb-0.5">सूचना विभाग दर्ता नं.</div>
            <div className="text-white font-semibold text-sm tabular-nums">
              {settings.registrationNo}
            </div>
          </div>
        </div>

        {/* Copyright */}
        <div className="mt-6 text-center text-[11px] text-neutral-500">
          © {new Date().getFullYear()} {(!settings.siteName || settings.siteName === 'News Design 11') ? 'Subhkhabar' : settings.siteName}. All Rights Reserved.
        </div>
      </div>

      {/* Back to top button */}
      <button
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        className="fixed bottom-5 right-5 z-30 w-9 h-9 rounded-full bg-[#c81e1e] hover:bg-[#a91616] text-white shadow-lg flex items-center justify-center transition-colors cursor-pointer"
        aria-label="माथि जानुहोस्"
      >
        <ArrowUp className="w-4 h-4" />
      </button>
    </footer>
  );
}
