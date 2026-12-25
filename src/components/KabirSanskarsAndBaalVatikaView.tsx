import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  Baby,
  Check,
  ChevronRight,
  Copy,
  Flame,
  Home,
  ShieldCheck,
  Smile,
  Sparkles,
} from 'lucide-react';
import { Language } from '../types';
import { useAppTheme } from '../theme/ThemeContext';
import { sacredHaptics } from '../services/haptics';
import {
  ADMIN_SLOTS_UPDATED_EVENT,
  SAHEB_DATA_UPDATED_EVENT,
  SAHEB_SLOT_UPDATED_EVENT,
  ensureSlotBuiltinsLoaded,
  getSlotItems,
} from '../utils/sahebDataStore';
import {
  SOLAH_SUKH_BHAVARTH,
  SOLAH_SUKH_FOOTERS,
  SOLAH_SUKH_FULL_TEXT,
  SOLAH_SUKH_HEADERS,
  SOLAH_SUKH_IMAGE_URL,
  SOLAH_SUKH_ITEMS,
  SOLAH_SUKH_META,
} from '../data/solahSukhData';

interface KabirSanskarsAndBaalVatikaViewProps {
  language: Language;
  onClose?: () => void;
}

interface SanskarItem {
  id: string;
  order: number;
  title: { hi: string; pb: string; en: string };
  category: { hi: string; pb: string; en: string };
  icon: string;
  ritualSteps: { hi: string[]; pb: string[]; en: string[] };
  doha: { hi: string[]; pb: string[]; en: string[] };
  meaning: { hi: string; pb: string; en: string };
  practicalGuidance: { hi: string; pb: string; en: string };
}

interface BaalVatikaItem {
  id: string;
  order: number;
  title: { hi: string; pb: string; en: string };
  ageGroup: { hi: string; pb: string; en: string };
  sakhi: { hi: string[]; pb: string[]; en: string[] };
  katha: { hi: string; pb: string; en: string };
  balSankalp: { hi: string; pb: string; en: string };
}

