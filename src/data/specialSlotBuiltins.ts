import { Language } from '../types';

export interface AmritvaniBuiltinEntry {
  id: string;
  order: number;
  title: { hi: string; pb: string; en: string };
  lines: { hi: string[]; pb: string[]; en: string[] };
  shabdarth: Array<{ word: string; meaning: { hi: string; pb: string; en: string } }>;
  bhavarth: { hi: string; pb: string; en: string };
  chintan: { hi: string; pb: string; en: string };
  acharana: { hi: string; pb: string; en: string };
  samarpan: { hi: string; pb: string; en: string };
}

export const BUILTIN_AMRITVANI_ENTRIES: AmritvaniBuiltinEntry[] = [
  {
    id: 'amritvani-1',
    order: 1,
    title: {
      hi: '१. सत्यनाम सार अमृतवाणी — गुरु गोविंद दोऊ खड़े',
      pb: '੧. ਸਤਯਨਾਮ ਸਾਰ ਅੰਮ੍ਰਿਤਬਾਣੀ — ਗੁਰੂ ਗੋਬਿੰਦ ਦੋਊ ਖੜੇ',
      en: '1. Satyanaam Essence — The Satguru Reveals the Supreme',
    },
    lines: {
      hi: [
        'गुरु गोविन्द दोऊ खड़े, काके लागूँ पाँय ।',
        'बलिहारी गुरु आपने, जिन गोविन्द दियो बताय ॥',
      ],
      pb: [
        'ਗੁਰੂ ਗੋਬਿੰਦ ਦੋਊ ਖੜੇ, ਕਾਕੇ ਲਾਗੂੰ ਪਾਂਯ ।',
        'ਬਲਿਹਾਰੀ ਗੁਰੂ ਆਪਨੇ, ਜਿਨ ਗੋਬਿੰਦ ਦਿਯੋ ਬਤਾਯ ॥',
      ],
      en: [
        'Guru Govind dou khade, kaake laagoon paany |',
        'Balihaari Guru aapne, jin Govind diyo bataay ||',
      ],
    },
    shabdarth: [
      { word: 'गुरु / सतगुरु', meaning: { hi: 'सत्य का बोध कराने वाले समर्थ सतगुरु', pb: 'ਸੱਚ ਦਾ ਬੋਧ ਕਰਾਉਣ ਵਾਲੇ ਸਮਰੱਥ ਸਤਗੁਰੂ', en: 'The Enlightened Master revealing Truth' } },
      { word: 'बलिहारी', meaning: { hi: 'समर्पण व अनंत कृतज्ञता', pb: 'ਸਮਰਪਣ ਤੇ ਬੇਅੰਤ ਸ਼ੁਕਰਾਨਾ', en: 'Heartfelt gratitude and surrender' } },
      { word: 'गोविन्द', meaning: { hi: 'परमात्मा / सत्यनाम का दिव्य अनुभव', pb: 'ਪਰਮਾਤਮਾ / ਸਤਯਨਾਮ ਦਾ ਦਿਵਯ ਅਨੁਭਵ', en: 'The Supreme Lord / Satyanaam' } },
    ],
    bhavarth: {
      hi: 'जब सतगुरु और परमात्मा दोनों समक्ष हों, तो सर्वप्रथम सतगुरु के चरणों में वंदना करनी चाहिए, क्योंकि सतगुरु की कृपा और ज्ञान-चक्षु से ही जीव को परमात्मा व सत्यनाम का साक्षात्कार होता है।',
      pb: 'ਜਦੋਂ ਸਤਗੁਰੂ ਅਤੇ ਪਰਮਾਤਮਾ ਦੋਵੇਂ ਸਾਹਮਣੇ ਹੋਣ, ਤਾਂ ਸਭ ਤੋਂ ਪਹਿਲਾਂ ਸਤਗੁਰੂ ਦੇ ਚਰਨਾਂ ਵਿੱਚ ਬੰਦਨਾ ਕਰਨੀ ਚਾਹੀਦੀ ਹੈ, ਕਿਉਂਕਿ ਸਤਗੁਰੂ ਦੀ ਕਿਰਪਾ ਨਾਲ ਹੀ ਪਰਮਾਤਮਾ ਤੇ ਸਤਯਨਾਮ ਦੀ ਪਛਾਣ ਹੁੰਦੀ ਹੈ।',
      en: 'When both the Satguru and the Supreme stand before the seeker, one bows first to the Satguru, for it is through the Satguru’s grace and guidance that the Divine and Satyanaam are revealed.',
    },
    chintan: {
      hi: 'क्या हम अपने जीवन में प्राप्त ज्ञान और मार्गदर्शन के प्रति विनम्र कृतज्ञता रखते हैं?',
      pb: 'ਕੀ ਅਸੀਂ ਆਪਣੇ ਜੀਵਨ ਵਿੱਚ ਪ੍ਰਾਪਤ ਗਿਆਨ ਅਤੇ ਮਾਰਗਦਰਸ਼ਨ ਪ੍ਰਤੀ ਨਿਮਰ ਸ਼ੁਕਰਾਨਾ ਰੱਖਦੇ ਹਾਂ?',
      en: 'Do we cultivate humble gratitude toward the spiritual light that guides our life?',
    },
    acharana: {
      hi: 'आज हम प्रातःकाल उठकर सतगुरु वंदना करें और अहंकार त्यागकर हर कार्य सेवा व विनम्रता से करें।',
      pb: 'ਅੱਜ ਅਸੀਂ ਸਵੇਰੇ ਉੱਠ ਕੇ ਸਤਗੁਰੂ ਬੰਦਨਾ ਕਰੀਏ ਅਤੇ ਹੰਕਾਰ ਛੱਡ ਕੇ ਹਰ ਕੰਮ ਨਿਮਰਤਾ ਤੇ ਸੇਵਾ ਨਾਲ ਕਰੀਏ।',
      en: 'Begin today with respectful remembrance of the Satguru, letting go of pride in every interaction.',
    },
    samarpan: {
      hi: 'हे सतगुरु कबीर साहेब! हमारे हृदय में सदा आपकी पावन कृपा और सत्यनाम का प्रकाश बना रहे।',
      pb: 'ਹੇ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ! ਸਾਡੇ ਹਿਰਦੇ ਵਿੱਚ ਸਦਾ ਤੁਹਾਡੀ ਪਾਵਨ ਕਿਰਪਾ ਅਤੇ ਸਤਯਨਾਮ ਦਾ ਪ੍ਰਕਾਸ਼ ਬਣਿਆ ਰਹੇ।',
      en: 'O Satguru Kabir Saheb! May Your gracious wisdom and the light of Satyanaam ever shine in our hearts.',
    },
  },
  {
    id: 'amritvani-2',
    order: 2,
    title: {
      hi: '२. प्रेम व करुणा की अमृतवाणी — ऐसी वाणी बोलिए',
      pb: '੨. ਪ੍ਰੇਮ ਤੇ ਦਇਆ ਦੀ ਅੰਮ੍ਰਿਤਬਾਣੀ — ਐਸੀ ਬਾਣੀ ਬੋਲੀਏ',
      en: '2. Nectar of Gentle Speech — Aisi Vaani Boliye',
    },
    lines: {
      hi: [
        'ऐसी वाणी बोलिए, मन का आपा खोय ।',
        'औरन को शीतल करै, आपहु शीतल होय ॥',
      ],
      pb: [
        'ਐਸੀ ਬਾਣੀ ਬੋਲੀਏ, ਮਨ ਕਾ ਆਪਾ ਖੋਯ ।',
        'ਔਰਨ ਕੋ ਸ਼ੀਤਲ ਕਰੈ, ਆਪਹੁ ਸ਼ੀਤਲ ਹੋਯ ॥',
      ],
      en: [
        'Aisi vaani boliye, man ka aapaa khoy |',
        'Auran ko sheetal karai, aapahu sheetal hoy ||',
      ],
    },
    shabdarth: [
      { word: 'मन का आपा', meaning: { hi: 'अहंकार, क्रोध व कड़वाहट', pb: 'ਹੰਕਾਰ, ਕ੍ਰੋਧ ਤੇ ਕੁੜੱਤਣ', en: 'Ego, pride, and harshness' } },
      { word: 'शीतल', meaning: { hi: 'शांत, मधुर व सुखदायी', pb: 'ਸ਼ਾਂਤ, ਮਿੱਠਾ ਤੇ ਸੁਖਦਾਈ', en: 'Cool, peaceful, and soothing' } },
    ],
    bhavarth: {
      hi: 'हमें अपने मन के अहंकार को त्यागकर ऐसी मधुर, विनम्र और प्रेमपूर्ण वाणी बोलनी चाहिए कि सुनने वालों के हृदय को शांति व शीतलता मिले और हमारा स्वयं का अंतःकरण भी शांत हो जाए।',
      pb: 'ਸਾਨੂੰ ਆਪਣੇ ਮਨ ਦਾ ਹੰਕਾਰ ਤਿਆਗ ਕੇ ਅਜਿਹੀ ਮਿੱਠੀ ਤੇ ਨਿਮਰ ਬਾਣੀ ਬੋਲਣੀ ਚਾਹੀਦੀ ਹੈ ਕਿ ਸੁਣਨ ਵਾਲਿਆਂ ਦੇ ਹਿਰਦੇ ਨੂੰ ਸ਼ਾਂਤੀ ਮਿਲੇ ਅਤੇ ਸਾਡਾ ਆਪਣਾ ਮਨ ਵੀ ਸ਼ੀਤਲ ਹੋ ਜਾਵੇ।',
      en: 'Setting aside ego, we should speak words so gentle and loving that they bring peace to others while cooling and calming our own heart as well.',
    },
    chintan: {
      hi: 'क्या हमारे शब्दों से किसी का मन शांत होता है या आहत? बोलने से पहले एक क्षण विचार करें।',
      pb: 'ਕੀ ਸਾਡੇ ਬੋਲਾਂ ਨਾਲ ਕਿਸੇ ਦਾ ਮਨ ਸ਼ਾਂਤ ਹੁੰਦਾ ਹੈ ਜਾਂ ਦੁਖੀ? ਬੋਲਣ ਤੋਂ ਪਹਿਲਾਂ ਇੱਕ ਪਲ ਸੋਚੀਏ।',
      en: 'Do our words bring calm or distress to others? Pause for a breath before speaking.',
    },
    acharana: {
      hi: 'आज हम परिवार, सहकर्मियों और परिचितों से अत्यंत विनम्र, धैर्यपूर्ण व मधुर स्वर में संवाद करें।',
      pb: 'ਅੱਜ ਅਸੀਂ ਪਰਿਵਾਰ ਅਤੇ ਸਭਨਾਂ ਨਾਲ ਬਹੁਤ ਨਿਮਰ, ਧੀਰਜਵਾਨ ਤੇ ਮਿੱਠੇ ਬੋਲਾਂ ਵਿੱਚ ਗੱਲਬਾਤ ਕਰੀਏ।',
      en: 'Practice soft, patient, and uplifting speech in every conversation today.',
    },
    samarpan: {
      hi: 'हे सत्यनाम दाता साहेब! हमारी रसना पर सदा सत्य, प्रेम और शीतलता का वास हो।',
      pb: 'ਹੇ ਸਤਯਨਾਮ ਦਾਤਾ ਸਾਹੇਬ! ਸਾਡੀ ਜ਼ੁਬਾਨ ਉੱਤੇ ਸਦਾ ਸੱਚ, ਪ੍ਰੇਮ ਅਤੇ ਸ਼ੀਤਲਤਾ ਦਾ ਵਾਸ ਹੋਵੇ।',
      en: 'O Giver of Satyanaam! May truth, love, and serenity always grace our speech.',
    },
  },
  {
    id: 'amritvani-3',
    order: 3,
    title: {
      hi: '३. अंतर-खोज अमृतवाणी — कस्तूरी कुंडल बसै',
      pb: '੩. ਅੰਤਰ-ਖੋਜ ਅੰਮ੍ਰਿਤਬਾਣੀ — ਕਸਤੂਰੀ ਕੁੰਡਲ ਬਸੈ',
      en: '3. Seeking Within — Kasturi Kundal Basai',
    },
    lines: {
      hi: [
        'कस्तूरी कुंडल बसै, मृग ढूँढै बन माँहि ।',
        'ऐसे घट घट साहेब है, दुनिया देखे नाँहि ॥',
      ],
      pb: [
        'ਕਸਤੂਰੀ ਕੁੰਡਲ ਬਸੈ, ਮ੍ਰਿਗ ਢੂੰਢੈ ਬਨ ਮਾਂਹਿ ।',
        'ਐਸੇ ਘਟ ਘਟ ਸਾਹੇਬ ਹੈ, ਦੁਨੀਆ ਦੇਖੇ ਨਾਂਹਿ ॥',
      ],
      en: [
        'Kasturi kundal basai, mrig dhoondhai ban maanhi |',
        'Aise ghat ghat Saheb hai, duniya dekhe naanhi ||',
      ],
    },
    shabdarth: [
      { word: 'कुंडल', meaning: { hi: 'नाभि (भीतर का केंद्र)', pb: 'ਨਾਭੀ (ਅੰਦਰੂਨੀ ਕੇਂਦਰ)', en: 'The inner navel / core within' } },
      { word: 'घट घट', meaning: { hi: 'प्रत्येक हृदय व प्राण के भीतर', pb: 'ਹਰ ਹਿਰਦੇ ਤੇ ਪ੍ਰਾਣ ਦੇ ਅੰਦਰ', en: 'Within every heart and being' } },
    ],
    bhavarth: {
      hi: 'जिस प्रकार कस्तूरी मृग की नाभि में ही सुगंध होती है, किंतु वह भ्रमवश उसे जंगल में खोजता फिरता है; ठीक उसी प्रकार अविनाशी साहेब (सत्यनाम) हर हृदय के भीतर विराजमान हैं, पर अज्ञान के कारण मनुष्य बाहर भटकता है।',
      pb: 'ਜਿਵੇਂ ਕਸਤੂਰੀ ਹਿਰਨ ਦੀ ਨਾਭੀ ਵਿੱਚ ਹੀ ਸੁਗੰਧ ਹੁੰਦੀ ਹੈ, ਪਰ ਉਹ ਭਰਮ ਕਰਕੇ ਜੰਗਲ ਵਿੱਚ ਲੱਭਦਾ ਫਿਰਦਾ ਹੈ; ਉਸੇ ਤਰ੍ਹਾਂ ਸਾਹੇਬ ਹਰ ਹਿਰਦੇ ਵਿੱਚ ਵੱਸਦੇ ਹਨ, ਪਰ ਮਨੁੱਖ ਬਾਹਰ ਭਟਕਦਾ ਹੈ।',
      en: 'Just as the musk fragrance resides within the deer itself yet it searches the forest in confusion, the Eternal Saheb dwells within every heart while humanity searches outwardly.',
    },
    chintan: {
      hi: 'हम सच्चे सुख और शांति की खोज बाहरी वस्तुओं में कर रहे हैं या अपने अंतःकरण में?',
      pb: 'ਅਸੀਂ ਸੱਚੇ ਸੁੱਖ ਅਤੇ ਸ਼ਾਂਤੀ ਦੀ ਖੋਜ ਬਾਹਰੀ ਵਸਤੂਆਂ ਵਿੱਚ ਕਰ ਰਹੇ ਹਾਂ ਜਾਂ ਆਪਣੇ ਹਿਰਦੇ ਵਿੱਚ?',
      en: 'Are we looking for lasting peace in outer possessions or cultivating it in stillness within?',
    },
    acharana: {
      hi: 'आज कम से कम १० मिनट आँखें मूँदकर मौन में बैठें और श्वास-श्वास में सत्यनाम का अनुभव करें।',
      pb: 'ਅੱਜ ਘੱਟੋ-ਘੱਟ ੧੦ ਮਿੰਟ ਅੱਖਾਂ ਬੰਦ ਕਰਕੇ ਮੌਨ ਵਿੱਚ ਬੈਠੋ ਅਤੇ ਹਰ ਸੁਆਸ ਵਿੱਚ ਸਤਯਨਾਮ ਦਾ ਸਿਮਰਨ ਕਰੋ।',
      en: 'Spend at least 10 quiet minutes in stillness today, tuning inward to the breath and Satyanaam.',
    },
    samarpan: {
      hi: 'हे घट-घट वासी सतगुरु कबीर साहेब! हमें अंतर्मुखी दृष्टि और सत्यनाम की जागृति प्रदान करें।',
      pb: 'ਹੇ ਘਟ-ਘਟ ਵਾਸੀ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ! ਸਾਨੂੰ ਅੰਤਰਮੁਖੀ ਦ੍ਰਿਸ਼ਟੀ ਅਤੇ ਸਤਯਨਾਮ ਦੀ ਜਾਗ੍ਰਿਤੀ ਬਖਸ਼ੋ।',
      en: 'O Indwelling Satguru Kabir Saheb! Grant us inner vision and living awakening in Satyanaam.',
    },
  },
  {
    id: 'amritvani-4',
    order: 4,
    title: {
      hi: '४. सुमिरन अमृतवाणी — दुःख में सुमिरन सब करै',
      pb: '੪. ਸਿਮਰਨ ਅੰਮ੍ਰਿਤਬਾਣੀ — ਦੁੱਖ ਮੇਂ ਸੁਮਿਰਨ ਸਬ ਕਰੈ',
      en: '4. Constant Remembrance — Dukh Mein Sumiran',
    },
    lines: {
      hi: [
        'दुःख में सुमिरन सब करै, सुख में करै न कोय ।',
        'जो सुख में सुमिरन करै, तो दुःख काहे को होय ॥',
      ],
      pb: [
        'ਦੁੱਖ ਮੇਂ ਸੁਮਿਰਨ ਸਬ ਕਰੈ, ਸੁੱਖ ਮੇਂ ਕਰੈ ਨ ਕੋਯ ।',
        'ਜੋ ਸੁੱਖ ਮੇਂ ਸੁਮਿਰਨ ਕਰੈ, ਤੋ ਦੁੱਖ ਕਾਹੇ ਕੋ ਹੋਯ ॥',
      ],
      en: [
        'Dukh mein sumiran sab karai, sukh mein karai na koy |',
        'Jo sukh mein sumiran karai, to dukh kaahe ko hoy ||',
      ],
    },
    shabdarth: [
      { word: 'सुमिरन', meaning: { hi: 'सत्यनाम का निरंतर प्रेमपूर्ण स्मरण', pb: 'ਸਤਯਨਾਮ ਦਾ ਨਿਰੰਤਰ ਪ੍ਰੇਮਪੂਰਣ ਸਿਮਰਨ', en: 'Constant loving remembrance of Satyanaam' } },
      { word: 'काहे को', meaning: { hi: 'किस कारण से / फिर क्लेश नहीं रहता', pb: 'ਕਿਸ ਕਾਰਨ / ਫਿਰ ਦੁੱਖ ਨਹੀਂ ਰਹਿੰਦਾ', en: 'Why would sorrow ever arise' } },
    ],
    bhavarth: {
      hi: 'विपत्ति आने पर तो सभी परमात्मा और सतगुरु को याद करते हैं, किंतु सुख के समय भूल जाते हैं। यदि हम सुख और शांति के दिनों में भी सत्यनाम का सुमिरन बनाए रखें, तो दुःख और भय कभी हमें विचलित नहीं कर सकते।',
      pb: 'ਮੁਸੀਬਤ ਵੇਲੇ ਤਾਂ ਹਰ ਕੋਈ ਪਰਮਾਤਮਾ ਨੂੰ ਯਾਦ ਕਰਦਾ ਹੈ, ਪਰ ਸੁੱਖ ਵੇਲੇ ਭੁੱਲ ਜਾਂਦਾ ਹੈ। ਜੇਕਰ ਅਸੀਂ ਸੁੱਖ ਵਿੱਚ ਵੀ ਸਤਯਨਾਮ ਦਾ ਸਿਮਰਨ ਬਣਾਈ ਰੱਖੀਏ, ਤਾਂ ਦੁੱਖ ਕਦੇ ਨਹੀਂ ਸਤਾਉਂਦਾ।',
      en: 'In hardship everyone remembers the Divine, yet in comfort they forget. If we remain anchored in Satyanaam during times of joy and ease, sorrow loses its power over us.',
    },
    chintan: {
      hi: 'क्या हमारा सुमिरन केवल किसी इच्छा या संकट पर आधारित है, या यह हमारा सहज स्वभाव बन रहा है?',
      pb: 'ਕੀ ਸਾਡਾ ਸਿਮਰਨ ਕੇਵਲ ਕਿਸੇ ਮੁਸ਼ਕਲ ਤੇ ਨਿਰਭਰ ਹੈ, ਜਾਂ ਇਹ ਸਾਡਾ ਸਹਿਜ ਸੁਭਾਅ ਬਣ ਰਿਹਾ ਹੈ?',
      en: 'Is our remembrance tied only to crisis, or becoming our calm natural breath in joy as well?',
    },
    acharana: {
      hi: 'आज हर शुभ और सामान्य क्षण में मन ही मन "सत्यनाम साहेब" कहकर कृतज्ञता व्यक्त करें।',
      pb: 'ਅੱਜ ਹਰ ਚੰਗੇ ਅਤੇ ਸਧਾਰਨ ਪਲ ਵਿੱਚ ਮਨ ਹੀ ਮਨ "ਸਤਯਨਾਮ ਸਾਹੇਬ" ਕਹਿ ਕੇ ਸ਼ੁਕਰਾਨਾ ਕਰੋ।',
      en: 'Offer quiet gratitude with "Satyanaam Saheb" during ordinary happy moments throughout today.',
    },
    samarpan: {
      hi: 'हे करुणानिधान सतगुरु साहेब! सुख हो या दुःख, हमारी सुरति सदा आपके चरणों में लगी रहे।',
      pb: 'ਹੇ ਕਰੁਣਾਨਿਧਾਨ ਸਤਗੁਰੂ ਸਾਹੇਬ! ਸੁੱਖ ਹੋਵੇ ਜਾਂ ਦੁੱਖ, ਸਾਡੀ ਸੁਰਤਿ ਸਦਾ ਤੁਹਾਡੇ ਚਰਨਾਂ ਨਾਲ ਜੁੜੀ ਰਹੇ।',
      en: 'O Compassionate Satguru Saheb! In joy and trial alike, keep our awareness anchored at Your feet.',
    },
  },
  {
    id: 'amritvani-5',
    order: 5,
    title: {
      hi: '५. सात्विक संतोष अमृतवाणी — साईं इतना दीजिए',
      pb: '੫. ਸਾਤਵਿਕ ਸੰਤੋਖ ਅੰਮ੍ਰਿਤਬਾਣੀ — ਸਾਈਂ ਇਤਨਾ ਦੀਜੀਏ',
      en: '5. Contentment & Hospitality — Saai Itna Dijiye',
    },
    lines: {
      hi: [
        'साईं इतना दीजिए, जा में कुटुम समाय ।',
        'मैं भी भूखा ना रहूँ, साधु न भूखा जाय ॥',
      ],
      pb: [
        'ਸਾਈਂ ਇਤਨਾ ਦੀਜੀਏ, ਜਾ ਮੇਂ ਕੁਟੁੰਬ ਸਮਾਯ ।',
        'ਮੈਂ ਭੀ ਭੂਖਾ ਨਾ ਰਹੂੰ, ਸਾਧੂ ਨ ਭੂਖਾ ਜਾਯ ॥',
      ],
      en: [
        'Saai itnaa dijiye, jaa mein kutumb samaay |',
        'Main bhi bhookhaa naa rahoon, saadhu na bhookhaa jaay ||',
      ],
    },
    shabdarth: [
      { word: 'कुटुम', meaning: { hi: 'परिवार और आश्रित जन', pb: 'ਪਰਿਵਾਰ ਤੇ ਆਸ਼ਰਿਤ ਜੀਅ', en: 'Family and dependents' } },
      { word: 'साधु', meaning: { hi: 'संत, अतिथि एवं जरूरतमंद', pb: 'ਸੰਤ, ਮਹਿਮਾਨ ਅਤੇ ਲੋੜਵੰਦ', en: 'Saint, guest, and needy seeker' } },
    ],
    bhavarth: {
      hi: 'सतगुरु कबीर साहेब संतोष और सेवा की आदर्श प्रार्थना सिखाते हैं — हे प्रभु! हमें परिश्रम से इतना सात्विक निर्वाह दें कि परिवार का पोषण हो सके, हमारा मन तृष्णा से मुक्त रहे और द्वार पर आया कोई भी संत या अतिथि भूखा न लौटे।',
      pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਸੰਤੋਖ ਤੇ ਸੇਵਾ ਦੀ ਆਦਰਸ਼ ਅਰਦਾਸ ਸਿਖਾਉਂਦੇ ਹਨ ਕਿ ਹੇ ਪ੍ਰਭੂ, ਸਾਨੂੰ ਇੰਨੀ ਕੁ ਸੁਖ-ਰੋਜ਼ੀ ਬਖਸ਼ੋ ਕਿ ਪਰਿਵਾਰ ਦਾ ਗੁਜ਼ਾਰਾ ਹੋਵੇ ਤੇ ਦਰ ਤੇ ਆਇਆ ਕੋਈ ਸੰਤ-ਲੋੜਵੰਦ ਭੁੱਖਾ ਨਾ ਜਾਵੇ।',
      en: 'Satguru Kabir Saheb teaches the ideal prayer of contentment and generosity: grant honest sustenance enough for family, so neither we nor any saint or guest at our door goes hungry.',
    },
    chintan: {
      hi: 'क्या हमारी आवश्यकताएँ सरल हैं और हम अपनी कमाई का एक अंश सेवा व परोपकार में बाँटते हैं?',
      pb: 'ਕੀ ਸਾਡੀਆਂ ਲੋੜਾਂ ਸਰਲ ਹਨ ਅਤੇ ਅਸੀਂ ਆਪਣੀ ਕਮਾਈ ਦਾ ਹਿੱਸਾ ਸੇਵਾ ਤੇ ਪਰਉਪਕਾਰ ਵਿੱਚ ਵੰਡਦੇ ਹਾਂ?',
      en: 'Are our daily needs simple, leaving room to share kindness and sustenance with others?',
    },
    acharana: {
      hi: 'आज किसी जरूरतमंद व्यक्ति, पक्षी या प्राणी को भोजन-जल अर्पित कर सात्विक सेवा का अभ्यास करें।',
      pb: 'ਅੱਜ ਕਿਸੇ ਲੋੜਵੰਦ ਵਿਅਕਤੀ, ਪੰਛੀ ਜਾਂ ਜੀਵ ਨੂੰ ਭੋਜਨ-ਜਲ ਅਰਪਣ ਕਰਕੇ ਸਾਤਵਿਕ ਸੇਵਾ ਕਰੋ।',
      en: 'Practice selfless service today by offering clean food or water to someone in need or to birds.',
    },
    samarpan: {
      hi: 'हे सत्यनाम दाता! हमें लोभ से बचाकर संतोष, दया और सेवा का अनमोल धन प्रदान करें।',
      pb: 'ਹੇ ਸਤਯਨਾਮ ਦਾਤਾ! ਸਾਨੂੰ ਲਾਲਚ ਤੋਂ ਬਚਾ ਕੇ ਸੰਤੋਖ, ਦਇਆ ਅਤੇ ਸੇਵਾ ਦਾ ਅਮੁੱਲ ਧਨ ਬਖਸ਼ੋ।',
      en: 'O Bestower of Satyanaam! Guard us from greed and bless us with contentment, mercy, and service.',
    },
  },
];

