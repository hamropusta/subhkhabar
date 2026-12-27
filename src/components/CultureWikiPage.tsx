import { useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle2, Edit3, Plus, Search, Trash2 } from 'lucide-react';
import { removeCultureEntry, saveCultureEntry } from '../lib/portalService';
import type { ActiveRoute, CultureEntry, UserProfile } from '../types/portal';

interface CultureWikiPageProps {
  cultures: CultureEntry[];
  user: UserProfile | null;
  isAdmin: boolean;
  onRefresh: () => Promise<void>;
  onNavigate: (route: ActiveRoute) => void;
  onSignIn: () => void;
}

export function CultureWikiPage({
  cultures,
  user,
  isAdmin,
  onRefresh,
  onNavigate,
  onSignIn,
}: CultureWikiPageProps) {
  const [lang, setLang] = useState<'np' | 'en'>('np');
  const [group, setGroup] = useState<'all' | CultureEntry['group']>('all');
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState<CultureEntry | null>(null);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return cultures.filter((c) => {
      if (group !== 'all' && c.group !== group) return false;
      if (q) {
        const hay = `${c.nameNp} ${c.nameEn} ${c.languageNp} ${c.languageEn} ${c.festivalsNp} ${c.festivalsEn} ${c.descriptionNp} ${c.descriptionEn}`.toLowerCase();
        return hay.includes(q);
      }
      return true;
    });
  }, [cultures, group, query]);

  const startCreate = () => {
    setEditing({
      id: `cul-${Date.now()}`,
      nameNp: '',
      nameEn: '',
      group: 'janajati',
      regionNp: '',
      regionEn: '',
      languageNp: '',
      languageEn: '',
      festivalsNp: '',
      festivalsEn: '',
      traditionNp: '',
      traditionEn: '',
      descriptionNp: '',
      descriptionEn: '',
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.nameNp.trim() || !editing.nameEn.trim()) return;
    setSaving(true);
    setNotice('');
    try {
      await saveCultureEntry(editing);
      setEditing(null);
      await onRefresh();
      setNotice(lang === 'np' ? 'जानकारी सफलतापूर्वक अद्यावधिक गरियो।' : 'Entry saved successfully.');
    } catch {
      setNotice(
        lang === 'np'
          ? 'अद्यावधिक गर्न प्रशासक (Admin) अनुमति आवश्यक छ।'
          : 'Admin permission is required to save updates to Firestore.',
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    setSaving(true);
    try {
      await removeCultureEntry(id);
      await onRefresh();
      setNotice(lang === 'np' ? 'विवरण हटाइयो।' : 'Entry removed.');
    } catch {
      setNotice(lang === 'np' ? 'हटाउन अनुमति छैन।' : 'Admin permission required.');
    } finally {
      setSaving(false);
    }
  };

  const labels =
    lang === 'np'
      ? {
          back: 'गृहपृष्ठमा फर्कनुहोस्',
          title: 'नेपालका जनजाति, भाषा र संस्कृति',
          subtitle: 'नेपालको बहुजातीय, बहुभाषिक र बहुसांस्कृतिक पहिचानको द्विभाषिक अभिलेख।',
          search: 'समुदाय, भाषा वा पर्व खोज्नुहोस्...',
          addBtn: 'नयाँ विवरण थप्नुहोस्',
          region: 'बसोबास क्षेत्र',
          language: 'भाषा र लिपि',
          festivals: 'प्रमुख चाडपर्व',
          tradition: 'पहिरन, कला र परम्परा',
          edit: 'सम्पादन',
          del: 'हटाउनुहोस्',
        }
      : {
          back: 'Back to Home',
          title: 'Ethnicities, Languages & Cultures of Nepal',
          subtitle: 'A bilingual reference documenting Nepal’s diverse indigenous, linguistic, and cultural heritage.',
          search: 'Search community, language, or festival...',
          addBtn: 'Add New Entry',
          region: 'Primary Region',
          language: 'Language & Script',
          festivals: 'Major Festivals',
          tradition: 'Attire, Music & Traditions',
          edit: 'Edit',
          del: 'Delete',
        };

  return (
    <main className="portal-container py-8 sm:py-10 min-h-[70vh]">
      <button
        type="button"
        onClick={() => onNavigate({ view: 'home' })}
        className="inline-flex items-center gap-1.5 text-xs text-neutral-500 hover:text-[#141414] mb-4 cursor-pointer"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>{labels.back}</span>
      </button>

      <header className="mb-8 border-b border-neutral-200 pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-[#141414]">{labels.title}</h1>
          <p className="mt-1.5 text-sm text-neutral-600">{labels.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* NEP / ENG Toggle */}
          <div className="inline-flex border border-neutral-300 bg-white">
            <button
              type="button"
              onClick={() => setLang('np')}
              className={`px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${
                lang === 'np' ? 'bg-[#141414] text-white' : 'text-neutral-700 hover:bg-neutral-50'
              }`}
            >
              नेपाली
            </button>
            <button
              type="button"
              onClick={() => setLang('en')}
              className={`px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${
                lang === 'en' ? 'bg-[#141414] text-white' : 'text-neutral-700 hover:bg-neutral-50'
              }`}
            >
              English
            </button>
          </div>

          {isAdmin ? (
            <button
              type="button"
              onClick={startCreate}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold bg-[#c81e1e] text-white hover:bg-[#a91616] cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{labels.addBtn}</span>
            </button>
          ) : !user ? (
            <button
              type="button"
              onClick={onSignIn}
              className="px-3 py-1.5 text-xs font-semibold border border-neutral-300 hover:bg-neutral-50 cursor-pointer"
            >
              {lang === 'np' ? 'अपडेट गर्न लगइन' : 'Sign in to Update'}
            </button>
          ) : null}
        </div>
      </header>

      {notice && (
        <div className="mb-6 px-4 py-3 bg-[#141414] text-white text-sm flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {/* Search + Group Filter */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-7">
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'all', np: 'सबै', en: 'All' },
            { id: 'janajati', np: 'आदिवासी जनजाति', en: 'Indigenous Janajati' },
            { id: 'khas_arya', np: 'खस–आर्य', en: 'Khas-Arya' },
            { id: 'madhesi', np: 'मधेशी / मैथिल', en: 'Madhesi / Maithil' },
            { id: 'other', np: 'अन्य', en: 'Other' },
          ].map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => setGroup(g.id as typeof group)}
              className={`px-3 py-1.5 text-xs font-semibold border cursor-pointer ${
                group === g.id
                  ? 'bg-[#141414] text-white border-[#141414]'
                  : 'bg-white text-neutral-700 border-neutral-300 hover:bg-neutral-50'
              }`}
            >
              {lang === 'np' ? g.np : g.en}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={labels.search}
            className="w-full pl-9 pr-3 py-2 text-sm border border-neutral-300 outline-none focus:border-[#141414]"
          />
        </div>
      </div>

      {/* Add / Edit Form */}
      {editing && (
        <form onSubmit={handleSave} className="mb-8 p-5 border border-neutral-300 bg-neutral-50 space-y-4">
          <h2 className="text-base font-bold text-[#141414]">
            {lang === 'np' ? 'जाति, भाषा र संस्कृति विवरण अपडेट' : 'Add / Edit Culture Entry'}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
            <input required placeholder="नाम (नेपाली)" value={editing.nameNp} onChange={(e) => setEditing({ ...editing, nameNp: e.target.value })} className="border border-neutral-300 bg-white px-3 py-2" />
            <input required placeholder="Name (English)" value={editing.nameEn} onChange={(e) => setEditing({ ...editing, nameEn: e.target.value })} className="border border-neutral-300 bg-white px-3 py-2" />
            <select value={editing.group} onChange={(e) => setEditing({ ...editing, group: e.target.value as CultureEntry['group'] })} className="border border-neutral-300 bg-white px-3 py-2">
              <option value="janajati">आदिवासी जनजाति / Janajati</option>
              <option value="khas_arya">खस–आर्य / Khas-Arya</option>
              <option value="madhesi">मधेशी / Madhesi</option>
              <option value="other">अन्य / Other</option>
            </select>
            <input placeholder="बसोबास क्षेत्र (नेपाली)" value={editing.regionNp} onChange={(e) => setEditing({ ...editing, regionNp: e.target.value })} className="border border-neutral-300 bg-white px-3 py-2" />
            <input placeholder="Primary Region (English)" value={editing.regionEn} onChange={(e) => setEditing({ ...editing, regionEn: e.target.value })} className="border border-neutral-300 bg-white px-3 py-2" />
            <input placeholder="भाषा/लिपि (नेपाली)" value={editing.languageNp} onChange={(e) => setEditing({ ...editing, languageNp: e.target.value })} className="border border-neutral-300 bg-white px-3 py-2" />
            <input placeholder="Language/Script (English)" value={editing.languageEn} onChange={(e) => setEditing({ ...editing, languageEn: e.target.value })} className="border border-neutral-300 bg-white px-3 py-2" />
            <input placeholder="चाडपर्व (नेपाली)" value={editing.festivalsNp} onChange={(e) => setEditing({ ...editing, festivalsNp: e.target.value })} className="border border-neutral-300 bg-white px-3 py-2" />
            <input placeholder="Festivals (English)" value={editing.festivalsEn} onChange={(e) => setEditing({ ...editing, festivalsEn: e.target.value })} className="border border-neutral-300 bg-white px-3 py-2" />
            <input placeholder="परम्परा/पहिरन (नेपाली)" value={editing.traditionNp} onChange={(e) => setEditing({ ...editing, traditionNp: e.target.value })} className="border border-neutral-300 bg-white px-3 py-2" />
            <input placeholder="Traditions/Attire (English)" value={editing.traditionEn} onChange={(e) => setEditing({ ...editing, traditionEn: e.target.value })} className="border border-neutral-300 bg-white px-3 py-2" />
            <textarea rows={3} placeholder="परिचय (नेपाली)" value={editing.descriptionNp} onChange={(e) => setEditing({ ...editing, descriptionNp: e.target.value })} className="md:col-span-2 border border-neutral-300 bg-white px-3 py-2" />
            <textarea rows={3} placeholder="Description (English)" value={editing.descriptionEn} onChange={(e) => setEditing({ ...editing, descriptionEn: e.target.value })} className="md:col-span-2 border border-neutral-300 bg-white px-3 py-2" />
          </div>
          <div className="flex gap-2">
            <button type="submit" disabled={saving} className="px-5 py-2 text-xs font-semibold bg-[#141414] text-white cursor-pointer">
              {saving ? 'Saving...' : lang === 'np' ? 'सुरक्षित गर्नुहोस्' : 'Save Entry'}
            </button>
            <button type="button" onClick={() => setEditing(null)} className="px-4 py-2 text-xs border border-neutral-300 bg-white cursor-pointer">
              {lang === 'np' ? 'रद्द गर्नुहोस्' : 'Cancel'}
            </button>
          </div>
        </form>
      )}

      {/* Culture Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filtered.map((item) => (
          <article key={item.id} className="border border-neutral-200 bg-white p-6 flex flex-col gap-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-[#141414]">
                  {lang === 'np' ? item.nameNp : item.nameEn}
                </h2>
                <div className="text-xs text-[#c81e1e] font-medium mt-0.5">
                  {lang === 'np' ? item.nameEn : item.nameNp}
                </div>
              </div>
              {isAdmin && (
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setEditing(item)}
                    className="p-1.5 text-neutral-600 hover:text-black hover:bg-neutral-100 rounded cursor-pointer"
                    title={labels.edit}
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  {item.isFirestoreDoc && (
                    <button
                      type="button"
                      onClick={() => handleDelete(item.id)}
                      className="p-1.5 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                      title={labels.del}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              )}
            </div>

            <p className="text-sm text-neutral-700 leading-relaxed">
              {lang === 'np' ? item.descriptionNp : item.descriptionEn}
            </p>

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-neutral-100 text-xs">
              <div>
                <dt className="text-neutral-500 font-medium">{labels.region}</dt>
                <dd className="text-[#141414] mt-0.5">{lang === 'np' ? item.regionNp : item.regionEn}</dd>
              </div>
              <div>
                <dt className="text-neutral-500 font-medium">{labels.language}</dt>
                <dd className="text-[#141414] mt-0.5">{lang === 'np' ? item.languageNp : item.languageEn}</dd>
              </div>
              <div>
                <dt className="text-neutral-500 font-medium">{labels.festivals}</dt>
                <dd className="text-[#141414] mt-0.5">{lang === 'np' ? item.festivalsNp : item.festivalsEn}</dd>
              </div>
              <div>
                <dt className="text-neutral-500 font-medium">{labels.tradition}</dt>
                <dd className="text-[#141414] mt-0.5">{lang === 'np' ? item.traditionNp : item.traditionEn}</dd>
              </div>
            </dl>
          </article>
        ))}
      </div>
    </main>
  );
}
