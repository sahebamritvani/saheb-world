import { Language } from '../types';

export interface FourYugaIntroItem {
  id: string;
  yuga: Record<Language, string>;
  avatarTitle: Record<Language, string>;
  discipleTitle: Record<Language, string>;
  desc: Record<Language, string>;
}

export interface VanshSakhiItem {
  id: string;
  grantha: Record<Language, string>;
  lines: {
    hi: string[];
    pb: string[];
    en: string[];
  };
  bhavarth: Record<Language, string>;
}

export interface VanshMahimaSection {
  id: string;
  title: Record<Language, string>;
  body: Record<Language, string>;
}

export interface VanshAcharyaEntry {
  id: string;
  vanshNumber: number;
  orderNumber: number;
  numLabel: Record<Language, string>;
  title: Record<Language, string>;
  role: Record<Language, string>;
  seat: Record<Language, string>;
  desc: Record<Language, string>;
}

export const SLOT_40_HEADER = {
  hi: {
    title: 'आचार्य परंपरा व वंश बयालीस महिमा',
    subtitle:
      "सतगुरु कबीर साहेब द्वारा चारों युगों में प्रवाहित सत्यनाम भक्ति एवं धनी धर्मदास साहेब जी की अटल 'वंश बयालीस' गुरु परंपरा का प्रमाणिक परिचय।",
    fourYugaHeading: 'चारों युगों में सतगुरु साहेब का प्राकट्य एवं अखंड धारा',
    sakhiHeading: 'वंश बयालीस व गुरु महिमा की पावन साखियाँ',
    mahimaHeading: 'वंश बयालीस की पावन महिमा (४ प्रमुख अंग)',
    adiHeading: 'आदि गद्दीपति व मूल आधार',
    vanshListHeading: 'पावन वंशाचार्य परंपरा (१ से १६ वंशाचार्य)',
    studiedLabel: 'अध्ययन प्रगति:',
    markStudied: 'पठित चिह्नित करें',
    studiedDone: 'अध्ययन पूर्ण',
    takeQuiz: 'कबीर ज्ञान प्रश्नोत्तरी हल करें',
    closing: '।। साहेब बंदगी साहेब ।।',
  },
  pb: {
    title: 'ਆਚਾਰੀਆ ਪਰੰਪਰਾ ਅਤੇ ਵੰਸ਼ ਬਿਆਲੀ ਮਹਿਮਾ',
    subtitle:
      "ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਵੱਲੋਂ ਚਾਰੇ ਜੁੱਗਾਂ ਵਿੱਚ ਪ੍ਰਵਾਹਿਤ ਸਤਯਨਾਮ ਭਗਤੀ ਅਤੇ ਧਨੀ ਧਰਮਦਾਸ ਸਾਹੇਬ ਜੀ ਦੀ ਅਟੱਲ 'ਵੰਸ਼ ਬਿਆਲੀ' ਗੁਰੂ ਪਰੰਪਰਾ ਦਾ ਪ੍ਰਮਾਣਿਕ ਪਰਿਚੈ।",
    fourYugaHeading: 'ਚਾਰੇ ਜੁੱਗਾਂ ਵਿੱਚ ਸਤਗੁਰੂ ਸਾਹੇਬ ਦਾ ਪ੍ਰਕਾਸ਼ ਅਤੇ ਅਖੰਡ ਧਾਰਾ',
    sakhiHeading: 'ਵੰਸ਼ ਬਿਆਲੀ ਅਤੇ ਗੁਰੂ ਮਹਿਮਾ ਦੀਆਂ ਪਾਵਨ ਸਾਖੀਆਂ',
    mahimaHeading: 'ਵੰਸ਼ ਬਿਆਲੀ ਦੀ ਪਾਵਨ ਮਹਿਮਾ (੪ ਪ੍ਰਮੁੱਖ ਅੰਗ)',
    adiHeading: 'ਆਦਿ ਗੱਦੀਪਤੀ ਅਤੇ ਮੂਲ ਆਧਾਰ',
    vanshListHeading: 'ਪਾਵਨ ਵੰਸ਼ਾਚਾਰੀਆ ਪਰੰਪਰਾ (੧ ਤੋਂ ੧੬ ਵੰਸ਼ਾਚਾਰੀਆ)',
    studiedLabel: 'ਅਧਿਐਨ ਪ੍ਰਗਤੀ:',
    markStudied: 'ਪੜ੍ਹਿਆ ਹੋਇਆ ਚਿੰਨ੍ਹਿਤ ਕਰੋ',
    studiedDone: 'ਅਧਿਐਨ ਸੰਪੂਰਨ',
    takeQuiz: 'ਕਬੀਰ ਗਿਆਨ ਪ੍ਰਸ਼ਨੋਤਰੀ ਹੱਲ ਕਰੋ',
    closing: '।। ਸਾਹੇਬ ਬੰਦਗੀ ਸਾਹੇਬ ।।',
  },
  en: {
    title: 'Acharya Parampara & Vansh Bayalis Glory',
    subtitle:
      "Authentic account of Satguru Kabir Saheb's eternal Satyanaam stream across the Four Yugas and the unbroken 42-generation Vansh Bayalis lineage from Dhani Dharmadas Saheb Ji.",
    fourYugaHeading: 'Satguru Kabir Saheb Across the Four Yugas',
    sakhiHeading: 'Sacred Sakhis on Vansh Bayalis & Guru Glory',
    mahimaHeading: 'Glory of Vansh Bayalis (4 Sacred Pillars)',
    adiHeading: 'Adi Gaddipati & Lineage Foundation',
    vanshListHeading: 'Sacred Vanshacharya Lineage (Vansh 1 to 16)',
    studiedLabel: 'Study Progress:',
    markStudied: 'Mark as Studied',
    studiedDone: 'Studied',
    takeQuiz: 'Take the Kabir Gyan Quiz',
    closing: '|| Saheb Bandagi Saheb ||',
  },
} as const;

