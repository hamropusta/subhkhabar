import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bell,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Plus,
  Trash2,
} from 'lucide-react';
import { getBilingualDateTime, toNepaliDigits } from '../lib/nepaliDate';
import { fetchUserEvents, removeUserEvent, saveUserEvent } from '../lib/portalService';
import type { ActiveRoute, CalendarEvent, UserProfile } from '../types/portal';

interface CalendarPageProps {
  user: UserProfile | null;
  onNavigate: (route: ActiveRoute) => void;
  onSignIn: () => void;
}

const WEEKDAYS_NP = ['आइत', 'सोम', 'मंगल', 'बुध', 'बिहि', 'शुक्र', 'शनि'];
const WEEKDAYS_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const NEPAL_FESTIVALS: Record<string, { np: string; en: string }> = {
  '01-01': { np: 'अंग्रेजी नयाँ वर्ष', en: 'New Year' },
  '01-14': { np: 'माघे संक्रान्ति / माघी', en: 'Maghe Sankranti' },
  '02-19': { np: 'प्रजातन्त्र दिवस', en: 'Democracy Day' },
  '03-08': { np: 'नारी दिवस', en: 'Women’s Day' },
  '04-14': { np: 'नेपाली नयाँ वर्ष (बैशाख १)', en: 'Nepali New Year' },
  '05-01': { np: 'अन्तर्राष्ट्रिय श्रमिक दिवस', en: 'Labour Day' },
  '05-29': { np: 'गणतन्त्र दिवस', en: 'Republic Day' },
  '09-19': { np: 'संविधान दिवस', en: 'Constitution Day' },
  '10-15': { np: 'दशैं / विजयादशमी (अनुमानित)', en: 'Dashain Festival' },
  '11-01': { np: 'तिहार / लक्ष्मीपूजा (अनुमानित)', en: 'Tihar Festival' },
  '12-25': { np: 'क्रिसमस दिवस', en: 'Christmas Day' },
};

