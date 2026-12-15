import { Language } from '../types';

export type EventType =
  | 'purnima'
  | 'amavasya'
  | 'sangrand'
  | 'ekadashi'
  | 'jayanti'
  | 'nirvan'
  | 'festival';

export interface JantriEvent {
  date: string; // YYYY-MM-DD
  type: EventType;
  title: Record<Language, string>;
  description?: Record<Language, string>;
  isMain?: boolean;
  isPurnima?: boolean;
  isInjected?: boolean;
}

export interface KabirFestivalHighlight {
  id: string;
  date?: string; // Optional YYYY-MM-DD to jump straight to calendar date
  dateLabel: Record<Language, string>;
  badge: Record<Language, string>;
  title: Record<Language, string>;
  significance: Record<Language, string>;
  accent: 'amber' | 'indigo' | 'emerald' | 'rose';
}

export const MAJOR_KABIR_FESTIVALS: KabirFestivalHighlight[] = [
  {
    id: 'prakatya-divas',
    date: '2026-05-30',
    dateLabel: {
      hi: '३० मई २०२६ (ज्येष्ठ शुक्ल पूर्णिमा)',
      pb: '੩੦ ਮਈ ੨੦੨੬ (ਜੇਠ ਪੂਰਨਮਾਸ਼ੀ)',
      en: '30 May 2026 (Jyeshtha Purnima)',
    },
    badge: { hi: 'परम प्राकट्य पर्व', pb: 'ਪਰਮ ਪ੍ਰਗਟ ਪੁਰਬ', en: 'Manifestation Day' },
    title: {
      hi: 'सतगुरु कबीर साहेब प्राकट्य दिवस',
      pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਪ੍ਰਗਟ ਦਿਵਸ',
      en: 'Satguru Kabir Saheb Prakatya Divas',
    },
    significance: {
      hi: 'काशी के पावन लहरतारा सरोवर में नीले कमल पुष्प पर सतगुरु कबीर साहेब के दिव्य प्राकट्य का महापर्व, पूनो महात्म्य पाठ एवं विशेष चौका-आरती।',
      pb: 'ਕਾਸ਼ੀ ਦੇ ਪਾਵਨ ਲਹਿਰਤਾਰਾ ਸਰੋਵਰ ਵਿੱਚ ਨੀਲੇ ਕੰਵਲ ਫੁੱਲ ਉੱਤੇ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦੇ ਦਿਵਯ ਪ੍ਰਗਟ ਹੋਣ ਦਾ ਮਹਾਪੁਰਬ, ਪੂਨੋ ਮਹਾਤਮਯ ਪਾਠ ਤੇ ਵਿਸ਼ੇਸ਼ ਚੌਕਾ-ਆਰਤੀ।',
      en: 'Celebrates Satguru Kabir Saheb’s sacred manifestation upon the lotus of Lahartara Pond in Kashi with Poono Mahatmya Path, Chauka-Aarti, and Satsang.',
    },
    accent: 'amber',
  },
  {
    id: 'maghar-nirvan',
    date: '2026-02-04',
    dateLabel: {
      hi: '४ फरवरी २०२६ (माघ शुक्ल / मगहर पर्व)',
      pb: '੪ ਫ਼ਰਵਰੀ ੨੦੨੬ (ਮਾਘ ਸ਼ੁਕਲ)',
      en: '4 February 2026 (Magh Shukla)',
    },
    badge: { hi: 'मगहर निर्वाण पर्व', pb: 'ਮਗਹਰ ਨਿਰਵਾਣ ਪੁਰਬ', en: 'Nirvana Mahotsav' },
    title: {
      hi: 'सतगुरु कबीर साहेब निर्वाण दिवस (मगहर उत्सव)',
      pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਨਿਰਵਾਣ ਦਿਵਸ (ਮਗਹਰ ਉਤਸਵ)',
      en: 'Satguru Kabir Saheb Nirvana Day (Maghar)',
    },
    significance: {
      hi: 'मगहर धाम से सशरीर अमरलोक प्रयाण और चादर के नीचे सुगंधित पुष्पों के अलौकिक दर्शन तथा सर्वधर्म समभाव का पावन उत्सव।',
      pb: 'ਮਗਹਰ ਧਾਮ ਤੋਂ ਅਮਰਲੋਕ ਪ੍ਰਯਾਣ ਅਤੇ ਚਾਦਰ ਹੇਠਾਂ ਸੁਗੰਧਿਤ ਪੁਸ਼ਪਾਂ ਦੇ ਅਲੌਕਿਕ ਦਰਸ਼ਨ ਤੇ ਭਾਈਚਾਰੇ ਦਾ ਪਾਵਨ ਪੁਰਬ।',
      en: 'Commemorates Satguru Kabir Saheb’s ascension from Maghar to Amar Lok, leaving fragrant flowers beneath the sacred sheet as a symbol of unity.',
    },
    accent: 'indigo',
  },
  {
    id: 'sant-ravidas-damakheda',
    date: '2026-02-01',
    dateLabel: {
      hi: '१ फरवरी २०२६ (माघ पूर्णिमा)',
      pb: '੧ ਫ਼ਰਵਰੀ ੨੦੨੬ (ਮਾਘ ਪੂਰਨਮਾਸ਼ੀ)',
      en: '1 February 2026 (Magh Purnima)',
    },
    badge: { hi: 'संत परंपरा व मेला', pb: 'ਸੰਤ ਪਰੰਪਰਾ ਤੇ ਮੇਲਾ', en: 'Sant Parampara' },
    title: {
      hi: 'माघ पूर्णिमा • दामाखेड़ा संत समागम एवं संत रविदास जयंती',
      pb: 'ਮਾਘ ਪੂਰਨਮਾਸ਼ੀ • ਦਾਮਾਖੇੜਾ ਸੰਤ ਸਮਾਗਮ ਤੇ ਸੰਤ ਰਵਿਦਾਸ ਜਯੰਤੀ',
      en: 'Magh Purnima · Damakheda Samagam & Sant Ravidas Jayanti',
    },
    significance: {
      hi: 'संत शिरोमणि गुरु रविदास साहेब प्राकट्य स्मरण एवं दामाखेड़ा धाम में वार्षिक कबीर पंथ सद्भावना संत समागम व चौका-आरती।',
      pb: 'ਸੰਤ ਸ਼੍ਰੋਮਣੀ ਗੁਰੂ ਰਵਿਦਾਸ ਸਾਹੇਬ ਪ੍ਰਗਟ ਸਿਮਰਨ ਤੇ ਦਾਮਾਖੇੜਾ ਧਾਮ ਵਿਖੇ ਸਾਲਾਨਾ ਕਬੀਰ ਪੰਥ ਸੰਤ ਸਮਾਗਮ ਅਤੇ ਚੌਕਾ-ਆਰਤੀ।',
      en: 'Honors Sant Guru Ravidas Saheb’s birth anniversary alongside the sacred annual Damakheda Kabir Panth Sant Samagam and Chauka-Aarti.',
    },
    accent: 'emerald',
  },
  {
    id: 'dharmadas-guru-purnima',
    date: '2026-07-29',
    dateLabel: {
      hi: '२९ जुलाई २०२६ (आषाढ़/श्रावण गुरु पूर्णिमा)',
      pb: '੨੯ ਜੁਲਾਈ ੨੦੨੬ (ਗੁਰੂ ਪੂਰਨਮਾਸ਼ੀ)',
      en: '29 July 2026 (Guru Purnima)',
    },
    badge: { hi: 'सतगुरु वंदना दिवस', pb: 'ਸਤਗੁਰੂ ਵੰਦਨਾ ਦਿਵਸ', en: 'Guru Purnima' },
    title: {
      hi: 'गुरु पूर्णिमा • सतगुरु वंदना एवं धनी धर्मदास परंपरा स्मरण',
      pb: 'ਗੁਰੂ ਪੂਰਨਮਾਸ਼ੀ • ਸਤਗੁਰੂ ਵੰਦਨਾ ਤੇ ਧਨੀ ਧਰਮਦਾਸ ਪਰੰਪਰਾ ਸਿਮਰਨ',
      en: 'Guru Purnima · Satguru Vandana & Lineage Remembrance',
    },
    significance: {
      hi: 'सतगुरु कबीर साहेब एवं ब्यालीस वंश आचार्य परंपरा के प्रति कृतज्ञता, पूनो महात्म्य पाठ, नामदान स्मरण और चौका-आरती सेवा।',
      pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਅਤੇ ਬਿਆਲੀਸ ਵੰਸ਼ ਆਚਾਰਯ ਪਰੰਪਰਾ ਪ੍ਰਤੀ ਕ੍ਰਿਤੱਗਤਾ, ਪੂਨੋ ਮਹਾਤਮਯ ਪਾਠ ਅਤੇ ਚੌਕਾ-ਆਰਤੀ ਸੇਵਾ।',
      en: 'Dedicated to gratitude for Satguru Kabir Saheb and the 42 Vansh Acharya lineage through Poono Mahatmya Path and Chauka-Aarti.',
    },
    accent: 'amber',
  },
  {
    id: 'purnima-chauka',
    dateLabel: {
      hi: 'प्रत्येक माह शुक्ल पूर्णिमा',
      pb: 'ਹਰ ਮਹੀਨੇ ਦੀ ਪੂਰਨਮਾਸ਼ੀ',
      en: 'Every Monthly Purnima',
    },
    badge: { hi: 'पूनो महात्म्य', pb: 'ਪੂਨੋ ਮਹਾਤਮਯ', en: 'Chauka-Aarti Day' },
    title: {
      hi: 'पूनो महात्म्य / पूर्णिमा (चौका-आरती दिवस)',
      pb: 'ਪੂਨੋ ਮਹਾਤਮਯ / ਪੂਰਨਮਾਸ਼ੀ (ਚੌਕਾ-ਆਰਤੀ ਦਿਵਸ)',
      en: 'Poono Mahatmya / Purnima (Chauka-Aarti Day)',
    },
    significance: {
      hi: 'प्रत्येक पूर्णिमा को पूनो महात्म्य पाठ, सात्विक चौका-आरती, सत्यनाम सिमरन एवं संगत प्रसाद की कबीर पंथ की प्रमुख मर्यादा।',
      pb: 'ਹਰ ਪੂਰਨਮਾਸ਼ੀ ਨੂੰ ਪੂਨੋ ਮਹਾਤਮਯ ਪਾਠ, ਸਾਤਵਿਕ ਚੌਕਾ-ਆਰਤੀ, ਸਤਯਨਾਮ ਸਿਮਰਨ ਅਤੇ ਸੰਗਤ ਸੇਵਾ ਦੀ ਪਾਵਨ ਮਰਯਾਦਾ।',
      en: 'Sacred monthly observance of Poono Mahatmya Path, Chauka-Aarti, Satyanaam Simran, and community Satsang.',
    },
    accent: 'emerald',
  },
  {
    id: 'amavasya-ekadashi-sangrand',
    dateLabel: {
      hi: 'प्रत्येक अमावस्या, एकादशी एवं संक्रांति (संग्रांद)',
      pb: 'ਹਰ ਮੱਸਿਆ, ਏਕਾਦਸ਼ੀ ਤੇ ਸੰਗਰਾਂਦ',
      en: 'Monthly Amavasya, Ekadashi & Sangrand',
    },
    badge: { hi: 'साधना व आत्मचिंतन', pb: 'ਸਾਧਨਾ ਤੇ ਆਤਮ-ਚਿੰਤਨ', en: 'Sadhana Discipline' },
    title: {
      hi: 'अमावस्या, एकादशी एवं संक्रांति संग्रांद सत्संग',
      pb: 'ਮੱਸਿਆ, ਏਕਾਦਸ਼ੀ ਤੇ ਸੰਗਰਾਂਦ ਸਤਿਸੰਗ',
      en: 'Amavasya, Ekadashi & Sangrand Satsang',
    },
    significance: {
      hi: 'अमावस्या, एकादशी व संग्रांद पर बीजक-साखी स्वाध्याय, वाणी संयम, शुद्ध शाकाहार तथा नित्य प्रातः-संध्या पाठ संकल्प का पावन अवसर।',
      pb: 'ਮੱਸਿਆ, ਏਕਾਦਸ਼ੀ ਅਤੇ ਸੰਗਰਾਂਦ ਉੱਤੇ ਬੀਜਕ-ਸਾਖੀ ਸਵਾਧਿਆਏ, ਬਾਣੀ ਸੰਜਮ, ਸ਼ੁੱਧ ਆਹਾਰ ਅਤੇ ਨਿੱਤ ਪ੍ਰਭਾਤ-ਸੰਧਿਆ ਪਾਠ ਸੰਕਲਪ ਦਾ ਪਾਵਨ ਅਵਸਰ।',
      en: 'Auspicious days for Bijak and Sakhi contemplation, gentle speech, pure Satvik living, and steady Prabhat-Sandhya Path practice.',
    },
    accent: 'rose',
  },
];

