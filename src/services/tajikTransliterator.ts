import { AppLanguage } from '../types/music';

const PERSIAN_MAP_TJ: Record<string, string> = {
  'آ': 'о', 'ا': 'а', 'أ': 'а', 'إ': 'и', 'ئ': 'й',
  'ب': 'б', 'پ': 'п', 'т': 'т', 'ت': 'т', 'ث': 'с',
  'ج': 'ҷ', 'چ': 'ч', 'ح': 'ҳ', 'خ': 'х',
  'د': 'д', 'ذ': 'з', 'ر': 'р', 'ز': 'з',
  'ژ': 'ж', 'س': 'с', 'ش': 'ш', 'ص': 'с',
  'ض': 'з', 'ط': 'т', 'ظ': 'з', 'ع': 'ъ',
  'غ': 'ғ', 'ف': 'ф', 'ق': 'қ', 'ک': 'к',
  'ك': 'к', 'گ': 'г', 'ل': 'л', 'م': 'м',
  'ن': 'н', 'و': 'в', 'ه': 'ҳ', 'ة': 'а',
  'ی': 'ӣ', 'ي': 'ӣ', 'ى': 'ӣ', 'ء': 'ъ',
};

const PERSIAN_MAP_RU: Record<string, string> = {
  ...PERSIAN_MAP_TJ,
  'ج': 'дж',
  'ح': 'х',
  'ҳ': 'х',
  'ع': '',
  'غ': 'г',
  'ق': 'к',
  'ه': 'х',
  'ی': 'и',
  'ي': 'и',
  'ى': 'и',
  'ء': '',
};

const PERSIAN_MAP_EN: Record<string, string> = {
  'آ': 'aa', 'ا': 'a', 'أ': 'a', 'إ': 'e', 'ئ': 'y',
  'ب': 'b', 'پ': 'p', 'ت': 't', 'ث': 's',
  'ج': 'j', 'چ': 'ch', 'ح': 'h', 'خ': 'kh',
  'د': 'd', 'ذ': 'z', 'ر': 'r', 'ز': 'z',
  'ژ': 'zh', 'س': 's', 'ش': 'sh', 'ص': 's',
  'ض': 'z', 'ط': 't', 'ظ': 'z', 'ع': "'",
  'غ': 'gh', 'ف': 'f', 'ق': 'gh', 'ک': 'k',
  'ك': 'k', 'گ': 'g', 'ل': 'l', 'م': 'm',
  'ن': 'n', 'و': 'v', 'ه': 'h', 'ة': 'a',
  'ی': 'i', 'ي': 'i', 'ى': 'i', 'ء': "'",
};

const RUSSIAN_TO_TJ: Record<string, string> = {
  'ы': 'и', 'Ы': 'И',
  'э': 'е', 'Э': 'Е',
  'ц': 'тс', 'Ц': 'Тс',
  'щ': 'шч', 'Щ': 'Шч',
  'ё': 'йо', 'Ё': 'Йо',
  'ь': '', 'Ь': '',
};

const RUSSIAN_TO_EN: Record<string, string> = {
  'а': 'a', 'б': 'b', 'в': 'v', 'г': 'g', 'д': 'd', 'е': 'e', 'ё': 'yo',
  'ж': 'zh', 'з': 'z', 'и': 'i', 'й': 'y', 'к': 'k', 'л': 'l', 'м': 'm',
  'н': 'n', 'о': 'o', 'п': 'p', 'р': 'r', 'с': 's', 'т': 't', 'у': 'u',
  'ф': 'f', 'х': 'kh', 'ц': 'ts', 'ч': 'ch', 'ш': 'sh', 'щ': 'shch',
  'ъ': '', 'ы': 'y', 'ь': '', 'э': 'e', 'ю': 'yu', 'я': 'ya',
  'ӣ': 'i', 'ӯ': 'u', 'қ': 'q', 'ғ': 'gh', 'ҳ': 'h', 'ҷ': 'j',
  'ў': 'o', 'і': 'i', 'ї': 'yi', 'є': 'ye', 'ґ': 'g',
};