export const ARDAS_TEXT: Record<Language, { title: string; subtitle: string; stanzas: string[] }> = {
  hi: {
    title: 'पावन बंदगी अरदास एवं चौका समर्पण प्रार्थना',
    subtitle: 'सत्यनाम स्मरण व चौका-आरती उपरांत संपूर्ण विश्व कल्याण हेतु विनम्र अरदास',
    stanzas: [
      '🌹 ।। सत्यनाम ।। 🌹',
      'हे बंदीछोड़ सतगुरु कबीर साहेब! हे धनी धर्मदास साहेब जी! हे वंश बयालीस के समस्त पावन आचार्यों!',
      'हमारी अज्ञानता, त्रुटि और प्रमाद को क्षमा कर हमें अपने श्रीचरणों की अटल भक्ति एवं सत्यनाम का दृढ़ भरोसा प्रदान करें।',
      'संसार के समस्त जीवों में दया, सत्य, अहिंसा, शील, क्षमा और संतोष का वास हो। सभी व्यसन-विकारों से मुक्त होकर सात्विक मार्ग पर अग्रसर हों।',
      'चौका-आरती व मंगल पाठ की यह पावन साधना सर्व जीवों के कल्याण, शांति एवं अमरलोक पथ की प्रेरक बने।',
      '।। साहेब बंदगी साहेब ।। 🙏',
    ],
  },
  pb: {
    title: 'ਪਾਵਨ ਬੰਦਗੀ ਅਰਦਾਸ ਅਤੇ ਚੌਕਾ ਸਮਰਪਣ ਪ੍ਰਾਰਥਨਾ',
    subtitle: 'ਸਤਯਨਾਮ ਸਿਮਰਨ ਤੇ ਚੌਕਾ-ਆਰਤੀ ਉਪਰੰਤ ਸਰਬੱਤ ਦੇ ਭਲੇ ਲਈ ਨਿਮਰ ਅਰਦਾਸ',
    stanzas: [
      '🌹 ।। ਸਤਯਨਾਮ ।। 🌹',
      'ਹੇ ਬੰਦੀਛੋੜ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ! ਹੇ ਧਨੀ ਧਰਮਦਾਸ ਸਾਹੇਬ ਜੀ! ਹੇ ਵੰਸ਼ ਬਿਆਲੀਸ ਦੇ ਸਮੂਹ ਪਾਵਨ ਆਚਾਰਯ!',
      'ਸਾਡੀਆਂ ਭੁੱਲਾਂ-ਚੁੱਕਾਂ ਬਖਸ਼ ਕੇ ਸਾਨੂੰ ਆਪਣੇ ਪਾਵਨ ਚਰਨਾਂ ਦੀ ਅਟੱਲ ਭਗਤੀ ਅਤੇ ਸਤਯਨਾਮ ਦਾ ਦ੍ਰਿੜ੍ਹ ਆਸਰਾ ਪ੍ਰਦਾਨ ਕਰੋ।',
      'ਸੰਸਾਰ ਦੇ ਸਾਰੇ ਜੀਵਾਂ ਵਿੱਚ ਦਇਆ, ਸੱਚ, ਅਹਿੰਸਾ, ਸ਼ੀਲ, ਖਿਮਾ ਤੇ ਸੰਤੋਖ ਦਾ ਵਾਸ ਹੋਵੇ ਅਤੇ ਸਭ ਨਸ਼ਿਆਂ ਤੋਂ ਮੁਕਤ ਹੋ ਕੇ ਸਾਤਵਿਕ ਜੀਵਨ ਜਿਊਣ।',
      'ਚੌਕਾ-ਆਰਤੀ ਅਤੇ ਮੰਗਲ ਪਾਠ ਦੀ ਇਹ ਪਾਵਨ ਸਾਧਨਾ ਸਰਬੱਤ ਦੇ ਕਲਿਆਣ ਤੇ ਅਮਰਲੋਕ ਮਾਰਗ ਦੀ ਪ੍ਰੇਰਕ ਬਣੇ।',
      '।। ਸਾਹੇਬ ਬੰਦਗੀ ਸਾਹੇਬ ।। 🙏',
    ],
  },
  en: {
    title: 'Sacred Bandagi Ardas & Chouka Surrender Prayer',
    subtitle: 'Humble prayer for universal peace and Satyanaam grace after Chouka Aarti & Mangal Path',
    stanzas: [
      '🌹 || Satyanaam || 🌹',
      'O Bandichhor Satguru Kabir Saheb! O Dhani Dharmadas Saheb Ji! O Sacred Acharyas of Vansh Bayalis!',
      'Forgive our shortcomings and bless us with steadfast devotion at Your lotus feet and unwavering faith in Satyanaam.',
      'May compassion, truth, non-violence, forgiveness, and contentment dwell in all beings, freeing everyone from addictions and sorrow.',
      'May this sacred Chouka Aarti and Mangal Path bring peace, harmony, and spiritual awakening to all.',
      '|| Saheb Bandagi Saheb || 🙏',
    ],
  },
};

