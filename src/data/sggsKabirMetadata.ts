export interface SggsKabirVerse {
  id: string;
  category: 'salok' | 'shabad' | 'bavan-akhari' | 'dialogue';
  chapterNum?: number;
  raag?: string;
  ang: number;
  title: {
    pb: string;
    hi: string;
    en: string;
  };
  moolGurmukhi: string[];
  moolDevanagari: string[];
  moolRoman: string[];
  shabdarth: {
    word: string;
    wordPb?: string;
    wordEn?: string;
    meaning: {
      pb: string;
      hi: string;
      en: string;
    };
  }[];
  bhavarth: {
    pb: string;
    hi: string;
    en: string;
  };
  chintan: {
    pb: string;
    hi: string;
    en: string;
  };
  acharana: {
    pb: string;
    hi: string;
    en: string;
  };
  samarpan: {
    pb: string;
    hi: string;
    en: string;
  };
  sggsReference: string;
}

export type SggsSectionSlotId =
  | 'slot-sggs-1'
  | 'slot-sggs-2'
  | 'slot-sggs-3'
  | 'slot-sggs-4'
  | 'slot-sggs-5'
  | 'slot-sggs-6'
  | 'slot-sggs-7'
  | 'slot-sggs-8'
  | 'slot-sggs-9'
  | 'slot-sggs-10'
  | 'slot-sggs-11'
  | 'slot-sggs-12'
  | 'slot-sggs-13'
  | 'slot-sggs-14'
  | 'slot-sggs-15'
  | 'slot-sggs-16'
  | 'slot-sggs-17'
  | 'slot-sggs-18'
  | 'slot-sggs-19'
  | 'slot-sggs-20'
  | 'slot-sggs-21';

export interface SggsChapterMeta {
  number: number;
  id: string;
  slotId: SggsSectionSlotId;
  angStart: number;
  angEnd: number;
  angRange: {
    hi: string;
    pb: string;
    en: string;
  };
  title: {
    hi: string;
    pb: string;
    en: string;
  };
  shortDesc: {
    hi: string;
    pb: string;
    en: string;
  };
  defaultCategory: SggsKabirVerse['category'];
  raagAliases: string[];
}

export interface SggsGranthIntroCard {
  id: string;
  title: {
    hi: string;
    pb: string;
    en: string;
  };
  badge: {
    hi: string;
    pb: string;
    en: string;
  };
  body: {
    hi: string;
    pb: string;
    en: string;
  };
}

export const SGGS_KABIR_STATS = {
  totalShabads: 227,
  totalSaloks: 243,
  totalRaags: 18,
  totalSections: 21,
  totalAngRange: 'Ang 92 to Ang 1377',
  specialCompositions: ['ਬਾਵਨ ਅਖਰੀ (Bavan Akhree)', 'ਪੰਦਰਹ ਥਿਤੀ (Pandrah Thiti)', 'ਸਤ ਵਾਰ (Sat Vaar)'],
};

