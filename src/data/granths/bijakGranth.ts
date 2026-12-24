import { MasterGranth, GranthVerse } from './granthTypes';
import { enrichVerseWith5Steps } from '../../utils/verseEnricher';

export interface BijakSectionMeta {
  id: string;
  chapterNumber: number;
  title: string;
  pbTitle: string;
  enTitle: string;
  canonicalCountLabel: {
    hi: string;
    pb: string;
    en: string;
  };
  summary: {
    hi: string;
    pb: string;
    en: string;
  };
  type: 'ramaini' | 'shabad' | 'pada' | 'sakhi';
}

export const BIJAK_11_SECTIONS: BijakSectionMeta[] = [
  {
    id: 'bijak-sec-1',
    chapterNumber: 1,
    title: 'रमैनी',
    pbTitle: 'ਰਮੈਨੀ',
    enTitle: 'Ramaini',
    canonicalCountLabel: { hi: '८४ पद्य', pb: '੮੪ ਪਦ', en: '84 Verses' },
    summary: {
      hi: 'सृष्टि की उत्पत्ति, जीव के भटकाव और सत्यनाम की महिमा को स्पष्ट करती है।',
      pb: 'ਸ੍ਰਿਸ਼ਟੀ ਦੀ ਉਤਪਤੀ, ਜੀਵ ਦੀ ਭਟਕਣਾ ਅਤੇ ਸਤਯਨਾਮ ਦੀ ਮਹਿਮਾ ਨੂੰ ਸਪਸ਼ਟ ਕਰਦੀ ਹੈ।',
      en: 'Clarifies cosmic creation, the wandering of the soul, and the supreme glory of Satyanaam.',
    },
    type: 'ramaini',
  },
  {
    id: 'bijak-sec-2',
    chapterNumber: 2,
    title: 'शबद',
    pbTitle: 'ਸ਼ਬਦ',
    enTitle: 'Shabad',
    canonicalCountLabel: { hi: '११५ पद्य', pb: '੧੧੫ ਪਦ', en: '115 Verses' },
    summary: {
      hi: 'बाहरी पाखंडों का खंडन कर अंतरात्मा में एक परमात्मा की लौ जगाने वाले गेय पद।',
      pb: 'ਬਾਹਰੀ ਪਾਖੰਡਾਂ ਦਾ ਖੰਡਨ ਕਰਕੇ ਅੰਤਰਆਤਮਾ ਵਿੱਚ ਇੱਕ ਪਰਮਾਤਮਾ ਦੀ ਜੋਤਿ ਜਗਾਉਣ ਵਾਲੇ ਗੇਯ ਪਦ।',
      en: 'Lyrical hymns that dismantle outer hypocrisy and ignite the flame of the One Supreme within.',
    },
    type: 'shabad',
  },
  {
    id: 'bijak-sec-3',
    chapterNumber: 3,
    title: 'ज्ञान चौंतीसा',
    pbTitle: 'ਗਿਆਨ ਚੌਂਤੀਸਾ',
    enTitle: 'Gyan Chautisa',
    canonicalCountLabel: { hi: '३४ पद्य', pb: '੩੪ ਪਦ', en: '34 Verses' },
    summary: {
      hi: '३४ व्यंजनों के माध्यम से आत्म-ज्ञान और विवेक का उपदेश।',
      pb: '੩੪ ਅੱਖਰਾਂ ਰਾਹੀਂ ਆਤਮ-ਗਿਆਨ ਅਤੇ ਵਿਵੇਕ ਦਾ ਉਪਦੇਸ਼।',
      en: 'Instructions on Self-knowledge and spiritual discrimination through 34 consonant letters.',
    },
    type: 'pada',
  },
  {
    id: 'bijak-sec-4',
    chapterNumber: 4,
    title: 'विप्रमतीसी',
    pbTitle: 'ਵਿਪ੍ਰਮਤੀਸੀ',
    enTitle: 'Vipramatisi',
    canonicalCountLabel: { hi: '३० पद्य', pb: '੩੦ ਪਦ', en: '30 Verses' },
    summary: {
      hi: 'बाहरी कर्मकांडों और जाति-अभिमान से ऊपर उठकर सच्चे ज्ञान की पहचान।',
      pb: 'ਬਾਹਰੀ ਕਰਮਕਾਂਡਾਂ ਅਤੇ ਜਾਤ-ਅਭਿਮਾਨ ਤੋਂ ਉੱਪਰ ਉੱਠ ਕੇ ਸੱਚੇ ਗਿਆਨ ਦੀ ਪਛਾਣ।',
      en: 'Recognizing genuine wisdom by rising above external rituals and caste pride.',
    },
    type: 'pada',
  },
  {
    id: 'bijak-sec-5',
    chapterNumber: 5,
    title: 'कहरा',
    pbTitle: 'ਕਹਰਾ',
    enTitle: 'Kahara',
    canonicalCountLabel: { hi: '१२ पद्य', pb: '੧੨ ਪਦ', en: '12 Verses' },
    summary: {
      hi: 'लोक-धुनों के माध्यम से जीवन की क्षणभंगुरता और सत्यनाम स्मरण की चेतावनी।',
      pb: 'ਲੋਕ-ਧੁਨਾਂ ਰਾਹੀਂ ਜੀਵਨ ਦੀ ਨਾਸ਼ਵਾਨਤਾ ਅਤੇ ਸਤਯਨਾਮ ਸਿਮਰਨ ਦੀ ਚੇਤਾਵਨੀ।',
      en: 'Folk-cadence warnings on life’s brevity and the urgency of remembering Satyanaam.',
    },
    type: 'pada',
  },
  {
    id: 'bijak-sec-6',
    chapterNumber: 6,
    title: 'बसंत',
    pbTitle: 'ਬਸੰਤ',
    enTitle: 'Basant',
    canonicalCountLabel: { hi: '१२ पद्य', pb: '੧੨ ਪਦ', en: '12 Verses' },
    summary: {
      hi: 'आत्मा में नाम-भक्ति और आत्म-ज्ञान के शाश्वत आनंद के खिलने का वर्णन।',
      pb: 'ਆਤਮਾ ਵਿੱਚ ਨਾਮ-ਭਗਤੀ ਅਤੇ ਆਤਮ-ਗਿਆਨ ਦੇ ਅਨੰਤ ਅਨੰਦ ਦੇ ਖਿੜਨ ਦਾ ਵਰਣਨ।',
      en: 'Portrayal of eternal bliss blossoming within the soul through Naam-Bhakti and wisdom.',
    },
    type: 'pada',
  },
  {
    id: 'bijak-sec-7',
    chapterNumber: 7,
    title: 'चाँचर',
    pbTitle: 'ਚਾਂਚਰ',
    enTitle: 'Chanchar',
    canonicalCountLabel: { hi: '२ पद्य', pb: '੨ ਪਦ', en: '2 Verses' },
    summary: {
      hi: 'संसार रूपी माया के खेल से सचेत रहकर एक मालिक से सुरति जोड़ने का संदेश।',
      pb: 'ਸੰਸਾਰ ਰੂਪੀ ਮਾਇਆ ਦੇ ਖੇਡ ਤੋਂ ਸੁਚੇਤ ਰਹਿ ਕੇ ਇੱਕ ਮਾਲਕ ਨਾਲ ਸੁਰਤਿ ਜੋੜਨ ਦਾ ਸੰਦੇਸ਼।',
      en: 'Message to stay alert amid Maya’s cosmic play and unite consciousness with the One Master.',
    },
    type: 'pada',
  },
  {
    id: 'bijak-sec-8',
    chapterNumber: 8,
    title: 'बेलि',
    pbTitle: 'ਬੇਲਿ',
    enTitle: 'Beli',
    canonicalCountLabel: { hi: '२ पद्य', pb: '੨ ਪਦ', en: '2 Verses' },
    summary: {
      hi: 'माया की लता से बचकर सत्यनाम रूपी अमृत वृक्ष को सींचने की प्रेरणा।',
      pb: 'ਮਾਇਆ ਦੀ ਵੇਲ ਤੋਂ ਬਚ ਕੇ ਸਤਯਨਾਮ ਰੂਪੀ ਅੰਮ੍ਰਿਤ ਰੁੱਖ ਨੂੰ ਸਿੰਜਣ ਦੀ ਪ੍ਰੇਰਣਾ।',
      en: 'Inspiration to avoid the creeper of delusion and nourish the immortal tree of Satyanaam.',
    },
    type: 'pada',
  },
  {
    id: 'bijak-sec-9',
    chapterNumber: 9,
    title: 'बिरहुली',
    pbTitle: 'ਬਿਰਹੁਲੀ',
    enTitle: 'Birahuli',
    canonicalCountLabel: { hi: 'पावन प्रसंग', pb: 'ਪਾਵਨ ਪ੍ਰਸੰਗ', en: 'Sacred Hymn' },
    summary: {
      hi: 'परमात्मा से बिछड़ी हुई जीवात्मा की तड़प (विरह) और मिलन की व्याकुलता।',
      pb: 'ਪਰਮਾਤਮਾ ਤੋਂ ਵਿਛੜੀ ਹੋਈ ਜੀਵਾਤਮਾ ਦੀ ਤੜਪ (ਬਿਰਹਾ) ਅਤੇ ਮਿਲਾਪ ਦੀ ਵਿਆਕੁਲਤਾ।',
      en: 'Sacred longing and heartfelt yearning of the separated soul to reunite with Truth.',
    },
    type: 'pada',
  },
  {
    id: 'bijak-sec-10',
    chapterNumber: 10,
    title: 'हिंडोला',
    pbTitle: 'ਹਿੰਡੋਲਾ',
    enTitle: 'Hindola',
    canonicalCountLabel: { hi: '३ पद्य', pb: '੩ ਪਦ', en: '3 Verses' },
    summary: {
      hi: 'कर्मों के झूले (जन्म-मरण चक्र) से निकलकर अविनाशी पद में स्थिर होने का मार्ग।',
      pb: 'ਕਰਮਾਂ ਦੇ ਝੂਲੇ (ਜਨਮ-ਮਰਨ ਚੱਕਰ) ਤੋਂ ਨਿਕਲ ਕੇ ਅਵਿਨਾਸ਼ੀ ਪਦ ਵਿੱਚ ਸਥਿਰ ਹੋਣ ਦਾ ਮਾਰਗ।',
      en: 'Path to step off the karmic swing of birth and death into the imperishable state.',
    },
    type: 'pada',
  },
  {
    id: 'bijak-sec-11',
    chapterNumber: 11,
    title: 'साखी',
    pbTitle: 'ਸਾਖੀ',
    enTitle: 'Sakhi',
    canonicalCountLabel: { hi: '३५३ दोहे', pb: '੩੫੩ ਦੋਹੇ', en: '353 Couplets' },
    summary: {
      hi: 'प्रत्यक्ष अनुभव पर आधारित दो-दो पंक्तियों के सूत्र दोहे, जो एक सत्यनाम की राह दिखाते हैं।',
      pb: 'ਪ੍ਰਤੱਖ ਅਨੁਭਵ ਉੱਤੇ ਆਧਾਰਿਤ ਦੋ-ਦੋ ਪੰਕਤੀਆਂ ਦੇ ਸੂਤਰ ਦੋਹੇ, ਜੋ ਇੱਕ ਸਤਯਨਾਮ ਦਾ ਰਾਹ ਦਿਖਾਉਂਦੇ ਹਨ।',
      en: 'Direct two-line experiential couplets pointing toward the sole path of One Satyanaam.',
    },
    type: 'sakhi',
  },
];