export const FOUR_YUGA_INTRO: FourYugaIntroItem[] = [
  {
    id: 'yuga-satyug',
    yuga: { hi: '१. सत्ययुग', pb: '੧. ਸਤਯੁੱਗ', en: '1. Satyayuga' },
    avatarTitle: {
      hi: 'सतसुकृत साहेब',
      pb: 'ਸਤਸੁਕ੍ਰਿਤ ਸਾਹੇਬ',
      en: 'Satsukrit Saheb',
    },
    discipleTitle: {
      hi: 'हंस जागृत परंपरा · सतलोक संदेश',
      pb: 'ਹੰਸ ਜਾਗ੍ਰਿਤ ਪਰੰਪਰਾ · ਸਤਿਲੋਕ ਸੰਦੇਸ਼',
      en: 'Awakened Soul Tradition',
    },
    desc: {
      hi: 'सत्ययुग में परमपिता सतगुरु कबीर साहेब ने "सतसुकृत" नाम से प्रकट होकर शुद्ध हंस जीवों को अमरलोक और सत्यनाम का मूल भेद प्रदान किया।',
      pb: 'ਸਤਯੁੱਗ ਵਿੱਚ ਪਰਮਪਿਤਾ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਨੇ "ਸਤਸੁਕ੍ਰਿਤ" ਨਾਮ ਨਾਲ ਪ੍ਰਗਟ ਹੋ ਕੇ ਸ਼ੁੱਧ ਹੰਸ ਜੀਵਾਂ ਨੂੰ ਅਮਰਲੋਕ ਅਤੇ ਸਤਯਨਾਮ ਦਾ ਮੂਲ ਭੇਦ ਬਖ਼ਸ਼ਿਆ।',
      en: 'In Satyayuga, Satguru Kabir Saheb manifested as Satsukrit Saheb, imparting the primordial mystery of Satyanaam and Amarlok to pure souls.',
    },
  },
  {
    id: 'yuga-tretayug',
    yuga: { hi: '२. त्रेतायुग', pb: '੨. ਤ੍ਰੇਤਾਯੁੱਗ', en: '2. Tretayuga' },
    avatarTitle: {
      hi: 'मुनीन्द्र साहेब',
      pb: 'ਮੁਨੀਂਦਰ ਸਾਹੇਬ',
      en: 'Munindra Saheb',
    },
    discipleTitle: {
      hi: 'मुनीन्द्र बोध · मंदोदरी व विभीषण उद्धार',
      pb: 'ਮੁਨੀਂਦਰ ਬੋਧ · ਭਗਤ ਉਧਾਰ',
      en: 'Munindra Bodh Lineage',
    },
    desc: {
      hi: 'त्रेतायुग में सतगुरु साहेब "मुनीन्द्र" रूप में पधारे और भटके हुए जीवों को कर्मकांड व भ्रम से ऊपर उठाकर सात्विक सत्यनाम मार्ग दिखाया।',
      pb: 'ਤ੍ਰੇਤਾਯੁੱਗ ਵਿੱਚ ਸਤਗੁਰੂ ਸਾਹੇਬ "ਮੁਨੀਂਦਰ" ਰੂਪ ਵਿੱਚ ਆਏ ਅਤੇ ਭਟਕੇ ਹੋਏ ਜੀਵਾਂ ਨੂੰ ਭਰਮਾਂ ਤੋਂ ਉੱਪਰ ਚੁੱਕ ਕੇ ਸਾਤਵਿਕ ਸਤਯਨਾਮ ਮਾਰਗ ਦਿਖਾਇਆ।',
      en: 'In Tretayuga, Satguru Saheb appeared as Munindra Saheb, guiding seekers beyond ritual illusion to the pure path of Satyanaam.',
    },
  },
  {
    id: 'yuga-dwaparyug',
    yuga: { hi: '३. द्वापरयुग', pb: '੩. ਦੁਆਪਰਯੁੱਗ', en: '3. Dwaparayuga' },
    avatarTitle: {
      hi: 'करुणामय साहेब',
      pb: 'ਕਰੁਣਾਮਯ ਸਾਹੇਬ',
      en: 'Karunamay Saheb',
    },
    discipleTitle: {
      hi: 'दया-भक्ति व पांडव यज्ञ शुद्धि',
      pb: 'ਦਇਆ-ਭਗਤੀ ਤੇ ਸੱਚਾ ਯੱਗ',
      en: 'Compassion & Pure Devotion',
    },
    desc: {
      hi: 'द्वापरयुग में सतगुरु साहेब "करुणामय" नाम से प्रकट हुए तथा धर्म, अहिंसा और निज-नाम सुमिरन की अखंड ज्योति प्रज्वलित की।',
      pb: 'ਦੁਆਪਰਯੁੱਗ ਵਿੱਚ ਸਤਗੁਰੂ ਸਾਹੇਬ "ਕਰੁਣਾਮਯ" ਨਾਮ ਨਾਲ ਪ੍ਰਗਟ ਹੋਏ ਅਤੇ ਧਰਮ, ਅਹਿੰਸਾ ਤੇ ਸਤਯਨਾਮ ਸਿਮਰਨ ਦੀ ਜੋਤ ਜਗਾਈ।',
      en: 'In Dwaparayuga, Satguru Saheb manifested as Karunamay Saheb, establishing compassion, ahimsa, and inner Satyanaam remembrance.',
    },
  },
  {
    id: 'yuga-kaliyug',
    yuga: { hi: '४. कलियुग', pb: '੪. ਕਲਿਯੁੱਗ', en: '4. Kaliyuga' },
    avatarTitle: {
      hi: 'सतगुरु कबीर साहेब (काशी लहरतारा से धनी धर्मदास वंश बयालीस)',
      pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ (ਕਾਸ਼ੀ ਲਹਰਤਾਰਾ ਤੋਂ ਧਨੀ ਧਰਮਦਾਸ ਵੰਸ਼ ਬਿਆਲੀ)',
      en: 'Satguru Kabir Saheb & Vansh Bayalis',
    },
    discipleTitle: {
      hi: '४२ वंशाचार्य गद्दी · चौका-आरती व परवाना मर्यादा',
      pb: '੪੨ ਵੰਸ਼ਾਚਾਰੀਆ ਗੱਦੀ · ਚੌਕਾ-ਆਰਤੀ ਤੇ ਪਰਵਾਨਾ ਮਰਿਆਦਾ',
      en: '42-Generation Charter & Chauka-Aarti',
    },
    desc: {
      hi: 'कलियुग में सन् १३९८ (वि.सं. १४५५) में काशी के लहरतारा सरोवर में कमल पुष्प पर प्रकट होकर सतगुरु कबीर साहेब ने धनी धर्मदास साहेब जी को ४२ वंशों की अटल गुरु-गद्दी व सत्यनाम की धुरी सौंपी।',
      pb: 'ਕਲਿਯੁੱਗ ਵਿੱਚ ਸੰਨ ੧੩੯੮ ਵਿੱਚ ਕਾਸ਼ੀ ਦੇ ਲਹਰਤਾਰਾ ਸਰੋਵਰ ਵਿੱਚ ਕਮਲ ਫੁੱਲ ਉੱਤੇ ਪ੍ਰਗਟ ਹੋ ਕੇ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਨੇ ਧਨੀ ਧਰਮਦਾਸ ਸਾਹੇਬ ਜੀ ਨੂੰ ੪੨ ਵੰਸ਼ਾਂ ਦੀ ਅਟੱਲ ਗੱਦੀ ਅਤੇ ਸਤਯਨਾਮ ਦੀ ਧੁਰੀ ਸੌਂਪੀ।',
      en: 'In Kaliyuga (1398 CE), manifesting upon a lotus at Lahartara pond in Kashi, Satguru Kabir Saheb entrusted the unbroken 42-generation lineage and Satyanaam to Dhani Dharmadas Saheb Ji.',
    },
  },
];