const KABIR_SANSKARS_DATA: SanskarItem[] = [
  {
    id: 'sanskar-naamkaran',
    order: 1,
    title: {
      hi: '१. पावन नामकरण संस्कार (सत्यनाम दीक्षा)',
      pb: '੧. ਪਾਵਨ ਨਾਮਕਰਣ ਸੰਸਕਾਰ (ਸਤਯਨਾਮ ਬਖ਼ਸ਼ਿਸ਼)',
      en: '1. Sacred Naamkaran & Satyanaam Blessing',
    },
    category: {
      hi: 'गृहस्थ संस्कार',
      pb: 'ਗ੍ਰਿਹਸਥ ਸੰਸਕਾਰ',
      en: 'Household Sanskar',
    },
    icon: '👶',
    ritualSteps: {
      hi: [
 'नवजात शिशु के जन्म के उपरांत पारिवारिक शुद्धि एवं सतगुरु वंदना के साथ पावन दिवस का चयन।',
 'सतगुरु कबीर साहेब के पावन चित्र के समक्ष धूप-दीप प्रज्वलित कर चौका आरती एवं मंगलाचरण।',
 'सतगुरु के चरणों में अर्पण कर बालक को पावन आशीर्वाद, सार्थक नाम एवं प्रथम "सत्यनाम" सुमिरन संस्कार प्रदान करना।',
      ],
      pb: [
 'ਨਵਜੰਮੇ ਬੱਚੇ ਦੇ ਜਨਮ ਉਪਰੰਤ ਪਰਿਵਾਰਕ ਸ਼ੁੱਧੀ ਅਤੇ ਸਤਗੁਰੂ ਵੰਦਨਾ ਨਾਲ ਪਾਵਨ ਦਿਨ ਦੀ ਚੋਣ।',
 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦੇ ਪਾਵਨ ਚਿੱਤਰ ਅੱਗੇ ਧੂਪ-ਦੀਪ ਜਗਾ ਕੇ ਚੌਕਾ ਆਰਤੀ ਅਤੇ ਮੰਗਲਾਚਰਣ।',
 'ਸਤਗੁਰੂ ਦੇ ਚਰਨਾਂ ਵਿੱਚ ਅਰਪਣ ਕਰਕੇ ਬੱਚੇ ਨੂੰ ਪਾਵਨ ਆਸ਼ੀਰਵਾਦ, ਸਾਰਥਕ ਨਾਮ ਅਤੇ ਪਹਿਲਾ "ਸਤਯਨਾਮ" ਸਿਮਰਨ ਸੰਸਕਾਰ ਦੇਣਾ।',
      ],
      en: [
 'Selecting an auspicious day after childbirth with family purification and Satguru Vandana.',
 'Lighting incense and lamp before the sacred portrait of Satguru Kabir Saheb with Chouka Aarti.',
 'Dedicated prayer at Satguru lotus feet, bestowing a meaningful name and first Satyanaam blessing.',
      ],
    },
    doha: {
      hi: [
 'बालक उपजै भगत घर, सतगुरु चरण चित्त लाय।',
 'कहैं कबीर ता दास की, महिमा बरनी न जाय॥',
      ],
      pb: [
 'ਬਾਲਕ ਉਪਜੈ ਭਗਤ ਘਰ, ਸਤਗੁਰੂ ਚਰਣ ਚਿੱਤ ਲਾਇ।',
 'ਕਹੈ ਕਬੀਰ ਤਾ ਦਾਸ ਕੀ, ਮਹਿਮਾ ਬਰਨੀ ਨ ਜਾਇ॥',
      ],
      en: [
 'A child raised in a devout home learns to anchor the mind at Satguru lotus feet.',
 'Kabir proclaims, the grace and nobility of such a family cannot be measured.',
      ],
    },
    meaning: {
      hi: 'नामकरण संस्कार केवल नाम रखना नहीं, बल्कि बालक के जीवन की नींव सतगुरु और सत्यनाम के पावन मार्ग से जोड़ना है।',
      pb: 'ਨਾਮਕਰਣ ਸੰਸਕਾਰ ਸਿਰਫ਼ ਨਾਮ ਰੱਖਣਾ ਨਹੀਂ, ਸਗੋਂ ਬਾਲਕ ਦੇ ਜੀਵਨ ਦੀ ਨੀਂਹ ਸਤਗੁਰੂ ਅਤੇ ਸਤਯਨਾਮ ਦੇ ਪਾਵਨ ਮਾਰਗ ਨਾਲ ਜੋੜਨਾ ਹੈ।',
      en: 'Naamkaran is not merely naming a child, but anchoring their life in Satguru grace and Satyanaam.',
    },
    practicalGuidance: {
      hi: 'घर में सात्विक वातावरण रखें तथा बच्चों को बचपन से ही सतगुरु कबीर साहेब की साखियाँ, विनम्रता और सत्य आचरण सिखाएं।',
      pb: 'ਘਰ ਵਿੱਚ ਸਾਤਵਿਕ ਵਾਤਾਵਰਣ ਰੱਖੋ ਅਤੇ ਬੱਚਿਆਂ ਨੂੰ ਬਚਪਨ ਤੋਂ ਹੀ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦੀਆਂ ਸਾਖੀਆਂ, ਨਿਮਰਤਾ ਅਤੇ ਸੱਚਾ ਆਚਰਣ ਸਿਖਾਓ।',
      en: 'Keep a peaceful satvik home atmosphere and teach children sacred Sakhis, humility, and truthful living early.',
    },
  },
  {
    id: 'sanskar-guru-diksha',
    order: 2,
    title: {
      hi: '२. सतगुरु दीक्षा एवं कंठी-सेली संस्कार',
      pb: '੨. ਸਤਗੁਰੂ ਦੀਖਿਆ ਅਤੇ ਕੰਠੀ-ਸੇਲੀ ਸੰਸਕਾਰ',
      en: '2. Satguru Diksha & Kanthi-Seli Initiation',
    },
    category: {
      hi: 'गृहस्थ संस्कार',
      pb: 'ਗ੍ਰਿਹਸਥ ਸੰਸਕਾਰ',
      en: 'Household Sanskar',
    },
    icon: '✦',
    ritualSteps: {
      hi: [
 'जिज्ञासु साधक द्वारा सतगुरु कबीर साहेब की पंथक मर्यादा व पावन कंठी-सेली धारण करने का दृढ़ संकल्प।',
 'प्रतिदिन सत्यनाम सुमिरन, शुद्ध शाकाहारी जीवन, अहिंसा और पूर्ण नशामुक्ति की प्रतिज्ञा।',
 'सतगुरु चरणों में आत्म-समर्पण तथा संत समागम व सत्संग संगति का आजीवन नियम।',
      ],
      pb: [
 'ਜਿਗਿਆਸੂ ਸਾਧਕ ਵੱਲੋਂ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦੀ ਪੰਥਕ ਮਰਯਾਦਾ ਅਤੇ ਪਾਵਨ ਕੰਠੀ-ਸੇਲੀ ਧਾਰਣ ਕਰਨ ਦਾ ਦ੍ਰਿੜ੍ਹ ਸੰਕਲਪ।',
 'ਰੋਜ਼ਾਨਾ ਸਤਯਨਾਮ ਸਿਮਰਨ, ਸ਼ੁੱਧ ਸ਼ਾਕਾਹਾਰੀ ਜੀਵਨ, ਅਹਿੰਸਾ ਅਤੇ ਪੂਰਨ ਨਸ਼ਾਮੁਕਤੀ ਦੀ ਪ੍ਰਤਿਗਿਆ।',
 'ਸਤਗੁਰੂ ਚਰਨਾਂ ਵਿੱਚ ਅਰਪਣ ਅਤੇ ਸੰਤ ਸਮਾਗਮ ਤੇ ਸਤਿਸੰਗ ਸੰਗਤੀ ਦਾ ਜੀਵਨ ਭਰ ਦਾ ਨਿਯਮ।',
      ],
      en: [
 'A sincere seeker resolves to uphold Kabir Panth discipline and sacred Kanthi-Seli.',
 'Vow of daily Satyanaam remembrance, pure vegetarian living, compassion, and complete de-addiction.',
 'Humble surrender at Satguru lotus feet and lifelong commitment to Satsang.',
      ],
    },
    doha: {
      hi: [
 'गुरु दीक्षा जो दृढ़ गहै, छूटे सब जम त्रास।',
 'कहैं कबीर अमर लोक में, बास करै सुख पास॥',
      ],
      pb: [
 'ਗੁਰੂ ਦੀਖਿਆ ਜੋ ਦ੍ਰਿੜ੍ਹ ਗਹੈ, ਛੂਟੈ ਸਭ ਜਮ ਤ੍ਰਾਸ।',
 'ਕਹੈ ਕਬੀਰ ਅਮਰ ਲੋਕ ਮੈਂ, ਬਾਸ ਕਰੈ ਸੁਖ ਪਾਸ॥',
      ],
      en: [
 'Whoever firmly upholds Satguru Diksha is freed from illusion and fear.',
 'Kabir proclaims, they abide forever in peaceful Amaralok.',
      ],
    },
    meaning: {
      hi: 'कबीर पंथिक दीक्षा आत्मा को भ्रम-बंधन से मुक्त कर सतगुरु के शरण में सुरक्षित करने का पावन आध्यात्मिक द्वार है।',
      pb: 'ਕਬੀਰ ਪੰਥਕ ਦੀਖਿਆ ਆਤਮਾ ਨੂੰ ਭਰਮ-ਬੰਧਨਾਂ ਤੋਂ ਮੁਕਤ ਕਰਕੇ ਸਤਗੁਰੂ ਦੀ ਸ਼ਰਣ ਵਿੱਚ ਸੁਰੱਖਿਅਤ ਕਰਨ ਦਾ ਪਾਵਨ ਦੁਆਰ ਹੈ।',
      en: 'Kabir Panthic Diksha frees the soul from delusion and anchors it safely within Satguru shelter.',
    },
    practicalGuidance: {
      hi: 'दीक्षा प्राप्त साधक प्रतिदिन प्रातः व संध्या नियम से सत्यनाम सुमिरन करें और वाणी-व्यवहार में सादगी रखें।',
      pb: 'ਦੀਖਿਆ ਪ੍ਰਾਪਤ ਸਾਧਕ ਰੋਜ਼ਾਨਾ ਸਵੇਰੇ-ਸ਼ਾਮ ਨਿਯਮ ਨਾਲ ਸਤਯਨਾਮ ਸਿਮਰਨ ਕਰਨ ਅਤੇ ਬਾਣੀ-ਵਿਹਾਰ ਵਿੱਚ ਸਾਦਗੀ ਰੱਖਣ।',
      en: 'Initiated seekers should practice daily morning and evening Satyanaam remembrance with humility and simplicity.',
    },
  },
  {
    id: 'sanskar-vivah',
    order: 3,
    title: {
      hi: '३. कबीर पंथिक पावन विवाह संस्कार (शब्द विवाह)',
      pb: '੩. ਕਬੀਰ ਪੰਥਕ ਪਾਵਨ ਵਿਆਹ ਸੰਸਕਾਰ (ਸ਼ਬਦ ਵਿਆਹ)',
      en: '3. Kabir Panthic Sacred Vivah (Shabd Vivah)',
    },
    category: {
      hi: 'गृहस्थ संस्कार',
      pb: 'ਗ੍ਰਿਹਸਥ ਸੰਸਕਾਰ',
      en: 'Household Sanskar',
    },
    icon: '💍',
    ritualSteps: {
      hi: [
 'दाम्पत्य जीवन का शुभारंभ सतगुरु कबीर साहेब की पावन साक्षी और चौका आरती के साथ।',
 'आडंबररहित रीति से सतगुरु वाणी, बीजक शबद, गुरु महिमा और सत्यनाम सुमिरन के साथ पावन परिक्रमा।',
 'वर-वधू द्वारा आजीवन शाकाहारी, सात्विक, परस्पर सम्मान व सेवाभावी गृहस्थ जीवन निभाने का वचन।',
      ],
      pb: [
 'ਗ੍ਰਿਹਸਥ ਜੀਵਨ ਦੀ ਸ਼ੁਰੂਆਤ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦੀ ਪਾਵਨ ਸਾਖੀ ਅਤੇ ਚੌਕਾ ਆਰਤੀ ਨਾਲ।',
 'ਆਡੰਬਰ-ਰਹਿਤ ਰੀਤ ਨਾਲ ਸਤਗੁਰੂ ਬਾਣੀ, ਬੀਜਕ ਸ਼ਬਦ, ਗੁਰੂ ਮਹਿਮਾ ਅਤੇ ਸਤਯਨਾਮ ਸਿਮਰਨ ਸਹਿਤ ਪਾਵਨ ਪਰਿਕਰਮਾ।',
 'ਵਰ-ਵਧੂ ਵੱਲੋਂ ਜੀਵਨ ਭਰ ਸ਼ਾਕਾਹਾਰੀ, ਸਾਤਵਿਕ, ਆਪਸੀ ਸਤਿਕਾਰ ਤੇ ਸੇਵਾਭਾਵੀ ਰਹਿਣ ਦਾ ਬਚਨ।',
      ],
      en: [
 'Commencing married life under the sacred witness of Satguru Kabir Saheb and Chouka Aarti.',
 'Simple, ostentation-free ceremony centered on sacred Vani, Bijak verses, and Satyanaam remembrance.',
 'Mutual vow by the couple to uphold pure vegetarian, respectful, and service-minded household living.',
      ],
    },
    doha: {
      hi: [
 'नारी पुरुष एक मन होई, भजन करै सत्यनाम संजोई।',
 'कहैं कबीर भवसागर तरै, अमर लोक में आनंद करै॥',
      ],
      pb: [
 'ਨਾਰੀ ਪੁਰਸ਼ ਇਕ ਮਨ ਹੋਈ, ਭਜਨ ਕਰੈ ਸਤਯਨਾਮ ਸੰਜੋਈ।',
 'ਕਹੈ ਕਬੀਰ ਭਵਸਾਗਰ ਤਰੈ, ਅਮਰ ਲੋਕ ਮੈਂ ਆਨੰਦ ਕਰੈ॥',
      ],
      en: [
 'When partners unite in pure mind and cherish Satyanaam devotion together,',
 'Kabir says, they cross the ocean of rebirth and rejoice in Amaralok.',
      ],
    },
    meaning: {
      hi: 'गृहस्थ आश्रम में पति-पत्नी एक-दूसरे के आध्यात्मिक सहायक बनकर सत्य, प्रेम और सेवा का मार्ग अपनाते हैं।',
      pb: 'ਗ੍ਰਿਹਸਥ ਆਸ਼ਰਮ ਵਿੱਚ ਪਤੀ-ਪਤਨੀ ਇੱਕ-ਦੂਜੇ ਦੇ ਅਧਿਆਤਮਿਕ ਸਹਾਇਕ ਬਣ ਕੇ ਸੱਚ, ਪ੍ਰੇਮ ਅਤੇ ਸੇਵਾ ਦਾ ਮਾਰਗ ਅਪਨਾਉਂਦੇ ਹਨ।',
      en: 'In sacred household life, partners walk together as spiritual companions anchored in truth and service.',
    },
    practicalGuidance: {
      hi: 'विवाह में अपव्यय और नशे से बचें; प्रतिदिन संध्या को परिवार सहित सत्संग, आरती व सत्यनाम सुमिरन करें।',
      pb: 'ਵਿਆਹ ਵਿੱਚ ਫ਼ਜ਼ੂਲ-ਖ਼ਰਚੀ ਅਤੇ ਨਸ਼ੇ ਤੋਂ ਬਚੋ; ਰੋਜ਼ਾਨਾ ਸ਼ਾਮ ਨੂੰ ਪਰਿਵਾਰ ਸਮੇਤ ਬੈਠ ਕੇ ਸਤਿਸੰਗ, ਆਰਤੀ ਤੇ ਸਤਯਨਾਮ ਸਿਮਰਨ ਕਰੋ।',
      en: 'Avoid extravagance and intoxicants; gather as a family each evening for reflection, Aarti, and Satyanaam.',
    },
  },
  {
    id: 'sanskar-grih-pravesh',
    order: 4,
    title: {
      hi: '४. पावन गृह-प्रवेश संस्कार (सत्यनाम आसन स्थापना)',
      pb: '੪. ਪਾਵਨ ਗ੍ਰਿਹ-ਪ੍ਰਵੇਸ਼ ਸੰਸਕਾਰ (ਸਤਯਨਾਮ ਆਸਣ ਸਥਾਪਨਾ)',
      en: '4. Sacred Grih-Pravesh (Entering a New Home)',
    },
    category: {
      hi: 'गृहस्थ संस्कार',
      pb: 'ਗ੍ਰਿਹਸਥ ਸੰਸਕਾਰ',
      en: 'Household Sanskar',
    },
    icon: '🏡',
    ritualSteps: {
      hi: [
 'नए निवास स्थान की शुद्धि एवं सतगुरु कबीर साहेब के पावन चित्र व ग्रंथ की सम्मानपूर्वक स्थापना।',
 'सपरिवार मंगलाचरण, नितनेम पाठ तथा चौका आरती के साथ घर में सत्यनाम ध्वनि का आह्वान।',
 'गृह-स्वामियों द्वारा घर में सदा अहिंसा, सात्विक भोजन, अतिथि सेवा और प्रेम रखने का संकल्प।',
      ],
      pb: [
 'ਨਵੇਂ ਘਰ ਦੀ ਸ਼ੁੱਧੀ ਅਤੇ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦੇ ਪਾਵਨ ਚਿੱਤਰ ਤੇ ਗ੍ਰੰਥ ਦੀ ਸਤਿਕਾਰ ਸਹਿਤ ਸਥਾਪਨਾ।',
 'ਪਰਿਵਾਰ ਸਮੇਤ ਮੰਗਲਾਚਰਣ, ਨਿਤਨੇਮ ਪਾਠ ਅਤੇ ਚੌਕਾ ਆਰਤੀ ਨਾਲ ਘਰ ਵਿੱਚ ਸਤਯਨਾਮ ਧੁਨ ਦਾ ਉਚਾਰਣ।',
 'ਘਰ ਦੇ ਮੁਖੀਆਂ ਵੱਲੋਂ ਸਦਾ ਅਹਿੰਸਾ, ਸਾਤਵਿਕ ਭੋਜਨ, ਅਤਿਥੀ ਸੇਵਾ ਅਤੇ ਪ੍ਰੇਮ ਬਣਾਈ ਰੱਖਣ ਦਾ ਸੰਕਲਪ।',
      ],
      en: [
 'Purifying the new dwelling and respectfully installing the sacred image and scripture of Satguru Kabir Saheb.',
 'Performing family Mangalcharan, Nitnem recitation, and Chouka Aarti to infuse the home with Satyanaam.',
 'Pledging non-violence, pure vegetarian nourishment, hospitality, and harmony within the household.',
      ],
    },
    doha: {
      hi: [
 'ता घर सतगुरु बसत हैं, जा घर सांचा ज्ञान।',
 'कहैं कबीर तिहुँ लोक में, सो घर परम निधान॥',
      ],
      pb: [
 'ਤਾ ਘਰ ਸਤਗੁਰੂ ਬਸਤ ਹੈਂ, ਜਾ ਘਰ ਸਾਂਚਾ ਗਿਆਨ।',
 'ਕਹੈ ਕਬੀਰ ਤਿਹੂੰ ਲੋਕ ਮੈਂ, ਸੋ ਘਰ ਪਰਮ ਨਿਧਾਨ॥',
      ],
      en: [
 'Satguru abides in that dwelling where true wisdom and devotion reside.',
 'Kabir proclaims, across all realms such a home is a supreme sanctuary.',
      ],
    },
    meaning: {
      hi: 'निवास स्थान केवल ईंट-पत्थर का मकान नहीं, बल्कि सत्संग, सदाचार और भजन का पावन मंदिर बनना चाहिए।',
      pb: 'ਘਰ ਸਿਰਫ਼ ਇੱਟ-ਪੱਥਰ ਦੀ ਇਮਾਰਤ ਨਹੀਂ, ਸਗੋਂ ਸਤਿਸੰਗ, ਸਦਾਚਾਰ ਅਤੇ ਭਜਨ ਦਾ ਪਾਵਨ ਮੰਦਿਰ ਬਣਨਾ ਚਾਹੀਦਾ ਹੈ।',
      en: 'A house is not merely bricks and stone; it becomes a sacred temple through Satsang and virtuous living.',
    },
    practicalGuidance: {
      hi: 'घर के प्रवेश द्वार व पूजा-कक्ष में "साहेब बंदगी साहेब" तथा "सत्यनाम" का पावन भाव सदैव जागृत रखें।',
      pb: 'ਘਰ ਦੇ ਮੁੱਖ ਦੁਆਰ ਤੇ ਭਜਨ-ਕਮਰੇ ਵਿੱਚ "ਸਾਹੇਬ ਬੰਦਗੀ ਸਾਹੇਬ" ਅਤੇ "ਸਤਯਨਾਮ" ਦਾ ਪਾਵਨ ਭਾਵ ਸਦਾ ਜਾਗ੍ਰਿਤ ਰੱਖੋ।',
      en: 'Keep the spirit of "Saheb Bandagi Saheb" and "Satyanaam" alive at your entrance and meditation corner.',
    },
  },
  {
    id: 'sanskar-bhandara-chouka',
    order: 5,
    title: {
      hi: '५. पावन भंडारा-चौका एवं संत सेवा संस्कार',
      pb: '੫. ਪਾਵਨ ਭੰਡਾਰਾ-ਚੌਕਾ ਅਤੇ ਸੰਤ ਸੇਵਾ ਸੰਸਕਾਰ',
      en: '5. Sacred Bhandara-Chouka & Saint Service',
    },
    category: {
      hi: 'गृहस्थ संस्कार',
      pb: 'ਗ੍ਰਿਹਸਥ ਸੰਸਕਾਰ',
      en: 'Household Sanskar',
    },
    icon: '🪔',
    ritualSteps: {
      hi: [
 'चौका हेतु स्थान की सात्विक स्वच्छता, श्वेत आसन, कलश एवं पावन दीप-धूप की विधिपूर्वक तैयारी।',
 'संत महात्माओं व संगत की उपस्थिति में पावन चौका आरती, आरदास तथा साहेब वाणी का सामूहिक गायन।',
 'संतों, साधकों और जरूरतमंदों को प्रेम व विनम्रता से शुद्ध सात्विक परसाद व भंडारा सेवा।',
      ],
      pb: [
 'ਚੌਕਾ ਲਈ ਸਥਾਨ ਦੀ ਸਾਤਵਿਕ ਸਫ਼ਾਈ, ਸਫ਼ੈਦ ਆਸਣ, ਕਲਸ਼ ਅਤੇ ਪਾਵਨ ਧੂਪ-ਦੀਪ ਦੀ ਵਿਧੀਪੂਰਵਕ ਤਿਆਰੀ।',
 'ਸੰਤ ਮਹਾਤਮਾਵਾਂ ਅਤੇ ਸੰਗਤ ਦੀ ਹਾਜ਼ਰੀ ਵਿੱਚ ਪਾਵਨ ਚੌਕਾ ਆਰਤੀ, ਅਰਦਾਸ ਅਤੇ ਸਾਹੇਬ ਬਾਣੀ ਦਾ ਸਮੂਹਿਕ ਗਾਇਨ।',
 'ਸੰਤਾਂ, ਸਾਧਕਾਂ ਅਤੇ ਲੋੜਵੰਦਾਂ ਨੂੰ ਪ੍ਰੇਮ ਤੇ ਨਿਮਰਤਾ ਨਾਲ ਸ਼ੁੱਧ ਸਾਤਵਿਕ ਪ੍ਰਸ਼ਾਦ ਅਤੇ ਭੰਡਾਰਾ ਸੇਵਾ।',
      ],
      en: [
 'Preparing a clean satvik Chouka space with white cloth, sacred vessel, lamp, and incense.',
 'Conducting Chouka Aarti, Ardas prayer, and collective Vani recitation with saints and Sangat.',
 'Humbly serving pure satvik Prashad and Bhandara meals to saints, seekers, and the needy.',
      ],
    },
    doha: {
      hi: [
 'जहाँ संत भोजन करै, सतगुरु चरनन ध्यान।',
 'कहैं कबीर ता घर सदा, बरसै अमृत ज्ञान॥',
      ],
      pb: [
 'ਜਹਾਂ ਸੰਤ ਭੋਜਨ ਕਰੈ, ਸਤਗੁਰੂ ਚਰਨਨ ਧਿਆਨ।',
 'ਕਹੈ ਕਬੀਰ ਤਾ ਘਰ ਸਦਾ, ਬਰਸੈ ਅੰਮ੍ਰਿਤ ਗਿਆਨ॥',
      ],
      en: [
 'Wherever holy souls partake in simple meals with minds on Satguru feet,',
 'Kabir says, nectarian wisdom showers eternally upon that home.',
      ],
    },
    meaning: {
      hi: 'भंडारा-चौका अहंकार त्यागकर संगत सेवा, समता और परमात्मा के प्रति कृतज्ञता व्यक्त करने का दिव्य माध्यम है।',
      pb: 'ਭੰਡਾਰਾ-ਚੌਕਾ ਹੰਕਾਰ ਤਿਆਗ ਕੇ ਸੰਗਤ ਸੇਵਾ, ਸਮਾਨਤਾ ਅਤੇ ਪ੍ਰਭੂ ਪ੍ਰਤੀ ਸ਼ੁਕਰਾਨਾ ਪ੍ਰਗਟ ਕਰਨ ਦਾ ਪਾਵਨ ਮਾਧਿਅਮ ਹੈ।',
      en: 'Bhandara-Chouka cultivates humility, equality, selfless service, and gratitude toward Satguru.',
    },
    practicalGuidance: {
      hi: 'शुभ अवसरों, पूर्णिमा या पारिवारिक स्मृति दिवस पर आडंबर की बजाय सादा भंडारा और वाणी सत्संग आयोजित करें।',
      pb: 'ਸ਼ੁਭ ਮੌਕਿਆਂ, ਪੂਰਨਮਾਸ਼ੀ ਜਾਂ ਪਰਿਵਾਰਕ ਯਾਦਗਾਰ ਦਿਨ ਉੱਤੇ ਵਿਖਾਵੇ ਦੀ ਬਜਾਏ ਸਾਦਾ ਭੰਡਾਰਾ ਅਤੇ ਬਾਣੀ ਸਤਿਸੰਗ ਕਰਵਾਓ।',
      en: 'On auspicious days or family remembrances, host humble Satvik Bhandara and Satsang instead of lavish display.',
    },
  },
  {
    id: 'sanskar-antim-sanskar',
    order: 6,
    title: {
      hi: '६. कबीर पंथिक अंतिम संस्कार (पंथिक विदाई)',
      pb: '੬. ਕਬੀਰ ਪੰਥਕ ਅੰਤਿਮ ਸੰਸਕਾਰ (ਪੰਥਕ ਵਿਦਾਈ)',
      en: '6. Kabir Panthic Antim Sanskar (Sacred Farewell)',
    },
    category: {
      hi: 'गृहस्थ संस्कार',
      pb: 'ਗ੍ਰਿਹਸਥ ਸੰਸਕਾਰ',
      en: 'Household Sanskar',
    },
    icon: '🕊️',
    ritualSteps: {
      hi: [
 'देह त्याग व अंतिम यात्रा के समय विलाप के स्थान पर शांत भाव से सतगुरु वाणी व सत्यनाम सुमिरन।',
 'अंतिम विदाई में "साहेब बंदगी साहेब" और सतगुरु की अमर भक्ति साखियों का उच्चारण।',
 'दिवंगत आत्मा की अमरलोक यात्रा, शांति और सतगुरु चरणों में निवास हेतु सात्विक चौका व अरदास।',
      ],
      pb: [
 'ਦੇਹ ਤਿਆਗ ਅਤੇ ਅੰਤਿਮ ਯਾਤਰਾ ਸਮੇਂ ਵਿਰਲਾਪ ਦੀ ਥਾਂ ਸ਼ਾਂਤ ਭਾਵ ਨਾਲ ਸਤਗੁਰੂ ਬਾਣੀ ਅਤੇ ਸਤਯਨਾਮ ਸਿਮਰਨ।',
 'ਅੰਤਿਮ ਵਿਦਾਈ ਸਮੇਂ "ਸਾਹੇਬ ਬੰਦਗੀ ਸਾਹੇਬ" ਅਤੇ ਸਤਗੁਰੂ ਦੀਆਂ ਅਮਰ ਭਗਤੀ ਸਾਖੀਆਂ ਦਾ ਉਚਾਰਣ।',
 'ਵਿਛੜੀ ਆਤਮਾ ਦੀ ਅਮਰਲੋਕ ਯਾਤਰਾ, ਸ਼ਾਂਤੀ ਅਤੇ ਸਤਗੁਰੂ ਚਰਨਾਂ ਵਿੱਚ ਨਿਵਾਸ ਲਈ ਸਾਤਵਿਕ ਚੌਕਾ ਤੇ ਅਰਦਾਸ।',
      ],
      en: [
 'Replacing excessive lamentation with calm Satguru Vani chanting and Satyanaam remembrance.',
 'Resonating "Saheb Bandagi Saheb" and detached Kabir verses during the final journey.',
 'Offering peaceful Chouka Ardas and Satsang for the soul’s onward journey to Amaralok.',
      ],
    },
    doha: {
      hi: [
 'हंसा चल्या अमर घर, छोड़्या देह निवास।',
 'कहैं कबीर सुख पाइया, सतगुरु चरनन पास॥',
      ],
      pb: [
 'ਹੰਸਾ ਚਲਿਆ ਅਮਰ ਘਰ, ਛੋਡਿਆ ਦੇਹ ਨਿਵਾਸ।',
 'ਕਹੈ ਕਬੀਰ ਸੁਖ ਪਾਇਆ, ਸਤਗੁਰੂ ਚਰਨਨ ਪਾਸ॥',
      ],
      en: [
 'Leaving behind this mortal frame, the swan-soul journeys toward the eternal abode.',
 'Kabir proclaims, true peace is attained in the shelter of Satguru lotus feet.',
      ],
    },
    meaning: {
      hi: 'देह नश्वर है और आत्मा अजर-अमर है; पंथिक विदाई शोक से ऊपर उठकर आत्मा के सतलोक गमन का शांत स्मरण है।',
      pb: 'ਸਰੀਰ ਨਾਸ਼ਵਾਨ ਹੈ ਅਤੇ ਆਤਮਾ ਅਮਰ ਹੈ; ਪੰਥਕ ਵਿਦਾਈ ਸ਼ੋਕ ਤੋਂ ਉੱਪਰ ਉੱਠ ਕੇ ਆਤਮਾ ਦੇ ਸਤਲੋਕ ਗਮਨ ਦੀ ਸ਼ਾਂਤ ਯਾਦ ਹੈ।',
      en: 'The physical body is temporary while the soul is eternal; Panthic farewell honors the soul’s serene return.',
    },
    practicalGuidance: {
      hi: 'शोक सभा व स्मृति दिवस पर अनावश्यक कर्मकांड छोड़ साखी पाठ, सत्संग और जरूरतमंद सेवा को प्राथमिकता दें।',
      pb: 'ਸ਼ੋਕ ਸਭਾ ਅਤੇ ਯਾਦਗਾਰ ਦਿਵਸ ਉੱਤੇ ਬੇਲੋੜੇ ਕਰਮਕਾਂਡ ਛੱਡ ਕੇ ਸਾਖੀ ਪਾਠ, ਸਤਿਸੰਗ ਅਤੇ ਲੋੜਵੰਦਾਂ ਦੀ ਸੇਵਾ ਨੂੰ ਤਰਜੀਹ ਦਿਓ।',
      en: 'Honor remembrance gatherings with sacred Sakhi recitation, Satsang, and service to the needy.',
    },
  },
];