const TAJIK_TO_RU: Record<string, string> = {
  'ӣ': 'и', 'Ӣ': 'И',
  'ӯ': 'у', 'Ӯ': 'У',
  'қ': 'к', 'Қ': 'К',
  'ғ': 'г', 'Ғ': 'Г',
  'ҳ': 'х', 'Ҳ': 'Х',
  'ҷ': 'дж', 'Ҷ': 'Дж',
};

const COMMON_ENGLISH_TJ: Record<string, string> = {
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
const PERSIAN_DISTINCT_CHARS = /[پچژگک]/;
const PERSIAN_VOCAB_REGEX =
  /(?:^|[\s،.!?])(من|تو|عشق|عاشق|دل|دلم|شب|باران|بارون|چشم|چشمت|دوست|دارم|است|هست|هستم|می‌|میشم|نرو|بیا|بگو|همه|جان|غم|یار|خداحافظ|اینجا|اونجا|تنها|زندگی|نفس|گریه|خدا|چرا|کجا|بدون|وقتی|که|را)(?=[\s،.!?]|$)/;
const IRANIAN_META_REGEX =
  /\b(persian|iran|iranian|farsi|tehran|shiraz|shajarian|moein|ebi|googoosh|hayedeh|mahasti|siavash|ghomayshi|shadmehr|aghili|mohsen yeganeh|chavoshi|ebrahimzadeh|reza sadeghi|tataloo|tohi|sasy|macan band|behnam bani|dariush|homayoun|ghorbani|sirvan|xaniar|farzad farzin|babak jahanbakhsh|aron afshar|alireza talischi|masoud sadeghloo|majid kharatha|satin|shayea|ho3ein|yas)\b/i;
const FINGLISH_PERSIAN_REGEX =
  /\b(delam|ashegh|ashegham|eshgh|baroon|cheshmat|dooset daram|dostet daram|emshab|zendegi|zendegim|khaterat|mikham|nadaram|asheghane|bemon|naro|biya|khoda|hame chi)\b/i;

export function isPersianOrIranianSong(
  text: string,
  meta?: { title?: string; artist?: string; album?: string },
  detectedSourceLang?: string
): boolean {
  if (detectedSourceLang === 'fa') return true;

  const combinedMeta = `${meta?.title ?? ''} ${meta?.artist ?? ''} ${meta?.album ?? ''}`;
  if (PERSIAN_DISTINCT_CHARS.test(text) || PERSIAN_DISTINCT_CHARS.test(combinedMeta)) {
    return true;
  }
  if (PERSIAN_VOCAB_REGEX.test(text) || PERSIAN_VOCAB_REGEX.test(combinedMeta)) {
    return true;
  }
  if (IRANIAN_META_REGEX.test(combinedMeta) || FINGLISH_PERSIAN_REGEX.test(text)) {
    return true;
  }
  return false;
}

type LatinStyle = 'english' | 'french' | 'portuguese' | 'spanish' | 'turkish';

function detectLatinStyle(sample: string, sourceLang?: string): LatinStyle {
  if (sourceLang === 'pt' || /[ãõ]/i.test(sample)) return 'portuguese';
  if (sourceLang === 'es' || /[ñ¿¡]/i.test(sample)) return 'spanish';
  if (sourceLang === 'tr' || /[şğış]/i.test(sample)) return 'turkish';
  if (
    sourceLang === 'fr' ||
    /[çœêàâûù]/i.test(sample) ||
    /\b(je|tu|nous|vous|avec|pour|dans|mon|amour|cœur|nuit|tout|j'ai|t'aime|c'est)\b/i.test(sample)
  ) {
    return 'french';
  }
  if (
    /\b(não|eu|você|meu|amor|coração|saudade|pra|com|que|tudo|vida|olhos|gente)\b/i.test(sample)
  ) {
    return 'portuguese';
  }
  if (
    /\b(yo|tú|amor|corazón|noche|contigo|quiero|vida|para|siempre|beso)\b/i.test(sample)
  ) {
    return 'spanish';
  }
  if (/[üö]/i.test(sample) && /\b(sen|ben|aşk|göz|gece|sev|çok|bir)\b/i.test(sample)) {
    return 'turkish';
  }
  return 'english';
}

function transliterateEnglishWordToCyrillic(word: string, forRussian: boolean): string {
  const hChar = forRussian ? 'х' : 'ҳ';
  const jChar = forRussian ? 'дж' : 'ҷ';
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
    if (rem.startsWith('gh')) { out += forRussian ? 'г' : 'ғ'; i += 2; continue; }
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
      f: 'ф', g: 'eiy'.includes(next) ? jChar : 'г',
      h: hChar, i: 'и', j: jChar, k: 'к', l: 'л', m: 'м',
      n: 'н', o: 'о', p: 'п', q: forRussian ? 'к' : 'қ', r: 'р', s: 'с',
      t: 'т', u: 'у', v: 'в', w: 'в', x: 'кс',
      y: i === word.length - 1 ? (forRussian ? 'и' : 'ӣ') : 'й', z: 'з', "'": '',
    };
    out += map[ch] ?? ch;
    i++;
  }
  return out;
}