function toDateStr(y: number, mZero: number, d: number): string {
  return `${y}-${String(mZero + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

export function CalendarPage({ user, onNavigate, onSignIn }: CalendarPageProps) {
  const [lang, setLang] = useState<'np' | 'en'>('np');
  const today = useMemo(() => new Date(), []);
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selectedDate, setSelectedDate] = useState(
    toDateStr(today.getFullYear(), today.getMonth(), today.getDate()),
  );

  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loadingEvents, setLoadingEvents] = useState(false);
  const [title, setTitle] = useState('');
  const [timeStr, setTimeStr] = useState('09:00');
  const [note, setNote] = useState('');
  const [category, setCategory] = useState<CalendarEvent['category']>('reminder');
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    if (!user) {
      setEvents([]);
      return;
    }
    setLoadingEvents(true);
    fetchUserEvents(user.uid)
      .then(setEvents)
      .catch(() => setEvents([]))
      .finally(() => setLoadingEvents(false));
  }, [user]);

  const monthCells = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells: { day: number | null; dateStr?: string; bsLabel?: string; festival?: string }[] = [];

    for (let i = 0; i < firstDay; i++) {
      cells.push({ day: null });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const ds = toDateStr(viewYear, viewMonth, d);
      const dt = new Date(viewYear, viewMonth, d);
      const bsInfo = getBilingualDateTime(dt);
      const mmdd = ds.slice(5);
      const fest = NEPAL_FESTIVALS[mmdd];
      // Extract BS day part from "weekday, month day, year"
      const bsDayPart = bsInfo.nepaliDate.split(',')[1]?.trim() || '';
      cells.push({
        day: d,
        dateStr: ds,
        bsLabel: bsDayPart,
        festival: fest ? (lang === 'np' ? fest.np : fest.en) : undefined,
      });
    }
    return cells;
  }, [viewYear, viewMonth, lang]);

  const selectedDayEvents = useMemo(
    () => events.filter((ev) => ev.dateStr === selectedDate),
    [events, selectedDate],
  );

  const upcomingReminders = useMemo(
    () => events.filter((ev) => !ev.completed).slice(0, 6),
    [events],
  );

  const shiftMonth = (delta: number) => {
    const next = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  };

  const handleAddEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      onSignIn();
      return;
    }
    if (!title.trim()) return;
    setSaving(true);
    setNotice('');
    const newEvt: CalendarEvent = {
      id: `evt-${Date.now()}-${Math.floor(Math.random() * 999)}`,
      ownerUid: user.uid,
      title: title.trim(),
      dateStr: selectedDate,
      timeStr,
      note: note.trim(),
      category,
      completed: false,
    };
    try {
      await saveUserEvent(newEvt, true);
      setEvents((prev) =>
        [...prev, { ...newEvt, isFirestoreDoc: true }].sort((a, b) =>
          a.dateStr.localeCompare(b.dateStr),
        ),
      );
      setTitle('');
      setNote('');
      setNotice(lang === 'np' ? 'इभेन्ट र रिमाइन्डर सुरक्षित भयो।' : 'Event and reminder saved.');
    } catch {
      setNotice(
        lang === 'np'
          ? 'सुरक्षित गर्न सकिएन। कृपया पुनः प्रयास गर्नुहोस्।'
          : 'Could not save event. Please try again.',
      );
    } finally {
      setSaving(false);
    }
  };

  const toggleDone = async (ev: CalendarEvent) => {
    const updated = { ...ev, completed: !ev.completed };
    setEvents((prev) => prev.map((item) => (item.id === ev.id ? updated : item)));
    try {
      await saveUserEvent(updated, false);
    } catch {
      // revert quietly
      setEvents((prev) => prev.map((item) => (item.id === ev.id ? ev : item)));
    }
  };

  const handleDelete = async (evId: string) => {
    setEvents((prev) => prev.filter((item) => item.id !== evId));
    try {
      await removeUserEvent(evId);
    } catch {
      // ignore non-critical error
    }
  };

  const monthHeadingEn = new Date(viewYear, viewMonth, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });
  const liveNow = getBilingualDateTime(today);
  const todayStr = toDateStr(today.getFullYear(), today.getMonth(), today.getDate());

  return (
    <main className="portal-container py-8 sm:py-10 min-h-[70vh]">
      <button
        type="button"
        onClick={() => onNavigate({ view: 'home' })}
        className="inline-flex items-center gap-1.5 text-xs text-neutral-500 hover:text-[#141414] mb-4 cursor-pointer"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>{lang === 'np' ? 'गृहपृष्ठमा फर्कनुहोस्' : 'Back to Home'}</span>
      </button>

      <header className="mb-8 border-b border-neutral-200 pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-[#141414]">
            {lang === 'np' ? 'नेपाली / English पात्रो' : 'Nepali / English Calendar'}
          </h1>
          <p className="mt-1 text-sm text-neutral-600 tabular-nums">
            {liveNow.nepaliDate} · {liveNow.englishDate}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex border border-neutral-300 bg-white">
            <button
              type="button"
              onClick={() => setLang('np')}
              className={`px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                lang === 'np' ? 'bg-[#141414] text-white' : 'text-neutral-700'
              }`}
            >
              नेपाली
            </button>
            <button
              type="button"
              onClick={() => setLang('en')}
              className={`px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                lang === 'en' ? 'bg-[#141414] text-white' : 'text-neutral-700'
              }`}
            >
              English
            </button>
          </div>
          <button
            type="button"
            onClick={() => {
              setViewYear(today.getFullYear());
              setViewMonth(today.getMonth());
              setSelectedDate(todayStr);
            }}
            className="px-3 py-1.5 text-xs font-semibold border border-neutral-300 bg-white hover:bg-neutral-50 cursor-pointer"
          >
            {lang === 'np' ? 'आज' : 'Today'}
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Calendar Grid */}
        <section className="lg:col-span-8 border border-neutral-200 bg-white">
          <div className="px-4 py-3.5 bg-neutral-50 border-b border-neutral-200 flex items-center justify-between">
            <button
              type="button"
              onClick={() => shiftMonth(-1)}
              className="p-1.5 border border-neutral-300 bg-white hover:bg-neutral-100 cursor-pointer"
              aria-label="Previous month"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <div className="text-base sm:text-lg font-bold text-[#141414]">
              {monthHeadingEn}
            </div>
            <button
              type="button"
              onClick={() => shiftMonth(1)}
              className="p-1.5 border border-neutral-300 bg-white hover:bg-neutral-100 cursor-pointer"
              aria-label="Next month"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-7 border-b border-neutral-200 bg-neutral-50 text-center text-xs font-semibold text-neutral-600">
            {(lang === 'np' ? WEEKDAYS_NP : WEEKDAYS_EN).map((wd, i) => (
              <div key={wd} className={`py-2.5 ${i === 6 ? 'text-[#c81e1e]' : ''}`}>
                {wd}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7">
            {monthCells.map((cell, idx) => {
              if (!cell.day || !cell.dateStr) {
                return <div key={`empty-${idx}`} className="min-h-[78px] sm:min-h-[92px] border-r border-b border-neutral-100 bg-neutral-50/40" />;
              }
              const isToday = cell.dateStr === todayStr;
              const isSelected = cell.dateStr === selectedDate;
              const isSat = idx % 7 === 6;
              const dayEvents = events.filter((ev) => ev.dateStr === cell.dateStr);

              return (
                <button
                  key={cell.dateStr}
                  type="button"
                  onClick={() => setSelectedDate(cell.dateStr!)}
                  className={`min-h-[78px] sm:min-h-[92px] p-2 border-r border-b border-neutral-200 text-left flex flex-col justify-between transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#141414] text-white'
                      : isToday
                        ? 'bg-red-50'
                        : 'bg-white hover:bg-neutral-50'
                  }`}
                >
                  <div className="flex items-start justify-between w-full">
                    <span
                      className={`text-sm sm:text-base font-bold tabular-nums ${
                        isSelected
                          ? 'text-white'
                          : isSat
                            ? 'text-[#c81e1e]'
                            : 'text-[#141414]'
                      }`}
                    >
                      {lang === 'np' ? toNepaliDigits(cell.day) : cell.day}
                    </span>
                    {dayEvents.length > 0 && (
                      <span
                        className={`text-[10px] font-bold px-1 rounded tabular-nums ${
                          isSelected ? 'bg-[#c81e1e] text-white' : 'bg-[#c81e1e]/15 text-[#c81e1e]'
                        }`}
                      >
                        {dayEvents.length}
                      </span>
                    )}
                  </div>

                  <div className="space-y-0.5 w-full">
                    {cell.festival && (
                      <div className={`text-[9px] sm:text-[10px] truncate font-medium ${isSelected ? 'text-amber-300' : 'text-[#c81e1e]'}`}>
                        {cell.festival}
                      </div>
                    )}
                    <div className={`text-[10px] truncate tabular-nums ${isSelected ? 'text-neutral-300' : 'text-neutral-500'}`}>
                      {cell.bsLabel}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Events & Reminders Sidebar */}
        <aside className="lg:col-span-4 space-y-6">
          <div className="border border-neutral-200 bg-white p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-neutral-200 pb-3">
              <div>
                <h2 className="text-base font-bold text-[#141414]">
                  {lang === 'np' ? 'इभेन्ट र रिमाइन्डर' : 'Events & Reminders'}
                </h2>
                <div className="text-xs text-[#c81e1e] tabular-nums mt-0.5">{selectedDate}</div>
              </div>
              <Bell className="w-4 h-4 text-neutral-500" />
            </div>

            {!user ? (
              <div className="p-4 bg-neutral-50 border border-neutral-200 text-center space-y-3">
                <p className="text-xs text-neutral-600 leading-relaxed">
                  {lang === 'np'
                    ? 'आफ्नो व्यक्तिगत कार्यक्रम, नोट र रिमाइन्डर सुरक्षित राख्न कृपया Google बाट लगइन गर्नुहोस्।'
                    : 'Sign in with Google to save your private events and reminders securely.'}
                </p>
                <button
                  type="button"
                  onClick={onSignIn}
                  className="px-4 py-2 text-xs font-semibold bg-[#141414] text-white cursor-pointer"
                >
                  {lang === 'np' ? 'Google लगइन' : 'Sign in with Google'}
                </button>
              </div>
            ) : (
              <form onSubmit={handleAddEvent} className="space-y-3">
                <input
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={lang === 'np' ? 'कार्यक्रम वा रिमाइन्डर शीर्षक...' : 'Event or reminder title...'}
                  className="w-full border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-[#141414]"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="time"
                    value={timeStr}
                    onChange={(e) => setTimeStr(e.target.value)}
                    className="border border-neutral-300 px-2.5 py-2 text-xs"
                  />
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as CalendarEvent['category'])}
                    className="border border-neutral-300 px-2.5 py-2 text-xs bg-white"
                  >
                    <option value="reminder">रिमाइन्डर / Reminder</option>
                    <option value="personal">व्यक्तिगत / Personal</option>
                    <option value="meeting">बैठक / Meeting</option>
                    <option value="festival">चाडपर्व / Festival</option>
                  </select>
                </div>
                <textarea
                  rows={2}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder={lang === 'np' ? 'थप नोट (ऐच्छिक)...' : 'Optional note...'}
                  className="w-full border border-neutral-300 px-3 py-2 text-xs outline-none focus:border-[#141414]"
                />
                <button
                  type="submit"
                  disabled={saving}
                  className="w-full py-2 text-xs font-semibold bg-[#c81e1e] text-white hover:bg-[#a91616] inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{saving ? 'Saving...' : lang === 'np' ? 'रिमाइन्डर थप्नुहोस्' : 'Add Reminder'}</span>
                </button>
                {notice && (
                  <p className="text-xs text-emerald-700 font-medium">{notice}</p>
                )}
              </form>
            )}

            {/* Selected Day List */}
            {user && (
              <div className="pt-3 border-t border-neutral-200 space-y-2.5">
                <div className="text-xs font-semibold text-neutral-500">
                  {lang === 'np' ? 'छानिएको दिनका कार्यक्रम' : 'Events on Selected Date'}
                </div>
                {loadingEvents ? (
                  <p className="text-xs text-neutral-400">Loading...</p>
                ) : selectedDayEvents.length === 0 ? (
                  <p className="text-xs text-neutral-500">
                    {lang === 'np' ? 'यस दिन कुनै कार्यक्रम छैन।' : 'No events scheduled for this date.'}
                  </p>
                ) : (
                  selectedDayEvents.map((ev) => (
                    <div key={ev.id} className="p-3 border border-neutral-200 bg-neutral-50 flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => toggleDone(ev)}
                        className="text-left flex-1 cursor-pointer"
                      >
                        <div className={`text-sm font-semibold flex items-center gap-1.5 ${ev.completed ? 'line-through text-neutral-400' : 'text-[#141414]'}`}>
                          <CheckCircle2 className={`w-3.5 h-3.5 shrink-0 ${ev.completed ? 'text-emerald-600' : 'text-neutral-300'}`} />
                          <span>{ev.title}</span>
                        </div>
                        <div className="text-[11px] text-neutral-500 mt-0.5 tabular-nums">
                          {ev.timeStr || 'All day'} · {ev.category}
                        </div>
                        {ev.note && <p className="text-xs text-neutral-600 mt-1">{ev.note}</p>}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(ev.id)}
                        className="p-1 text-red-600 hover:bg-red-50 cursor-pointer"
                        aria-label="Delete event"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>

          {user && upcomingReminders.length > 0 && (
            <div className="border border-neutral-200 bg-neutral-50 p-4 space-y-2">
              <div className="text-xs font-bold text-[#141414]">
                {lang === 'np' ? 'आगामी रिमाइन्डरहरू' : 'Upcoming Reminders'}
              </div>
              {upcomingReminders.map((ev) => (
                <button
                  key={ev.id}
                  type="button"
                  onClick={() => setSelectedDate(ev.dateStr)}
                  className="w-full text-left py-1.5 border-b border-neutral-200 last:border-b-0 flex justify-between gap-2 text-xs hover:text-[#c81e1e] cursor-pointer"
                >
                  <span className="truncate font-medium">{ev.title}</span>
                  <span className="text-neutral-500 tabular-nums shrink-0">{ev.dateStr}</span>
                </button>
              ))}
            </div>
          )}
        </aside>
      </div>
    </main>
  );
}
