import { useMemo, useState } from 'react';
import { ArrowLeft, Building2, MapPin, Search } from 'lucide-react';
import {
  NEPAL_PROVINCES,
  TOTAL_DISTRICTS,
  TOTAL_PALIKAS,
  type DistrictRecord,
  type PalikaRecord,
} from '../data/nepalLocalBodies';
import type { ActiveRoute, ProvinceSlug } from '../types/portal';

interface LocalBodiesPageProps {
  onNavigate: (route: ActiveRoute) => void;
}

type PalikaFilterType = 'all' | PalikaRecord['typeNp'];

interface FlattenedPalika extends PalikaRecord {
  districtNp: string;
  districtEn: string;
  hqNp: string;
  provinceNp: string;
  provinceSlug: ProvinceSlug;
  provinceCapitalNp: string;
}

export function LocalBodiesPage({ onNavigate }: LocalBodiesPageProps) {
  const [selectedProv, setSelectedProv] = useState<'all' | ProvinceSlug>('all');
  const [selectedDistrict, setSelectedDistrict] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<PalikaFilterType>('all');
  const [query, setQuery] = useState('');
  const [activePalika, setActivePalika] = useState<FlattenedPalika | null>(null);

  const allPalikas = useMemo<FlattenedPalika[]>(() => {
    const list: FlattenedPalika[] = [];
    for (const prov of NEPAL_PROVINCES) {
      for (const dist of prov.districts) {
        for (const p of dist.palikas) {
          list.push({
            ...p,
            districtNp: dist.nameNp,
            districtEn: dist.nameEn,
            hqNp: dist.hqNp,
            provinceNp: prov.nameNp,
            provinceSlug: prov.slug,
            provinceCapitalNp: prov.capitalNp,
          });
        }
      }
    }
    return list;
  }, []);

  const districtsForDropdown = useMemo<DistrictRecord[]>(() => {
    const provs =
      selectedProv === 'all'
        ? NEPAL_PROVINCES
        : NEPAL_PROVINCES.filter((p) => p.slug === selectedProv);
    return provs.flatMap((p) => p.districts);
  }, [selectedProv]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allPalikas.filter((p) => {
      if (selectedProv !== 'all' && p.provinceSlug !== selectedProv) return false;
      if (selectedDistrict !== 'all' && p.districtEn !== selectedDistrict) return false;
      if (typeFilter !== 'all' && p.typeNp !== typeFilter) return false;
      if (q) {
        const hay = `${p.nameNp} ${p.nameEn} ${p.districtNp} ${p.districtEn} ${p.provinceNp} ${p.highlightNp}`.toLowerCase();
        return hay.includes(q);
      }
      return true;
    });
  }, [allPalikas, selectedProv, selectedDistrict, typeFilter, query]);

  const selectedProvinceMeta =
    selectedProv === 'all'
      ? null
      : NEPAL_PROVINCES.find((p) => p.slug === selectedProv) || null;

  const detail = activePalika || filtered[0] || null;

  return (
    <main className="portal-container py-8 sm:py-10 min-h-[70vh]">
      <button
        type="button"
        onClick={() => onNavigate({ view: 'home' })}
        className="inline-flex items-center gap-1.5 text-xs text-neutral-500 hover:text-[#141414] mb-4 cursor-pointer"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>गृहपृष्ठमा फर्कनुहोस्</span>
      </button>

      <header className="mb-8 border-b border-neutral-200 pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-[#141414]">स्थानीय तह निर्देशिका</h1>
          <p className="mt-1.5 text-sm text-neutral-600">
            नेपालका ७ प्रदेश, {TOTAL_DISTRICTS} जिल्ला र {TOTAL_PALIKAS} स्थानीय तह (पालिका) हरूको परिचय र विवरण।
          </p>
        </div>

        <div className="flex items-center gap-6 text-xs text-neutral-600 tabular-nums">
          <div>
            <div className="text-2xl font-bold text-[#141414]">७</div>
            <div>प्रदेश</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-[#141414]">{TOTAL_DISTRICTS}</div>
            <div>जिल्ला</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-[#c81e1e]">{TOTAL_PALIKAS}</div>
            <div>कुल पालिका</div>
          </div>
        </div>
      </header>

      {/* Province Selector Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar mb-5 pb-1">
        <button
          type="button"
          onClick={() => {
            setSelectedProv('all');
            setSelectedDistrict('all');
          }}
          className={`px-3.5 py-2 text-xs font-semibold border whitespace-nowrap shrink-0 cursor-pointer ${
            selectedProv === 'all'
              ? 'bg-[#141414] text-white border-[#141414]'
              : 'bg-white text-neutral-700 border-neutral-300 hover:bg-neutral-50'
          }`}
        >
          सबै प्रदेश
        </button>
        {NEPAL_PROVINCES.map((prov) => (
          <button
            key={prov.slug}
            type="button"
            onClick={() => {
              setSelectedProv(prov.slug);
              setSelectedDistrict('all');
            }}
            className={`px-3.5 py-2 text-xs font-semibold border whitespace-nowrap shrink-0 cursor-pointer ${
              selectedProv === prov.slug
                ? 'bg-[#c81e1e] text-white border-[#c81e1e]'
                : 'bg-white text-neutral-700 border-neutral-300 hover:bg-neutral-50'
            }`}
          >
            {prov.nameNp}
          </button>
        ))}
      </div>

      {selectedProvinceMeta && (
        <div className="mb-6 p-4 bg-neutral-50 border border-neutral-200 text-sm text-neutral-700 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <strong className="text-[#141414]">{selectedProvinceMeta.nameNp}</strong> —{' '}
            {selectedProvinceMeta.summaryNp}
          </div>
          <div className="text-xs text-neutral-600 whitespace-nowrap shrink-0 tabular-nums">
            राजधानी: {selectedProvinceMeta.capitalNp} · {selectedProvinceMeta.districtsCount} जिल्ला · {selectedProvinceMeta.palikasCount} पालिका
          </div>
        </div>
      )}

      {/* Search & Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-7">
        <div className="relative">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="पालिका वा जिल्ला खोज्नुहोस्..."
            className="w-full pl-9 pr-3 py-2 text-sm border border-neutral-300 outline-none focus:border-[#141414]"
          />
        </div>
        <select
          value={selectedDistrict}
          onChange={(e) => setSelectedDistrict(e.target.value)}
          className="px-3 py-2 text-sm border border-neutral-300 bg-white outline-none focus:border-[#141414]"
        >
          <option value="all">सबै जिल्ला ({districtsForDropdown.length})</option>
          {districtsForDropdown.map((d) => (
            <option key={d.nameEn} value={d.nameEn}>
              {d.nameNp} ({d.nameEn}) — {d.totalPalikas} पालिका
            </option>
          ))}
        </select>
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value as PalikaFilterType)}
          className="px-3 py-2 text-sm border border-neutral-300 bg-white outline-none focus:border-[#141414]"
        >
          <option value="all">सबै प्रकार</option>
          <option value="महानगरपालिका">महानगरपालिका (६)</option>
          <option value="उपमहानगरपालिका">उपमहानगरपालिका (११)</option>
          <option value="नगरपालिका">नगरपालिका</option>
          <option value="गाउँपालिका">गाउँपालिका</option>
        </select>
      </div>

      {/* Main Two-Column Directory & Details */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left List */}
        <div className="lg:col-span-7 border border-neutral-200 divide-y divide-neutral-200 max-h-[640px] overflow-y-auto">
          {filtered.length === 0 ? (
            <div className="p-10 text-center text-sm text-neutral-500">
              तपाईंको खोज अनुसार स्थानीय तह फेला परेन।
            </div>
          ) : (
            filtered.map((p) => {
              const isSelected = detail?.nameEn === p.nameEn && detail?.districtEn === p.districtEn;
              return (
                <button
                  key={`${p.districtEn}-${p.nameEn}`}
                  type="button"
                  onClick={() => setActivePalika(p)}
                  className={`w-full p-4 text-left transition-colors cursor-pointer flex items-start justify-between gap-4 ${
                    isSelected ? 'bg-neutral-900 text-white' : 'bg-white hover:bg-neutral-50 text-[#141414]'
                  }`}
                >
                  <div>
                    <div className="font-bold text-base">
                      {p.nameNp} {p.typeNp}
                    </div>
                    <div className={`text-xs mt-0.5 ${isSelected ? 'text-neutral-300' : 'text-neutral-500'}`}>
                      {p.nameEn} · {p.districtNp} जिल्ला · {p.provinceNp}
                    </div>
                  </div>
                  <div className={`text-xs shrink-0 tabular-nums ${isSelected ? 'text-neutral-300' : 'text-neutral-500'}`}>
                    वडा {p.wards}
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Right Detail Panel */}
        <aside className="lg:col-span-5 lg:sticky lg:top-20 border border-neutral-200 bg-[#fafafa] p-6 space-y-5">
          {detail ? (
            <>
              <div>
                <div className="text-xs font-semibold text-[#c81e1e] mb-1">
                  {detail.typeNp} · {detail.provinceNp}
                </div>
                <h2 className="text-2xl font-bold text-[#141414]">
                  {detail.nameNp} {detail.typeNp}
                </h2>
                <div className="text-sm text-neutral-500 mt-0.5">
                  {detail.nameEn} ({detail.districtEn})
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-sm pt-4 border-t border-neutral-200">
                <div className="p-3 bg-white border border-neutral-200">
                  <div className="text-xs text-neutral-500 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" /> जिल्ला / सदरमुकाम
                  </div>
                  <div className="font-bold text-[#141414] mt-1">
                    {detail.districtNp} ({detail.hqNp})
                  </div>
                </div>
                <div className="p-3 bg-white border border-neutral-200">
                  <div className="text-xs text-neutral-500 flex items-center gap-1">
                    <Building2 className="w-3.5 h-3.5" /> वडा संख्या
                  </div>
                  <div className="font-bold text-[#141414] mt-1 tabular-nums">
                    {detail.wards} वडा
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-xs font-semibold text-neutral-500 mb-1.5">
                  प्रमुख पहिचान र जानकारी
                </h3>
                <p className="text-sm text-neutral-800 leading-relaxed">
                  {detail.highlightNp}
                </p>
              </div>

              <div className="pt-3 border-t border-neutral-200 text-xs text-neutral-600 flex justify-between">
                <span>प्रदेश राजधानी: <strong className="text-[#141414]">{detail.provinceCapitalNp}</strong></span>
                <button
                  type="button"
                  onClick={() => onNavigate({ view: 'search', query: detail.districtNp })}
                  className="text-[#c81e1e] font-semibold hover:underline cursor-pointer"
                >
                  सम्बन्धित समाचार →
                </button>
              </div>
            </>
          ) : (
            <p className="text-sm text-neutral-500">
              विवरण हेर्न बायाँ सूचीबाट कुनै पालिका छान्नुहोस्।
            </p>
          )}
        </aside>
      </div>
    </main>
  );
}