const PURNIMA_DESC: Record<Language, string> = {
  hi: 'पावन पूर्णिमा (पूनो) दिवस: प्रातः पूनो महात्म्य पाठ (अध्याय ४), सात्विक चौका-आरती और सत्यनाम सिमरन का विशेष पुण्य अवसर।',
  pb: 'ਪਾਵਨ ਪੂਰਨਮਾਸ਼ੀ (ਪੂਨੋ) ਦਿਵਸ: ਪ੍ਰਭਾਤ ਵੇਲੇ ਪੂਨੋ ਮਹਾਤਮਯ ਪਾਠ, ਸਾਤਵਿਕ ਚੌਕਾ-ਆਰਤੀ ਅਤੇ ਸਤਯਨਾਮ ਸਿਮਰਨ ਦਾ ਵਿਸ਼ੇਸ਼ ਅਵਸਰ।',
  en: 'Sacred Full Moon (Purnima) observance: ideal for Poono Mahatmya Path, Satvik Chauka-Aarti, and calm Satyanaam Simran.',
};

const AMAVASYA_DESC: Record<Language, string> = {
  hi: 'अमावस्या आत्म-निरीक्षण दिवस: मौन स्वाध्याय, गुरु साखी मनन, और मन के विकारों के त्याग का पावन संकल्प लें।',
  pb: 'ਮੱਸਿਆ ਆਤਮ-ਨਿਰੀਖਣ ਦਿਵਸ: ਮੌਨ ਸਵਾਧਿਆਏ, ਗੁਰੂ ਸਾਖੀ ਮਨਨ ਅਤੇ ਵਿਕਾਰਾਂ ਦੇ ਤਿਆਗ ਦਾ ਪਾਵਨ ਸੰਕਲਪ ਲਓ।',
  en: 'New Moon reflection day: dedicate quiet time to Sakhi contemplation, humility, and letting go of inner restlessness.',
};