export const SGGS_GRANTH_PARICHAY_CARDS: SggsGranthIntroCard[] = [
  {
    id: 'pawan-granth-parichay',
    title: {
      hi: '१. पावन ग्रंथ परिचय',
      pb: '੧. ਪਾਵਨ ਗ੍ਰੰਥ ਪਰਿਚਯ',
      en: '1. Sacred Scripture Introduction',
    },
    badge: {
      hi: '१,४३० अंग · १५ भगत',
      pb: '੧,੪੩੦ ਅੰਗ · ੧੫ ਭਗਤ',
      en: '1,430 Angs · 15 Bhagats',
    },
    body: {
      hi: 'श्री गुरु ग्रंथ साहिब जी के १,४३० पावन अंगों में १५ भगतों में से सर्वाधिक वाणी सतगुरु कबीर साहेब जी की विराजमान है। हम सभी साधकों के लिए यह परम पावन संग्रह एक जीवंत आध्यात्मिक प्रकाश स्तंभ है।',
      pb: 'ਸ੍ਰੀ ਗੁਰੂ ਗ੍ਰੰਥ ਸਾਹਿਬ ਜੀ ਦੇ ੧,੪੩੦ ਪਾਵਨ ਅੰਗਾਂ ਵਿੱਚ ੧੫ ਭਗਤਾਂ ਵਿੱਚੋਂ ਸਭ ਤੋਂ ਵੱਧ ਬਾਣੀ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਜੀ ਦੀ ਸੁਸ਼ੋਭਿਤ ਹੈ। ਸਾਡੇ ਸਾਰਿਆਂ ਲਈ ਇਹ ਅਧਿਆਤਮਕ ਚਾਨਣ-ਮੁਨਾਰਾ ਹੈ।',
      en: 'Across the 1,430 sacred Angs of Sri Guru Granth Sahib Ji, among all 15 Bhagats, the largest and most expansive collection belongs to Satguru Kabir Saheb — serving as a living spiritual beacon for all of us.',
    },
  },
  {
    id: 'vani-ka-vishal-swaroop',
    title: {
      hi: '२. वाणी का विशाल स्वरूप',
      pb: '੨. ਬਾਣੀ ਦਾ ਵਿਸ਼ਾਲ ਸਰੂਪ',
      en: '2. Vast Scope of the Sacred Bani',
    },
    badge: {
      hi: '२२४+ शबद · २४३ सलोक · ३ विशिष्ट रचनाएँ',
      pb: '੨੨੪+ ਸ਼ਬਦ · ੨੪੩ ਸਲੋਕ · ੩ ਵਿਸ਼ੇਸ਼ ਰਚਨਾਵਾਂ',
      en: '224+ Shabads · 243 Saloks · 3 Works',
    },
    body: {
      hi: 'इसमें १७ प्रमुख शास्त्रीय रागों में २२४+ पावन शबद, अंग १३६४–१३७७ में २४३ अमृतमयी सलोक तथा राग गौड़ी में ३ विशिष्ट रचनाएँ—‘बावन अखरी’, ‘पंद्रह थिती’ और ‘सत वार’ संकलित हैं, जिनसे हमें जीवन की पूर्ण दिशा प्राप्त होती है।',
      pb: 'ਇਸ ਵਿੱਚ ੧੭ ਪ੍ਰਮੁੱਖ ਰਾਗਾਂ ਵਿੱਚ ੨੨੪+ ਪਾਵਨ ਸ਼ਬਦ, ਅੰਗ ੧੩੬੪–੧੩੭੭ ਵਿੱਚ ੨੪੩ ਅੰਮ੍ਰਿਤਮਈ ਸਲੋਕ ਅਤੇ ਰਾਗ ਗਉੜੀ ਵਿੱਚ ੩ ਵਿਸ਼ੇਸ਼ ਰਚਨਾਵਾਂ—‘ਬਾਵਨ ਅੱਖਰੀ’, ‘ਪੰਦਰਹ ਥਿਤੀ’ ਅਤੇ ‘ਸਤ ਵਾਰ’ ਦਰਜ ਹਨ।',
      en: 'This sacred treasury encompasses 224+ Shabads across 17 classical Raags, 243 nectar-filled Saloks (Ang 1364–1377), and 3 extended works in Raag Gauri: Bavan Akhree, Pandrah Thiti, and Sat Vaar.',
    },
  },
  {
    id: 'mukhya-tatvagyan',
    title: {
      hi: '३. मुख्य तत्वज्ञान (One Satyanaam)',
      pb: '੩. ਮੁੱਖ ਤੱਤ-ਗਿਆਨ (One Satyanaam)',
      en: '3. Core Philosophy (One Satyanaam)',
    },
    badge: {
      hi: 'निह-अक्षर सत्यनाम · सहज समाधि',
      pb: 'ਨਿਹਿ-ਅਕਸ਼ਰ ਸਤਯਨਾਮ · ਸਹਿਜ ਸਮਾਧੀ',
      en: 'One Satyanaam · Sahaj Samadhi',
    },
    body: {
      hi: 'सतगुरु कबीर साहेब हमें एक निराकार, अविनाशी सत्यनाम के सुमिरन का उपदेश देते हैं। बाहरी आडंबर, जाति-पाति के भेद और पाखंड को छोड़कर हमें अपने अंतःकरण में प्रेम, विनम्रता और सहज समाधि को जागृत करना है।',
      pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਜੀ ਸਾਨੂੰ ਇੱਕ ਨਿਰਾਕਾਰ, ਅਵਿਨਾਸ਼ੀ ਸਤਯਨਾਮ ਦੇ ਸਿਮਰਨ ਦਾ ਉਪਦੇਸ਼ ਦਿੰਦੇ ਹਨ। ਬਾਹਰੀ ਦਿਖਾਵੇ ਤੇ ਭੇਦਭਾਵ ਤਿਆਗ ਕੇ ਅਸੀਂ ਆਪਣੇ ਹਿਰਦੇ ਵਿੱਚ ਸਹਿਜ ਸਮਾਧੀ ਤੇ ਪ੍ਰੇਮ ਵਸਾਉਣਾ ਹੈ।',
      en: 'Satguru Kabir Saheb guides us to anchor our consciousness in the One Formless, Imperishable Satyanaam — rising beyond caste, dogma, and ritualism into humility, compassion, and Sahaj Samadhi.',
    },
  },
  {
    id: 'bhasha-evam-pramanikta',
    title: {
      hi: '४. भाषा एवं प्रामाणिकता',
      pb: '੪. ਭਾਸ਼ਾ ਤੇ ਪ੍ਰਮਾਣਿਕਤਾ',
      en: '4. Scriptural Purity & Authenticity',
    },
    badge: {
      hi: 'गुरुमुखी में शुद्ध सुरक्षित',
      pb: 'ਗੁਰਮੁਖੀ ਲਿਪੀ ਵਿੱਚ ਸੁਰੱਖਿਅਤ',
      en: 'Preserved Intact in Gurmukhi',
    },
    body: {
      hi: 'सन् १६०४ में पंचम पातशाह श्री गुरु अर्जन देव जी द्वारा गुरुमुखी लिपि में अंकित होने के कारण यह वाणी शताब्दियों से बिना किसी मिलावट के शुद्ध व अक्षुण्ण सुरक्षित है, जो हमारी साधना का सबसे प्रामाणिक आधार है।',
      pb: 'ਸੰਨ ੧੬੦੪ ਵਿੱਚ ਪੰਚਮ ਪਾਤਸ਼ਾਹ ਸ੍ਰੀ ਗੁਰੂ ਅਰਜਨ ਦੇਵ ਜੀ ਵੱਲੋਂ ਗੁਰਮੁਖੀ ਲਿਪੀ ਵਿੱਚ ਦਰਜ ਕੀਤੇ ਜਾਣ ਸਦਕਾ ਇਹ ਬਾਣੀ ਸਦੀਆਂ ਤੋਂ ਬਿਨਾਂ ਕਿਸੇ ਮਿਲਾਵਟ ਦੇ ਸ਼ੁੱਧ ਸੁਰੱਖਿਅਤ ਹੈ।',
      en: 'Inscribed intact in Gurmukhi script in 1604 CE by the Fifth Master Sri Guru Arjan Dev Ji, these hymns have remained uncorrupted across centuries as our most authentic spiritual foundation.',
    },
  },
];