const BAAL_VATIKA_DATA: BaalVatikaItem[] = [
  {
    id: 'baal-1',
    order: 1,
    title: {
      hi: 'बाल कथा १: मीठी वाणी और सच्चे मित्र की शक्ति',
      pb: 'ਬਾਲ ਕਥਾ ੧: ਮਿੱਠੀ ਬਾਣੀ ਅਤੇ ਸੱਚੇ ਮਿੱਤਰ ਦੀ ਸ਼ਕਤੀ',
      en: '1. Story: Sweet Words & The True Friend',
    },
    ageGroup: { hi: '५–१२ वर्ष', pb: '੫–੧੨ ਸਾਲ', en: 'Ages 5–12' },
    sakhi: {
      hi: [
 'ऐसी वाणी बोलिए, मन का आपा खोइ।',
 'औरन को शीतल करै, आपहु शीतल होइ॥',
      ],
      pb: [
 'ਐਸੀ ਬਾਣੀ ਬੋਲੀਏ, ਮਨ ਕਾ ਆਪਾ ਖੋਇ।',
 'ਔਰਨ ਕੋ ਸ਼ੀਤਲ ਕਰੈ, ਆਪਹੁ ਸ਼ੀਤਲ ਹੋਇ॥',
      ],
      en: [
 'Speak such gentle words that pride fades from the mind;',
 'Cooling the hearts of others, while keeping calm inside.',
      ],
    },
    katha: {
      hi: 'एक दिन विद्यालय में आरव ने क्रोध में आकर अपने सहपाठी से कठोर शब्द कह दिए। घर आकर जब उसने दादी जी को मन की बेचैनी बताई, तो दादी जी ने उसे सतगुरु कबीर साहेब की साखी सुनाई कि मीठे वचन सबके दिल जीत लेते हैं। अगले दिन आरव ने विनम्रता से क्षमा मांगी और दोनों फिर से सबसे अच्छे मित्र बन गए।',
      pb: 'ਇੱਕ ਦਿਨ ਸਕੂਲ ਵਿੱਚ ਆਰਵ ਨੇ ਗੁੱਸੇ ਵਿੱਚ ਆ ਕੇ ਆਪਣੇ ਸਾਥੀ ਨੂੰ ਕੌੜੇ ਬੋਲ ਕਹਿ ਦਿੱਤੇ। ਘਰ ਆ ਕੇ ਜਦੋਂ ਉਸ ਨੇ ਦਾਦੀ ਜੀ ਨੂੰ ਆਪਣੀ ਬੇਚੈਨੀ ਦੱਸੀ, ਤਾਂ ਦਾਦੀ ਜੀ ਨੇ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦੀ ਸਾਖੀ ਸੁਣਾਈ ਕਿ ਮਿੱਠੇ ਬੋਲ ਸਭ ਦੇ ਦਿਲ ਜਿੱਤ ਲੈਂਦੇ ਹਨ। ਅਗਲੇ ਦਿਨ ਆਰਵ ਨੇ ਨਿਮਰਤਾ ਨਾਲ ਮਾਫ਼ੀ ਮੰਗੀ ਅਤੇ ਦੋਵੇਂ ਮੁੜ ਪੱਕੇ ਮਿੱਤਰ ਬਣ ਗਏ।',
      en: 'After speaking harshly in anger at school, young Aarav learned from his grandmother’s Satguru Kabir Saheb Sakhi how gentle speech heals hearts and restores true friendship.',
    },
    balSankalp: {
      hi: 'आज मैं किसी पर क्रोध नहीं करूँगा और सभी से मीठी एवं सच्ची वाणी बोलूँगा।',
      pb: 'ਅੱਜ ਮੈਂ ਕਿਸੇ ਉੱਤੇ ਗੁੱਸਾ ਨਹੀਂ ਕਰਾਂਗਾ ਅਤੇ ਸਭ ਨਾਲ ਮਿੱਠਾ ਤੇ ਸੱਚਾ ਬੋਲਾਂਗਾ।',
      en: 'Today I will stay calm without anger and speak kindly and truthfully to everyone.',
    },
  },
  {
    id: 'baal-2',
    order: 2,
    title: {
      hi: 'बाल कथा २: प्रातः जागरण और सत्यनाम सुमिरन',
      pb: 'ਬਾਲ ਕਥਾ ੨: ਸਵੇਰੇ ਜਾਗਣਾ ਅਤੇ ਸਤਯਨਾਮ ਸਿਮਰਨ',
      en: '2. Story: Waking Early & Satyanaam Habit',
    },
    ageGroup: { hi: '५–१२ वर्ष', pb: '੫–੧੨ ਸਾਲ', en: 'Ages 5–12' },
    sakhi: {
      hi: [
 'रात गँवाई सोय के, दिवस गँवाया खाय।',
 'हीरा जनम अमोल था, कौड़ी बदले जाय॥',
      ],
      pb: [
 'ਰਾਤ ਗੰਵਾਈ ਸੋਇ ਕੇ, ਦਿਵਸ ਗੰਵਾਇਆ ਖਾਇ।',
 'ਹੀਰਾ ਜਨਮ ਅਮੋਲ ਥਾ, ਕੌਡੀ ਬਦਲੇ ਜਾਇ॥',
      ],
      en: [
 'Wasting nights in slumber and days in idle distraction;',
 'This priceless diamond of human life slips away forgotten.',
      ],
    },
    katha: {
      hi: 'सुबह जल्दी उठकर स्नान करने, माता-पिता को प्रणाम करने और पाँच मिनट शांत बैठकर "सत्यनाम" का स्मरण करने से मन एकाग्र होता है। जो बच्चे समय का मूल्य समझते हैं, वे पढ़ाई और जीवन दोनों में सदा उज्ज्वल रहते हैं।',
      pb: 'ਸਵੇਰੇ ਜਲਦੀ ਉੱਠ ਕੇ ਇਸ਼ਨਾਨ ਕਰਨ, ਮਾਤਾ-ਪਿਤਾ ਨੂੰ ਪ੍ਰਣਾਮ ਕਰਨ ਅਤੇ ਪੰਜ ਮਿੰਟ ਸ਼ਾਂਤ ਬੈਠ ਕੇ "ਸਤਯਨਾਮ" ਦਾ ਸਿਮਰਨ ਕਰਨ ਨਾਲ ਮਨ ਇਕਾਗਰ ਹੁੰਦਾ ਹੈ। ਜੋ ਬੱਚੇ ਸਮੇਂ ਦੀ ਕਦਰ ਕਰਦੇ ਹਨ, ਉਹ ਪੜ੍ਹਾਈ ਤੇ ਜੀਵਨ ਦੋਵਾਂ ਵਿੱਚ ਚਮਕਦੇ ਹਨ।',
      en: 'Waking early, greeting parents respectfully, and sitting quietly for five minutes of Satyanaam remembrance sharpens focus and fills the whole day with cheerful discipline.',
    },
    balSankalp: {
      hi: 'मैं रोज सुबह समय पर उठूँगा, माता-पिता को प्रणाम करूँगा और सत्यनाम का स्मरण करूँगा।',
      pb: 'ਮੈਂ ਰੋਜ਼ ਸਵੇਰੇ ਸਮੇਂ ਸਿਰ ਉੱਠਾਂਗਾ, ਮਾਤਾ-ਪਿਤਾ ਨੂੰ ਪ੍ਰਣਾਮ ਕਰਾਂਗਾ ਅਤੇ ਸਤਯਨਾਮ ਦਾ ਸਿਮਰਨ ਕਰਾਂਗਾ।',
      en: 'Every morning I will wake up on time, bow to my parents, and remember Satyanaam.',
    },
  },
  {
    id: 'baal-3',
    order: 3,
    title: {
      hi: 'बाल कथा ३: जीव दया और निश्छल सेवा',
      pb: 'ਬਾਲ ਕਥਾ ੩: ਜੀਵ ਦਇਆ ਅਤੇ ਨਿਸ਼ਕਾਮ ਸੇਵਾ',
      en: '3. Story: Kindness to Living Beings',
    },
    ageGroup: { hi: '५–१२ वर्ष', pb: '੫–੧੨ ਸਾਲ', en: 'Ages 5–12' },
    sakhi: {
      hi: [
 'दया भाव हिरदै बसै, बोले अमृत बैन।',
 'कहैं कबीर ता दास को, आठों पहर सुचैन॥',
      ],
      pb: [
 'ਦਇਆ ਭਾਵ ਹਿਰਦੈ ਬਸੈ, ਬੋਲੇ ਅੰਮ੍ਰਿਤ ਬੈਨ।',
 'ਕਹੈਂ ਕਬੀਰ ਤਾ ਦਾਸ ਕੋ, ਆਠੋਂ ਪਹਿਰ ਸੁਚੈਨ॥',
      ],
      en: [
 'When compassion dwells in the heart and words carry nectar,',
 'Kabir says, such a gentle soul enjoys peace every hour of the day.',
      ],
    },
    katha: {
      hi: 'गर्मियों की दोपहर में नन्ही मीरा ने बगीचे में एक प्यासे गौरैया पक्षी को देखा। उसने तुरंत मिट्टी के कटोरे में स्वच्छ जल और दाने रखे। रोज पक्षियों की सेवा देखकर उसे अनुभव हुआ कि हर जीव में साहेब का ही नूर बसता है।',
      pb: 'ਗਰਮੀਆਂ ਦੀ ਦੁਪਹਿਰ ਵਿੱਚ ਨਿੱਕੀ ਮੀਰਾ ਨੇ ਬਗੀਚੇ ਵਿੱਚ ਇੱਕ ਪਿਆਸੀ ਚਿੜੀ ਦੇਖੀ। ਉਸ ਨੇ ਤੁਰੰਤ ਮਿੱਟੀ ਦੇ ਕਟੋਰੇ ਵਿੱਚ ਸਾਫ਼ ਪਾਣੀ ਅਤੇ ਦਾਣੇ ਰੱਖੇ। ਰੋਜ਼ ਪੰਛੀਆਂ ਦੀ ਸੇਵਾ ਕਰਕੇ ਉਸ ਨੇ ਸਮਝਿਆ ਕਿ ਹਰ ਜੀਵ ਵਿੱਚ ਸਾਹੇਬ ਦਾ ਹੀ ਨੂਰ ਵੱਸਦਾ ਹੈ।',
      en: 'On a warm afternoon, little Meera placed fresh water and grains in an earthen bowl for a thirsty sparrow, discovering the deep joy of caring for every creature.',
    },
    balSankalp: {
      hi: 'मैं किसी भी जीव को नहीं सताऊँगा और पशु-पक्षियों व जरूरतमंदों की सेवा करूँगा।',
      pb: 'ਮੈਂ ਕਿਸੇ ਵੀ ਜੀਵ ਨੂੰ ਨਹੀਂ ਸਤਾਵਾਂਗਾ ਅਤੇ ਪਸ਼ੂ-ਪੰਛੀਆਂ ਤੇ ਲੋੜਵੰਦਾਂ ਦੀ ਸੇਵਾ ਕਰਾਂਗਾ।',
      en: 'I will never harm any living being and will care kindly for birds, animals, and friends.',
    },
  },
];