export const VANSH_AUTHENTIC_SAKHIS: VanshSakhiItem[] = [
  {
    id: 'vansh-sakhi-1',
    grantha: {
      hi: 'अनुराग सागर · धर्मदास वचन',
      pb: 'ਅਨੁਰਾਗ ਸਾਗਰ · ਧਰਮਦਾਸ ਬਚਨ',
      en: 'Anurag Sagar · Dharmadas Dialogue',
    },
    lines: {
      hi: [
        'बयालीस वंश कीन्ह परवाना, नाम बिना नहिं हंस उबराना ।',
        'जग में ज्योति जले अविनाशी, छूटे जीव जन्म चौरासी ॥',
      ],
      pb: [
        'ਬਿਆਲੀਸ ਵੰਸ਼ ਕੀਨ੍ਹ ਪਰਵਾਨਾ, ਨਾਮ ਬਿਨਾ ਨਹਿਂ ਹੰਸ ਉਬਰਾਨਾ ।',
        'ਜਗ ਮੇਂ ਜੋਤਿ ਜਲੇ ਅਵਿਨਾਸ਼ੀ, ਛੂਟੇ ਜੀਵ ਜਨਮ ਚੌਰਾਸੀ ॥',
      ],
      en: [
        'Bayaalis vansh keenha parvaanaa, naam binaa nahin hans ubraanaa.',
        'Jag men jyoti jale avinaashi, chhoote jeev janam chauraasi.',
      ],
    },
    bhavarth: {
      hi: 'सतगुरु कबीर साहेब ने धनी धर्मदास साहेब जी को ४२ वंशों का पावन परवाना प्रदान किया ताकि युग-युगान्तर तक जीव सत्यनाम के आधार से चौरासी के चक्र से मुक्त हो सकें।',
      pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਨੇ ਧਨੀ ਧਰਮਦਾਸ ਸਾਹੇਬ ਜੀ ਨੂੰ ੪੨ ਵੰਸ਼ਾਂ ਦਾ ਪਾਵਨ ਪਰਵਾਨਾ ਬਖ਼ਸ਼ਿਆ ਤਾਂ ਜੋ ਯੁੱਗਾਂ-ਯੁੱਗਾਂਤਰ ਤੱਕ ਜੀਵ ਸਤਯਨਾਮ ਦੇ ਆਸਰੇ ਚੌਰਾਸੀ ਦੇ ਗੇੜ ਤੋਂ ਮੁਕਤ ਹੋ ਸਕਣ।',
      en: 'Satguru Kabir Saheb bestowed the sacred charter of 42 generations upon Dhani Dharmadas Saheb Ji so seekers across ages may find liberation from rebirth through Satyanaam.',
    },
  },
  {
    id: 'vansh-sakhi-2',
    grantha: {
      hi: 'साखी संग्रह · गुरु महिमा',
      pb: 'ਸਾਖੀ ਸੰਗ੍ਰਹਿ · ਗੁਰੂ ਮਹਿਮਾ',
      en: 'Sakhi Sangrah · Guru Mahima',
    },
    lines: {
      hi: [
        'सत्यनाम के परस ते, मिटे सकल भ्रम सूल ।',
        'बयालीस वंश प्रकाशिया, सतगुरु चरण के मूल ॥',
      ],
      pb: [
        'ਸਤਯਨਾਮ ਕੇ ਪਰਸ ਤੇ, ਮਿਟੇ ਸਕਲ ਭ੍ਰਮ ਸੂਲ ।',
        'ਬਿਆਲੀਸ ਵੰਸ਼ ਪ੍ਰਕਾਸ਼ਿਆ, ਸਤਗੁਰੂ ਚਰਨ ਕੇ ਮੂਲ ॥',
      ],
      en: [
        'Satyanaam ke paras te, mite sakal bhram sool.',
        'Bayaalis vansh prakaashiyaa, satguru charan ke mool.',
      ],
    },
    bhavarth: {
      hi: 'सत्यनाम के स्पर्श से समस्त संशय और दुख नष्ट हो जाते हैं; सतगुरु चरणों के आश्रय से वंश बयालीस की यह ज्ञान-ज्योति निरंतर प्रकाशित रहती है।',
      pb: 'ਸਤਯਨਾਮ ਦੇ ਸਪਰਸ਼ ਨਾਲ ਸਾਰੇ ਭਰਮ ਅਤੇ ਦੁੱਖ ਮਿਟ ਜਾਂਦੇ ਹਨ; ਸਤਗੁਰੂ ਚਰਨਾਂ ਦੇ ਆਸਰੇ ਵੰਸ਼ ਬਿਆਲੀ ਦੀ ਇਹ ਗਿਆਨ-ਜੋਤ ਸਦਾ ਪ੍ਰਕਾਸ਼ਮਾਨ ਰਹਿੰਦੀ ਹੈ।',
      en: 'Through the touch of Satyanaam, every doubt and sorrow dissolves; anchored at the feet of Satguru, the Vansh Bayalis flame shines eternally.',
    },
  },
  {
    id: 'vansh-sakhi-3',
    grantha: {
      hi: 'कबीर सागर · सत्ययुग से कलियुग वाणी',
      pb: 'ਕਬੀਰ ਸਾਗਰ · ਚਾਰੇ ਜੁੱਗ ਬਾਣੀ',
      en: 'Kabir Sagar · Four Yugas Testimony',
    },
    lines: {
      hi: [
        'सतयुग सतसुकृत कहे, त्रेता नाम मुनीन्द्र ।',
        'द्वापर करुणामय कहे, कलि में नाम कबीन्द्र ॥',
      ],
      pb: [
        'ਸਤਯੁਗ ਸਤਸੁਕ੍ਰਿਤ ਕਹੇ, ਤ੍ਰੇਤਾ ਨਾਮ ਮੁਨੀਂਦਰ ।',
        'ਦੁਆਪਰ ਕਰੁਣਾਮਯ ਕਹੇ, ਕਲਿ ਮੇਂ ਨਾਮ ਕਬੀਂਦਰ ॥',
      ],
      en: [
        'Satyug Satsukrit kahe, Treta naam Munindra.',
        'Dwapar Karunamay kahe, Kali men naam Kabindra.',
      ],
    },
    bhavarth: {
      hi: 'चारों युगों में एक ही परम सत्य स्वरूप सतगुरु ने भिन्न-भिन्न पावन नामों से प्रकट होकर जीवों को अमरलोक का मार्ग दर्शाया है।',
      pb: 'ਚਾਰੇ ਜੁੱਗਾਂ ਵਿੱਚ ਇੱਕ ਹੀ ਪਰਮ ਸਤਯ ਸਰੂਪ ਸਤਗੁਰੂ ਨੇ ਵੱਖ-ਵੱਖ ਪਾਵਨ ਨਾਮਾਂ ਨਾਲ ਪ੍ਰਗਟ ਹੋ ਕੇ ਜੀਵਾਂ ਨੂੰ ਅਮਰਲੋਕ ਦਾ ਮਾਰਗ ਦਿਖਾਇਆ ਹੈ।',
      en: 'Across all four cosmic ages, the one Supreme Satguru manifested under sacred names to guide awakened souls back to Amarlok.',
    },
  },
];

export const VANSH_BAYALIS_SECTIONS: VanshMahimaSection[] = [
  {
    id: 'sec-1-what-is',
    title: {
      hi: '१. वंश बयालीस क्या है?',
      pb: '੧. ਵੰਸ਼ ਬਿਆਲੀ ਕੀ ਹੈ?',
      en: '1. What is Vansh Bayalis?',
    },
    body: {
      hi: "'वंश बयालीस' का अर्थ है ४२ पीढ़ियों तक चलने वाली अखंड वंशावली। सतगुरु कबीर साहेब ने अपने परम शिष्य धनी धर्मदास साहेब जी और माता आमिनी देवी की अनन्य भक्ति से प्रसन्न होकर वरदान दिया था कि उनके कुल में ४२ पीढ़ियों तक सत्यनाम की ज्योति प्रज्वलित करने वाले वंशाचार्य अवतरित होंगे।",
      pb: "'ਵੰਸ਼ ਬਿਆਲੀ' ਦਾ ਅਰਥ ਹੈ ੪੨ ਪੀੜ੍ਹੀਆਂ ਤੱਕ ਚੱਲਣ ਵਾਲੀ ਅਖੰਡ ਵੰਸ਼ਾਵਲੀ। ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਨੇ ਆਪਣੇ ਪਰਮ ਸ਼ਿਸ਼ ਧਨੀ ਧਰਮਦਾਸ ਸਾਹੇਬ ਜੀ ਅਤੇ ਮਾਤਾ ਆਮਿਨੀ ਦੇਵੀ ਦੀ ਅਨਿੰਨ ਭਗਤੀ ਤੋਂ ਪ੍ਰਸੰਨ ਹੋ ਕੇ ਵਰਦਾਨ ਦਿੱਤਾ ਸੀ ਕਿ ਉਨ੍ਹਾਂ ਦੀ ਕੁੱਲ ਵਿੱਚ ੪੨ ਪੀੜ੍ਹੀਆਂ ਤੱਕ ਸਤਯਨਾਮ ਦੀ ਜੋਤ ਜਗਾਉਣ ਵਾਲੇ ਵੰਸ਼ਾਚਾਰੀਆ ਪ੍ਰਗਟ ਹੋਣਗੇ।",
      en: "'Vansh Bayalis' literally translates to a lineage of 42 generations. Pleased with the supreme devotion of Dhani Dharmadas Saheb Ji and Mata Amini Devi, Satguru Kabir Saheb blessed them that 42 successive Vanshacharyas would manifest in their lineage to keep the eternal flame of Satyanaam burning in the world.",
    },
  },
  {
    id: 'sec-2-manifestation',
    title: {
      hi: '२. वंशाचार्यों का दिव्य प्राकट्य',
      pb: '੨. ਵੰਸ਼ਾਚਾਰੀਆਂ ਦਾ ਦਿਵ੍ਯ ਪ੍ਰਕਾਸ਼',
      en: '2. Divine Manifestation of Vanshacharyas',
    },
    body: {
      hi: "इस पावन परंपरा के अनुसार, प्रत्येक वंशाचार्य का प्राकट्य किसी साधारण सांसारिक विधि से नहीं, बल्कि सतगुरु कबीर साहेब के आशीर्वाद (नारियल और पान के परवाना प्रसाद) से होता है। प्रत्येक वंशाचार्य के नाम के साथ 'नाम साहेब' जुड़ता है, जो सत्यनाम की अखंडता का प्रतीक है।",
      pb: "ਇਸ ਪਾਵਨ ਪਰੰਪਰਾ ਅਨੁਸਾਰ, ਹਰੇਕ ਵੰਸ਼ਾਚਾਰੀਆ ਦਾ ਪ੍ਰਕਾਸ਼ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦੇ ਆਸ਼ੀਰਵਾਦ (ਨਾਰੀਅਲ ਅਤੇ ਪਾਨ ਦੇ ਪਰਵਾਨਾ ਪ੍ਰਸ਼ਾਦ) ਸਦਕਾ ਹੁੰਦਾ ਹੈ। ਹਰੇਕ ਵੰਸ਼ਾਚਾਰੀਆ ਦੇ ਨਾਮ ਨਾਲ 'ਨਾਮ ਸਾਹੇਬ' ਜੁੜਦਾ ਹੈ, ਜੋ ਸਤਯਨਾਮ ਦੀ ਅਖੰਡਤਾ ਦਾ ਪ੍ਰਤੀਕ ਹੈ।",
      en: "According to sacred tradition, each Vanshacharya manifests through the divine blessing (coconut and betel leaf Parwana) of Satguru Kabir Saheb. Every Acharya carries the sacred title 'Naam Saheb', symbolizing the eternal Satyanaam.",
    },
  },
  {
    id: 'sec-3-preservation',
    title: {
      hi: '३. पंथ की मर्यादा और रक्षा',
      pb: '੩. ਪੰਥ ਦੀ ਮਰਿਆਦਾ ਅਤੇ ਰੱਖਿਆ',
      en: '3. Preservation of the Path',
    },
    body: {
      hi: "धर्मदास साहेब के परिवार के एक पुत्र (नारायणदास) द्वारा पंथ की मर्यादा से विमुख होने पर, सतगुरु कबीर साहेब ने द्वितीय पुत्र 'चूड़ामणि (मुक्तामणि) नाम साहेब' से वंश बयालीस की स्थापना की, ताकि काल (माया) के प्रभाव से जीवों को बचाया जा सके और चौका-आरती एवं सत्यनाम का मार्ग युगों तक सुरक्षित रहे।",
      pb: "ਧਨੀ ਧਰਮਦਾਸ ਸਾਹੇਬ ਦੇ ਪਰਿਵਾਰ ਵਿੱਚੋਂ ਸੱਚੇ ਮਾਰਗ ਦੀ ਰੱਖਿਆ ਲਈ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਨੇ ਸਪੁੱਤਰ 'ਚੂੜਾਮਣੀ (ਮੁਕਤਾਮਣੀ) ਨਾਮ ਸਾਹੇਬ' ਜੀ ਤੋਂ ਵੰਸ਼ ਬਿਆਲੀ ਦੀ ਨੀਂਹ ਰੱਖੀ, ਤਾਂ ਜੋ ਕਾਲ (ਮਾਇਆ) ਦੇ ਪ੍ਰਭਾਵ ਤੋਂ ਜੀਵਾਂ ਨੂੰ ਬਚਾਇਆ ਜਾ ਸਕੇ ਅਤੇ ਚੌਕਾ-ਆਰਤੀ ਤੇ ਸਤਯਨਾਮ ਦਾ ਮਾਰਗ ਸੁਰੱਖਿਅਤ ਰਹੇ।",
      en: "To protect the pure spiritual path from worldly distortions, Satguru Kabir Saheb initiated the Vansh Bayalis lineage through Dhani Dharmadas Ji's blessed son, Panth Shri Chudamani (Muktamani) Naam Saheb Ji, ensuring that the Satvik Chauka-Aarti and true devotion guide humanity for ages.",
    },
  },
  {
    id: 'sec-4-present-era',
    title: {
      hi: '४. वर्तमान कालखंड (दामाखेड़ा गद्दी)',
      pb: '੪. ਵਰਤਮਾਨ ਕਾਲਖੰਡ (ਦਾਮਾਖੇੜਾ ਗੱਦੀ)',
      en: '4. The Present Era (Damakheda Seat)',
    },
    body: {
      hi: 'वर्तमान में इस दिव्य ४२ वंश परंपरा के १५वें वंशाचार्य पंथ श्री हुजूर प्रकाशमुनि नाम साहेब जी एवं १६वें नवोदित वंशाचार्य युवराज श्री उदितमुनि नाम साहेब जी कबीर धर्मनगर दामाखेड़ा गद्दी से इस अटल परंपरा को आगे बढ़ा रहे हैं।',
      pb: 'ਵਰਤਮਾਨ ਸਮੇਂ ਇਸ ਦਿਵ੍ਯ ੪੨ ਵੰਸ਼ ਪਰੰਪਰਾ ਦੇ ੧੫ਵੇਂ ਵੰਸ਼ਾਚਾਰੀਆ ਪੰਥ ਸ੍ਰੀ ਹਜ਼ੂਰ ਪ੍ਰਕਾਸ਼ਮੁਨੀ ਨਾਮ ਸਾਹੇਬ ਜੀ ਅਤੇ ੧੬ਵੇਂ ਨਵੋਦਿਤ ਵੰਸ਼ਾਚਾਰੀਆ ਯੁਵਰਾਜ ਸ੍ਰੀ ਉਦਿਤਮੁਨੀ ਨਾਮ ਸਾਹੇਬ ਜੀ ਕਬੀਰ ਧਰਮਨਗਰ ਦਾਮਾਖੇੜਾ ਗੱਦੀ ਤੋਂ ਇਸ ਅਟੱਲ ਪਰੰਪਰਾ ਨੂੰ ਅੱਗੇ ਵਧਾ ਰਹੇ ਹਨ।',
      en: 'Today, the 15th Vanshacharya, Panth Shri Huzoor Prakashmuni Naam Saheb Ji, and the 16th Vanshacharya, Yuvraj Shri Uditmuni Naam Saheb Ji, carry forward this eternal 42-generation legacy from Kabir Dharmanagar, Damakheda.',
    },
  },
];