function transliterateLatinStyledWordToCyrillic(
  word: string,
  style: LatinStyle,
  forRussian: boolean
): string {
  if (style === 'english') {
    const mappedEn = COMMON_ENGLISH_TJ[word];
    if (mappedEn) {
      return forRussian ? mappedEn.replace(/ҳ/g, 'х').replace(/ҷ/g, 'дж').replace(/ӣ/g, 'и') : mappedEn;
    }
    return transliterateEnglishWordToCyrillic(word, forRussian);
  }

  let out = '';
  let i = 0;
  const hChar = forRussian ? 'х' : 'ҳ';
  const jChar = style === 'spanish' ? 'х' : 'ж';

  while (i < word.length) {
    const rem = word.slice(i);
    if (style === 'french') {
      if (rem.startsWith('eau')) { out += 'о'; i += 3; continue; }
      if (rem.startsWith('ou')) { out += 'у'; i += 2; continue; }
      if (rem.startsWith('oi')) { out += 'уа'; i += 2; continue; }
      if (rem.startsWith('ch')) { out += 'ш'; i += 2; continue; }
      if (rem.startsWith('gn')) { out += 'нь'; i += 2; continue; }
      if (rem.startsWith('qu')) { out += 'к'; i += 2; continue; }
      if (rem.startsWith('au')) { out += 'о'; i += 2; continue; }
      if (rem.startsWith('ai') || rem.startsWith('ei')) { out += 'э'; i += 2; continue; }
    } else if (style === 'portuguese') {
      if (rem.startsWith('ões')) { out += 'ойнш'; i += 3; continue; }
      if (rem.startsWith('ão')) { out += 'аун'; i += 2; continue; }
      if (rem.startsWith('lh')) { out += 'ль'; i += 2; continue; }
      if (rem.startsWith('nh')) { out += 'нь'; i += 2; continue; }
      if (rem.startsWith('ch')) { out += 'ш'; i += 2; continue; }
      if (rem.startsWith('qu')) { out += 'к'; i += 2; continue; }
    } else if (style === 'spanish') {
      if (rem.startsWith('ll')) { out += 'й'; i += 2; continue; }
      if (rem.startsWith('ch')) { out += 'ч'; i += 2; continue; }
      if (rem.startsWith('qu')) { out += 'к'; i += 2; continue; }
      if (rem.startsWith('gu') && 'ei'.includes(word[i + 2] ?? '')) { out += 'г'; i += 2; continue; }
    }

    const ch = word[i];
    const next = word[i + 1] ?? '';
    const map: Record<string, string> = {
      a: 'а', á: 'а', à: 'а', â: 'а', ã: 'ан', ä: 'э',
      b: 'б',
      c: style === 'turkish' ? (forRussian ? 'дж' : 'ҷ') : 'eiyéèêí'.includes(next) ? 'с' : 'к',
      ç: style === 'turkish' ? 'ч' : 'с',
      d: 'д',
      e: style === 'french' && i === word.length - 1 && word.length > 2 ? '' : 'е',
      é: 'е', è: 'э', ê: 'э', ë: 'е',
      f: 'ф',
      g: 'eiyéèêí'.includes(next) ? 'ж' : 'г',
      ğ: '',
      h: style === 'turkish' ? hChar : '',
      i: 'и', í: 'и', î: 'и', ï: 'и', ı: 'и',
      j: jChar,
      k: 'к', l: 'л', m: 'м', n: 'н', ñ: 'нь',
      o: 'о', ó: 'о', ô: 'о', õ: 'он', ö: 'ё',
      p: 'п', q: 'к', r: 'р',
      s: style === 'french' && i === word.length - 1 && word.length > 2 ? '' : 'с',
      ş: 'ш',
      t: style === 'french' && i === word.length - 1 && word.length > 2 ? '' : 'т',
      u: style === 'french' ? 'ю' : 'у', ú: 'у', û: 'ю', ü: 'ю',
      v: 'в', w: 'в', x: style === 'portuguese' ? 'ш' : 'кс',
      y: 'й', z: 'з', "'": '',
    };
    out += map[ch] ?? ch;
    i++;
  }
  return out;
}

