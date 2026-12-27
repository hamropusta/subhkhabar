const NEPALI_DIGITS = ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९'];

const NEPALI_WEEKDAYS = [
  'आइतबार',
  'सोमबार',
  'मंगलबार',
  'बुधबार',
  'बिहिबार',
  'शुक्रबार',
  'शनिबार',
];

const NEPALI_MONTHS = [
  'बैशाख',
  'जेठ',
  'असार',
  'साउन',
  'भदौ',
  'असोज',
  'कार्तिक',
  'मंसिर',
  'पुष',
  'माघ',
  'फागुन',
  'चैत',
];

export function toNepaliDigits(input: string | number): string {
  return String(input).replace(/\d/g, (digit) => NEPALI_DIGITS[Number(digit)] ?? digit);
}

/**
 * Formats an approximate Bikram Sambat date alongside the exact Gregorian date & live time.
 */
export function getBilingualDateTime(date: Date = new Date()): {
  nepaliDate: string;
  englishDate: string;
  timeNp: string;
} {
  // Approximate BS offset (Nepal Standard Time ~ UTC+5:45)
  const utc = date.getTime() + date.getTimezoneOffset() * 60000;
  const nst = new Date(utc + 5.75 * 3600 * 1000);

  const gYear = nst.getFullYear();
  const gMonth = nst.getMonth(); // 0-11
  const gDay = nst.getDate();
  const weekday = NEPALI_WEEKDAYS[nst.getDay()];

  // Calendar approximation aligned to mid-month transitions
  let bsYear = gYear + 57;
  let bsMonthIdx = (gMonth + 8) % 12;
  let bsDay = gDay + 16;

  if (gMonth < 3 || (gMonth === 3 && gDay < 14)) {
    bsYear = gYear + 56;
  }
  if (gDay >= 15) {
    bsMonthIdx = (gMonth + 9) % 12;
    bsDay = gDay - 14;
  } else {
    bsDay = gDay + 16;
  }
  if (bsDay > 30) {
    bsDay = ((bsDay - 1) % 30) + 1;
    bsMonthIdx = (bsMonthIdx + 1) % 12;
  }

  const nepaliDate = `${weekday}, ${NEPALI_MONTHS[bsMonthIdx]} ${toNepaliDigits(bsDay)}, ${toNepaliDigits(bsYear)}`;

  const englishDate = nst.toLocaleDateString('en-US', {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  const hh = String(nst.getHours()).padStart(2, '0');
  const mm = String(nst.getMinutes()).padStart(2, '0');
  const timeNp = `${toNepaliDigits(hh)}:${toNepaliDigits(mm)}`;

  return { nepaliDate, englishDate, timeNp };
}

export function slugify(text: string): string {
  const cleaned = text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned || `news-${Date.now()}`;
}

export function extractYouTubeId(url?: string): string | null {
  if (!url) return null;
  const match = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/,
  );
  return match ? match[1] : null;
}

export function isValidImageSrc(url?: string): boolean {
  if (!url) return false;
  return url.startsWith('/') || url.startsWith('https://') || url.startsWith('http://');
}

export function formatNumber(n: number): string {
  return new Intl.NumberFormat('en-US').format(n);
}
