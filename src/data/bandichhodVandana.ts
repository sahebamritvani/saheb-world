import { devanagariToGurmukhi } from '../services/transliteration';
import {
  devanagariToRoman,
  sanitizeEnglishSacredText,
  sanitizePunjabiSacredText,
  stripSmartPasteTags,
} from '../utils/textSanitizer';

export const BANDICHHOD_VANDANA_ID = '1_vani_0_1';

export interface VandanaStanza {
  id: string;
  type: 'vandana';
  lines: {
    hi: string[];
    pb: string[];
    en: string[];
  };
  bhavarth: {
    hi: string;
    pb: string;
    en: string;
  };
}

export const BANDICHHOD_VANDANA_TITLE = {
  hi: 'बंदीछोड़ सतगुरु कबीर साहेब वंदना',
  pb: 'ਬੰਦੀਛੋੜ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਵੰਦਨਾ',
  en: 'Bandichhod Satguru Kabir Saheb Vandana',
} as const;

export const BANDICHHOD_VANDANA_JEEVAN_SANDESH = {
  hi: 'सच्ची वंदना केवल शब्द दोहराना नहीं, बल्कि अपने स्वभाव से निंदा व अभिमान हटाकर कथनी और करनी को एक बनाना है।',
  pb: 'ਸੱਚੀ ਵੰਦਨਾ ਕੇਵਲ ਸ਼ਬਦ ਦੁਹਰਾਉਣਾ ਨਹੀਂ, ਸਗੋਂ ਆਪਣੇ ਸੁਭਾਅ ਵਿੱਚੋਂ ਨਿੰਦਾ ਤੇ ਅਭਿਮਾਨ ਹਟਾ ਕੇ ਕਥਨੀ ਤੇ ਕਰਨੀ ਨੂੰ ਇੱਕ ਕਰਨਾ ਹੈ।',
  en: 'True prayer is not mere repetition of words, but removing slander and pride from our nature so our words and deeds become one.',
} as const;