function transliterateLatinStyledWordToEnglishPhonetic(
  word: string,
  style: LatinStyle
): string {
  if (style === 'english') return word;

  let out = '';
  let i = 0;

  while (i < word.length) {
    const rem = word.slice(i);
    if (style === 'french') {
      if (rem.startsWith('eau') || rem.startsWith('au')) {
        out += 'o';
        i += rem.startsWith('eau') ? 3 : 2;
        continue;
      }
      if (rem.startsWith('ou')) { out += 'oo'; i += 2; continue; }
      if (rem.startsWith('oi')) { out += 'wa'; i += 2; continue; }
      if (rem.startsWith('ch')) { out += 'sh'; i += 2; continue; }
      if (rem.startsWith('gn')) { out += 'ny'; i += 2; continue; }
      if (rem.startsWith('qu')) { out += 'k'; i += 2; continue; }
      if (rem.startsWith('ai') || rem.startsWith('ei')) { out += 'e'; i += 2; continue; }
      if (rem.startsWith('œu') || rem.startsWith('eu')) { out += 'uh'; i += 2; continue; }
    } else if (style === 'portuguese') {
      if (rem.startsWith('ões')) { out += 'oynsh'; i += 3; continue; }
      if (rem.startsWith('ão')) { out += 'own'; i += 2; continue; }
      if (rem.startsWith('lh')) { out += 'ly'; i += 2; continue; }
      if (rem.startsWith('nh')) { out += 'ny'; i += 2; continue; }
      if (rem.startsWith('ch')) { out += 'sh'; i += 2; continue; }
      if (rem.startsWith('qu')) { out += 'k'; i += 2; continue; }
      if (rem.startsWith('ou')) { out += 'oh'; i += 2; continue; }
    } else if (style === 'spanish') {
      if (rem.startsWith('ll')) { out += 'y'; i += 2; continue; }
      if (rem.startsWith('ch')) { out += 'ch'; i += 2; continue; }
      if (rem.startsWith('qu')) { out += 'k'; i += 2; continue; }
      if (rem.startsWith('gu') && 'ei'.includes(word[i + 2] ?? '')) { out += 'g'; i += 2; continue; }
    }

    const ch = word[i];
    const next = word[i + 1] ?? '';
    const map: Record<string, string> = {
      a: 'a', á: 'ah', à: 'ah', â: 'ah', ã: 'an', ä: 'eh',
      b: 'b',
      c: style === 'turkish' ? 'j' : 'eiyéèêí'.includes(next) ? 's' : 'k',
      ç: style === 'turkish' ? 'ch' : 's',
      d: style === 'portuguese' && 'eiéí'.includes(next) ? 'j' : 'd',
      e: style === 'french' && i === word.length - 1 && word.length > 2 ? '' : 'e',
      é: 'ay', è: 'eh', ê: 'eh', ë: 'e',
      f: 'f',
      g: 'eiyéèêí'.includes(next) ? 'zh' : 'g',
      ğ: '',
      h: style === 'turkish' ? 'h' : '',
      i: 'ee', í: 'ee', î: 'ee', ï: 'ee', ı: 'uh',
      j: style === 'spanish' ? 'h' : 'zh',
      k: 'k', l: 'l', m: 'm', n: 'n', ñ: 'ny',
      o: 'o', ó: 'oh', ô: 'oh', õ: 'on', ö: 'oe',
      p: 'p', q: 'k', r: 'r',
      s: style === 'french' && i === word.length - 1 && word.length > 2 ? '' : 's',
      ş: 'sh',
      t:
        style === 'french' && i === word.length - 1 && word.length > 2
          ? ''
          : style === 'portuguese' && 'eiéí'.includes(next)
          ? 'ch'
          : 't',
      u: style === 'french' ? 'oo' : 'oo', ú: 'oo', û: 'oo', ü: 'yu',
      v: 'v', w: 'v', x: style === 'portuguese' ? 'sh' : 'ks',
      y: 'y', z: 'z', "'": ' ',
    };
    out += map[ch] ?? ch;
    i++;
  }
  return out.replace(/\s+/g, ' ').trim();
}