export const SGGS_21_CHAPTERS: SggsChapterMeta[] = [
  {
    number: 1,
    id: 'sggs-ch-1',
    slotId: 'slot-sggs-1',
    angStart: 91,
    angEnd: 93,
    angRange: { hi: 'अंग ९१–९३', pb: 'ਅੰਗ ੯੧–੯੩', en: 'Ang 91–93' },
    title: { hi: 'सिरी राग', pb: 'ਸਿਰੀ ਰਾਗ', en: 'Siri Raag' },
    shortDesc: {
      hi: 'सत्यनाम की अमूल्य दौलत, वैराग्य एवं आत्मिक जागृति का मंगलमय उपदेश।',
      pb: 'ਸਤਯਨਾਮ ਦੀ ਅਨਮੋਲ ਦੌਲਤ, ਵੈਰਾਗ ਤੇ ਆਤਮਿਕ ਜਾਗ੍ਰਿਤੀ ਦਾ ਪਾਵਨ ਉਪਦੇਸ਼।',
      en: 'Treasures of Satyanaam, inner detachment, and awakening in Siri Raag.',
    },
    defaultCategory: 'shabad',
    raagAliases: ['सिरी राग', 'सिरीराग', 'ਸਿਰੀ ਰਾਗ', 'ਸਿਰੀਰਾਗੁ', 'सिरी', 'ਸਿਰੀ', 'siri', 'sri raag'],
  },
  {
    number: 2,
    id: 'sggs-ch-2',
    slotId: 'slot-sggs-2',
    angStart: 323,
    angEnd: 340,
    angRange: { hi: 'अंग ३२३–३४०', pb: 'ਅੰਗ ੩੨੩–੩੪੦', en: 'Ang 323–340' },
    title: { hi: 'राग गौड़ी', pb: 'ਰਾਗ ਗਉੜੀ', en: 'Raag Gauri' },
    shortDesc: {
      hi: 'निर्गुण भक्ति, अहंकार-निवारण और सहज समाधि के सर्वाधिक पावन शबद।',
      pb: 'ਨਿਰਗੁਣ ਭਗਤੀ, ਹੰਕਾਰ-ਨਿਵਾਰਣ ਤੇ ਸਹਿਜ ਸਮਾਧੀ ਦੇ ਸਭ ਤੋਂ ਵੱਧ ਪਾਵਨ ਸ਼ਬਦ।',
      en: 'Extensive hymns of Nirguna devotion, ego dissolution, and Sahaj Samadhi.',
    },
    defaultCategory: 'shabad',
    raagAliases: ['गउड़ी', 'गौड़ी', 'ਗਉੜੀ', 'gauri'],
  },
  {
    number: 3,
    id: 'sggs-ch-3',
    slotId: 'slot-sggs-3',
    angStart: 340,
    angEnd: 343,
    angRange: { hi: 'अंग ३४०–३४३', pb: 'ਅੰਗ ੩੪੦–੩੪੩', en: 'Ang 340–343' },
    title: { hi: 'बावन अखरी — राग गौड़ी', pb: 'ਬਾਵਨ ਅੱਖਰੀ — ਰਾਗ ਗਉੜੀ', en: 'Bavan Akhree — Raag Gauri' },
    shortDesc: {
      hi: '५२ अक्षरों के माध्यम से निह-अक्षर सत्यनाम और आत्म-ज्ञान की विशिष्ट रचना।',
      pb: '੫੨ ਅੱਖਰਾਂ ਰਾਹੀਂ ਅਵਿਨਾਸ਼ੀ ਸਤਯਨਾਮ ਤੇ ਆਤਮ-ਗਿਆਨ ਦੀ ਵਿਸ਼ੇਸ਼ ਰਚਨਾ।',
      en: '52-letter spiritual acrostic illuminating the imperishable Word beyond letters.',
    },
    defaultCategory: 'bavan-akhari',
    raagAliases: ['बावन अखरी', 'ਬਾਵਨ ਅੱਖਰੀ', 'bavan'],
  },
  {
    number: 4,
    id: 'sggs-ch-4',
    slotId: 'slot-sggs-4',
    angStart: 343,
    angEnd: 344,
    angRange: { hi: 'अंग ३४३–३४४', pb: 'ਅੰਗ ੩੪੩–੩੪੪', en: 'Ang 343–344' },
    title: { hi: 'पंद्रह थिती — राग गौड़ी', pb: 'ਪੰਦਰਹ ਥਿਤੀ — ਰਾਗ ਗਉੜੀ', en: 'Pandrah Thiti — Raag Gauri' },
    shortDesc: {
      hi: 'पंद्रह चंद्र तिथियों द्वारा मन की स्थिरता व काल-चक्र से मुक्ति का बोध।',
      pb: 'ਪੰਦਰਾਂ ਤਿੱਥਾਂ ਰਾਹੀਂ ਮਨ ਦੀ ਸਥਿਰਤਾ ਤੇ ਕਾਲ-ਚੱਕਰ ਤੋਂ ਮੁਕਤੀ ਦਾ ਗਿਆਨ।',
      en: 'Spiritual reflection on 15 lunar days leading beyond cyclical time.',
    },
    defaultCategory: 'shabad',
    raagAliases: ['पंद्रह थिती', 'थिती', 'ਪੰਦਰਹ ਥਿਤੀ', 'ਥਿਤੀ', 'thiti'],
  },
  {
    number: 5,
    id: 'sggs-ch-5',
    slotId: 'slot-sggs-5',
    angStart: 344,
    angEnd: 345,
    angRange: { hi: 'अंग ३४४–३४५', pb: 'ਅੰਗ ੩੪੪–੩੪੫', en: 'Ang 344–345' },
    title: { hi: 'सत वार — राग गौड़ी', pb: 'ਸਤ ਵਾਰ — ਰਾਗ ਗਉੜੀ', en: 'Sat Vaar — Raag Gauri' },
    shortDesc: {
      hi: 'सप्ताह के सातों वारों को सत्यनाम सुमिरन में सार्थक करने का पावन गीत।',
      pb: 'ਹਫ਼ਤੇ ਦੇ ਸੱਤਾਂ ਦਿਨਾਂ ਨੂੰ ਸਤਯਨਾਮ ਸਿਮਰਨ ਵਿੱਚ ਸਾਰਥਕ ਕਰਨ ਦਾ ਉਪਦੇਸ਼।',
      en: 'Consecrating all seven days of the week to truthful remembrance.',
    },
    defaultCategory: 'shabad',
    raagAliases: ['सत वार', 'ਸਤ ਵਾਰ', 'vaar'],
  },
  {
    number: 6,
    id: 'sggs-ch-6',
    slotId: 'slot-sggs-6',
    angStart: 475,
    angEnd: 484,
    angRange: { hi: 'अंग ४७५–४८४', pb: 'ਅੰਗ ੪੭੫–੪੮੪', en: 'Ang 475–484' },
    title: { hi: 'राग आसा', pb: 'ਰਾਗ ਆਸਾ', en: 'Raag Aasa' },
    shortDesc: {
      hi: 'अमृतवेला में अंतःकरण की शुद्धि और सत्य की आशा जगाने वाले पावन शबद।',
      pb: 'ਅੰਮ੍ਰਿਤ ਵੇਲੇ ਹਿਰਦੇ ਦੀ ਸ਼ੁੱਧੀ ਤੇ ਸੱਚੀ ਆਸਾ ਜਗਾਉਣ ਵਾਲੇ ਪਾਵਨ ਸ਼ਬਦ।',
      en: 'Dawn hymns inspiring inner purity, hope, and devotion to Truth.',
    },
    defaultCategory: 'shabad',
    raagAliases: ['आसा', 'ਆਸਾ', 'aasa', 'asa'],
  },
  {
    number: 7,
    id: 'sggs-ch-7',
    slotId: 'slot-sggs-7',
    angStart: 524,
    angEnd: 524,
    angRange: { hi: 'अंग ५२४', pb: 'ਅੰਗ ੫੨੪', en: 'Ang 524' },
    title: { hi: 'राग गूजरी', pb: 'ਰਾਗ ਗੂਜਰੀ', en: 'Raag Gujri' },
    shortDesc: {
      hi: 'बाह्य कर्मकांडों से ऊपर उठकर निर्मल हृदय-भक्ति को जागृत करती वाणी।',
      pb: 'ਬਾਹਰੀ ਕਰਮਕਾਂਡਾਂ ਤੋਂ ਉੱਪਰ ਉੱਠ ਕੇ ਨਿਰਮਲ ਭਗਤੀ ਦਾ ਮਾਰਗ।',
      en: 'Calling the soul beyond empty ritual into sincere inner devotion.',
    },
    defaultCategory: 'shabad',
    raagAliases: ['गूजरी', 'ਗੂਜਰੀ', 'gujri'],
  },
  {
    number: 8,
    id: 'sggs-ch-8',
    slotId: 'slot-sggs-8',
    angStart: 654,
    angEnd: 656,
    angRange: { hi: 'अंग ६५४–६५६', pb: 'ਅੰਗ ੬੫੪–੬੫੬', en: 'Ang 654–656' },
    title: { hi: 'राग सोरठि', pb: 'ਰਾਗ ਸੋਰਠਿ', en: 'Raag Sorath' },
    shortDesc: {
      hi: 'संत-लक्षण, संतोष एवं जीवन के व्यावहारिक आध्यात्मिक नियम।',
      pb: 'ਸੰਤਾਂ ਦੀ ਰਹਿਣੀ, ਸੰਤੋਖ ਤੇ ਜੀਵਨ ਦੇ ਵਿਵਹਾਰਕ ਅਧਿਆਤਮਕ ਨਿਯਮ।',
      en: 'Teachings on contentment, humility, and saintly living in Raag Sorath.',
    },
    defaultCategory: 'shabad',
    raagAliases: ['सोरठि', 'ਸੋਰਠਿ', 'sorath'],
  },
  {
    number: 9,
    id: 'sggs-ch-9',
    slotId: 'slot-sggs-9',
    angStart: 691,
    angEnd: 692,
    angRange: { hi: 'अंग ६९१–६९२', pb: 'ਅੰਗ ੬੯੧–੬੯੨', en: 'Ang 691–692' },
    title: { hi: 'राग धनासरी', pb: 'ਰਾਗ ਧਨਾਸਰੀ', en: 'Raag Dhanasari' },
    shortDesc: {
      hi: 'नश्वर धन के मोह से मुक्त होकर सत्यनाम की सच्ची संपदा पाने की प्रेरणा।',
      pb: 'ਨਾਸ਼ਵਾਨ ਧਨ ਦੇ ਮੋਹ ਤੋਂ ਮੁਕਤ ਹੋ ਕੇ ਸਤਯਨਾਮ ਦੀ ਸੱਚੀ ਦੌਲਤ ਦਾ ਵਰਣਨ।',
      en: 'Transcending fleeting wealth to discover the lasting wealth of Satyanaam.',
    },
    defaultCategory: 'shabad',
    raagAliases: ['धनासरी', 'ਧਨਾਸਰੀ', 'dhanasari', 'dhanasri'],
  },
  {
    number: 10,
    id: 'sggs-ch-10',
    slotId: 'slot-sggs-10',
    angStart: 727,
    angEnd: 727,
    angRange: { hi: 'अंग ७२७', pb: 'ਅੰਗ ੭੨੭', en: 'Ang 727' },
    title: { hi: 'राग तिलंग', pb: 'ਰਾਗ ਤਿਲੰਗ', en: 'Raag Tilang' },
    shortDesc: {
      hi: 'सर्व-समभाव, करुणा, अहिंसा और सत्य-निष्ठा का सार्वभौमिक संदेश।',
      pb: 'ਸਰਬ-ਸਾਂਝੀਵਾਲਤਾ, ਦਇਆ, ਅਹਿੰਸਾ ਅਤੇ ਸੱਚਾਈ ਦਾ ਸਰਬੋਤਮ ਸੰਦੇਸ਼।',
      en: 'Universal message of compassion, truth, and harmony above divisions.',
    },
    defaultCategory: 'shabad',
    raagAliases: ['तिलंग', 'ਤਿਲੰਗ', 'tilang'],
  },
  {
    number: 11,
    id: 'sggs-ch-11',
    slotId: 'slot-sggs-11',
    angStart: 792,
    angEnd: 793,
    angRange: { hi: 'अंग ७९२–७९३', pb: 'ਅੰਗ ੭੯੨–੭੯੩', en: 'Ang 792–793' },
    title: { hi: 'राग सूही', pb: 'ਰਾਗ ਸੂਹੀ', en: 'Raag Suhi' },
    shortDesc: {
      hi: 'अहंकार त्यागकर परमात्म-प्रेम में रंगने व अंतर्मन के वैराग्य का गान।',
      pb: 'ਹੰਕਾਰ ਤਿਆਗ ਕੇ ਪ੍ਰਭੂ-ਪ੍ਰੇਮ ਵਿੱਚ ਰੰਗੇ ਜਾਣ ਅਤੇ ਵੈਰਾਗ ਦਾ ਗਾਇਨ।',
      en: 'Hymns of spiritual union and shedding illusion in Raag Suhi.',
    },
    defaultCategory: 'shabad',
    raagAliases: ['सूही', 'ਸੂਹੀ', 'suhi'],
  },
  {
    number: 12,
    id: 'sggs-ch-12',
    slotId: 'slot-sggs-12',
    angStart: 855,
    angEnd: 857,
    angRange: { hi: 'अंग ८५५–८५७', pb: 'ਅੰਗ ੮੫੫–੮੫੭', en: 'Ang 855–857' },
    title: { hi: 'राग बिलावलु', pb: 'ਰਾਗ ਬਿਲਾਵਲੁ', en: 'Raag Bilawal' },
    shortDesc: {
      hi: 'निर्भय अवस्था, सतगुरु कृपा और हृदय के असीम आनंद के १२ शबद।',
      pb: 'ਨਿਰਭੈ ਅਵਸਥਾ, ਸਤਗੁਰੂ ਕ੍ਰਿਪਾ ਅਤੇ ਹਿਰਦੇ ਦੇ ਅਸੀਮ ਆਨੰਦ ਦੇ ੧੨ ਸ਼ਬਦ।',
      en: '12 joyous hymns of fearlessness and realization under Satguru’s grace.',
    },
    defaultCategory: 'shabad',
    raagAliases: ['बिलावलु', 'ਬਿਲਾਵਲੁ', 'bilawal', 'bilaval'],
  },
  {
    number: 13,
    id: 'sggs-ch-13',
    slotId: 'slot-sggs-13',
    angStart: 870,
    angEnd: 873,
    angRange: { hi: 'अंग ८७०–८७३', pb: 'ਅੰਗ ੮੭੦–੮੭੩', en: 'Ang 870–873' },
    title: { hi: 'राग गोंड', pb: 'ਰਾਗ ਗੋਂਡ', en: 'Raag Gond' },
    shortDesc: {
      hi: 'कठिन परीक्षाओं में अटल विश्वास और सतगुरु की प्रत्यक्ष रक्षा के प्रसंग।',
      pb: 'ਕਠਿਨ ਪਰਖਾਂ ਵਿੱਚ ਅਟੱਲ ਭਰੋਸੇ ਅਤੇ ਸਤਗੁਰੂ ਦੀ ਰੱਖਿਆ ਦੇ ਪਾਵਨ ਪ੍ਰਸੰਗ।',
      en: 'Steadfast faith amidst worldly trials and divine protection.',
    },
    defaultCategory: 'shabad',
    raagAliases: ['गोंड', 'ਗੋਂਡ', 'gond', 'gaund'],
  },
  {
    number: 14,
    id: 'sggs-ch-14',
    slotId: 'slot-sggs-14',
    angStart: 968,
    angEnd: 972,
    angRange: { hi: 'अंग ९६८–९७२', pb: 'ਅੰਗ ੯੬੮–੯੭੨', en: 'Ang 968–972' },
    title: { hi: 'राग रामकली', pb: 'ਰਾਗ ਰਾਮਕਲੀ', en: 'Raag Ramkali' },
    shortDesc: {
      hi: 'सुरति-शब्द योग, अनहद नाद एवं घट के भीतर दिव्य ज्योति का मर्म।',
      pb: 'ਸੁਰਤਿ-ਸ਼ਬਦ ਯੋਗ, ਅਨਹਦ ਨਾਦ ਅਤੇ ਘਟ ਅੰਦਰ ਦਿਵਯ ਜੋਤਿ ਦਾ ਭੇਦ।',
      en: 'Deep insights into Surat-Shabad Yoga and the inner Unstruck Sound.',
    },
    defaultCategory: 'shabad',
    raagAliases: ['रामकली', 'ਰਾਮਕਲੀ', 'ramkali'],
  },
  {
    number: 15,
    id: 'sggs-ch-15',
    slotId: 'slot-sggs-15',
    angStart: 1102,
    angEnd: 1106,
    angRange: { hi: 'अंग ११०२–११०६', pb: 'ਅੰਗ ੧੧੦੨–੧੧੦੬', en: 'Ang 1102–1106' },
    title: { hi: 'राग मारू', pb: 'ਰਾਗ ਮਾਰੂ', en: 'Raag Maru' },
    shortDesc: {
      hi: 'सच्चे आध्यात्मिक शूरवीर ("गगन दमामा बाजिओ") एवं विकारों पर विजय का उद्घोष।',
      pb: 'ਸੱਚੇ ਰੂਹਾਨੀ ਸੂਰਮੇ ("ਗਗਨ ਦਮਾਮਾ ਬਾਜਿਓ") ਅਤੇ ਵਿਕਾਰਾਂ ਤੇ ਜਿੱਤ ਦਾ ਉਪਦੇਸ਼।',
      en: 'Heroic spiritual warfare conquering inner vices and standing firm in Truth.',
    },
    defaultCategory: 'shabad',
    raagAliases: ['मारू', 'ਮਾਰੂ', 'maru'],
  },
  {
    number: 16,
    id: 'sggs-ch-16',
    slotId: 'slot-sggs-16',
    angStart: 1123,
    angEnd: 1124,
    angRange: { hi: 'अंग ११२३–११२४', pb: 'ਅੰਗ ੧੧੨੩–੧੧੨੪', en: 'Ang 1123–1124' },
    title: { hi: 'राग केदारा', pb: 'ਰਾਗ ਕੇਦਾਰਾ', en: 'Raag Kedara' },
    shortDesc: {
      hi: 'तृष्णा के बंधन से मुक्ति और एक नाम की शरण में परम संतोष के ६ शबद।',
      pb: 'ਤ੍ਰਿਸ਼ਨਾ ਦੇ ਬੰਧਨਾਂ ਤੋਂ ਮੁਕਤੀ ਅਤੇ ਨਾਮ-ਸ਼ਰਨ ਵਿੱਚ ਪਰਮ ਸੰਤੋਖ ਦੇ ੬ ਸ਼ਬਦ।',
      en: 'Release from craving and serene fulfillment through devotion in Raag Kedara.',
    },
    defaultCategory: 'shabad',
    raagAliases: ['केदारा', 'ਕੇਦਾਰਾ', 'kedara'],
  },
  {
    number: 17,
    id: 'sggs-ch-17',
    slotId: 'slot-sggs-17',
    angStart: 1157,
    angEnd: 1162,
    angRange: { hi: 'अंग ११५७–११६२', pb: 'ਅੰਗ ੧੧੫੭–੧੧੬੨', en: 'Ang 1157–1162' },
    title: { hi: 'राग भैरउ', pb: 'ਰਾਗ ਭੈਰਉ', en: 'Raag Bhairav' },
    shortDesc: {
      hi: 'सच्ची उपासना, पाखंड-खंडन और आचरण की पवित्रता के १९ पावन शबद।',
      pb: 'ਸੱਚੀ ਉਪਾਸਨਾ, ਪਾਖੰਡ-ਖੰਡਨ ਤੇ ਆਚਰਣ ਦੀ ਪਵਿੱਤਰਤਾ ਦੇ ੧੯ ਪਾਵਨ ਸ਼ਬਦ।',
      en: '19 forceful hymns rejecting superstition and uplifting pure character.',
    },
    defaultCategory: 'shabad',
    raagAliases: ['भैरउ', 'भैरव', 'ਭੈਰਉ', 'bhairav', 'bhairo'],
  },
  {
    number: 18,
    id: 'sggs-ch-18',
    slotId: 'slot-sggs-18',
    angStart: 1193,
    angEnd: 1196,
    angRange: { hi: 'अंग ११९३–११९६', pb: 'ਅੰਗ ੧੧੯੩–੧੧੯੬', en: 'Ang 1193–1196' },
    title: { hi: 'राग बसंतु', pb: 'ਰਾਗ ਬਸੰਤੁ', en: 'Raag Basant' },
    shortDesc: {
      hi: 'अंतःकरण में अविरल भक्ति-बसंत और नाम-सुमिरन की नवचेतना के ८ शबद।',
      pb: 'ਹਿਰਦੇ ਵਿੱਚ ਸਦੀਵੀ ਭਗਤੀ-ਬਸੰਤ ਅਤੇ ਨਾਮ-ਸਿਮਰਨ ਦੀ ਨਵੀਂ ਚੇਤਨਾ ਦੇ ੮ ਸ਼ਬਦ।',
      en: '8 uplifting hymns of perennial spiritual blossom through Satyanaam.',
    },
    defaultCategory: 'shabad',
    raagAliases: ['बसंतु', 'ਬਸੰਤੁ', 'basant'],
  },
  {
    number: 19,
    id: 'sggs-ch-19',
    slotId: 'slot-sggs-19',
    angStart: 1251,
    angEnd: 1253,
    angRange: { hi: 'अंग १२५१–१२५३', pb: 'ਅੰਗ ੧੨੫੧–੧੨੫੩', en: 'Ang 1251–1253' },
    title: { hi: 'राग सारंग', pb: 'ਰਾਗ ਸਾਰੰਗ', en: 'Raag Sarang' },
    shortDesc: {
      hi: 'माया की तृषा बुझाकर सारशब्द रूपी स्वाति जल ग्रहण करने का बोध।',
      pb: 'ਮਾਇਆ ਦੀ ਤ੍ਰਿਸ਼ਨਾ ਬੁਝਾ ਕੇ ਸਾਰਸ਼ਬਦ ਰੂਪੀ ਅੰਮ੍ਰਿਤ-ਜਲ ਪ੍ਰਾਪਤ ਕਰਨ ਦਾ ਬੋਧ।',
      en: 'Quenching worldly thirst with the nectar of Saar Shabd in Raag Sarang.',
    },
    defaultCategory: 'shabad',
    raagAliases: ['सारंग', 'ਸਾਰੰਗ', 'sarang'],
  },
  {
    number: 20,
    id: 'sggs-ch-20',
    slotId: 'slot-sggs-20',
    angStart: 1349,
    angEnd: 1351,
    angRange: { hi: 'अंग १३४९–१३५१', pb: 'ਅੰਗ ੧੩੪੯–੧੩੫੧', en: 'Ang 1349–1351' },
    title: { hi: 'राग प्रभाती', pb: 'ਰਾਗ ਪ੍ਰਭਾਤੀ', en: 'Raag Prabhati' },
    shortDesc: {
      hi: '"अवलि अलह नूरु उपाइआ" सहित विश्व-बंधुत्व व एक ब्रह्म-ज्योति के ५ शबद।',
      pb: '"ਅਵਲਿ ਅਲਹ ਨੂਰੁ ਉਪਾਇਆ" ਸਮੇਤ ਏਕਤਾ ਤੇ ਬ੍ਰਹਮ-ਜੋਤਿ ਦੇ ੫ ਪਾਵਨ ਸ਼ਬਦ।',
      en: '5 radiant dawn hymns revealing one Divine Light across all creation.',
    },
    defaultCategory: 'shabad',
    raagAliases: ['प्रभाती', 'ਪ੍ਰਭਾਤੀ', 'prabhati'],
  },
  {
    number: 21,
    id: 'sggs-ch-21',
    slotId: 'slot-sggs-21',
    angStart: 1364,
    angEnd: 1377,
    angRange: { hi: 'अंग १३६४–१३७७', pb: 'ਅੰਗ ੧੩੬੪–੧੩੭੭', en: 'Ang 1364–1377' },
    title: { hi: 'सलोक भगत कबीर जीउ के', pb: 'ਸਲੋਕ ਭਗਤ ਕਬੀਰ ਜੀਉ ਕੇ', en: 'Salok Bhagat Kabir Jio Ke' },
    shortDesc: {
      hi: '२४३ अमृतमयी पावन सलोक — हमारी दैनिक साधना, विनम्रता व सत्यनाम सिमरन की निधि।',
      pb: '੨੪੩ ਅੰਮ੍ਰਿਤਮਈ ਪਾਵਨ ਸਲੋਕ — ਸਾਡੀ ਰੋਜ਼ਾਨਾ ਸਾਧਨਾ, ਨਿਮਰਤਾ ਤੇ ਸਤਯਨਾਮ ਸਿਮਰਨ ਦਾ ਖ਼ਜ਼ਾਨਾ।',
      en: '243 timeless sacred Saloks guiding humility, inner inquiry, and liberation.',
    },
    defaultCategory: 'salok',
    raagAliases: ['सलोक', 'ਸਲੋਕ', 'salok'],
  },
];