export const BANDICHHOD_VANDANA_STANZAS: VandanaStanza[] = [
  {
    id: '1_vani_0_1_v1',
    type: 'vandana',
    lines: {
      hi: [
        'शीश झुकाकर चरणन में, वंदना करें हम बारंबार॥',
        'भवसागर से पार करो तुम, हे बंदीछोड़ सतगुरु तारणहार॥',
      ],
      pb: [
        'ਸ਼ੀਸ਼ ਝੁਕਾਕਰ ਚਰਨਨ ਮੇਂ, ਵੰਦਨਾ ਕਰੇਂ ਹਮ ਬਾਰੰਬਾਰ॥',
        'ਭਵਸਾਗਰ ਸੇ ਪਾਰ ਕਰੋ ਤੁਮ, ਹੇ ਬੰਦੀਛੋੜ ਸਤਗੁਰੂ ਤਾਰਣਹਾਰ॥',
      ],
      en: [
        'Sheesh jhukaakar charanan mein, vandana karein hum baarambaar.',
        'Bhavsaagar se paar karo tum, he Bandichhod Satguru taaranhaar.',
      ],
    },
    bhavarth: {
      hi: 'हम अपने अहंकार को झुकाकर सतगुरु के चरणों में बार-बार वंदना करते हैं। हे जन्म-मरण के बंधन काटने वाले बंदीछोड़ सतगुरु, आप ही हमें इस संसार-सागर से पार उतारने वाले तारणहार हैं।',
      pb: 'ਅਸੀਂ ਆਪਣਾ ਸਿਰ ਝੁਕਾ ਕੇ ਸਤਗੁਰੂ ਦੇ ਚਰਨਾਂ ਵਿੱਚ ਵਾਰ-ਵਾਰ ਵੰਦਨਾ ਕਰਦੇ ਹਾਂ। ਹੇ ਬੰਧਨ ਕੱਟਣ ਵਾਲੇ ਬੰਦੀਛੋੜ ਸਤਗੁਰੂ, ਤੁਸੀਂ ਹੀ ਸਾਨੂੰ ਇਸ ਭਵਸਾਗਰ ਤੋਂ ਪਾਰ ਲਾਉਣ ਵਾਲੇ ਤਾਰਨਹਾਰ ਹੋ।',
      en: 'Bowing our heads at your feet, we offer reverence again and again. O Bandichhod Satguru, breaker of worldly bonds, you alone carry us across this ocean of existence.',
    },
  },
  {
    id: '1_vani_0_1_v2',
    type: 'vandana',
    lines: {
      hi: [
        'मन का सारा भ्रम मिट जाए, ऐसी ज्ञान की ज्योति जगाओ॥',
        'माया-मोह के इस बंधन से, हे साहेब, अब हमें छुड़ाओ॥',
      ],
      pb: [
        'ਮਨ ਕਾ ਸਾਰਾ ਭ੍ਰਮ ਮਿਟ ਜਾਏ, ਐਸੀ ਗਿਆਨ ਕੀ ਜਯੋਤੀ ਜਗਾਓ॥',
        'ਮਾਇਆ-ਮੋਹ ਕੇ ਇਸ ਬੰਧਨ ਸੇ, ਹੇ ਸਾਹੇਬ, ਅਬ ਹਮੇਂ ਛੁਡਾਓ॥',
      ],
      en: [
        'Man ka saara bhram mit jaaye, aisi gyaan ki jyoti jagaao.',
        'Maaya-moh ke is bandhan se, he Saheb, ab humein chhudaao.',
      ],
    },
    bhavarth: {
      hi: 'हमारे मन के भीतर फैला अज्ञान और संशय पूरी तरह समाप्त हो जाए, ऐसा सत्य ज्ञान का प्रकाश हमारे हृदय में जगाइए। हे साहेब, माया और ममता की इन उलझी हुई बेड़ियों से अब हमें मुक्त कीजिए।',
      pb: 'ਸਾਡੇ ਮਨ ਦਾ ਸਾਰਾ ਭਰਮ ਅਤੇ ਅਗਿਆਨ ਮਿਟ ਜਾਵੇ, ਐਸੀ ਸੱਚੇ ਗਿਆਨ ਦੀ ਜੋਤ ਜਗਾਓ। ਹੇ ਸਾਹੇਬ, ਮਾਇਆ ਅਤੇ ਮੋਹ ਦੇ ਇਸ ਬੰਧਨ ਤੋਂ ਹੁਣ ਸਾਨੂੰ ਛੁਡਾਓ।',
      en: 'Kindle within us the light of true discernment so every illusion of the mind dissolves. O Saheb, set us free from this knot of Maya and attachment.',
    },
  },
  {
    id: '1_vani_0_1_v3',
    type: 'vandana',
    lines: {
      hi: [
        'तुम समदर्शी, परम दयालु, शांति का तुम ही आधार॥',
        'शरण तुम्हारी आए सेवक, कर लो साहेब अब स्वीकार॥',
      ],
      pb: [
        'ਤੁਮ ਸਮਦਰਸ਼ੀ, ਪਰਮ ਦਿਆਲੂ, ਸ਼ਾਂਤੀ ਕਾ ਤੁਮ ਹੀ ਆਧਾਰ॥',
        'ਸ਼ਰਣ ਤੁਮ੍ਹਾਰੀ ਆਏ ਸੇਵਕ, ਕਰ ਲੋ ਸਾਹੇਬ ਅਬ ਸਵੀਕਾਰ॥',
      ],
      en: [
        'Tum samdarshi, param dayaalu, shaanti ka tum hi aadhaar.',
        'Sharan tumhaari aaye sevak, kar lo Saheb ab sweekaar.',
      ],
    },
    bhavarth: {
      hi: 'आप सभी जीवों को एक समान दृष्टि से देखने वाले समदर्शी और परम कृपालु हैं; हमारे मन की सच्ची शांति का आधार केवल आप ही हैं। हम सेवक बनकर आपकी शरण में आए हैं—हे साहेब, अब हमें अपनी शरण में स्वीकार कर लीजिए।',
      pb: 'ਤੁਸੀਂ ਸਭ ਨੂੰ ਇੱਕੋ ਨਜ਼ਰ ਨਾਲ ਦੇਖਣ ਵਾਲੇ ਸਮਦਰਸ਼ੀ ਅਤੇ ਪਰਮ ਦਿਆਲੂ ਹੋ; ਸਾਡੀ ਸ਼ਾਂਤੀ ਦਾ ਆਧਾਰ ਕੇਵਲ ਤੁਸੀਂ ਹੀ ਹੋ। ਅਸੀਂ ਸੇਵਕ ਬਣ ਕੇ ਤੁਹਾਡੀ ਸ਼ਰਨ ਆਏ ਹਾਂ—ਹੇ ਸਾਹੇਬ, ਹੁਣ ਸਾਨੂੰ ਸਵੀਕਾਰ ਕਰ ਲਓ।',
      en: 'Equal-eyed toward all and deeply compassionate, you are the sole foundation of our peace. We come as humble servants to your shelter; O Saheb, receive us now.',
    },
  },
  {
    id: '1_vani_0_1_v4',
    type: 'vandana',
    lines: {
      hi: [
        'सत्यनाम का सुमिरन देकर, घट में अमृत रस बरसाओ॥',
        'दया तुम्हारी बनी रहे नित, हृदय में धीरज ठहराओ॥',
      ],
      pb: [
        'ਸਤਯਨਾਮ ਕਾ ਸੁਮਿਰਨ ਦੇਕਰ, ਘਟ ਮੇਂ ਅੰਮ੍ਰਿਤ ਰਸ ਬਰਸਾਓ॥',
        'ਦਇਆ ਤੁਮ੍ਹਾਰੀ ਬਨੀ ਰਹੇ ਨਿਤ, ਹਿਰਦੇ ਮੇਂ ਧੀਰਜ ਠਹਰਾਓ॥',
      ],
      en: [
        'Satyanaam ka sumiran dekar, ghat mein amrit ras barsaao.',
        'Dayaa tumhaari bani rahe nit, hriday mein dheeraj thahraao.',
      ],
    },
    bhavarth: {
      hi: 'हमें सत्यनाम के अखंड सुमिरन की युक्ति देकर हमारे अंतःकरण (घट) में आध्यात्मिक आनंद का अमृत रस बरसाइए। आपकी कृपा हम पर प्रतिदिन बनी रहे और हमारे हृदय में अटल धैर्य व स्थिरता का वास हो।',
      pb: "ਸਾਨੂੰ ਸਤਯਨਾਮ ਦੇ ਸਿਮਰਨ ਦੀ ਦਾਤ ਦੇ ਕੇ ਸਾਡੇ ਹਿਰਦੇ ਵਿੱਚ ਅੰਮ੍ਰਿਤ ਰਸ ਵਰਸਾਓ। ਤੁਹਾਡੀ ਦਇਆ ਸਾਡੇ 'ਤੇ ਨਿੱਤ ਬਣੀ ਰਹੇ ਅਤੇ ਸਾਡੇ ਹਿਰਦੇ ਵਿੱਚ ਧੀਰਜ ਟਿਕਿਆ ਰਹੇ।",
      en: 'Granting us the remembrance of Satyanaam, pour quiet nectar into our hearts. Let your grace stay steady every day, anchoring patience and stillness within us.',
    },
  },
  {
    id: '1_vani_0_1_v5',
    type: 'vandana',
    lines: {
      hi: [
        'निंदा, ईर्ष्या, छल-अभिमान, हमारी वृत्ति से दूर हटाओ॥',
        'कथनी-करनी एक बने अब, ऐसा सीधा पंथ दिखाओ॥',
      ],
      pb: [
        'ਨਿੰਦਾ, ਈਰਖਾ, ਛਲ-ਅਭਿਮਾਨ, ਹਮਾਰੀ ਬਿਰਤੀ ਸੇ ਦੂਰ ਹਟਾਓ॥',
        'ਕਥਨੀ-ਕਰਨੀ ਏਕ ਬਨੇ ਅਬ, ਐਸਾ ਸਿੱਧਾ ਪੰਥ ਦਿਖਾਓ॥',
      ],
      en: [
        'Ninda, eershya, chhal-abhimaan, hamaari vritti se door hataao.',
        'Kathani-karni ek bane ab, aisa seedha panth dikhaao.',
      ],
    },
    bhavarth: {
      hi: 'दूसरों की बुराई (निंदा), जलन, कपट और अहंकार को हमारे स्वभाव और विचार से सदा के लिए दूर कर दीजिए। हम जो कहें वही हमारे आचरण में उतरे—हमारी कथनी और करनी एक हो जाए, हमें ऐसा सरल और सत्य मार्ग दिखाइए।',
      pb: 'ਨਿੰਦਾ, ਈਰਖਾ, ਛਲ ਅਤੇ ਅਭਿਮਾਨ ਨੂੰ ਸਾਡੀ ਬਿਰਤੀ ਤੋਂ ਸਦਾ ਲਈ ਦੂਰ ਹਟਾਓ। ਸਾਡੀ ਕਥਨੀ ਅਤੇ ਕਰਨੀ ਇੱਕ ਹੋ ਜਾਵੇ—ਸਾਨੂੰ ਐਸਾ ਸਿੱਧਾ ਅਤੇ ਸੱਚਾ ਪੰਥ ਦਿਖਾਓ।',
      en: 'Clear away slander, envy, deceit, and pride from our daily nature. Show us that straight and true path where our spoken words and daily actions become one.',
    },
  },
  {
    id: '1_vani_0_1_v6',
    type: 'vandana',
    lines: {
      hi: [
        'शीश झुकाकर चरणन में, वंदना करें हम बारंबार॥',
        'भवसागर से पार करो तुम, हे बंदीछोड़ सतगुरु तारणहार॥',
      ],
      pb: [
        'ਸ਼ੀਸ਼ ਝੁਕਾਕਰ ਚਰਨਨ ਮੇਂ, ਵੰਦਨਾ ਕਰੇਂ ਹਮ ਬਾਰੰਬਾਰ॥',
        'ਭਵਸਾਗਰ ਸੇ ਪਾਰ ਕਰੋ ਤੁਮ, ਹੇ ਬੰਦੀਛੋੜ ਸਤਗੁਰੂ ਤਾਰਣਹਾਰ॥',
      ],
      en: [
        'Sheesh jhukaakar charanan mein, vandana karein hum baarambaar.',
        'Bhavsaagar se paar karo tum, he Bandichhod Satguru taaranhaar.',
      ],
    },
    bhavarth: {
      hi: '(स्थायी टेक — समापन संकल्प): हम पुनः अपना शीश और अहंकार सतगुरु के चरणों में समर्पित करते हुए यही विनती करते हैं कि हे बंदीछोड़ सतगुरु, आपकी कृपा से हमारी यह वंदना और जीवन-यात्रा भवसागर से पार हो।',
      pb: '(ਸਥਾਈ ਟੇਕ — ਸਮਾਪਨ ਸੰਕਲਪ): ਅਸੀਂ ਮੁੜ ਆਪਣਾ ਸੀਸ ਸਤਗੁਰੂ ਦੇ ਚਰਨਾਂ ਵਿੱਚ ਸਮਰਪਿਤ ਕਰਦੇ ਹੋਏ ਇਹੀ ਬੇਨਤੀ ਕਰਦੇ ਹਾਂ ਕਿ ਹੇ ਬੰਦੀਛੋੜ ਸਤਗੁਰੂ, ਤੁਹਾਡੀ ਕਿਰਪਾ ਨਾਲ ਸਾਡੀ ਇਹ ਵੰਦਨਾ ਅਤੇ ਜੀਵਨ-ਯਾਤਰਾ ਭਵਸਾਗਰ ਤੋਂ ਪਾਰ ਹੋਵੇ।',
      en: "(Refrain — Closing Surrender): Bowing our heads once more at the Satguru's feet, we close with this prayer: O Bandichhod Satguru, by your grace may our devotion and life's journey cross this ocean of existence.",
    },
  },
];