export interface BuiltinGalleryFrameDef {
  id: string;
  order: number;
  mediaType?: 'image';
  imageUrl?: string;
  tags?: string[];
  title: { hi: string; pb: string; en: string };
  subtitle: { hi: string; pb: string; en: string };
  sacredSvgType?: 'lotus' | 'jyoti' | 'satyalok' | 'chouka';
}

export const BUILTIN_GALLERY_FRAMES: BuiltinGalleryFrameDef[] = [
  {
    id: '21_media_0_1',
    order: 1,
    mediaType: 'image',
    imageUrl: '/images/Charoyug_01.jpg',
    tags: ['charo-yug', 'darshan', 'teerth', 'wallpaper', 'acharya-parampara'],
    title: {
      hi: 'चारों युगों में सतगुरु कबीर साहेब दिव्य प्रकटन',
      pb: 'ਚਹੁੰ ਯੁਗਾਂ ਵਿੱਚ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦਿਵਯ ਪ੍ਰਗਟਨ',
      en: 'Divine Manifestation of Satguru Kabir Saheb Across Four Yugas',
    },
    subtitle: {
      hi: 'सतयुग में सत्यसुकृत, त्रेता में मुनिन्द्र, द्वापर में करुणामय और कलियुग में सतगुरु कबीर साहेब — चारों युगों में सत्यनाम की अखंड अमर ज्योति।',
      pb: 'ਸਤਯੁਗ ਵਿੱਚ ਸਤਯਸੁਕ੍ਰਿਤ, ਤ੍ਰੇਤਾ ਵਿੱਚ ਮੁਨਿੰਦਰ, ਦੁਆਪਰ ਵਿੱਚ ਕਰੁਣਾਮਯ ਤੇ ਕਲਯੁਗ ਵਿੱਚ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ — ਚਹੁੰ ਯੁਗਾਂ ਵਿੱਚ ਸਤਯਨਾਮ ਦੀ ਅਖੰਡ ਅਮਰ ਜੋਤੀ।',
      en: 'Satyasukrit in Satyuga, Munindra in Tretayuga, Karunamaya in Dwaparayuga, and Satguru Kabir Saheb in Kaliyuga — the eternal unbroken flame of Satyanaam across all four ages.',
    },
  },
  {
    id: 'charo_yug_sahebji_01',
    order: 2,
    mediaType: 'image',
    imageUrl: '/images/charo_yug_sahebji_01.jpg',
    tags: ['charo-yug', 'darshan', 'teerth', 'wallpaper'],
    title: {
      hi: 'चारों युगों में साहेब जी के पावन दर्शन',
      pb: 'ਚਹੁੰ ਯੁਗਾਂ ਵਿੱਚ ਸਾਹੇਬ ਜੀ ਦੇ ਪਾਵਨ ਦਰਸ਼ਨ',
      en: 'Sacred Darshan of Saheb Ji Across All Four Yugas',
    },
    subtitle: {
      hi: 'सतयुग, त्रेता, द्वापर और कलियुग — चारों युगों में व्याप्त सतगुरु कबीर साहेब जी की अखंड महिमा, सत्यनाम उपदेश और शाश्वत मार्गदर्शन का दिव्य चित्रण।',
      pb: 'ਸਤਯੁਗ, ਤ੍ਰੇਤਾ, ਦੁਆਪਰ ਅਤੇ ਕਲਯੁਗ — ਚਹੁੰ ਯੁਗਾਂ ਵਿੱਚ ਵਿਆਪਕ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਜੀ ਦੀ ਅਖੰਡ ਮਹਿਮਾ, ਸਤਯਨਾਮ ਉਪਦੇਸ਼ ਅਤੇ ਅਟੱਲ ਮਾਰਗਦਰਸ਼ਨ ਦਾ ਪਾਵਨ ਚਿੱਤਰਣ।',
      en: 'A divine portrayal of Satguru Kabir Saheb Ji’s eternal glory, Satyanaam grace, and timeless spiritual guidance spanning across Satyuga, Tretayuga, Dwaparayuga, and Kaliyuga.',
    },
  },
  {
    id: 'satguru-ji-02',
    order: 3,
    mediaType: 'image',
    imageUrl: '/images/Satguru_ji_02.jpg',
    tags: ['darshan', 'wallpaper', 'teerth'],
    title: {
      hi: 'सतगुरु कबीर साहेब पावन दर्शन २ — करुणा एवं भक्ति स्वरूप',
      pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਪਾਵਨ ਦਰਸ਼ਨ ੨ — ਕਰੁਣਾ ਤੇ ਭਗਤੀ ਸਰੂਪ',
      en: 'Satguru Kabir Saheb Sacred Darshan 2 — Grace & Devotion',
    },
    subtitle: {
      hi: 'दया, क्षमा, शील और सत्यनाम सुमिरन की प्रेरणा देते हुए सतगुरु कबीर साहेब जी का शांत, करुणामय एवं पावन स्वरूप।',
      pb: 'ਦਇਆ, ਖਿਮਾ, ਸ਼ੀਲ ਅਤੇ ਸਤਯਨਾਮ ਸਿਮਰਨ ਦੀ ਪ੍ਰੇਰਨਾ ਦਿੰਦੇ ਹੋਏ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਜੀ ਦਾ ਸ਼ਾਂਤ, ਕਰੁਣਾਮਯ ਅਤੇ ਪਾਵਨ ਸਰੂਪ।',
      en: 'A serene and compassionate portrayal of Satguru Kabir Saheb inspiring mercy, forgiveness, humility, and steady Satyanaam remembrance.',
    },
  },
  {
    id: 'satguru-ji-03',
    order: 4,
    mediaType: 'image',
    imageUrl: '/images/Satguru_ji_03.jpg',
    tags: ['darshan', 'wallpaper', 'teerth'],
    title: {
      hi: 'सतगुरु कबीर साहेब पावन दर्शन ३ — परम पावन स्वरूप झांकी',
      pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਪਾਵਨ ਦਰਸ਼ਨ ੩ — ਪਰਮ ਪਾਵਨ ਸਰੂਪ ਝਾਕੀ',
      en: 'Satguru Kabir Saheb Sacred Darshan 3 — Pawan Swaroop',
    },
    subtitle: {
      hi: 'अमरलोक के दाता बंदीछोड़ सतगुरु कबीर साहेब जी का तेजस्वी एवं कल्याणकारी स्वरूप, जो साधक के अंतर्मन में शांति और निर्भयता का संचार करता है।',
      pb: 'ਅਮਰਲੋਕ ਦੇ ਦਾਤਾ ਬੰਦੀਛੋੜ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਜੀ ਦਾ ਤੇਜੱਸਵੀ ਅਤੇ ਕਲਿਆਣਕਾਰੀ ਸਰੂਪ, ਜੋ ਸਾਧਕ ਦੇ ਹਿਰਦੇ ਵਿੱਚ ਸ਼ਾਂਤੀ ਤੇ ਨਿਰਭੈਤਾ ਭਰਦਾ ਹੈ।',
      en: 'A radiant darshan of Bandichhod Satguru Kabir Saheb, Bestower of Amarlok, awakening inner stillness and fearless devotion within the seeker.',
    },
  },
  {
    id: 'satguru-ji-04',
    order: 5,
    mediaType: 'image',
    imageUrl: '/images/Satguruji_04.jpg',
    tags: ['darshan', 'wallpaper', 'teerth'],
    title: {
      hi: 'सतगुरु कबीर साहेब पावन दर्शन ४ — अनंत ज्ञान एवं ध्यान स्वरूप',
      pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਪਾਵਨ ਦਰਸ਼ਨ ੪ — ਅਨੰਤ ਗਿਆਨ ਤੇ ਧਿਆਨ ਸਰੂਪ',
      en: 'Satguru Kabir Saheb Sacred Darshan 4 — Eternal Wisdom & Meditation',
    },
    subtitle: {
      hi: 'सत्यनाम सारशब्द के प्रकाश और अंतर्मुखी सुरति-ध्यान की साधना को समर्पित सतगुरु कबीर साहेब जी का दिव्य दर्शन वॉलपेपर।',
      pb: 'ਸਤਯਨਾਮ ਸਾਰਸ਼ਬਦ ਦੇ ਪ੍ਰਕਾਸ਼ ਅਤੇ ਅੰਤਰਮੁਖੀ ਸੁਰਤਿ-ਧਿਆਨ ਦੀ ਸਾਧਨਾ ਨੂੰ ਸਮਰਪਿਤ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਜੀ ਦਾ ਦਿਵਯ ਦਰਸ਼ਨ ਵਾਲਪੇਪਰ।',
      en: 'A luminous meditation wallpaper of Satguru Kabir Saheb dedicated to inner Surat-Shabd awareness and the radiant truth of Satyanaam.',
    },
  },
  {
    id: 'satguru-ji-05',
    order: 6,
    mediaType: 'image',
    imageUrl: '/images/Satguru_ji_05.jpg',
    tags: ['darshan', 'wallpaper', 'teerth'],
    title: {
      hi: 'सतगुरु कबीर साहेब पावन दर्शन ५ — पावन साधना कक्ष झांकी',
      pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਪਾਵਨ ਦਰਸ਼ਨ ੫ — ਪਾਵਨ ਸਾਧਨਾ ਕਕਸ਼ ਝਾਕੀ',
      en: 'Satguru Kabir Saheb Sacred Darshan 5 — Sacred Shrine Darshan',
    },
    subtitle: {
      hi: 'प्रातः-संध्या नितनेम, चौका आरती और शांत सत्यनाम ध्यान कक्ष के लिए सतगुरु कबीर साहेब जी की पावन भक्तिमयी झांकी।',
      pb: 'ਪ੍ਰਭਾਤ-ਸੰਧਿਆ ਨਿਤਨੇਮ, ਚੌਕਾ ਆਰਤੀ ਅਤੇ ਸ਼ਾਂਤ ਸਤਯਨਾਮ ਧਿਆਨ ਕਕਸ਼ ਲਈ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਜੀ ਦੀ ਪਾਵਨ ਭਗਤੀਮਈ ਝਾਕੀ।',
      en: 'A devotional sanctuary wallpaper of Satguru Kabir Saheb ideal for daily Nitnem, Chouka Aarti, and peaceful Satyanaam contemplation.',
    },
  },
  {
    id: 'sahebji-20',
    order: 7,
    mediaType: 'image',
    imageUrl: '/images/Sahebji_20.jpg',
    tags: ['darshan', 'acharya-parampara', 'teerth', 'wallpaper'],
    title: {
      hi: 'सतगुरु कबीर साहेब एवं पावन आचार्य परंपरा दर्शन',
      pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਅਤੇ ਪਾਵਨ ਆਚਾਰਯ ਪਰੰਪਰਾ ਦਰਸ਼ਨ',
      en: 'Satguru Kabir Saheb & Sacred Acharya Parampara Darshan',
    },
    subtitle: {
      hi: 'सतगुरु कबीर साहेब, धनी धर्मदास साहेब एवं पावन वंश बयालीस आचार्य परंपरा की दिव्य आध्यात्मिक झांकी जो सत्यनाम मार्ग का मार्गदर्शन करती है।',
      pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ, ਧਨੀ ਧਰਮਦਾਸ ਸਾਹੇਬ ਅਤੇ ਪਾਵਨ ਵੰਸ਼ ਬਿਆਲੀਸ ਆਚਾਰਯ ਪਰੰਪਰਾ ਦੀ ਦਿਵਯ ਝਾਕੀ ਜੋ ਸਤਯਨਾਮ ਮਾਰਗ ਦਾ ਮਾਰਗਦਰਸ਼ਨ ਕਰਦੀ ਹੈ।',
      en: 'A reverent spiritual portrayal honoring Satguru Kabir Saheb, Dhani Dharmadas Saheb, and the sacred Acharya lineage illuminating the path of Satyanaam.',
    },
  },
  {
    id: 'ulta-variksh',
    order: 8,
    mediaType: 'image',
    imageUrl: '/images/Ulta_variksh.jpg',
    tags: ['darshan', 'teerth', 'wallpaper', 'siddhant'],
    title: {
      hi: 'उल्टा वृक्ष — सतगुरु कबीर साहेब मूल सिद्धांत चित्रण',
      pb: 'ਉਲਟਾ ਰੁੱਖ — ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਮੂਲ ਸਿਧਾਂਤ ਚਿੱਤਰਣ',
      en: 'Ulta Variksh (Inverted Tree) — Fundamental Spiritual Diagram',
    },
    subtitle: {
      hi: 'अमरलोक के सत्यनाम रूपी परम मूल से उत्पन्न सृष्टि और सुरति-पंथ के गहन अध्यात्म को दर्शाने वाला पारंपरिक उल्टा वृक्ष तत्व-ज्ञान चित्र।',
      pb: 'ਅਮਰਲੋਕ ਦੇ ਸਤਯਨਾਮ ਰੂਪੀ ਪਰਮ ਮੂਲ ਤੋਂ ਉਤਪੰਨ ਸ੍ਰਿਸ਼ਟੀ ਅਤੇ ਸੁਰਤਿ-ਮਾਰਗ ਦੇ ਗਹਿਰੇ ਅਧਿਆਤਮ ਨੂੰ ਦਰਸਾਉਂਦਾ ਪਰੰਪਰਾਗਤ ਉਲਟਾ ਰੁੱਖ ਤੱਤ-ਗਿਆਨ ਚਿੱਤਰ।',
      en: 'The traditional Kabir Panth metaphysical illustration of the Inverted Tree, depicting creation rooted above in Amarlok and the ascent of consciousness through Satyanaam.',
    },
  },
  {
    id: 'saheb-world-logo-main',
    order: 9,
    mediaType: 'image',
    imageUrl: '/images/saheb_world_logo_main.jpg',
    tags: ['darshan', 'emblem'],
    title: {
      hi: 'साहेब वर्ल्ड — मुख्य पावन प्रतीक चिन्ह',
      pb: 'ਸਾਹੇਬ ਵਰਲਡ — ਮੁੱਖ ਪਾਵਨ ਪ੍ਰਤੀਕ ਚਿੰਨ੍ਹ',
      en: 'Saheb World — Official Sacred Emblem',
    },
    subtitle: {
      hi: 'सत्यनाम, सतगुरु कबीर साहेब एवं अमरलोक की पावन स्मृति को समर्पित साहेब वर्ल्ड का आधिकारिक दिव्य प्रतीक चिन्ह।',
      pb: 'ਸਤਯਨਾਮ, ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਅਤੇ ਅਮਰਲੋਕ ਦੀ ਪਾਵਨ ਯਾਦ ਨੂੰ ਸਮਰਪਿਤ ਸਾਹੇਬ ਵਰਲਡ ਦਾ ਅਧਿਕਾਰਤ ਦਿਵਯ ਪ੍ਰਤੀਕ ਚਿੰਨ੍ਹ।',
      en: 'The official sacred emblem of Saheb World dedicated to Satyanaam, Satguru Kabir Saheb, and the eternal teachings of Amarlok.',
    },
  },
  {
    id: 'seal-01',
    order: 10,
    mediaType: 'image',
    imageUrl: '/images/seal_01.jpg',
    tags: ['darshan', 'emblem', 'seal'],
    title: {
      hi: 'साहेब वर्ल्ड पावन राजमुद्रा (पंजाबी संस्करण)',
      pb: 'ਸਾਹੇਬ ਵਰਲਡ ਪਾਵਨ ਰਾਜਮੁਦਰਾ (ਪੰਜਾਬੀ ਸੰਸਕਰਣ)',
      en: 'Saheb World Sacred Seal (Punjabi Edition)',
    },
    subtitle: {
      hi: 'पंजाबी (गुरुमुखी) साधना प्रमाणपत्रों और पावन समर्पण पत्रों पर अंकित होने वाली सत्यनाम एवं साहेब बंदगी की आधिकारिक राजमुद्रा।',
      pb: 'ਪੰਜਾਬੀ (ਗੁਰਮੁਖੀ) ਸਾਧਨਾ ਸਰਟੀਫਿਕੇਟਾਂ ਅਤੇ ਪਾਵਨ ਸਮਰਪਣ ਪੱਤਰਾਂ ਉੱਤੇ ਅੰਕਿਤ ਹੋਣ ਵਾਲੀ ਸਤਯਨਾਮ ਤੇ ਸਾਹੇਬ ਬੰਦਗੀ ਦੀ ਅਧਿਕਾਰਤ ਰਾਜਮੁਦਰਾ।',
      en: 'The official Gurmukhi ceremonial seal of Satyanaam and Saheb Bandagi imprinted upon Punjabi Swadhyay certificates and dedication cards.',
    },
  },
  {
    id: 'seal-02',
    order: 11,
    mediaType: 'image',
    imageUrl: '/images/seal_02.jpg',
    tags: ['darshan', 'emblem', 'seal'],
    title: {
      hi: 'साहेब वर्ल्ड पावन राजमुद्रा (हिन्दी संस्करण)',
      pb: 'ਸਾਹੇਬ ਵਰਲਡ ਪਾਵਨ ਰਾਜਮੁਦਰਾ (ਹਿੰਦੀ ਸੰਸਕਰਣ)',
      en: 'Saheb World Sacred Seal (Hindi Edition)',
    },
    subtitle: {
      hi: 'हिन्दी स्वाध्याय प्रमाणपत्रों, साखी कार्ड्स और पावन आध्यात्मिक सम्मान पत्रों की प्रामाणिक सतगुरु कबीर साहेब राजमुद्रा।',
      pb: 'ਹਿੰਦੀ ਸਵਾਧਿਆਏ ਸਰਟੀਫਿਕੇਟਾਂ, ਸਾਖੀ ਕਾਰਡਾਂ ਅਤੇ ਪਾਵਨ ਅਧਿਆਤਮਕ ਸਨਮਾਨ ਪੱਤਰਾਂ ਦੀ ਪ੍ਰਮਾਣਿਕ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਰਾਜਮੁਦਰਾ।',
      en: 'The authentic Devanagari ceremonial seal of Satguru Kabir Saheb gracing Hindi Swadhyay certificates and sacred scripture keepsakes.',
    },
  },
  {
    id: 'seal-03',
    order: 12,
    mediaType: 'image',
    imageUrl: '/images/seal_03.jpg',
    tags: ['darshan', 'emblem', 'seal'],
    title: {
      hi: 'साहेब वर्ल्ड पावन राजमुद्रा (अंग्रेज़ी संस्करण)',
      pb: 'ਸਾਹੇਬ ਵਰਲਡ ਪਾਵਨ ਰਾਜਮੁਦਰਾ (ਅੰਗਰੇਜ਼ੀ ਸੰਸਕਰਣ)',
      en: 'Saheb World Sacred Seal (English Edition)',
    },
    subtitle: {
      hi: 'अंग्रेज़ी स्वाध्याय प्रमाणपत्रों और वैश्विक साधक समुदाय के पावन दस्तावेजों के लिए सत्यनाम व साहेब बंदगी की आधिकारिक राजमुद्रा।',
      pb: 'ਅੰਗਰੇਜ਼ੀ ਸਵਾਧਿਆਏ ਸਰਟੀਫਿਕੇਟਾਂ ਅਤੇ ਵਿਸ਼ਵ-ਵਿਆਪੀ ਸਾਧਕ ਭਾਈਚਾਰੇ ਦੇ ਪਾਵਨ ਦਸਤਾਵੇਜ਼ਾਂ ਲਈ ਸਤਯਨਾਮ ਤੇ ਸਾਹੇਬ ਬੰਦਗੀ ਦੀ ਅਧਿਕਾਰਤ ਰਾਜਮੁਦਰਾ।',
      en: 'The official English ceremonial seal of Satyanaam and Saheb Bandagi used across global Swadhyay certificates and devotional publications.',
    },
  },
  {
    id: 'builtin-lotus',
    order: 13,
    title: {
      pb: 'ਲਹਿਰਤਾਰਾ ਨੀਲ ਕਮਲ ਪ੍ਰਕਾਸ਼',
      en: 'Lahartara Sacred Lotus Manifestation',
      hi: 'लहरतारा पावन कमल प्राकट्य',
    },
    subtitle: {
      pb: 'ਕਾਸ਼ੀ ਦੇ ਪਾਵਨ ਸਰੋਵਰ ਉੱਤੇ ਸਤਗੁਰੂ ਪ੍ਰਕਾਸ਼',
      en: 'Manifestation upon the pure lotus in Kashi',
      hi: 'काशी पावन सरोवर में नीले कमल पर दिव्य प्राकट्य',
    },
    sacredSvgType: 'lotus',
  },
  {
    id: 'builtin-jyoti',
    order: 14,
    title: {
      pb: 'ਅਖੰਡ ਸਤਯਨਾਮ ਜੋਤਿ ਦਰਸ਼ਨ',
      en: 'Akhand Satyanaam Jyoti Darshan',
      hi: 'अखंड सत्यनाम ज्योति दर्शन',
    },
    subtitle: {
      pb: 'ਸ਼ੁੱਧ ਘਿਓ ਦੀਪਕ ਤੇ ਪਾਵਨ ਧਿਆਨ',
      en: 'Eternal luminous flame of devotion',
      hi: 'सात्विक आस्था एवं ज्ञान-प्रकाश का प्रतीक',
    },
    sacredSvgType: 'jyoti',
  },
  {
    id: 'builtin-satyalok',
    order: 15,
    title: {
      pb: 'ਅਮਰਲੋਕ ਤੇ ਸਤਿਲੋਕ ਧਿਆਨ ਮੰਡਲ',
      en: 'Satyalok & Amarlok Meditation Crest',
      hi: 'सत्यलोक एवं अमरलोक ध्यान मंडल',
    },
    subtitle: {
      pb: 'ਅਵਿਨਾਸ਼ੀ ਪਰਮ ਧਾਮ ਦੀ ਅੰਦਰੂਨੀ ਯਾਤਰਾ',
      en: 'Contemplation of the imperishable eternal realm',
      hi: 'अविनाशी अमरधाम की अंतर्मुखी साधना',
    },
    sacredSvgType: 'satyalok',
  },
  {
    id: 'builtin-chouka',
    order: 16,
    title: {
      pb: 'ਸਾਹੇਬ ਬੰਦਗੀ ਪਾਵਨ ਚੌਕਾ ਦਰਸ਼ਨ',
      en: 'Saheb Bandagi Sacred Sanctum',
      hi: 'साहेब बंदगी पावन चौका दर्शन',
    },
    subtitle: {
      pb: 'ਸਤਿਸੰਗ, ਚੌਕਾ ਆਰਤੀ ਅਤੇ ਮੰਗਲ ਪਾਠ ਪ੍ਰਤੀਕ',
      en: 'Sacred symbol of Satsang & Chouka reverence',
      hi: 'सत्संग एवं पावन वंदना मंडल',
    },
    sacredSvgType: 'chouka',
  },
];