export const SGGS_KABIR_RAAGS = SGGS_21_CHAPTERS.map((ch) => ({
  number: ch.number,
  id: ch.id,
  slotId: ch.slotId,
  namePb: ch.title.pb,
  nameHi: ch.title.hi,
  nameEn: ch.title.en,
  angStart: ch.angStart,
  angEnd: ch.angEnd,
  angRange: ch.angRange,
  count: ch.number === 21 ? 243 : ch.number === 2 ? 74 : ch.number === 6 ? 37 : 5,
}));

export function resolveVerseChapterNumber(verse: SggsKabirVerse): number | null {
  const textToCheck = `${verse.raag || ''} ${verse.title?.hi || ''} ${verse.title?.pb || ''} ${verse.title?.en || ''} ${(verse.moolDevanagari || []).join(' ')}`.toLowerCase();
  if (
    textToCheck.includes('राग गौड़ी') ||
    textToCheck.includes('राग गउड़ी') ||
    textToCheck.includes('गौड़ी') ||
    textToCheck.includes('गउड़ी') ||
    textToCheck.includes('gauri') ||
    (typeof verse.ang === 'number' && verse.ang >= 323 && verse.ang <= 340)
  ) {
    if (textToCheck.includes('बावन') || textToCheck.includes('bavan') || (typeof verse.ang === 'number' && verse.ang >= 340 && verse.ang <= 342)) return 3;
    if (textToCheck.includes('पंद्रह') || textToCheck.includes('thiti') || (typeof verse.ang === 'number' && verse.ang === 343)) return 4;
    if (textToCheck.includes('सत वार') || textToCheck.includes('vaar') || (typeof verse.ang === 'number' && verse.ang >= 344 && verse.ang <= 345)) return 5;
    return 2;
  }
  if (typeof verse.chapterNum === 'number' && verse.chapterNum >= 1 && verse.chapterNum <= 21) {
    return verse.chapterNum;
  }
  if (verse.category === 'salok' || verse.category === 'dialogue') {
    return 21;
  }
  if (verse.category === 'bavan-akhari') {
    return 3;
  }
  if (verse.raag) {
    const r = verse.raag.toLowerCase();
    for (const ch of SGGS_21_CHAPTERS) {
      if (ch.raagAliases.some((alias) => r.includes(alias.toLowerCase()))) {
        return ch.number;
      }
    }
  }
  if (typeof verse.ang === 'number') {
    if (verse.ang >= 1364 && verse.ang <= 1377) return 21;
    if (verse.ang >= 91 && verse.ang <= 93) return 1;
    if (verse.ang >= 340 && verse.ang <= 342) return 3;
    if (verse.ang === 343) return 4;
    if (verse.ang >= 344 && verse.ang <= 345) return 5;
    if (verse.ang >= 323 && verse.ang <= 340) return 2;
    if (verse.ang >= 475 && verse.ang <= 484) return 6;
    if (verse.ang === 524) return 7;
    if (verse.ang >= 654 && verse.ang <= 656) return 8;
    if (verse.ang >= 691 && verse.ang <= 692) return 9;
    if (verse.ang === 727) return 10;
    if (verse.ang >= 792 && verse.ang <= 793) return 11;
    if (verse.ang >= 855 && verse.ang <= 858) return 12;
    if (verse.ang >= 870 && verse.ang <= 873) return 13;
    if (verse.ang >= 968 && verse.ang <= 972) return 14;
    if (verse.ang >= 1102 && verse.ang <= 1106) return 15;
    if (verse.ang >= 1123 && verse.ang <= 1124) return 16;
    if (verse.ang >= 1157 && verse.ang <= 1162) return 17;
    if (verse.ang >= 1193 && verse.ang <= 1196) return 18;
    if (verse.ang >= 1251 && verse.ang <= 1253) return 19;
    if (verse.ang >= 1349 && verse.ang <= 1351) return 20;
  }
  return 1;
}