function splitTextLines(val: unknown): string[] {
  if (Array.isArray(val)) {
    return val.map((x) => String(x ?? '').trim()).filter(Boolean);
  }
  if (typeof val === 'string') {
    return val
      .split(/\r?\n/)
      .map((x) => x.trim())
      .filter(Boolean);
  }
  return [];
}

function readLocalizedText(val: unknown): { hi: string; pb: string; en: string } {
  if (!val) return { hi: '', pb: '', en: '' };
  if (typeof val === 'string') {
    const s = val.trim();
    return { hi: s, pb: s, en: s };
  }
  if (typeof val === 'object' && !Array.isArray(val)) {
    const o = val as Record<string, unknown>;
    const hi = String(o.hi ?? o.hindi ?? '').trim();
    const pb = String(o.pb ?? o.pa ?? o.punjabi ?? '').trim();
    const en = String(o.en ?? o.english ?? '').trim();
    return {
      hi: hi || en || pb,
      pb: pb || hi || en,
      en: en || hi || pb,
    };
  }
  return { hi: '', pb: '', en: '' };
}

function readLocalizedList(val: unknown): { hi: string[]; pb: string[]; en: string[] } {
  if (!val) return { hi: [], pb: [], en: [] };
  if (Array.isArray(val) || typeof val === 'string') {
    const arr = splitTextLines(val);
    return { hi: arr, pb: arr, en: arr };
  }
  if (typeof val === 'object') {
    const o = val as Record<string, unknown>;
    const hi = splitTextLines(o.hi ?? o.hindi);
    const pb = splitTextLines(o.pb ?? o.pa ?? o.punjabi);
    const en = splitTextLines(o.en ?? o.english);
    return {
      hi: hi.length > 0 ? hi : en.length > 0 ? en : pb,
      pb: pb.length > 0 ? pb : hi.length > 0 ? hi : en,
      en: en.length > 0 ? en : hi.length > 0 ? hi : pb,
    };
  }
  return { hi: [], pb: [], en: [] };
}