const SANGRAND_DESC: Record<Language, string> = {
  hi: 'मासिक संग्रांद (संक्रांति): नए सौर माह का शुभारंभ प्रातः नितनेम पाठ, सात्विक आहार और सेवा-कृतज्ञता संकल्प से करें।',
  pb: 'ਮਾਸਿਕ ਸੰਗਰਾਂਦ: ਨਵੇਂ ਮਹੀਨੇ ਦੀ ਸ਼ੁਰੂਆਤ ਪ੍ਰਭਾਤ ਨਿਤਨੇਮ ਪਾਠ, ਸ਼ੁੱਧ ਆਚਰਣ ਅਤੇ ਸੇਵਾ-ਸ਼ੁਕਰਾਨੇ ਦੇ ਸੰਕਲਪ ਨਾਲ ਕਰੋ।',
  en: 'Monthly Sangrand (solar transition): welcome the new month with morning Nitnem Path, Satvik conduct, and heartfelt gratitude.',
};

const EKADASHI_DESC: Record<Language, string> = {
  hi: 'पावन एकादशी संयम दिवस: इंद्रिय संयम, सत्य वचन, हल्का सात्विक आहार तथा संध्या आरती व सत्यनाम सुमिरन हेतु श्रेष्ठ दिन।',
  pb: 'ਪਾਵਨ ਏਕਾਦਸ਼ੀ ਸੰਜਮ ਦਿਵਸ: ਇੰਦਰੀ ਸੰਜਮ, ਸੱਤ ਬਚਨ, ਸਾਦਾ ਸਾਤਵਿਕ ਆਹਾਰ ਅਤੇ ਸੰਧਿਆ ਆਰਤੀ ਤੇ ਸਤਯਨਾਮ ਸਿਮਰਨ ਲਈ ਉੱਤਮ ਦਿਨ।',
  en: 'Sacred Ekadashi observance: cultivate mindfulness, light Satvik nourishment, truthful speech, and serene evening Simran.',
};