export const FALLBACK_HUKAMNAMA_VERSE: SggsKabirVerse = {
  id: 'sggs-salok-1',
  category: 'salok',
  chapterNum: 21,
  ang: 1364,
  title: {
    pb: 'ਸਲੋਕੁ ੧ • ਮੇਰੀ ਸਿਮਰਨੀ',
    hi: 'सलोक १ • मेरी सिमरनी',
    en: 'Salok 1 • True Rosary',
  },
  moolGurmukhi: [
    'ਕਬੀਰ ਮੇਰੀ ਸਿਮਰਨੀ ਰਸਨਾ ਊਪਰਿ ਰਾਮੁ ॥',
    'ਆਦਿ ਜੁਗਾਦੀ ਸਗਲ ਭਗਤ ਤਾ ਕੋ ਸੁਖੁ ਬਿਸ੍ਰਾਮੁ ॥੧॥',
  ],
  moolDevanagari: [
    'कबीर मेरी सिमरनी रसना ऊपरि रामु ॥',
    'आदि जुगादी सगल भगत ता को सुखु बिस्रामु ॥१॥',
  ],
  moolRoman: [
    'Kabeer maeree simaranee rasanaa oopar raam ||',
    'Aadh jugaadhee sagal bhagat thaa ko sukh bisraam ||1||',
  ],
  shabdarth: [
    {
      word: 'सिमरनी',
      meaning: { pb: 'ਮਾਲਾ / ਸਿਮਰਨ', hi: 'सुमिरनी माला', en: 'Rosary / Remembrance' },
    },
    {
      word: 'रसना',
      meaning: { pb: 'ਜੀਭ', hi: 'जिह्वा', en: 'Tongue' },
    },
  ],
  bhavarth: {
    pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਫ਼ਰਮਾਉਂਦੇ ਹਨ—ਮੇਰੀ ਅਸਲ ਮਾਲਾ ਮੇਰੀ ਜੀਭ ਉੱਤੇ ਵਸਦਾ ਪ੍ਰਭੂ ਦਾ ਨਾਮ ਹੈ। ਆਦਿ ਜੁਗਾਦਿ ਤੋਂ ਸਾਰੇ ਭਗਤਾਂ ਨੂੰ ਇਸੇ ਸਤਯਨਾਮ ਤੋਂ ਪਰਮ ਸੁੱਖ ਤੇ ਵਿਸ਼ਰਾਮ ਮਿਲਦਾ ਹੈ।',
    hi: 'सतगुरु कबीर साहेब फरमाते हैं कि मेरी सच्ची सुमिरनी मेरी जिह्वा पर निरंतर प्रभु नाम का जप है। आदि-अनादि से समस्त भक्तों को इसी सत्यनाम से परम सुख और शांति प्राप्त होती है।',
    en: 'Satguru Kabir Saheb proclaims: My true rosary is the Name of the Lord dwelling upon my tongue. From the beginning of time, all devotees find eternal peace and rest therein.',
  },
  chintan: {
    pb: 'ਬਾਹਰੀ ਮਾਲਾ ਫੇਰਨ ਨਾਲੋਂ ਅਸੀਂ ਆਪਣੀ ਜੀਭ ਅਤੇ ਸੁਰਤਿ ਉੱਤੇ ਸਤਯਨਾਮ ਵਸਾਈਏ, ਇਹੀ ਸੱਚਾ ਸਿਮਰਨ ਹੈ।',
    hi: 'बाहरी दिखावे से ऊपर उठकर हमें प्रत्येक श्वास और वाणी में सत्यनाम का सुमिरन करना चाहिए।',
    en: 'Let us rise above external rituals and anchor our breath and speech in constant Satyanaam remembrance.',
  },
  acharana: {
    pb: 'ਅਸੀਂ ਮਿੱਠੇ, ਸੱਚੇ ਅਤੇ ਨਿਮਰ ਬਚਨ ਬੋਲੀਏ।',
    hi: 'हम आज अपनी वाणी में मधुरता, सत्य और संयम रखें।',
    en: 'Let us speak only truthful, gentle, and uplifting words today.',
  },
  samarpan: {
    pb: 'ਹੇ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ! ਸਾਡੀ ਰਸਨਾ ਉੱਤੇ ਸਦਾ ਆਪਣਾ ਸਤਯਨਾਮ ਵਸਾਓ।',
    hi: 'हे सतगुरु कबीर साहेब! हमारी रसना पर आपका पावन सत्यनाम सदा विराजमान रहे।',
    en: 'O Satguru Kabir Saheb! May Your sacred Satyanaam always dwell upon our tongue.',
  },
  sggsReference: 'Sri Guru Granth Sahib Ji • Ang 1364',
};