export const ADI_ACHARYA_DHARMADAS = {
  id: 'adi-acharya-dharmadas',
  name: {
    hi: 'आदि आचार्य: धनी धर्मदास साहेब जी एवं माता आमिनी देवी',
    pb: 'ਆਦਿ ਆਚਾਰੀਆ: ਧਨੀ ਧਰਮਦਾਸ ਸਾਹੇਬ ਜੀ ਅਤੇ ਮਾਤਾ ਆਮਿਨੀ ਦੇਵੀ',
    en: 'Adi Acharya: Dhani Dharmadas Saheb Ji & Mata Amini Devi',
  },
  role: {
    hi: 'आदि गद्दीपति · कबीर सागर संवाददाता · वंश बयालीस के मूल आधार',
    pb: 'ਆਦਿ ਗੱਦੀਪਤੀ · ਕਬੀਰ ਸਾਗਰ ਸੰਵਾਦਦਾਤਾ · ਵੰਸ਼ ਬਿਆਲੀ ਦੇ ਮੂਲ ਆਧਾਰ',
    en: 'Adi Gaddipati & Root Foundation of Vansh Bayalis',
  },
  desc: {
    hi: "सतगुरु कबीर साहेब के अनन्य शिष्य, वंश बयालीस परंपरा के आदि गद्दीपति तथा पावन ग्रंथ 'कबीर सागर' व 'अनुराग सागर' के प्रमुख संवाददाता। आपने बांधवगढ़ (मध्य प्रदेश) से सत्यभक्ति, सात्विक जीवन और चौका-आरती परंपरा का प्रथम प्रसार किया।",
    pb: "ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦੇ ਅਨਿੰਨ ਸ਼ਿਸ਼, ਵੰਸ਼ ਬਿਆਲੀ ਪਰੰਪਰਾ ਦੇ ਆਦਿ ਗੱਦੀਪਤੀ ਅਤੇ ਪਾਵਨ ਗ੍ਰੰਥ 'ਕਬੀਰ ਸਾਗਰ' ਤੇ 'ਅਨੁਰਾਗ ਸਾਗਰ' ਦੇ ਪ੍ਰਮੁੱਖ ਸੰਵਾਦਦਾਤਾ। ਆਪ ਜੀ ਨੇ ਬਾਂਧਵਗੜ੍ਹ (ਮੱਧ ਪ੍ਰਦੇਸ਼) ਤੋਂ ਸੱਚੀ ਭਗਤੀ, ਸਾਤਵਿਕ ਜੀਵਨ ਅਤੇ ਚੌਕਾ-ਆਰਤੀ ਪਰੰਪਰਾ ਦਾ ਪਹਿਲਾ ਪ੍ਰਸਾਰ ਕੀਤਾ।",
    en: "Supreme disciple of Satguru Kabir Saheb, Adi Gaddipati of the Vansh Bayalis tradition, and principal interlocutor of 'Kabir Sagar' and 'Anurag Sagar'. He initiated the spread of true devotion, satvik conduct, and Chouka-Aarti from Bandhavgarh.",
  },
};

