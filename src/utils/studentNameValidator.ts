export const STUDENT_NAME_ERROR =
  'Invalid student name. Please enter your full registered name.';

// 1) Look-alike / script folding (Cyrillic, Greek, Arabic/Kurdish script -> Latin)
const FOLD: Record<string, string> = {
  а: 'a',
  е: 'e',
  о: 'o',
  с: 'c',
  к: 'k',
  і: 'i',
  у: 'y',
  ѕ: 's',
  ј: 'j',
  һ: 'h',
  ο: 'o',
  ι: 'i',
  κ: 'k',
  α: 'a',
  ɑ: 'a',
  ر: 'r',
  ڕ: 'r',
  و: 'o',
  ۆ: 'o',
  ۉ: 'o',
  ی: 'y',
  ي: 'y',
  ى: 'y',
  ێ: 'e',
  ە: 'e',
  ا: 'a',
  آ: 'a',
  ب: 'b',
  ک: 'k',
  ك: 'k',
  ه: 'h',
  ئ: '',
  ء: '',
  'ـ': '',
};

// 2) Leetspeak: primary map + alternate map (ambiguous digits are tested BOTH ways)
const LEET_A: Record<string, string> = {
  '0': 'o',
  '4': 'a',
  '@': 'a',
  '3': 'e',
  '€': 'e',
  '1': 'i',
  '!': 'i',
  '|': 'i',
  '5': 's',
  $: 's',
  '7': 't',
  '8': 'b',
  '6': 'g',
  '9': 'g',
};

const LEET_B: Record<string, string> = {
  '0': 'o',
  '4': 'a',
  '@': 'a',
  '3': 'e',
  '€': 'e',
  '1': 'l',
  '!': 'i',
  '|': 'l',
  '5': 's',
  $: 's',
  '7': 't',
  '8': 'b',
  '6': 'b',
  '9': 'q',
};

// 3) Broad regex families (applied to letters-only, repeat-collapsed text)
const ROYA_RE = /^r[ou][uoiw]?[yij]?[ae]h?$/;
const ABUBAKR_RE = /^[aeiou][bp][aeiou]*[bp]?[aeiou]*[kqc]h?[aeiou]*r$/;

// 4) Fuzzy: vowel-aware weighted Levenshtein (vowel swaps are cheap, consonant changes are expensive)
const V = new Set('aeiouyw');
const subCost = (a: string, b: string): number =>
  a === b ? 0 : V.has(a) && V.has(b) ? 0.3 : 1;
const indelCost = (c: string): number => (V.has(c) ? 0.4 : 1);

function wLev(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const d: number[][] = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0));
  for (let i = 1; i <= m; i++) d[i][0] = d[i - 1][0] + indelCost(a[i - 1]);
  for (let j = 1; j <= n; j++) d[0][j] = d[0][j - 1] + indelCost(b[j - 1]);
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      d[i][j] = Math.min(
        d[i - 1][j] + indelCost(a[i - 1]),
        d[i][j - 1] + indelCost(b[j - 1]),
        d[i - 1][j - 1] + subCost(a[i - 1], b[j - 1])
      );
    }
  }
  return d[m][n];
}

const similarity = (a: string, b: string): number =>
  1 - wLev(a, b) / Math.max(a.length, b.length);

const ROYA_TARGETS = ['roya'];
const ABU_TARGETS = ['abubakr', 'abubakar', 'abubaker', 'abubakir'];
const FUZZY_MIN = 0.82;

const normalizeBase = (s: string): string =>
  String(s || '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f\u200B-\u200F\u202A-\u202E\u2060\uFEFF\u064B-\u065F]/g, '')
    .toLowerCase()
    .split('')
    .map((ch) => (FOLD[ch] !== undefined ? FOLD[ch] : ch))
    .join('');

const leet = (s: string, map: Record<string, string>): string =>
  s
    .split('')
    .map((ch) => map[ch] || ch)
    .join('');

const collapse = (s: string): string => s.replace(/(.)\1+/g, '$1');

function hit(candidate: string): boolean {
  const c = collapse(candidate);
  if (c.length < 3) return false;
  if (ROYA_RE.test(c) || ABUBAKR_RE.test(c)) return true;
  if (ROYA_TARGETS.some((t) => similarity(c, t) >= FUZZY_MIN)) return true;
  if (ABU_TARGETS.some((t) => similarity(c, t) >= FUZZY_MIN)) return true;
  return false;
}

export function isBlockedStudentName(input: string): boolean {
  const base = normalizeBase(input);
  if (!base.trim()) return false;
  for (const map of [LEET_A, LEET_B]) {
    const text = leet(base, map);
    const tokens = text
      .replace(/[^a-z]+/g, ' ')
      .trim()
      .split(' ')
      .filter(Boolean);
    for (let i = 0; i < tokens.length; i++) {
      let joined = '';
      for (let j = i; j < tokens.length; j++) {
        joined += tokens[j];
        if (hit(joined)) return true;
      }
    }
    const squashed = tokens.join('');
    if (hit(squashed)) return true;
    for (let k = 3; k < squashed.length - 2; k++) {
      if (hit(squashed.slice(0, k)) && hit(squashed.slice(k))) return true;
    }
  }
  return false;
}
