const PERSIAN_MAP: Record<string, string> = {
  'آ': 'о', 'ا': 'а', 'أ': 'а', 'إ': 'и', 'ئ': 'й',
  'ب': 'б', 'پ': 'п', 'т': 'т', 'ت': 'т', 'ث': 'с',
  'ج': 'ҷ', 'چ': 'ч', 'ح': 'ҳ', 'خ': 'х',
  'د': 'д', 'ذ': 'з', 'ر': 'р', 'ز': 'з',
  'ژ': 'ж', 'س': 'с', 'ش': 'ш', 'ص': 'с',
  'ض': 'з', 'ط': 'т', 'ظ': 'з', 'ع': 'ъ',
  'غ': 'ғ', 'ف': 'ф', 'ق': 'қ', 'ک': 'к',
  'ك': 'к', 'گ': 'г', 'ل': 'л', 'م': 'м',
  'н': 'н', 'ن': 'н', 'و': 'в', 'ه': 'ҳ', 'ة': 'а',
  'ی': 'ӣ', 'ي': 'ӣ', 'ى': 'ӣ', 'ء': 'ъ',
};

const RUSSIAN_MAP: Record<string, string> = {
  'ы': 'и', 'Ы': 'И',
  'э': 'е', 'Э': 'Е',
  'ц': 'тс', 'Ц': 'Тс',
  'щ': 'шч', 'Щ': 'Шч',
  'ё': 'йо', 'Ё': 'Йо',
  'ь': '', 'Ь': '',
};

const COMMON_ENGLISH: Record<string, string> = {
  the: 'зе', and: 'энд', you: 'йу', your: 'йор', "you're": 'йуэр',
  love: 'лав', heart: 'ҳарт', night: 'найт', light: 'лайт',
  life: 'лайф', time: 'тайм', sky: 'скай', eyes: 'айз',
  my: 'май', me: 'ми', we: 'ви', our: 'ауэр', us: 'ас',
  are: 'ар', is: 'из', was: 'воз', were: 'вэр', am: 'эм',
  have: 'ҳэв', has: 'ҳэз', had: 'ҳэд', will: 'вил', can: 'кэн',
  know: 'ноу', feel: 'фил', away: 'эвэй', stay: 'стэй',
  dream: 'дрим', dreams: 'дримз', fire: 'файэр', rain: 'рэйн',
  star: 'стар', stars: 'старз', moon: 'мун', sun: 'сан',
  soul: 'соул', home: 'ҳоум', alone: 'элоун', one: 'ван',
  world: 'вөрлд', song: 'сонг', music: 'мюзик', dance: 'дэнс',
  never: 'нэвэр', always: 'олвэйз', forever: 'форэвэр',
  through: 'сру', right: 'райт', tonight: 'тунайт', today: 'тудэй',
  with: 'виз', without: 'визаут', for: 'фор', from: 'фром',
  this: 'зис', that: 'зэт', what: 'вот', when: 'вен',
  where: 'вэр', who: 'ҳу', why: 'вай', how: 'ҳау',
  all: 'ол', baby: 'бэйби', shine: 'шайн', fly: 'флай',
  here: 'ҳиэр', there: 'зэр', i: 'ай', "i'm": 'айм', "don't": 'доунт',
  "can't": 'кэнт', "won't": 'воунт', like: 'лайк', see: 'си',
  say: 'сэй', go: 'гоу', come: 'кам', back: 'бэк', down: 'даун',
};

const TAJIK_CHARS = /[ӣӢӯӮқҚғҒҳҲҷҶ]/;

function transliterateEnglishWord(word: string): string {
  let out = '';
  let i = 0;
  while (i < word.length) {
    const rem = word.slice(i);
    if (rem.startsWith('tion')) { out += 'шн'; i += 4; continue; }
    if (rem.startsWith('sion')) { out += 'жн'; i += 4; continue; }
    if (rem.startsWith('igh')) { out += 'ай'; i += 3; continue; }
    if (rem.startsWith('sh')) { out += 'ш'; i += 2; continue; }
    if (rem.startsWith('ch')) { out += 'ч'; i += 2; continue; }
    if (rem.startsWith('th')) { out += 'з'; i += 2; continue; }
    if (rem.startsWith('zh')) { out += 'ж'; i += 2; continue; }
    if (rem.startsWith('kh')) { out += 'х'; i += 2; continue; }
    if (rem.startsWith('gh')) { out += 'ғ'; i += 2; continue; }
    if (rem.startsWith('ph')) { out += 'ф'; i += 2; continue; }
    if (rem.startsWith('qu')) { out += 'кв'; i += 2; continue; }
    if (rem.startsWith('ng')) { out += 'нг'; i += 2; continue; }
    if (rem.startsWith('oo')) { out += 'у'; i += 2; continue; }
    if (rem.startsWith('ee') || rem.startsWith('ea')) { out += 'и'; i += 2; continue; }
    if (rem.startsWith('ou') || rem.startsWith('ow')) { out += 'ау'; i += 2; continue; }
    if (rem.startsWith('ai') || rem.startsWith('ay')) { out += 'эй'; i += 2; continue; }
    if (rem.startsWith('oi') || rem.startsWith('oy')) { out += 'ой'; i += 2; continue; }

    const ch = word[i];
    const next = word[i + 1] ?? '';
    const map: Record<string, string> = {
      a: 'а', b: 'б', c: 'eiy'.includes(next) ? 'с' : 'к',
      d: 'д', e: i === word.length - 1 && word.length > 2 ? '' : 'е',
      f: 'ф', g: 'eiy'.includes(next) ? 'ҷ' : 'г',
      h: 'ҳ', i: 'и', j: 'ҷ', k: 'к', l: 'л', m: 'м',
      n: 'н', o: 'о', p: 'п', q: 'қ', r: 'р', s: 'с',
      t: 'т', u: 'у', v: 'в', w: 'в', x: 'кс',
      y: i === word.length - 1 ? 'ӣ' : 'й', z: 'з', "'": '',
    };
    out += map[ch] ?? ch;
    i++;
  }
  return out;
}

export function toTajikCyrillic(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) return '';
  if (TAJIK_CHARS.test(trimmed)) return trimmed;

  if (/[\u0600-\u06FF]/.test(trimmed)) {
    return Array.from(trimmed)
      .map((ch, idx, arr) => {
        if (ch === 'و') {
          const prev = arr[idx - 1] ?? ' ';
          const next = arr[idx + 1] ?? ' ';
          if (prev === ' ' || /[،.!?;:\n]/.test(prev)) return 'в';
          if (/[اآوی]/.test(next)) return 'в';
          return 'ӯ';
        }
        if (ch === 'ه' && (idx + 1 >= arr.length || /[\s،.!?]/.test(arr[idx + 1]))) return 'а';
        if (ch === 'ا' && idx === 0) return 'а';
        return PERSIAN_MAP[ch] ?? ch;
      })
      .join('');
  }

  if (/[\u0400-\u04FF]/.test(trimmed) && !/[A-Za-z]/.test(trimmed)) {
    return Array.from(trimmed).map((c) => RUSSIAN_MAP[c] ?? c).join('');
  }

  return trimmed.replace(/[A-Za-z']+/g, (word) => {
    const lower = word.toLowerCase();
    const mapped = COMMON_ENGLISH[lower] ?? transliterateEnglishWord(lower);
    if (word[0] === word[0].toUpperCase() && mapped.length > 0) {
      return mapped[0].toUpperCase() + mapped.slice(1);
    }
    return mapped;
  });
}