export const BANDICHHOD_VANDANA_RECORD: Record<string, unknown> = {
  id: BANDICHHOD_VANDANA_ID,
  slotNumber: 1,
  recordType: 'vani',
  chapterNumber: 0,
  shabadNumber: 1,
  order: 0,
  orderNumber: 0,
  sectionId: 'vandana',
  majorCategoryId: 'vandana',
  compositeKey: `vandana::${BANDICHHOD_VANDANA_TITLE.hi}`,
  title: { ...BANDICHHOD_VANDANA_TITLE },
  subtitle: {
    hi: 'मंगल आरंभ वंदना (६ पद)',
    pb: 'ਮੰਗਲ ਆਰੰਭ ਵੰਦਨਾ (੬ ਪਦ)',
    en: 'Opening Sacred Vandana (6 Stanzas)',
  },
  lines: {
    hi: BANDICHHOD_VANDANA_STANZAS.flatMap((s) => s.lines.hi),
    pb: BANDICHHOD_VANDANA_STANZAS.flatMap((s) => s.lines.pb),
    en: BANDICHHOD_VANDANA_STANZAS.flatMap((s) => s.lines.en),
  },
  bhavarth: { ...BANDICHHOD_VANDANA_STANZAS[0].bhavarth },
  englishTranslation: BANDICHHOD_VANDANA_STANZAS[0].bhavarth.en,
  lifeMessage: { ...BANDICHHOD_VANDANA_JEEVAN_SANDESH },
  contemplation: { ...BANDICHHOD_VANDANA_JEEVAN_SANDESH },
  verses: BANDICHHOD_VANDANA_STANZAS.map((stanza, idx) => ({
    id: stanza.id,
    type: stanza.type,
    lines: {
      hi: [...stanza.lines.hi],
      pb: [...stanza.lines.pb],
      en: [...stanza.lines.en],
    },
    bhavarth: { ...stanza.bhavarth },
    englishTranslation: stanza.bhavarth.en,
    ...(idx === BANDICHHOD_VANDANA_STANZAS.length - 1
      ? { spiritualEssence: { ...BANDICHHOD_VANDANA_JEEVAN_SANDESH } }
      : {}),
  })),
};