function transliterateArabicScript(
  input: string,
  mode: 'TJ' | 'RU' | 'EN'
): string {
  const cleaned = input.replace(/[\u064B-\u065F\u0670\u200C\u200D]/g, '');
  const table =
    mode === 'TJ' ? PERSIAN_MAP_TJ : mode === 'RU' ? PERSIAN_MAP_RU : PERSIAN_MAP_EN;
  const converted = Array.from(cleaned)
    .map((ch, idx, arr) => {
      if (ch === 'و') {
        const prev = arr[idx - 1] ?? ' ';
        const next = arr[idx + 1] ?? ' ';
        if (prev === ' ' || /[،.!?;:\n]/.test(prev)) return mode === 'EN' ? 'v' : 'в';
        if (/[اآوی]/.test(next)) return mode === 'EN' ? 'v' : 'в';
        return mode === 'EN' ? 'oo' : mode === 'RU' ? 'у' : 'ӯ';
      }
      if (ch === 'ه' && (idx + 1 >= arr.length || /[\s،.!?]/.test(arr[idx + 1]))) {
        return mode === 'EN' ? 'eh' : 'а';
      }
      if (ch === 'ا' && idx === 0) return mode === 'EN' ? 'a' : 'а';
      return table[ch] ?? ch;
    })
    .join('');

  if (mode === 'EN') {
    return converted.replace(/[\u0600-\u06FF\u0400-\u04FF]/g, '').replace(/\s+/g, ' ').trim();
  }
  return converted;
}

export function toTajikCyrillic(input: string, sourceLang?: string): string {
  const trimmed = input.trim();
  if (!trimmed) return '';
  if (TAJIK_CHARS.test(trimmed)) return trimmed;

  if (/[\u0600-\u06FF]/.test(trimmed)) {
    return transliterateArabicScript(trimmed, 'TJ');
  }

  if (/[\u0400-\u04FF]/.test(trimmed) && !/[A-Za-z]/.test(trimmed)) {
    return Array.from(trimmed).map((c) => RUSSIAN_TO_TJ[c] ?? c).join('');
  }

  const style = detectLatinStyle(trimmed, sourceLang);
  return trimmed.replace(/[A-Za-zÀ-ÖØ-öø-ÿğşıİĞŞ']+/g, (word) => {
    const lower = word.toLowerCase();
    const mapped = transliterateLatinStyledWordToCyrillic(lower, style, false);
    if (word[0] && word[0] === word[0].toUpperCase() && mapped.length > 0) {
      return mapped[0].toUpperCase() + mapped.slice(1);
    }
    return mapped;
  });
}

export function toRussianCyrillic(input: string, sourceLang?: string): string {
  const trimmed = input.trim();
  if (!trimmed) return '';

  if (/[\u0600-\u06FF]/.test(trimmed)) {
    return transliterateArabicScript(trimmed, 'RU');
  }

  if (/[\u0400-\u04FF]/.test(trimmed) && !/[A-Za-zÀ-ÖØ-öø-ÿğşıİĞŞ]/.test(trimmed)) {
    if (TAJIK_CHARS.test(trimmed)) {
      return Array.from(trimmed).map((c) => TAJIK_TO_RU[c] ?? c).join('');
    }
    return '';
  }

  const style = detectLatinStyle(trimmed, sourceLang);
  return trimmed
    .replace(/[A-Za-zÀ-ÖØ-öø-ÿğşıİĞŞ']+/g, (word) => {
      const lower = word.toLowerCase();
      const mapped = transliterateLatinStyledWordToCyrillic(lower, style, true);
      if (word[0] && word[0] === word[0].toUpperCase() && mapped.length > 0) {
        return mapped[0].toUpperCase() + mapped.slice(1);
      }
      return mapped;
    })
    .replace(/[ӣӢӯӮқҚғҒҳҲҷҶ]/g, (c) => TAJIK_TO_RU[c] ?? '');
}