// Preserved Bijak Mahima Mangalacharan Verse (placed safely at the start of Section #1 रमैनी)
export const BIJAK_MAHIMA_VERSE: GranthVerse = {
  id: 'bijak-mahima-1',
  type: 'mangal',
  lines: {
    hi: [
 'बीजक बतावै वित्त को, जो बित्त गुप्त होय।',
 'ऐसो बचन कबीर को, बूझै बिरला कोय॥',
    ],
    pb: [
 'ਬੀਜਕ ਬਤਾਵੈ ਵਿੱਤ ਕੋ, ਜੋ ਵਿੱਤ ਗੁਪਤ ਹੋਇ।',
 'ਐਸੋ ਬਚਨ ਕਬੀਰ ਕੋ, ਬੂਝੈ ਬਿਰਲਾ ਕੋਇ॥',
    ],
    en: [
 'The Bijak points directly to the hidden spiritual treasure of the Self.',
 'Only a rare awakened seeker fathoms these living words of Satguru Kabir Saheb.',
    ],
  },
  shabdarth: {
    hi: [
      { word: 'बीजक', meaning: 'गुप्त खजाने का संकेत देने वाला ग्रंथ' },
      { word: 'वित्त', meaning: 'आत्म-धन एवं सत्यनाम रूपी अमूल्य संपत्ति' },
      { word: 'बिरला', meaning: 'सच्चा विवेकशील साधक' },
    ],
    pb: [
      { word: 'ਬੀਜਕ', meaning: 'ਗੁਪਤ ਖ਼ਜ਼ਾਨੇ ਦਾ ਪਤਾ ਦੱਸਣ ਵਾਲਾ ਗ੍ਰੰਥ' },
      { word: 'ਵਿੱਤ', meaning: 'ਆਤਮ-ਧਨ ਅਤੇ ਸਤਯਨਾਮ ਰੂਪੀ ਅਮੋਲ ਦੌਲਤ' },
    ],
    en: [
      { word: 'Bijak', meaning: 'Ledger or key revealing a hidden treasure' },
      { word: 'Vitt', meaning: 'The priceless inner wealth of Satyanaam' },
    ],
  },
  bhavarth: {
    hi: 'जिस प्रकार गुप्त धन का संकेत-पत्र (बीजक) खजाने का पता बताता है, उसी प्रकार श्री कबीर बीजक ग्रंथ हमारे अपने ही घट में छिपे सत्यनाम रूपी अमूल्य धन का मार्ग दिखाता है।',
    pb: 'ਜਿਵੇਂ ਗੁਪਤ ਖ਼ਜ਼ਾਨੇ ਦਾ ਨਕਸ਼ਾ (ਬੀਜਕ) ਧਨ ਦਾ ਪਤਾ ਦੱਸਦਾ ਹੈ, ਤਿਵੇਂ ਸ੍ਰੀ ਕਬੀਰ ਬੀਜਕ ਗ੍ਰੰਥ ਸਾਡੇ ਹਿਰਦੇ ਅੰਦਰ ਛੁਪੇ ਸਤਯਨਾਮ ਖ਼ਜ਼ਾਨੇ ਦਾ ਮਾਰਗ ਦਿਖਾਉਂਦਾ ਹੈ।',
    en: 'Like a treasure key revealing buried wealth, Bijak points directly to the eternal treasure of Satyanaam hidden inside our own heart.',
  },
  contemplation: {
    hi: 'क्या हम शांति और आनंद रूपी अमूल्य धन को बाहरी वस्तुओं में खोज रहे हैं, या अपने ही अंतःकरण में छिपे इस बीजक संकेत को समझने का प्रयास कर रहे हैं?',
    pb: 'ਕੀ ਅਸੀਂ ਸ਼ਾਂਤੀ ਤੇ ਅਨੰਦ ਨੂੰ ਬਾਹਰੀ ਵਸਤੂਆਂ ਵਿੱਚ ਲੱਭ ਰਹੇ ਹਾਂ, ਜਾਂ ਆਪਣੇ ਹੀ ਹਿਰਦੇ ਅੰਦਰ ਛੁਪੇ ਖ਼ਜ਼ਾਨੇ ਨੂੰ ਪਛਾਣ ਰਹੇ ਹਾਂ?',
    en: 'Are we hunting for peace in fleeting outer possessions, or decoding the Bijak pointing straight to our own heart?',
  },
  practicalApplication: {
    hi: 'आज हम हर परिस्थिति में भीतर की शांति को प्राथमिकता दें और कुछ क्षण शांत बैठकर अपनी ही आत्मा में सत्यनाम की उपस्थिति अनुभव करें।',
    pb: 'ਅੱਜ ਅਸੀਂ ਹਰ ਸਥਿਤੀ ਵਿੱਚ ਅੰਦਰੂਨੀ ਸ਼ਾਂਤੀ ਨੂੰ ਪਹਿਲ ਦੇਈਏ ਅਤੇ ਕੁਝ ਪਲ ਸ਼ਾਂਤ ਬੈਠ ਕੇ ਸਤਯਨਾਮ ਦੀ ਹਾਜ਼ਰੀ ਮਹਿਸੂਸ ਕਰੀਏ।',
    en: 'Prioritize inner stillness today and pause quietly to sense the living presence of Satyanaam within.',
  },
  samarpanPrayer: {
    hi: 'हे सतगुरु कबीर साहेब! हमें अपनी ही आत्मा में छिपे सत्यनाम रूपी अक्षय धन को पहचानने की सूक्ष्म दृष्टि और विनम्रता प्रदान करें।',
    pb: 'ਹੇ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ! ਸਾਨੂੰ ਆਪਣੇ ਹੀ ਹਿਰਦੇ ਵਿੱਚ ਛੁਪੇ ਸਤਯਨਾਮ ਰੂਪੀ ਖ਼ਜ਼ਾਨੇ ਨੂੰ ਪਛਾਣਨ ਦੀ ਨਜ਼ਰ ਤੇ ਨਿਮਰਤਾ ਬਖ਼ਸ਼ੋ।',
    en: 'O Satguru Kabir Saheb! Grant us the subtle clarity and humility to recognize the inexhaustible wealth of Satyanaam within.',
  },
};

