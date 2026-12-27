import { ArrowLeft } from 'lucide-react';
import { POLICY_PAGES } from '../data/policyPages';
import type { ActiveRoute, PolicySlug, SiteSettings } from '../types/portal';

interface PolicyPageViewProps {
  slug: PolicySlug;
  settings: SiteSettings;
  onNavigate: (route: ActiveRoute) => void;
}

export function PolicyPageView({ slug, settings, onNavigate }: PolicyPageViewProps) {
  const page = POLICY_PAGES[slug];
  const allTabs: PolicySlug[] = ['about', 'privacy', 'editorial'];

  return (
    <main className="portal-container py-10 min-h-[65vh]">
      <div className="max-w-3xl mx-auto">
        <button
          type="button"
          onClick={() => onNavigate({ view: 'home' })}
          className="inline-flex items-center gap-1.5 text-xs text-neutral-500 hover:text-[#141414] mb-6 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>गृहपृष्ठमा फर्कनुहोस्</span>
        </button>

        {/* Policy switcher tabs */}
        <div className="flex flex-wrap gap-2 mb-8 pb-4 border-b border-neutral-200">
          {allTabs.map((key) => {
            const p = POLICY_PAGES[key];
            return (
              <button
                key={key}
                type="button"
                onClick={() => onNavigate({ view: 'policy', slug: key })}
                className={`px-3.5 py-2 text-xs font-semibold border transition-colors cursor-pointer ${
                  key === slug
                    ? 'bg-[#141414] text-white border-[#141414]'
                    : 'bg-white text-neutral-700 border-neutral-300 hover:bg-neutral-50'
                }`}
              >
                {p.titleNp}
              </button>
            );
          })}
        </div>

        <header className="mb-8">
          <div className="text-xs text-[#c81e1e] font-semibold mb-2">
            {page.titleEn} · {page.updatedNp}
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-[#141414] leading-tight">
            {page.titleNp}
          </h1>
          <p className="mt-4 text-base sm:text-lg text-neutral-600 leading-relaxed">
            {page.summary}
          </p>
        </header>

        <article className="space-y-8 text-[16px] leading-[1.85] text-neutral-800">
          {page.sections.map((sec) => (
            <section key={sec.heading} className="space-y-3">
              <h2 className="text-xl font-bold text-[#141414] pt-2 border-t border-neutral-100">
                {sec.heading}
              </h2>
              {sec.body.map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </section>
          ))}
        </article>

        <div className="mt-12 p-6 bg-neutral-50 border border-neutral-200 text-sm text-neutral-700 space-y-1.5">
          <div className="font-bold text-[#141414]">{settings.siteName} प्रा.लि.</div>
          <div>{settings.address}</div>
          <div>सम्पादकीय सम्पर्क: {settings.editorialEmail}</div>
          <div className="tabular-nums">सूचना विभाग दर्ता नं.: {settings.registrationNo}</div>
        </div>
      </div>
    </main>
  );
}
