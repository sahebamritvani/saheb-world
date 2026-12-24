import React, { useMemo } from 'react';
import { Language } from '../types';
import { useAppTheme } from '../theme/ThemeContext';
import { ALL_DASHBOARD_CARDS } from '../data/dashboardCardsCatalog';

export type SacredArtworkMotif =
  | 'scroll-lotus'
  | 'veena-scroll'
  | 'radiant-lamp'
  | 'virtue-wheel-16'
  | 'sun-dial'
  | 'mala-108'
  | 'breath-wave'
  | 'cosmos-14'
  | 'lineage-pillars'
  | 'chowka-diagram'
  | 'rehatnama-pillars'
  | 'nature-kudrat'
  | 'puzzle-medallion'
  | 'studio-scroll';

interface MotifResolution {
  motif: SacredArtworkMotif;
  caption: { hi: string; pb: string; en: string };
}

const MOTIF_CONFIG_BY_SLOT: Record<number, MotifResolution> = {
  // Scriptures (#1–#13)
  1: {
    motif: 'scroll-lotus',
    caption: { hi: 'पावन पोथी एवं प्रभात पद्म', pb: 'ਪਾਵਨ ਪੋਥੀ ਤੇ ਪ੍ਰਭਾਤ ਕਮਲ', en: 'Illuminated Gutka Scroll & Lotus' },
  },
  2: {
    motif: 'scroll-lotus',
    caption: { hi: 'साखी ग्रंथ एवं स्वर्ण आभा', pb: 'ਸਾਖੀ ਗ੍ਰੰਥ ਤੇ ਸੁਨਹਿਰੀ ਆਭਾ', en: 'Sacred Sakhi Scroll & Golden Light' },
  },
  3: {
    motif: 'scroll-lotus',
    caption: { hi: 'बीजक त्रिवेणी पांडुलिपि', pb: 'ਬੀਜਕ ਤ੍ਰਿਵੇਣੀ ਹੱਥ-ਲਿਖਤ', en: 'Bijak Scroll & Radiant Lotus' },
  },
  4: {
    motif: 'scroll-lotus',
    caption: { hi: 'स्वर्ण जड़ित ग्रंथावली ग्रंथ', pb: 'ਸੁਨਹਿਰੀ ਗ੍ਰੰਥਾਵਲੀ ਪੋਥੀ', en: 'Royal Granthavali Folio' },
  },
  5: {
    motif: 'cosmos-14',
    caption: { hi: 'कबीर सागर अमरलोक बोध', pb: 'ਕਬੀਰ ਸਾਗਰ ਅਮਰਲੋਕ ਬੋਧ', en: 'Kabir Sagar Cosmic Ocean' },
  },
  6: {
    motif: 'puzzle-medallion',
    caption: { hi: 'गूढ़ उलटबांसी प्रतीक मंडल', pb: 'ਗੂੜ੍ਹ ਉਲਟਬਾਂਸੀ ਪ੍ਰਤੀਕ ਮੰਡਲ', en: 'Mystic Ulatbaasi Emblem' },
  },
  7: {
    motif: 'veena-scroll',
    caption: { hi: 'राग-निबद्ध वीणा व शब्दावली', pb: 'ਰਾਗ-ਬੱਧ ਵੀਣਾ ਤੇ ਸ਼ਬਦਾਵਲੀ', en: 'Veena & Classical Raga Scroll' },
  },
  8: {
    motif: 'scroll-lotus',
    caption: { hi: 'स्वर्ण मंडप एवं पावन वाणी ग्रंथ', pb: 'ਸੁਨਹਿਰੀ ਮੰਡਪ ਤੇ ਪਾਵਨ ਬਾਣੀ ਗ੍ਰੰਥ', en: 'Canopied Golden Scripture Folio' },
  },
  9: {
    motif: 'radiant-lamp',
    caption: { hi: 'अंतर्घट ज्योति एवं दीदार', pb: 'ਅੰਤਰਘਟ ਜੋਤਿ ਤੇ ਦੀਦਾਰ', en: 'Inner Light & Serene Radiance' },
  },
  10: {
    motif: 'veena-scroll',
    caption: { hi: 'राग-ताली भजन एवं वीणा नाद', pb: 'ਰਾਗ-ਤਾਲੀ ਭਜਨ ਤੇ ਵੀਣਾ ਨਾਦ', en: 'Bhajan Scroll & Veena Harmonics' },
  },
  11: {
    motif: 'cosmos-14',
    caption: { hi: 'सत्यनाम एवं सारशब्द ज्योति', pb: 'ਸਤਯਨਾਮ ਤੇ ਸਾਰਸ਼ਬਦ ਜੋਤਿ', en: 'Satyanaam Concentric Light' },
  },
  12: {
    motif: 'scroll-lotus',
    caption: { hi: 'अमृतवाणी ५-चरणीय पावन ग्रंथ', pb: 'ਅੰਮ੍ਰਿਤਬਾਣੀ ੫-ਚਰਣੀ ਪਾਵਨ ਗ੍ਰੰਥ', en: 'Amritvani Manuscript & Lotus' },
  },
  13: {
    motif: 'scroll-lotus',
    caption: { hi: 'कंठस्थ साखी पांडुलिपि पत्रक', pb: 'ਕੰਠਸਥ ਸਾਖੀ ਪੱਤ੍ਰਿਕਾ', en: 'Sacred Memory Scroll Folios' },
  },

  // Darshan, Radio & Aarti (#14–#16, #21–#22)
  14: {
    motif: 'radiant-lamp',
    caption: { hi: 'दिव्य ज्योति दर्शन मंडप', pb: 'ਦਿਵਯ ਜੋਤਿ ਦਰਸ਼ਨ ਮੰਡਪ', en: 'Radiant Light & Lotus Darshan' },
  },
  15: {
    motif: 'veena-scroll',
    caption: { hi: 'अखंड वाणी तरंग एवं वीणा', pb: 'ਅਖੰਡ ਬਾਣੀ ਤਰੰਗ ਤੇ ਵੀਣਾ', en: 'Continuous Sacred Radio Waves' },
  },
  16: {
    motif: 'radiant-lamp',
    caption: { hi: 'संध्या आरती दीप व स्वर्ण आभा', pb: 'ਸੰਧਿਆ ਆਰਤੀ ਦੀਪ ਤੇ ਆਭਾ', en: 'Ceremonial Aarti Lamp & Rays' },
  },
  17: {
    motif: 'virtue-wheel-16',
    caption: { hi: '१६ दल आत्मा भूषण ज्ञान-चक्र', pb: '੧੬ ਦਲ ਆਤਮ-ਭੂਸ਼ਣ ਗਿਆਨ-ਚੱਕਰ', en: '16-Petal Soul Virtue Wheel' },
  },
  18: {
    motif: 'puzzle-medallion',
    caption: { hi: 'सद्विवेक मार्गदर्शन प्रश्न-चक्र', pb: 'ਸਦਵਿਵੇਕ ਮਾਰਗਦਰਸ਼ਨ ਪ੍ਰਸ਼ਨ-ਚੱਕਰ', en: 'Prashna-Chakra Compass' },
  },
  19: {
    motif: 'rehatnama-pillars',
    caption: { hi: '१० महासूत्र स्वर्ण स्तंभ', pb: '੧੦ ਮਹਾਸੂਤਰ ਸੁਨਹਿਰੀ ਥੰਮ੍ਹ', en: 'Ten Sacred Sutra Pillars' },
  },
  20: {
    motif: 'sun-dial',
    caption: { hi: 'ब्रह्ममुहूर्त व सात्विक सूर्य-घड़ी', pb: 'ਬ੍ਰਹਮਮੁਹੂਰਤ ਤੇ ਸਾਤਵਿਕ ਸੂਰਜ-ਘੜੀ', en: 'Brahmamuhurta Routine Sun-Dial' },
  },
  21: {
    motif: 'radiant-lamp',
    caption: { hi: 'अलौकिक चित्र दीर्घा मंडप', pb: 'ਅਲੌਕਿਕ ਚਿੱਤਰ ਗੈਲਰੀ ਮੰਡਪ', en: 'Arched Light & Lotus Gallery' },
  },
  22: {
    motif: 'chowka-diagram',
    caption: { hi: 'पावन चौका आरती दीप-मंडल', pb: 'ਪਾਵਨ ਚੌਕਾ ਆਰਤੀ ਦੀਪ-ਮੰਡਲ', en: 'Chouka Aarti Sacred Mandala' },
  },

  // Sadhana, Simran & Audio (#23–#32)
  23: {
    motif: 'studio-scroll',
    caption: { hi: 'शंका-समाधान संवाद पोथी', pb: 'ਸ਼ੰਕਾ-ਸਮਾਧਾਨ ਸੰਵਾਦ ਪੋਥੀ', en: 'Dialogue Scroll of Wisdom' },
  },
  24: {
    motif: 'mala-108',
    caption: { hi: '१०८ मनका पावन सुमिरन माला', pb: '੧੦੮ ਮਣਕਾ ਪਾਵਨ ਸਿਮਰਨ ਮਾਲਾ', en: '108-Bead Satyanaam Mala' },
  },
  25: {
    motif: 'breath-wave',
    caption: { hi: 'अजपा जाप श्वास-सुरति तरंग', pb: 'ਅਜਪਾ ਜਾਪ ਸੁਆਸ-ਸੁਰਤਿ ਤਰੰਗ', en: 'Harmonic Ajapa Breath-Wave' },
  },
  26: {
    motif: 'studio-scroll',
    caption: { hi: 'निष्काम सेवा व दशांश लेख', pb: 'ਨਿਸ਼ਕਾਮ ਸੇਵਾ ਤੇ ਦਸ਼ਾਂਸ਼ ਲੇਖ', en: 'Seva & Dashansh Scroll' },
  },
  27: {
    motif: 'cosmos-14',
    caption: { hi: 'साधना सोपान एवं प्रगति शिखर', pb: 'ਸਾਧਨਾ ਸੋਪਾਨ ਤੇ ਪ੍ਰਗਤੀ ਸਿਖਰ', en: 'Ascending Sadhana Terraces' },
  },
  28: {
    motif: 'lineage-pillars',
    caption: { hi: 'परिवार स्वाध्याय व सत्संग आलोक', pb: 'ਪਰਿਵਾਰ ਸਵਾਧਿਆਏ ਤੇ ਸਤਿਸੰਗ ਆਲੋਕ', en: 'Unified Family Study Lanterns' },
  },
  29: {
    motif: 'sun-dial',
    caption: { hi: 'पूनो व उत्सव चंद्र-सूर्य चक्र', pb: 'ਪੂਨੋ ਤੇ ਉਤਸਵ ਚੰਦ-ਸੂਰਜ ਚੱਕਰ', en: 'Lunar-Solar Parva Cycle' },
  },
  30: {
    motif: 'veena-scroll',
    caption: { hi: 'संत-मिलनी सत्संग संवाद', pb: 'ਸੰਤ-ਮਿਲਣੀ ਸਤਿਸੰਗ ਸੰਵਾਦ', en: 'Satsang Harmony Motif' },
  },
  31: {
    motif: 'veena-scroll',
    caption: { hi: 'अमर वाणी वीणा ध्वनि-तरंग', pb: 'ਅਮਰ ਬਾਣੀ ਵੀਣਾ ਧੁਨੀ-ਤਰੰਗ', en: 'Sound-Wave Veena Emblem' },
  },
  32: {
    motif: 'veena-scroll',
    caption: { hi: 'सत्संग प्रवचन मंडप व नाद', pb: 'ਸਤਿਸੰਗ ਪ੍ਰਵਚਨ ਮੰਡਪ ਤੇ ਨਾਦ', en: 'Discourse Pavilion & Radiance' },
  },

  // Swadhyay, Quizzes & Lineage (#33–#42)
  33: {
    motif: 'scroll-lotus',
    caption: { hi: '११-चरणीय स्वाध्याय ज्ञान पत्र', pb: '੧੧-ਚਰਣੀ ਸਵਾਧਿਆਏ ਗਿਆਨ ਪੱਤਰ', en: '11-Step Swadhyay Scroll' },
  },
  34: {
    motif: 'puzzle-medallion',
    caption: { hi: 'उलटबांसी ज्यामितीय प्रहेलिका', pb: 'ਉਲਟਬਾਂਸੀ ਜਿਓਮੈਟ੍ਰਿਕ ਬੁਝਾਰਤ', en: 'Geometric Puzzle Emblem' },
  },
  35: {
    motif: 'puzzle-medallion',
    caption: { hi: 'दोहा स्मृति स्वर्ण संयोजन', pb: 'ਦੋਹਾ ਸਮ੍ਰਿਤੀ ਸੁਨਹਿਰੀ ਜੋੜ', en: 'Memory Scroll Medallion' },
  },
  36: {
    motif: 'nature-kudrat',
    caption: { hi: 'काल-चेतावनी सरिता व कमल', pb: 'ਕਾਲ-ਚੇਤਾਵਨੀ ਨਦੀ ਤੇ ਕਮਲ', en: 'River of Time & Unmoved Lotus' },
  },
  37: {
    motif: 'studio-scroll',
    caption: { hi: 'संधुक्कड़ी शब्दकोश पांडुलिपि', pb: 'ਸੰਧੁੱਕੜੀ ਸ਼ਬਦਕੋਸ਼ ਹੱਥ-ਲਿਖਤ', en: 'Illuminated Lexicon Scroll' },
  },
  38: {
    motif: 'lineage-pillars',
    caption: { hi: 'चारों युग प्राकट्य स्वर्ण स्तंभ', pb: 'ਚਾਰੇ ਜੁੱਗ ਪ੍ਰਕਾਸ਼ ਸੁਨਹਿਰੀ ਥੰਮ੍ਹ', en: 'Four-Era Golden Pillars' },
  },
  39: {
    motif: 'nature-kudrat',
    caption: { hi: 'लहरतारा सरोवर एवं दिव्य कमल', pb: 'ਲਹਿਰਤਾਰਾ ਸਰੋਵਰ ਤੇ ਦਿਵਯ ਕਮਲ', en: 'Lahartara Lotus & Dawn Sun' },
  },
  40: {
    motif: 'lineage-pillars',
    caption: { hi: '४२ वंश आचार्य परंपरा स्तंभ', pb: '੪੨ ਵੰਸ਼ ਆਚਾਰਯ ਪਰੰਪਰਾ ਥੰਮ੍ਹ', en: 'Golden Pillar Lineage Diagram' },
  },
  41: {
    motif: 'rehatnama-pillars',
    caption: { hi: '५-चरणीय सत्संग प्रवचन तोरण', pb: '੫-ਚਰਣੀ ਸਤਿਸੰਗ ਪ੍ਰਵਚਨ ਤੋਰਣ', en: 'Five-Stage Discourse Arches' },
  },
  42: {
    motif: 'chowka-diagram',
    caption: { hi: 'चरणबद्ध चौका-आरती मानचित्र', pb: 'ਪੜਾਅਵਾਰ ਚੌਕਾ-ਆਰਤੀ ਨਕਸ਼ਾ', en: 'Step-by-Step Chowka Diagram' },
  },

  // Calendar, Teerth, Cosmos & Studios (#43–#60)
  43: {
    motif: 'sun-dial',
    caption: { hi: 'साहेब जंत्री पंचांग चक्र', pb: 'ਸਾਹੇਬ ਜੰਤਰੀ ਪੰਚਾਂਗ ਚੱਕਰ', en: 'Lunar-Solar Jantri Dial' },
  },
  44: {
    motif: 'nature-kudrat',
    caption: { hi: 'पावन तीर्थ तट व प्रातः आलोक', pb: 'ਪਾਵਨ ਤੀਰਥ ਘਾਟ ਤੇ ਪ੍ਰਭਾਤ ਆਲੋਕ', en: 'Sacred Riverfront & Pilgrimage Rays' },
  },
  45: {
    motif: 'cosmos-14',
    caption: { hi: '१४ लोक सृष्टि ब्रह्मांड पिरामिड', pb: '੧੪ ਲੋਕ ਸ੍ਰਿਸ਼ਟੀ ਬ੍ਰਹਿਮੰਡ ਕ੍ਰਮ', en: '14-Loka Cosmic Hierarchy' },
  },
  46: {
    motif: 'puzzle-medallion',
    caption: { hi: 'समग्र ग्रंथ गहन खोज किरण', pb: 'ਸਮੁੱਚੀ ਗ੍ਰੰਥ ਖੋਜ ਕਿਰਣ', en: 'Focused Light Scripture Lens' },
  },
  47: {
    motif: 'studio-scroll',
    caption: { hi: 'आत्म-चिंतन निजी ग्रंथ व लेखनी', pb: 'ਆਤਮ-ਚਿੰਤਨ ਨਿੱਜੀ ਡਾਇਰੀ ਤੇ ਕਲਮ', en: 'Contemplation Journal & Quill' },
  },
  48: {
    motif: 'studio-scroll',
    caption: { hi: 'स्वर्ण अलंकृत वाणी कार्ड पटल', pb: 'ਸੁਨਹਿਰੀ ਬਾਣੀ ਕਾਰਡ ਫ੍ਰੇਮ', en: 'Gold Filigree Vani Studio Frame' },
  },
  49: {
    motif: 'studio-scroll',
    caption: { hi: 'शुद्ध वाणी संपादन पत्रक', pb: 'ਸ਼ੁੱਧ ਬਾਣੀ ਸੰਪਾਦਨ ਪੱਤਰ', en: 'Purified Manuscript Scroll' },
  },
  50: {
    motif: 'puzzle-medallion',
    caption: { hi: 'ऑफ़लाइन सुरक्षा एवं संरक्षण कवच', pb: 'ਆਫ਼ਲਾਈਨ ਸੁਰੱਖਿਆ ਤੇ ਸੰਭਾਲ ਕਵਚ', en: 'Sacred Shield & Offline Health' },
  },
  51: {
    motif: 'scroll-lotus',
    caption: { hi: 'स्वाध्याय उपयोगकर्ता मार्गदर्शिका', pb: 'ਸਵਾਧਿਆਏ ਉਪਭੋਗਤਾ ਮਾਰਗਦਰਸ਼ਿਕਾ', en: 'Illuminated Compass & Guidebook' },
  },
  52: {
    motif: 'studio-scroll',
    caption: { hi: 'साहेब वर्ल्ड सात्विक धरोहर', pb: 'ਸਾਹੇਬ ਵਰਲਡ ਸਾਤਵਿਕ ਵਿਰਾਸਤ', en: 'Saheb World Heritage Crest' },
  },
  53: {
    motif: 'studio-scroll',
    caption: { hi: 'प्रामाणिक ग्रंथ संदर्भ प्रमाण', pb: 'ਪ੍ਰਮਾਣਿਕ ਗ੍ਰੰਥ ਹਵਾਲਾ ਪ੍ਰਮਾਣ', en: 'Scriptural Integrity Scroll' },
  },
  54: {
    motif: 'studio-scroll',
    caption: { hi: 'निजी डेटा व गोपनीयता रक्षा', pb: 'ਨਿੱਜੀ ਡੇਟਾ ਤੇ ਗੋਪਨੀਯਤਾ ਸੁਰੱਖਿਆ', en: 'Private Sanctuary Seal' },
  },
  55: {
    motif: 'nature-kudrat',
    caption: { hi: 'कुदरत पर्वत, सरिता व उदीयमान सूर्य', pb: 'ਕੁਦਰਤ ਪਹਾੜ, ਨਦੀ ਤੇ ਚੜ੍ਹਦਾ ਸੂਰਜ', en: 'Kudrat Sunrise, Peaks & River' },
  },
  56: {
    motif: 'nature-kudrat',
    caption: { hi: 'अडिग पर्वत व सात्विक संकल्प शिखर', pb: 'ਅਡਿੱਗ ਪਹਾੜ ਤੇ ਸਾਤਵਿਕ ਸੰਕਲਪ ਸਿਖਰ', en: 'Steadfast Peak & Dawn Lotus' },
  },
  57: {
    motif: 'puzzle-medallion',
    caption: { hi: 'कबीर ज्ञान स्वर्ण प्रशस्ति चक्र', pb: 'ਕਬੀਰ ਗਿਆਨ ਸੁਨਹਿਰੀ ਪ੍ਰਸ਼ੰਸਾ ਚੱਕਰ', en: 'Laurel Filigree Wisdom Medallion' },
  },
  58: {
    motif: 'rehatnama-pillars',
    caption: { hi: 'रहतनामा के ५० पावन धर्म-स्तंभ', pb: 'ਰਹਤਨਾਮੇ ਦੇ ੫੦ ਪਾਵਨ ਧਰਮ-ਥੰਮ੍ਹ', en: '50 Rahatnama Sacred Pillars' },
  },
  59: {
    motif: 'breath-wave',
    caption: { hi: 'प्रशांत सरोवर एवं समत्व कमल', pb: 'ਸ਼ਾਂਤ ਸਰੋਵਰ ਤੇ ਸਮਤਾ ਕਮਲ', en: 'Still Twilight Pond & Peace Lotus' },
  },
  60: {
    motif: 'lineage-pillars',
    caption: { hi: 'गृहस्थ संस्कार एवं बाल वाटिका आलोक', pb: 'ਗ੍ਰਿਹਸਥ ਸੰਸਕਾਰ ਤੇ ਬਾਲ ਬਾਟਿਕਾ ਆਲੋਕ', en: 'Sanskar Courtyard & Sunlit Lotus' },
  },
};