// 2026 Sacred Dates for Satguru Kabir Saheb Jantri & Sadhna Panchang
export const jantriEvents2026: JantriEvent[] = [
  // January 2026
  { date: '2026-01-03', type: 'purnima', isPurnima: true, title: { hi: 'पौष पूर्णिमा (चौका-आरती)', pb: 'ਪੋਹ ਪੂਰਨਮਾਸ਼ੀ (ਚੌਕਾ-ਆਰਤੀ)', en: 'Paush Purnima (Chauka-Aarti)' }, description: PURNIMA_DESC },
  { date: '2026-01-14', type: 'sangrand', title: { hi: 'माघ संग्रांद (मकर संक्रांति)', pb: 'ਮਾਘ ਸੰਗਰਾਂਦ', en: 'Magh Sangrand (Makar Sankranti)' }, description: SANGRAND_DESC },
  { date: '2026-01-14', type: 'ekadashi', title: { hi: 'षटतिला एकादशी संयम', pb: 'ਸ਼ਟਤਿਲਾ ਏਕਾਦਸ਼ੀ', en: 'Shattila Ekadashi' }, description: EKADASHI_DESC },
  { date: '2026-01-18', type: 'amavasya', title: { hi: 'माघ अमावस्या (मौन स्वाध्याय)', pb: 'ਮਾਘ ਮੱਸਿਆ', en: 'Magh Amavasya' }, description: AMAVASYA_DESC },
  { date: '2026-01-29', type: 'ekadashi', title: { hi: 'जया एकादशी संयम', pb: 'ਜਯਾ ਏਕਾਦਸ਼ੀ', en: 'Jaya Ekadashi' }, description: EKADASHI_DESC },

  // February 2026
  {
    date: '2026-02-01',
    type: 'purnima',
    isPurnima: true,
    isMain: true,
    title: { hi: 'माघ पूर्णिमा • संत रविदास जयंती व दामाखेड़ा समागम', pb: 'ਮਾਘ ਪੂਰਨਮਾਸ਼ੀ • ਸੰਤ ਰਵਿਦਾਸ ਜਯੰਤੀ ਤੇ ਦਾਮਾਖੇੜਾ ਮੇਲਾ', en: 'Magh Purnima · Sant Ravidas Jayanti & Damakheda' },
    description: {
      hi: 'माघ पूर्णिमा पर संत शिरोमणि गुरु रविदास साहेब स्मरण, दामाखेड़ा कबीर धर्मनगर संत समागम, पूनो महात्म्य पाठ एवं चौका-आरती।',
      pb: 'ਮਾਘ ਪੂਰਨਮਾਸ਼ੀ ਉੱਤੇ ਸੰਤ ਗੁਰੂ ਰਵਿਦਾਸ ਸਾਹੇਬ ਸਿਮਰਨ, ਦਾਮਾਖੇੜਾ ਸੰਤ ਸਮਾਗਮ, ਪੂਨੋ ਮਹਾਤਮਯ ਪਾਠ ਅਤੇ ਚੌਕਾ-ਆਰਤੀ।',
      en: 'Magh Purnima honors Sant Guru Ravidas Saheb and the annual Damakheda Sant Samagam with Poono Mahatmya Path and Chauka-Aarti.',
    },
  },
  {
    date: '2026-02-04',
    type: 'nirvan',
    isMain: true,
    title: { hi: 'सतगुरु कबीर साहेब निर्वाण दिवस (मगहर उत्सव)', pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਨਿਰਵਾਣ ਦਿਵਸ (ਮਗਹਰ ਉਤਸਵ)', en: 'Satguru Kabir Saheb Nirvana Day (Maghar)' },
    description: {
      hi: 'संवत १५७५ में सतगुरु कबीर साहेब ने काशी छोड़कर मगहर की भूमि से अमरलोक प्रयाण किया और अंधविश्वास को समाप्त कर प्रेम-भाईचारे का संदेश दिया।',
      pb: 'ਮਗਹਰ ਦੀ ਪਾਵਨ ਧਰਤੀ ਤੋਂ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਨੇ ਅਮਰਲੋਕ ਪ੍ਰਯਾਣ ਕਰਕੇ ਵਹਿਮਾਂ-ਭਰਮਾਂ ਨੂੰ ਤੋੜਿਆ ਤੇ ਸਰਬ-ਸਾਂਝੇ ਪ੍ਰੇਮ ਦਾ ਸੰਦੇਸ਼ ਦਿੱਤਾ।',
      en: 'Satguru Kabir Saheb left Kashi for Maghar to dispel superstition and ascended to Amar Lok, leaving fragrant blossoms beneath the sheet.',
    },
  },
  { date: '2026-02-13', type: 'sangrand', title: { hi: 'फाल्गुन संग्रांद', pb: 'ਫੱਗਣ ਸੰਗਰਾਂਦ', en: 'Phalguna Sangrand' }, description: SANGRAND_DESC },
  { date: '2026-02-13', type: 'ekadashi', title: { hi: 'विजया एकादशी संयम', pb: 'ਵਿਜਯਾ ਏਕਾਦਸ਼ੀ', en: 'Vijaya Ekadashi' }, description: EKADASHI_DESC },
  { date: '2026-02-17', type: 'amavasya', title: { hi: 'फाल्गुन अमावस्या', pb: 'ਫੱਗਣ ਮੱਸਿਆ', en: 'Phalguna Amavasya' }, description: AMAVASYA_DESC },
  { date: '2026-02-27', type: 'ekadashi', title: { hi: 'आमलकी एकादशी संयम', pb: 'ਆਮਲਕੀ ਏਕਾਦਸ਼ੀ', en: 'Amalaki Ekadashi' }, description: EKADASHI_DESC },

  // March 2026
  {
    date: '2026-03-03',
    type: 'purnima',
    isPurnima: true,
    title: { hi: 'फाल्गुन पूर्णिमा (सत्यनाम रंगोत्सव / होली)', pb: 'ਫੱਗਣ ਪੂਰਨਮਾਸ਼ੀ (ਹੋਲੀ)', en: 'Phalguna Purnima (Holi)' },
    description: {
      hi: 'फाल्गुन पूर्णिमा पर सतगुरु भक्ति और प्रेम के रंग में रंगने, पूनो महात्म्य पाठ तथा सात्विक चौका-आरती का पावन दिन।',
      pb: 'ਫੱਗਣ ਪੂਰਨਮਾਸ਼ੀ ਉੱਤੇ ਸਤਗੁਰੂ ਪ੍ਰੇਮ-ਭਗਤੀ ਦੇ ਰੰਗ ਵਿੱਚ ਰੰਗਣ, ਪੂਨੋ ਮਹਾਤਮਯ ਪਾਠ ਤੇ ਸਾਤਵਿਕ ਚੌਕਾ-ਆਰਤੀ ਦਾ ਪਾਵਨ ਦਿਨ।',
      en: 'Phalguna Purnima celebrates spiritual joy in Satyanaam devotion along with Poono Mahatmya Path and Chauka-Aarti.',
    },
  },
  { date: '2026-03-14', type: 'sangrand', title: { hi: 'चैत्र संग्रांद', pb: 'ਚੇਤ ਸੰਗਰਾਂਦ', en: 'Chaitra Sangrand' }, description: SANGRAND_DESC },
  { date: '2026-03-15', type: 'ekadashi', title: { hi: 'पापमोचनी एकादशी संयम', pb: 'ਪਾਪਮੋਚਨੀ ਏਕਾਦਸ਼ੀ', en: 'Papmochani Ekadashi' }, description: EKADASHI_DESC },
  { date: '2026-03-18', type: 'amavasya', title: { hi: 'चैत्र अमावस्या', pb: 'ਚੇਤ ਮੱਸਿਆ', en: 'Chaitra Amavasya' }, description: AMAVASYA_DESC },
  { date: '2026-03-29', type: 'ekadashi', title: { hi: 'कामदा एकादशी संयम', pb: 'ਕਾਮਦਾ ਏਕਾਦਸ਼ੀ', en: 'Kamada Ekadashi' }, description: EKADASHI_DESC },

  // April 2026
  { date: '2026-04-01', type: 'purnima', isPurnima: true, title: { hi: 'चैत्र पूर्णिमा (चौका-आरती)', pb: 'ਚੇਤ ਪੂਰਨਮਾਸ਼ੀ (ਚੌਕਾ-ਆਰਤੀ)', en: 'Chaitra Purnima (Chauka-Aarti)' }, description: PURNIMA_DESC },
  { date: '2026-04-13', type: 'ekadashi', title: { hi: 'वरूथिनी एकादशी संयम', pb: 'ਵਰੂਥਿਨੀ ਏਕਾਦਸ਼ੀ', en: 'Varuthini Ekadashi' }, description: EKADASHI_DESC },
  { date: '2026-04-14', type: 'sangrand', title: { hi: 'वैशाख संग्रांद (बैसाखी पर्व)', pb: 'ਵਿਸਾਖ ਸੰਗਰਾਂਦ (ਵਿਸਾਖੀ)', en: 'Vaisakh Sangrand (Baisakhi)' }, description: SANGRAND_DESC },
  { date: '2026-04-17', type: 'amavasya', title: { hi: 'वैशाख अमावस्या', pb: 'ਵਿਸਾਖ ਮੱਸਿਆ', en: 'Vaisakh Amavasya' }, description: AMAVASYA_DESC },
  {
    date: '2026-04-20',
    type: 'festival',
    title: { hi: 'संत धनी धर्मदास साहेब भक्ति स्मरण पर्व', pb: 'ਸੰਤ ਧਨੀ ਧਰਮਦਾਸ ਸਾਹੇਬ ਭਗਤੀ ਸਿਮਰਨ ਪੁਰਬ', en: 'Sant Dhani Dharmadas Saheb Remembrance' },
    description: {
      hi: 'सतगुरु कबीर साहेब के अनन्य शिष्य धनी धर्मदास साहेब एवं माता आमिन के समर्पण, सागर संवाद व सरल-निर्मल भक्ति का स्मरण दिवस।',
      pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦੇ ਅਨੰਨ ਸੇਵਕ ਧਨੀ ਧਰਮਦਾਸ ਸਾਹੇਬ ਦੀ ਨਿਮਰ ਭਗਤੀ ਤੇ ਗੁਰੂ-ਸ਼ਿਸ਼ ਸੰਵਾਦ ਦਾ ਪਾਵਨ ਸਿਮਰਨ ਦਿਵਸ।',
      en: 'Honors Satguru Kabir Saheb’s devoted disciple Dhani Dharmadas Saheb and the sacred dialogues of Kabir Sagar.',
    },
  },
  { date: '2026-04-27', type: 'ekadashi', title: { hi: 'मोहिनी एकादशी संयम', pb: 'ਮੋਹਿਨੀ ਏਕਾਦਸ਼ੀ', en: 'Mohini Ekadashi' }, description: EKADASHI_DESC },

  // May 2026
  { date: '2026-05-01', type: 'purnima', isPurnima: true, title: { hi: 'वैशाख पूर्णिमा (चौका-आरती)', pb: 'ਵਿਸਾਖ ਪੂਰਨਮਾਸ਼ੀ (ਚੌਕਾ-ਆਰਤੀ)', en: 'Vaisakh Purnima (Chauka-Aarti)' }, description: PURNIMA_DESC },
  { date: '2026-05-13', type: 'ekadashi', title: { hi: 'अपरा एकादशी संयम', pb: 'ਅਪਰਾ ਏਕਾਦਸ਼ੀ', en: 'Apara Ekadashi' }, description: EKADASHI_DESC },
  { date: '2026-05-14', type: 'sangrand', title: { hi: 'ज्येष्ठ संग्रांद', pb: 'ਜੇਠ ਸੰਗਰਾਂਦ', en: 'Jyeshtha Sangrand' }, description: SANGRAND_DESC },
  { date: '2026-05-16', type: 'amavasya', title: { hi: 'ज्येष्ठ अमावस्या', pb: 'ਜੇਠ ਮੱਸਿਆ', en: 'Jyeshtha Amavasya' }, description: AMAVASYA_DESC },
  { date: '2026-05-27', type: 'ekadashi', title: { hi: 'निर्जला एकादशी संयम', pb: 'ਨਿਰਜਲਾ ਏਕਾਦਸ਼ੀ', en: 'Nirjala Ekadashi' }, description: EKADASHI_DESC },
  {
    date: '2026-05-30',
    type: 'jayanti',
    isMain: true,
    isPurnima: true,
    title: { hi: 'सतगुरु कबीर साहेब प्राकट्य दिवस (ज्येष्ठ पूर्णिमा)', pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਪ੍ਰਗਟ ਦਿਵਸ (ਜੇਠ ਪੂਰਨਮਾਸ਼ੀ)', en: 'Satguru Kabir Saheb Prakatya Divas (Jyeshtha Purnima)' },
    description: {
      hi: 'काशी लहरतारा सरोवर में नीले कमल पर पूर्ण सत्यपुरुष सतगुरु कबीर साहेब के प्राकट्य का सर्वोपरि महापर्व। पूनो महात्म्य पाठ एवं भव्य चौका-आरती अवश्य करें।',
      pb: 'ਕਾਸ਼ੀ ਲਹਿਰਤਾਰਾ ਸਰੋਵਰ ਵਿੱਚ ਨੀਲੇ ਕੰਵਲ ਉੱਤੇ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦੇ ਪ੍ਰਗਟ ਹੋਣ ਦਾ ਸਰਬਉੱਚ ਮਹਾਪੁਰਬ। ਪੂਨੋ ਮਹਾਤਮਯ ਪਾਠ ਤੇ ਚੌਕਾ-ਆਰਤੀ ਜ਼ਰੂਰ ਕਰੋ।',
      en: 'Supreme manifestation day of Satguru Kabir Saheb on a lotus at Lahartara Pond, Kashi. Observe Poono Mahatmya Path and Chauka-Aarti.',
    },
  },

  // June 2026
  { date: '2026-06-11', type: 'ekadashi', title: { hi: 'योगिनी एकादशी संयम', pb: 'ਯੋਗਿਨੀ ਏਕਾਦਸ਼ੀ', en: 'Yogini Ekadashi' }, description: EKADASHI_DESC },
  { date: '2026-06-15', type: 'sangrand', title: { hi: 'आषाढ़ संग्रांद', pb: 'ਹਾੜ ਸੰਗਰਾਂਦ', en: 'Ashadha Sangrand' }, description: SANGRAND_DESC },
  { date: '2026-06-15', type: 'amavasya', title: { hi: 'आषाढ़ अमावस्या', pb: 'ਹਾੜ ਮੱਸਿਆ', en: 'Ashadha Amavasya' }, description: AMAVASYA_DESC },
  { date: '2026-06-25', type: 'ekadashi', title: { hi: 'भीमसेनी / आषाढ़ शुक्ल एकादशी', pb: 'ਆਸ਼ਾਢ ਸ਼ੁਕਲ ਏਕਾਦਸ਼ੀ', en: 'Ashadha Shukla Ekadashi' }, description: EKADASHI_DESC },
  { date: '2026-06-29', type: 'purnima', isPurnima: true, title: { hi: 'आषाढ़ पूर्णिमा (चौका-आरती)', pb: 'ਹਾੜ ਪੂਰਨਮਾਸ਼ੀ (ਚੌਕਾ-ਆਰਤੀ)', en: 'Ashadha Purnima (Chauka-Aarti)' }, description: PURNIMA_DESC },

  // July 2026
  { date: '2026-07-10', type: 'ekadashi', title: { hi: 'कामिका एकादशी संयम', pb: 'ਕਾਮਿਕਾ ਏਕਾਦਸ਼ੀ', en: 'Kamika Ekadashi' }, description: EKADASHI_DESC },
  { date: '2026-07-14', type: 'amavasya', title: { hi: 'श्रावण अमावस्या', pb: 'ਸਾਵਣ ਮੱਸਿਆ', en: 'Shravana Amavasya' }, description: AMAVASYA_DESC },
  { date: '2026-07-16', type: 'sangrand', title: { hi: 'श्रावण संग्रांद', pb: 'ਸਾਵਣ ਸੰਗਰਾਂਦ', en: 'Shravana Sangrand' }, description: SANGRAND_DESC },
  { date: '2026-07-25', type: 'ekadashi', title: { hi: 'देवशयनी एकादशी संयम', pb: 'ਦੇਵਸ਼ਯਨੀ ਏਕਾਦਸ਼ੀ', en: 'Devshayani Ekadashi' }, description: EKADASHI_DESC },
  {
    date: '2026-07-29',
    type: 'purnima',
    isPurnima: true,
    isMain: true,
    title: { hi: 'गुरु पूर्णिमा (सतगुरु वंदना एवं चौका-आरती)', pb: 'ਗੁਰੂ ਪੂਰਨਮਾਸ਼ੀ (ਸਤਗੁਰੂ ਵੰਦਨਾ ਤੇ ਚੌਕਾ-ਆਰਤੀ)', en: 'Guru Purnima (Satguru Vandana & Chauka-Aarti)' },
    description: {
      hi: 'परम आराध्य सतगुरु कबीर साहेब एवं संत परंपरा के चरणों में कृतज्ञता अर्पण, गुरु महिमा साखी स्वाध्याय एवं पूनो महात्म्य पाठ का पावन दिवस।',
      pb: 'ਪਰਮ ਪੂਜਨੀਕ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਅਤੇ ਸੰਤ ਪਰੰਪਰਾ ਪ੍ਰਤੀ ਸ਼ਰਧਾ ਅਰਪਣ, ਗੁਰੂ ਮਹਿਮਾ ਸਾਖੀ ਸਵਾਧਿਆਏ ਤੇ ਪੂਨੋ ਮਹਾਤਮਯ ਪਾਠ ਦਾ ਪਾਵਨ ਦਿਨ।',
      en: 'Sacred Guru Purnima honoring Satguru Kabir Saheb and the Satguru lineage with Poono Mahatmya Path and Chauka-Aarti.',
    },
  },

  // August 2026
  { date: '2026-08-09', type: 'ekadashi', title: { hi: 'श्रावण कृष्ण एकादशी संयम', pb: 'ਸਾਵਣ ਏਕਾਦਸ਼ੀ', en: 'Shravana Krishna Ekadashi' }, description: EKADASHI_DESC },
  { date: '2026-08-12', type: 'amavasya', title: { hi: 'भाद्रपद अमावस्या', pb: 'ਭਾਦੋਂ ਮੱਸਿਆ', en: 'Bhadrapada Amavasya' }, description: AMAVASYA_DESC },
  { date: '2026-08-16', type: 'sangrand', title: { hi: 'भाद्रपद संग्रांद', pb: 'ਭਾਦੋਂ ਸੰਗਰਾਂਦ', en: 'Bhadrapada Sangrand' }, description: SANGRAND_DESC },
  { date: '2026-08-23', type: 'ekadashi', title: { hi: 'पुत्रदा एकादशी संयम', pb: 'ਪੁਤ੍ਰਦਾ ਏਕਾਦਸ਼ੀ', en: 'Putrada Ekadashi' }, description: EKADASHI_DESC },
  { date: '2026-08-28', type: 'purnima', isPurnima: true, title: { hi: 'भाद्रपद पूर्णिमा (चौका-आरती)', pb: 'ਭਾਦੋਂ ਪੂਰਨਮਾਸ਼ੀ (ਚੌਕਾ-ਆਰਤੀ)', en: 'Bhadrapada Purnima (Chauka-Aarti)' }, description: PURNIMA_DESC },

  // September 2026
  { date: '2026-09-07', type: 'ekadashi', title: { hi: 'अजा एकादशी संयम', pb: 'ਅਜਾ ਏਕਾਦਸ਼ੀ', en: 'Aja Ekadashi' }, description: EKADASHI_DESC },
  { date: '2026-09-11', type: 'amavasya', title: { hi: 'आश्विन अमावस्या', pb: 'ਅੱਸੂ ਮੱਸਿਆ', en: 'Ashwin Amavasya' }, description: AMAVASYA_DESC },
  { date: '2026-09-17', type: 'sangrand', title: { hi: 'आश्विन संग्रांद', pb: 'ਅੱਸੂ ਸੰਗਰਾਂਦ', en: 'Ashwin Sangrand' }, description: SANGRAND_DESC },
  { date: '2026-09-22', type: 'ekadashi', title: { hi: 'परिवर्तिनी एकादशी संयम', pb: 'ਪਰਿਵਰਤਿਨੀ ਏਕਾਦਸ਼ੀ', en: 'Parivartini Ekadashi' }, description: EKADASHI_DESC },
  {
    date: '2026-09-26',
    type: 'purnima',
    isPurnima: true,
    title: { hi: 'आश्विन पूर्णिमा (शरद पूर्णिमा एवं रात्रि जागरण भजन)', pb: 'ਅੱਸੂ ਪੂਰਨਮਾਸ਼ੀ (ਸ਼ਰਦ ਪੂਰਨਮਾਸ਼ੀ)', en: 'Ashwin Purnima (Sharad Purnima)' },
    description: {
      hi: 'शरद पूर्णिमा की निर्मल रात्रि में पूनो महात्म्य पाठ, अखंड सत्यनाम सुमिरन और अमृत वाणी चिंतन का विशिष्ट पर्व।',
      pb: 'ਸ਼ਰਦ ਪੂਰਨਮਾਸ਼ੀ ਦੀ ਨਿਰਮਲ ਰਾਤ ਵਿੱਚ ਪੂਨੋ ਮਹਾਤਮਯ ਪਾਠ, ਅਖੰਡ ਸਤਯਨਾਮ ਸਿਮਰਨ ਤੇ ਅੰਮ੍ਰਿਤ ਬਾਣੀ ਚਿੰਤਨ ਦਾ ਵਿਸ਼ੇਸ਼ ਪੁਰਬ।',
      en: 'Sharad Purnima invites calm evening Simran, Poono Mahatmya Path, and inner stillness beneath the bright autumn moon.',
    },
  },

  // October 2026
  { date: '2026-10-06', type: 'ekadashi', title: { hi: 'इंदिरा एकादशी संयम', pb: 'ਇੰਦਿਰਾ ਏਕਾਦਸ਼ੀ', en: 'Indira Ekadashi' }, description: EKADASHI_DESC },
  { date: '2026-10-10', type: 'amavasya', title: { hi: 'कार्तिक अमावस्या (आत्म-दीप दीपावली)', pb: 'ਕੱਤਕ ਮੱਸਿਆ (ਦੀਵਾਲੀ)', en: 'Kartik Amavasya (Deepavali)' }, description: AMAVASYA_DESC },
  { date: '2026-10-17', type: 'sangrand', title: { hi: 'कार्तिक संग्रांद', pb: 'ਕੱਤਕ ਸੰਗਰਾਂਦ', en: 'Kartik Sangrand' }, description: SANGRAND_DESC },
  { date: '2026-10-22', type: 'ekadashi', title: { hi: 'पापांकुशा एकादशी संयम', pb: 'ਪਾਪਾਂਕੁਸ਼ਾ ਏਕਾਦਸ਼ੀ', en: 'Papankusha Ekadashi' }, description: EKADASHI_DESC },
  { date: '2026-10-25', type: 'purnima', isPurnima: true, title: { hi: 'कार्तिक पूर्णिमा (चौका-आरती)', pb: 'ਕੱਤਕ ਪੂਰਨਮਾਸ਼ੀ (ਚੌਕਾ-ਆਰਤੀ)', en: 'Kartik Purnima (Chauka-Aarti)' }, description: PURNIMA_DESC },

  // November 2026
  { date: '2026-11-05', type: 'ekadashi', title: { hi: 'रमा एकादशी संयम', pb: 'ਰਮਾ ਏਕਾਦਸ਼ੀ', en: 'Rama Ekadashi' }, description: EKADASHI_DESC },
  { date: '2026-11-09', type: 'amavasya', title: { hi: 'मार्गशीर्ष अमावस्या', pb: 'ਮੱਘਰ ਮੱਸਿਆ', en: 'Margashirsha Amavasya' }, description: AMAVASYA_DESC },
  { date: '2026-11-16', type: 'sangrand', title: { hi: 'मार्गशीर्ष संग्रांद', pb: 'ਮੱਘਰ ਸੰਗਰਾਂਦ', en: 'Margashirsha Sangrand' }, description: SANGRAND_DESC },
  { date: '2026-11-20', type: 'ekadashi', title: { hi: 'देवउठनी एकादशी संयम', pb: 'ਦੇਵਉਠਨੀ ਏਕਾਦਸ਼ੀ', en: 'Devutthana Ekadashi' }, description: EKADASHI_DESC },
  {
    date: '2026-11-24',
    type: 'purnima',
    isPurnima: true,
    isMain: true,
    title: { hi: 'मार्गशीर्ष पूर्णिमा • संत नामदेव एवं सर्वसंत स्मरण समागम', pb: 'ਮੱਘਰ ਪੂਰਨਮਾਸ਼ੀ • ਸੰਤ ਨਾਮਦੇਵ ਤੇ ਸਰਬ-ਸੰਤ ਸਿਮਰਨ', en: 'Margashirsha Purnima · Sant Parampara Satsang' },
    description: {
      hi: 'पूर्णिमा चौका-आरती एवं निर्गुण संत परंपरा (सतगुरु कबीर साहेब, संत नामदेव, संत दादू दयाल) के एकत्व संदेश का पावन सत्संग।',
      pb: 'ਪੂਰਨਮਾਸ਼ੀ ਚੌਕਾ-ਆਰਤੀ ਅਤੇ ਨਿਰਗੁਣ ਸੰਤ ਪਰੰਪਰਾ (ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ, ਸੰਤ ਨਾਮਦੇਵ ਜੀ) ਦੇ ਸਾਂਝੇ ਪ੍ਰੇਮ ਸੰਦੇਸ਼ ਦਾ ਸਤਿਸੰਗ।',
      en: 'Sacred Purnima Chauka-Aarti celebrating the shared Nirguna heritage of Satguru Kabir Saheb and the Sant Parampara.',
    },
  },

  // December 2026
  { date: '2026-12-04', type: 'ekadashi', title: { hi: 'उत्पन्ना एकादशी संयम', pb: 'ਉਤਪੰਨਾ ਏਕਾਦਸ਼ੀ', en: 'Utpanna Ekadashi' }, description: EKADASHI_DESC },
  { date: '2026-12-09', type: 'amavasya', title: { hi: 'पौष अमावस्या (मौन स्वाध्याय)', pb: 'ਪੋਹ ਮੱਸਿਆ', en: 'Paush Amavasya' }, description: AMAVASYA_DESC },
  { date: '2026-12-15', type: 'sangrand', title: { hi: 'पौष संग्रांद (सौर मास प्रवेश)', pb: 'ਪੋਹ ਸੰਗਰਾਂਦ', en: 'Paush Sangrand' }, description: SANGRAND_DESC },
  { date: '2026-12-20', type: 'ekadashi', title: { hi: 'मोक्षदा एकादशी • आत्मज्ञान चिंतन दिवस', pb: 'ਮੋਕਸ਼ਦਾ ਏਕਾਦਸ਼ੀ • ਆਤਮ-ਗਿਆਨ ਚਿੰਤਨ', en: 'Mokshada Ekadashi · Self-Knowledge Day' }, description: EKADASHI_DESC },
  { date: '2026-12-24', type: 'purnima', isPurnima: true, title: { hi: 'पौष पूर्णिमा (चौका-आरती एवं पूनो महात्म्य)', pb: 'ਪੋਹ ਪੂਰਨਮਾਸ਼ੀ (ਚੌਕਾ-ਆਰਤੀ ਤੇ ਪੂਨੋ ਮਹਾਤਮਯ)', en: 'Paush Purnima (Chauka-Aarti)' }, description: PURNIMA_DESC },
];

// 2027 Continuity Dates (so seekers navigating into 2027 see complete Panchang dates offline)
export const jantriEvents2027: JantriEvent[] = [
  { date: '2027-01-03', type: 'ekadashi', title: { hi: 'सफला एकादशी संयम', pb: 'ਸਫਲਾ ਏਕਾਦਸ਼ੀ', en: 'Saphala Ekadashi' }, description: EKADASHI_DESC },
  { date: '2027-01-07', type: 'amavasya', title: { hi: 'पौष अमावस्या', pb: 'ਪੋਹ ਮੱਸਿਆ', en: 'Paush Amavasya' }, description: AMAVASYA_DESC },
  { date: '2027-01-14', type: 'sangrand', title: { hi: 'माघ संग्रांद (मकर संक्रांति)', pb: 'ਮਾਘ ਸੰਗਰਾਂਦ', en: 'Magh Sangrand' }, description: SANGRAND_DESC },
  { date: '2027-01-18', type: 'ekadashi', title: { hi: 'पुत्रदा एकादशी संयम', pb: 'ਪੁਤ੍ਰਦਾ ਏਕਾਦਸ਼ੀ', en: 'Putrada Ekadashi' }, description: EKADASHI_DESC },
  { date: '2027-01-22', type: 'purnima', isPurnima: true, title: { hi: 'पौष पूर्णिमा (चौका-आरती)', pb: 'ਪੋਹ ਪੂਰਨਮਾਸ਼ੀ (ਚੌਕਾ-ਆਰਤੀ)', en: 'Paush Purnima (Chauka-Aarti)' }, description: PURNIMA_DESC },
  { date: '2027-02-02', type: 'ekadashi', title: { hi: 'षटतिला एकादशी संयम', pb: 'ਸ਼ਟਤਿਲਾ ਏਕਾਦਸ਼ੀ', en: 'Shattila Ekadashi' }, description: EKADASHI_DESC },
  { date: '2027-02-06', type: 'amavasya', title: { hi: 'माघ अमावस्या', pb: 'ਮਾਘ ਮੱਸਿਆ', en: 'Magh Amavasya' }, description: AMAVASYA_DESC },
  { date: '2027-02-13', type: 'sangrand', title: { hi: 'फाल्गुन संग्रांद', pb: 'ਫੱਗਣ ਸੰਗਰਾਂਦ', en: 'Phalguna Sangrand' }, description: SANGRAND_DESC },
  {
    date: '2027-02-17',
    type: 'nirvan',
    isMain: true,
    title: { hi: 'सतगुरु कबीर साहेब निर्वाण दिवस (मगहर पर्व)', pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਨਿਰਵਾਣ ਦਿਵਸ (ਮਗਹਰ ਪੁਰਬ)', en: 'Satguru Kabir Saheb Nirvana Day (Maghar)' },
    description: {
      hi: 'मगहर की पावन धरा से सतगुरु कबीर साहेब के अमरलोक प्रयाण एवं सर्वधर्म समभाव का वार्षिक स्मरण पर्व।',
      pb: 'ਮਗਹਰ ਦੀ ਪਾਵਨ ਧਰਤੀ ਤੋਂ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦੇ ਅਮਰਲੋਕ ਪ੍ਰਯਾਣ ਦਾ ਸਾਲਾਨਾ ਸਿਮਰਨ ਪੁਰਬ।',
      en: 'Annual commemoration of Satguru Kabir Saheb’s Maghar ascension and universal harmony.',
    },
  },
  { date: '2027-02-20', type: 'purnima', isPurnima: true, isMain: true, title: { hi: 'माघ पूर्णिमा • संत रविदास जयंती व दामाखेड़ा समागम', pb: 'ਮਾਘ ਪੂਰਨਮਾਸ਼ੀ • ਸੰਤ ਰਵਿਦਾਸ ਜਯੰਤੀ', en: 'Magh Purnima · Sant Ravidas Jayanti' }, description: PURNIMA_DESC },
  { date: '2027-03-04', type: 'ekadashi', title: { hi: 'विजया एकादशी संयम', pb: 'ਵਿਜਯਾ ਏਕਾਦਸ਼ੀ', en: 'Vijaya Ekadashi' }, description: EKADASHI_DESC },
  { date: '2027-03-08', type: 'amavasya', title: { hi: 'फाल्गुन अमावस्या', pb: 'ਫੱਗਣ ਮੱਸਿਆ', en: 'Phalguna Amavasya' }, description: AMAVASYA_DESC },
  { date: '2027-03-14', type: 'sangrand', title: { hi: 'चैत्र संग्रांद', pb: 'ਚੇਤ ਸੰਗਰਾਂਦ', en: 'Chaitra Sangrand' }, description: SANGRAND_DESC },
  { date: '2027-03-22', type: 'purnima', isPurnima: true, title: { hi: 'फाल्गुन पूर्णिमा (चौका-आरती)', pb: 'ਫੱਗਣ ਪੂਰਨਮਾਸ਼ੀ (ਚੌਕਾ-ਆਰਤੀ)', en: 'Phalguna Purnima (Chauka-Aarti)' }, description: PURNIMA_DESC },
  { date: '2027-04-06', type: 'amavasya', title: { hi: 'चैत्र अमावस्या', pb: 'ਚੇਤ ਮੱਸਿਆ', en: 'Chaitra Amavasya' }, description: AMAVASYA_DESC },
  { date: '2027-04-14', type: 'sangrand', title: { hi: 'वैशाख संग्रांद (बैसाखी)', pb: 'ਵਿਸਾਖ ਸੰਗਰਾਂਦ (ਵਿਸਾਖੀ)', en: 'Vaisakh Sangrand (Baisakhi)' }, description: SANGRAND_DESC },
  { date: '2027-04-21', type: 'purnima', isPurnima: true, title: { hi: 'चैत्र पूर्णिमा (चौका-आरती)', pb: 'ਚੇਤ ਪੂਰਨਮਾਸ਼ੀ (ਚੌਕਾ-ਆਰਤੀ)', en: 'Chaitra Purnima (Chauka-Aarti)' }, description: PURNIMA_DESC },
  { date: '2027-05-06', type: 'amavasya', title: { hi: 'वैशाख अमावस्या', pb: 'ਵਿਸਾਖ ਮੱਸਿਆ', en: 'Vaisakh Amavasya' }, description: AMAVASYA_DESC },
  { date: '2027-05-15', type: 'sangrand', title: { hi: 'ज्येष्ठ संग्रांद', pb: 'ਜੇਠ ਸੰਗਰਾਂਦ', en: 'Jyeshtha Sangrand' }, description: SANGRAND_DESC },
  { date: '2027-05-20', type: 'purnima', isPurnima: true, title: { hi: 'वैशाख पूर्णिमा (चौका-आरती)', pb: 'ਵਿਸਾਖ ਪੂਰਨਮਾਸ਼ੀ (ਚੌਕਾ-ਆਰਤੀ)', en: 'Vaisakh Purnima (Chauka-Aarti)' }, description: PURNIMA_DESC },
  { date: '2027-06-04', type: 'amavasya', title: { hi: 'ज्येष्ठ अमावस्या', pb: 'ਜੇਠ ਮੱਸਿਆ', en: 'Jyeshtha Amavasya' }, description: AMAVASYA_DESC },
  { date: '2027-06-15', type: 'sangrand', title: { hi: 'आषाढ़ संग्रांद', pb: 'ਹਾੜ ਸੰਗਰਾਂਦ', en: 'Ashadha Sangrand' }, description: SANGRAND_DESC },
  {
    date: '2027-06-19',
    type: 'jayanti',
    isMain: true,
    isPurnima: true,
    title: { hi: 'सतगुरु कबीर साहेब प्राकट्य दिवस (ज्येष्ठ पूर्णिमा)', pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਪ੍ਰਗਟ ਦਿਵਸ (ਜੇਠ ਪੂਰਨਮਾਸ਼ੀ)', en: 'Satguru Kabir Saheb Prakatya Divas (Jyeshtha Purnima)' },
    description: {
      hi: 'काशी लहरतारा सरोवर में सतगुरु कबीर साहेब के प्राकट्य का महापर्व एवं पूनो महात्म्य चौका-आरती।',
      pb: 'ਕਾਸ਼ੀ ਲਹਿਰਤਾਰਾ ਸਰੋਵਰ ਵਿੱਚ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦੇ ਪ੍ਰਗਟ ਹੋਣ ਦਾ ਮਹਾਪੁਰਬ ਤੇ ਪੂਨੋ ਮਹਾਤਮਯ ਚੌਕਾ-ਆਰਤੀ।',
      en: 'Sacred annual manifestation anniversary of Satguru Kabir Saheb at Lahartara, Kashi with Poono Mahatmya Path.',
    },
  },
];

export const allJantriEvents: JantriEvent[] = [...jantriEvents2026, ...jantriEvents2027];