const BIJAK_SECTION_VERSES: Record<string, GranthVerse[]> = {
 'रमैनी': [
    BIJAK_MAHIMA_VERSE,
    {
      id: 'bijak-ramaini-1',
      type: 'ramaini',
      lines: {
        hi: [
 'आदि रमैनी आत्म बोध, बूझै कोई संत।',
 'बिन बुझे भटकत फिरे, पावै नहीं अंत॥',
        ],
        pb: [
 'ਆਦਿ ਰਮੈਨੀ ਆਤਮ ਬੋਧ, ਬੂਝੈ ਕੋਈ ਸੰਤ।',
 'ਬਿਨ ਬੁਝੇ ਭਟਕਤ ਫਿਰੇ, ਪਾਵੈ ਨਹੀਂ ਅੰਤ॥',
        ],
        en: [
 'The primordial Ramaini is Self-realization, fathomed by rare saints.',
 'Without inner understanding, souls wander endlessly without finding peace.',
        ],
      },
      shabdarth: {
        hi: [
          { word: 'रमैनी', meaning: 'सबके घट में रमे हुए आत्म-तत्त्व का वर्णन' },
          { word: 'बूझै', meaning: 'भीतर से अनुभव कर समझना' },
        ],
        pb: [
          { word: 'ਰਮੈਨੀ', meaning: 'ਸਭ ਦੇ ਘਟ ਵਿੱਚ ਰਮੇ ਹੋਏ ਆਤਮ-ਤੱਤ ਦਾ ਵਰਣਨ' },
          { word: 'ਬੂਝੈ', meaning: 'ਅੰਦਰੋਂ ਅਨੁਭਵ ਕਰਕੇ ਸਮਝਣਾ' },
        ],
        en: [
          { word: 'Ramaini', meaning: 'Discourse on the all-pervading inner Reality' },
        ],
      },
      bhavarth: {
        hi: 'रमैनी का अर्थ घट में रमे हुए आत्म-तत्त्व और सत्यनाम का ज्ञान है। जो इसे सतगुरु की शरण में नहीं समझता, वह संसार में भटकता रहता है।',
        pb: 'ਰਮੈਨੀ ਦਾ ਅਰਥ ਆਤਮ-ਗਿਆਨ ਅਤੇ ਸਤਯਨਾਮ ਦਾ ਬੋਧ ਹੈ। ਜੋ ਇਸਨੂੰ ਨਹੀਂ ਸਮਝਦਾ, ਉਹ ਸੰਸਾਰ ਵਿੱਚ ਭਟਕਦਾ ਰਹਿੰਦਾ ਹੈ।',
        en: 'Ramaini unveils the all-pervading Self and Satyanaam; without this realization one wanders in illusion.',
      },
      contemplation: {
        hi: 'क्या हमारा आध्यात्मिक अध्ययन केवल ऊपरी सूचना तक सीमित है, या हम सतगुरु के मार्गदर्शन में आत्म-बोध की गहराई तक उतर रहे हैं?',
        pb: 'ਕੀ ਸਾਡਾ ਅਧਿਆਤਮਕ ਅਧਿਐਨ ਕੇਵਲ ਉੱਪਰੀ ਜਾਣਕਾਰੀ ਤੱਕ ਸੀਮਿਤ ਹੈ, ਜਾਂ ਅਸੀਂ ਆਤਮ-ਬੋਧ ਦੀ ਗਹਿਰਾਈ ਵਿੱਚ ਉੱਤਰ ਰਹੇ ਹਾਂ?',
        en: 'Is our spiritual study merely intellectual, or are we awakening genuine Self-knowledge under the Satguru’s guidance?',
      },
      practicalApplication: {
        hi: 'आज हम किसी भी बाहरी तर्क-वितर्क में समय नष्ट करने के बजाय अपनी चेतना को भीतर एकाग्र कर सत्यनाम का स्मरण करें।',
        pb: 'ਅੱਜ ਅਸੀਂ ਬਾਹਰੀ ਬਹਿਸ ਵਿੱਚ ਸਮਾਂ ਵਿਅਰਥ ਕਰਨ ਦੀ ਬਜਾਏ ਆਪਣੀ ਸੁਰਤਿ ਅੰਦਰ ਇਕਾਗਰ ਕਰਕੇ ਸਤਯਨਾਮ ਦਾ ਸਿਮਰਨ ਕਰੀਏ।',
        en: 'Avoid fruitless external arguments today and turn awareness inward toward Satyanaam.',
      },
      samarpanPrayer: {
        hi: 'हे सतगुरु कबीर साहेब! हमारी भटकती सुरति को अपनी पावन शरण में स्थिर कर हमें सच्चे आत्म-बोध का प्रकाश दें।',
        pb: 'ਹੇ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ! ਸਾਡੀ ਭਟਕਦੀ ਸੁਰਤਿ ਨੂੰ ਆਪਣੀ ਸ਼ਰਣ ਵਿੱਚ ਸਥਿਰ ਕਰਕੇ ਸਾਨੂੰ ਆਤਮ-ਬੋਧ ਬਖ਼ਸ਼ੋ।',
        en: 'O Satguru Kabir Saheb! Anchor our wandering minds at Your sanctuary and illuminate us with Self-realization.',
      },
    },
    {
      id: 'bijak-ramaini-2',
      type: 'ramaini',
      lines: {
        hi: [
 'गुरु कुम्हार सिष कुंभ है, गढ़ि गढ़ि काढ़ै खोट।',
 'अंतर हाथ सहार दै, बाहर बाहै चोट॥',
        ],
        pb: [
 'ਗੁਰੂ ਕੁਮ੍ਹਾਰ ਸਿਖ ਕੁੰਭ ਹੈ, ਗੜ੍ਹਿ ਗੜ੍ਹਿ ਕਾਢੈ ਖੋਟ।',
 'ਅੰਤਰ ਹਾਥ ਸਹਾਰ ਦੈ, ਬਾਹਰ ਬਾਹੈ ਚੋਟ॥',
        ],
        en: [
 'The Satguru is the master potter and the seeker is the earthen vessel being shaped;',
 'Supporting gently from within with one hand while tapping away flaws from outside.',
        ],
      },
      shabdarth: {
        hi: [
          { word: 'कुंभ', meaning: 'मिट्टी का घड़ा (शिष्य का जीवन)' },
          { word: 'खोट', meaning: 'दोष, अहंकार व विकार' },
          { word: 'सहार', meaning: 'करुणामय आंतरिक सहारा' },
        ],
        pb: [
          { word: 'ਕੁੰਭ', meaning: 'ਮਿੱਟੀ ਦਾ ਘੜਾ (ਸਿੱਖ ਦਾ ਜੀਵਨ)' },
          { word: 'ਸਹਾਰ', meaning: 'ਕਰੁਣਾਮਈ ਅੰਦਰੂਨੀ ਸਹਾਰਾ' },
        ],
        en: [
          { word: 'Kumbh', meaning: 'Clay vessel symbolizing the disciple’s character' },
          { word: 'Khot', meaning: 'Inner flaws and ego' },
        ],
      },
      bhavarth: {
        hi: 'सतगुरु शिष्य के मन की खोट निकालने के लिए अनुशासन की चोट तो लगाते हैं, किंतु भीतर से अपनी करुणा का हाथ भी सदा संभाले रखते हैं।',
        pb: 'ਸਤਗੁਰੂ ਸਿੱਖ ਦੇ ਮਨ ਦੇ ਔਗੁਣ ਕੱਢਣ ਲਈ ਅਨੁਸ਼ਾਸਨ ਦੀ ਚੋਟ ਲਾਉਂਦੇ ਹਨ, ਪਰ ਅੰਦਰੋਂ ਕਿਰਪਾ ਦਾ ਹੱਥ ਸਦਾ ਸੰਭਾਲੀ ਰੱਖਦੇ ਹਨ।',
        en: 'Like a wise potter, the Satguru refines outer flaws firmly while supporting the seeker tenderly from within.',
      },
      contemplation: {
        hi: 'जब जीवन की परीक्षाएं हमें तराशती हैं, तो क्या हम धैर्य से अपने दोष सुधारते हैं और सतगुरु के आंतरिक सहारे पर विश्वास रखते हैं?',
        pb: 'ਜਦੋਂ ਜੀਵਨ ਦੀਆਂ ਪਰੀਖਿਆਵਾਂ ਸਾਨੂੰ ਘੜਦੀਆਂ ਹਨ, ਕੀ ਅਸੀਂ ਧੀਰਜ ਨਾਲ ਆਪਣੇ ਔਗੁਣ ਸੁਧਾਰਦੇ ਹਾਂ?',
        en: 'When life’s challenges reshape us, do we refine our flaws patiently trusting the Satguru’s inner support?',
      },
      practicalApplication: {
        hi: 'आज हम अपनी किसी एक कमजोरी को ईमानदारी से स्वीकार कर उसे सुधारने का नम्र प्रयास करें।',
        pb: 'ਅੱਜ ਅਸੀਂ ਆਪਣੀ ਕਿਸੇ ਇੱਕ ਕਮਜ਼ੋਰੀ ਨੂੰ ਇਮਾਨਦਾਰੀ ਨਾਲ ਸਵੀਕਾਰ ਕਰਕੇ ਉਸਨੂੰ ਸੁਧਾਰਨ ਦਾ ਉਪਰਾਲਾ ਕਰੀਏ।',
        en: 'Honest self-reflection today: acknowledge one personal flaw and take a gentle, concrete step to refine it.',
      },
      samarpanPrayer: {
        hi: 'हे कुम्हार रूपी समर्थ सतगुरु! हमारे जीवन रूपी घड़े को अपने ज्ञान और करुणा से संवारकर अपनी सेवा के योग्य बनाएं।',
        pb: 'ਹੇ ਸਮਰੱਥ ਸਤਗੁਰੂ! ਸਾਡੇ ਜੀਵਨ ਰੂਪੀ ਘੜੇ ਨੂੰ ਆਪਣੇ ਗਿਆਨ ਤੇ ਕਿਰਪਾ ਨਾਲ ਸਵਾਰ ਕੇ ਸੇਵਾ ਦੇ ਯੋਗ ਬਣਾਓ।',
        en: 'O Satguru, Master Potter! Shape the vessel of our lives with Your grace and wisdom.',
      },
    },
  ],
 'शबद': [
    {
      id: 'bijak-shabad-1',
      type: 'shabad',
      lines: {
        hi: [
 'मोको कहाँ ढूँढे रे बन्दे, मैं तो तेरे पास में।',
 'ना मैं देवल ना मैं मसजिद, ना काबे कैलास में॥',
        ],
        pb: [
 'ਮੋਕੋ ਕਹਾਂ ਢੂੰਢੇ ਰੇ ਬੰਦੇ, ਮੈਂ ਤੋ ਤੇਰੇ ਪਾਸ ਮੇਂ।',
 'ਨਾ ਮੈਂ ਦੇਵਲ ਨਾ ਮੈਂ ਮਸਜਿਦ, ਨਾ ਕਾਬੇ ਕੈਲਾਸ ਮੇਂ॥',
        ],
        en: [
 'Where do you search for Me, O seeker? I am right beside you within.',
 'Neither in temple nor mosque, neither in Kaaba nor Kailash.',
        ],
      },
      shabdarth: {
        hi: [
          { word: 'मोको', meaning: 'मुझ परम सत्य (परमात्मा) को' },
          { word: 'देवल', meaning: 'ईंट-पत्थर से बने बाहरी देवालय' },
        ],
        pb: [
          { word: 'ਮੋਕੋ', meaning: 'ਮੈਨੂੰ ਪਰਮ ਸੱਚ (ਪਰਮਾਤਮਾ) ਨੂੰ' },
          { word: 'ਦੇਵਲ', meaning: 'ਬਾਹਰੀ ਇਮਾਰਤਾਂ' },
        ],
        en: [
          { word: 'Moko', meaning: 'Me, the Supreme Truth' },
        ],
      },
      bhavarth: {
        hi: 'परमात्मा किसी बाहरी पत्थर या तीर्थ तक सीमित नहीं, बल्कि प्रत्येक जीव के अपने ही अंतःकरण व श्वास-श्वास में विद्यमान है।',
        pb: 'ਪਰਮਾਤਮਾ ਬਾਹਰੀ ਥਾਵਾਂ ਤੱਕ ਸੀਮਿਤ ਨਹੀਂ, ਸਗੋਂ ਹਰ ਜੀਵ ਦੇ ਅੰਦਰ ਹੀ ਵਿਦਮਾਨ ਹੈ।',
        en: 'The Divine is not confined to outer monuments; Truth abides right inside your own breath and consciousness.',
      },
      contemplation: {
        hi: 'क्या हम ईश्वर और शांति को केवल बाहरी स्थानों व प्रदर्शन में ढूँढते रहते हैं, जबकि वह हमारे हर श्वास के भीतर ही बसता है?',
        pb: 'ਕੀ ਅਸੀਂ ਰੱਬ ਅਤੇ ਸ਼ਾਂਤੀ ਨੂੰ ਕੇਵਲ ਬਾਹਰ ਲੱਭਦੇ ਰਹਿੰਦੇ ਹਾਂ, ਜਦਕਿ ਉਹ ਸਾਡੇ ਹਰ ਸੁਆਸ ਦੇ ਅੰਦਰ ਹੀ ਵਸਦਾ ਹੈ?',
        en: 'Why search outwardly for Peace when Truth resides intimately within every breath?',
      },
      practicalApplication: {
        hi: 'आज हम किसी पर भी संकीर्ण भेदभाव न कर हर प्राणी के भीतर उसी एक सत्यपुरुष का सम्मान करें।',
        pb: 'ਅੱਜ ਅਸੀਂ ਕਿਸੇ ਨਾਲ ਭੇਦਭਾਵ ਨਾ ਕਰਕੇ ਹਰ ਪ੍ਰਾਣੀ ਦੇ ਅੰਦਰ ਉਸੇ ਇੱਕ ਸਤਯਪੁਰੁਸ਼ ਦਾ ਸਤਿਕਾਰ ਕਰੀਏ।',
        en: 'Look beyond outer labels today and treat every living being with quiet dignity and compassion.',
      },
      samarpanPrayer: {
        hi: 'हे घट-घट वासी सत्यनाम साहेब! हमें बाहरी भटकाव से बचाकर अपने ही हृदय-मंदिर में आपकी उपस्थिति का अनुभव कराएं।',
        pb: 'ਹੇ ਘਟ-ਘਟ ਵਾਸੀ ਸਤਯਨਾਮ ਸਾਹੇਬ! ਸਾਨੂੰ ਬਾਹਰੀ ਭਟਕਣਾ ਤੋਂ ਬਚਾ ਕੇ ਆਪਣੇ ਹਿਰਦੇ ਅੰਦਰ ਆਪ ਜੀ ਦੀ ਹਾਜ਼ਰੀ ਦਾ ਅਨੁਭਵ ਕਰਵਾਓ।',
        en: 'O Indwelling Satyanaam Saheb! Draw us beyond outward wandering to realize Your presence within our own hearts.',
      },
    },
    {
      id: 'bijak-shabad-2',
      type: 'shabad',
      lines: {
        hi: [
 'माया महा ठगिनी हम जानी।',
 'तिरगुन फाँस लिए कर डोलै, बोलै मधुरी बानी॥',
        ],
        pb: [
 'ਮਾਇਆ ਮਹਾ ਠਗਿਨੀ ਹਮ ਜਾਨੀ।',
 'ਤਿਰਗੁਨ ਫਾਂਸ ਲੀਏ ਕਰ ਡੋਲੈ, ਬੋਲੈ ਮਧੁਰੀ ਬਾਣੀ॥',
        ],
        en: [
 'Now I recognize Maya, the master deceiver of the world;',
 'Holding the snare of the three gunas, she speaks enticingly sweet words.',
        ],
      },
      bhavarth: {
        hi: 'तीनों गुणों (सत्व, रज, तम) के बंधन में बाँधने वाली माया के मीठे प्रलोभनों से केवल विवेक और सत्यनाम सुमिरन ही हमारी रक्षा करता है।',
        pb: 'ਤਿੰਨਾਂ ਗੁਣਾਂ ਦੇ ਜਾਲ ਵਿੱਚ ਫਸਾਉਣ ਵਾਲੀ ਮਾਇਆ ਤੋਂ ਕੇਵਲ ਵਿਵੇਕ ਤੇ ਸਤਯਨਾਮ ਸਿਮਰਨ ਹੀ ਸਾਡੀ ਰੱਖਿਆ ਕਰਦਾ ਹੈ।',
        en: 'Only spiritual discernment and Satyanaam shield us from Maya’s subtle snares.',
      },
      contemplation: {
        hi: 'क्या हम मीठे प्रलोभनों, अहंकार और क्रोध के जाल को समय रहते पहचानकर सतर्क हो जाते हैं?',
        pb: 'ਕੀ ਅਸੀਂ ਮਿੱਠੇ ਲਾਲਚਾਂ, ਹੰਕਾਰ ਅਤੇ ਕ੍ਰੋਧ ਦੇ ਜਾਲ ਨੂੰ ਸਮੇਂ ਸਿਰ ਪਛਾਣ ਕੇ ਸੁਚੇਤ ਹੋ ਜਾਂਦੇ ਹਾਂ?',
        en: 'Do we recognize subtle temptations of pride, greed, and anger before getting entangled?',
      },
      practicalApplication: {
        hi: 'आज हम आवश्यकता और लालसा के बीच स्पष्ट अंतर रखकर संतोष का अभ्यास करें।',
        pb: 'ਅੱਜ ਅਸੀਂ ਲੋੜ ਅਤੇ ਲਾਲਚ ਵਿੱਚ ਸਪਸ਼ਟ ਅੰਤਰ ਰੱਖਦੇ ਹੋਏ ਸੰਤੋਖ ਦਾ ਅਭਿਆਸ ਕਰੀਏ।',
        en: 'Distinguish clearly between genuine need and restless craving today.',
      },
      samarpanPrayer: {
        hi: 'हे सतगुरु साहेब! हमें विवेक की ऐसी जाग्रति दें जिससे हम माया के हर भ्रम से सदा सावधान रहें।',
        pb: 'ਹੇ ਸਤਗੁਰੂ ਸਾਹੇਬ! ਸਾਨੂੰ ਵਿਵੇਕ ਦੀ ਐਸੀ ਜਾਗ੍ਰਿਤੀ ਬਖ਼ਸ਼ੋ ਜਿਸ ਨਾਲ ਅਸੀਂ ਮਾਇਆ ਦੇ ਹਰ ਭਰਮ ਤੋਂ ਸੁਚੇਤ ਰਹੀਏ।',
        en: 'O Satguru Saheb! Grant us clear discernment so we stay ever awake against illusion.',
      },
    },
  ],
 'ज्ञान चौंतीसा': [
    {
      id: 'bijak-chautisa-1',
      type: 'pada',
      lines: {
        hi: [
 'कक्का किरन कमल मँह पावै, खख्खा खोजि खोजि लय लावै।',
 'गग्गा गुरु की बानी चीन्है, घघ्घा घट भीतर रस भीनै॥',
        ],
        pb: [
 'ਕੱਕਾ ਕਿਰਨ ਕਮਲ ਮਹਿ ਪਾਵੈ, ਖੱਖਾ ਖੋਜਿ ਖੋਜਿ ਲਯ ਲਾਵੈ।',
 'ਗੱਗਾ ਗੁਰੂ ਕੀ ਬਾਣੀ ਚੀਨ੍ਹੈ, ਘੱਘਾ ਘਟ ਭੀਤਰ ਰਸ ਭੀਨੈ॥',
        ],
        en: [
 'Discover the radiant ray inside the heart-lotus and anchor focus through sincere search;',
 'Recognize the Satguru’s living Word and drink the nectar flowing within.',
        ],
      },
      bhavarth: {
        hi: 'चौंतीस अक्षरों के माध्यम से सतगुरु कबीर साहेब ने बाहरी कर्मकांड छोड़कर घट के भीतर आत्मज्ञान और सत्यनाम-रस के आस्वादन का उपदेश दिया है।',
        pb: 'ਚੌਂਤੀ ਅੱਖਰਾਂ ਰਾਹੀਂ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਨੇ ਬਾਹਰੀ ਕਰਮਕਾਂਡ ਛੱਡ ਕੇ ਅੰਦਰੂਨੀ ਆਤਮ-ਗਿਆਨ ਦਾ ਉਪਦੇਸ਼ ਦਿੱਤਾ ਹੈ।',
        en: 'Through each letter of the alphabet, Satguru Kabir guides us from external ritual to direct inner realization.',
      },
      contemplation: {
        hi: 'क्या हमारी पढ़ाई और ज्ञान केवल अक्षरों को पढ़ने तक है, या उन अक्षरों के पीछे छिपे सत्य को भीतर जीने का प्रयास हो रहा है?',
        pb: 'ਕੀ ਸਾਡੀ ਪੜ੍ਹਾਈ ਕੇਵਲ ਅੱਖਰਾਂ ਤੱਕ ਸੀਮਿਤ ਹੈ, ਜਾਂ ਅਸੀਂ ਅੱਖਰਾਂ ਪਿੱਛੇ ਛੁਪੇ ਸੱਚ ਨੂੰ ਜੀਣ ਦੀ ਕੋਸ਼ਿਸ਼ ਕਰ ਰਹੇ ਹਾਂ?',
        en: 'Does our learning stay at the surface of letters, or awaken the living truth they signify?',
      },
      practicalApplication: {
        hi: 'आज हम ज्ञान के अभिमान से दूर रहकर सतगुरु की सरल शिक्षाओं को प्रेम से जीवन में उतारें।',
        pb: 'ਅੱਜ ਅਸੀਂ ਗਿਆਨ ਦੇ ਹੰਕਾਰ ਤੋਂ ਦੂਰ ਰਹਿ ਕੇ ਸਤਗੁਰੂ ਦੀਆਂ ਸਹਿਜ ਸਿੱਖਿਆਵਾਂ ਨੂੰ ਪ੍ਰੇਮ ਨਾਲ ਅਪਣਾਈਏ।',
        en: 'Stay free of intellectual pride today and apply the Satguru’s simple teachings with love.',
      },
      samarpanPrayer: {
        hi: 'हे ज्ञान के सागर सतगुरु साहेब! हमारे हृदय-कमल में अपने सत्यनाम की पावन किरण प्रज्वलित करें।',
        pb: 'ਹੇ ਗਿਆਨ ਦੇ ਸਾਗਰ ਸਤਗੁਰੂ ਸਾਹੇਬ! ਸਾਡੇ ਹਿਰਦੇ-ਕਮਲ ਵਿੱਚ ਆਪਣੇ ਸਤਯਨਾਮ ਦੀ ਪਾਵਨ ਕਿਰਣ ਜਗਾਓ।',
        en: 'O Ocean of Wisdom, Satguru Saheb! Awaken the pure ray of Satyanaam within our heart-lotus.',
      },
    },
  ],
 'विप्रमतीसी': [
    {
      id: 'bijak-vipramatisi-1',
      type: 'pada',
      lines: {
        hi: [
 'पढ़ि पढ़ि पण्डित करै चतुराई, बिन सत्यनाम न सूझै भाई।',
 'दया, शील और सांच न होई, थोथी कथनी मुए सब लोई॥',
        ],
        pb: [
 'ਪੜ੍ਹਿ ਪੜ੍ਹਿ ਪੰਡਿਤ ਕਰੈ ਚਤੁਰਾਈ, ਬਿਨ ਸਤਯਨਾਮ ਨ ਸੂਝੈ ਭਾਈ।',
 'ਦਇਆ, ਸ਼ੀਲ ਅਰੁ ਸਾਂਚ ਨ ਹੋਈ, ਥੋਥੀ ਕਥਨੀ ਮੁਏ ਸਭ ਲੋਈ॥',
        ],
        en: [
 'Mere cleverness with books cannot awaken true wisdom without Satyanaam;',
 'Without compassion, humility, and truth, empty discourse leads nowhere.',
        ],
      },
      bhavarth: {
        hi: 'कोरे पांडित्य और अहंकार से सत्य नहीं मिलता; जब तक हमारे जीवन में दया, सत्य, विनम्रता और सत्यनाम का आचरण न हो, शास्त्र-चर्चा व्यर्थ है।',
        pb: 'ਕੋਰੀ ਵਿਦਵਤਾ ਨਾਲ ਸੱਚ ਨਹੀਂ ਮਿਲਦਾ; ਦਇਆ, ਸੱਚ ਤੇ ਨਿਮਰਤਾ ਤੋਂ ਬਿਨਾਂ ਕੇਵਲ ਬਹਿਸ ਵਿਅਰਥ ਹੈ।',
        en: 'Bookish pride never replaces lived compassion, truthfulness, and sincere Satyanaam practice.',
      },
      contemplation: {
        hi: 'क्या हमारे आचरण में दया, शील और सच्चाई झलकती है, या हम केवल बड़ी-बड़ी बातें बोलने तक सीमित हैं?',
        pb: 'ਕੀ ਸਾਡੇ ਆਚਰਨ ਵਿੱਚ ਦਇਆ, ਸ਼ੀਲ ਅਤੇ ਸੱਚਾਈ ਝਲਕਦੀ ਹੈ, ਜਾਂ ਅਸੀਂ ਕੇਵਲ ਗੱਲਾਂ ਤੱਕ ਸੀਮਿਤ ਹਾਂ?',
        en: 'Do compassion, humility, and honesty shine in our conduct, or only in our words?',
      },
      practicalApplication: {
        hi: 'आज हम बोलने से अधिक सुनने और किसी असहाय प्राणी की दयापूर्वक मदद करने का संकल्प लें।',
        pb: 'ਅੱਜ ਅਸੀਂ ਬੋਲਣ ਨਾਲੋਂ ਵੱਧ ਸੁਣਨ ਅਤੇ ਕਿਸੇ ਦੀ ਦਇਆ ਨਾਲ ਮਦਦ ਕਰਨ ਦਾ ਸੰਕਲਪ ਲਈਏ।',
        en: 'Speak less, listen attentively, and extend a gentle act of kindness today.',
      },
      samarpanPrayer: {
        hi: 'हे सत्यस्वरूप साहेब! हमें थोथी कथनी से बचाकर दया, शील और सत्यनाम के सच्चे आचरण की शक्ति दें।',
        pb: 'ਹੇ ਸਤਯਸਰੂਪ ਸਾਹੇਬ! ਸਾਨੂੰ ਥੋਥੀ ਕਥਨੀ ਤੋਂ ਬਚਾ ਕੇ ਦਇਆ, ਸ਼ੀਲ ਅਤੇ ਸਤਯਨਾਮ ਦਾ ਸੱਚਾ ਆਚਰਨ ਬਖ਼ਸ਼ੋ।',
        en: 'O Truthful Saheb! Save us from empty talk and bless us with lived compassion, humility, and Satyanaam.',
      },
    },
  ],
 'कहरा': [
    {
      id: 'bijak-kahara-1',
      type: 'pada',
      lines: {
        hi: [
 'काहे को रोवै बावरे, अपनो मन समुझाय।',
 'सतगुरु के उपदेश बिन, हीरा जनम बिलाय॥',
        ],
        pb: [
 'ਕਾਹੇ ਕੋ ਰੋਵੈ ਬਾਵਰੇ, ਅਪਨੋ ਮਨ ਸਮੁਝਾਇ।',
 'ਸਤਗੁਰੂ ਕੇ ਉਪਦੇਸ਼ ਬਿਨ, ਹੀਰਾ ਜਨਮ ਬਿਲਾਇ॥',
        ],
        en: [
 'Why grieve in delusion, O mind? Counsel and steady yourself;',
 'Without the Satguru’s guidance, this diamond of human birth slips away.',
        ],
      },
      bhavarth: {
        hi: 'लोक-गीत ‘कहरा’ की शैली में सतगुरु हमें जगाते हैं कि संसार के व्यर्थ शोक छोड़कर सतगुरु के ज्ञान से इस अमूल्य मनुष्य जन्म को सार्थक करें।',
        pb: 'ਲੋਕ-ਧੁਨ ‘ਕਹਰਾ’ ਰਾਹੀਂ ਸਤਗੁਰੂ ਸਾਨੂੰ ਸਮਝਾਉਂਦੇ ਹਨ ਕਿ ਵਿਅਰਥ ਚਿੰਤਾ ਛੱਡ ਕੇ ਸਤਗੁਰੂ-ਗਿਆਨ ਨਾਲ ਜੀਵਨ ਸਫਲ ਕਰੀਏ।',
        en: 'Using traditional folk cadence, Satguru Kabir awakens our minds from worldly sorrow toward spiritual purpose.',
      },
      contemplation: {
        hi: 'क्या हम इस हीरे जैसे अमूल्य मानव जीवन को व्यर्थ की चिंताओं में गँवा रहे हैं, या इसे सार्थक बनाने हेतु सजग हैं?',
        pb: 'ਕੀ ਅਸੀਂ ਇਸ ਹੀਰੇ ਵਰਗੇ ਅਮੋਲ ਮਨੁੱਖੀ ਜੀਵਨ ਨੂੰ ਵਿਅਰਥ ਚਿੰਤਾਵਾਂ ਵਿੱਚ ਗੁਆ ਰਹੇ ਹਾਂ?',
        en: 'Are we squandering this precious diamond of human life in anxious worry, or awakening to its true worth?',
      },
      practicalApplication: {
        hi: 'आज हम अतीत के पश्चाताप और भविष्य की व्यर्थ चिंता को त्यागकर वर्तमान क्षण में सत्यनाम के साथ कर्तव्य निभाएं।',
        pb: 'ਅੱਜ ਅਸੀਂ ਬੀਤੇ ਦਾ ਪਛਤਾਵਾ ਤੇ ਭਵਿੱਖ ਦੀ ਚਿੰਤਾ ਛੱਡ ਕੇ ਵਰਤਮਾਨ ਵਿੱਚ ਸਤਯਨਾਮ ਨਾਲ ਫ਼ਰਜ਼ ਨਿਭਾਈਏ।',
        en: 'Release regret and future anxiety today, living attentively in the present with Satyanaam.',
      },
      samarpanPrayer: {
        hi: 'हे सतगुरु देव! हमारे विचलित मन को समझाकर इस अमूल्य जीवन को आपकी पावन भक्ति में लगाने की सद्बुद्धि दें।',
        pb: 'ਹੇ ਸਤਗੁਰੂ ਦੇਵ! ਸਾਡੇ ਚੰਚਲ ਮਨ ਨੂੰ ਸਮਝਾ ਕੇ ਇਸ ਅਮੋਲ ਜੀਵਨ ਨੂੰ ਆਪ ਜੀ ਦੀ ਭਗਤੀ ਵਿੱਚ ਲਾਉਣ ਦੀ ਸਦਬੁੱਧੀ ਦਿਓ।',
        en: 'O Satguru Dev! Calm our restless minds and guide us to honor this precious human birth.',
      },
    },
  ],
 'बसंत': [
    {
      id: 'bijak-basant-1',
      type: 'pada',
      lines: {
        hi: [
 'मन मतिवारे भइले बसन्त, फूल्यो अम्बर गगन अनन्त।',
 'सत्यनाम रंग लागो भारी, खिली सुरति फुलवारी प्यारी॥',
        ],
        pb: [
 'ਮਨ ਮਤਿਵਾਰੇ ਭਇਲੇ ਬਸੰਤ, ਫੂਲ੍ਯੋ ਅੰਬਰ ਗਗਨ ਅਨੰਤ।',
 'ਸਤਯਨਾਮ ਰੰਗ ਲਾਗੋ ਭਾਰੀ, ਖਿਲੀ ਸੁਰਤਿ ਫੁਲਵਾਰੀ ਪਿਆਰੀ॥',
        ],
        en: [
 'Inner spring has blossomed in the awakened heart, filling the infinite sky with fragrance;',
 'Dyed deep in the hue of Satyanaam, the garden of consciousness blooms forever.',
        ],
      },
      bhavarth: {
        hi: 'आत्मज्ञान का वसंत जब हृदय में खिलता है, तब हमारी सुरति सत्यनाम के अविनाशी आनंद-रस से सराबोर हो उठती है।',
        pb: 'ਆਤਮ-ਗਿਆਨ ਦੀ ਬਸੰਤ ਜਦੋਂ ਹਿਰਦੇ ਵਿੱਚ ਖਿੜਦੀ ਹੈ ਤਾਂ ਸਾਡੀ ਸੁਰਤਿ ਸਤਯਨਾਮ ਦੇ ਅਨੰਦ ਨਾਲ ਭਰ ਜਾਂਦੀ ਹੈ।',
        en: 'When spiritual spring awakens inside, our consciousness blossoms forever in the joy of Satyanaam.',
      },
      contemplation: {
        hi: 'क्या हमारा हृदय क्रोध-ईर्ष्या की पतझड़ से निकलकर प्रेम और संतोष के आध्यात्मिक वसंत की ओर बढ़ रहा है?',
        pb: 'ਕੀ ਸਾਡਾ ਹਿਰਦਾ ਕ੍ਰੋਧ-ਈਰਖਾ ਦੀ ਪਤਝੜ ਤੋਂ ਨਿਕਲ ਕੇ ਪ੍ਰੇਮ ਤੇ ਸੰਤੋਖ ਦੀ ਬਸੰਤ ਵੱਲ ਵਧ ਰਿਹਾ ਹੈ?',
        en: 'Is our heart blossoming from the winter of resentment into the spring of love and serenity?',
      },
      practicalApplication: {
        hi: 'आज हम प्रसन्नचित्त रहकर अपने परिवार व सहकर्मियों के बीच मधुरता और उत्साह बाँटें।',
        pb: 'ਅੱਜ ਅਸੀਂ ਪ੍ਰਸੰਨ ਰਹਿ ਕੇ ਆਪਣੇ ਪਰਿਵਾਰ ਤੇ ਸਾਥੀਆਂ ਵਿੱਚ ਮਿਠਾਸ ਅਤੇ ਉਤਸ਼ਾਹ ਵੰਡੀਏ।',
        en: 'Share warmth, cheerfulness, and gratitude naturally with family and colleagues today.',
      },
      samarpanPrayer: {
        hi: 'हे आनंदस्वरूप साहेब! हमारे हृदय की फुलवारी को सत्यनाम के शाश्वत वसंत से सदा हरा-भरा रखें।',
        pb: 'ਹੇ ਅਨੰਦਸਰੂਪ ਸਾਹੇਬ! ਸਾਡੇ ਹਿਰਦੇ ਦੀ ਫੁਲਵਾੜੀ ਨੂੰ ਸਤਯਨਾਮ ਦੀ ਬਸੰਤ ਨਾਲ ਸਦਾ ਹਰਾ-ਭਰਾ ਰੱਖੋ।',
        en: 'O Blissful Saheb! Keep the garden of our hearts forever blooming in the spring of Satyanaam.',
      },
    },
  ],
 'चाँचर': [
    {
      id: 'bijak-chanchar-1',
      type: 'pada',
      lines: {
        hi: [
 'सतसंग खेलौ रंग भरी, मेटि सकल भ्रम जाल।',
 'सतगुरु शब्द पियारिया, बिनसै दुविधा काल॥',
        ],
        pb: [
 'ਸਤਿਸੰਗ ਖੇਲੌ ਰੰਗ ਭਰੀ, ਮੇਟਿ ਸਕਲ ਭ੍ਰਮ ਜਾਲ।',
 'ਸਤਗੁਰੂ ਸ਼ਬਦ ਪਿਆਰਿਆ, ਬਿਨਸੈ ਦੁਬਿਧਾ ਕਾਲ॥',
        ],
        en: [
 'Rejoice in holy Satsang, dissolving every net of illusion;',
 'Embracing the Satguru’s Word destroys all duality and fear.',
        ],
      },
      bhavarth: {
        hi: 'सत्संग और सतगुरु-शब्द के आनंद में ही सच्चा उत्सव है, जहाँ मन की सारी दुविधा और भय समाप्त हो जाते हैं।',
        pb: 'ਸਤਿਸੰਗ ਅਤੇ ਸਤਗੁਰੂ-ਸ਼ਬਦ ਦੇ ਅਨੰਦ ਵਿੱਚ ਹੀ ਸੱਚਾ ਉਤਸਵ ਹੈ, ਜਿੱਥੇ ਮਨ ਦੀ ਦੁਬਿਧਾ ਮਿਟ ਜਾਂਦੀ ਹੈ।',
        en: 'True celebration lies in Satsang and the Satguru’s Word, where doubt and fear dissolve.',
      },
      contemplation: {
        hi: 'हम अपना अधिकांश समय किस संगति में बिताते हैं—माया की चिंता बढ़ाने वाली संगति में, या सत्संग व सद्गुणों की संगति में?',
        pb: 'ਅਸੀਂ ਆਪਣਾ ਸਮਾਂ ਕਿਸ ਸੰਗਤ ਵਿੱਚ ਬਿਤਾਉਂਦੇ ਹਾਂ—ਚਿੰਤਾ ਵਧਾਉਣ ਵਾਲੀ ਸੰਗਤ ਵਿੱਚ, ਜਾਂ ਸਤਿਸੰਗ ਵਿੱਚ?',
        en: 'What company nourishes our minds daily—anxious gossip or uplifting Satsang?',
      },
      practicalApplication: {
        hi: 'आज हम कुछ समय श्रेष्ठ संतों की वाणी सुनने और सकारात्मक सत्संग चिंतन में लगाएं।',
        pb: 'ਅੱਜ ਅਸੀਂ ਕੁਝ ਸਮਾਂ ਸੰਤਾਂ ਦੀ ਬਾਣੀ ਸੁਣਨ ਅਤੇ ਸਤਿਸੰਗ ਚਿੰਤਨ ਵਿੱਚ ਲਗਾਈਏ।',
        en: 'Spend quiet time today reading or listening to uplifting sacred wisdom.',
      },
      samarpanPrayer: {
        hi: 'हे दयालु सतगुरु साहेब! हमें सदा संतों की पावन संगति और आपके सत्य शब्द का प्रेम प्रदान करें।',
        pb: 'ਹੇ ਦਿਆਲੂ ਸਤਗੁਰੂ ਸਾਹੇਬ! ਸਾਨੂੰ ਸਦਾ ਸੰਤਾਂ ਦੀ ਸੰਗਤ ਅਤੇ ਆਪ ਜੀ ਦੇ ਸੱਚੇ ਸ਼ਬਦ ਦਾ ਪ੍ਰੇਮ ਬਖ਼ਸ਼ੋ।',
        en: 'O Merciful Satguru Saheb! Keep us blessed with holy fellowship and love for Your Word.',
      },
    },
  ],
 'बेलि': [
    {
      id: 'bijak-beli-1',
      type: 'pada',
      lines: {
        hi: [
 'भक्ति बेलि बड़ि अद्भुत भाँती, सींची प्रेम सरोवर पाँती।',
 'सत्यनाम फल लाग्यो अमापा, मिटि गए जन्म-मरण संतापा॥',
        ],
        pb: [
 'ਭਗਤੀ ਬੇਲਿ ਬੜਿ ਅਦਭੁਤ ਭਾਂਤੀ, ਸਿੰਚੀ ਪ੍ਰੇਮ ਸਰੋਵਰ ਪਾਂਤੀ।',
 'ਸਤਯਨਾਮ ਫਲ ਲਾਗ੍ਯੋ ਅਮਾਪਾ, ਮਿਟਿ ਗਏ ਜਨਮ-ਮਰਣ ਸੰਤਾਪਾ॥',
        ],
        en: [
 'Wondrous is the creeper of pure devotion, nourished by the waters of love;',
 'Bearing the limitless fruit of Satyanaam, it ends all sorrow of birth and death.',
        ],
      },
      bhavarth: {
        hi: 'प्रेम और विनम्रता से सींची गई भक्ति की बेलि जब सत्यनाम रूपी फल देती है, तब जीव के समस्त कष्ट नष्ट हो जाते हैं।',
        pb: 'ਪ੍ਰੇਮ ਤੇ ਨਿਮਰਤਾ ਨਾਲ ਸਿੰਜੀ ਗਈ ਭਗਤੀ ਦੀ ਵੇਲ ਸਤਯਨਾਮ ਦਾ ਫਲ ਦਿੰਦੀ ਹੈ ਅਤੇ ਸਾਰੇ ਦੁੱਖ ਮਿਟਾ ਦਿੰਦੀ ਹੈ।',
        en: 'Watered with humility and love, the vine of devotion yields the immortal fruit of Satyanaam.',
      },
      contemplation: {
        hi: 'हम अपने भीतर किस लता को सींच रहे हैं—लोभ-ईर्ष्या की मायावी लता को, या प्रेम व सत्यनाम की भक्ति-बेलि को?',
        pb: 'ਅਸੀਂ ਆਪਣੇ ਅੰਦਰ ਕਿਸ ਵੇਲ ਨੂੰ ਸਿੰਜ ਰਹੇ ਹਾਂ—ਲੋਭ-ਈਰਖਾ ਦੀ ਵੇਲ ਨੂੰ, ਜਾਂ ਪ੍ਰੇਮ ਤੇ ਸਤਯਨਾਮ ਦੀ ਭਗਤੀ-ਵੇਲ ਨੂੰ?',
        en: 'Which vine are we watering daily—anxious ambition or loving devotion to Satyanaam?',
      },
      practicalApplication: {
        hi: 'आज हम ईर्ष्या या कड़वाहट के किसी भी विचार को तुरंत क्षमा और प्रेम से बदल दें।',
        pb: 'ਅੱਜ ਅਸੀਂ ਈਰਖਾ ਜਾਂ ਕੜਵਾਹਟ ਦੇ ਹਰ ਵਿਚਾਰ ਨੂੰ ਖਿਮਾ ਤੇ ਪ੍ਰੇਮ ਨਾਲ ਬਦਲ ਦੇਈਏ।',
        en: 'Immediately replace any trace of envy or bitterness today with forgiveness and goodwill.',
      },
      samarpanPrayer: {
        hi: 'हे सत्यनाम साहेब! हमारे हृदय में रोपी गई भक्ति की बेलि को अपनी कृपा के अमृत से सींचकर पल्लवित करें।',
        pb: 'ਹੇ ਸਤਯਨਾਮ ਸਾਹੇਬ! ਸਾਡੇ ਹਿਰਦੇ ਵਿੱਚ ਲਗਾਈ ਭਗਤੀ ਦੀ ਵੇਲ ਨੂੰ ਆਪਣੀ ਕਿਰਪਾ ਨਾਲ ਸਿੰਜੋ।',
        en: 'O Satyanaam Saheb! Water the tender vine of devotion in our hearts with Your grace.',
      },
    },
  ],
 'बिरहुली': [
    {
      id: 'bijak-birahuli-1',
      type: 'pada',
      lines: {
        hi: [
 'विरह भुवंगम पैसि के, कियो करेजे घाव।',
 'बिन सतगुरु के दरस बिन, जियत न कोई उपाव॥',
        ],
        pb: [
 'ਬਿਰਹੁ ਭੁਵੰਗਮ ਪੈਸਿ ਕੇ, ਕੀਓ ਕਰੇਜੇ ਘਾਵ।',
 'ਬਿਨ ਸਤਗੁਰੂ ਕੇ ਦਰਸ ਬਿਨ, ਜੀਅਤ ਨ ਕੋਈ ਉਪਾਵ॥',
        ],
        en: [
 'Sacred longing pierces the heart deeply for reunion with Truth;',
 'Without beholding the Satguru’s grace, nothing else can soothe the soul.',
        ],
      },
      bhavarth: {
        hi: 'सच्चे साधक के हृदय में परमात्म-मिलन की तीव्र विरह-वेदना जागती है, जो केवल सतगुरु-दर्शन और सत्यनाम से ही शांत होती है।',
        pb: 'ਸੱਚੇ ਸਾਧਕ ਦੇ ਹਿਰਦੇ ਵਿੱਚ ਪ੍ਰਭੂ-ਮਿਲਾਪ ਦੀ ਤੜਪ ਜਾਗਦੀ ਹੈ, ਜੋ ਕੇਵਲ ਸਤਗੁਰੂ-ਕਿਰਪਾ ਨਾਲ ਸ਼ਾਂਤ ਹੁੰਦੀ ਹੈ।',
        en: 'Pure spiritual longing burns away worldliness until the soul finds rest in Satguru’s grace.',
      },
      contemplation: {
        hi: 'क्या हमारे मन में कभी संसार के आकर्षणों से परे परमात्मा से मिलने की सच्ची तड़प व प्यास जगती है?',
        pb: 'ਕੀ ਸਾਡੇ ਮਨ ਵਿੱਚ ਕਦੇ ਸੰਸਾਰ ਤੋਂ ਪਰੇ ਪਰਮਾਤਮਾ ਨਾਲ ਮਿਲਾਪ ਦੀ ਸੱਚੀ ਤੜਪ ਜਾਗਦੀ ਹੈ?',
        en: 'Does our heart feel sincere spiritual yearning beyond passing worldly distractions?',
      },
      practicalApplication: {
        hi: 'आज हम रात्रि सोने से पहले ५ मिनट हृदय की गहराई से सतगुरु साहेब को पुकारकर धन्यवाद अर्पित करें।',
        pb: 'ਅੱਜ ਅਸੀਂ ਰਾਤ ਸੌਣ ਤੋਂ ਪਹਿਲਾਂ ੫ ਮਿੰਟ ਹਿਰਦੇ ਦੀ ਗਹਿਰਾਈ ਤੋਂ ਸਤਗੁਰੂ ਸਾਹੇਬ ਦਾ ਸ਼ੁਕਰਾਨਾ ਕਰੀਏ।',
        en: 'Offer 5 minutes of sincere, heartfelt prayer and gratitude to Satguru Saheb before sleep tonight.',
      },
      samarpanPrayer: {
        hi: 'हे हमारे प्राण-आधार सतगुरु साहेब! हमारे हृदय में आपके पावन मिलन और सत्यनाम की सच्ची लगन सदा जगाए रखें।',
        pb: 'ਹੇ ਸਾਡੇ ਪ੍ਰਾਣ-ਆਧਾਰ ਸਤਗੁਰੂ ਸਾਹੇਬ! ਸਾਡੇ ਹਿਰਦੇ ਵਿੱਚ ਆਪਣੇ ਮਿਲਾਪ ਤੇ ਸਤਯਨਾਮ ਦੀ ਸੱਚੀ ਲਗਨ ਜਗਾਈ ਰੱਖੋ।',
        en: 'O Sustainer of our souls, Satguru Saheb! Keep the flame of pure longing for Truth alive within us.',
      },
    },
  ],
 'हिंडोला': [
    {
      id: 'bijak-hindola-1',
      type: 'pada',
      lines: {
        hi: [
 'सुरति हिण्डोले झूलत हंसा, गगन मण्डल उजियारा।',
 'अमर लोक की पवन चलै तहँ, सत्यनाम अधारा॥',
        ],
        pb: [
 'ਸੁਰਤਿ ਹਿੰਡੋਲੇ ਝੂਲਤ ਹੰਸਾ, ਗਗਨ ਮੰਡਲ ਉਜਿਆਰਾ।',
 'ਅਮਰ ਲੋਕ ਕੀ ਪਵਨ ਚਲੈ ਤਹਾਂ, ਸਤਯਨਾਮ ਅਧਾਰਾ॥',
        ],
        en: [
 'The awakened soul swings in bliss upon the inner cradle of radiant light;',
 'Fanned by the gentle breeze of Amar Lok, anchored in Satyanaam.',
        ],
      },
      bhavarth: {
        hi: 'ध्यान की उच्च अवस्था में साधक की सुरति अंतर्जगत के अनहद आनंद रूपी हिण्डोले पर झूलती हुई परम विश्राम पाती है।',
        pb: 'ਧਿਆਨ ਦੀ ਉੱਚ ਅਵਸਥਾ ਵਿੱਚ ਸਾਧਕ ਦੀ ਸੁਰਤਿ ਅੰਦਰੂਨੀ ਅਨਹਦ ਅਨੰਦ ਦੇ ਝੂਲੇ ਤੇ ਝੂਲਦੀ ਹੈ।',
        en: 'In deep meditation, consciousness rests joyfully in the radiant inner swing anchored by Satyanaam.',
      },
      contemplation: {
        hi: 'क्या हम सुख-दुःख और जन्म-मरण के झूले में फँसे रहना चाहते हैं, या सत्यनाम के अचल आसन पर स्थिर होना चाहते हैं?',
        pb: 'ਕੀ ਅਸੀਂ ਸੁੱਖ-ਦੁੱਖ ਦੇ ਝੂਲੇ ਵਿੱਚ ਫਸੇ ਰਹਿਣਾ ਚਾਹੁੰਦੇ ਹਾਂ, ਜਾਂ ਸਤਯਨਾਮ ਦੇ ਅਟੱਲ ਆਸਣ ਉੱਤੇ ਸਥਿਰ ਹੋਣਾ ਚਾਹੁੰਦੇ ਹਾਂ?',
        en: 'Shall we remain tossed by the swing of highs and lows, or rest steady in Satyanaam?',
      },
      practicalApplication: {
        hi: 'आज हम प्रशंसा में अहंकार न करें और निंदा में निराश न हों—दोनों स्थितियों में समभाव रखें।',
        pb: 'ਅੱਜ ਅਸੀਂ ਪ੍ਰਸ਼ੰਸਾ ਵਿੱਚ ਹੰਕਾਰ ਨਾ ਕਰੀਏ ਅਤੇ ਨਿੰਦਾ ਵਿੱਚ ਨਿਰਾਸ਼ ਨਾ ਹੋਈਏ—ਦੋਹਾਂ ਵਿੱਚ ਸਮਭਾਵ ਰੱਖੀਏ।',
        en: 'Remain balanced today amidst both praise and criticism, anchored in inner equanimity.',
      },
      samarpanPrayer: {
        hi: 'हे अचल अविनाशी सतगुरु साहेब! हमें कर्मों के उतार-चढ़ाव से निकालकर सत्यनाम के शाश्वत विश्राम में स्थिर करें।',
        pb: 'ਹੇ ਅਚਲ ਅਵਿਨਾਸ਼ੀ ਸਤਗੁਰੂ ਸਾਹੇਬ! ਸਾਨੂੰ ਕਰਮਾਂ ਦੇ ਝੂਲੇ ਤੋਂ ਕੱਢ ਕੇ ਸਤਯਨਾਮ ਦੇ ਸਦੀਵੀ ਵਿਸ਼ਰਾਮ ਵਿੱਚ ਸਥਿਰ ਕਰੋ।',
        en: 'O Unchanging Satguru Saheb! Lift us from restless fluctuation into the lasting peace of Satyanaam.',
      },
    },
  ],
 'साखी': [
    {
      id: 'bijak-sakhi-1',
      type: 'sakhi',
      lines: {
        hi: ['साखी आँखि ज्ञान की, समुझि देखु मन माहिं।', 'बिन साखी संसार का, झगड़ा छूटत नाहिं॥'],
        pb: ['ਸਾਖੀ ਆਂਖਿ ਗਿਆਨ ਕੀ, ਸਮੁਝਿ ਦੇਖੁ ਮਨ ਮਾਹਿ।', 'ਬਿਨ ਸਾਖੀ ਸੰਸਾਰ ਕਾ, ਝਗੜਾ ਛੂਟਤ ਨਾਹਿ॥'],
        en: ['The Sakhi is the eye of wisdom; look and understand within your mind.', 'Without the Sakhi, the conflicts of this world never cease.'],
      },
      bhavarth: {
        hi: 'साखी ज्ञान की आँख है। इसके प्रत्यक्ष बोध के बिना संसार के भ्रम और क्लेश दूर नहीं हो सकते।',
        pb: 'ਸਾਖੀ ਗਿਆਨ ਦੀ ਅੱਖ ਹੈ; ਇਸ ਤੋਂ ਬਿਨਾਂ ਸੰਸਾਰ ਦੇ ਭਰਮ ਦੂਰ ਨਹੀਂ ਹੁੰਦੇ।',
        en: 'The Sakhi provides clear spiritual vision to rise above worldly conflict and illusion.',
      },
      contemplation: {
        hi: 'क्या हम किसी समस्या के समय क्रोध से निर्णय लेते हैं, या साखी रूपी ज्ञान की आँख से सत्य देखकर शांत समाधान खोजते हैं?',
        pb: 'ਕੀ ਅਸੀਂ ਸਮੱਸਿਆ ਸਮੇਂ ਕ੍ਰੋਧ ਨਾਲ ਫ਼ੈਸਲਾ ਲੈਂਦੇ ਹਾਂ, ਜਾਂ ਸਾਖੀ ਰੂਪੀ ਗਿਆਨ ਦੀ ਅੱਖ ਨਾਲ ਸ਼ਾਂਤ ਹੱਲ ਲੱਭਦੇ ਹਾਂ?',
        en: 'During conflict, do we react blindly or look through the clear eye of spiritual wisdom?',
      },
      practicalApplication: {
        hi: 'आज हम किसी मतभेद में पड़ने से पहले २ क्षण रुककर शांत विवेक से बात करें।',
        pb: 'ਅੱਜ ਅਸੀਂ ਕਿਸੇ ਮਤਭੇਦ ਸਮੇਂ ੨ ਪਲ ਰੁਕ ਕੇ ਸ਼ਾਂਤ ਵਿਵੇਕ ਨਾਲ ਗੱਲ ਕਰੀਏ।',
        en: 'Pause briefly before replying in any disagreement today so wisdom guides our tone.',
      },
      samarpanPrayer: {
        hi: 'हे सतगुरु कबीर साहेब! हमें अपनी पावन साखियों रूपी ज्ञान-दृष्टि प्रदान करें जिससे हमारे भीतर के सारे झगड़े शांत हों।',
        pb: 'ਹੇ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ! ਸਾਨੂੰ ਆਪਣੀਆਂ ਪਾਵਨ ਸਾਖੀਆਂ ਰੂਪੀ ਗਿਆਨ-ਦ੍ਰਿਸ਼ਟੀ ਬਖ਼ਸ਼ੋ।',
        en: 'O Satguru Kabir Saheb! Grant us the clear vision of Your Sakhis to bring peace to our minds.',
      },
    },
    {
      id: 'bijak-sakhi-2',
      type: 'sakhi',
      lines: {
        hi: ['कबीर सुमिरन सार है, और सकल जंजाल।', 'आदि अंत सब सोधिया, दूजा देख्या काल॥'],
        pb: ['ਕਬੀਰ ਸਿਮਰਨ ਸਾਰ ਹੈ, ਔਰ ਸਕਲ ਜੰਜਾਲ।', 'ਆਦਿ ਅੰਤ ਸਭ ਸੋਧਿਆ, ਦੂਜਾ ਦੇਖਿਆ ਕਾਲ॥'],
        en: ['Satguru Kabir proclaims: Remembrance of Naam is the sole essence; all else is transient snare.', 'Examining beginning to end, everything apart from Truth belongs to passing time.'],
      },
      bhavarth: {
        hi: 'समस्त ग्रंथों और जीवन अनुभवों का निचोड़ यही है कि एकमात्र सत्यनाम का सुमिरन ही सार है; शेष सांसारिक प्रपंच समय के अधीन नष्ट हो जाने वाले हैं।',
        pb: 'ਸਾਰੇ ਗ੍ਰੰਥਾਂ ਦਾ ਨਿਚੋੜ ਇਹੀ ਹੈ ਕਿ ਕੇਵਲ ਸਤਯਨਾਮ ਦਾ ਸਿਮਰਨ ਹੀ ਸਾਰ ਹੈ।',
        en: 'Satyanaam remembrance stands as the sole enduring essence amid passing distractions.',
      },
      contemplation: {
        hi: 'हम प्रतिदिन किन बातों को जीवन का ‘सार’ समझकर अपनी ऊर्जा लगा रहे हैं?',
        pb: 'ਅਸੀਂ ਰੋਜ਼ਾਨਾ ਕਿਹੜੀਆਂ ਗੱਲਾਂ ਨੂੰ ਜੀਵਨ ਦਾ ‘ਸਾਰ’ ਸਮਝ ਕੇ ਆਪਣੀ ਊਰਜਾ ਲਾ ਰਹੇ ਹਾਂ?',
        en: 'Where are we investing our finest energy each day—in passing distractions or enduring Truth?',
      },
      practicalApplication: {
        hi: 'आज हम दिन की प्राथमिकता तय करते समय सत्यनाम सुमिरन व सेवा को सबसे पहला स्थान दें।',
        pb: 'ਅੱਜ ਅਸੀਂ ਦਿਨ ਦੀਆਂ ਤਰਜੀਹਾਂ ਵਿੱਚ ਸਤਯਨਾਮ ਸਿਮਰਨ ਤੇ ਸੇਵਾ ਨੂੰ ਪਹਿਲਾ ਸਥਾਨ ਦੇਈਏ।',
        en: 'Give Satyanaam remembrance and honest kindness top priority in today’s schedule.',
      },
      samarpanPrayer: {
        hi: 'हे सत्यनाम साहेब! हमें व्यर्थ जंजालों से हटाकर एकमात्र सार—आपके सत्यनाम—से जोड़े रखें।',
        pb: 'ਹੇ ਸਤਯਨਾਮ ਸਾਹੇਬ! ਸਾਨੂੰ ਵਿਅਰਥ ਜੰਜਾਲਾਂ ਤੋਂ ਹਟਾ ਕੇ ਆਪਣੇ ਸਤਯਨਾਮ ਨਾਲ ਜੋੜੀ ਰੱਖੋ।',
        en: 'O Satyanaam Saheb! Keep us anchored to the sole essence—Your Sacred Name.',
      },
    },
    {
      id: 'bijak-sakhi-3',
      type: 'sakhi',
      lines: {
        hi: ['चाह गई चिंता मिटी, मनवा बेपरवाह।', 'जिनको कछु नहिं चाहिये, वे साहन के साह॥'],
        pb: ['ਚਾਹ ਗਈ ਚਿੰਤਾ ਮਿਟੀ, ਮਨਵਾ ਬੇਪਰਵਾਹ।', 'ਜਿਨ ਕਉ ਕਛੁ ਨਹਿ ਚਾਹੀਐ, ਵੇ ਸਾਹਨ ਕੇ ਸਾਹ॥'],
        en: ['When craving departs, worry vanishes and the heart rests carefree;', 'Those who desire nothing selfishly are the true kings among emperors.'],
      },
      bhavarth: {
        hi: 'चिंता की जड़ केवल अनावश्यक कामना है; जिस साधक की लालसा शांत हो जाती है, वह भीतर से शहंशाहों का भी शहंशाह बन जाता है।',
        pb: 'ਚਿੰਤਾ ਦੀ ਜੜ੍ਹ ਕੇਵਲ ਬੇਲੋੜੀ ਕਾਮਨਾ ਹੈ; ਸੰਤੋਖੀ ਸਾਧਕ ਸ਼ਹਿਨਸ਼ਾਹਾਂ ਦਾ ਸ਼ਹਿਨਸ਼ਾਹ ਹੁੰਦਾ ਹੈ।',
        en: 'Releasing anxious greed grants sovereign inner peace.',
      },
      contemplation: {
        hi: 'क्या हमारी बेचैनी वस्तुओं की कमी के कारण है, या अनंत तृष्णाओं के कारण?',
        pb: 'ਕੀ ਸਾਡੀ ਬੇਚੈਨੀ ਚੀਜ਼ਾਂ ਦੀ ਕਮੀ ਕਾਰਨ ਹੈ, ਜਾਂ ਬੇਅੰਤ ਤ੍ਰਿਸ਼ਨਾਵਾਂ ਕਾਰਨ?',
        en: 'Does our restlessness come from true lack, or from endless craving?',
      },
      practicalApplication: {
        hi: 'आज हम जो कुछ हमारे पास है, उसके प्रति हृदय से संतोष और धन्यवाद व्यक्त करें।',
        pb: 'ਅੱਜ ਸਾਡੇ ਕੋਲ ਜੋ ਵੀ ਹੈ, ਉਸ ਲਈ ਹਿਰਦੇ ਤੋਂ ਸੰਤੋਖ ਤੇ ਧੰਨਵਾਦ ਪ੍ਰਗਟ ਕਰੀਏ।',
        en: 'Express genuine gratitude and contentment today for what we already have.',
      },
      samarpanPrayer: {
        hi: 'हे दाता सतगुरु साहेब! हमें संतोष की वह सच्ची बादशाही दें जिससे हमारा मन सदा चिंतामुक्त और आनंदित रहे।',
        pb: 'ਹੇ ਦਾਤਾ ਸਤਗੁਰੂ ਸਾਹੇਬ! ਸਾਨੂੰ ਸੰਤੋਖ ਦੀ ਉਹ ਸੱਚੀ ਬਾਦਸ਼ਾਹੀ ਦਿਓ ਜਿਸ ਨਾਲ ਮਨ ਸਦਾ ਚਿੰਤਾ-ਮੁਕਤ ਰਹੇ।',
        en: 'O Generous Satguru Saheb! Bless us with the royal contentment that frees the heart from worry.',
      },
    },
  ],
};

