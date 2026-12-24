/**
 * Devanagari to Gurmukhi / Punjabi Transliteration & Word Converter
 * Provides authentic, rule-based phonetic mapping for Kabir Vani, Ulatbaansi, and Sant Bhasha.
 */

// Consonants and Vowels mapping from Devanagari to Gurmukhi
const DEV_TO_GUR_MAP: Record<string, string> = {
  // Vowels (Independent)
 'अ': 'ਅ',
 'आ': 'ਆ',
 'इ': 'ਇ',
 'ई': 'ਈ',
 'उ': 'ਉ',
 'ऊ': 'ਊ',
 'ऋ': 'ਰਿ',
 'ए': 'ਏ',
 'ऐ': 'ਐ',
 'ओ': 'ਓ',
 'औ': 'ਔ',
  
  // Consonants
 'क': 'ਕ',
 'ख': 'ਖ',
 'ग': 'ਗ',
 'घ': 'ਘ',
 'ङ': 'ਙ',
 'च': 'ਚ',
 'छ': 'ਛ',
 'ज': 'ਜ',
 'झ': 'ਝ',
 'ञ': 'ਞ',
 'ट': 'ਟ',
 'ठ': 'ਠ',
 'ड': 'ਡ',
 'ढ': 'ਢ',
 'ण': 'ਣ',
 'त': 'ਤ',
 'थ': 'ਥ',
 'द': 'ਦ',
 'ध': 'ਧ',
 'न': 'ਨ',
 'प': 'ਪ',
 'फ': 'ਫ',
 'ब': 'ਬ',
 'भ': 'ਭ',
 'म': 'ਮ',
 'य': 'ਯ',
 'र': 'ਰ',
 'ल': 'ਲ',
 'व': 'ਵ',
 'श': 'ਸ਼',
 'ष': 'ਸ਼',
 'स': 'ਸ',
 'ह': 'ਹ',
 'क़': 'ਕ਼',
 'ख़': 'ਖ਼',
 'ग़': 'ਗ਼',
 'ज़': 'ਜ਼',
 'ड़': 'ੜ',
 'ढ़': 'ਢ',
 'फ़': 'ਫ਼',

  // Conjuncts
 'क्ष': 'ਕਸ਼',
 'त्र': 'ਤ੍ਰ',
 'ज्ञ': 'ਗ੍ਯ',
 'श्र': 'ਸ਼੍ਰ',

  // Dependent Matras
 'ा': 'ਾ',
 'ि': 'ਿ',
 'ी': 'ੀ',
 'ु': 'ੁ',
 'ू': 'ੂ',
 'ृ': '੍ਰਿ',
 'े': 'ੇ',
 'ै': 'ੈ',
 'ो': 'ੋ',
 'ौ': 'ੌ',
 'ॉ': 'ੌ',
 'ॅ': 'ੇ',

  // Modifiers
 'ं': 'ਂ',
 'ँ': 'ਂ',
 'ः': 'ਃ',
 '्': '',
 '़': '',
 'ऽ': '',

  // Numerals
 '०': '੦',
 '१': '੧',
 '२': '੨',
 '३': '੩',
 '४': '੪',
 '५': '੫',
 '६': '੬',
 '७': '੭',
 '८': '੮',
 '९': '੯',

  // Punctuation
 '।': '।',
 '॥': '॥',
};

