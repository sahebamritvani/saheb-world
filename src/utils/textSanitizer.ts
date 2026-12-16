/**
 * Sacred Text Auto-Corrector & Sanitizer for Devanagari & Gurmukhi Sakhis
 * Cleans OCR errors, broken matras, incorrect character sequences, spacing anomalies,
 * ensures 2-line couplet (Doha) formatting everywhere, and standardizes "Satguru Kabir Saheb".
 */

/**
 * Splits any single or multi-line couplet / doha into strictly 2 balanced lines.
 */
export function formatCoupletIntoTwoLines(rawText: string, lang?: 'hi' | 'pb' | 'en'): [string, string] {
  if (!rawText) return ['', ''];

  // 1. Filter out stray invocation or salutation lines that might be embedded in the text
  const isStrayHeaderOrFooter = (line: string) => {
    const s = line
      .replace(/[🌹🌺✨🙏।॥|/\\\-–—•·\[\]()]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();
    return (
      s === 'सत्यनाम' ||
      s === 'सतनाम' ||
      s === 'ਸਤਯਨਾਮ' ||
      s === 'ਸਤਨਾਮ' ||
      s === 'ਸਤਿਨਾਮ' ||
      s === 'satyanaam' ||
      s === 'satnaam' ||
      s === 'satnam' ||
      s.includes('साहेब बंदगी') ||
      s.includes('साहेब बन्दगी') ||
      s.includes('ਸਾਹੇਬ ਬੰਦਗੀ') ||
      s.includes('ਸਾਹਿਬ ਬੰਦਗੀ') ||
      s.includes('saheb bandagi') ||
      s.includes('saheb bandgi')
    );
  };

  let lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !isStrayHeaderOrFooter(l));

  let line1 = '';
  let line2 = '';

  if (lines.length >= 2) {
    line1 = lines[0];
    line2 = lines.slice(1).join(' ').trim();
  } else if (lines.length === 1) {
    const text = lines[0];
    // Try splitting by Devanagari single danda '।', or '|' (not followed by another danda)
    const dandaMatch = text.match(/^(.*?)([\।\|])(?!\s*[\।\|])\s*(.+)$/);
    if (dandaMatch && dandaMatch[1] && dandaMatch[3]) {
      line1 = `${dandaMatch[1].trim()}${dandaMatch[2]}`.trim();
      line2 = dandaMatch[3].trim();
    } else {
      // Try splitting by semicolon
      const semiIdx = text.indexOf(';');
      if (semiIdx > 5 && semiIdx < text.length - 5) {
        line1 = text.slice(0, semiIdx + 1).trim();
        line2 = text.slice(semiIdx + 1).trim();
      } else {
        // Try splitting by comma
        const commaIdx = text.indexOf(',');
        if (commaIdx > 8 && commaIdx < text.length - 8) {
          line1 = text.slice(0, commaIdx + 1).trim();
          line2 = text.slice(commaIdx + 1).trim();
        } else {
          // Midpoint word split as fallback
          const words = text.split(/\s+/);
          if (words.length >= 4) {
            const mid = Math.ceil(words.length / 2);
            line1 = words.slice(0, mid).join(' ');
            line2 = words.slice(mid).join(' ');
          } else {
            line1 = text;
            line2 = '';
          }
        }
      }
    }
  }

  // Enforce proper punctuation for line 1
  if (line1) {
    line1 = line1
      .replace(/\s*\/\/+\s*$/, '')
      .replace(/\s*।।+\s*$/, '।')
      .replace(/\s*॥+\s*$/, '।')
      .replace(/\s+([।|,;?!])$/, '$1')
      .trim();

    // If Devanagari or Gurmukhi and has no terminal punctuation, add '।'
    if (/[\u0900-\u097F\u0A00-\u0A7F]/.test(line1)) {
      if (!/[।|,;?!]$/.test(line1)) {
        line1 = `${line1}।`;
      }
    }
  }

  // Enforce proper double vertical bar punctuation (॥) at the end of line 2
  if (line2) {
    line2 = line2
      .replace(/\s*\/\/+\s*$/, '')
      .replace(/\s*[।|]+\s*$/, '')
      .replace(/\s*।।+\s*$/, '')
      .replace(/\s*॥+\s*$/, '')
      .trim();

    // Attach proper double vertical bar punctuation (॥)
    if (lang === 'en' && !/[\u0900-\u097F\u0A00-\u0A7F]/.test(line2)) {
      line2 = `${line2}॥`;
    } else {
      line2 = `${line2}॥`;
    }
  }

  return [line1, line2];
}

/**
 * Ensures couplet text is strictly formatted as 2 distinct lines ending with double vertical bar (॥)
 */
export function formatCoupletString(rawText: string, lang?: 'hi' | 'pb' | 'en'): string {
  const [line1, line2] = formatCoupletIntoTwoLines(rawText, lang);
  if (!line2) return line1;
  return `${line1}\n${line2}`;
}

/**
 * Ensures "सतगुरु कबीर साहेब" / "ਸਤਿਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ" / "Satguru Kabir Saheb" across all bhavarths
 */