export function toEnglishReading(input: string, sourceLang?: string): string {
  const trimmed = input.trim();
  if (!trimmed) return '';

  if (/[\u0600-\u06FF]/.test(trimmed)) {
    return transliterateArabicScript(trimmed, 'EN');
  }

  if (/[\u0400-\u04FF]/.test(trimmed)) {
    const chars = Array.from(trimmed);
    const out = chars
      .map((ch, idx) => {
        const lower = ch.toLowerCase();
        if (lower === 'е') {
          const prev = chars[idx - 1] ?? '';
          const atStartOrVowel =
            !prev || /[\s.,!?;:\-"'()аеёиоуыэюяӣӯ]/i.test(prev);
          const rep = atStartOrVowel ? 'ye' : 'e';
          return ch !== lower ? rep[0].toUpperCase() + rep.slice(1) : rep;
        }
        const mapped = RUSSIAN_TO_EN[lower];
        if (mapped === undefined) {
          return /[\u0400-\u04FF]/.test(ch) ? '' : ch;
        }
        if (ch !== lower && mapped.length > 0) {
          return mapped[0].toUpperCase() + mapped.slice(1);
        }
        return mapped;
      })
      .join('');
    return out.replace(/[\u0400-\u04FF]/g, '').replace(/\s+/g, ' ').trim();
  }

  const style = detectLatinStyle(trimmed, sourceLang);
  if (style !== 'english' || (sourceLang && sourceLang !== 'en')) {
    const effectiveStyle = style === 'english' ? 'french' : style;
    const phonetic = trimmed.replace(/[A-Za-zÀ-ÖØ-öø-ÿğşıİĞŞœŒ']+/g, (word) => {
      const lower = word.toLowerCase();
      const mapped = transliterateLatinStyledWordToEnglishPhonetic(lower, effectiveStyle);
      if (word[0] && word[0] === word[0].toUpperCase() && mapped.length > 0) {
        return mapped[0].toUpperCase() + mapped.slice(1);
      }
      return mapped;
    });
    return phonetic.replace(/\s+/g, ' ').trim();
  }

  return '';
}

export function transliterateForTarget(
  line: string,
  targetLang: AppLanguage,
  isPersianSong: boolean,
  detectedSourceLang?: string,
  romanizedFromApi?: string
): string {
  const trimmed = line.trim();
  if (!trimmed) return '';

  // Rule 1: Persian/Iranian song + Tajik target -> NO transliteration ("тарзи хондан")
  if (targetLang === 'TJ' && isPersianSong) {
    return '';
  }

  if (targetLang === 'TJ') {
    if (TAJIK_CHARS.test(trimmed)) return '';
    return toTajikCyrillic(trimmed, detectedSourceLang);
  }

  if (targetLang === 'RU') {
    return toRussianCyrillic(trimmed, detectedSourceLang);
  }

  // targetLang === 'EN': ALWAYS Latin/English phonetic reading — NEVER Tajik/Russian Cyrillic or Arabic script
  const cleanRomanized = romanizedFromApi?.trim() ?? '';
  if (
    cleanRomanized &&
    cleanRomanized.toLowerCase() !== trimmed.toLowerCase() &&
    /[A-Za-z]/.test(cleanRomanized) &&
    !/[\u0600-\u06FF\u0400-\u04FF]/.test(cleanRomanized)
  ) {
    return cleanRomanized;
  }

  return toEnglishReading(trimmed, detectedSourceLang)
    .replace(/[\u0400-\u04FF\u0600-\u06FF]/g, '')
    .trim();
}