// Common Sant Bhasha word substitutions for refined Gurmukhi/Punjabi readability
const WORD_TRANSLATIONS: Record<string, string> = {
 'सत्यनाम': 'ਸਤਯਨਾਮ',
 'सतनाम': 'ਸਤਯਨਾਮ',
 'सद्गुरु': 'ਸਤਗੁਰੂ',
 'सतगुरु': 'ਸਤਗੁਰੂ',
 'कबीर': 'ਕਬੀਰ',
 'साहेब': 'ਸਾਹੇਬ',
 'साहिब': 'ਸਾਹੇਬ',
 'उलटबांसियां': 'ਉਲਟਬਾਂਸੀਆਂ',
 'उलटबांसी': 'ਉਲਟਬਾਂਸੀ',
 'उलटबांसियों': 'ਉਲਟਬਾਂਸੀਆਂ',
 'अद्भुत': 'ਅਦਭੁਤ',
 'रहस्यमयी': 'ਰਹੱਸਮਈ',
 'रचनाएं': 'ਰਚਨਾਵਾਂ',
 'रचना': 'ਰਚਨਾ',
 'दिखने': 'ਦਿਖਣ',
 'असंभव': 'ਅਸੰਭਵ',
 'उल्टी': 'ਉਲਟੀ',
 'प्रतीत': 'ਪ੍ਰਤੀਤ',
 'आध्यात्मिक': 'ਅਧਿਆਤਮਕ',
 'दार्शनिक': 'ਦਾਰਸ਼ਨਿਕ',
 'अर्थ': 'ਅਰਥ',
 'गहरा': 'ਡੂੰਘਾ',
 'गहरे': 'ਡੂੰਘੇ',
 'लोक-मानस': 'ਲੋਕ-ਮਾਨਸ',
 'आंतरिक': 'ਅੰਦਰੂਨੀ',
 'योग-साधना': 'ਯੋਗ-ਸਾਧਨਾ',
 'योग': 'ਯੋਗ',
 'साधना': 'ਸਾਧਨਾ',
 'समझाने': 'ਸਮਝਾਉਣ',
 'विशिष्ट': 'ਵਿਲੱਖਣ',
 'शैली': 'ਸ਼ੈਲੀ',
 'प्रयोग': 'ਵਰਤੋਂ',
 'पहेलियों': 'ਬੁਝਾਰਤਾਂ',
 'पहेली': 'ਬੁਝਾਰਤ',
 'माध्यम': 'ਜ਼ਰੀਏ',
 'संसार': 'ਸੰਸਾਰ',
 'सत्य': 'ਸੱਚ',
 'अंतर्मुखी': 'ਅੰਤਰਮੁਖੀ',
 'भक्ति': 'ਭਗਤੀ',
 'मार्ग': 'ਮਾਰਗ',
 'दिखाया': 'ਦਿਖਾਇਆ',
 'छिपा': 'ਛੁਪਿਆ',
 'प्रसिद्ध': 'ਪ੍ਰਸਿੱਧ',
 'अनूठे': 'ਅਨੋਖੇ',
 'अत्यंत': 'ਬਹੁਤ ਹੀ',
 'सरल': 'ਸਰਲ',
 'साधक': 'ਸਾਧਕ',
 'भीतर': 'ਅੰਦਰ',
 'झांकने': 'ਝਾਕਣ',
 'गूढ़': 'ਗੂੜ੍ਹ',
 'विस्मयकारी': 'ਹੈਰਾਨੀਜਨਕ',
 'रस': 'ਰਸ',
 'भरी': 'ਭਰੀਆਂ',
 'वास्तविक': 'ਅਸਲੀ',
 'यौगिक': 'ਯੌਗਿਕ',
 'चेतना': 'ਚੇਤਨਾ',
 'बोध': 'ਬੋਧ',
 'ज्ञान': 'ਗਿਆਨ',
 'गुरु': 'ਗੁਰੂ',
 'चेला': 'ਚੇਲਾ',
 'सिंह': 'ਸ਼ੇਰ',
 'गाई': 'ਗਊ',
 'गाय': 'ਗਾਂ',
 'मन': 'ਮਨ',
 'इंद्रियां': 'ਇੰਦਰੀਆਂ',
 'इन्द्रियाँ': 'ਇੰਦਰੀਆਂ',
 'अहंकार': 'ਹੰਕਾਰ',
 'आत्मा': 'ਆਤਮਾ',
 'परमात्मा': 'ਪਰਮਾਤਮਾ',
 'माया': 'ਮਾਇਆ',
 'जीव': 'ਜੀਵ'
};

/**
 * Transliterates Devanagari text to Gurmukhi script directly
 */
export function devanagariToGurmukhi(devText: string): string {
  if (!devText) return '';

  let result = '';
  const len = devText.length;

  for (let i = 0; i < len; i++) {
    const char = devText[i];
    const nextChar = i + 1 < len ? devText[i + 1] : '';

    // Handle Nukta combinations if any
    const combo = char + nextChar;
    if (DEV_TO_GUR_MAP[combo]) {
      result += DEV_TO_GUR_MAP[combo];
      i++;
      continue;
    }

    if (DEV_TO_GUR_MAP[char] !== undefined) {
      result += DEV_TO_GUR_MAP[char];
    } else {
      result += char;
    }
  }

  // Refine Gurmukhi specific orthography & strip any residual stray Devanagari glyphs
  return result
    .replace(/\u0A01/g, 'ਂ')
    .replace(/[\u0900-\u097F]/g, '');
}

/**
 * Translates/Converts Hindi spiritual text into authentic Punjabi (Gurmukhi)
 * Word-to-word translation with fallback to phonetically accurate transliteration.
 */
export function hindiToPunjabiWordConverter(hindiText: string): string {
  if (!hindiText) return '';

  // Process word-by-word preserving spaces, punctuation, linebreaks
  const tokenRegex = /(\p{L}+|[^\p{L}]+)/gu;
  const tokens = hindiText.match(tokenRegex) || [hindiText];

  const convertedTokens = tokens.map((token) => {
    // Check if it's a word
    if (/^\p{L}+$/u.test(token)) {
      // Direct dictionary lookup
      if (WORD_TRANSLATIONS[token]) {
        return WORD_TRANSLATIONS[token];
      }
      // Lowercase check
      const lower = token.toLowerCase();
      if (WORD_TRANSLATIONS[lower]) {
        return WORD_TRANSLATIONS[lower];
      }
      // Phonetic transliteration to Gurmukhi
      return devanagariToGurmukhi(token);
    }
    // Return punctuation / spaces as is (transliterating danda if needed)
    return token.replace(/।/g, '।').replace(/॥/g, '॥');
  });

  return convertedTokens.join('');
}