export interface SlotSacredArtworkProps {
  slotId: number;
  language: Language;
  customTitle?: string;
  compact?: boolean;
}

export const SlotSacredArtwork: React.FC<SlotSacredArtworkProps> = ({
  slotId,
  language,
  customTitle,
  compact = false,
}) => {
  const { isDarkMode, theme } = useAppTheme();

  const safeSlotId = Math.min(60, Math.max(1, Math.round(slotId) || 1));

  const cardMeta = useMemo(
    () => ALL_DASHBOARD_CARDS.find((c) => c.slotNumber === safeSlotId),
    [safeSlotId]
  );

  const spec = MOTIF_CONFIG_BY_SLOT[safeSlotId] || MOTIF_CONFIG_BY_SLOT[1];
  const resolvedTitle =
    customTitle ||
    (cardMeta ? cardMeta.title[language] || cardMeta.title.hi : `Slot #${safeSlotId}`);

  const invocation =
    language === 'pb' ? '॥ ਸਤਯਨਾਮ ॥' : language === 'en' ? '॥ Satyanaam ॥' : '॥ सत्यनाम ॥';

  const bgGradStart = isDarkMode ? '#271A10' : '#FFFDF7';
  const bgGradMid = isDarkMode ? '#1C130C' : '#FBF1DB';
  const bgGradEnd = isDarkMode ? '#140D08' : '#F3E1BF';
  const goldStroke = isDarkMode ? '#D4A359' : '#B47B1B';
  const goldSoft = isDarkMode ? '#FDE68A' : '#D97706';
  const maroonInk = isDarkMode ? '#FDE68A' : '#7A1E08';
  const subInk = isDarkMode ? '#D6C29F' : '#5E432C';
  const scrollFill = isDarkMode ? '#302114' : '#FFFBF0';

  const renderCenterMotif = () => {
    switch (spec.motif) {
      case 'virtue-wheel-16': {
        // Slot #17 — 16-Petal Soul Virtue Wheel
        const petals = Array.from({ length: 16 }, (_, idx) => idx * 22.5);
        return (
          <g transform="translate(440, 102)">
            <circle cx="0" cy="0" r="68" fill="none" stroke={goldStroke} strokeWidth="1.5" strokeDasharray="4 3" />
            <circle cx="0" cy="0" r="58" fill={scrollFill} fillOpacity="0.65" stroke={goldStroke} strokeWidth="1.2" />
            {petals.map((deg) => (
              <path
                key={deg}
                d="M0,-24 C6,-38 6,-52 0,-60 C-6,-52 -6,-38 0,-24 Z"
                fill={goldSoft}
                fillOpacity="0.28"
                stroke={goldStroke}
                strokeWidth="1.1"
                transform={`rotate(${deg})`}
              />
            ))}
            <circle cx="0" cy="0" r="24" fill={isDarkMode ? '#3B230E' : '#FEF3C7'} stroke={goldStroke} strokeWidth="2" />
            <circle cx="0" cy="0" r="17" fill="none" stroke={goldSoft} strokeWidth="0.9" />
            <text x="0" y="4" textAnchor="middle" fill={maroonInk} fontSize="11.5" fontWeight="800" fontFamily="serif">
              {language === 'pb' ? '੧੬ ਗੁਣ' : language === 'en' ? '16 Virtues' : '१६ गुण'}
            </text>
          </g>
        );
      }

      case 'mala-108': {
        // Slot #24 — 108-Bead Mala (rendered with crisp geometric beads around luminous core + Sumeru bead)
        const beadAngles = Array.from({ length: 36 }, (_, i) => (i * 360) / 36);
        return (
          <g transform="translate(440, 102)">
            <circle cx="0" cy="0" r="58" fill="none" stroke={goldStroke} strokeWidth="1.2" strokeOpacity="0.6" />
            {beadAngles.map((deg) => {
              const rad = (deg * Math.PI) / 180;
              const bx = Math.sin(rad) * 56;
              const by = -Math.cos(rad) * 56;
              const isSumeru = deg === 0;
              return (
                <circle
                  key={deg}
                  cx={bx}
                  cy={by}
                  r={isSumeru ? 6.2 : 3.2}
                  fill={isSumeru ? maroonInk : goldSoft}
                  stroke={goldStroke}
                  strokeWidth="1"
                />
              );
            })}
            {/* Sumeru Crown & Silk Tassel */}
            <path d="M-4,-63 L0,-75 L4,-63 Z" fill={maroonInk} />
            <line x1="0" y1="-75" x2="-6" y2="-84" stroke={goldStroke} strokeWidth="1.3" />
            <line x1="0" y1="-75" x2="6" y2="-84" stroke={goldStroke} strokeWidth="1.3" />
            <circle cx="0" cy="0" r="36" fill={scrollFill} fillOpacity="0.82" stroke={goldStroke} strokeWidth="1.4" />
            <text x="0" y="5" textAnchor="middle" fill={maroonInk} fontSize="13.5" fontWeight="900" fontFamily="serif">
              {language === 'pb' ? '੧੦੮ ਮਣਕੇ' : language === 'en' ? '108 Beads' : '१०८ मनके'}
            </text>
          </g>
        );
      }

      case 'breath-wave': {
        // Slot #25 & #59 — Harmonic Breath-Wave & Calm Lotus Lake
        return (
          <g transform="translate(440, 105)">
            <path
              d="M-240,10 C-180,-35 -120,-35 -60,10 C0,55 60,55 120,10 C180,-35 240,-35 270,0"
              fill="none"
              stroke={goldStroke}
              strokeWidth="2.2"
              strokeOpacity="0.78"
            />
            <path
              d="M-240,22 C-170,-18 -110,-18 -45,22 C20,62 80,62 145,22 C200,-12 245,-10 270,12"
              fill="none"
              stroke={goldSoft}
              strokeWidth="1.3"
              strokeDasharray="5 4"
            />
            {/* Calm Floating Lotus */}
            <g transform="translate(0, 6)">
              {[-35, -18, 0, 18, 35].map((ang) => (
                <path
                  key={ang}
                  d="M0,12 C9,-6 9,-22 0,-32 C-9,-22 -9,-6 0,12 Z"
                  fill={goldSoft}
                  fillOpacity="0.28"
                  stroke={goldStroke}
                  strokeWidth="1.3"
                  transform={`rotate(${ang})`}
                />
              ))}
              <line x1="-88" y1="16" x2="88" y2="16" stroke={goldStroke} strokeWidth="1.4" strokeOpacity="0.65" />
            </g>
          </g>
        );
      }

      case 'sun-dial': {
        // Slot #20, #29, #43 — Rising Sun-Dial / Brahmamuhurta & Lunar-Solar Almanac
        const rays = Array.from({ length: 13 }, (_, i) => -78 + i * 13);
        return (
          <g transform="translate(440, 126)">
            {/* Concentric Sun-Dial Arcs */}
            <path d="M-120,0 A120,120 0 0,1 120,0" fill="none" stroke={goldStroke} strokeWidth="1.8" />
            <path d="M-90,0 A90,90 0 0,1 90,0" fill={scrollFill} fillOpacity="0.65" stroke={goldSoft} strokeWidth="1.2" strokeDasharray="4 4" />
            {rays.map((deg) => (
              <line
                key={deg}
                x1="0"
                y1="-42"
                x2="0"
                y2="-72"
                stroke={goldStroke}
                strokeWidth="1.4"
                strokeOpacity="0.7"
                transform={`rotate(${deg})`}
              />
            ))}
            <circle cx="0" cy="0" r="34" fill={goldSoft} fillOpacity="0.34" stroke={goldStroke} strokeWidth="2" />
            <line x1="-175" y1="0" x2="175" y2="0" stroke={goldStroke} strokeWidth="2" />
            {/* Dial Gnomon */}
            <path d="M-7,0 L0,-30 L7,0 Z" fill={maroonInk} fillOpacity="0.82" />
          </g>
        );
      }

      case 'veena-scroll': {
        // Slots #7, #10, #15, #30, #31, #32 — Classical Veena & Sound-Wave Scrolls
        return (
          <g transform="translate(440, 102)">
            {/* Sound-Wave Cones Left & Right */}
            {[-1, 1].map((side) => (
              <g key={side} transform={`scale(${side}, 1)`}>
                <path d="M90,-22 Q112,0 90,22" fill="none" stroke={goldStroke} strokeWidth="1.6" strokeOpacity="0.75" />
                <path d="M112,-32 Q140,0 112,32" fill="none" stroke={goldStroke} strokeWidth="1.3" strokeOpacity="0.55" />
                <path d="M134,-42 Q168,0 134,42" fill="none" stroke={goldSoft} strokeWidth="1.1" strokeOpacity="0.4" />
              </g>
            ))}
            {/* Scroll Backdrop */}
            <rect x="-76" y="-42" width="152" height="84" rx="10" fill={scrollFill} stroke={goldStroke} strokeWidth="1.6" />
            {/* Classical Veena */}
            <g transform="rotate(-14)">
              <circle cx="-32" cy="10" r="21" fill={goldSoft} fillOpacity="0.32" stroke={goldStroke} strokeWidth="1.8" />
              <circle cx="-32" cy="10" r="9" fill="none" stroke={goldStroke} strokeWidth="1.1" />
              <circle cx="38" cy="-8" r="11" fill={goldSoft} fillOpacity="0.28" stroke={goldStroke} strokeWidth="1.5" />
              <rect x="-20" y="-4" width="66" height="8" rx="4" fill={maroonInk} fillOpacity="0.82" />
              <line x1="-45" y1="6" x2="48" y2="-1" stroke={goldSoft} strokeWidth="1" />
              <line x1="-45" y1="10" x2="48" y2="2" stroke={goldSoft} strokeWidth="1" />
              <line x1="-45" y1="14" x2="48" y2="5" stroke={goldSoft} strokeWidth="1" />
            </g>
          </g>
        );
      }

      case 'radiant-lamp': {
        // Slots #9, #14, #16, #21 — Radiant Light Rays & Ceremonial Brass Lamp Motif
        return (
          <g transform="translate(440, 108)">
            {/* Radiant Sunbeams */}
            {[-60, -40, -20, 0, 20, 40, 60].map((deg) => (
              <line
                key={deg}
                x1="0"
                y1="-20"
                x2="0"
                y2="-74"
                stroke={goldSoft}
                strokeWidth="1.5"
                strokeOpacity="0.45"
                transform={`rotate(${deg})`}
              />
            ))}
            {/* Ceremonial Sacred Lotus Base */}
            {[-48, -24, 0, 24, 48].map((deg) => (
              <path
                key={deg}
                d="M0,26 C8,8 8,-8 0,-18 C-8,-8 -8,8 0,26 Z"
                fill={goldSoft}
                fillOpacity="0.24"
                stroke={goldStroke}
                strokeWidth="1.2"
                transform={`translate(0, 8) rotate(${deg})`}
              />
            ))}
            {/* Brass Diya Bowl & Luminous Flame */}
            <path d="M-36,14 Q0,38 36,14 L24,26 L-24,26 Z" fill={goldStroke} />
            <ellipse cx="0" cy="14" rx="34" ry="7" fill={scrollFill} stroke={goldStroke} strokeWidth="1.5" />
            <path d="M0,-28 C12,-10 10,6 0,12 C-10,6 -12,-10 0,-28 Z" fill="#F59E0B" stroke={maroonInk} strokeWidth="1.2" />
            <path d="M0,-16 C6,-4 5,4 0,8 C-5,4 -6,-4 0,-16 Z" fill="#FEF3C7" />
          </g>
        );
      }

      case 'lineage-pillars': {
        // Slots #28, #38, #40, #60 — Golden Pillar Lineage Diagram & Heritage Arch
        const pillars = [-150, -90, -30, 30, 90, 150];
        return (
          <g transform="translate(440, 108)">
            <line x1="-195" y1="36" x2="195" y2="36" stroke={goldStroke} strokeWidth="2.2" />
            {/* Arch linking golden pillars */}
            <path d="M-165,-34 Q0,-76 165,-34" fill="none" stroke={goldStroke} strokeWidth="2" />
            <path d="M-165,-26 Q0,-66 165,-26" fill="none" stroke={goldSoft} strokeWidth="1" strokeDasharray="3 3" />
            {pillars.map((px, i) => {
              const isCenter = i === 2 || i === 3;
              return (
                <g key={px} transform={`translate(${px}, 0)`}>
                  <rect
                    x="-11"
                    y={isCenter ? -38 : -30}
                    width="22"
                    height={isCenter ? 74 : 66}
                    rx="3"
                    fill={scrollFill}
                    stroke={goldStroke}
                    strokeWidth="1.5"
                  />
                  <circle cx="0" cy={isCenter ? -38 : -30} r="5.5" fill={goldSoft} stroke={goldStroke} strokeWidth="1.2" />
                </g>
              );
            })}
            {/* Central Radiant Crest */}
            <circle cx="0" cy="-42" r="15" fill={isDarkMode ? '#3B230E' : '#FEF3C7'} stroke={goldStroke} strokeWidth="1.8" />
          </g>
        );
      }

      case 'chowka-diagram': {
        // Slots #22 & #42 — Step-by-Step Chowka Diagram (square enclosure + 4 corner lamps + central 8-petal lotus)
        return (
          <g transform="translate(440, 102)">
            {/* Square Chowka Perimeter */}
            <rect x="-78" y="-56" width="156" height="112" rx="10" fill={scrollFill} stroke={goldStroke} strokeWidth="2" />
            <rect x="-66" y="-46" width="132" height="92" rx="6" fill="none" stroke={goldStroke} strokeWidth="1.2" strokeDasharray="4 3" />
            {/* 4 Corner Lamps */}
            {[
              [-58, -38],
              [58, -38],
              [-58, 38],
              [58, 38],
            ].map(([cx, cy], idx) => (
              <g key={idx} transform={`translate(${cx}, ${cy})`}>
                <circle cx="0" cy="0" r="8" fill={goldSoft} fillOpacity="0.32" stroke={goldStroke} strokeWidth="1.2" />
                <circle cx="0" cy="-2" r="3.5" fill={maroonInk} />
              </g>
            ))}
            {/* Central 8-Petal Chowka Lotus */}
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <path
                key={deg}
                d="M0,-6 C7,-18 7,-30 0,-38 C-7,-30 -7,-18 0,-6 Z"
                fill={goldSoft}
                fillOpacity="0.3"
                stroke={goldStroke}
                strokeWidth="1.1"
                transform={`rotate(${deg})`}
              />
            ))}
            <circle cx="0" cy="0" r="14" fill={maroonInk} fillOpacity="0.88" stroke={goldStroke} strokeWidth="1.5" />
          </g>
        );
      }

      case 'cosmos-14': {
        // Slots #5, #11, #27, #45 — 14-Loka Cosmic Hierarchy Pinnacles
        return (
          <g transform="translate(440, 102)">
            {/* Radiant Apex Lotus */}
            {[-40, -20, 0, 20, 40].map((deg) => (
              <path
                key={deg}
                d="M0,-32 C6,-46 6,-56 0,-64 C-6,-56 -6,-46 0,-32 Z"
                fill={goldSoft}
                fillOpacity="0.3"
                stroke={goldStroke}
                strokeWidth="1"
                transform={`rotate(${deg * 0.6})`}
              />
            ))}
            {/* 7 Representative Graduated Terraces symbolizing 14-Loka Ascent */}
            {Array.from({ length: 7 }, (_, i) => {
              const w = 68 + i * 32;
              const y = -32 + i * 12.5;
              return (
                <rect
                  key={i}
                  x={-w / 2}
                  y={y}
                  width={w}
                  height="9"
                  rx="4"
                  fill={i === 0 ? goldSoft : scrollFill}
                  fillOpacity={i === 0 ? 0.55 : 0.88}
                  stroke={goldStroke}
                  strokeWidth="1.1"
                />
              );
            })}
            <line x1="0" y1="-44" x2="0" y2="55" stroke={maroonInk} strokeWidth="1.5" strokeDasharray="3 2" />
          </g>
        );
      }

      case 'rehatnama-pillars': {
        // Slots #19, #41, #58 — 50 Rahatnama / Sacred Rules Pillars Colonnade
        const cols = Array.from({ length: 10 }, (_, i) => -162 + i * 36);
        return (
          <g transform="translate(440, 104)">
            <rect x="-188" y="-44" width="376" height="14" rx="5" fill={scrollFill} stroke={goldStroke} strokeWidth="1.6" />
            <rect x="-196" y="34" width="392" height="12" rx="4" fill={scrollFill} stroke={goldStroke} strokeWidth="1.6" />
            {cols.map((cx, i) => (
              <rect
                key={i}
                x={cx - 7}
                y="-30"
                width="14"
                height="64"
                rx="2"
                fill={i === 4 || i === 5 ? goldSoft : scrollFill}
                fillOpacity={i === 4 || i === 5 ? 0.35 : 0.9}
                stroke={goldStroke}
                strokeWidth="1.2"
              />
            ))}
          </g>
        );
      }

      case 'nature-kudrat': {
        // Slots #36, #39, #44, #55, #56 — Kudrat Nature Landscape (Sun, Mountains, River, Foreground Lotus)
        return (
          <g transform="translate(440, 104)">
            <rect x="-200" y="-58" width="400" height="114" rx="16" fill={scrollFill} stroke={goldStroke} strokeWidth="1.8" />
            {/* Sun */}
            <circle cx="0" cy="-22" r="24" fill={goldSoft} fillOpacity="0.48" stroke={goldStroke} strokeWidth="1.4" />
            {/* Mountain Peaks */}
            <path d="M-196,26 L-120,-32 L-56,12 L18,-42 L94,14 L148,-24 L196,26 Z" fill={maroonInk} fillOpacity="0.18" stroke={goldStroke} strokeWidth="1.4" />
            {/* Winding Holy River */}
            <path d="M-16,22 Q36,36 -18,48 Q-70,54 45,56" fill="none" stroke={goldStroke} strokeWidth="2.2" />
            {/* Foreground Floating Lotus */}
            <g transform="translate(-86, 40) scale(0.75)">
              {[-30, 0, 30].map((ang) => (
                <path
                  key={ang}
                  d="M0,0 C8,-12 8,-24 0,-30 C-8,-24 -8,-12 0,0 Z"
                  fill={goldSoft}
                  fillOpacity="0.42"
                  stroke={goldStroke}
                  strokeWidth="1.3"
                  transform={`rotate(${ang})`}
                />
              ))}
            </g>
          </g>
        );
      }

      case 'puzzle-medallion': {
        // Slots #6, #18, #34, #35, #46, #50, #57 — Octagonal Geometric Wisdom Puzzle Emblem
        return (
          <g transform="translate(440, 102)">
            <polygon
              points="0,-58 41,-41 58,0 41,41 0,58 -41,41 -58,0 -41,-41"
              fill={scrollFill}
              stroke={goldStroke}
              strokeWidth="2"
            />
            <polygon
              points="0,-46 33,-33 46,0 33,33 0,46 -33,33 -46,0 -33,-33"
              fill={goldSoft}
              fillOpacity="0.18"
              stroke={goldStroke}
              strokeWidth="1.2"
              transform="rotate(22.5)"
            />
            <circle cx="0" cy="0" r="24" fill={isDarkMode ? '#3B230E' : '#FEF3C7'} stroke={goldStroke} strokeWidth="1.6" />
            {/* Faceted Inner Star */}
            {[0, 90, 180, 270].map((deg) => (
              <path
                key={deg}
                d="M0,-18 L5,-5 L18,0 L5,5 L0,18 L-5,5 L-18,0 L-5,-5 Z"
                fill="none"
                stroke={maroonInk}
                strokeWidth="1.2"
                transform={`rotate(${deg})`}
              />
            ))}
          </g>
        );
      }

      case 'studio-scroll':
      case 'scroll-lotus':
      default: {
        // Illuminated Scroll, Open Pothi Book & Sacred Lotus (Scriptures #1–#4, #8, #12–#13, Studios #47–#54)
        return (
          <g transform="translate(440, 104)">
            {/* Radiant Lotus Halo Behind Book/Scroll */}
            {[-48, -24, 0, 24, 48].map((deg) => (
              <path
                key={deg}
                d="M0,-18 C9,-38 9,-56 0,-68 C-9,-56 -9,-38 0,-18 Z"
                fill={goldSoft}
                fillOpacity="0.24"
                stroke={goldStroke}
                strokeWidth="1.2"
                transform={`rotate(${deg})`}
              />
            ))}
            {/* Illuminated Parchment Scroll / Open Pothi */}
            <rect x="-132" y="-32" width="264" height="72" rx="10" fill={scrollFill} stroke={goldStroke} strokeWidth="2" />
            <rect x="-144" y="-38" width="16" height="84" rx="8" fill={goldStroke} fillOpacity="0.85" stroke={maroonInk} strokeWidth="1" />
            <rect x="128" y="-38" width="16" height="84" rx="8" fill={goldStroke} fillOpacity="0.85" stroke={maroonInk} strokeWidth="1" />
            {/* Open Manuscript Text Lines */}
            <line x1="0" y1="-26" x2="0" y2="34" stroke={goldStroke} strokeWidth="1.2" strokeOpacity="0.6" />
            {[-14, 0, 14].map((ly) => (
              <React.Fragment key={ly}>
                <line x1="-108" y1={ly} x2="-18" y2={ly} stroke={goldStroke} strokeWidth="1.6" strokeOpacity="0.5" />
                <line x1="18" y1={ly} x2="108" y2={ly} stroke={goldStroke} strokeWidth="1.6" strokeOpacity="0.5" />
              </React.Fragment>
            ))}
            {/* Lotus Seal Stamp */}
            <circle cx="0" cy="4" r="14" fill={isDarkMode ? '#3B230E' : '#FEF3C7'} stroke={goldStroke} strokeWidth="1.5" />
          </g>
        );
      }
    }
  };

  return (
    <div
      style={{
        backgroundColor: isDarkMode ? '#1A130D' : '#FFFDF7',
        borderColor: isDarkMode ? 'rgba(212,163,89,0.45)' : '#C28A2B',
      }}
      className={`relative rounded-2xl border-2 overflow-hidden shadow-sm ${
        compact ? 'mb-4' : 'mb-5'
      }`}
    >
      {/* Inline Offline Bespoke SVG Illustration */}
      <svg
        viewBox="0 0 880 186"
        role="img"
        aria-label={`${resolvedTitle} — ${spec.caption[language]}`}
        className={`w-full h-auto block select-none ${compact ? 'max-h-[140px]' : 'max-h-[175px]'}`}
      >
        <defs>
          <linearGradient id={`slotBg-${safeSlotId}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={bgGradStart} />
            <stop offset="52%" stopColor={bgGradMid} />
            <stop offset="100%" stopColor={bgGradEnd} />
          </linearGradient>
          <radialGradient id={`slotHalo-${safeSlotId}`} cx="50%" cy="48%" r="48%">
            <stop offset="0%" stopColor="#FDE68A" stopOpacity={isDarkMode ? '0.24' : '0.72'} />
            <stop offset="60%" stopColor="#D97706" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#D97706" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Sandalwood Parchment Frame */}
        <rect
          x="4"
          y="4"
          width="872"
          height="178"
          rx="18"
          fill={`url(#slotBg-${safeSlotId})`}
          stroke={goldStroke}
          strokeWidth="2"
        />
        <rect
          x="12"
          y="12"
          width="856"
          height="162"
          rx="13"
          fill="none"
          stroke={goldStroke}
          strokeOpacity="0.35"
          strokeWidth="1"
        />

        {/* Radiant Divine Light Halo */}
        <ellipse cx="440" cy="96" rx="310" ry="78" fill={`url(#slotHalo-${safeSlotId})`} />

        {/* Gold Filigree Side Arches */}
        <path
          d="M28,154 Q52,93 28,32 M44,144 Q64,93 44,42"
          fill="none"
          stroke={goldStroke}
          strokeOpacity="0.45"
          strokeWidth="1.3"
        />
        <path
          d="M852,154 Q828,93 852,32 M836,144 Q816,93 836,42"
          fill="none"
          stroke={goldStroke}
          strokeOpacity="0.45"
          strokeWidth="1.3"
        />

        {/* Side Lotus Petals Balance Accent */}
        {[95, 785].map((lx) => (
          <g key={lx} transform={`translate(${lx}, 98) scale(0.75)`}>
            {[-32, 0, 32].map((deg) => (
              <path
                key={deg}
                d="M0,14 C7,-4 7,-20 0,-28 C-7,-20 -7,-4 0,14 Z"
                fill={goldSoft}
                fillOpacity="0.22"
                stroke={goldStroke}
                strokeWidth="1.2"
                transform={`rotate(${deg})`}
              />
            ))}
          </g>
        ))}

        {/* Top Invocation Cartouche ("॥ सत्यनाम ॥") */}
        <text
          x="440"
          y="28"
          textAnchor="middle"
          fill={maroonInk}
          fontSize="13.5"
          fontWeight="800"
          fontFamily="serif"
        >
          {invocation}
        </text>

        {/* Theme-Matched Bespoke Centerpiece */}
        {renderCenterMotif()}

        {/* Subtle Architectural Corner Dots */}
        <circle cx="24" cy="24" r="2.8" fill={goldStroke} />
        <circle cx="856" cy="24" r="2.8" fill={goldStroke} />
        <circle cx="24" cy="162" r="2.8" fill={goldStroke} />
        <circle cx="856" cy="162" r="2.8" fill={goldStroke} />
      </svg>

      {/* Clean HTML Caption Bar Below SVG (Guarantees Zero Matra Clipping) */}
      <div
        style={{
          backgroundColor: isDarkMode ? '#241910' : '#FAF0D8',
          borderColor: isDarkMode ? 'rgba(212,163,89,0.35)' : 'rgba(194,138,43,0.45)',
          color: theme.textPrimary,
        }}
        className="border-t px-3.5 py-2 flex items-center justify-between gap-2 flex-wrap"
      >
        <div className="flex items-center gap-2 min-w-0">
          <span
            style={{ color: theme.sacredMaroon }}
            className="text-xs font-black font-serif tabular-nums shrink-0 leading-[1.65]"
          >
            Slot #{safeSlotId}
          </span>
          <span aria-hidden="true" className="opacity-45">·</span>
          <span
            style={{ color: subInk }}
            className="text-xs font-bold font-serif truncate leading-[1.7] py-0.5"
          >
            {spec.caption[language]}
          </span>
        </div>
        <span
          style={{ color: theme.sacredMaroon }}
          className="text-[11px] font-bold font-serif leading-[1.65] shrink-0"
        >
          {resolvedTitle}
        </span>
      </div>
    </div>
  );
};