export const VANSH_1_TO_16: VanshAcharyaEntry[] = [
  {
    id: '40_acharya_parampara_0_1',
    vanshNumber: 1,
    orderNumber: 1,
    numLabel: { hi: '१', pb: '੧', en: '1' },
    title: {
      hi: '१. प्रथम वंशाचार्य: पंथ श्री चूड़ामणि (मुक्तामणि) नाम साहेब जी',
      pb: '੧. ਪਹਿਲੇ ਵੰਸ਼ਾਚਾਰੀਆ: ਪੰਥ ਸ੍ਰੀ ਚੂੜਾਮਣੀ (ਮੁਕਤਾਮਣੀ) ਨਾਮ ਸਾਹੇਬ ਜੀ',
      en: '1. 1st Vanshacharya: Panth Shri Chudamani (Muktamani) Naam Saheb Ji',
    },
    role: { hi: 'प्रथम वंशाचार्य', pb: 'ਪਹਿਲੇ ਵੰਸ਼ਾਚਾਰੀਆ', en: '1st Vanshacharya' },
    seat: { hi: 'बांधवगढ़ गद्दी', pb: 'ਬਾਂਧਵਗੜ੍ਹ ਗੱਦੀ', en: 'Bandhavgarh Gaddi' },
    desc: {
      hi: 'धनी धर्मदास साहेब जी और माता आमिनी देवी के सुपुत्र तथा सतगुरु कबीर साहेब के पावन परवाना से प्रकट प्रथम वंशाचार्य। आपने बांधवगढ़ में कबीर पंथ की अटल ध्वजा फहराई।',
      pb: 'ਧਨੀ ਧਰਮਦਾਸ ਸਾਹੇਬ ਜੀ ਅਤੇ ਮਾਤਾ ਆਮਿਨੀ ਦੇਵੀ ਦੇ ਸਪੁੱਤਰ ਅਤੇ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦੇ ਪਾਵਨ ਪਰਵਾਨੇ ਨਾਲ ਪ੍ਰਗਟ ਹੋਏ ਪਹਿਲੇ ਵੰਸ਼ਾਚਾਰੀਆ। ਆਪ ਜੀ ਨੇ ਬਾਂਧਵਗੜ੍ਹ ਵਿਖੇ ਪੰਥ ਦਾ ਝੰਡਾ ਲਹਿਰਾਇਆ।',
      en: 'Blessed son of Dhani Dharmadas Saheb Ji and Mata Amini Devi, manifested by Satguru Kabir Saheb’s Parwana as the first Vanshacharya at Bandhavgarh.',
    },
  },
  {
    id: '40_acharya_parampara_0_2',
    vanshNumber: 2,
    orderNumber: 2,
    numLabel: { hi: '२', pb: '੨', en: '2' },
    title: {
      hi: '२. द्वितीय वंशाचार्य: पंथ श्री सुदर्शन नाम साहेब जी',
      pb: '੨. ਦੂਜੇ ਵੰਸ਼ਾਚਾਰੀਆ: ਪੰਥ ਸ੍ਰੀ ਸੁਦਰਸ਼ਨ ਨਾਮ ਸਾਹੇਬ ਜੀ',
      en: '2. 2nd Vanshacharya: Panth Shri Sudarshan Naam Saheb Ji',
    },
    role: { hi: 'द्वितीय वंशाचार्य', pb: 'ਦੂਜੇ ਵੰਸ਼ਾਚਾਰੀਆ', en: '2nd Vanshacharya' },
    seat: { hi: 'बांधवगढ़ परंपरा', pb: 'ਬਾਂਧਵਗੜ੍ਹ ਪਰੰਪਰਾ', en: 'Bandhavgarh Lineage' },
    desc: {
      hi: 'द्वितीय वंशाचार्य जिन्होंने सत्यनाम के अमर सिद्धांतों व सात्विक चौका-आरती मर्यादा का विभिन्न प्रदेशों में अद्भुत प्रचार किया और अनेक जीवों को सन्मार्ग दिखाया।',
      pb: 'ਦੂਜੇ ਵੰਸ਼ਾਚਾਰੀਆ ਜਿਨ੍ਹਾਂ ਨੇ ਸਤਯਨਾਮ ਦੇ ਅਮਰ ਸਿਧਾਂਤਾਂ ਅਤੇ ਸਾਤਵਿਕ ਚੌਕਾ-ਆਰਤੀ ਮਰਿਆਦਾ ਦਾ ਦੂਰ-ਦੂਰ ਤੱਕ ਪ੍ਰਚਾਰ ਕੀਤਾ।',
      en: 'The second Vanshacharya who propagated the eternal principles of Satyanaam and guided countless seekers onto the truthful path.',
    },
  },
  {
    id: '40_acharya_parampara_0_3',
    vanshNumber: 3,
    orderNumber: 3,
    numLabel: { hi: '३', pb: '੩', en: '3' },
    title: {
      hi: '३. तृतीय वंशाचार्य: पंथ श्री कुलपति नाम साहेब जी',
      pb: '੩. ਤੀਜੇ ਵੰਸ਼ਾਚਾਰੀਆ: ਪੰਥ ਸ੍ਰੀ ਕੁਲਪਤੀ ਨਾਮ ਸਾਹੇਬ ਜੀ',
      en: '3. 3rd Vanshacharya: Panth Shri Kulpati Naam Saheb Ji',
    },
    role: { hi: 'तृतीय वंशाचार्य', pb: 'ਤੀਜੇ ਵੰਸ਼ਾਚਾਰੀਆ', en: '3rd Vanshacharya' },
    seat: { hi: 'कुदुरमाल / प्राचीन गद्दी', pb: 'ਕੁਦੁਰਮਾਲ / ਪ੍ਰਾਚੀਨ ਗੱਦੀ', en: 'Kudurmal / Early Seat' },
    desc: {
      hi: 'तृतीय वंशाचार्य जिन्होंने भक्ति मार्ग, सात्विक अनुशासन और सतगुरु महिमा की मर्यादा को सुदृढ़ किया।',
      pb: 'ਤੀਜੇ ਵੰਸ਼ਾਚਾਰੀਆ ਜਿਨ੍ਹਾਂ ਨੇ ਭਗਤੀ ਮਾਰਗ, ਸਾਤਵਿਕ ਅਨੁਸ਼ਾਸਨ ਅਤੇ ਸਤਗੁਰੂ ਮਹਿਮਾ ਨੂੰ ਮਜ਼ਬੂਤ ਕੀਤਾ।',
      en: 'The third Vanshacharya who strengthened devotional discipline, ethical conduct, and the glory of Satguru teachings.',
    },
  },
  {
    id: '40_acharya_parampara_0_4',
    vanshNumber: 4,
    orderNumber: 4,
    numLabel: { hi: '४', pb: '੪', en: '4' },
    title: {
      hi: '४. चतुर्थ वंशाचार्य: पंथ श्री प्रमोदगुरु (बालापीर) नाम साहेब जी',
      pb: '੪. ਚੌਥੇ ਵੰਸ਼ਾਚਾਰੀਆ: ਪੰਥ ਸ੍ਰੀ ਪ੍ਰਮੋਦਗੁਰੂ (ਬਾਲਾਪੀਰ) ਨਾਮ ਸਾਹੇਬ ਜੀ',
      en: '4. 4th Vanshacharya: Panth Shri Pramodguru (Balapir) Naam Saheb Ji',
    },
    role: { hi: 'चतुर्थ वंशाचार्य', pb: 'ਚੌਥੇ ਵੰਸ਼ਾਚਾਰੀਆ', en: '4th Vanshacharya' },
    seat: { hi: 'मंडला क्षेत्र', pb: 'ਮੰਡਲਾ ਖੇਤਰ', en: 'Mandla Region' },
    desc: {
      hi: 'चतुर्थ वंशाचार्य जिन्होंने ज्ञान के प्रकाश से अज्ञानता और पाखंड के अंधकार को मिटाया तथा मंडला एवं मध्य भारत में पंथ का विस्तार किया।',
      pb: 'ਚੌਥੇ ਵੰਸ਼ਾਚਾਰੀਆ ਜਿਨ੍ਹਾਂ ਨੇ ਗਿਆਨ ਦੇ ਪ੍ਰਕਾਸ਼ ਨਾਲ ਅਗਿਆਨਤਾ ਦਾ ਹਨੇਰਾ ਮਿਟਾਇਆ ਅਤੇ ਮੰਡਲਾ ਖੇਤਰ ਵਿੱਚ ਪੰਥ ਦਾ ਵਿਸਤਾਰ ਕੀਤਾ।',
      en: 'Fourth Vanshacharya who dispelled ignorance with spiritual wisdom and expanded the Panth across the Mandla region.',
    },
  },
  {
    id: '40_acharya_parampara_0_5',
    vanshNumber: 5,
    orderNumber: 5,
    numLabel: { hi: '५', pb: '੫', en: '5' },
    title: {
      hi: '५. पंचम वंशाचार्य: पंथ श्री केवल नाम साहेब जी',
      pb: '੫. ਪੰਜਵੇਂ ਵੰਸ਼ਾਚਾਰੀਆ: ਪੰਥ ਸ੍ਰੀ ਕੇਵਲ ਨਾਮ ਸਾਹੇਬ ਜੀ',
      en: '5. 5th Vanshacharya: Panth Shri Kewal Naam Saheb Ji',
    },
    role: { hi: 'पंचम वंशाचार्य', pb: 'ਪੰਜਵੇਂ ਵੰਸ਼ਾਚਾਰੀਆ', en: '5th Vanshacharya' },
    seat: { hi: 'कवर्धा पूर्व परंपरा', pb: 'ਕਵਰਧਾ ਪੂਰਵ ਪਰੰਪਰਾ', en: 'Pre-Kawardha Lineage' },
    desc: {
      hi: 'पंचम वंशाचार्य जिन्होंने केवल एक सत्यनाम के आधार और निराकार भक्ति की पावन परंपरा को अखंड बनाए रखा।',
      pb: 'ਪੰਜਵੇਂ ਵੰਸ਼ਾਚਾਰੀਆ ਜਿਨ੍ਹਾਂ ਨੇ ਕੇਵਲ ਇੱਕ ਸਤਯਨਾਮ ਦੇ ਆਸਰੇ ਅਤੇ ਨਿਰੰਕਾਰੀ ਭਗਤੀ ਦੀ ਪਾਵਨ ਪਰੰਪਰਾ ਨੂੰ ਅਖੰਡ ਰੱਖਿਆ।',
      en: 'Fifth Vanshacharya who preserved undivided devotion centered solely on Satyanaam.',
    },
  },
  {
    id: '40_acharya_parampara_0_6',
    vanshNumber: 6,
    orderNumber: 6,
    numLabel: { hi: '६', pb: '੬', en: '6' },
    title: {
      hi: '६. षष्ठ वंशाचार्य: पंथ श्री अमोल नाम साहेब जी',
      pb: '੬. ਛੇਵੇਂ ਵੰਸ਼ਾਚਾਰੀਆ: ਪੰਥ ਸ੍ਰੀ ਅਮੋਲ ਨਾਮ ਸਾਹੇਬ ਜੀ',
      en: '6. 6th Vanshacharya: Panth Shri Amol Naam Saheb Ji',
    },
    role: { hi: 'षष्ठ वंशाचार्य', pb: 'ਛੇਵੇਂ ਵੰਸ਼ਾਚਾਰੀਆ', en: '6th Vanshacharya' },
    seat: { hi: 'कबीर पंथ आचार्य गद्दी', pb: 'ਕਬੀਰ ਪੰਥ ਆਚਾਰੀਆ ਗੱਦੀ', en: 'Kabir Panth Gaddi' },
    desc: {
      hi: 'षष्ठ वंशाचार्य जिन्होंने नाम की अमोलक महिमा और साधु-संगति की मर्यादा का जनमानस में व्यापक प्रसार किया।',
      pb: 'ਛੇਵੇਂ ਵੰਸ਼ਾਚਾਰੀਆ ਜਿਨ੍ਹਾਂ ਨੇ ਸਤਯਨਾਮ ਦੀ ਅਮੋਲਕ ਮਹਿਮਾ ਅਤੇ ਸਾਧੂ-ਸੰਗਤ ਦੀ ਮਰਿਆਦਾ ਦਾ ਵਿਆਪਕ ਪ੍ਰਚਾਰ ਕੀਤਾ।',
      en: 'Sixth Vanshacharya who spread the priceless glory of Satyanaam and virtuous fellowship among devotees.',
    },
  },
  {
    id: '40_acharya_parampara_0_7',
    vanshNumber: 7,
    orderNumber: 7,
    numLabel: { hi: '७', pb: '੭', en: '7' },
    title: {
      hi: '७. सप्तम वंशाचार्य: पंथ श्री सुरति सनेही नाम साहेब जी',
      pb: '੭. ਸੱਤਵੇਂ ਵੰਸ਼ਾਚਾਰੀਆ: ਪੰਥ ਸ੍ਰੀ ਸੁਰਤਿ ਸਨੇਹੀ ਨਾਮ ਸਾਹੇਬ ਜੀ',
      en: '7. 7th Vanshacharya: Panth Shri Surati Sanehi Naam Saheb Ji',
    },
    role: { hi: 'सप्तम वंशाचार्य', pb: 'ਸੱਤਵੇਂ ਵੰਸ਼ਾਚਾਰੀਆ', en: '7th Vanshacharya' },
    seat: { hi: 'सूरत-शब्द योग धारा', pb: 'ਸੁਰਤਿ-ਸ਼ਬਦ ਯੋਗ ਧਾਰਾ', en: 'Surati-Shabd Stream' },
    desc: {
      hi: 'सप्तम वंशाचार्य जिन्होंने सूरत-शब्द योग और सतगुरु चरणों के प्रति निष्काम प्रेम की धारा को प्रबल किया।',
      pb: 'ਸੱਤਵੇਂ ਵੰਸ਼ਾਚਾਰੀਆ ਜਿਨ੍ਹਾਂ ਨੇ ਸੁਰਤਿ-ਸ਼ਬਦ ਯੋਗ ਅਤੇ ਸਤਗੁਰੂ ਚਰਨਾਂ ਪ੍ਰਤੀ ਨਿਸ਼ਕਾਮ ਪ੍ਰੇਮ ਦੀ ਧਾਰਾ ਨੂੰ ਪ੍ਰਬਲ ਕੀਤਾ।',
      en: 'Seventh Vanshacharya who deepened the inner practice of Surati-Shabd Yoga and selfless love for the Satguru.',
    },
  },
  {
    id: '40_acharya_parampara_0_8',
    vanshNumber: 8,
    orderNumber: 8,
    numLabel: { hi: '८', pb: '੮', en: '8' },
    title: {
      hi: '८. अष्टम वंशाचार्य: पंथ श्री हक़ (हक्का) नाम साहेब जी',
      pb: '੮. ਅੱਠਵੇਂ ਵੰਸ਼ਾਚਾਰੀਆ: ਪੰਥ ਸ੍ਰੀ ਹੱਕ (ਹੱਕਾ) ਨਾਮ ਸਾਹੇਬ ਜੀ',
      en: '8. 8th Vanshacharya: Panth Shri Haq (Hakka) Naam Saheb Ji',
    },
    role: { hi: 'अष्टम वंशाचार्य', pb: 'ਅੱਠਵੇਂ ਵੰਸ਼ਾਚਾਰੀਆ', en: '8th Vanshacharya' },
    seat: { hi: 'कवर्धा गद्दी', pb: 'ਕਵਰਧਾ ਗੱਦੀ', en: 'Kawardha Gaddi' },
    desc: {
      hi: 'अष्टम वंशाचार्य एवं कवर्धा गद्दी से जुड़े प्रमुख आचार्य, जिन्होंने सत्य और न्यायपूर्ण सात्विक जीवन का आदर्श स्थापित किया।',
      pb: 'ਅੱਠਵੇਂ ਵੰਸ਼ਾਚਾਰੀਆ ਅਤੇ ਕਵਰਧਾ ਗੱਦੀ ਨਾਲ ਜੁੜੇ ਪ੍ਰਮੁੱਖ ਆਚਾਰੀਆ, ਜਿਨ੍ਹਾਂ ਨੇ ਸੱਚ ਅਤੇ ਸਾਤਵਿਕ ਜੀਵਨ ਦਾ ਆਦਰਸ਼ ਸਥਾਪਿਤ ਕੀਤਾ।',
      en: 'Eighth Vanshacharya prominently associated with the Kawardha seat, upholding truth and pure ethical living.',
    },
  },
  {
    id: '40_acharya_parampara_0_9',
    vanshNumber: 9,
    orderNumber: 9,
    numLabel: { hi: '९', pb: '੯', en: '9' },
    title: {
      hi: '९. नवम वंशाचार्य: पंथ श्री पाक नाम साहेब जी',
      pb: '੯. ਨੌਵੇਂ ਵੰਸ਼ਾਚਾਰੀਆ: ਪੰਥ ਸ੍ਰੀ ਪਾਕ ਨਾਮ ਸਾਹੇਬ ਜੀ',
      en: '9. 9th Vanshacharya: Panth Shri Paak Naam Saheb Ji',
    },
    role: { hi: 'नवम वंशाचार्य', pb: 'ਨੌਵੇਂ ਵੰਸ਼ਾਚਾਰੀਆ', en: '9th Vanshacharya' },
    seat: { hi: 'कवर्धा परंपरा', pb: 'ਕਵਰਧਾ ਪਰੰਪਰਾ', en: 'Kawardha Tradition' },
    desc: {
      hi: 'नवम वंशाचार्य जिन्होंने पवित्रता, शुद्ध आचरण एवं रहतनामा के नियमों की पालना पर विशेष बल दिया।',
      pb: 'ਨੌਵੇਂ ਵੰਸ਼ਾਚਾਰੀਆ ਜਿਨ੍ਹਾਂ ਨੇ ਪਵਿੱਤਰਤਾ, ਸ਼ੁੱਧ ਆਚਰਣ ਅਤੇ ਰਹਿਤਨਾਮਾ ਦੇ ਨਿਯਮਾਂ ਦੀ ਪਾਲਣਾ ਉੱਤੇ ਵਿਸ਼ੇਸ਼ ਬਲ ਦਿੱਤਾ।',
      en: 'Ninth Vanshacharya known for emphasizing purity of heart, character, and strict adherence to Rehatnama discipline.',
    },
  },
  {
    id: '40_acharya_parampara_0_10',
    vanshNumber: 10,
    orderNumber: 10,
    numLabel: { hi: '१०', pb: '੧੦', en: '10' },
    title: {
      hi: '१०. दशम वंशाचार्य: पंथ श्री प्रगट नाम साहेब जी',
      pb: '੧੦. ਦਸਵੇਂ ਵੰਸ਼ਾਚਾਰੀਆ: ਪੰਥ ਸ੍ਰੀ ਪ੍ਰਗਟ ਨਾਮ ਸਾਹੇਬ ਜੀ',
      en: '10. 10th Vanshacharya: Panth Shri Pragat Naam Saheb Ji',
    },
    role: { hi: 'दशम वंशाचार्य', pb: 'ਦਸਵੇਂ ਵੰਸ਼ਾਚਾਰੀਆ', en: '10th Vanshacharya' },
    seat: { hi: 'कवर्धा परंपरा', pb: 'ਕਵਰਧਾ ਪਰੰਪਰਾ', en: 'Kawardha Tradition' },
    desc: {
      hi: 'दशम वंशाचार्य जिन्होंने घट-घट में प्रगट सत्यनाम की अनुभूति और सत्संग परंपरा को जन-जन तक पहुँचाया।',
      pb: 'ਦਸਵੇਂ ਵੰਸ਼ਾਚਾਰੀਆ ਜਿਨ੍ਹਾਂ ਨੇ ਘਟ-ਘਟ ਵਿੱਚ ਪ੍ਰਗਟ ਸਤਯਨਾਮ ਦੀ ਅਨੁਭੂਤੀ ਅਤੇ ਸਤਿਸੰਗ ਪਰੰਪਰਾ ਨੂੰ ਲੋਕਾਂ ਤੱਕ ਪਹੁੰਚਾਇਆ।',
      en: 'Tenth Vanshacharya who illuminated the realization of the immanent Satyanaam and expanded community satsang.',
    },
  },
  {
    id: '40_acharya_parampara_0_11',
    vanshNumber: 11,
    orderNumber: 11,
    numLabel: { hi: '११', pb: '੧੧', en: '11' },
    title: {
      hi: '११. एकादश वंशाचार्य: पंथ श्री धीरज नाम साहेब जी',
      pb: '੧੧. ਗਿਆਰਵੇਂ ਵੰਸ਼ਾਚਾਰੀਆ: ਪੰਥ ਸ੍ਰੀ ਧੀਰਜ ਨਾਮ ਸਾਹੇਬ ਜੀ',
      en: '11. 11th Vanshacharya: Panth Shri Dheeraj Naam Saheb Ji',
    },
    role: { hi: 'एकादश वंशाचार्य', pb: 'ਗਿਆਰਵੇਂ ਵੰਸ਼ਾਚਾਰੀਆ', en: '11th Vanshacharya' },
    seat: { hi: 'कवर्धा गद्दी', pb: 'ਕਵਰਧਾ ਗੱਦੀ', en: 'Kawardha Gaddi' },
    desc: {
      hi: 'एकादश वंशाचार्य जिन्होंने धैर्य, संतोष और समभाव के सद्गुणों द्वारा साधकों का मार्गदर्शन किया।',
      pb: 'ਗਿਆਰਵੇਂ ਵੰਸ਼ਾਚਾਰੀਆ ਜਿਨ੍ਹਾਂ ਨੇ ਧੀਰਜ, ਸੰਤੋਖ ਅਤੇ ਸਮਭਾਵ ਦੇ ਸਦਗੁਣਾਂ ਰਾਹੀਂ ਸਾਧਕਾਂ ਦਾ ਮਾਰਗਦਰਸ਼ਨ ਕੀਤਾ।',
      en: 'Eleventh Vanshacharya who exemplified patience, contentment, and equanimity for all seekers.',
    },
  },
  {
    id: '40_acharya_parampara_0_12',
    vanshNumber: 12,
    orderNumber: 12,
    numLabel: { hi: '१२', pb: '੧੨', en: '12' },
    title: {
      hi: '१२. द्वादश वंशाचार्य: पंथ श्री उग्र नाम साहेब जी',
      pb: '੧੨. ਬਾਰ੍ਹਵੇਂ ਵੰਸ਼ਾਚਾਰੀਆ: ਪੰਥ ਸ੍ਰੀ ਉਗਰ ਨਾਮ ਸਾਹੇਬ ਜੀ',
      en: '12. 12th Vanshacharya: Panth Shri Ugra Naam Saheb Ji',
    },
    role: { hi: 'द्वादश वंशाचार्य · दामाखेड़ा संस्थापक', pb: 'ਬਾਰ੍ਹਵੇਂ ਵੰਸ਼ਾਚਾਰੀਆ · ਦਾਮਾਖੇੜਾ ਸੰਸਥਾਪਕ', en: '12th Vanshacharya · Damakheda Founder' },
    seat: { hi: 'कबीर धर्मनगर, दामाखेड़ा (सन् १९०३)', pb: 'ਕਬੀਰ ਧਰਮਨਗਰ, ਦਾਮਾਖੇੜਾ (੧੯੦੩)', en: 'Kabir Dharmanagar, Damakheda (1903)' },
    desc: {
      hi: "सन् १९०३ में 'कबीर धर्मनगर, दामाखेड़ा' (छत्तीसगढ़) की वर्तमान पावन मुख्य गद्दी के संस्थापक द्वादश वंशाचार्य, जहाँ से आज समूचे विश्व में वंश बयालीस की अखंड ज्योति प्रकाशित है।",
      pb: "ਸੰਨ ੧੯੦੩ ਵਿੱਚ 'ਕਬੀਰ ਧਰਮਨਗਰ, ਦਾਮਾਖੇੜਾ' (ਛੱਤੀਸਗੜ੍ਹ) ਦੀ ਪਾਵਨ ਮੁੱਖ ਗੱਦੀ ਦੇ ਸੰਸਥਾਪਕ ਬਾਰ੍ਹਵੇਂ ਵੰਸ਼ਾਚਾਰੀਆ, ਜਿੱਥੋਂ ਅੱਜ ਸਾਰੇ ਸੰਸਾਰ ਵਿੱਚ ਵੰਸ਼ ਬਿਆਲੀ ਦੀ ਜੋਤ ਪ੍ਰਕਾਸ਼ਮਾਨ ਹੈ।",
      en: "Twelfth Vanshacharya who in 1903 CE established the sacred seat at 'Kabir Dharmanagar, Damakheda' (Chhattisgarh), which radiates the flame of Satyanaam worldwide.",
    },
  },
  {
    id: '40_acharya_parampara_0_13',
    vanshNumber: 13,
    orderNumber: 13,
    numLabel: { hi: '१३', pb: '੧੩', en: '13' },
    title: {
      hi: '१३. त्रयोदश वंशाचार्य: पंथ श्री दया नाम साहेब जी',
      pb: '੧੩. ਤੇਰ੍ਹਵੇਂ ਵੰਸ਼ਾਚਾਰੀਆ: ਪੰਥ ਸ੍ਰੀ ਦਇਆ ਨਾਮ ਸਾਹੇਬ ਜੀ',
      en: '13. 13th Vanshacharya: Panth Shri Daya Naam Saheb Ji',
    },
    role: { hi: 'त्रयोदश वंशाचार्य', pb: 'ਤੇਰ੍ਹਵੇਂ ਵੰਸ਼ਾਚਾਰੀਆ', en: '13th Vanshacharya' },
    seat: { hi: 'कबीर धर्मनगर, दामाखेड़ा', pb: 'ਕਬੀਰ ਧਰਮਨਗਰ, ਦਾਮਾਖੇੜਾ', en: 'Kabir Dharmanagar, Damakheda' },
    desc: {
      hi: 'त्रयोदश वंशाचार्य जिन्होंने प्राणिमात्र के प्रति दया, जीव-अहिंसा और दामाखेड़ा आश्रम सेवा परंपरा को सुदृढ़ किया।',
      pb: 'ਤੇਰ੍ਹਵੇਂ ਵੰਸ਼ਾਚਾਰੀਆ ਜਿਨ੍ਹਾਂ ਨੇ ਹਰ ਜੀਵ ਪ੍ਰਤੀ ਦਇਆ, ਅਹਿੰਸਾ ਅਤੇ ਦਾਮਾਖੇੜਾ ਆਸ਼ਰਮ ਦੀ ਸੇਵਾ ਪਰੰਪਰਾ ਨੂੰ ਮਜ਼ਬੂਤ ਕੀਤਾ।',
      en: 'Thirteenth Vanshacharya who nurtured universal compassion, ahimsa, and selfless service at Damakheda.',
    },
  },
  {
    id: '40_acharya_parampara_0_14',
    vanshNumber: 14,
    orderNumber: 14,
    numLabel: { hi: '१४', pb: '੧੪', en: '14' },
    title: {
      hi: '१४. चतुर्दश वंशाचार्य: पंथ श्री गृन्धमुनि नाम साहेब जी',
      pb: '੧੪. ਚੌਦਵੇਂ ਵੰਸ਼ਾਚਾਰੀਆ: ਪੰਥ ਸ੍ਰੀ ਗ੍ਰਿੰਧਮੁਨੀ ਨਾਮ ਸਾਹੇਬ ਜੀ',
      en: '14. 14th Vanshacharya: Panth Shri Grindhmuni Naam Saheb Ji',
    },
    role: { hi: 'चतुर्दश वंशाचार्य', pb: 'ਚੌਦਵੇਂ ਵੰਸ਼ਾਚਾਰੀਆ', en: '14th Vanshacharya' },
    seat: { hi: 'कबीर धर्मनगर, दामाखेड़ा', pb: 'ਕਬੀਰ ਧਰਮਨਗਰ, ਦਾਮਾਖੇੜਾ', en: 'Kabir Dharmanagar, Damakheda' },
    desc: {
      hi: 'चतुर्दश वंशाचार्य जिन्होंने ग्रंथ-संकलन, पावन वाणी प्रकाशन और आधुनिक युग में कबीर पंथ की संगठित संस्थापना को नया विस्तार दिया।',
      pb: 'ਚੌਦਵੇਂ ਵੰਸ਼ਾਚਾਰੀਆ ਜਿਨ੍ਹਾਂ ਨੇ ਗ੍ਰੰਥ-ਸੰਕਲਨ, ਪਾਵਨ ਬਾਣੀ ਪ੍ਰਕਾਸ਼ਨ ਅਤੇ ਆਧੁਨਿਕ ਯੁੱਗ ਵਿੱਚ ਕਬੀਰ ਪੰਥ ਦੇ ਪ੍ਰਸਾਰ ਨੂੰ ਨਵਾਂ ਵਿਸਤਾਰ ਦਿੱਤਾ।',
      en: 'Fourteenth Vanshacharya who championed scripture preservation, publishing, and organized global outreach of Kabir Panth.',
    },
  },
  {
    id: '40_acharya_parampara_0_15',
    vanshNumber: 15,
    orderNumber: 15,
    numLabel: { hi: '१५', pb: '੧੫', en: '15' },
    title: {
      hi: '१५. पंचदश वंशाचार्य: पंथ श्री हुजूर १०८ प्रकाशमुनि नाम साहेब जी',
      pb: '੧੫. ਪੰਦਰਵੇਂ ਵੰਸ਼ਾਚਾਰੀਆ: ਪੰਥ ਸ੍ਰੀ ਹਜ਼ੂਰ ੧੦੮ ਪ੍ਰਕਾਸ਼ਮੁਨੀ ਨਾਮ ਸਾਹੇਬ ਜੀ',
      en: '15. 15th Vanshacharya: Panth Shri Huzoor 108 Prakashmuni Naam Saheb Ji',
    },
    role: { hi: 'वर्तमान गद्दीनशीन आचार्य', pb: 'ਵਰਤਮਾਨ ਗੱਦੀਨਸ਼ੀਨ ਆਚਾਰੀਆ', en: 'Present Reigning Acharya' },
    seat: { hi: 'कबीर धर्मनगर, दामाखेड़ा', pb: 'ਕਬੀਰ ਧਰਮਨਗਰ, ਦਾਮਾਖੇੜਾ', en: 'Kabir Dharmanagar, Damakheda' },
    desc: {
      hi: 'कबीर धर्मनगर दामाखेड़ा की पावन गद्दी के वर्तमान पूज्य १५वें वंशाचार्य। आपके पावन मार्गदर्शन में विश्वभर में सत्यनाम प्रचार, नशामुक्ति, पर्यावरण व जीव-कल्याण के महान कार्य संचालित हो रहे हैं।',
      pb: 'ਕਬੀਰ ਧਰਮਨਗਰ ਦਾਮਾਖੇੜਾ ਦੀ ਪਾਵਨ ਗੱਦੀ ਦੇ ਵਰਤਮਾਨ ਪੂਜਨੀਕ ੧੫ਵੇਂ ਵੰਸ਼ਾਚਾਰੀਆ। ਆਪ ਜੀ ਦੀ ਅਗਵਾਈ ਹੇਠ ਵਿਸ਼ਵ ਭਰ ਵਿੱਚ ਸਤਯਨਾਮ ਪ੍ਰਚਾਰ, ਨਸ਼ਾ-ਮੁਕਤੀ, ਵਾਤਾਵਰਣ ਅਤੇ ਜੀਵ ਭਲਾਈ ਦੇ ਕਾਰਜ ਚੱਲ ਰਹੇ ਹਨ।',
      en: 'Present revered 15th Vanshacharya at Kabir Dharmanagar, Damakheda, leading global Satyanaam outreach, de-addiction, environmental care, and human welfare.',
    },
  },
  {
    id: '40_acharya_parampara_0_16',
    vanshNumber: 16,
    orderNumber: 16,
    numLabel: { hi: '१६', pb: '੧੬', en: '16' },
    title: {
      hi: '१६. षोडश वंशाचार्य: पंथ श्री हुजूर उदितमुनि नाम साहेब जी',
      pb: '੧੬. ਸੋਲ੍ਹਵੇਂ ਵੰਸ਼ਾਚਾਰੀਆ: ਪੰਥ ਸ੍ਰੀ ਹਜ਼ੂਰ ਉਦਿਤਮੁਨੀ ਨਾਮ ਸਾਹੇਬ ਜੀ',
      en: '16. 16th Vanshacharya: Panth Shri Huzoor Uditmuni Naam Saheb Ji',
    },
    role: { hi: 'नवोदित वंशाचार्य (युवराज साहेब)', pb: 'ਨਵੋਦਿਤ ਵੰਸ਼ਾਚਾਰੀਆ (ਯੁਵਰਾਜ ਸਾਹੇਬ)', en: '16th Vanshacharya (Yuvraj Saheb)' },
    seat: { hi: 'कबीर धर्मनगर, दामाखेड़ा', pb: 'ਕਬੀਰ ਧਰਮਨਗਰ, ਦਾਮਾਖੇੜਾ', en: 'Kabir Dharmanagar, Damakheda' },
    desc: {
      hi: 'कबीर धर्मदास वंशावली के १६वें नवोदित वंशाचार्य (वंश प्रतापाचार्य), जो युवा पीढ़ी और जनमानस में सत्यनाम व सात्विक जीवन का पावन संदेश सरल एवं प्रभावी रूप से प्रसारित कर रहे हैं।',
      pb: 'ਕਬੀਰ ਧਰਮਦਾਸ ਵੰਸ਼ਾਵਲੀ ਦੇ ੧੬ਵੇਂ ਨਵੋਦਿਤ ਵੰਸ਼ਾਚਾਰੀਆ (ਵੰਸ਼ ਪ੍ਰਤਾਪਾਚਾਰੀਆ), ਜੋ ਨੌਜਵਾਨ ਪੀੜ੍ਹੀ ਵਿੱਚ ਸਤਯਨਾਮ ਅਤੇ ਸਾਤਵਿਕ ਜੀਵਨ ਦਾ ਪਾਵਨ ਸੰਦੇਸ਼ ਪ੍ਰਚਾਰਿਤ ਕਰ ਰਹੇ ਹਨ।',
      en: '16th emerging Vanshacharya of the Kabir Dharmadas lineage, inspiring today’s youth and seekers with the clear, uplifting message of Satyanaam.',
    },
  },
];