export const BIJAK_GRANTH: MasterGranth = {
  id: 'bijak-granth',
  slug: 'bijak',
  title: {
    hi: 'श्री कबीर बीजक (११ मुख्य अंग)',
    pb: 'ਸ਼੍ਰੀ ਕਬੀਰ ਬੀਜਕ (੧੧ ਮੁੱਖ ਅੰਗ)',
    en: 'Sri Kabir Bijak (11 Canonical Sections)',
  },
  shortTitle: {
    hi: 'श्री कबीर बीजक',
    pb: 'ਸ਼੍ਰੀ ਕਬੀਰ ਬੀਜਕ',
    en: 'Sri Kabir Bijak',
  },
  subtitle: {
    hi: 'कबीर पंथ का सबसे मौलिक और प्रामाणिक ग्रंथ — ११ पावन अंगों का दिव्य संकलन',
    pb: 'ਕਬੀਰ ਪੰਥ ਦਾ ਸਭ ਤੋਂ ਮੌਲਿਕ ਅਤੇ ਪ੍ਰਮਾਣਿਕ ਗ੍ਰੰਥ — ੧੧ ਪਾਵਨ ਅੰਗਾਂ ਦਾ ਦਿਵਯ ਸੰਗ੍ਰਹਿ',
    en: 'The Most Foundational & Authoritative Scripture of Kabir Panth — 11 Sacred Sections',
  },
  category: 'mool-granth',
  iconName: 'Book',
  bannerColor: 'from-orange-700 to-red-800',
  accentColor: 'text-orange-700',
  totalChapters: 11,
  estimatedHours: {
    hi: '३० घण्टे स्वाध्याय',
    pb: '੩੦ ਘੰਟੇ ਅਧਿਐਨ',
    en: '30 Hours Study',
  },
  description: {
    hi: 'श्री कबीर बीजक कबीर पंथ का सबसे मौलिक और प्रामाणिक ग्रंथ है, जो आत्मा के भीतर छिपे \'सत्यनाम\' के खजाने का मार्ग दिखाता है। इसमें ११ प्रमुख अंगों (रमैनी से लेकर साखी तक) का पावन संकलन है।',
    pb: 'ਸ਼੍ਰੀ ਕਬੀਰ ਬੀਜਕ ਕਬੀਰ ਪੰਥ ਦਾ ਸਭ ਤੋਂ ਮੌਲਿਕ ਅਤੇ ਪ੍ਰਮਾਣਿਕ ਗ੍ਰੰਥ ਹੈ, ਜੋ ਆਤਮਾ ਦੇ ਅੰਦਰ ਛੁਪੇ \'ਸਤਯਨਾਮ\' ਦੇ ਖ਼ਜ਼ਾਨੇ ਦਾ ਮਾਰਗ ਦਿਖਾਉਂਦਾ ਹੈ।',
    en: "Sri Kabir Bijak is the foundational and most authoritative scripture of Kabir Panth, guiding us toward the hidden treasure of 'Satyanaam' across all 11 canonical sections.",
  },
  chapters: BIJAK_11_SECTIONS.map((sec) => {
    const rawVerses = BIJAK_SECTION_VERSES[sec.title] || [];
    const enrichedVerses = rawVerses.map((v) => enrichVerseWith5Steps(v, sec.title));
    return {
      id: sec.id,
      sectionId: sec.id,
      chapterNumber: sec.chapterNumber,
      title: {
        hi: `${sec.chapterNumber}. ${sec.title} (${sec.canonicalCountLabel.hi})`,
        pb: `${sec.chapterNumber}. ${sec.pbTitle} (${sec.canonicalCountLabel.pb})`,
        en: `${sec.chapterNumber}. ${sec.enTitle} (${sec.canonicalCountLabel.en})`,
      },
      subtitle: {
        hi: sec.summary.hi,
        pb: sec.summary.pb,
        en: sec.summary.en,
      },
      description: {
        hi: `${sec.title} (${sec.canonicalCountLabel.hi}) – ${sec.summary.hi}`,
        pb: `${sec.pbTitle} (${sec.canonicalCountLabel.pb}) – ${sec.summary.pb}`,
        en: `${sec.enTitle} (${sec.canonicalCountLabel.en}) – ${sec.summary.en}`,
      },
      verses: enrichedVerses,
    };
  }),
};