export function ensureSatguruKabirSaheb(text: string): string {
  if (!text) return '';
  let res = text;

  // Hindi: Ensure "सतगुरु कबीर साहेब" & "फरमाते हैं"
  res = res
    .replace(/सद्गुरु\s+कबीर\s+साहेब/g, 'सतगुरु कबीर साहेब')
    .replace(/सद्गुरु(?!\s+लाजा|\s+तन्नमामि)/g, 'सतगुरु')
    .replace(/सदगुरु/g, 'सतगुरु')
    .replace(/(?:(?:सतगुरु|सद्गुरु)\s+)?(?<!भगत\s+|गोंड\s+|सलोक\s+)कबीर\s*जी(?![\u0900-\u097F])/g, 'सतगुरु कबीर साहेब')
    .replace(/(?<!सतगुरु\s+|सद्गुरु\s+|बंदीछोड़\s+)कबीर साहेब/g, 'सतगुरु कबीर साहेब')
    .replace(/(?<!सतगुरु\s+|सद्गुरु\s+|बंदीछोड़\s+)कबीरदास/g, 'सतगुरु कबीर साहेब')
    .replace(/(?<!सतगुरु\s+|सद्गुरु\s+|बंदीछोड़\s+)कबीर दास/g, 'सतगुरु कबीर साहेब')
    .replace(/(?<!सतगुरु\s+|सद्गुरु\s+|बंदीछोड़\s+)संत कबीर/g, 'सतगुरु कबीर साहेब')
    .replace(/(सतगुरु\s+){2,}/g, 'सतगुरु ')
    .replace(/(सतगुरु कबीर साहेब|कबीर साहेब|सतगुरु साहेब)\s*(?:कहते हैं|कथन करते हैं)/g, '$1 फरमाते हैं');

  // Punjabi: Ensure "ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ" / "ਸਤਿਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ" & "ਫ਼ਰਮਾਉਂਦੇ ਹਨ"
  res = res
    .replace(/ਸਦਗੁਰੂ\s+ਕਬੀਰ\s+ਸਾਹੇਬ/g, 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ')
    .replace(/ਸਦਗੁਰੂ/g, 'ਸਤਗੁਰੂ')
    .replace(/(?:(?:ਸਤਗੁਰੂ|ਸਤਿਗੁਰੂ|ਸਦਗੁਰੂ)\s+)?(?<!ਭਗਤ\s+|ਗੋਂਡ\s+|ਸਲੋਕ\s+)ਕਬੀਰ\s*ਜੀ(?![\u0A00-\u0A7F])/g, 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ')
    .replace(/(?<!ਸਤਗੁਰੂ\s+|ਸਤਿਗੁਰੂ\s+|ਬੰਦੀਛੋੜ\s+|ਸਤਿਗੁਰ\s+|ਸਤਗੁਰ\s+)ਕਬੀਰ ਸਾਹੇਬ/g, 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ')
    .replace(/(?<!ਸਤਗੁਰੂ\s+|ਸਤਿਗੁਰੂ\s+|ਬੰਦੀਛੋੜ\s+|ਸਤਿਗੁਰ\s+|ਸਤਗੁਰ\s+)ਸੰਤ ਕਬੀਰ/g, 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ')
    .replace(/(?:ਸਤਗੁਰੂ|ਸਤਿਗੁਰੂ)(?:\s+(?:ਸਤਗੁਰੂ|ਸਤਿਗੁਰੂ))+/g, 'ਸਤਗੁਰੂ')
    .replace(/(ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ|ਸਤਿਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ|ਕਬੀਰ ਸਾਹੇਬ|ਸਤਗੁਰੂ ਸਾਹੇਬ|ਸਤਿਗੁਰੂ ਸਾਹੇਬ)(?:\s+ਜੀ)?\s*(?:ਕਹਿੰਦੇ ਹਨ|ਆਖਦੇ ਹਨ|ਫਰਮਾਉਂਦੇ ਹਨ)/g, '$1 ਫ਼ਰਮਾਉਂਦੇ ਹਨ');

  // English: Ensure "Satguru Kabir Saheb" & "proclaims"
  res = res
    .replace(/Sadguru\s+Kabir\s+Saheb/gi, 'Satguru Kabir Saheb')
    .replace(/\bSadguru\b(?!\s+Tannamaami|\s+Sannidham)/gi, 'Satguru')
    .replace(/(?:(?:Satguru|Sadguru)\s+)?(?<!Bhagat\s+|Bhakt\s+)\bKabir\s*Ji(?!(?:o|u|ta))\b/gi, 'Satguru Kabir Saheb')
    .replace(/(?<!Satguru\s+|Bandichhor\s+|Sadguru\s+|Saint\s+)Kabir Saheb/gi, 'Satguru Kabir Saheb')
    .replace(/(?<!Satguru\s+|Bandichhor\s+|Sadguru\s+|Saint\s+)Kabir Sahib/gi, 'Satguru Kabir Saheb')
    .replace(/(?<!Satguru\s+|Bandichhor\s+|Sadguru\s+|Saint\s+)Sant Kabir/gi, 'Satguru Kabir Saheb')
    .replace(/\b(Satguru\s+){2,}/gi, 'Satguru ')
    .replace(/(Satguru Kabir Saheb|Kabir Saheb)\s+(?:says|states)\b/gi, 'Satguru Kabir Saheb proclaims');

  return res;
}

export function autoCorrectSacredText(rawText: string): string {
  if (!rawText) return '';

  let cleaned = rawText;

  // Common Devanagari OCR Fixes
  cleaned = cleaned
    .replace(/संतोषर्षा/g, 'संतोष क्षमा')
    .replace(/सुधारकारज/g, 'सुधार कारज')
    .replace(/सिावत्री/g, 'सावित्री')
    .replace(/निागनी/g, 'नागिनी')
    .replace(/अिवद्या/g, 'अविद्या')
    .replace(/अिवगत/g, 'अविगत')
    .replace(/अवगित/g, 'अविगत')
    .replace(/डिाकन/g, 'डाकिन')
    .replace(/सिाकनी/g, 'शाकिन')
    .replace(/उिजयारा/g, 'उजियारा')
    .replace(/अिधकाई/g, 'अधिकाई')
    .replace(/किोटन/g, 'कोटिन')
    .replace(/दिाहने/g, 'दाहिने')
    .replace(/अिचंत/g, 'अचिंत')
    .replace(/प्रिितबंब/g, 'प्रतिबिंब')
    .replace(/पिंडिद/g, 'पिण्ड दि')
    .replace(/बस्नु/g, 'विष्णु')
    .replace(/रिध सिध/g, 'रिद्धि सिद्धि')
    .replace(/कुंफुलरहा/g, 'कुंभकरन रहा')
    .replace(/मंझाारसब्द/g, 'मंझार शब्द')
    .replace(/मंझारसब्द/g, 'मंझार शब्द')
    .replace(/झु नकारा/g, 'झुनकारा')
    .replace(/झु नकारी/g, 'झुनकारी')
    .replace(/गुरुमुखसाधू/g, 'गुरुमुख साधू')
    .replace(/इਿ/g, 'इ')
    .replace(/उਿ/g, 'उ')
    .replace(/एਿ/g, 'ए')
    .replace(/िा/g, 'ा')
    .replace(/कबीरु\s+कसूरी/g, 'कबीरु कस्तूरी')
    .replace(/कबीर\s+देखि\s+देखि\s+जगु\s+ढूँढ्या/g, 'कबीर देखि देखि जगु ढूंढिया')
    .replace(/ढूढਿਆ/g, 'ढूंढिया')
    .replace(/बन्दगी/g, 'बंदगी')
    .replace(/सतनाम|सत्नाम/g, 'सत्यनाम')
    .replace(/ਸਤਨਾਮ|ਸਤਿਨਾਮ(?!ੁ)/g, 'ਸਤਯਨਾਮ')
    .replace(/\b(Satyaanaam|Satnaam|Satnam)\b/gi, 'Satyanaam')
    .replace(/(?<!गुरु\s+ग्रंथ\s+|जपुजी\s+|सुखमनी\s+|आनंद\s+|रहस\s+)साहिब/g, 'साहेब')
    .replace(/(?<!ਗੁਰੂ\s+ਗ੍ਰੰਥ\s+|ਜਪੁਜੀ\s+|ਸੁਖਮਨੀ\s+|ਅਨੰਦ\s+|ਰਹਰਾਸਿ\s+)ਸਾਹਿਬ/g, 'ਸਾਹੇਬ')
    .replace(/(?<!Guru\s+Granth\s+|Japuji\s+|Sukhmani\s+|Anand\s+|Rehras\s+)\bSahib\b/gi, 'Saheb')
    .replace(/\s+/g, ' ')
    .trim();

  cleaned = ensureSatguruKabirSaheb(cleaned);

  return cleaned
    .split('\n')
    .map((line) => line.trim())
    .join('\n');
}

const POETIC_REDUPLICATIONS = new Set([
  'जय', 'जै', 'सत', 'बार', 'घर', 'पल', 'घड़ी', 'डग', 'पग',
  'जनम', 'जन्म', 'जुग', 'युग', 'रोम', 'कण', 'श्वास', 'साँस', 'सांस',
  'बूंद', 'बूँद', 'तिल', 'नित', 'धीरे', 'भांति', 'भाँति', 'कोटि',
  'रंग', 'अति', 'राम', 'हरि', 'सोहं', 'हंस', 'निरख', 'सुमिर',
  'कहि', 'रोइ', 'गहि', 'चलि', 'मिलि', 'बोलि', 'थाकि', 'पुकारि',
  'लख', 'सहस', 'लाख', 'बलि', 'जब', 'तब', 'जहाँ', 'तहाँ', 'जहां', 'तहां',
  'जो', 'सो', 'कहाँ', 'कहां', 'एक', 'दोउ', 'सब', 'नर', 'सुर',
  'कहैं', 'पावै', 'होय', 'बन्दों', 'दीजै', 'कीजै',
]);

const SAFE_STANDALONE_SUFFIX_WORDS = new Set([
  'नाम', 'दास', 'ज्ञान', 'लोक', 'भाव', 'रूप', 'गुण', 'धन', 'मन',
  'तन', 'जन', 'पंथ', 'साध', 'संत', 'भक्त', 'गुरु', 'देव', 'नाथ',
  'राम', 'हरि', 'कर', 'होय', 'पावै', 'कहैं', 'महिमा', 'वंदना',
  'आरती', 'साखी', 'पाठ', 'जाय', 'थाय', 'रहे', 'लिये', 'दिये', 'किये',
  'बन्दों', 'दीजै', 'कीजै', 'सुमिरन', 'ध्यान', 'विचार', 'आधार',
]);

/**
 * 100% Offline Smart Scripture Auto-Sanitizer ("पावन वाणी शुद्धिकरण व ऑटो-करेक्ट इंजन")
 * Fixes OCR/typing mistakes safely while preserving poetic Braj/Avadhi/Sandhukkari words
 * and sacred invocations (e.g., 🌹।। सत्यनाम ।।🌹, ।। साहेब बंदगी साहेब।।🙏).
 */
export function sanitizeEnglishSacredText(text: string): string {
  if (!text) return '';
  return text
    .split(/\r?\n/)
    .map((rawLine) => {
      let line = rawLine.replace(/\u00A0/g, ' ').replace(/[\u200B\uFEFF]/g, '').replace(/[ \t]+/g, ' ').trim();
      if (!line) return '';
      line = line
        .replace(/\|\|/g, '॥')
        .replace(/\|/g, '।')
        .replace(/\bSadguru\b(?!\s+Tannamaami|\s+Sannidham)/gi, 'Satguru')
        .replace(/\b(?:Satyaanaam|Satnaam|Satnam)\b/gi, 'Satyanaam')
        .replace(/(?<!Guru\s+Granth\s+|Japuji\s+|Sukhmani\s+|Anand\s+|Rehras\s+)\bSahib\b/gi, 'Saheb')
        .replace(/\bParbrahm(?:a)?\b/gi, 'Paarbrahma')
        .replace(/\s+/g, ' ')
        .trim();
      return line;
    })
    .join('\n');
}

export function sanitizeSacredText(text: string): string {
  if (!text) return '';

  const collapseDuplicateDevanagariWords = (line: string): string => {
    const tokens = line.split(' ').filter((t) => t.length > 0);
    const out: string[] = [];

    for (let i = 0; i < tokens.length; i++) {
      const curr = tokens[i];
      if (out.length === 0) {
        out.push(curr);
        continue;
      }

      const prev = out[out.length - 1];
      const prevPure = /^[\u0900-\u097F]+$/.test(prev);
      const currMatch = curr.match(/^([\u0900-\u097F]+)([।॥,;:?!]*)$/);

      if (prevPure && currMatch) {
        const currBase = currMatch[1];
        const currPunct = currMatch[2] || '';

        // Case 1: Identical consecutive duplicate word (e.g., "मुनि मुनि" -> "मुनि")
        if (prev === currBase && !POETIC_REDUPLICATIONS.has(currBase)) {
          out[out.length - 1] = `${prev}${currPunct}`;
          continue;
        }

        // Case 2: Suffix-overlap OCR duplication (e.g., "गृन्धमुनि मुनि" -> "गृन्धमुनि")
        if (
          prev.length > currBase.length + 1 &&
          currBase.length >= 3 &&
          prev.endsWith(currBase) &&
          !SAFE_STANDALONE_SUFFIX_WORDS.has(currBase)
        ) {
          out[out.length - 1] = `${prev}${currPunct}`;
          continue;
        }
      }

      out.push(curr);
    }

    return out.join(' ');
  };

  const convertGurmukhiToDevanagariInLine = (input: string): string => {
    if (!/[\u0A00-\u0A7F]/.test(input)) return input;
    const multiMap: [RegExp, string][] = [
      [/ਉੁ/g, 'उ'],
      [/ੳੁ/g, 'उ'],
      [/ੳੂ/g, 'ऊ'],
      [/ੳੋ/g, 'ओ'],
      [/ੲਿ/g, 'इ'],
      [/ੲੀ/g, 'ई'],
      [/ੲੇ/g, 'ए'],
      [/ਅਾ/g, 'आ'],
      [/ਅੈ/g, 'ऐ'],
      [/ਅੌ/g, 'औ'],
      [/ੜ੍ਹ/g, 'ढ़'],
      [/ਸ਼/g, 'श'],
      [/ਖ਼/g, 'ख़'],
      [/ਗ਼/g, 'ग़'],
      [/ਜ਼/g, 'ज़'],
      [/ਫ਼/g, 'फ़'],
      [/ਲ਼/g, 'ल़'],
    ];
    let out = input;
    for (const [re, rep] of multiMap) {
      out = out.replace(re, rep);
    }
    const charMap: Record<string, string> = {
      'ਅ': 'अ', 'ਆ': 'आ', 'ਇ': 'इ', 'ਈ': 'ई', 'ਉ': 'उ', 'ਊ': 'ऊ',
      'ਏ': 'ए', 'ਐ': 'ऐ', 'ਓ': 'ओ', 'ਔ': 'औ',
      'ੲ': 'इ', 'ੳ': 'उ',
      'ਾ': 'ा', 'ਿ': 'ि', 'ੀ': 'ी', 'ੁ': 'ु', 'ੂ': 'ू',
      'ੇ': 'े', 'ੈ': 'ै', 'ੋ': 'ो', 'ੌ': 'ौ',
      'ਁ': 'ँ', 'ਂ': 'ं', 'ੰ': 'ं', 'ਃ': 'ः', '਼': '़', '੍': '्', 'ੱ': '', 'ੑ': '', 'ੵ': '्य',
      'ਕ': 'क', 'ਖ': 'ख', 'ਗ': 'ग', 'ਘ': 'घ', 'ਙ': 'ङ',
      'ਚ': 'च', 'ਛ': 'छ', 'ਜ': 'ज', 'ਝ': 'झ', 'ਞ': 'ञ',
      'ਟ': 'ट', 'ਠ': 'ठ', 'ਡ': 'ड', 'ਢ': 'ढ', 'ਣ': 'ण',
      'ਤ': 'त', 'ਥ': 'थ', 'ਦ': 'द', 'ਧ': 'ध', 'ਨ': 'न',
      'ਪ': 'प', 'ਫ': 'फ', 'ਬ': 'ब', 'ਭ': 'भ', 'ਮ': 'म',
      'ਯ': 'य', 'ਰ': 'र', 'ਲ': 'ल', 'ਵ': 'व', 'ਸ': 'स', 'ਹ': 'ह',
      'ਲ਼': 'ल़', 'ਸ਼': 'श', 'ਖ਼': 'ख़', 'ਗ਼': 'ग़', 'ਜ਼': 'ज़', 'ੜ': 'ड़', 'ਫ਼': 'फ़',
      '੦': '०', '੧': '१', '੨': '२', '੩': '३', '੪': '४',
      '੫': '५', '੬': '६', '੭': '७', '੮': '८', '੯': '९',
      '੶': '',
    };
    let mapped = '';
    for (let i = 0; i < out.length; i++) {
      const ch = out.charAt(i);
      mapped += charMap[ch] !== undefined ? charMap[ch] : ch;
    }
    return mapped.replace(/[\u0A00-\u0A7F]/g, '');
  };

  return text
    .split(/\r?\n/)
    .map((rawLine) => {
      let line = rawLine
        .replace(/\u00A0/g, ' ')
        .replace(/[\u200B\uFEFF]/g, '')
        // Rejoin accidental whitespace before Devanagari/Gurmukhi dependent vowel signs (matras)
        .replace(/[ \t]+([\u093E-\u094D\u0901-\u0903\u0962\u0963\u0A3E-\u0A4D\u0A01-\u0A03\u0A70\u0A71])/g, '$1')
        // Fix common broken OCR matra glitches
        .replace(/इਿ/g, 'इ')
        .replace(/उਿ/g, 'उ')
        .replace(/एਿ/g, 'ए')
        .replace(/िा/g, 'ा')
        .replace(/[ \t]+/g, ' ')
        .trim();
      if (!line) return '';

      // Hard-map any stray Gurmukhi Unicode (\u0A00-\u0A7F) to Devanagari
      line = convertGurmukhiToDevanagariInLine(line);

      const isSacredInvocation =
        /^[🌹🌺✨🙏\s]*।।.*(?:सत्यनाम|सतनाम|सत्नाम|साहेब बंदगी|साहेब बन्दगी).*।।[🌹🌺✨🙏\s]*$/i.test(line) ||
        /^।।\s*(?:साहेब बंदगी साहेब|सत्यनाम)\s*।।/.test(line);

      // a) Sacred Terminology Standardization (without altering Braj/Sandhukkari words)
      line = line
        .replace(/(?:सद्|सद|सत्)[\u200C\u200D]?गुरू?(?!\s+लाजा|\s+तन्नमामि)/g, 'सतगुरु')
        .replace(/(?<![\u0900-\u097F])(?:सतनाम|सत्[\u200C\u200D]?नाम|सत्य\s+नाम)(?![\u0900-\u097F])/g, 'सत्यनाम')
        .replace(/(?<![\u0900-\u097F])(?:साहब|साहीब)/g, 'साहेब')
        .replace(/(?<!गुरु\s+ग्रंथ\s+|जपुजी\s+|सुखमनी\s+|आनंद\s+|रहस\s+)साहिब/g, 'साहेब')
        .replace(/(?<![\u0900-\u097F])(?:नित्यनेम|नित्यम)(?![\u0900-\u097F])/g, 'नितनेम')
        .replace(/बन्दगी/g, 'बंदगी')
        .replace(/चिन्हित/g, 'चिह्नित')
        .replace(/(?<![\u0900-\u097F])परब्रह्म(?![\u0900-\u097F])/g, 'पारब्रह्म')
        .replace(/पूज्य\s+आचार्य\s+श्री\s+जी/g, 'पूज्य पंथ श्री हुजूर आचार्य श्री')
        .replace(/\bSadguru\b(?!\s+Tannamaami|\s+Sannidham)/gi, 'Satguru')
        .replace(/\b(?:Satyaanaam|Satnaam|Satnam)\b/gi, 'Satyanaam')
        .replace(/(?<!Guru\s+Granth\s+|Japuji\s+|Sukhmani\s+|Anand\s+|Rehras\s+)\bSahib\b/gi, 'Saheb');

      // b) Punctuation & Chhand Cleanup
      if (!isSacredInvocation) {
        line = line
          .replace(/\|\|/g, '॥')
          .replace(/\|/g, '।')
          .replace(/।।+/g, '॥');
      } else {
        line = line
          .replace(/\|\|/g, '।।')
          .replace(/\|/g, '।');
      }

      // Remove accidental spaces before punctuation (e.g., "त्याग ।" -> "त्याग।", "जाय ॥" -> "जाय॥")
      line = line
        .replace(/[ \t]+([।॥,;:?!])/g, '$1')
        .replace(/[ \t]{2,}/g, ' ')
        .trim();

      // c) Accidental Duplicate Word Removal
      line = collapseDuplicateDevanagariWords(line);

      return line.replace(/[ \t]{2,}/g, ' ').trim();
    })
    .join('\n');
}

/**
 * Clean Gurmukhi / Punjabi text without ever converting Gurmukhi characters to Devanagari.
 */
export function sanitizePunjabiSacredText(text: string): string {
  if (!text) return '';
  return text
    .split(/\r?\n/)
    .map((rawLine) => {
      let line = rawLine
        .replace(/\u00A0/g, ' ')
        .replace(/[\u200B\uFEFF]/g, '')
        .replace(/[ \t]+([\u0A3E-\u0A4D\u0A01-\u0A03\u0A70\u0A71])/g, '$1')
        .replace(/\u0A01/g, 'ਂ')
        .replace(/[ \t]+/g, ' ')
        .trim();
      if (!line) return '';
      line = line
        .replace(/\|\|/g, '॥')
        .replace(/\|/g, '।')
        .replace(/।।+/g, '॥')
        .replace(/[ \t]+([।॥,;:?!])/g, '$1')
        .replace(/[ \t]{2,}/g, ' ')
        .trim();
      return line;
    })
    .join('\n');
}

/**
 * Devanagari to Gurmukhi script transliterator (Mool scripture lines & titles only)
 */
export function devanagariToGurmukhi(devText: string): string {
  if (!devText) return '';
  const d2g: Record<string, string> = {
    'क्ष': 'ਕਸ਼', 'त्र': 'ਤ੍ਰ', 'ज्ञ': 'ਗ੍ਯ', 'श्र': 'ਸ਼੍ਰ',
    'ड़': 'ੜ', 'ढ़': 'ੜ੍ਹ',
    'अ': 'ਅ', 'आ': 'ਆ', 'इ': 'ਇ', 'ई': 'ਈ', 'उ': 'ਉ', 'ऊ': 'ਊ',
    'ए': 'ਏ', 'ऐ': 'ਐ', 'ओ': 'ਓ', 'औ': 'ਔ', 'ऋ': 'ਰਿ',
    'ा': 'ਾ', 'ि': 'ਿ', 'ी': 'ੀ', 'ु': 'ੁ', 'ू': 'ੂ',
    'े': 'ੇ', 'ै': 'ੈ', 'ो': 'ੋ', 'ौ': 'ੌ', 'ॉ': 'ੌ', 'ॅ': 'ੇ',
    'ं': 'ਂ', 'ँ': 'ਂ', 'ः': 'ਃ',
    'क': 'ਕ', 'ख': 'ਖ', 'ग': 'ਗ', 'घ': 'ਘ', 'ङ': 'ਙ',
    'च': 'ਚ', 'छ': 'ਛ', 'ज': 'ਜ', 'झ': 'ਝ', 'ञ': 'ਞ',
    'ट': 'ਟ', 'ठ': 'ਠ', 'ड': 'ਡ', 'ढ': 'ਢ', 'ण': 'ਣ',
    'त': 'ਤ', 'थ': 'ਥ', 'द': 'ਦ', 'ध': 'ਧ', 'न': 'ਨ',
    'प': 'ਪ', 'फ': 'ਫ', 'ब': 'ਬ', 'भ': 'ਭ', 'म': 'ਮ',
    'य': 'ਯ', 'र': 'ਰ', 'ल': 'ਲ', 'व': 'ਵ', 'श': 'ਸ਼',
    'ष': 'ਸ਼', 'स': 'ਸ', 'ह': 'ਹ',
    '्': '', '़': '', '।': '।', '॥': '॥'
  };
  let result = '';
  let i = 0;
  while (i < devText.length) {
    const twoChars = devText.substring(i, i + 2);
    if (d2g[twoChars] !== undefined) {
      result += d2g[twoChars];
      i += 2;
    } else {
      const oneChar = devText.charAt(i);
      result += d2g[oneChar] !== undefined ? d2g[oneChar] : oneChar;
      i++;
    }
  }
  return result;
}

/**
 * Gurmukhi to Devanagari script transliterator
 */
export function gurmukhiToDevanagari(pbText: string): string {
  if (!pbText) return '';
  const g2d: Record<string, string> = {
    'ਅ': 'अ', 'ਆ': 'आ', 'ਇ': 'इ', 'ਈ': 'ई', 'ਉ': 'उ', 'ਊ': 'ऊ',
    'ਏ': 'ए', 'ਐ': 'ऐ', 'ਓ': 'ओ', 'ਔ': 'औ',
    'ਾ': 'ा', 'ਿ': 'ि', 'ੀ': 'ी', 'ੁ': 'ु', 'ੂ': 'ू',
    'ੇ': 'े', 'ੈ': 'ै', 'ੋ': 'ो', 'ੌ': 'ौ', 'ਂ': 'ं', 'ਁ': 'ँ', 'ੱ': '',
    'ਕ': 'क', 'ਖ': 'ख', 'ਗ': 'ग', 'ਘ': 'घ', 'ਙ': 'ङ',
    'ਚ': 'च', 'ਛ': 'छ', 'ਜ': 'ज', 'ਝ': 'झ', 'ਞ': 'ञ',
    'ਟ': 'ट', 'ਠ': 'ठ', 'ਡ': 'ड', 'ਢ': 'ढ', 'ਣ': 'ण',
    'ਤ': 'त', 'ਥ': 'थ', 'ਦ': 'द', 'ਧ': 'ध', 'ਨ': 'न',
    'ਪ': 'प', 'ਫ': 'फ', 'ਬ': 'ब', 'ਭ': 'भ', 'ਮ': 'म',
    'ਯ': 'य', 'ਰ': 'र', 'ਲ': 'ल', 'ਵ': 'व', 'ਸ਼': 'श',
    'ਸ': 'स', 'ਹ': 'ह', 'ੜ': 'ड़', '।': '।', '॥': '॥'
  };
  let result = '';
  for (let i = 0; i < pbText.length; i++) {
    const char = pbText.charAt(i);
    result += g2d[char] !== undefined ? g2d[char] : char;
  }
  return result;
}

/**
 * Devanagari to Roman transliterator
 */
export function devanagariToRoman(devText: string): string {
  if (!devText) return '';
  const d2r: Record<string, string> = {
    'अ': 'a', 'आ': 'aa', 'इ': 'i', 'ई': 'ee', 'उ': 'u', 'ऊ': 'oo',
    'ए': 'e', 'ऐ': 'ai', 'ओ': 'o', 'औ': 'au', 'ऋ': 'ri',
    'ा': 'a', 'ि': 'i', 'ी': 'ee', 'ु': 'u', 'ू': 'oo',
    'े': 'e', 'ै': 'ai', 'ो': 'o', 'ौ': 'au', 'ं': 'n', 'ँ': 'n',
    'क': 'k', 'ख': 'kh', 'ग': 'g', 'घ': 'gh',
    'च': 'ch', 'छ': 'chh', 'ज': 'j', 'झ': 'jh',
    'ट': 't', 'ठ': 'th', 'ड': 'd', 'ढ': 'dh', 'ण': 'n',
    'त': 't', 'थ': 'th', 'द': 'd', 'ध': 'dh', 'न': 'n',
    'प': 'p', 'फ': 'ph', 'ब': 'b', 'भ': 'bh', 'म': 'm',
    'य': 'y', 'र': 'r', 'ल': 'l', 'व': 'v', 'श': 'sh',
    'ष': 'sh', 'स': 's', 'ह': 'h', 'ड़': 'd', 'ढ़': 'dh',
    '्': ''
  };
  let result = '';
  for (let i = 0; i < devText.length; i++) {
    const char = devText.charAt(i);
    result += d2r[char] !== undefined ? d2r[char] : char;
  }
  return result;
}

/**
 * Gurmukhi to Roman transliterator
 */
export function gurmukhiToRoman(pbText: string): string {
  return devanagariToRoman(gurmukhiToDevanagari(pbText));
}

/**
 * Translates Hindi meaning to authentic Punjabi meaning
 */
export function translateHindiMeaningToPunjabi(hiMeaning: string): string {
  if (!hiMeaning) return '';
  let pb = hiMeaning;
  const replacements: [RegExp, string][] = [
    [/नहीं/g, 'ਨਹੀਂ'],
    [/होता/g, 'ਹੁੰਦਾ'],
    [/होती/g, 'ਹੁੰਦੀ'],
    [/होते/g, 'ਹੁੰਦੇ'],
    [/होना/g, 'ਹੋਣਾ'],
    [/होने/g, 'ਹੋਣ'],
    [/होकर/g, 'ਹੋ ਕੇ'],
    [/करना/g, 'ਕਰਨਾ'],
    [/किया/g, 'ਕੀਤਾ'],
    [/कहा/g, 'ਕਿਹਾ'],
    [/कहते/g, 'ਕਹਿੰਦੇ'],
    [/संसार/g, 'ਸੰਸਾਰ'],
    [/दुनियां/g, 'ਦੁਨੀਆ'],
    [/दुनिया/g, 'ਦੁਨੀਆ'],
    [/शरीर/g, 'ਸਰੀਰ'],
    [/हड्डियां/g, 'ਹੱਡੀਆਂ'],
    [/हड्डियाँ/g, 'ਹੱਡੀਆਂ'],
    [/लकड़ी/g, 'ਲੱਕੜ'],
    [/बाल/g, 'ਵਾਲ'],
    [/केश/g, 'ਕੇਸ'],
    [/सिर/g, 'ਸਿਰ'],
    [/देखना/g, 'ਵੇਖਣਾ'],
    [/देखने/g, 'ਵੇਖਣ'],
    [/देखा/g, 'ਵੇਖਿਆ'],
    [/मुलाकात/g, 'ਮੁਲਾਕਾਤ'],
    [/सौभाग्य/g, 'ਵੱਡੀ ਕਿਸਮਤ'],
    [/किस्मत/g, 'ਕਿਸਮਤ'],
    [/फांसी/g, 'ਫਾਂਸੀ'],
    [/सजा/g, 'ਸਜ਼ਾ'],
    [/टल जाना/g, 'ਟਲ ਜਾਣਾ'],
    [/दूर होना/g, 'ਦੂਰ ਹੋਣਾ'],
    [/परोपकार/g, 'ਪਰਉਪਕਾਰ'],
    [/दूसरों/g, 'ਦੂਜਿਆਂ'],
    [/भला/g, 'ਭਲਾ'],
    [/ਸਰੋਵਰ/g, 'ਸਰੋਵਰ'],
    [/सरोवर/g, 'ਸਰੋਵਰ'],
    [/तालाब/g, 'ਤਾਲਾਬ'],
    [/वृक्ष/g, 'ਰੁੱਖ'],
    [/पेड़/g, 'ਦਰੱਖਤ'],
    [/वर्षा/g, 'ਮੀਂਹ'],
    [/बादल/g, 'ਬੱਦਲ'],
    [/अहंकार/g, 'ਹੰਕਾਰ'],
    [/ज्ञान/g, 'ਗਿਆਨ'],
    [/सत्य/g, 'ਸੱਚ'],
    [/प्रेम/g, 'ਪ੍ਰੇਮ'],
    [/हृदय/g, 'ਹਿਰਦਾ'],
    [/मन/g, 'ਮਨ'],
    [/मुक्ति/g, 'ਮੁਕਤੀ'],
    [/ढूंढने/g, 'ਲੱਭਣ'],
    [/ढूंढना/g, 'ਲੱਭਣਾ'],
    [/परखने/g, 'ਪਰਖਣ'],
    [/प्राप्त/g, 'ਪ੍ਰਾਪਤ'],
    [/दिखा/g, 'ਦਿਸਿਆ'],
    [/कोई भी/g, 'ਕੋਈ ਵੀ'],
    [/व्यक्ति/g, 'ਮਨੁੱਖ'],
    [/अंतःकरण/g, 'ਹਿਰਦਾ'],
    [/आत्म-निरीक्षण/g, 'ਆਤਮ-ਪੜਚੋਲ'],
    [/स्वयं/g, 'ਆਪਣਾ'],
    [/निजी/g, 'ਨਿੱਜੀ'],
    [/गले मिलना/g, 'ਗਲ ਲੱਗਣਾ'],
    [/हृदय से लगाना/g, 'ਹਿਰਦੇ ਨਾਲ ਲਾਉਣਾ'],
    [/आलिंगन/g, 'ਮਿਲਣੀ ਤੇ ਦਰਸ਼ਨ'],
    [/दोष/g, 'ਕਮੀਆਂ'],
    [/विकार/g, 'ਵਿਕਾਰ'],
    [/अशुभ/g, 'ਮਾੜੇ'],
    [/कर्म/g, 'ਕਰਮ'],
    [/अच्छा/g, 'ਚੰਗਾ'],
    [/श्रेष्ठ/g, 'ਸਭ ਤੋਂ ਉੱਤਮ'],
    [/पावन/g, 'ਪਵਿੱਤਰ'],
    [/परमात्मा/g, 'ਪਰਮਾਤਮਾ'],
    [/ईश्वर/g, 'ਪ੍ਰਭੂ'],
    [/सतगुरु/g, 'ਸਤਿਗੁਰੂ'],
    [/भक्ति/g, 'ਭਗਤੀ'],
    [/साधना/g, 'ਸਾਧਨਾ'],
    [/सत्संग/g, 'ਸਤਿਸੰਗ'],
    [/कमियां/g, 'ਕਮੀਆਂ'],
    [/त्याग/g, 'ਤਿਆਗ'],
    [/वैराग्य/g, 'ਵੈਰਾਗ'],
    [/शांति/g, 'ਸ਼ਾਂਤੀ'],
    [/अमृत/g, 'ਅੰਮ੍ਰਿਤ'],
    [/सत्यनाम/g, 'ਸਤਯਨਾਮ'],
    [/सुरति/g, 'ਸੁਰਤਿ'],
    [/निरति/g, 'ਨਿਰਤਿ'],
    [/अनहद/g, 'ਅਨਹਦ ਨਾਦ']
  ];
  for (const [pattern, rep] of replacements) {
    pb = pb.replace(pattern, rep);
  }
  return devanagariToGurmukhi(pb);
}

/**
 * Translates Hindi meaning to rich, context-aware English
 */
export function translateHindiMeaningToEnglish(hiMeaning: string, token: string): string {
  const dictionary: Record<string, string> = {
    // Fundamental Spiritual Terminology
    'darshan': 'Divine vision or sacred audience with a saint',
    'bade bhaag': 'Supreme good fortune and spiritual blessing',
    'bhaag': 'Fortune, destiny, sacred auspiciousness',
    'soolee': 'Gallows or severe karmic punishment',
    'tari jaay': 'Averted or safely dissipated by grace',
    'haad': 'Mortal bones and perishable skeleton',
    'laakdi': 'Dry firewood for cremation pyre',
    'kes': 'Hair of the head, fleeting beauty',
    'tan': 'Transient physical body',
    'udaas': 'Spiritual detachment and inner dispassion',
    'panthi': 'Wayfarer or spiritual pilgrim on the path',
    'chhaya': 'Cooling shelter and protective shade',
    'ati door': 'Distant, lofty, inaccessible from outside',
    'sarvar': 'Sacred lake or pristine inner reservoir',
    'tarvar': 'Fruit-bearing sheltering tree of life',
    'meh': 'Rain of divine grace and spiritual bliss',
    'paramaarath': 'Supreme altruism and welfare of all souls',
    'bhala': 'Blessed, auspicious, spiritually elevated',
    'ank bhare': 'Loving embrace from the depths of heart',
    'bhetiye': 'Reverent meeting and devotional greeting',
    'paap': 'Sins, blemishes, and negative karmas',
    'maati': 'Clay and earth, symbol of the fragile body',
    'kumhaar': 'The potter, symbol of worldly ego',
    'roonde': 'To crush or trample underfoot',
    'mohi': 'Unto me, self-referential',
    'tohi': 'Unto you, the seeker',
    'guru': 'The enlightened Master dispelling darkness',
    'govind': 'The Supreme Divine Lord',
    'do-oo': 'Both standing simultaneously before the seeker',
    'kaake': 'Unto whose sacred presence',
    'paan-y': 'At the holy lotus feet',
    'balihari': 'Total and grateful self-surrender',
    'bataay': 'Illuminated and guided the true path',
    'pothi': 'Theoretical books and holy scriptures',
    'jag mua': 'The mortal world passed away searching',
    'pandit': 'True spiritually illuminated sage',
    'dhai aakhar': 'The two-and-a-half syllables of Divine Love',
    'padhe': 'To live and assimilate deeply in heart',
    'prem': 'Pure divine selfless love',
    'satya': 'Eternal transcendental Truth',
    'satyanaam': 'The True Eternal Sound and Primordial Word',
    'dekhan': 'To search, examine or observe with discernment',
    'miliya': 'Found, discovered or encountered',
    'koy': 'Any person or external entity',
    'dil khoja': 'Conducted deep inquiry into one’s own heart',
    'aapna': 'One’s own innermost mind and self',
    'chala': 'Proceeded or set out on the search',
    'bura': 'Flawed, imperfect or wicked',
    'mujhse': 'Compared to my own shortcomings',
    'ek na jaanya': 'Failing to realize the One Supreme Essence',
    'bahu jaanya': 'Acquiring vast external scholastic knowledge',
    'ek tain sab hot': 'From the One Root, everything is sustained and known',
    'sab tain ek na ho-ee': 'Scattered multiplicity never leads to the One Core',
    'surati': 'Inner spiritual focus and consciousness',
    'nirati': 'Steadfast absorption into the inner Sound',
    'anhad': 'Unstruck divine melody resounding within',
    'gagan': 'The spiritual inner sky (Dasam Dwar)',
    'trikuti': 'Confluence of Ida, Pingala and Sushumna',
    'sahaj': 'Effortless spontaneous spiritual state',
    'sumiran': 'Continuous inner remembrance of the Name',
    'maya': 'Cosmic illusion and temporal entrapment',
    'kaal': 'Time, mortality, and the force of entropy',
    'mukti': 'Complete liberation of the soul',
    'nih-akshar': 'The imperishable, indestructible Supreme Reality',
    'shabd': 'The sacred living Word of the Satguru',
    'sadhak': 'Dedicated spiritual practitioner',
    'aatma': 'The eternal divine soul',
    'nirbhay': 'Free from fear, resting in divine shelter',
    'santokh': 'Divine contentment and inner peace',
    'daya': 'Universal compassion towards all living beings',
    'kshama': 'Forgiveness and transcendence of ego'
  };

  const cleanToken = token.toLowerCase().trim().replace(/[.,!?;:'"()]/g, '');
  if (dictionary[cleanToken]) {
    return dictionary[cleanToken];
  }

  for (const [key, val] of Object.entries(dictionary)) {
    if (cleanToken === key || (cleanToken.length >= 4 && cleanToken.includes(key))) {
      return val;
    }
  }

  // Common Hindi phrase patterns mapped to clear English
  if (hiMeaning) {
    const cleanHi = hiMeaning.trim();
    if (cleanHi.includes('ढूंढने') || cleanHi.includes('खोजने')) {
      return 'To seek, search, or examine with discernment';
    }
    if (cleanHi.includes('प्राप्त हुआ') || cleanHi.includes('दिखा')) {
      return 'Encountered, revealed, or appeared to awareness';
    }
    if (cleanHi.includes('कोई भी') || cleanHi.includes('किसी अन्य')) {
      return 'Any being, person, or external entity';
    }
    if (cleanHi.includes('अंतःकरण') || cleanHi.includes('हृदय की पड़ताल')) {
      return 'Conducted profound inner self-inquiry and reflection';
    }
    if (cleanHi.includes('स्वयं') || cleanHi.includes('निजी मन')) {
      return 'One’s own innermost conscience and awareness';
    }
    if (cleanHi.includes('मुलाकात') || cleanHi.includes('देखना')) {
      return 'Sacred meeting, beholding the divine presence';
    }
    if (cleanHi.includes('सौभाग्य') || cleanHi.includes('किस्मत')) {
      return 'Blessed fortune, auspicious spiritual destiny';
    }
    if (cleanHi.includes('फांसी') || cleanHi.includes('सूली')) {
      return 'Severe karmic punishment or mortal suffering';
    }
    if (cleanHi.includes('टल जाना') || cleanHi.includes('दूर होना')) {
      return 'Averted, safely neutralized by divine grace';
    }
    if (cleanHi.includes('गले मिलना') || cleanHi.includes('हृदय से लगाना')) {
      return 'Embracing with profound spiritual devotion';
    }
    if (cleanHi.includes('दोष') || cleanHi.includes('विकार') || cleanHi.includes('अशुभ')) {
      return 'Inner imperfections, karmic blemishes, and vices';
    }
    if (cleanHi.includes('अच्छा') || cleanHi.includes('श्रेष्ठ') || cleanHi.includes('पावन')) {
      return 'Auspicious, spiritually sublime, and pure';
    }
    if (cleanHi.includes('परमात्मा') || cleanHi.includes('ईश्वर')) {
      return 'The Supreme Transcendent Lord and Source';
    }
    if (cleanHi.includes('सत्य') || cleanHi.includes('सत्यनाम')) {
      return 'The Eternal Truth and Primordial Name';
    }
    if (cleanHi.includes('अहंकार') || cleanHi.includes('घमंड')) {
      return 'Egoic pride and illusion of separateness';
    }
    if (cleanHi.includes('मुक्ति') || cleanHi.includes('मोक्ष')) {
      return 'Spiritual liberation from worldly bondage';
    }
    if (cleanHi.includes('ज्ञान') || cleanHi.includes('बोध')) {
      return 'Divine intuitive wisdom and awakening';
    }
  }

  // Graceful meaningful fallback
  const romanTitle = cleanToken ? cleanToken.charAt(0).toUpperCase() + cleanToken.slice(1) : 'Term';
  return `${romanTitle} — Essential spiritual concept in Satguru Kabir Saheb's couplet`;
}

/**
 * Matches a word token from the couplet text against the Sakhi's wordMeanings glossary.
 * Supports Gurmukhi, Devanagari, and Roman scripts with fuzzy tolerance.
 */
export function matchCoupletWordToGlossary(
  cleanWord: string,
  wordList: { word: string; meaning: string }[]
): number {
  if (!cleanWord || cleanWord.length < 2) return -1;
  const targetLower = cleanWord.toLowerCase().trim();
  const targetRoman = devanagariToRoman(gurmukhiToDevanagari(cleanWord)).toLowerCase().trim();

  return wordList.findIndex(item => {
    if (!item.word) return false;
    const rawWord = item.word.trim();
    const parenMatch = rawWord.match(/\(([^)]+)\)/);
    const romanInside = parenMatch ? parenMatch[1].toLowerCase().replace(/[.,!?;:'"]/g, '').trim() : '';
    const scriptPart = rawWord.replace(/\s*\([^)]*\)/g, '').trim();

    // 1. Script tokens (words in the script title)
    const scriptTokens = scriptPart
      .split(/[\s,/-]+/)
      .map(t => t.replace(/[।॥,.\s]/g, '').trim())
      .filter(Boolean);

    // 2. Roman tokens
    const romanTokens = (romanInside || devanagariToRoman(gurmukhiToDevanagari(scriptPart)))
      .toLowerCase()
      .split(/[\s,/-]+/)
      .map(t => t.replace(/[.,!?;:'"]/g, '').trim())
      .filter(Boolean);

    // Exact script equality
    if (scriptTokens.some(t => t === cleanWord || t.toLowerCase() === targetLower)) {
      return true;
    }

    // Exact roman equality
    if (romanTokens.some(t => t === targetLower || t === targetRoman)) {
      return true;
    }

    // Gurmukhi / Devanagari character variant tolerance (e.g., ਣ vs ਨ, ਈ vs ਇ, ਏ vs ੇ)
    const normClean = targetLower
      .replace(/ਣ/g, 'ਨ')
      .replace(/ਈ/g, 'ਇ')
      .replace(/ਯ/g, 'ਇ')
      .replace(/ੜ/g, 'ਰ');
    if (scriptTokens.some(t => {
      const normToken = t.toLowerCase().replace(/ਣ/g, 'ਨ').replace(/ਈ/g, 'ਇ').replace(/ਯ/g, 'ਇ').replace(/ੜ/g, 'ਰ');
      return normToken === normClean;
    })) {
      return true;
    }

    // Compound word match: if token is multi-character (>= 3 chars)
    if (cleanWord.length >= 3) {
      if (scriptTokens.some(t => t.length >= 3 && (t.includes(cleanWord) || cleanWord.includes(t)))) {
        return true;
      }
      if (romanTokens.some(t => t.length >= 3 && (t.includes(targetRoman) || targetRoman.includes(t)))) {
        return true;
      }
    }

    return false;
  });
}

/**
 * Harmonizes Sakhi Word Meanings across Hindi, Punjabi, and English.
 * Guarantees that:
 * 1. wordMeanings.hi.length === wordMeanings.pb.length === wordMeanings.en.length
 * 2. Every index i corresponds strictly to the exact same word in all 3 languages.
 * 3. Never duplicates items or assigns the same meaning to multiple words.
 */
export function harmonizeSakhiWordMeanings(rawMeanings?: {
  hi?: { word: string; meaning: string }[];
  pb?: { word: string; meaning: string }[];
  en?: { word: string; meaning: string }[];
}): {
  hi: { word: string; meaning: string }[];
  pb: { word: string; meaning: string }[];
  en: { word: string; meaning: string }[];
} {
  if (!rawMeanings) {
    return { hi: [], pb: [], en: [] };
  }

  const hiRaw = rawMeanings.hi || [];
  const pbRaw = rawMeanings.pb || [];
  const enRaw = rawMeanings.en || [];

  // Determine base list (prefer hi, then pb, then en)
  const baseRaw = hiRaw.length > 0 ? hiRaw : pbRaw.length > 0 ? pbRaw : enRaw;
  if (baseRaw.length === 0) {
    return { hi: [], pb: [], en: [] };
  }

  const hiHarmonized: { word: string; meaning: string }[] = [];
  const pbHarmonized: { word: string; meaning: string }[] = [];
  const enHarmonized: { word: string; meaning: string }[] = [];

  const usedPbIndices = new Set<number>();
  const usedEnIndices = new Set<number>();

  const extractToken = (str: string): string => {
    const match = str.match(/\(([^)]+)\)/);
    if (match && match[1]) {
      return match[1].toLowerCase().trim().replace(/[.,!?;:'"]/g, '');
    }
    return str.toLowerCase().trim().replace(/[.,!?;:'"()]/g, '');
  };

  const extractScriptPart = (str: string): string => {
    return str.replace(/\s*\([^)]*\)/g, '').trim();
  };

  baseRaw.forEach((baseItem, idx) => {
    const bWord = (baseItem.word || '').trim();
    const bMeaning = (baseItem.meaning || '').trim();
    const bToken = extractToken(bWord);
    const bScript = extractScriptPart(bWord);

    // Derive canonical Roman token
    const canonicalRoman = bToken || devanagariToRoman(gurmukhiToDevanagari(bScript));
    const formattedRomanToken = canonicalRoman ? canonicalRoman.charAt(0).toUpperCase() + canonicalRoman.slice(1) : '';

    // 1. Process HINDI item
    let hItem: { word: string; meaning: string };
    if (hiRaw.length > 0 && idx < hiRaw.length) {
      const curHi = hiRaw[idx];
      const hScript = extractScriptPart(curHi.word || '');
      const curHiWord = curHi.word.includes('(') ? curHi.word : `${hScript} (${formattedRomanToken})`;
      hItem = { word: curHiWord, meaning: curHi.meaning || bMeaning };
    } else {
      const devScript = gurmukhiToDevanagari(bScript);
      hItem = {
        word: `${devScript} (${formattedRomanToken})`,
        meaning: bMeaning
      };
    }
    hiHarmonized.push(hItem);

    // 2. Process PUNJABI item (find best unused match)
    let matchedPbIdx = -1;

    // Strategy A: Exact token match
    matchedPbIdx = pbRaw.findIndex((p, pIdx) => {
      if (usedPbIndices.has(pIdx)) return false;
      const pToken = extractToken(p.word || '');
      return pToken && bToken && pToken === bToken;
    });

    // Strategy B: Gurmukhi script match
    if (matchedPbIdx === -1) {
      const expectedGurmukhi = devanagariToGurmukhi(extractScriptPart(hItem.word));
      matchedPbIdx = pbRaw.findIndex((p, pIdx) => {
        if (usedPbIndices.has(pIdx)) return false;
        const pScript = extractScriptPart(p.word || '');
        return pScript === expectedGurmukhi || pScript.includes(expectedGurmukhi) || expectedGurmukhi.includes(pScript);
      });
    }

    // Strategy C: Exact index alignment if same length
    if (matchedPbIdx === -1 && idx < pbRaw.length && !usedPbIndices.has(idx) && pbRaw.length === baseRaw.length) {
      matchedPbIdx = idx;
    }

    if (matchedPbIdx !== -1) {
      usedPbIndices.add(matchedPbIdx);
      const pbCandidate = pbRaw[matchedPbIdx];
      const pWord = (pbCandidate.word || '').trim();
      const pScript = extractScriptPart(pWord);
      const formattedPbWord = pWord.includes('(') ? pWord : `${pScript} (${formattedRomanToken})`;
      pbHarmonized.push({
        word: formattedPbWord,
        meaning: (pbCandidate.meaning || '').trim() || translateHindiMeaningToPunjabi(hItem.meaning),
      });
    } else {
      const pbWordScript = devanagariToGurmukhi(extractScriptPart(hItem.word));
      pbHarmonized.push({
        word: `${pbWordScript} (${formattedRomanToken})`,
        meaning: translateHindiMeaningToPunjabi(hItem.meaning),
      });
    }

    // 3. Process ENGLISH item (find best unused match)
    let matchedEnIdx = -1;

    // Strategy A: Exact token match
    matchedEnIdx = enRaw.findIndex((e, eIdx) => {
      if (usedEnIndices.has(eIdx)) return false;
      const eToken = extractToken(e.word || '');
      return eToken && bToken && (eToken === bToken || eToken.toLowerCase() === canonicalRoman.toLowerCase());
    });

    // Strategy B: Substring token match
    if (matchedEnIdx === -1 && canonicalRoman.length >= 3) {
      matchedEnIdx = enRaw.findIndex((e, eIdx) => {
        if (usedEnIndices.has(eIdx)) return false;
        const eToken = extractToken(e.word || '');
        return eToken && (eToken.includes(canonicalRoman) || canonicalRoman.includes(eToken));
      });
    }

    // Strategy C: Exact index alignment if same length
    if (matchedEnIdx === -1 && idx < enRaw.length && !usedEnIndices.has(idx) && enRaw.length === baseRaw.length) {
      matchedEnIdx = idx;
    }

    if (matchedEnIdx !== -1) {
      usedEnIndices.add(matchedEnIdx);
      const enCandidate = enRaw[matchedEnIdx];
      enHarmonized.push({
        word: (enCandidate.word || '').trim() || formattedRomanToken,
        meaning: (enCandidate.meaning || '').trim() || translateHindiMeaningToEnglish(hItem.meaning, formattedRomanToken),
      });
    } else {
      enHarmonized.push({
        word: formattedRomanToken,
        meaning: translateHindiMeaningToEnglish(hItem.meaning, formattedRomanToken),
      });
    }
  });

  return {
    hi: hiHarmonized,
    pb: pbHarmonized,
    en: enHarmonized,
  };
}

/**
 * Auto-corrects Sakhi object fields:
 * 1. Enforces 2-line doha in text
 * 2. Enforces "Satguru Kabir Saheb" in bhavarth
 * 3. Enforces 100% aligned word-to-word vocabulary in Hindi, Punjabi, and English
 */
export function sanitizeSakhi<T extends { 
  text: { hi: string; pb: string; en: string }; 
  bhavarth?: { hi: string; pb: string; en: string };
  contemplation?: { hi: string; pb: string; en: string };
  practicalApplication?: { hi: string; pb: string; en: string };
  samarpanPrayer?: { hi: string; pb: string; en: string };
  contextNote?: { hi: string; pb: string; en: string };
  wordMeanings?: { hi?: { word: string; meaning: string }[]; pb?: { word: string; meaning: string }[]; en?: { word: string; meaning: string }[] };
}>(sakhi: T): T {
  const normalizeProseTriple = (triple?: { hi: string; pb: string; en: string }) =>
    triple
      ? {
          hi: enforceCollectivePronouns(autoCorrectSacredText(triple.hi), 'hi'),
          pb: enforceCollectivePronouns(autoCorrectSacredText(triple.pb), 'pb'),
          en: enforceCollectivePronouns(triple.en, 'en'),
        }
      : undefined;

  return {
    ...sakhi,
    text: {
      hi: formatCoupletString(autoCorrectSacredText(sakhi.text.hi)),
      pb: formatCoupletString(autoCorrectSacredText(sakhi.text.pb)),
      en: formatCoupletString(sakhi.text.en),
    },
    bhavarth: sakhi.bhavarth ? {
      hi: enforceCollectivePronouns(enrichBhavarthWithNihAkshar(autoCorrectSacredText(sakhi.bhavarth.hi), 'hi'), 'hi'),
      pb: enforceCollectivePronouns(enrichBhavarthWithNihAkshar(autoCorrectSacredText(sakhi.bhavarth.pb), 'pb'), 'pb'),
      en: enforceCollectivePronouns(enrichBhavarthWithNihAkshar(autoCorrectSacredText(sakhi.bhavarth.en), 'en'), 'en'),
    } : undefined,
    contemplation: normalizeProseTriple(sakhi.contemplation),
    practicalApplication: normalizeProseTriple(sakhi.practicalApplication),
    samarpanPrayer: normalizeProseTriple(sakhi.samarpanPrayer),
    contextNote: normalizeProseTriple(sakhi.contextNote),
    wordMeanings: sakhi.wordMeanings ? harmonizeSakhiWordMeanings(sakhi.wordMeanings) : undefined,
  };
}

/**
 * Ensures Bhavarth consistently emphasizes Satguru Kabir Saheb's teachings on the 'Nih-Akshar' (Supreme Eternal) Satyanaam as foundational essence.
 */
export function enrichBhavarthWithNihAkshar(text: string, lang: 'hi' | 'pb' | 'en' = 'hi'): string {
  let enriched = ensureSatguruKabirSaheb(text || '');
  if (!enriched.trim()) {
    if (lang === 'pb') {
      return 'ਸਤਿਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਜੀ ਇਸ ਪਾਵਨ ਬਾਣੀ ਰਾਹੀਂ ਫਰਮਾਉਂਦੇ ਹਨ ਕਿ ਨਿਹਿ-ਅਕਸ਼ਰ (ਅਵਿਨਾਸ਼ੀ) ਸਤਯਨਾਮ ਦੇ ਅਜਪਾ ਸਿਮਰਨ ਅਤੇ ਸੁਰਤ-ਸ਼ਬਦ ਅਭਿਆਸ ਨਾਲ ਹੀ ਜੀਵ ਕਾਲ-ਮਾਇਆ ਦੇ ਬੰਧਨਾਂ ਤੋਂ ਮੁਕਤ ਹੋ ਕੇ ਸਤਲੋਕ ਨੂੰ ਪ੍ਰਾਪਤ ਹੁੰਦਾ ਹੈ।';
    } else if (lang === 'en') {
      return 'Through this sacred verse, Satguru Kabir Saheb emphasizes that by meditating upon the Nih-Akshar (Supreme Eternal) Satyanaam through Surat-Shabad Yoga, the soul transcends time and illusion to attain Satlok.';
    } else {
      return 'इस पावन वाणी के माध्यम से सतगुरु कबीर साहेब स्पष्ट करते हैं कि निह-अक्षर (परम अविनाशी) सत्यनाम के अनहद स्मरण एवं सुरति-शब्द योग की साधना से ही जीवात्मा काल और माया के बंधनों से मुक्त होकर सतलोक को प्राप्त होती है।';
    }
  }

  // Return natural text without adding mechanical suffix line
  return enriched;
}

/**
 * Normalizes prose commentary, reflections, prayers, and quiz explanations to humble
 * collective Sant-Vani pronouns ("हम / हमें / हमारी / हमारा", "ਅਸੀਂ / ਸਾਨੂੰ / ਸਾਡਾ", "we / us / our")
 * while strictly preserving anything inside quotation marks (e.g., original couplet quotes or `"मैं-पन"`).
 * NEVER call this function on raw sacred couplet texts (`sakhi.text`).
 */
export function enforceCollectivePronouns(text: string, lang: 'hi' | 'pb' | 'en' = 'hi'): string {
  if (!text) return '';

  // Split by quoted segments so verbatim verse quotes or philosophical terms like "मैं" stay untouched
  const parts = text.split(/("[^"]*"|'[^']*'|“[^”]*”|‘[^’]*’)/g);

  const transformSegment = (seg: string): string => {
    if (!seg) return seg;
    if (lang === 'hi') {
      let s = seg
        .replace(/(?<![\u0900-\u097F])मेरा(?![\u0900-\u097F])/g, 'हमारा')
        .replace(/(?<![\u0900-\u097F])मेरी(?![\u0900-\u097F])/g, 'हमारी')
        .replace(/(?<![\u0900-\u097F])मेरे(?![\u0900-\u097F])/g, 'हमारे')
        .replace(/(?<![\u0900-\u097F])मुझे(?![\u0900-\u097F])/g, 'हमें')
        .replace(/(?<![\u0900-\u097F])मुझको(?![\u0900-\u097F])/g, 'हमें')
        .replace(/(?<![\u0900-\u097F])मुझमें(?![\u0900-\u097F])/g, 'हममें')
        .replace(/(?<![\u0900-\u097F])मुझसे(?![\u0900-\u097F])/g, 'हमसे')
        .replace(/(?<![\u0900-\u097F])मुझ(?![\u0900-\u097F])/g, 'हम');

      if (/(?<![\u0900-\u097F])मैं(?![\u0900-\u097F\-])/.test(s)) {
        s = s
          .replace(/(?<![\u0900-\u097F])मैं(?![\u0900-\u097F\-])/g, 'हम')
          .replace(/ता हूँ/g, 'ते हैं')
          .replace(/ती हूँ/g, 'ते हैं')
          .replace(/रहा हूँ/g, 'रहे हैं')
          .replace(/रही हूँ/g, 'रहे हैं')
          .replace(/गया हूँ/g, 'गए हैं')
          .replace(/गई हूँ/g, 'गए हैं')
          .replace(/या हूँ/g, 'ए हैं')
          .replace(/आ हूँ/g, 'ए हैं')
          .replace(/ई हूँ/g, 'ए हैं')
          .replace(/(?<![\u0900-\u097F])हूँ(?![\u0900-\u097F])/g, 'हैं')
          .replace(/रहा है/g, 'रहे हैं')
          .replace(/सकूँ/g, 'सकें')
          .replace(/करूँ/g, 'करें')
          .replace(/पाऊँ/g, 'पाएं')
          .replace(/जाऊँ/g, 'जाएं')
          .replace(/रहूँ/g, 'रहें')
          .replace(/बनूँ/g, 'बनें')
          .replace(/चाहूँ/g, 'चाहें');
      }
      return s;
    }

    if (lang === 'pb') {
      let s = seg
        .replace(/(?<![\u0A00-\u0A7F])ਮੇਰਾ(?![\u0A00-\u0A7F])/g, 'ਸਾਡਾ')
        .replace(/(?<![\u0A00-\u0A7F])ਮੇਰੀ(?![\u0A00-\u0A7F])/g, 'ਸਾਡੀ')
        .replace(/(?<![\u0A00-\u0A7F])ਮੇਰੇ(?![\u0A00-\u0A7F])/g, 'ਸਾਡੇ')
        .replace(/(?<![\u0A00-\u0A7F])ਮੈਨੂੰ(?![\u0A00-\u0A7F])/g, 'ਸਾਨੂੰ')
        .replace(/(?<![\u0A00-\u0A7F])ਮੈਥੋਂ(?![\u0A00-\u0A7F])/g, 'ਸਾਡੇ ਤੋਂ');

      if (/(?<![\u0A00-\u0A7F])ਮੈਂ(?![\u0A00-\u0A7F\-])/.test(s)) {
        s = s
          .replace(/(?<![\u0A00-\u0A7F])ਮੈਂ(?![\u0A00-\u0A7F\-])/g, 'ਅਸੀਂ')
          .replace(/ਰਿਹਾ ਹਾਂ/g, 'ਰਹੇ ਹਾਂ')
          .replace(/ਰਹੀ ਹਾਂ/g, 'ਰਹੇ ਹਾਂ')
          .replace(/ਦਾ ਹਾਂ/g, 'ਦੇ ਹਾਂ')
          .replace(/ਦੀ ਹਾਂ/g, 'ਦੇ ਹਾਂ');
      }
      return s;
    }

    // English prose normalization
    return seg
      .replace(/\bMy\b/g, 'Our')
      .replace(/\bmy\b/g, 'our')
      .replace(/\bMine\b/g, 'Ours')
      .replace(/\bmine\b/g, 'ours')
      .replace(/\bMyself\b/g, 'Ourselves')
      .replace(/\bmyself\b/g, 'ourselves')
      .replace(/\bMe\b/g, 'Us')
      .replace(/\bme\b/g, 'us')
      .replace(/\bI am\b/g, 'We are')
      .replace(/\bAm I\b/g, 'Are we')
      .replace(/\bam I\b/g, 'are we')
      .replace(/\bI'm\b/g, "We're")
      .replace(/\bI have\b/g, 'We have')
      .replace(/\bDo I\b/g, 'Do we')
      .replace(/\bdo I\b/g, 'do we')
      .replace(/\bI\b(?=\s+[a-z])/g, (m, offset, str) => {
        const before = str.slice(0, offset).trim();
        return !before || /[.!?:\n]$/.test(before) ? 'We' : 'we';
      });
  };

  return parts
    .map((part, idx) => (idx % 2 === 1 ? part : transformSegment(part)))
    .join('');
}

/**
 * Dedicated sanitizer for Web Speech API / TTS engine:
 * 1. Strips all Unicode emojis & decorative symbols so TTS never reads "गुलाब" or "हाथ जोड़ना".
 * 2. Converts double/single dandas (॥, ।) into natural pauses (, or . ) without speaking symbol names.
 * 3. Strips markdown asterisks, brackets, and labels.
 * 4. Normalizes sacred spiritual pronunciation for Indian Hindi & Gurmukhi voices:
 *    - सद्गुरु -> सतगुरु
 *    - सतनाम -> सत्यनाम
 *    - साहब -> साहेब
 *    - सोऽहं / ओऽहं -> सोहं / ओहं (strips avagraha ऽ)
 *    - बन्दिछोर / बन्दीछोर -> बंदीछोर
 */
export function cleanTextForSpeech(rawText: string, langCode: 'hi' | 'pb' | 'en' = 'hi'): string {
  if (!rawText) return '';

  let text = String(rawText);

  // 1. Strip bracketed annotations like [साखी #1], (टेक), 【भावार्थ】
  text = text.replace(/\[[^\]]*\]/g, ' ');
  text = text.replace(/【[^】]*】/g, ' ');
  text = text.replace(/\(([^)]+)\)/g, ' $1 ');

  // 2. Strip Markdown formatting, decorative bullets, quotes, and zero-width characters
  text = text.replace(/[\u200B-\u200D\uFEFF]/g, '');
  text = text.replace(/[*_~`#^@$%&=+<>{}"'“”‘’—–…]/g, ' ');

  // 3. Strip all Unicode emojis and decorative symbols
  text = text.replace(/[\u{1F300}-\u{1F9FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{1FA00}-\u{1FAFF}\u{FE00}-\u{FE0F}\u{1F000}-\u{1F02F}\u{1F0A0}-\u{1F0FF}]/gu, ' ');
  text = text.replace(/[🌹🌸🌺🌷💐🌻🌼🌿🌾🍃🍂🍁✨⭐🌟💫🔥💥🙏🙌🤲👐👏🙇‍♂️🙇‍♀️📖📜🕯️🪔🪞💡💭🔔🎵🎶🎼🕊️🚩🔱🕉️☸️✝️☪️✡️☯️✦✧•●■□▪▫▲▼◆◇★☆]/gu, ' ');

  // 4. Convert single and double dandas into clean rhythmic pauses with leading space separation
  text = text.replace(/\s*॥+\s*/g, ', ');
  text = text.replace(/\s*।+\s*/g, ', ');
  text = text.replace(/\s*\|+\s*/g, ', ');

  // 5. Normalize sacred Hindi & Gurmukhi pronunciation in spoken buffer (never shown in UI)
  text = text
    .replace(/सद्गुरु/g, 'सत गुरु')
    .replace(/सतगुरु/g, 'सत गुरु')
    .replace(/ਸਤਿਗੁਰੂ/g, 'ਸਤਗੁਰੂ')
    .replace(/ਸਤਨਾਮ|ਸਤਿਨਾਮ(?!ੁ)|ਸਤਯਨਾਮ/g, 'ਸਤਯ ਨਾਮ')
    .replace(/सतनाम|सत्नाम|सत्यनाम/g, 'सत्य नाम')
    .replace(/साहब|साहिब/g, 'साहेब')
    .replace(/ਸਾਹਬ/g, 'ਸਾਹੇਬ')
    .replace(/(?<!ਗੁਰੂ\s+ਗ੍ਰੰਥ\s+|ਜਪੁਜੀ\s+|ਸੁਖਮਨੀ\s+|ਅਨੰਦ\s+|ਰਹਰਾਸਿ\s+)ਸਾਹਿਬ/g, 'ਸਾਹੇਬ')
    .replace(/सोऽहं/g, 'सोहं')
    .replace(/ओऽहं/g, 'ओहं')
    .replace(/ऽ/g, '')
    .replace(/बन्दिछोर|बन्दीछोर/g, 'बंदी छोर')
    .replace(/बंदीछोर/g, 'बंदी छोर')
    .replace(/ਬੰਦਿਛੋਰ/g, 'ਬੰਦੀਛੋਰ')
    // Clear chandrabindu glitch on पाँय/पांय -> पाय so Hindi TTS pronounces the final य cleanly
    .replace(/पाँय/g, 'पाय')
    .replace(/पांय/g, 'पाय')
    // Buffer Braj/Avadhi final '-आय' / '-ोय' syllables (e.g., पाय, बताय, जाय, होय) with a subtle schwa vowel before pauses so TTS doesn't clip final य
    .replace(/([\u0900-\u097F]+ा)य(?=\s*(?:[,.;?!]|$))/g, '$1य, ')
    .replace(/([\u0900-\u097F]+ो)य(?=\s*(?:[,.;?!]|$))/g, '$1य, ');

  // 6. Clean whitespace, newlines, and duplicate punctuation into smooth breathing cadence
  text = text.replace(/\r?\n+/g, ', ');
  text = text.replace(/\s*,\s*(?:,\s*)+/g, ', ');
  text = text.replace(/\s+/g, ' ').replace(/^[,\s.]+/, '').trim();

  if (text && langCode !== 'en' && !/[,.?!]$/.test(text)) {
    text = `${text},`;
  }

  return text;
}

const SMART_PASTE_TAG_PATTERN =
  /\[\/?(?:SLOT|TARGET_SLOT|SOURCE_SLOT|SOURCE_KEY|TITLE|TITLE_HI|TITLE_PA|TITLE_PB|TITLE_EN|SECTION|SECTION_ID|ORDER|INDEX|NUM|CHAPTER|NUMBER|REALM|ANG|ANG_NAME|RAAG|TYPE|AUTHOR|CATEGORY|TAGS|DEVANAGARI|GURMUKHI|ENGLISH|ENGLISH_TRANSLATION|ROMAN|MOOL_VANI|BODY|BODY_HI|BODY_PA|BODY_PB|BODY_EN|BHAVARTH|BHAVARTH_HI|BHAVARTH_PA|BHAVARTH_PB|BHAVARTH_EN|SARAL_BHAVARTH|SARAL_BHAVARTH_HI|SARAL_BHAVARTH_PA|SARAL_BHAVARTH_PB|SARAL_BHAVARTH_EN|JEEVAN_SANDESH|JEEVAN_SANDESH_HI|JEEVAN_SANDESH_PA|JEEVAN_SANDESH_PB|JEEVAN_SANDESH_EN|GLOSSARY|SHABDARTH|SHABDARTH_HI|SHABDARTH_PA|SHABDARTH_PB|SHABDARTH_EN|CHINTAN|CHINTAN_HI|CHINTAN_PA|CHINTAN_PB|CHINTAN_EN|CONTEMPLATION|ACHARAN|ACHARAN_HI|ACHARAN_PA|ACHARAN_PB|ACHARAN_EN|ACHARANA|ACHARANA_HI|ACHARANA_PA|ACHARANA_PB|ACHARANA_EN|PRACTICAL|SAMARPAN|SAMARPAN_HI|SAMARPAN_PA|SAMARPAN_PB|SAMARPAN_EN|PRAYER|PRASANG|PRASANG_HI|PRASANG_PA|PRASANG_PB|PRASANG_EN|CONTEXT|PANKTI|VERSE|OUTWARD|INWARD|SADHANA|DEEP_INSIGHT|DAILY_DISCIPLINE|JIGYASA|SATGURU_VANI|DOHA|SAKHI_NO|GRANTH|STEP_1_MOOL_VANI|STEP_1_ARTH|STEP_1_ARTH_HI|STEP_1_ARTH_PA|STEP_1_ARTH_PB|STEP_1_ARTH_EN|STEP_1_PATH_VIDHI_HI|STEP_2_SANDARBH|STEP_2_SANDARBH_HI|STEP_2_SANDARBH_PA|STEP_2_SANDARBH_PB|STEP_2_SANDARBH_EN|STEP_3_SHABDARTH|STEP_4_BHAVARTH_HI|STEP_4_PRERNA_HI|STEP_4_MANTHAN_HI|STEP_5_QUIZ|STEP_6_RAHASYA_HI|STEP_6_NISHKARSH_HI|STEP_7_SHIKSHA_HI|STEP_8_SAMANANTAR|STEP_9_CHINTAN_HI|STEP_10_DHYAN_HI|STEP_11_AASHIRVAD_HI|STEP_11_SANKALP_HI|RULE|TEXT|TEXT_HI|TEXT_PA|TEXT_PB|TEXT_EN|VANSH|NAME|NAME_HI|NAME_PA|NAME_PB|NAME_EN|PRAKATYA|CHADAR_TILAK|GADDI|GADDI_HI|GADDI_PA|GADDI_PB|GADDI_EN|SATLOK_GAMAN|NOTE|NOTE_HI|NOTE_PA|NOTE_PB|NOTE_EN|QUESTION|QUESTION_HI|QUESTION_PA|QUESTION_PB|QUESTION_EN|OPTIONS|OPTIONS_HI|OPTIONS_PA|OPTIONS_PB|OPTIONS_EN|ANSWER|ANSWER_INDEX|EXPLANATION|EXPLANATION_HI|EXPLANATION_PA|EXPLANATION_PB|EXPLANATION_EN|MEDIA_TYPE|MEDIA_URL|IMAGE_URL|VIDEO_URL|AUDIO_URL|URL|CAPTION|CAPTION_HI|CAPTION_PA|CAPTION_PB|CAPTION_EN|SUBTITLE|SUBTITLE_HI|SUBTITLE_PA|SUBTITLE_PB|SUBTITLE_EN|DESCRIPTION|DESCRIPTION_HI|DESCRIPTION_PA|DESCRIPTION_PB|DESCRIPTION_EN|SPEAKER|DURATION|SHABAD_NO|MEANING|LINE|LINES|HI|PA|PB|EN)(?:\s*:[^\]]*|\s+\d+)?\]/gi;

/**
 * Removes stray opening or closing Smart Paste markup tags such as
 * `[DEVANAGARI]`, `[/DEVANAGARI]`, `[/BHAVARTH]`, `[/BHAVARTH_PA]`, `[SLOT: X]`, etc.
 */
export function stripSmartPasteTags(rawText: string): string {
  if (!rawText) return '';
  return String(rawText)
    .replace(SMART_PASTE_TAG_PATTERN, '')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export const SACRED_FRAME_TOKENS: Record<
  'hi' | 'pb' | 'en',
  { top: string; bottom: string }
> = {
  hi: {
    top: '🌹।। सत्यनाम ।।🌹',
    bottom: '।। साहेब बंदगी साहेब ।। 🙏',
  },
  pb: {
    top: '🌹।। ਸਤਯਨਾਮ ।।🌹',
    bottom: '।। ਸਾਹੇਬ ਬੰਦਗੀ ਸਾਹੇਬ ।। 🙏',
  },
  en: {
    top: '🌹 || Satyanaam || 🌹',
    bottom: '|| Saheb Bandagi Saheb || 🙏',
  },
};

function isInvocationHeaderLine(line: string): boolean {
  const normalized = line
    .replace(/[🌹🌺🌸✨🙏।॥|/\\\-–—•·\[\]()\s]+/g, ' ')
    .trim()
    .toLowerCase();
  return (
    normalized === 'सत्यनाम' ||
    normalized === 'सतनाम' ||
    normalized === 'ਸਤਯਨਾਮ' ||
    normalized === 'ਸਤਨਾਮ' ||
    normalized === 'ਸਤਿਨਾਮ' ||
    normalized === 'satyanaam' ||
    normalized === 'satnaam' ||
    normalized === 'satnam'
  );
}

function isClosingSalutationLine(line: string): boolean {
  const normalized = line
    .replace(/[🌹🌺🌸✨🙏।॥|/\\\-–—•·\[\]()\s]+/g, ' ')
    .trim()
    .toLowerCase();
  return (
    normalized === 'साहेब बंदगी' ||
    normalized === 'साहेब बंदगी साहेब' ||
    normalized === 'साहेब बन्दगी साहेब' ||
    normalized === 'साहिब बंदगी साहिब' ||
    normalized === 'ਸਾਹੇਬ ਬੰਦਗੀ' ||
    normalized === 'ਸਾਹੇਬ ਬੰਦਗੀ ਸਾਹੇਬ' ||
    normalized === 'ਸਾਹਿਬ ਬੰਦਗੀ ਸਾਹਿਬ' ||
    normalized === 'saheb bandagi' ||
    normalized === 'saheb bandagi saheb' ||
    normalized === 'saheb bandgi saheb' ||
    normalized === 'sahib bandagi sahib'
  );
}

/**
 * Strips any pre-existing top/bottom invocation or closing salutation lines
 * from a pasted Sakhi WITHOUT altering a single word of the original Mool Sakhi body.
 */
export function stripSacredFraming(rawText: string): string {
  if (!rawText) return '';
  let text = String(rawText).trim();

  // Strip inline framing tokens if pasted on the same line
  text = text
    .replace(/^(?:🌹\s*)?(?:[।॥|]{1,2}\s*)?(?:सत्यनाम|सतनाम|ਸਤਯਨਾਮ|ਸਤਨਾਮ|ਸਤਿਨਾਮ|Satyanaam|Satnaam|Satnam)\s*(?:[।॥|]{1,2})?(?:\s*🌹)?\s*/gi, '')
    .replace(/\s*(?:[।॥|]{1,2}\s*)?(?:साहेब\s*बं?दगी(?:\s*साहेब)?|साहिब\s*बं?दगी(?:\s*साहिब)?|ਸਾਹੇਬ\s*ਬੰਦਗੀ(?:\s*ਸਾਹੇਬ)?|ਸਾਹਿਬ\s*ਬੰਦਗੀ(?:\s*ਸਾਹਿਬ)?|Saheb\s*Bandagi(?:\s*Saheb)?|Sahib\s*Bandagi(?:\s*Sahib)?)\s*(?:[।॥|]{1,2})?(?:\s*🙏)?$/gi, '');

  const lines = text.split(/\r?\n/).map((l) => l.trim());
  while (lines.length > 0 && (!lines[0] || isInvocationHeaderLine(lines[0]))) {
    lines.shift();
  }
  while (lines.length > 0 && (!lines[lines.length - 1] || isClosingSalutationLine(lines[lines.length - 1]))) {
    lines.pop();
  }

  return lines.filter((l, idx) => l !== '' || (idx > 0 && idx < lines.length - 1)).join('\n').trim();
}

/**
 * Ensures the Sakhi has strictly ONE sacred top header and ONE closing salutation
 * in the active UI language without double-wrapping or modifying Mool Sakhi text.
 */
export function applySacredFraming(
  rawText: string,
  lang: 'hi' | 'pb' | 'en' = 'hi'
): { top: string; body: string; bottom: string; full: string } {
  const { top, bottom } = SACRED_FRAME_TOKENS[lang] || SACRED_FRAME_TOKENS.hi;
  const body = stripSacredFraming(rawText);
  const full = body ? `${top}\n${body}\n${bottom}` : `${top}\n${bottom}`;
  return { top, body, bottom, full };
}