export interface ShankaBuiltinQaItem {
  id: string;
  order: number;
  category: 'tattva' | 'sadhana' | 'chouka' | 'maryada';
  question: { hi: string; pb: string; en: string };
  answer: { hi: string; pb: string; en: string };
  vachan?: { hi: string; pb: string; en: string };
}

export const CORE_SPIRITUAL_QA: ShankaBuiltinQaItem[] = [
  {
    id: 'qa-satyanaam',
    order: 1,
    category: 'tattva',
    question: {
      hi: 'सत्यनाम क्या है और इसका निरंतर सुमिरन क्यों सर्वोपरि माना गया है?',
      pb: 'ਸਤਯਨਾਮ ਕੀ ਹੈ ਅਤੇ ਇਸਦਾ ਨਿਰੰਤਰ ਸਿਮਰਨ ਕਿਉਂ ਸਰਵੋਤਮ ਮੰਨਿਆ ਗਿਆ ਹੈ?',
      en: 'What is Satyanaam and why is its constant remembrance considered supreme?',
    },
    answer: {
      hi: 'सत्यनाम वह अविनाशी, निराकार सारशब्द है जो सृष्टि के निर्माण से पूर्व भी था और सदैव रहेगा। सतगुरु कबीर साहेब के अनुसार समस्त वेदों, शास्त्रों, तीर्थों और तपस्याओं का परम सार एक सत्यनाम का अंतर-सुमिरन ही है।',
      pb: 'ਸਤਯਨਾਮ ਉਹ ਅਵਿਨਾਸ਼ੀ ਸਾਰਸ਼ਬਦ ਹੈ ਜੋ ਸ੍ਰਿਸ਼ਟੀ ਤੋਂ ਪਹਿਲਾਂ ਵੀ ਸੀ ਤੇ ਸਦਾ ਰਹੇਗਾ। ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਅਨੁਸਾਰ ਸਾਰੀ ਸਾਧਨਾ ਦਾ ਮੂਲ ਸਾਰ ਇੱਕ ਸਤਯਨਾਮ ਦਾ ਅੰਦਰੂਨੀ ਸਿਮਰਨ ਹੀ ਹੈ।',
      en: 'Satyanaam is the imperishable primal essence beyond form and time. According to Satguru Kabir Saheb, continuous inner remembrance of Satyanaam is the highest essence of all spiritual disciplines.',
    },
    vachan: {
      hi: 'सब तीरथ बरत औ दाना, सतगुरु शब्द बिना नहीं पाना । एक सत्यनाम जपो रे भाई, जा से अमरापुर घर जाई ॥',
      pb: 'ਸਬ ਤੀਰਥ ਬਰਤ ਔ ਦਾਨਾ, ਸਤਗੁਰੂ ਸ਼ਬਦ ਬਿਨਾ ਨਹੀਂ ਪਾਨਾ । ਏਕ ਸਤਯਨਾਮ ਜਪੋ ਰੇ ਭਾਈ, ਜਾ ਸੇ ਅਮਰਾਪੁਰ ਘਰ ਜਾਈ ॥',
      en: 'All pilgrimages and austerities remain incomplete without the Satguru’s Word; chant the One Satyanaam to attain the immortal abode.',
    },
  },
  {
    id: 'qa-satguru',
    order: 2,
    category: 'tattva',
    question: {
      hi: 'सच्चे सतगुरु की पहचान क्या है और जीव के जीवन में गुरु कृपा का क्या महत्व है?',
      pb: 'ਸੱਚੇ ਸਤਗੁਰੂ ਦੀ ਪਛਾਣ ਕੀ ਹੈ ਅਤੇ ਜੀਵਨ ਵਿੱਚ ਗੁਰੂ ਕਿਰਪਾ ਦਾ ਕੀ ਮਹੱਤਵ ਹੈ?',
      en: 'How do we recognize a true Satguru and why is the Satguru’s grace essential?',
    },
    answer: {
      hi: 'सच्चे सतगुरु वे हैं जो पर-निंदा, लोभ और पाखंड से मुक्त रहकर शिष्य को बाहर भटकाने के बजाय उसके ही घट (अंतर्मन) में सत्यनाम का भेद और दया-क्षमा-शील का सद्आचरण सिखाते हैं।',
      pb: 'ਸੱਚੇ ਸਤਗੁਰੂ ਉਹ ਹਨ ਜੋ ਲੋਭ ਅਤੇ ਪਾਖੰਡ ਤੋਂ ਰਹਿਤ ਹੋ ਕੇ ਸ਼ਿਸ਼ ਨੂੰ ਬਾਹਰ ਭਟਕਾਉਣ ਦੀ ਬਜਾਏ ਉਸਦੇ ਆਪਣੇ ਹਿਰਦੇ ਵਿੱਚ ਸਤਯਨਾਮ ਦਾ ਭੇਦ ਤੇ ਦਇਆ-ਖਿਮਾ ਸਿਖਾਉਂਦੇ ਹਨ।',
      en: 'A true Satguru is free from greed and ostentation, guiding seekers inward to awaken Satyanaam and embody compassion, forgiveness, and humility.',
    },
    vachan: {
      hi: 'गुरु बिन ज्ञान न उपजै, गुरु बिन मिलै न मोष । गुरु बिन लखै न सत्य को, गुरु बिन मिटै न दोष ॥',
      pb: 'ਗੁਰੂ ਬਿਨ ਗਿਆਨ ਨ ਉਪਜੈ, ਗੁਰੂ ਬਿਨ ਮਿਲੈ ਨ ਮੋਸ਼ । ਗੁਰੂ ਬਿਨ ਲਖੈ ਨ ਸਤਯ ਕੋ, ਗੁਰੂ ਬਿਨ ਮਿਟੈ ਨ ਦੋਸ਼ ॥',
      en: 'Without the Satguru wisdom does not dawn, nor are inner flaws dissolved; without the Satguru, eternal Truth remains unseen.',
    },
  },
  {
    id: 'qa-mind-anger',
    order: 3,
    category: 'sadhana',
    question: {
      hi: 'मन की चंचलता, क्रोध और चिंता को शांत करने का सतगुरु कबीर साहेब द्वारा बताया गया सहज उपाय क्या है?',
      pb: 'ਮਨ ਦੀ ਚੰਚਲਤਾ, ਕ੍ਰੋਧ ਅਤੇ ਚਿੰਤਾ ਨੂੰ ਸ਼ਾਂਤ ਕਰਨ ਦਾ ਸਹਿਜ ਉਪਾਅ ਕੀ ਹੈ?',
      en: 'What simple method did Satguru Kabir Saheb teach to calm restlessness, anger, and worry?',
    },
    answer: {
      hi: 'अहंकार कम करना, मीठी व संयत वाणी बोलना, क्षमा-भाव धारण करना और श्वास-श्वास में सत्यनाम का शांत सुमिरन करना मन की अशांति मिटाने की अचूक औषधि है। जहाँ क्षमा है, वहाँ प्रभु का वास है।',
      pb: 'ਹੰਕਾਰ ਘਟਾਉਣਾ, ਮਿੱਠੇ ਬੋਲ ਬੋਲਣੇ, ਖਿਮਾ ਧਾਰਨ ਕਰਨੀ ਅਤੇ ਹਰ ਸੁਆਸ ਵਿੱਚ ਸਤਯਨਾਮ ਦਾ ਸ਼ਾਂਤ ਸਿਮਰਨ ਕਰਨਾ ਮਨ ਦੀ ਅਸ਼ਾਂਤੀ ਮਿਟਾਉਣ ਦੀ ਅਚੂਕ ਦਵਾਈ ਹੈ।',
      en: 'Lowering ego, speaking gently, practicing forgiveness, and abiding in mindful Satyanaam remembrance soothe restlessness and extinguish anger.',
    },
    vachan: {
      hi: 'जहाँ दया तहाँ धर्म है, जहाँ लोभ तहाँ पाप । जहाँ क्रोध तहाँ काल है, जहाँ क्षमा तहाँ आप ॥',
      pb: 'ਜਹਾਂ ਦਇਆ ਤਹਾਂ ਧਰਮ ਹੈ, ਜਹਾਂ ਲੋਭ ਤਹਾਂ ਪਾਪ । ਜਹਾਂ ਕ੍ਰੋਧ ਤਹਾਂ ਕਾਲ ਹੈ, ਜਹਾਂ ਖਿਮਾ ਤਹਾਂ ਆਪ ॥',
      en: 'Where mercy dwells, there is righteousness; where forgiveness dwells, there abides the Divine.',
    },
  },
  {
    id: 'qa-ahimsa-satvik',
    order: 4,
    category: 'maryada',
    question: {
      hi: 'कबीर पंथ में अहिंसा, शाकाहार और व्यसन-मुक्ति (नशामुक्ति) को इतना अनिवार्य क्यों बताया गया है?',
      pb: 'ਕਬੀਰ ਪੰਥ ਵਿੱਚ ਅਹਿੰਸਾ, ਸ਼ਾਕਾਹਾਰ ਅਤੇ ਨਸ਼ਾਮੁਕਤੀ ਨੂੰ ਇੰਨਾ ਜ਼ਰੂਰੀ ਕਿਉਂ ਦੱਸਿਆ ਗਿਆ ਹੈ?',
      en: 'Why are non-violence, vegetarianism, and freedom from intoxicants emphasized in Kabir Panth?',
    },
    answer: {
      hi: 'प्रत्येक प्राणी में एक ही साहेब की ज्योति विद्यमान है। दया, करुणा और शुद्ध सात्विक आहार के बिना मन निर्मल नहीं होता और न ही सुमिरन में शांति उतरती है। नशामुक्ति और अहिंसा शुद्ध भक्ति की पहली सीढ़ी है।',
      pb: 'ਹਰ ਜੀਵ ਵਿੱਚ ਇੱਕੋ ਸਾਹੇਬ ਦੀ ਜੋਤਿ ਵੱਸਦੀ ਹੈ। ਦਇਆ, ਕਰੁਣਾ ਅਤੇ ਸ਼ੁੱਧ ਸਾਤਵਿਕ ਭੋਜਨ ਤੋਂ ਬਿਨਾਂ ਮਨ ਨਿਰਮਲ ਨਹੀਂ ਹੁੰਦਾ। ਨਸ਼ਾਮੁਕਤੀ ਅਤੇ ਅਹਿੰਸਾ ਸੱਚੀ ਭਗਤੀ ਦੀ ਪਹਿਲੀ ਪੌੜੀ ਹੈ।',
      en: 'Every living being carries the same divine spark. Without compassion, pure vegetarian living, and sobriety, the mind cannot attain the clarity needed for deep Sumiran.',
    },
    vachan: {
      hi: 'कबीर भंग माछली सुरा पान जो खाँहि । तीरथ बरत नेम कीये ते सबै रसातल जाँहि ॥',
      pb: 'ਕਬੀਰ ਭੰਗ ਮਾਛਲੀ ਸੁਰਾ ਪਾਨ ਜੋ ਖਾਂਹਿ । ਤੀਰਥ ਬਰਤ ਨੇਮ ਕੀਏ ਤੇ ਸਭੈ ਰਸਾਤਲ ਜਾਂਹਿ ॥',
      en: 'Without purity of diet and abstinence from intoxicants and cruelty, outer vows yield no spiritual fruit.',
    },
  },
];