export const KabirSanskarsAndBaalVatikaView: React.FC<KabirSanskarsAndBaalVatikaViewProps> = ({
  language,
}) => {
  const { theme } = useAppTheme();
  const [activeTab, setActiveTab] = useState<'sanskar' | 'baal_vatika' | 'solah_sukh'>('sanskar');
  const [solahSukhCopied, setSolahSukhCopied] = useState<boolean>(false);
  const [slotUpdateTick, setSlotUpdateTick] = useState(0);

  useEffect(() => {
    ensureSlotBuiltinsLoaded(60).catch(() => {});
    const onSlotUpdate = (e: Event) => {
      const detail = (e as CustomEvent<{ slotNumber?: number | 'all' }>).detail;
      if (!detail || detail.slotNumber === 60 || detail.slotNumber === 'all') {
        setSlotUpdateTick((t) => t + 1);
      }
    };
    const onAnyUpdate = () => setSlotUpdateTick((t) => t + 1);

    window.addEventListener(SAHEB_SLOT_UPDATED_EVENT, onSlotUpdate);
    window.addEventListener(SAHEB_DATA_UPDATED_EVENT, onAnyUpdate);
    window.addEventListener(ADMIN_SLOTS_UPDATED_EVENT, onAnyUpdate);
    return () => {
      window.removeEventListener(SAHEB_SLOT_UPDATED_EVENT, onSlotUpdate);
      window.removeEventListener(SAHEB_DATA_UPDATED_EVENT, onAnyUpdate);
      window.removeEventListener(ADMIN_SLOTS_UPDATED_EVENT, onAnyUpdate);
    };
  }, []);

  const { sanskarItems, baalVatikaItems } = useMemo(() => {
    const dynamicItems = getSlotItems(60);
    const sanskarMap = new Map<string, SanskarItem>(
      KABIR_SANSKARS_DATA.map((item) => [item.id, item])
    );
    const baalMap = new Map<string, BaalVatikaItem>(
      BAAL_VATIKA_DATA.map((item) => [item.id, item])
    );

    dynamicItems.forEach((slotItem, idx) => {
      const raw = (slotItem.raw || {}) as Record<string, unknown>;
      // Filter out legacy migrated wallpaper records strictly
      if (
        slotItem.imageUrl ||
        typeof raw.imageUrl === 'string' ||
        slotItem.mediaType === 'image' ||
        raw.mediaType === 'image'
      ) {
        return;
      }

      const rawSubType = String(raw.subType || raw.entrySubType || slotItem.type || '')
        .trim()
        .toLowerCase();

      if (rawSubType === 'baal_vatika' || rawSubType === 'baal' || rawSubType === 'vatika') {
        const sakhiTriple = readLocalizedList(raw.sakhi ?? raw.doha ?? slotItem.lines);
        const kathaTriple = readLocalizedText(raw.katha ?? raw.story ?? slotItem.bhavarth);
        const sankalpTriple = readLocalizedText(
          raw.balSankalp ?? raw.sankalp ?? slotItem.acharana ?? slotItem.chintan
        );
        const ageRaw = raw.ageGroup;
        const ageGroup =
          typeof ageRaw === 'object' && ageRaw !== null
            ? readLocalizedText(ageRaw)
            : {
                hi: String(ageRaw || '५–१२ वर्ष'),
                pb: String(ageRaw || '੫–੧੨ ਸਾਲ'),
                en: String(ageRaw || 'Ages 5–12'),
              };
        const titleTriple = readLocalizedText(raw.title ?? slotItem.title);
        if (!titleTriple.hi && sakhiTriple.hi.length === 0 && !kathaTriple.hi) return;

        baalMap.set(slotItem.id, {
          id: slotItem.id,
          order: slotItem.order || 100 + idx,
          title: titleTriple,
          ageGroup,
          sakhi:
            sakhiTriple.hi.length > 0
              ? sakhiTriple
              : {
                  hi: slotItem.lines.hi,
                  pb: slotItem.lines.pb,
                  en: slotItem.lines.en,
                },
          katha: kathaTriple,
          balSankalp: sankalpTriple,
        });
      } else if (
        rawSubType === 'sanskar' ||
        raw.ritualSteps !== undefined ||
        raw.doha !== undefined ||
        slotItem.lines.hi.length > 0
      ) {
        const stepsTriple = readLocalizedList(raw.ritualSteps ?? raw.steps ?? raw.lines ?? slotItem.lines);
        const dohaTriple = readLocalizedList(raw.doha ?? raw.sakhi ?? slotItem.lines);
        const meaningTriple = readLocalizedText(raw.meaning ?? slotItem.bhavarth);
        const guidanceTriple = readLocalizedText(
          raw.practicalGuidance ?? raw.acharana ?? slotItem.acharana ?? slotItem.chintan
        );
        const titleTriple = readLocalizedText(raw.title ?? slotItem.title);
        if (!titleTriple.hi && stepsTriple.hi.length === 0 && dohaTriple.hi.length === 0) return;

        sanskarMap.set(slotItem.id, {
          id: slotItem.id,
          order: slotItem.order || 100 + idx,
          title: titleTriple,
          category: {
            hi: 'गृहस्थ संस्कार',
            pb: 'ਗ੍ਰਿਹਸਥ ਸੰਸਕਾਰ',
            en: 'Household Sanskar',
          },
          icon: typeof raw.icon === 'string' && raw.icon.trim() ? raw.icon.trim() : '🪔',
          ritualSteps: stepsTriple,
          doha: dohaTriple,
          meaning: meaningTriple,
          practicalGuidance: guidanceTriple,
        });
      }
    });

    return {
      sanskarItems: Array.from(sanskarMap.values()).sort((a, b) => a.order - b.order),
      baalVatikaItems: Array.from(baalMap.values()).sort((a, b) => a.order - b.order),
    };
  }, [slotUpdateTick]);

  const [selectedSanskarId, setSelectedSanskarId] = useState<string>(KABIR_SANSKARS_DATA[0].id);

  const activeSanskar =
    sanskarItems.find((s) => s.id === selectedSanskarId) || sanskarItems[0] || KABIR_SANSKARS_DATA[0];

  const getLangKey = (lang: Language): 'hi' | 'pb' | 'en' => (lang === 'pb' ? 'pb' : lang === 'en' ? 'en' : 'hi');
  const lk = getLangKey(language);

  return (
 <div className="space-y-6 pb-12 animate-fadeIn max-w-5xl mx-auto px-3 sm:px-6">
      {/* Header Banner */}
 <div
        style={{
          backgroundColor: theme.stepActiveBg,
          borderColor: theme.accentGold,
        }}
        className="rounded-3xl border-2 p-6 sm:p-8 text-center space-y-3 shadow-xl relative overflow-hidden"
      >
 <div className="absolute top-3 right-4 opacity-15 text-6xl select-none pointer-events-none">
          🏡
 </div>
 <span
          style={{ color: theme.accentGold }}
          className="text-xs font-mono font-bold uppercase tracking-widest block"
        >
          {language === 'pb'
            ? 'ਕਬੀਰ ਪੰਥਕ ਮਰਯਾਦਾ ਤੇ ਪਰਿਵਾਰਿਕ ਸਿੱਖਿਆ'
            : language === 'en'
            ? 'Kabir Panthic Household Discipline & Family Guidance'
            : 'कबीर पंथिक मर्यादा एवं पारिवारिक शिक्षा'}
 </span>
 <h1
          style={{ color: theme.sacredMaroon }}
          className="text-2xl sm:text-3xl font-black font-serif tracking-wide"
        >
          {language === 'pb'
            ? 'ਕਬੀਰ ਪੰਥਕ ਗ੍ਰਿਹਸਥ ਸੰਸਕਾਰ ਅਤੇ ਬਾਲ ਬਾਟਿਕਾ'
            : language === 'en'
            ? 'Kabir Panthic Household Sanskars & Baal Vatika'
            : 'कबीर पंथिक गृहस्थ संस्कार एवं बाल वाटिका'}
 </h1>
 <p
          style={{ color: theme.textSecondary }}
          className="text-xs sm:text-sm font-serif max-w-2xl mx-auto leading-relaxed"
        >
          {language === 'pb'
            ? 'ਨਾਮਕਰਣ, ਗੁਰੂ ਦੀਖਿਆ, ਵਿਆਹ, ਗ੍ਰਿਹ-ਪ੍ਰਵੇਸ਼, ਭੰਡਾਰਾ-ਚੌਕਾ, ਅੰਤਿਮ ਸੰਸਕਾਰ ਅਤੇ ਬੱਚਿਆਂ ਲਈ ਨੈਤਿਕ ਕਥਾਵਾਂ ਤੇ ਸਤਯਨਾਮ ਸੰਕਲਪ।'
            : language === 'en'
            ? 'Step-by-step household rituals (Naamkaran, Guru Diksha, Vivah, Grih-Pravesh, Bhandara-Chouka, Antim Sanskar), Satguru Sakhis, children stories, and daily habits.'
            : 'नामकरण, गुरु दीक्षा, विवाह, गृह-प्रवेश, भंडारा-चौका, अंतिम संस्कार तथा बच्चों के लिए पावन साखी, नैतिक कथाएं एवं सत्यनाम संकल्प।'}
 </p>

        {/* 2 Main Tabs */}
 <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
 <button
            type="button"
            onClick={() => {
              sacredHaptics.lightTap();
              setActiveTab('sanskar');
            }}
            style={{
              backgroundColor: activeTab === 'sanskar' ? theme.buttonPrimaryBg : theme.cardBg,
              color: activeTab === 'sanskar' ? theme.buttonPrimaryText : theme.textPrimary,
              borderColor: activeTab === 'sanskar' ? theme.accentGold : theme.cardBorder,
            }}
            className="min-h-[44px] px-5 py-2.5 rounded-2xl border-2 text-xs sm:text-sm font-bold font-serif shadow-sm hover:opacity-95 transition cursor-pointer flex items-center gap-2"
          >
 <Home className="w-4 h-4 shrink-0" />
 <span>
              {language === 'pb'
                ? 'ਗ੍ਰਿਹਸਥ ਸੰਸਕਾਰ ਵਿਧੀ'
                : language === 'en'
                ? 'Household Sanskar Vidhi'
                : 'गृहस्थ संस्कार विधि'}
 </span>
 </button>

 <button
            type="button"
            onClick={() => {
              sacredHaptics.lightTap();
              setActiveTab('baal_vatika');
            }}
            style={{
              backgroundColor: activeTab === 'baal_vatika' ? theme.buttonPrimaryBg : theme.cardBg,
              color: activeTab === 'baal_vatika' ? theme.buttonPrimaryText : theme.textPrimary,
              borderColor: activeTab === 'baal_vatika' ? theme.accentGold : theme.cardBorder,
            }}
            className="min-h-[44px] px-5 py-2.5 rounded-2xl border-2 text-xs sm:text-sm font-bold font-serif shadow-sm hover:opacity-95 transition cursor-pointer flex items-center gap-2"
          >
 <Baby className="w-4 h-4 shrink-0" />
 <span>
              {language === 'pb'
                ? 'ਬਾਲ ਕਬੀਰ ਬਾਟਿਕਾ'
                : language === 'en'
                ? 'Baal Kabir Vatika'
                : 'बाल कबीर वाटिका'}
 </span>
 </button>

 <button
            type="button"
            onClick={() => {
              sacredHaptics.lightTap();
              setActiveTab('solah_sukh');
            }}
            style={{
              backgroundColor: activeTab === 'solah_sukh' ? theme.buttonPrimaryBg : theme.cardBg,
              color: activeTab === 'solah_sukh' ? theme.buttonPrimaryText : theme.textPrimary,
              borderColor: activeTab === 'solah_sukh' ? theme.accentGold : theme.cardBorder,
            }}
            className="min-h-[44px] px-5 py-2.5 rounded-2xl border-2 text-xs sm:text-sm font-bold font-serif shadow-sm hover:opacity-95 transition cursor-pointer flex items-center gap-2"
          >
 <Sparkles className="w-4 h-4 shrink-0" />
 <span>
              {language === 'pb'
                ? 'ਸੋਲ੍ਹਾਂ ਸੁੱਖ (16)'
                : language === 'en'
                ? 'Solah Sukh (16)'
                : 'सोलह सुख वाणी'}
 </span>
 </button>
 </div>
 </div>

      {/* Tab 1: गृहस्थ संस्कार विधि */}
      {activeTab === 'sanskar' && activeSanskar && (
 <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left List of Sanskars */}
 <div className="lg:col-span-5 space-y-2.5">
 <h3
              style={{ color: theme.sacredMaroon }}
              className="text-xs font-mono font-bold uppercase tracking-wider px-1"
            >
              {language === 'pb'
                ? 'ਪੰਥਕ ਸੰਸਕਾਰ ਸੂਚੀ (੬ ਵਿਧੀਆਂ)'
                : language === 'en'
                ? 'Panthic Sanskar Rituals (6 Ceremonies)'
                : 'पंथिक संस्कार सूची (६ विधियाँ)'}
 </h3>
            {sanskarItems.map((item) => {
              const isSelected = item.id === activeSanskar.id;
              return (
 <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    sacredHaptics.lightTap();
                    setSelectedSanskarId(item.id);
                  }}
                  style={{
                    backgroundColor: isSelected ? theme.stepActiveBg : theme.cardBg,
                    borderColor: isSelected ? theme.accentGold : theme.cardBorder,
                  }}
                  className={`w-full p-3.5 rounded-2xl border-2 text-left transition cursor-pointer flex items-center justify-between gap-3 shadow-xs ${
                    isSelected ? 'ring-2 ring-amber-500/30' : 'hover:opacity-90'
                  }`}
                >
 <div className="flex items-center gap-3 min-w-0">
 <span className="text-2xl shrink-0">{item.icon}</span>
 <span
                      className="font-serif font-bold text-sm sm:text-base truncate"
                      style={{ color: theme.textPrimary }}
                    >
                      {item.title[lk] || item.title.hi}
 </span>
 </div>
 <ChevronRight
                    className={`w-4 h-4 shrink-0 transition-transform ${
                      isSelected ? 'translate-x-0.5 text-amber-600' : 'text-stone-400'
                    }`}
                  />
 </button>
              );
            })}
 </div>

          {/* Right Selected Sanskar Details */}
 <div
            style={{
              backgroundColor: theme.cardBg,
              borderColor: theme.accentGold,
            }}
            className="lg:col-span-7 rounded-3xl border-2 p-5 sm:p-7 space-y-5 shadow-lg"
          >
 <div
              className="flex items-center gap-3 border-b pb-4"
              style={{ borderColor: theme.borderOrnament }}
            >
 <span className="text-3xl shrink-0">{activeSanskar.icon}</span>
 <div>
 <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-amber-800 dark:text-amber-400 block">
                  {activeSanskar.category[lk] || activeSanskar.category.hi}
 </span>
 <h2
                  style={{ color: theme.sacredMaroon }}
                  className="text-lg sm:text-xl font-black font-serif tracking-wide"
                >
                  {activeSanskar.title[lk] || activeSanskar.title.hi}
 </h2>
 </div>
 </div>

            {/* Ritual Steps */}
            {(activeSanskar.ritualSteps[lk] || activeSanskar.ritualSteps.hi).length > 0 && (
 <div className="space-y-3">
 <h4
                  style={{ color: theme.sacredMaroon }}
                  className="text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-1.5"
                >
 <Flame className="w-4 h-4 text-amber-600 shrink-0" />
 <span>
                    {language === 'pb'
                      ? 'ਸੰਸਕਾਰ ਵਿਧੀ ਦੇ ਪੜਾਅ'
                      : language === 'en'
                      ? 'Step-by-Step Ritual Process'
                      : 'संस्कार विधि के चरण'}
 </span>
 </h4>
 <ul className="space-y-2">
                  {(activeSanskar.ritualSteps[lk] || activeSanskar.ritualSteps.hi).map((step, idx) => (
 <li
                      key={idx}
                      style={{ backgroundColor: theme.bgSecondary, borderColor: theme.cardBorder }}
                      className="p-3 rounded-xl border text-xs sm:text-sm font-serif leading-relaxed flex items-start gap-2.5"
                    >
 <span
                        style={{
                          backgroundColor: theme.buttonPrimaryBg,
                          color: theme.buttonPrimaryText,
                        }}
                        className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5"
                      >
                        {idx + 1}
 </span>
 <span style={{ color: theme.textPrimary }}>{step}</span>
 </li>
                  ))}
 </ul>
 </div>
            )}

            {/* Sacred Doha Box */}
            {(activeSanskar.doha[lk] || activeSanskar.doha.hi).length > 0 && (
 <div
                style={{
                  backgroundColor: theme.stepActiveBg,
                  borderColor: theme.accentGold,
                }}
                className="p-4 rounded-2xl border text-center space-y-2 shadow-xs"
              >
 <span className="text-xs font-mono font-bold text-amber-800 dark:text-amber-300 block uppercase tracking-wider">
                  {language === 'pb'
                    ? 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਪਾਵਨ ਸਾਖੀ'
                    : language === 'en'
                    ? 'Satguru Kabir Saheb Sacred Sakhi'
                    : 'सतगुरु कबीर साहेब पावन साखी'}
 </span>
 <div
                  lang={language === 'pb' ? 'pa' : language}
                  style={{ color: theme.sacredMaroon }}
                  className="font-serif font-black text-sm sm:text-base leading-relaxed space-y-0.5 select-text"
                >
                  {(activeSanskar.doha[lk] || activeSanskar.doha.hi).map((line, i) => (
 <p key={i}>{line}</p>
                  ))}
 </div>
 </div>
            )}

            {/* Meaning & Practical Guidance */}
 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
 <div
                style={{ backgroundColor: theme.bgSecondary, borderColor: theme.cardBorder }}
                className="p-4 rounded-2xl border space-y-1.5"
              >
 <h5 className="font-serif font-bold text-xs uppercase tracking-wider text-amber-800 dark:text-amber-400 flex items-center gap-1.5">
 <Sparkles className="w-3.5 h-3.5 shrink-0" />
 <span>
                    {language === 'pb'
                      ? 'ਆਧਿਆਤਮਿਕ ਮਰਯਾਦਾ'
                      : language === 'en'
                      ? 'Practical Meaning'
                      : 'आध्यात्मिक मर्म एवं अर्थ'}
 </span>
 </h5>
 <p
                  className="text-xs sm:text-sm font-serif leading-relaxed"
                  style={{ color: theme.textSecondary }}
                >
                  {activeSanskar.meaning[lk] || activeSanskar.meaning.hi}
 </p>
 </div>

 <div
                style={{ backgroundColor: theme.bgSecondary, borderColor: theme.cardBorder }}
                className="p-4 rounded-2xl border space-y-1.5"
              >
 <h5 className="font-serif font-bold text-xs uppercase tracking-wider text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
 <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
 <span>
                    {language === 'pb'
                      ? 'ਵਿਵਹਾਰਕ ਸੇਧ'
                      : language === 'en'
                      ? 'Practical Conduct'
                      : 'व्यावहारिक आचरण'}
 </span>
 </h5>
 <p
                  className="text-xs sm:text-sm font-serif leading-relaxed"
                  style={{ color: theme.textSecondary }}
                >
                  {activeSanskar.practicalGuidance[lk] || activeSanskar.practicalGuidance.hi}
 </p>
 </div>
 </div>
 </div>
 </div>
      )}

      {/* Tab 2: बाल कबीर वाटिका */}
      {activeTab === 'baal_vatika' && (
 <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {baalVatikaItems.map((item) => {
            const sakhiLines = item.sakhi[lk]?.length ? item.sakhi[lk] : item.sakhi.hi;
            const kathaText = item.katha[lk] || item.katha.hi;
            const sankalpText = item.balSankalp[lk] || item.balSankalp.hi;
            return (
 <div
                key={item.id}
                style={{
                  backgroundColor: theme.cardBg,
                  borderColor: theme.accentGold,
                }}
                className="rounded-3xl border-2 p-5 sm:p-6 space-y-4 shadow-lg flex flex-col justify-between"
              >
 <div className="space-y-3">
 <div className="flex items-center justify-between gap-2">
 <span
                      style={{ backgroundColor: theme.stepActiveBg, color: theme.sacredMaroon }}
                      className="px-2.5 py-1 rounded-full text-[11px] font-mono font-bold border border-amber-400/40"
                    >
                      👶 {item.ageGroup[lk] || item.ageGroup.hi}
 </span>
 <Smile className="w-5 h-5 text-amber-600 shrink-0" />
 </div>

 <h3
                    style={{ color: theme.sacredMaroon }}
                    className="text-base sm:text-lg font-black font-serif tracking-wide"
                  >
                    {item.title[lk] || item.title.hi}
 </h3>

                  {/* Sakhi Box */}
                  {sakhiLines.length > 0 && (
 <div
                      style={{
                        backgroundColor: theme.stepActiveBg,
                        borderColor: theme.cardBorder,
                        color: theme.sacredMaroon,
                      }}
                      className="p-3 rounded-xl border text-center font-serif font-bold text-xs sm:text-sm leading-relaxed space-y-0.5"
                    >
                      {sakhiLines.map((line, i) => (
 <p key={i}>{line}</p>
                      ))}
 </div>
                  )}

                  {/* Katha */}
                  {kathaText && (
 <p
                      className="text-xs sm:text-sm font-serif leading-relaxed"
                      style={{ color: theme.textSecondary }}
                    >
                      {kathaText}
 </p>
                  )}
 </div>

                {/* Bal Sankalp */}
                {sankalpText && (
 <div
                    style={{
                      backgroundColor: 'rgba(217, 119, 6, 0.08)',
                      borderColor: theme.accentGold,
                    }}
                    className="p-3.5 rounded-2xl border border-dashed space-y-1 mt-3"
                  >
 <div className="flex items-center gap-1.5 text-xs font-bold text-amber-900 dark:text-amber-200 font-serif">
 <Award className="w-4 h-4 text-amber-600 shrink-0" />
 <span>
                        {language === 'pb'
                          ? 'ਅੱਜ ਦਾ ਪਾਵਨ ਸੰਕਲਪ:'
                          : language === 'en'
                          ? "Today's Sacred Habit:"
                          : 'आज का पावन संकल्प:'}
 </span>
 </div>
 <p className="text-xs font-serif font-semibold text-gray-800 dark:text-gray-200 leading-relaxed">
                      &ldquo;{sankalpText}&rdquo;
 </p>
 </div>
                )}
 </div>
            );
          })}
 </div>
      )}

      {/* Tab 3: सोलह सुख (Solah Sukh Antique Sandalwood-Parchment Card & Illustration) */}
      {activeTab === 'solah_sukh' && (
        <div className="space-y-5">
          {/* Featured Antique Sandalwood-Parchment Card with Subtle Golden Lotus Watermark */}
          <div
            className="relative rounded-3xl border-[3px] border-[#C99B3B] bg-gradient-to-br from-[#FBF4E2] via-[#F4E6C6] to-[#EAD3A4] p-5 sm:p-8 shadow-xl overflow-hidden text-[#3E1C0C]"
          >
            {/* Inner Double-Gold Frame */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-2.5 sm:inset-3.5 rounded-2xl border border-[#B8862B]/65"
            />
            {/* Subtle Watermarked Golden Lotus SVG */}
            <svg
              aria-hidden="true"
              viewBox="0 0 240 160"
              className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-64 sm:w-80 h-auto opacity-[0.13]"
              fill="none"
            >
              <path d="M120 18 C102 58 102 96 120 122 C138 96 138 58 120 18 Z" fill="#C99B3B" />
              <path d="M120 122 C84 96 68 62 78 36 C100 56 112 88 120 122 Z" fill="#C99B3B" opacity="0.88" />
              <path d="M120 122 C156 96 172 62 162 36 C140 56 128 88 120 122 Z" fill="#C99B3B" opacity="0.88" />
              <path d="M120 122 C66 110 38 82 36 58 C68 66 96 92 120 122 Z" fill="#B8862B" opacity="0.7" />
              <path d="M120 122 C174 110 202 82 204 58 C172 66 144 92 120 122 Z" fill="#B8862B" opacity="0.7" />
              <path d="M62 132 Q120 148 178 132" stroke="#9C6E1F" strokeWidth="2.5" strokeLinecap="round" />
            </svg>

            <div className="relative z-10 max-w-3xl mx-auto text-center space-y-4">
              {/* Top Copy Button */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-1">
                <span className="text-[11px] font-mono font-bold uppercase tracking-widest text-[#7A4B12]">
                  {SOLAH_SUKH_META.title[lk]}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    sacredHaptics.lightTap();
                    const bhavLabel = lk === 'pb' ? 'ਭਾਵਅਰਥ' : lk === 'en' ? 'Essence' : 'भावार्थ';
                    const full = `${SOLAH_SUKH_HEADERS[lk]}\n\n${SOLAH_SUKH_FULL_TEXT[lk]}\n\n${bhavLabel}: ${SOLAH_SUKH_BHAVARTH[lk]}\n\n${SOLAH_SUKH_FOOTERS[lk]}`;
                    navigator.clipboard?.writeText(full).catch(() => {});
                    setSolahSukhCopied(true);
                    window.setTimeout(() => setSolahSukhCopied(false), 1800);
                  }}
                  className="px-3 py-1.5 rounded-xl border border-[#B8862B] bg-[#FFFBF0]/85 hover:bg-[#FFFBF0] text-[#5C1A0B] text-xs font-bold font-serif flex items-center gap-1.5 cursor-pointer shadow-xs shrink-0"
                >
                  {solahSukhCopied ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>
                    {solahSukhCopied
                      ? lk === 'en' ? 'Copied' : lk === 'pb' ? 'ਕਾਪੀ ਹੋਇਆ' : 'कॉपी हुआ'
                      : lk === 'en' ? 'Copy Full Vani' : lk === 'pb' ? 'ਪੂਰੀ ਬਾਣੀ ਕਾਪੀ ਕਰੋ' : 'सोलह सुख कॉपी करें'}
                  </span>
                </button>
              </div>

              {/* Centered Satyanaam Banner */}
              <p
                lang={lk === 'pb' ? 'pa' : lk}
                className="text-xl sm:text-2xl font-serif font-black tracking-wide text-[#5C1A0B]"
              >
                {SOLAH_SUKH_HEADERS[lk]}
              </p>

              {/* Complete Trilingual Solah Sukh Verses */}
              <div
                lang={lk === 'pb' ? 'pa' : lk}
                className="text-sm sm:text-base font-serif font-bold leading-relaxed sm:leading-[1.95] text-[#3B190B] whitespace-pre-line select-text px-2"
              >
                {SOLAH_SUKH_FULL_TEXT[lk]}
              </div>

              {/* Bhavarth / Summary Box */}
              <div className="mt-2 p-3.5 sm:p-4 rounded-2xl border border-[#C99B3B]/65 bg-[#FFFBF2]/75 text-center space-y-1">
                <p className="text-[11px] font-serif font-black uppercase tracking-wider text-[#7A350E]">
                  {lk === 'pb' ? 'ਭਾਵਅਰਥ' : lk === 'en' ? 'Essence' : 'भावार्थ'}
                </p>
                <p
                  lang={lk === 'pb' ? 'pa' : lk}
                  className="text-xs sm:text-sm font-serif leading-relaxed text-[#4A2612]"
                >
                  {SOLAH_SUKH_BHAVARTH[lk]}
                </p>
              </div>

              {/* Centered Saheb Bandagi Footer */}
              <p
                lang={lk === 'pb' ? 'pa' : lk}
                className="pt-2 text-base sm:text-lg font-serif font-black tracking-wide text-[#5C1A0B]"
              >
                {SOLAH_SUKH_FOOTERS[lk]}
              </p>
            </div>
          </div>

          <div
            style={{ backgroundColor: theme.cardBg, borderColor: theme.accentGold }}
            className="rounded-3xl border-2 p-4 sm:p-6 shadow-md space-y-4"
          >
            <div className="space-y-1 min-w-0">
              <h3 style={{ color: theme.sacredMaroon }} className="text-lg sm:text-xl font-black font-serif">
                {lk === 'pb'
                  ? 'ਸੋਲਹ ਸੁਖ — ਪਾਵਨ ਚਿੱਤਰ ਤੇ ਵਿਸਥਾਰ ਸਹਿਤ ਭਾਵਅਰਥ'
                  : lk === 'en'
                  ? 'Solah Sukh — Sacred Illustration & Verse-by-Verse Meaning'
                  : 'सोलह सुख — पावन चित्र एवं प्रत्येक सुख का भावार्थ'}
              </h3>
              <p style={{ color: theme.textSecondary }} className="text-xs sm:text-sm font-serif leading-relaxed">
                {SOLAH_SUKH_META.subtitle[lk]}
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* Sacred Image Card — Zero Overlaid Text */}
              <div className="lg:col-span-5">
                <div
                  style={{ borderColor: theme.accentGold }}
                  className="rounded-2xl border-2 overflow-hidden bg-[#FDF8EE] shadow-md"
                >
                  <img
                    src={SOLAH_SUKH_IMAGE_URL}
                    alt={SOLAH_SUKH_META.title[lk]}
                    loading="lazy"
                    className="w-full h-auto object-contain block"
                  />
                </div>
              </div>

              {/* Trilingual 16 Verses & Bhavarth */}
              <div className="lg:col-span-7 space-y-2.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {SOLAH_SUKH_ITEMS.map((item) => (
                    <div
                      key={item.num}
                      style={{
                        backgroundColor: theme.stepActiveBg,
                        borderColor: theme.cardBorder,
                      }}
                      className="p-3 rounded-2xl border space-y-1 shadow-2xs"
                    >
                      <p style={{ color: theme.sacredMaroon }} className="text-sm font-black font-serif leading-snug">
                        {item.num}. {item.line[lk]}
                      </p>
                      <p style={{ color: theme.textSecondary }} className="text-xs font-serif leading-relaxed">
                        {item.bhavarth[lk]}
                      </p>
                    </div>
                  ))}
                </div>
                <div
                  style={{ borderColor: theme.accentGold }}
                  className="p-4 rounded-2xl border-2 bg-amber-500/10 text-center"
                >
                  <p style={{ color: theme.sacredMaroon }} className="text-sm sm:text-base font-black font-serif whitespace-pre-line leading-relaxed">
                    {SOLAH_SUKH_META.closingCouplet[lk]}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Footer Branding */}
 <div className="text-center pt-4 border-t" style={{ borderColor: theme.borderOrnament }}>
 <p style={{ color: theme.sacredMaroon }} className="text-xs font-serif font-bold">
          {language === 'pb'
            ? '॥ ਸਤਯਨਾਮ ॥ • ਸਾਹੇਬ ਬੰਦਗੀ ਸਾਹੇਬ • '
            : language === 'en'
            ? '॥ Satyanaam ॥ • Saheb Bandagi Saheb • '
            : '॥ सत्यनाम ॥ • साहेब बंदगी साहेब • '}
 </p>
 </div>
 </div>
  );
};