/**
 * Provides comprehensive translation of the sacred Ulatbaansi introductory text
 * in Hindi, Punjabi (Gurmukhi), and English.
 */
export const SACRED_ULATBAANSI_DESCRIPTIONS = {
  hi: `पावन ग्रंथ परिचय: 'उलटबांसी' सतगुरु कबीर साहेब की वे अद्भुत और रहस्यमयी वाणियाँ हैं, जो सामान्य सांसारिक दृष्टि से उलटी या असंभव प्रतीत होती हैं, किंतु उनके भीतर गहरा आध्यात्मिक और यौगिक सत्य छिपा होता है।

गूढ़ उद्देश्य (एक सत्यनाम): बाहरी जगत की ओर बहती हुई मन और इंद्रियों की धारा को उलटकर (अंतर्मुखी बनाकर) सीधे अपने भीतर स्थित एक 'सत्यनाम' से जोड़ना ही उलटबांसी का वास्तविक रहस्य है।

पठन विधि: प्रत्येक उलटबांसी के साथ उसका बाह्य उल्टा दृश्य (प्रतीक-अर्थ) और अंतर्मुखी आध्यात्मिक भावार्थ दिया गया है, ताकि हर जिज्ञासु साधक इस गूढ़ ज्ञान को सहजता से समझकर ध्यान में उतर सके।`,

  pb: `ਪਾਵਨ ਗ੍ਰੰਥ ਪਰਿਚਯ: 'ਉਲਟਬਾਂਸੀ' ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦੀਆਂ ਉਹ ਅਦਭੁਤ ਅਤੇ ਰਹੱਸਮਈ ਬਾਣੀਆਂ ਹਨ, ਜੋ ਆਮ ਸੰਸਾਰਕ ਦ੍ਰਿਸ਼ਟੀ ਤੋਂ ਉਲਟ ਜਾਂ ਅਸੰਭਵ ਪ੍ਰਤੀਤ ਹੁੰਦੀਆਂ ਹਨ, ਪਰ ਉਹਨਾਂ ਦੇ ਅੰਦਰ ਡੂੰਘਾ ਆਤਮਿਕ ਸੱਚ ਲੁਕਿਆ ਹੁੰਦਾ ਹੈ।

ਗੂੜ੍ਹ ਉਦੇਸ਼ (ਇੱਕ ਸਤਯਨਾਮ): ਬਾਹਰੀ ਜਗਤ ਵੱਲ ਵਹਿੰਦੀ ਮਨ ਅਤੇ ਇੰਦਰੀਆਂ ਦੀ ਧਾਰਾ ਨੂੰ ਉਲਟਾ ਕੇ (ਅੰਤਰਮੁਖੀ ਬਣਾ ਕੇ) ਸਿੱਧਾ ਆਪਣੇ ਅੰਦਰ ਵਸਦੇ ਇੱਕ 'ਸਤਯਨਾਮ' ਨਾਲ ਜੋੜਨਾ ਹੀ ਉਲਟਬਾਂਸੀ ਦਾ ਅਸਲ ਭੇਦ ਹੈ।

ਪੜ੍ਹਨ ਵਿਧੀ: ਹਰ ਉਲਟਬਾਂਸੀ ਦੇ ਨਾਲ ਉਸਦਾ ਬਾਹਰੀ ਪ੍ਰਤੀਕ-ਅਰਥ ਅਤੇ ਅੰਤਰਮੁਖੀ ਆਤਮਿਕ ਭਾਵਅਰਥ ਦਿੱਤਾ ਗਿਆ ਹੈ, ਤਾਂ ਜੋ ਹਰ ਜਗਿਆਸੂ ਸਾਧਕ ਇਸ ਗੂੜ੍ਹ ਗਿਆਨ ਨੂੰ ਸਹਿਜਤਾ ਨਾਲ ਸਮਝ ਸਕੇ।`,

  en: `Sacred Scripture Overview: 'Ulatbansi' (upside-down mystic verses) are the wondrous, enigmatic compositions of Satguru Kabir Saheb that appear paradoxical to outward worldly eyes, yet conceal profound spiritual and yogic truth within.

Mystic Purpose (One Satyanaam): Reversing the outward flow of the mind and senses—turning awareness inward to unite directly with the single eternal 'Satyanaam' within—is the true secret of Ulatbansi.

Method of Study: Every Ulatbansi verse is accompanied by its outward symbolic imagery and inward spiritual essence, enabling every seeker to grasp this deep wisdom effortlessly.`
};