export interface VandanaPreviewStanza {
  id: string;
  lines: {
    hi: string[];
    pb: string[];
    en: string[];
  };
  bhavarth: {
    hi: string;
    pb: string;
    en: string;
  };
}

function toStringArr(val: unknown): string[] {
  if (Array.isArray(val)) {
    return val.map((x) => stripSmartPasteTags(String(x ?? '')).trim()).filter(Boolean);
  }
  if (typeof val === 'string') {
    return val
      .split(/\r?\n/)
      .map((x) => stripSmartPasteTags(x).trim())
      .filter(Boolean);
  }
  return [];
}

export function getBandichhodVandanaPreviewStanzas(
  rawSlot1Json?: string,
  maxStanzas = 2
): {
  title: { hi: string; pb: string; en: string };
  stanzas: VandanaPreviewStanza[];
  totalStanzas: number;
} {
  const defaultTitle = { ...BANDICHHOD_VANDANA_TITLE };
  const allDefaultStanzas: VandanaPreviewStanza[] = BANDICHHOD_VANDANA_STANZAS.map((s) => ({
    id: s.id,
    lines: {
      hi: [...s.lines.hi],
      pb: [...s.lines.pb],
      en: [...s.lines.en],
    },
    bhavarth: { ...s.bhavarth },
  }));
  const limit = Number.isFinite(maxStanzas) && maxStanzas > 0 ? maxStanzas : allDefaultStanzas.length;
  const defaultStanzas = allDefaultStanzas.slice(0, limit);

  if (!rawSlot1Json || !rawSlot1Json.trim()) {
    return { title: defaultTitle, stanzas: defaultStanzas, totalStanzas: allDefaultStanzas.length };
  }

  try {
    const parsed = JSON.parse(rawSlot1Json);
    const arr: Record<string, unknown>[] = Array.isArray(parsed)
      ? parsed
      : parsed && typeof parsed === 'object'
      ? Array.isArray((parsed as Record<string, unknown>).chapters)
        ? ((parsed as Record<string, unknown>).chapters as Record<string, unknown>[])
        : Array.isArray((parsed as Record<string, unknown>).sections)
        ? ((parsed as Record<string, unknown>).sections as Record<string, unknown>[])
        : Array.isArray((parsed as Record<string, unknown>).items)
        ? ((parsed as Record<string, unknown>).items as Record<string, unknown>[])
        : [parsed as Record<string, unknown>]
      : [];

    const found = arr.find((item) => {
      if (!item || typeof item !== 'object') return false;
      const id = String(item.id || '').trim();
      if (id === BANDICHHOD_VANDANA_ID) return true;
      const titleObj = item.title;
      const titleHi =
        typeof titleObj === 'string'
          ? titleObj
          : titleObj && typeof titleObj === 'object'
          ? String((titleObj as Record<string, unknown>).hi || '')
          : '';
      return titleHi.includes('बंदीछोड़ सतगुरु कबीर साहेब वंदना');
    });

    if (!found || !Array.isArray(found.verses) || found.verses.length === 0) {
      return { title: defaultTitle, stanzas: defaultStanzas, totalStanzas: allDefaultStanzas.length };
    }

    const titleObj = found.title;
    const resolvedTitle =
      titleObj && typeof titleObj === 'object'
        ? {
            hi: stripSmartPasteTags(String((titleObj as Record<string, unknown>).hi || defaultTitle.hi)).trim(),
            pb:
              sanitizePunjabiSacredText(
                stripSmartPasteTags(String((titleObj as Record<string, unknown>).pb || defaultTitle.pb)).trim()
              ) || defaultTitle.pb,
            en:
              sanitizeEnglishSacredText(
                stripSmartPasteTags(String((titleObj as Record<string, unknown>).en || defaultTitle.en)).trim()
              ) || defaultTitle.en,
          }
        : defaultTitle;

    const totalFound = found.verses.length;
    const sliceCount = Number.isFinite(maxStanzas) && maxStanzas > 0 ? maxStanzas : totalFound;

    const mapped = (found.verses as unknown[]).slice(0, sliceCount).map((vRaw, idx): VandanaPreviewStanza => {
      const fb = allDefaultStanzas[idx] || allDefaultStanzas[0];
      if (!vRaw || typeof vRaw !== 'object') return fb;
      const vo = vRaw as Record<string, unknown>;
      const linesRaw = vo.lines;
      let hiLines: string[] = [];
      let pbLines: string[] = [];
      let enLines: string[] = [];

      if (linesRaw && typeof linesRaw === 'object' && !Array.isArray(linesRaw)) {
        const lo = linesRaw as Record<string, unknown>;
        hiLines = toStringArr(lo.hi);
        pbLines = toStringArr(lo.pb ?? lo.pa);
        enLines = toStringArr(lo.en);
      } else {
        hiLines = toStringArr(linesRaw);
      }

      if (hiLines.length === 0) hiLines = fb.lines.hi;
      if (pbLines.length === 0) {
        pbLines =
          fb.lines.hi.join('\n') === hiLines.join('\n')
            ? fb.lines.pb
            : hiLines.map((l) => devanagariToGurmukhi(l));
      }
      if (enLines.length === 0) {
        enLines =
          fb.lines.hi.join('\n') === hiLines.join('\n')
            ? fb.lines.en
            : hiLines.map((l) => (/[\u0900-\u097F]/.test(l) ? devanagariToRoman(l) : l));
      }

      const bhRaw = vo.bhavarth;
      let bhHi = fb.bhavarth.hi;
      let bhPb = fb.bhavarth.pb;
      let bhEn = fb.bhavarth.en;
      if (typeof bhRaw === 'string' && bhRaw.trim()) {
        bhHi = stripSmartPasteTags(bhRaw).trim();
      } else if (bhRaw && typeof bhRaw === 'object' && !Array.isArray(bhRaw)) {
        const bo = bhRaw as Record<string, unknown>;
        if (typeof bo.hi === 'string' && bo.hi.trim()) bhHi = stripSmartPasteTags(bo.hi).trim();
        if (typeof (bo.pb ?? bo.pa) === 'string' && String(bo.pb ?? bo.pa).trim()) {
          bhPb = sanitizePunjabiSacredText(stripSmartPasteTags(String(bo.pb ?? bo.pa)).trim());
        }
        if (typeof bo.en === 'string' && bo.en.trim()) {
          bhEn = sanitizeEnglishSacredText(stripSmartPasteTags(bo.en).trim());
        }
      }

      return {
        id: String(vo.id || fb.id),
        lines: { hi: hiLines, pb: pbLines, en: enLines },
        bhavarth: { hi: bhHi, pb: bhPb, en: bhEn },
      };
    });

    return {
      title: resolvedTitle,
      stanzas: mapped.length > 0 ? mapped : defaultStanzas,
      totalStanzas: mapped.length > 0 ? totalFound : allDefaultStanzas.length,
    };
  } catch {
    return { title: defaultTitle, stanzas: defaultStanzas, totalStanzas: allDefaultStanzas.length };
  }
}
