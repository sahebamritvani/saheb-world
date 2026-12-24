import { Language } from '../types';

export type RehatnamaCategoryId =
  | 'sumiran-bhakti'
  | 'ahar-shuddhi'
  | 'vani-vyavahar'
  | 'daya-ahimsa'
  | 'guru-maryada';

export interface RehatnamaRule {
  id: string;
  ruleNumber: number;
  orderNumber: number;
  category: RehatnamaCategoryId;
  title: Record<Language, string>;
  ruleText: Record<Language, string>;
  commentary: Record<Language, string>;
}

export const REHATNAMA_CATEGORIES: Record<RehatnamaCategoryId, Record<Language, string>> = {
 'sumiran-bhakti': {
    hi: 'सत्यनाम एवं भक्ति नियम',
    pb: 'ਸਤਯਨਾਮ ਅਤੇ ਭਗਤੀ ਨਿਯਮ',
    en: 'Satyanaam & Devotion',
  },
 'ahar-shuddhi': {
    hi: 'सात्विक आहार एवं शुद्धि',
    pb: 'ਸਾਤਵਿਕ ਆਹਾਰ ਅਤੇ ਸ਼ੁੱਧੀ',
    en: 'Satvik Diet & Purity',
  },
 'vani-vyavahar': {
    hi: 'सत्य वाणी एवं व्यवहार संयम',
    pb: 'ਸੱਚੀ ਬਾਣੀ ਅਤੇ ਵਿਵਹਾਰ ਸੰਜਮ',
    en: 'Truthful Speech & Conduct',
  },
 'daya-ahimsa': {
    hi: 'दया, अहिंसा एवं सेवा',
    pb: 'ਦਇਆ, ਅਹਿੰਸਾ ਅਤੇ ਸੇਵਾ',
    en: 'Compassion & Service',
  },
 'guru-maryada': {
    hi: 'गुरु मर्यादा एवं पंथ नियम',
    pb: 'ਗੁਰੂ ਮਰਿਆਦਾ ਅਤੇ ਪੰਥ ਨਿਯਮ',
    en: 'Guru Maryada & Panth Discipline',
  },
};

export const REHATNAMA_50_RULES: RehatnamaRule[] = [
  {
    id: '58_rehatnama_0_1',
    ruleNumber: 1,
    orderNumber: 1,
    category: 'sumiran-bhakti',
    title: { hi: 'रहतनामा (कबीर पंथ के 50 धार्मिक नियम)', pb: 'ਰਹਿਤਨਾਮਾ (ਕਬੀਰ ਪੰਥ ਦੇ ੫੦ ਧਾਰਮਿਕ ਨਿਯਮ)', en: 'Rehatnama Rule 1' },
    ruleText: {
      hi: 'एक अविगत अतीत ब्रह्मा सत्य पुरुष का भक्त हो। उनके अतिरिक्त किसी और का ध्यान न करे। वह ब्रह्मा, सत्य पुरुष केवल सतगुरु की शिक्षा एवं उनके सद्ग्रंथ अध्ययन से जाना जाता है। दूसरा कोई भी मार्ग उनकी प्राप्ति का नहीं है।',
      pb: 'ਇੱਕ ਅਵਿਗਤ ਅਤੀਤ ਬ੍ਰਹਮਾ ਸत्य ਪੁਰਸ਼ ਦਾ ਭ भक्त ਹੋਵੋ। ਉਨ੍ਹਾਂ ਤੋਂ ਬਿਨਾਂ ਕਿਸੇ ਹੋਰ ਦਾ ਧਿਆਨ ਨਾ ਕਰੋ।',
      en: 'Be a devotee of the Formless Supreme Truth Purusha. Do not meditate on anyone else.'
    },
    commentary: {
      hi: 'सतगुरु की शिक्षा और सद्ग्रंथों के अध्ययन से ही सत्य पुरुष की प्राप्ति होती है।',
      pb: 'ਸਤਗੁਰੂ ਦੀ ਸਿੱਖਿਆ ਅਤੇ ਗ੍ਰੰਥਾਂ ਦੇ ਅਧਿਐਨ ਨਾਲ ਹੀ ਸत्य ਪੁਰਸ਼ ਦੀ ਪ੍ਰਾਪਤੀ ਹੁੰਦੀ ਹੈ।',
      en: 'Satguru teachings alone lead to the Supreme.'
    }
  },
  {
    id: '58_rehatnama_0_2',
    ruleNumber: 2,
    orderNumber: 2,
    category: 'sumiran-bhakti',
    title: { hi: 'रहतनामा (कबीर पंथ के 50 धार्मिक नियम)', pb: 'ਰਹਿਤਨਾਮਾ (ਕਬੀਰ ਪੰਥ ਦੇ ੫੦ ਧਾਰਮਿਕ ਨਿਯਮ)', en: 'Rehatnama Rule 2' },
    ruleText: {
      hi: 'सत्य पुरुष और कबीर साहेब एक ही हैं। केवल नाम मात्र का ही भेद है। वे एक ही दो नाम से कहे जाते हैं। उनमें लेशमात्र भी भेद नहीं समझे। जो भेद समझेगा उसकी मुक्ति होने में भी अवश्य भेद रहेगा।',
      pb: 'ਸत्य ਪੁਰਸ਼ ਅਤੇ ਕਬੀਰ ਸਾਹੇਬ ਇੱਕ ਹੀ ਹਨ। ਕੇਵਲ ਨਾਮ ਮਾਤਰ ਦਾ ਭੇਦ ਹੈ।',
      en: 'Satyanaam Purusha and Kabir Saheb are one, differing only in name.'
    },
    commentary: {
      hi: 'सत्य पुरुष और सतगुरु कबीर साहेब में भेदबुद्धि न रखें।',
      pb: 'ਸत्य ਪੁਰਸ਼ ਅਤੇ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਵਿੱਚ ਕੋਈ ਭੇਦ ਨਹੀਂ ਹੈ।',
      en: 'Understand their absolute oneness.'
    }
  },
  {
    id: '58_rehatnama_0_3',
    ruleNumber: 3,
    orderNumber: 3,
    category: 'guru-maryada',
    title: { hi: 'रहतनामा (कबीर पंथ के 50 धार्मिक नियम)', pb: 'ਰਹਿਤਨਾਮਾ (ਕਬੀਰ ਪੰਥ ਦੇ ੫੦ ਧਾਰਮਿਕ ਨਿਯਮ)', en: 'Rehatnama Rule 3' },
    ruleText: {
      hi: 'गुरु की सेवा तन, मन, धन से करें। गुरु वचन का विश्वास करें। गुरु का आज्ञाकारी रहे। सत्य कबीर और गुरु में कुछ भी भेद न समझे। गुरु के ऐश्वर्य, सिद्धि आदि का विचार न करे। जो अपने गुरु को ईश्वर मानता है, ईश्वर के समान ही उनमें भक्ति रखता है, उसी का कार्य पूर्ण होता है। पर जो गुरु में भेद बुद्धि करता है, वह हतभाग्य सदा निष्फलता ही प्राप्त करता है। अपने उपार्जन का दसवां भाग अवश्य गुरु को भेंट करें। सदा अधीनता से गुरु का धन्यवाद करते रहे।',
      pb: 'ਗੁਰੂ ਦੀ ਸੇਵਾ ਤਨ, ਮਨ, ਧਨ ਨਾਲ ਕਰੋ। ਗੁਰੂ ਬਚਨ ਉੱਤੇ ਵਿਸ਼ਵਾਸ ਰੱਖੋ।',
      en: 'Serve the Guru with body, mind, and wealth. Offer your tenth share.'
    },
    commentary: {
      hi: 'गुरु और सत्य कबीर में अभेद मानकर तन, मन, धन से सेवा करें।',
      pb: 'ਗੁਰੂ ਅਤੇ ਸत्य ਕਬੀਰ ਨੂੰ ਇੱਕ ਜਾਣ ਕੇ ਸੇਵਾ ਕਰੋ।',
      en: 'Devotion to Guru brings complete success.'
    }
  },
  {
    id: '58_rehatnama_0_4',
    ruleNumber: 4,
    orderNumber: 4,
    category: 'guru-maryada',
    title: { hi: 'रहतनामा (कबीर पंथ के 50 धार्मिक नियम)', pb: 'ਰਹਿਤਨਾਮਾ (ਕਬੀਰ ਪੰਥ ਦੇ ੫੦ ਧਾਰਮਿਕ ਨਿਯਮ)', en: 'Rehatnama Rule 4' },
    ruleText: {
      hi: 'साधु की सेवा भेद बुद्धि त्याग कर सदा प्रेम और भक्ति से करे। जिस पर संत गुरु की दया होती है वही दोनों लोकों में भाग्यवान होता है। वही दोनों लोकों में सफल मनोरथ होता है। सर्व प्रकार के साधुओं की सेवा निष्कपट हृदय से करना, परन्तु ज्ञानी, विचारवान, विवेकी पारखी संत जो सत्य पुरुष की भक्ति का उपदेश करें, सदाचरण में लगावें, उनकी सेवा में सदा तत्पर रहे। विशेषतः स्वधर्म के सच्चे विवेकी संतों की शिक्षा को सावधानी से सुनें, उनको ध्यानपूर्वक विचारें क्योंकि स्वधर्म में पूर्व दृढ़ संतों के वचन से धर्म में दृढ़ आस्था एवं स्वधर्मपरायणता होती है। इसके उल्टा परधर्म, विपक्षी धर्म के पक्षपाती साधुओं के वचन से स्वधर्म में अश्रद्धा और भ्रम होता है। जिस साधु में अपने गुरु से मिलते हुए गुण पाए जाएं, उनको अपने गुरु से भिन्न न समझे, अभेद बुद्धि से श्रद्धापूर्वक निष्कपट भक्ति करे।',
      pb: 'ਸਾਧੂ ਦੀ ਸੇਵਾ ਭੇਦ ਬੁੱਧੀ ਤਿਆਗ ਕੇ ਪ੍ਰੇਮ ਅਤੇ ਭਗਤੀ ਨਾਲ ਕਰੋ।',
      en: 'Serve holy saints with unblemished love and respect.'
    },
    commentary: {
      hi: 'विवेकी संतों की सेवा और सत्संग से धर्म में दृढ़ आस्था होती है।',
      pb: 'ਵਿਵੇਕੀ ਸੰਤਾਂ ਦੀ ਸੇਵਾ ਅਤੇ ਸਤਿਸੰਗ ਨਾਲ ਧਰਮ ਵਿੱਚ ਸ਼ਰਧਾ ਵਧਦੀ ਹੈ।',
      en: 'Satsang with wise saints strengthens faith.'
    }
  },
  {
    id: '58_rehatnama_0_5',
    ruleNumber: 5,
    orderNumber: 5,
    category: 'daya-ahimsa',
    title: { hi: 'रहतनामा (कबीर पंथ के 50 धार्मिक नियम)', pb: 'ਰਹਿਤਨਾਮਾ (ਕਬੀਰ ਪੰਥ ਦੇ ੫੦ ਧਾਰਮਿਕ ਨਿਯਮ)', en: 'Rehatnama Rule 5' },
    ruleText: {
      hi: 'सर्व चराचर जीवधारियों पर समान भाव से दया रखे। किसी स्वरूप, आकार में कोई भी जीवधारी हो, सबको अपने शरीर और आत्मा में समान जाने। किसी देश-काल में भी किसी जीवधारी को दुःख न दे। संसार में अपना निर्वाह इस प्रकार करे कि कभी भी अपनी ओर से किसी जीवधारी को किसी प्रकार की हानि न पहुंचे। सब जलचर, थलचर, वनचर, पशु-p पक्षी, स्थावर, जंगम पर समान दया दृष्टि रखे, सबको अपने ही शरीर और प्राण के समान समझे।',
      pb: 'ਸਰਵ ਚਰਾਚਰ ਜੀਵਾਂ ਉੱਤੇ ਸਮਾਨ ਭਾਵ ਨਾਲ ਦਇਆ ਰੱਖੋ।',
      en: 'Show equal compassion to all living beings across land, water, and sky.'
    },
    commentary: {
      hi: 'किसी भी जीव को कष्ट न दें, सबको अपनी आत्मा के समान जानें।',
      pb: 'ਕਿਸੇ ਵੀ ਜੀਵ ਨੂੰ ਦੁੱਖ ਨਾ ਦਿਓ, ਸਭ ਨੂੰ ਆਪਣੀ ਆਤਮਾ ਸਮਾਨ ਸਮਝੋ।',
      en: 'Treat all creation with infinite kindness.'
    }
  },
  {
    id: '58_rehatnama_0_6',
    ruleNumber: 6,
    orderNumber: 6,
    category: 'ahar-shuddhi',
    title: { hi: 'रहतनामा (कबीर पंथ के 50 धार्मिक नियम)', pb: 'ਰਹਿਤਨਾਮਾ (ਕਬੀਰ ਪੰਥ ਦੇ ੫੦ ਧਾਰਮਿਕ ਨਿਯਮ)', en: 'Rehatnama Rule 6' },
    ruleText: {
      hi: 'मांस आहार को सब घोर पापों में बड़ा पाप समझे। मांस आहारी चाहे कैसे भी गुण और पुण्य से पूर्ण क्यों न हो, पर कभी भी वह सत्य मार्ग को प्राप्त नहीं कर सकता, मांसाहारी आत्मज्ञान का अधिकारी नहीं हो सकता, उसकी मुक्ति कदापि नहीं हो सकती।',
      pb: 'ਮਾਸਾਹਾਰ ਨੂੰ ਸਾਰੇ ਘੋਰ ਪਾਪਾਂ ਵਿੱਚੋਂ ਵੱਡਾ ਪਾਪ ਸਮਝੋ।',
      en: 'Consider meat consumption a grave sin. Non-vegetarians cannot attain self-realization.'
    },
    commentary: {
      hi: 'सात्विक जीवन के लिए मांसाहार का पूर्ण त्याग अनिवार्य है।',
      pb: 'ਸਾਤਵਿਕ ਜੀਵਨ ਲਈ ਮਾਸਾਹਾਰ ਦਾ ਤਿਆਗ ਜ਼ਰੂਰੀ ਹੈ।',
      en: 'Complete abstinence from meat is mandatory.'
    }
  },
  {
    id: '58_rehatnama_0_7',
    ruleNumber: 7,
    orderNumber: 7,
    category: 'ahar-shuddhi',
    title: { hi: 'रहतनामा (कबीर पंथ के 50 धार्मिक नियम)', pb: 'ਰਹਿਤਨਾਮਾ (ਕਬੀਰ ਪੰਥ ਦੇ ੫੦ ਧਾਰਮਿਕ ਨਿਯਮ)', en: 'Rehatnama Rule 7' },
    ruleText: {
      hi: 'मदिरा तथा अन्य सब मादक पदार्थ भी मांस के समान ही छोड़ने चाहिए। कोई मादक पदार्थ का व्यसनी ध्यान नहीं कर सकता। ध्यान बिना ज्ञान प्राप्त नहीं होता, ज्ञान बिना मोक्ष नहीं मिलता।',
      pb: 'ਸ਼ਰਾਬ ਅਤੇ ਹੋਰ ਸਾਰੇ ਨਸ਼ੀਲੇ ਪਦਾਰਥ ਵੀ ਮਾਸ ਵਾਂਗ ਛੱਡ ਦੇਣੇ ਚਾਹੀਦੇ ਹਨ।',
      en: 'Relinquish alcohol and intoxicants just like meat.'
    },
    commentary: {
      hi: 'नशामुक्ति और सात्विकता ध्यान और ज्ञान के लिए आवश्यक हैं।',
      pb: 'ਨਸ਼ਾਮੁਕਤੀ ਅਤੇ ਸਾਤਵਿਕਤਾ ਧਿਆਨ ਅਤੇ ਗਿਆਨ ਲਈ ਜ਼ਰੂਰੀ ਹਨ।',
      en: 'Sobriety is essential for meditation.'
    }
  },
  {
    id: '58_rehatnama_0_8',
    ruleNumber: 8,
    orderNumber: 8,
    category: 'vani-vyavahar',
    title: { hi: 'रहतनामा (कबीर पंथ के 50 धार्मिक नियम)', pb: 'ਰਹਿਤਨਾਮਾ (ਕਬੀਰ ਪੰਥ ਦੇ ੫੦ ਧਾਰਮਿਕ ਨਿਯਮ)', en: 'Rehatnama Rule 8' },
    ruleText: {
      hi: 'व्यभिचारी को नर्क निश्चय ही होता है।',
      pb: 'ਵਿਭਚਾਰੀ ਨੂੰ ਨਰਕ ਨਿਸ਼ਚੇ ਹੀ ਪ੍ਰਾਪਤ ਹੁੰਦਾ ਹੈ।',
      en: 'Unchaste conduct leads directly to suffering and ruin.'
    },
    commentary: {
      hi: 'नैतिक पवित्रता और संयम का पालन करें।',
      pb: 'ਨੈਤਿਕ ਪਵਿੱਤਰਤਾ ਅਤੇ ਸੰਜਮ ਦਾ ਪਾਲਣ ਕਰੋ।',
      en: 'Maintain moral purity.'
    }
  },
  {
    id: '58_rehatnama_0_9',
    ruleNumber: 9,
    orderNumber: 9,
    category: 'sumiran-bhakti',
    title: { hi: 'रहतनामा (कबीर पंथ के 50 धार्मिक नियम)', pb: 'ਰਹਿਤਨਾਮਾ (ਕਬੀਰ ਪੰਥ ਦੇ ੫੦ ਧਾਰਮਿਕ ਨਿਯਮ)', en: 'Rehatnama Rule 9' },
    ruleText: {
      hi: 'जितने आकार रूप ब्रह्मांड में हैं वे सब बुत कहलाते हैं। उनमें से रूप या नाम किसी को भी पूजने वाला मोक्ष का अधिकारी नहीं हो सकता। जिस प्रकार बुतपरस्ती ज्ञान मार्ग में बाधक है, उसी तरह ईश्वर गुरु मूर्ति का ध्यान भक्ति द्वार की कुंजी है।',
      pb: 'ਬ੍ਰਹਿਮੰਡ ਵਿੱਚ ਜਿੰਨੇ ਵੀ ਆਕਾਰ ਰੂਪ ਹਨ, ਉਹ ਸਭ ਬੁੱਤ ਕਹਾਉਂਦੇ ਹਨ।',
      en: 'Worship of physical idols does not grant liberation.'
    },
    commentary: {
      hi: 'निराकार सत्यनाम और सतगुरु का ध्यान ही मोक्ष का द्वार है।',
      pb: 'ਨਿਰਾਕਾਰ ਸत्यਨਾਮ ਅਤੇ ਸਤਗੁਰੂ ਦਾ ਧਿਆਨ ਹੀ ਮੋਛ ਦਾ ਦੁਆਰ ਹੈ।',
      en: 'Focus on formless Satyanaam.'
    }
  },
  {
    id: '58_rehatnama_0_10',
    ruleNumber: 10,
    orderNumber: 10,
    category: 'ahar-shuddhi',
    title: { hi: 'रहतनामा (कबीर पंथ के 50 धार्मिक नियम)', pb: 'ਰਹਿਤਨਾਮਾ (ਕਬੀਰ ਪੰਥ ਦੇ ੫੦ ਧਾਰਮਿਕ ਨਿਯਮ)', en: 'Rehatnama Rule 10' },
    ruleText: {
      hi: 'जो कुछ भोजन, छाजन आदि अपनी संसार यात्रा संबंधी पदार्थ हों, वे सब प्रथम परमात्मा सत्य पुरुष को अर्पण कर ले, तब स्वयं स्वीकार करे। कभी भी सत्य पुरुष को भोग लगाए बिना कोई पदार्थ ग्रहण न करे। जो सत्य पुरुष को अर्पण करके किसी पदार्थ को ग्रहण करता है, उसका फल अमृत समान मिलता है। इसलिए उचित है कि अत्यंत शुद्ध और स्वच्छ भोजन आदि उपयोग में लाए।',
      pb: 'ਭੋਜਨ ਅਤੇ ਹੋਰ ਵਸਤੂਆਂ ਪਹਿਲਾਂ ਸत्य ਪੁਰਸ਼ ਨੂੰ ਅਰਪਣ ਕਰੋ।',
      en: 'Offer all food and provisions to Satyanaam before partaking.'
    },
    commentary: {
      hi: 'शुद्ध सात्विक आहार ग्रहण करने से पहले परमात्मा को अर्पण करें।',
      pb: 'ਸ਼ੁੱਧ ਸਾਤਵਿਕ ਆਹਾਰ ਗ੍ਰਹਿਣ ਕਰਨ ਤੋਂ ਪਹਿਲਾਂ ਪ੍ਰਮਾਤਮਾ ਨੂੰ ਭੋਗ ਲਗਾਓ।',
      en: 'Eat with gratitude and spiritual dedication.'
    }
  },
  {
    id: '58_rehatnama_0_11',
    ruleNumber: 11,
    orderNumber: 11,
    category: 'vani-vyavahar',
    title: { hi: 'रहतनामा (कबीर पंथ के 50 धार्मिक नियम)', pb: 'ਰਹਿਤਨਾਮਾ (ਕਬੀਰ ਪੰਥ ਦੇ ੫੦ ਧਾਰਮਿਕ ਨਿਯਮ)', en: 'Rehatnama Rule 11' },
    ruleText: {
      hi: 'न झूठ बोले एवं न झूठे वचन दे, न झूठे का संग करे, न झूठे से किसी प्रकार का व्यवहार करे।',
      pb: 'ਨਾ ਝੂਠ ਬੋਲੋ ਅਤੇ ਨਾ ਹੀ ਝੂਠੇ ਵਚਨ ਦਿਓ।',
      en: 'Never speak falsehood, make false promises, or keep company with liars.'
    },
    commentary: {
      hi: 'सत्य का आचरण करें और झूठ से दूर रहें।',
      pb: 'ਸੱਚ ਦਾ ਆਚਰਣ ਕਰੋ ਅਤੇ ਝੂਠ ਤੋਂ ਦੂਰ ਰਹੋ।',
      en: 'Uphold absolute truthfulness.'
    }
  },
  {
    id: '58_rehatnama_0_12',
    ruleNumber: 12,
    orderNumber: 12,
    category: 'vani-vyavahar',
    title: { hi: 'रहतनामा (कबीर पंथ के 50 धार्मिक नियम)', pb: 'ਰਹਿਤਨਾਮਾ (ਕਬੀਰ ਪੰਥ ਦੇ ੫੦ ਧਾਰਮਿਕ ਨਿਯਮ)', en: 'Rehatnama Rule 12' },
    ruleText: {
      hi: 'चोरी करना, चोरों का साथ देना, उनकी सम्मति में सहमत होना, उनको सम्मति देना, उनका माल लेना और उनके निकट जाना वर्जित है।',
      pb: 'ਚੋਰੀ ਕਰਨਾ, ਚੋਰਾਂ ਦਾ ਸਾਥ ਦੇਣਾ ਅਤੇ ਉਨ੍ਹਾਂ ਦੀ ਸੰਗਤ ਵਰਜਿਤ ਹੈ।',
      en: 'Steering clear of theft, thieves, and stolen goods.'
    },
    commentary: {
      hi: 'ईमानदारी और सदाचार से जीवन व्यतीत करें।',
      pb: 'ਈਮਾਨਦਾਰੀ ਅਤੇ ਸਦਾਚਾਰ ਨਾਲ ਜੀਵਨ ਬਤੀਤ ਕਰੋ।',
      en: 'Live with strict honesty.'
    }
  },
  {
    id: '58_rehatnama_0_13',
    ruleNumber: 13,
    orderNumber: 13,
    category: 'vani-vyavahar',
    title: { hi: 'रहतनामा (कबीर पंथ के 50 धार्मिक नियम)', pb: 'ਰਹਿਤਨਾਮਾ (ਕਬੀਰ ਪੰਥ ਦੇ ੫੦ ਧਾਰਮਿਕ ਨਿਯਮ)', en: 'Rehatnama Rule 13' },
    ruleText: {
      hi: 'जूआ न खेले क्योंकि जुआ महान दुःख का घर है। जुआरियों की महा दुर्दशा होती है। महाराजा नल, महाराजा युधिष्ठिर आदि पुण्य स्वरूप धर्मावतारों को भी इस जुए ने नष्ट और दुर्दशाग्रस्त कर दिया था। जुआ, झूठ, चोरी, व्यभिचार और हिंसा आदि सब पाप परस्पर संबंध रखते हैं। एक दोष आने से ही क्रमशः सर्व आप ही आप आ जाते हैं। इनमें से किसी भी एक को धारण करने वाले पुरुष महान दुःखों का अनुभव करते हुए परलोक में नर्क के भागी होते हैं।',
      pb: 'ਜੂਆ ਨਾ ਖੇਡੋ ਕਿਉਂਕਿ ਜੂਆ ਮਹਾਨ ਦੁੱਖ ਦਾ ਘਰ ਹੈ।',
      en: 'Do not gamble, as it brings immense misery and downfall.'
    },
    commentary: {
      hi: 'जुआ और व्यसन से दूर रहकर विवेकपूर्ण जीवन जिएं।',
      pb: 'ਜੂਏ ਅਤੇ ਬੁਰੇ ਵਿਅਸਨਾਂ ਤੋਂ ਦੂਰ ਰਹੋ।',
      en: 'Avoid all vices and harmful bets.'
    }
  },
  {
    id: '58_rehatnama_0_14',
    ruleNumber: 14,
    orderNumber: 14,
    category: 'guru-maryada',
    title: { hi: 'रहतनामा (कबीर पंथ के 50 धार्मिक नियम)', pb: 'ਰਹਿਤਨਾਮਾ (ਕਬੀਰ ਪੰਥ ਦੇ ੫੦ ਧਾਰਮਿਕ ਨਿਯਮ)', en: 'Rehatnama Rule 14' },
    ruleText: {
      hi: 'शरीर के ऊपर द्वादश तिलक लगाएं। कपाल में खड़ी लकीर के समान सीधा तिलक करें। वैसे ही मस्तक, दोनों आँख, नाभि, हृदय, दोनों भुजा और दोनों छातियों से लेकर मोढ़े की ओर फिरता हुआ पीठ और कान पर तिलक करें।',
      pb: 'ਸਰੀਰ ਉੱਤੇ ਦੁਆਦਸ਼ ਤਿਲਕ ਧਾਰਨ ਕਰੋ।',
      en: 'Apply the sacred Dvadash Tilak on the twelve body points.'
    },
    commentary: {
      hi: 'पंथ की मर्यादा अनुसार द्वादश तिलक धारण करें।',
      pb: 'ਪੰਥ ਦੀ ਮਰਿਆਦਾ ਅਨੁਸਾਰ ਤਿਲਕ ਧਾਰਨ ਕਰੋ।',
      en: 'Wear the traditional panthic tilak.'
    }
  },
  {
    id: '58_rehatnama_0_15',
    ruleNumber: 15,
    orderNumber: 15,
    category: 'guru-maryada',
    title: { hi: 'रहतनामा (कबीर पंथ के 50 धार्मिक नियम)', pb: 'ਰਹਿਤਨਾਮਾ (ਕਬੀਰ ਪੰਥ ਦੇ ੫੦ ਧਾਰਮਿਕ ਨਿਯਮ)', en: 'Rehatnama Rule 15' },
    ruleText: {
      hi: 'उज्ज्वल वस्त्र श्वेत रखे।',
      pb: 'ਸਾਫ਼-ਸੁਥਰੇ ਚਿੱਟੇ ਕੱਪੜੇ ਪਹਿਨੋ।',
      en: 'Keep your garments clean and white.'
    },
    commentary: {
      hi: 'सात्विकता और स्वच्छता का प्रतीक श्वेत वस्त्र पहनें।',
      pb: 'ਸਾਤਵਿਕਤਾ ਅਤੇ ਸਵੱਛਤਾ ਦਾ ਪ੍ਰਤੀਕ ਚਿੱਟਾ ਪਹਿਰਾਵਾ ਰੱਖੋ।',
      en: 'Wear simple white attire.'
    }
  },
  {
    id: '58_rehatnama_0_16',
    ruleNumber: 16,
    orderNumber: 16,
    category: 'guru-maryada',
    title: { hi: 'रहतनामा (कबीर पंथ के 50 धार्मिक नियम)', pb: 'ਰਹਿਤਨਾਮਾ (ਕਬੀਰ ਪੰਥ ਦੇ ੫੦ ਧਾਰਮਿਕ ਨਿਯਮ)', en: 'Rehatnama Rule 16' },
    ruleText: {
      hi: 'ग्रीवा में तुलसी की माला एवं तुलसी की कंठी धारण करें।',
      pb: 'ਗਲੇ ਵਿੱਚ ਤੁਲਸੀ ਦੀ ਮਾਲਾ ਅਤੇ ਕੰਠੀ ਧਾਰਨ ਕਰੋ।',
      en: 'Wear a sacred Tulsi mala and kanthi around your neck.'
    },
    commentary: {
      hi: 'तुलसी कंठी साधक की पहचान और पवित्रता का प्रतीक है।',
      pb: 'ਤੁਲਸੀ ਕੰਠੀ ਪਵਿੱਤਰਤਾ ਦਾ ਪ੍ਰਤੀਕ ਹੈ।',
      en: 'Tulsi kanthi signifies devotion.'
    }
  },
  {
    id: '58_rehatnama_0_17',
    ruleNumber: 17,
    orderNumber: 17,
    category: 'sumiran-bhakti',
    title: { hi: 'रहतनामा (कबीर पंथ के 50 धार्मिक नियम)', pb: 'ਰਹਿਤਨਾਮਾ (ਕਬੀਰ ਪੰਥ ਦੇ ੫੦ ਧਾਰਮਿਕ ਨਿਯਮ)', en: 'Rehatnama Rule 17' },
    ruleText: {
      hi: 'सत्यनाम का जप, कीर्तन और भजन करते रहें।',
      pb: 'ਸत्यਨਾਮ ਦਾ ਜਾਪ, ਕੀਰਤਨ ਅਤੇ ਭਜਨ ਨਿਰੰਤਰ ਕਰੋ।',
      en: 'Continuously chant, sing, and meditate on Satyanaam.'
    },
    commentary: {
      hi: 'नियमित सत्यनाम सुमिरन जीवन का आधार है।',
      pb: 'ਨਿਯਮਤ ਸत्यਨਾਮ ਸਿਮਰਨ ਜੀਵਨ ਦਾ ਆਧਾਰ ਹੈ।',
      en: 'Regular chanting anchors the soul.'
    }
  },
  {
    id: '58_rehatnama_0_18',
    ruleNumber: 18,
    orderNumber: 18,
    category: 'sumiran-bhakti',
    title: { hi: 'रहतनामा (कबीर पंथ के 50 धार्मिक नियम)', pb: 'ਰਹਿਤਨਾਮਾ (ਕਬੀਰ ਪੰਥ ਦੇ ੫੦ ਧਾਰਮਿਕ ਨਿਯਮ)', en: 'Rehatnama Rule 18' },
    ruleText: {
      hi: 'सत्य पुरुष की भक्ति तथा सत्य पंथ का उपदेश करें। एक मनुष्य को सत्य पुरुष की भक्ति और सत्य पंथ में प्रवेश कराने का फल करोड़ों गऊओं को कसाई के हाथ से बचाने के पुण्य से भी बढ़कर होता है।',
      pb: 'ਸत्य ਪੁਰਸ਼ ਦੀ ਭਗਤੀ ਅਤੇ ਸत्य ਪੰਥ ਦਾ ਉਪਦੇਸ਼ ਦਿਓ।',
      en: 'Guide seekers onto the path of Satyanaam and true devotion.'
    },
    commentary: {
      hi: 'सत्संग और पावन नाम का प्रचार करना महापुण्य है।',
      pb: 'ਸਤਿਸੰਗ ਅਤੇ ਪਾਵਨ ਨਾਮ ਦਾ ਪ੍ਰਚਾਰ ਕਰਨਾ ਮਹਾਂ ਪੁੰਨ ਹੈ।',
      en: 'Spreading spiritual wisdom is supreme service.'
    }
  },
  {
    id: '58_rehatnama_0_19',
    ruleNumber: 19,
    orderNumber: 19,
    category: 'guru-maryada',
    title: { hi: 'रहतनामा (कबीर पंथ के 50 धार्मिक नियम)', pb: 'ਰਹਿਤਨਾਮਾ (ਕਬੀਰ ਪੰਥ ਦੇ ੫੦ ਧਾਰਮਿਕ ਨਿਯਮ)', en: 'Rehatnama Rule 19' },
    ruleText: {
      hi: 'यन्त्र-मन्त्र-तन्त्रादि की ओर कभी ध्यान भी न दे क्योंकि ये मुक्ति और भक्ति के शत्रु हैं। इनका साधन करने वाला छल-कपट के व्यसन में फंसकर महा दुराचारी हो नर्क का अधिकारी हो जाता है। जितने तंत्रादिक साधन हैं सब नर्क के ही मार्ग हैं।',
      pb: 'ਯੰਤਰ-ਮੰਤਰ-ਤੰਤਰ ਵੱਲ ਕਦੇ ਧਿਆਨ ਨਾ ਦਿਓ।',
      en: 'Avoid yantras, mantras, and occult rituals as they obstruct true liberation.'
    },
    commentary: {
      hi: 'केवल सत्यनाम पर भरोसा रखें, अंधविश्वास से दूर रहें।',
      pb: 'ਕੇਵਲ ਸत्यਨਾਮ ਉੱਤੇ ਭਰੋਸਾ ਰੱਖੋ।',
      en: 'Rely solely on Satyanaam.'
    }
  },
  {
    id: '58_rehatnama_0_20',
    ruleNumber: 20,
    orderNumber: 20,
    category: 'guru-maryada',
    title: { hi: 'रहतनामा (कबीर पंथ के 50 धार्मिक नियम)', pb: 'ਰਹਿਤਨਾਮਾ (ਕਬੀਰ ਪੰਥ ਦੇ ੫੦ ਧਾਰਮਿਕ ਨਿਯਮ)', en: 'Rehatnama Rule 20' },
    ruleText: {
      hi: 'स्वसंवेद के बिना दूसरी पुस्तकों से मुक्ति पथ मिलने की आशा न रखना चाहिए, परन्तु अन्य पुस्तकों को बोध और ज्ञान वृद्धि के हेतु पढ़े।',
      pb: 'ਸਵਸੰਵੇਦ ਗ੍ਰੰਥ ਬਿਨਾਂ ਮੁਕਤੀ ਮਾਰਗ ਦੀ ਹੋਰ ਆਸ ਨਾ ਰੱਖੋ।',
      en: 'Study Swasaved and sacred texts for wisdom.'
    },
    commentary: {
      hi: 'सद्ग्रंथों का स्वाध्याय ज्ञान वृद्धि करता है।',
      pb: 'ਸਦਗ੍ਰੰਥਾਂ ਦਾ ਸਵਾਧਿਆਏ ਗਿਆਨ ਵਧਾਉਂਦਾ ਹੈ।',
      en: 'Reading sacred scriptures expands divine understanding.'
    }
  },
  {
    id: '58_rehatnama_0_21',
    ruleNumber: 21,
    orderNumber: 21,
    category: 'guru-maryada',
    title: { hi: 'रहतनामा (कबीर पंथ के 50 धार्मिक नियम)', pb: 'ਰਹਿਤਨਾਮਾ (ਕਬੀਰ ਪੰਥ ਦੇ ੫੦ ਧਾਰਮਿਕ ਨਿਯਮ)', en: 'Rehatnama Rule 21' },
    ruleText: {
      hi: 'सत्य कबीर और उनके सच्चे हंस और कण्डीहार के बिना दूसरे को मुक्ति पथ का दर्शक नहीं समझे।',
      pb: 'ਸत्य ਕਬੀਰ ਅਤੇ ਉਨ੍ਹਾਂ ਦੇ ਸੱਚੇ ਹੰਸਾਂ ਤੋਂ ਬਿਨਾਂ ਦੂਜੇ ਨੂੰ ਮੁਕਤੀ ਮਾਰਗ ਦਾ ਦਰਸ਼ਕ ਨਾ ਸਮਝੋ।',
      en: 'Recognize only Satguru Kabir and true realized saints as guides to liberation.'
    },
    commentary: {
      hi: 'सतगुरु और उनके सच्चे शिष्यों पर पूर्ण निष्ठा रखें।',
      pb: 'ਸਤਗੁਰੂ ਅਤੇ ਉਨ੍ਹਾਂ ਦੇ ਸੱਚੇ ਸਿੱਖਾਂ ਉੱਤੇ ਪੂਰਨ ਸ਼ਰਧਾ ਰੱਖੋ।',
      en: 'Keep firm faith in Satguru.'
    }
  },
  {
    id: '58_rehatnama_0_22',
    ruleNumber: 22,
    orderNumber: 22,
    category: 'guru-maryada',
    title: { hi: 'रहतनामा (कबीर पंथ के 50 धार्मिक नियम)', pb: 'ਰਹਿਤਨਾਮਾ (ਕਬੀਰ ਪੰਥ ਦੇ ੫੦ ਧਾਰਮਿਕ ਨਿਯਮ)', en: 'Rehatnama Rule 22' },
    ruleText: {
      hi: 'सतगुरु की शिक्षा बिना कदापि मुक्ति नहीं होती।',
      pb: 'ਸਤਗੁਰੂ ਦੀ ਸਿੱਖਿਆ ਬਿਨਾਂ ਕਦਾਚਿਤ ਮੁਕਤੀ ਨਹੀਂ ਹੁੰਦੀ।',
      en: 'Without Satguru instructions, true liberation is impossible.'
    },
    commentary: {
      hi: 'सतगुरु का ज्ञान ही भवसागर से पार लगाता है।',
      pb: 'ਸਤਗੁਰੂ ਦਾ ਗਿਆਨ ਹੀ ਭਵਸਾਗਰ ਤੋਂ ਪਾਰ ਲਗਾਉਂਦਾ ਹੈ।',
      en: 'Satguru wisdom is the ultimate raft.'
    }
  },
  {
    id: '58_rehatnama_0_23',
    ruleNumber: 23,
    orderNumber: 23,
    category: 'sumiran-bhakti',
    title: { hi: 'रहतनामा (कबीर पंथ के 50 धार्मिक नियम)', pb: 'ਰਹਿਤਨਾਮਾ (ਕਬੀਰ ਪੰਥ ਦੇ ੫੦ ਧਾਰਮਿਕ ਨਿਯਮ)', en: 'Rehatnama Rule 23' },
    ruleText: {
      hi: 'सत्य पुरुष की भक्ति के बिना अन्य सब भक्तियां भवसागर में डुबाने वाली हैं।',
      pb: 'ਸत्य ਪੁਰਸ਼ ਦੀ ਭਗਤੀ ਤੋਂ ਬਿਨਾਂ ਹੋਰ ਸਾਰੀਆਂ ਭਗਤੀਆਂ ਭਵਸਾਗਰ ਵਿੱਚ ਡੁਬਾਉਣ ਵਾਲੀਆਂ ਹਨ।',
      en: 'All practices without Satyanaam devotion keep the soul bound in illusion.'
    },
    commentary: {
      hi: 'सत्य पुरुष और सत्यनाम की भक्ति ही सर्वोपरि है।',
      pb: 'ਸत्य ਪੁਰਸ਼ ਅਤੇ ਸत्यਨਾਮ ਦੀ ਭਗਤੀ ਹੀ ਸਰਵਉੱਤਮ ਹੈ।',
      en: 'Devotion to Satyanaam is supreme.'
    }
  },
  {
    id: '58_rehatnama_0_24',
    ruleNumber: 24,
    orderNumber: 24,
    category: 'guru-maryada',
    title: { hi: 'रहतनामा (कबीर पंथ के 50 धार्मिक नियम)', pb: 'ਰਹਿਤਨਾਮਾ (ਕਬੀਰ ਪੰਥ ਦੇ ੫੦ ਧਾਰਮਿਕ ਨਿਯਮ)', en: 'Rehatnama Rule 24' },
    ruleText: {
      hi: 'सकाम तीर्थ, व्रत आदि सब यम के बंधन हैं।',
      pb: 'ਸਕਾਮ ਤੀਰਥ ਅਤੇ ਵਰਤ ਆਦਿ ਸਭ ਜਮ ਦੇ ਬੰਧਨ ਹਨ।',
      en: 'Desire-driven pilgrimages and fasts are bonds of Yam.'
    },
    commentary: {
      hi: 'निष्कपट भक्ति करें, फल की इच्छा न रखें।',
      pb: 'ਨਿਸਵਾਰਥ ਭਗਤੀ ਕਰੋ, ਫਲ ਦੀ ਇੱਛਾ ਨਾ ਰੱਖੋ।',
      en: 'Practice selfless devotion.'
    }
  },
  {
    id: '58_rehatnama_0_25',
    ruleNumber: 25,
    orderNumber: 25,
    category: 'sumiran-bhakti',
    title: { hi: 'रहतनामा (कबीर पंथ के 50 धार्मिक नियम)', pb: 'ਰਹਿਤਨਾਮਾ (ਕਬੀਰ ਪੰਥ ਦੇ ੫੦ ਧਾਰਮਿਕ ਨਿਯਮ)', en: 'Rehatnama Rule 25' },
    ruleText: {
      hi: 'सकाम नवधा भक्ति और चार प्रकार की मुक्ति की चाह सब बंधन ही हैं।',
      pb: 'ਸਕਾਮ ਭਗਤੀ ਅਤੇ ਮੁਕਤੀ ਦੀ ਚਾਹ ਵੀ ਬੰਧਨ ਹੀ ਹੈ।',
      en: 'Desires for mechanical salvation trap the soul.'
    },
    commentary: {
      hi: 'केवल सतगुरु प्रेम और सत्यनाम स्मरण की अभिलाषा रखें।',
      pb: 'ਕੇਵਲ ਸਤਗੁਰੂ ਪ੍ਰੇਮ ਅਤੇ ਸत्यਨਾਮ ਦੀ ਇੱਛਾ ਰੱਖੋ।',
      en: 'Desire only love for Satguru.'
    }
  },
  {
    id: '58_rehatnama_0_26',
    ruleNumber: 26,
    orderNumber: 26,
    category: 'sumiran-bhakti',
    title: { hi: 'रहतनामा (कबीर पंथ के 50 धार्मिक नियम)', pb: 'ਰਹਿਤਨਾਮਾ (ਕਬੀਰ ਪੰਥ ਦੇ ੫੦ ਧਾਰਮਿਕ ਨਿਯਮ)', en: 'Rehatnama Rule 26' },
    ruleText: {
      hi: 'कामी निर्गुण और सगुण के ध्यान करने वाले भी बंधन में ही रहते हैं।',
      pb: 'ਕਾਮੀ ਨਿਰਗੁਣ ਅਤੇ ਸਗੁਣ ਦੇ ਧਿਆਨ ਕਰਨ ਵਾਲੇ ਵੀ ਬੰਧਨ ਵਿੱਚ ਰਹਿੰਦੇ ਹਨ।',
      en: 'Those attached to desires while meditating remain bound.'
    },
    commentary: {
      hi: 'कामनाओं से ऊपर उठकर सहज भक्ति करें।',
      pb: 'ਕਾਮਨਾਵਾਂ ਤੋਂ ਉੱਪਰ ਉੱਠ ਕੇ ਸਹਿਜ ਭਗਤੀ ਕਰੋ।',
      en: 'Transcendent devotion brings freedom.'
    }
  },
  {
    id: '58_rehatnama_0_27',
    ruleNumber: 27,
    orderNumber: 27,
    category: 'guru-maryada',
    title: { hi: 'रहतनामा (कबीर पंथ के 50 धार्मिक नियम)', pb: 'ਰਹਿਤਨਾਮਾ (ਕਬੀਰ ਪੰਥ ਦੇ ੫੦ ਧਾਰਮਿਕ ਨਿਯਮ)', en: 'Rehatnama Rule 27' },
    ruleText: {
      hi: 'हिन्दू, मुसलमान, ईसाई, यहूदी आदि सब जाति और धर्म के लोग कबीर पंथ में मिल सकते हैं। सबके हेतु समान ही भक्ति और मुक्ति है।',
      pb: 'ਹਿੰਦੂ, ਮੁਸਲਮਾਨ, ਇਸਾਈ ਆਦਿ ਸਭ ਜਾਤੀਆਂ ਦੇ ਲੋਕ ਕਬੀਰ ਪੰਥ ਵਿੱਚ ਸ਼ਾਮਲ ਹੋ ਸਕਦੇ ਹਨ।',
      en: 'People of all backgrounds can join the path of Kabir.'
    },
    commentary: {
      hi: 'कबीर पंथ सर्वसाझा और मानव मात्र के लिए है।',
      pb: 'ਕਬੀਰ ਪੰਥ ਸਰਵ-ਸਾਂਝਾ ਅਤੇ ਮਾਨਵ ਮਾਤਰ ਲਈ ਹੈ।',
      en: 'Satguru wisdom is universal.'
    }
  },
  {
    id: '58_rehatnama_0_28',
    ruleNumber: 28,
    orderNumber: 28,
    category: 'sumiran-bhakti',
    title: { hi: 'रहतनामा (कबीर पंथ के 50 धार्मिक नियम)', pb: 'ਰਹਿਤਨਾਮਾ (ਕਬੀਰ ਪੰਥ ਦੇ ੫੦ ਧਾਰਮਿਕ ਨਿਯਮ)', en: 'Rehatnama Rule 28' },
    ruleText: {
      hi: 'नर्क, स्वर्ग तथा अन्य सर्व लोक अज्ञानियों के हेतु ठहराए गए हैं। जिसको सत्य आत्मज्ञान प्राप्त हुआ, उसके हेतु सब असत्य और भ्रम मात्र हैं।',
      pb: 'ਨਰਕ, ਸਵਰਗ ਅਤੇ ਹੋਰ ਸਾਰੇ ਲੋਕ ਅਗਿਆਨੀਆਂ ਲਈ ਹਨ।',
      en: 'Heavens and hells belong to the realm of illusion.'
    },
    commentary: {
      hi: 'ज्ञानी पुरुष इन बंधनों से ऊपर अमर लोक को प्राप्त करता है।',
      pb: 'ਗਿਆਨੀ ਪੁਰਸ਼ ਇਨ੍ਹਾਂ ਬੰਧਨਾਂ ਤੋਂ ਉੱਪਰ ਅਮਰ ਲੋਕ ਨੂੰ ਪ੍ਰਾਪਤ ਕਰਦਾ ਹੈ।',
      en: 'Realized souls reach Amar Lok.'
    }
  },
  {
    id: '58_rehatnama_0_29',
    ruleNumber: 29,
    orderNumber: 29,
    category: 'sumiran-bhakti',
    title: { hi: 'रहतनामा (कबीर पंथ के 50 धार्मिक नियम)', pb: 'ਰਹਤਨਾਮਾ (ਕਬੀਰ ਪੰਥ ਦੇ ੫੦ ਧਾਰਮਿਕ ਨਿਯਮ)', en: 'Rehatnama Rule 29' },
    ruleText: {
      hi: 'सार शब्द के बिना मुक्ति का द्वार कोई भी नहीं है।',
      pb: 'ਸਾਰ ਸ਼ਬਦ ਤੋਂ ਬਿਨਾਂ ਮੁਕਤੀ ਦਾ ਕੋਈ ਦੁਆਰ ਨਹੀਂ ਹੈ।',
      en: 'Without Saar Shabd, there is no door to liberation.'
    },
    commentary: {
      hi: 'सार शब्द और सत्यनाम ही मोक्ष की कुंजी है।',
      pb: 'ਸਾਰ ਸ਼ਬਦ ਅਤੇ ਸत्यਨਾਮ ਹੀ ਮੁਕਤੀ ਦੀ ਕੁੰਜੀ ਹੈ।',
      en: 'Saar Shabd is the key.'
    }
  },
  {
    id: '58_rehatnama_0_30',
    ruleNumber: 30,
    orderNumber: 30,
    category: 'vani-vyavahar',
    title: { hi: 'रहतनामा (कबीर पंथ के 50 धार्मिक नियम)', pb: 'ਰਹਿਤਨਾਮਾ (ਕਬੀਰ ਪੰਥ ਦੇ ੫੦ ਧਾਰਮਿਕ ਨਿਯਮ)', en: 'Rehatnama Rule 30' },
    ruleText: {
      hi: 'निन्दा, ईर्ष्या, वैमनस्य, छल, कपट, अभिमान आदि मुक्ति के वैरी हैं।',
      pb: 'ਨਿੰਦਾ, ਈਰਖਾ, ਛਲ, ਕਪਟ ਅਤੇ ਅਭਿਮਾਨ ਮੁਕਤੀ ਦੇ ਵੈਰੀ ਹਨ।',
      en: 'Slander, envy, deceit, and pride are enemies of liberation.'
    },
    commentary: {
      hi: 'मन को इन दुर्गुणों से सर्वथा मुक्त रखें।',
      pb: 'ਮਨ ਨੂੰ ਇਨ੍ਹਾਂ ਦੁਰਗੁਣਾਂ ਤੋਂ ਮੁਕਤ ਰੱਖੋ।',
      en: 'Purify the heart from malice.'
    }
  },
  {
    id: '58_rehatnama_0_31',
    ruleNumber: 31,
    orderNumber: 31,
    category: 'guru-maryada',
    title: { hi: 'रहतनामा (कबीर पंथ के 50 धार्मिक नियम)', pb: 'ਰਹਿਤਨਾਮਾ (ਕਬੀਰ ਪੰਥ ਦੇ ੫੦ ਧਾਰਮਿਕ ਨਿਯਮ)', en: 'Rehatnama Rule 31' },
    ruleText: {
      hi: 'अधीनता और गुरु शरणागति के द्वारा सब शुभ गुण और पुण्य प्राप्त हो जाते हैं।',
      pb: 'ਅਧੀਨਤਾ ਅਤੇ ਗੁਰੂ ਸ਼ਰਣਾਗਤੀ ਰਾਹੀਂ ਸਾਰੇ ਸ਼ੁਭ ਗੁਣ ਪ੍ਰਾਪਤ ਹੁੰਦੇ ਹਨ।',
      en: 'Humility and surrender to Guru bring all virtues.'
    },
    commentary: {
      hi: 'दीनता और गुरु शरण ही सद्गुणों का मूल है।',
      pb: 'ਦੀਨਤਾ ਅਤੇ ਗੁਰੂ ਸ਼ਰਣ ਹੀ ਸਦਗੁਣਾਂ ਦਾ ਮੂਲ ਹੈ।',
      en: 'Surrender cultivates inner grace.'
    }
  },
  {
    id: '58_rehatnama_0_32',
    ruleNumber: 32,
    orderNumber: 32,
    category: 'sumiran-bhakti',
    title: { hi: 'रहतनामा (कबीर पंथ के 50 धार्मिक नियम)', pb: 'ਰਹਿਤਨਾਮਾ (ਕਬੀਰ ਪੰਥ ਦੇ ੫੦ ਧਾਰਮਿਕ ਨਿਯਮ)', en: 'Rehatnama Rule 32' },
    ruleText: {
      hi: 'मुक्ति मार्ग बहुत संकरा और नर्क का मार्ग बहुत चौड़ा है।',
      pb: 'ਮੁਕਤੀ ਮਾਰਗ ਬਹੁਤ ਤੰਗ ਅਤੇ ਨਰਕ ਦਾ ਮਾਰਗ ਬਹੁਤ ਚੌੜਾ ਹੈ।',
      en: 'The path of liberation is narrow, while the path of illusion is broad.'
    },
    commentary: {
      hi: 'साधना के मार्ग पर अत्यंत सावधानी से चलें।',
      pb: 'ਸਾਧਨਾ ਦੇ ਮਾਰਗ ਉੱਤੇ ਪੂਰੀ ਸਾਵਧਾਨੀ ਨਾਲ ਚੱਲੋ।',
      en: 'Walk the spiritual path with great vigilance.'
    }
  },
  {
    id: '58_rehatnama_0_33',
    ruleNumber: 33,
    orderNumber: 33,
    category: 'guru-maryada',
    title: { hi: 'रहतनामा (कबीर पंथ के 50 धार्मिक नियम)', pb: 'ਰਹਿਤਨਾਮਾ (ਕਬੀਰ ਪੰਥ ਦੇ ੫੦ ਧਾਰਮਿਕ ਨਿਯਮ)', en: 'Rehatnama Rule 33' },
    ruleText: {
      hi: 'कबीर साहेब विदेह हैं, उनका देह कभी नहीं कल्पते हैं।',
      pb: 'ਕਬੀਰ ਸਾਹੇਬ ਵਿਦੇਹ ਹਨ, ਉਨ੍ਹਾਂ ਦਾ ਸਰੀਰ ਕਦੇ ਨਾਸ਼ਵਾਨ ਨਹੀਂ ਹੁੰਦਾ।',
      en: 'Satguru Kabir Saheb is Videha (beyond mortal embodiment).'
    },
    commentary: {
      hi: 'सतगुरु अजर-अमर और अविनाशी हैं।',
      pb: 'ਸਤਗੁਰੂ ਅਜਰ-ਅਮਰ ਅਤੇ ਅਵਿਨਾਸ਼ੀ ਹਨ।',
      en: 'Satguru is eternal.'
    }
  },
  {
    id: '58_rehatnama_0_34',
    ruleNumber: 34,
    orderNumber: 34,
    category: 'guru-maryada',
    title: { hi: 'रहतनामा (कबीर पंथ के 50 धार्मिक नियम)', pb: 'ਰਹਿਤਨਾਮਾ (ਕਬੀਰ ਪੰਥ ਦੇ ੫੦ ਧਾਰਮਿਕ ਨਿਯਮ)', en: 'Rehatnama Rule 34' },
    ruleText: {
      hi: 'कैसी ही विपत्ति क्यों न हो अपने सतगुरु को छोड़ किसी दूसरे की सहायता का ध्यान न करे। सतगुरु के अतिरिक्त किसी से भी किसी प्रकार की आशा न रखे।',
      pb: 'ਕੋਈ ਵੀ ਵਿਪੱਤੀ ਹੋਵੇ, ਆਪਣੇ ਸਤਗੁਰੂ ਨੂੰ ਛੱਡ ਕੇ ਕਿਸੇ ਹੋਰ ਦੀ ਆਸ ਨਾ ਰੱਖੋ।',
      en: 'No matter the crisis, rely solely on Satguru.'
    },
    commentary: {
      hi: 'सतगुरु में अनन्य भाव से अटूट विश्वास रखें।',
      pb: 'ਸਤਗੁਰੂ ਵਿੱਚ ਅਨੰਤ ਅਤੇ ਅਟੁੱਟ ਵਿਸ਼ਵਾਸ ਰੱਖੋ।',
      en: 'Maintain unwavering trust in Satguru.'
    }
  },
  {
    id: '58_rehatnama_0_35',
    ruleNumber: 35,
    orderNumber: 35,
    category: 'guru-maryada',
    title: { hi: 'रहतनामा (कबीर पंथ के 50 धार्मिक नियम)', pb: 'ਰਹਿਤਨਾਮਾ (ਕਬੀਰ ਪੰਥ ਦੇ ੫੦ ਧਾਰਮਿਕ ਨਿਯਮ)', en: 'Rehatnama Rule 35' },
    ruleText: {
      hi: 'जो कोई सतगुरु की शरण में आए, उसे शरण के नियमों को भली प्रकार पूर्ण करना उचित है। पूर्ण विश्वास रखे कि सतगुरु अवश्य काल के जाल से निकालेंगे और दुःख सागर से पार करेंगे।',
      pb: 'ਜੋ ਕੋਈ ਸਤਗੁਰੂ ਦੀ ਸ਼ਰਣ ਵਿੱਚ ਆਵੇ, ਉਹ ਮਰਿਆਦਾਵਾਂ ਦਾ ਪਾਲਣ ਕਰੇ।',
      en: 'Fulfill the duties of surrender with absolute faith in Satguru.'
    },
    commentary: {
      hi: 'सतगुरु साधक को भवसागर से पार लगाते हैं।',
      pb: 'ਸਤਗੁਰੂ ਸਾਧਕ ਨੂੰ ਭਵਸਾਗਰ ਤੋਂ ਪਾਰ ਲਗਾਉਂਦੇ ਹਨ।',
      en: 'Satguru guides souls across the ocean of sorrow.'
    }
  },
  {
    id: '58_rehatnama_0_36',
    ruleNumber: 36,
    orderNumber: 36,
    category: 'guru-maryada',
    title: { hi: 'रहतनामा (कबीर पंथ के 50 धार्मिक नियम)', pb: 'ਰਹਿਤਨਾਮਾ (ਕਬੀਰ ਪੰਥ ਦੇ ੫੦ ਧਾਰਮਿਕ ਨਿਯਮ)', en: 'Rehatnama Rule 36' },
    ruleText: {
      hi: 'सतगुरु की कृपा का धन्यवाद करना कभी न भूले, क्षण-क्षण में धन्यवाद देते रहे। ऐसा नहीं कि प्रथम तो प्रार्थना करे, पीछे भूल जावे। कृतघ्नी कभी मुक्त नहीं होता।',
      pb: 'ਸਤਗੁਰੂ ਦੀ ਕਿਰਪਾ ਦਾ ਧੰਨਵਾਦ ਕਰਨਾ ਕਦੇ ਨਾ ਭੁੱલો।',
      en: 'Never forget to express gratitude for Satguru grace at every moment.'
    },
    commentary: {
      hi: 'कृतज्ञता साधक का महान गुण है।',
      pb: 'ਕ੍ਰਿਤਗੱਗਤਾ ਸਾਧਕ ਦਾ ਮਹਾਨ ਗੁਣ ਹੈ।',
      en: 'Gratitude is a noble virtue.'
    }
  },
  {
    id: '58_rehatnama_0_37',
    ruleNumber: 37,
    orderNumber: 37,
    category: 'sumiran-bhakti',
    title: { hi: 'रहतनामा (कबीर पंथ के 50 धार्मिक नियम)', pb: 'ਰਹਿਤਨਾਮਾ (ਕਬੀਰ ਪੰਥ ਦੇ ੫੦ ਧਾਰਮਿਕ ਨਿਯਮ)', en: 'Rehatnama Rule 37' },
    ruleText: {
      hi: 'ईश्वरीय भय मुक्ति का चिह्न है। मृत्यु को सदा स्मरण में रखे।',
      pb: 'ਪ੍ਰਭੂ ਪ੍ਰਤੀ ਸਤਿਕਾਰ ਅਤੇ ਮੌਤ ਨੂੰ ਸਦਾ ਚੇਤੇ ਰੱਖੋ।',
      en: 'Mindfulness of mortality keeps the mind humble.'
    },
    commentary: {
      hi: 'जीवन की अनित्यता का स्मरण कर भजन करें।',
      pb: 'ਜੀਵਨ ਦੀ ਨਾਸ਼ਵਾਨਤਾ ਨੂੰ ਯਾਦ ਰੱਖ ਕੇ ਭਗਤੀ ਕਰੋ।',
      en: 'Remember the transient nature of worldly life.'
    }
  },
  {
    id: '58_rehatnama_0_38',
    ruleNumber: 38,
    orderNumber: 38,
    category: 'sumiran-bhakti',
    title: { hi: 'रहतनामा (कबीर पंथ के 50 धार्मिक नियम)', pb: 'ਰਹਿਤਨਾਮਾ (ਕਬੀਰ ਪੰਥ ਦੇ ੫੦ ਧਾਰਮਿਕ ਨਿਯਮ)', en: 'Rehatnama Rule 38' },
    ruleText: {
      hi: 'सच्चे प्रेम के बिना भक्ति निष्फल है।',
      pb: 'ਸੱਚੇ ਪ੍ਰੇਮ ਤੋਂ ਬਿਨਾਂ ਭਗਤੀ ਨਿਸਫਲ ਹੈ।',
      en: 'Without true love, devotion is barren.'
    },
    commentary: {
      hi: 'सतगुरु और सत्यनाम से प्रेम ही सच्ची भक्ति है।',
      pb: 'ਸਤਗੁਰੂ ਅਤੇ ਸत्यਨਾਮ ਨਾਲ ਪ੍ਰੇਮ ਹੀ ਅਸਲੀ ਭਗਤੀ ਹੈ।',
      en: 'Love for Satguru is true devotion.'
    }
  },
  {
    id: '58_rehatnama_0_39',
    ruleNumber: 39,
    orderNumber: 39,
    category: 'sumiran-bhakti',
    title: { hi: 'रहतनामा (कबीर पंथ के 50 धार्मिक नियम)', pb: 'ਰਹਿਤਨਾਮਾ (ਕਬੀਰ ਪੰਥ ਦੇ ੫੦ ਧਾਰਮਿਕ ਨਿਯਮ)', en: 'Rehatnama Rule 39' },
    ruleText: {
      hi: 'धन्य हैं वे जो शरीर का मोह छोड़कर भक्ति में लगते हैं।',
      pb: 'ਧੰਨ ਹਨ ਉਹ ਜੋ ਸਰੀਰ ਦਾ ਮੋਹ ਛੱਡ ਕੇ ਭਗਤੀ ਵਿੱਚ ਲੱਗਦੇ ਹਨ।',
      en: 'Blessed are those who transcend bodily attachment for devotion.'
    },
    commentary: {
      hi: 'देह-अभिमान त्यागकर नाम सिमरन करें।',
      pb: 'ਦੇਹ-ਅਭਿਮਾਨ ਤਿਆਗ ਕੇ ਸਿਮਰਨ ਕਰੋ।',
      en: 'Let go of ego.'
    }
  },
  {
    id: '58_rehatnama_0_40',
    ruleNumber: 40,
    orderNumber: 40,
    category: 'vani-vyavahar',
    title: { hi: 'रहतनामा (कबीर पंथ के 50 धार्मिक नियम)', pb: 'ਰਹਿਤਨਾਮਾ (ਕਬੀਰ ਪੰਥ ਦੇ ੫੦ ਧਾਰਮਿਕ ਨਿਯਮ)', en: 'Rehatnama Rule 40' },
    ruleText: {
      hi: 'उदारता के बिना कोई भी भक्ति का पद प्राप्त नहीं कर सकेगा। उदार दोनों लोकों में सुखी होता है। उसका थोड़ा पुण्य भी बहुत फलदायक होता है। कृपण के भजन और तपस्या निष्फल होते हैं, चाहे वह जितना भक्ति और भजन का ढोंग करे। कृपण दोनों लोकों में दुःख का ही भागी होता है।',
      pb: 'ਉਦਾਰਤਾ ਤੋਂ ਬਿਨਾਂ ਕੋਈ ਵੀ ਭਗਤੀ ਪਦ ਪ੍ਰਾਪਤ ਨਹੀਂ ਕਰ ਸਕਦਾ।',
      en: 'Generosity is vital for spiritual progress.'
    },
    commentary: {
      hi: 'उदार हृदय और परोपकार से जीवन को सफल बनाएं।',
      pb: 'ਉਦਾਰ ਹਿਰਦੇ ਅਤੇ ਪਰਉਪਕਾਰ ਨਾਲ ਜੀਵਨ ਸਫਲ ਬਣਾਓ।',
      en: 'Cultivate a compassionate, giving heart.'
    }
  },
  {
    id: '58_rehatnama_0_41',
    ruleNumber: 41,
    orderNumber: 41,
    category: 'vani-vyavahar',
    title: { hi: 'रहतनामा (कबीर पंथ के 50 धार्मिक नियम)', pb: 'ਰਹਿਤਨਾਮਾ (ਕਬੀਰ ਪੰਥ ਦੇ ੫੦ ਧਾਰਮਿਕ ਨਿਯਮ)', en: 'Rehatnama Rule 41' },
    ruleText: {
      hi: 'मौन परम उत्तम गुण है। आवश्यकता के अनुसार यथा अवसर बोले, निरर्थक बकबक न करे। मिथ्या प्रलाप करने से आत्मा, शरीर सबकी हानि है।',
      pb: 'ਮੌਨ ਪਰਮ ਉੱਤਮ ਗੁਣ ਹੈ। ਲੋੜ ਅਨੁਸਾਰ ਹੀ ਬੋਲੋ।',
      en: 'Silence is a supreme virtue. Speak only when necessary.'
    },
    commentary: {
      hi: 'संयमित वाणी बोलें, मौन से मानसिक शांति मिलती है।',
      pb: 'ਸੰਜਮਿਤ ਬੋਲੋ, ਮੌਨ ਨਾਲ ਸ਼ਾਂਤੀ ਮਿਲਦੀ ਹੈ।',
      en: 'Conserve energy through measured speech.'
    }
  },
  {
    id: '58_rehatnama_0_42',
    ruleNumber: 42,
    orderNumber: 42,
    category: 'sumiran-bhakti',
    title: { hi: 'रहतनामा (कबीर पंथ के 50 धार्मिक नियम)', pb: 'ਰਹਿਤਨਾਮਾ (ਕਬੀਰ ਪੰਥ ਦੇ ੫੦ ਧਾਰਮਿਕ ਨਿਯਮ)', en: 'Rehatnama Rule 42' },
    ruleText: {
      hi: 'सतगुरु कबीर साहेब की वाणी का पाठ करे, बारम्बार मनन करे, उनके आशय के ऊपर विचार करे, उनके भेद को भली प्रकार सोचे, समझे, सदा उन्हीं का चिंतन रखे। उनके आशय समझने में कोई भी त्रुटि न करे। सतगुरु के शब्दों को यथा अवसर गावे और कीर्तन करे। सतगुरु की प्रशंसा और प्रार्थना सदा करते रहे।',
      pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦੀ ਬਾਣੀ ਦਾ ਪਾਠ ਅਤੇ ਮਨਨ ਕਰੋ।',
      en: 'Study, chant, and contemplate the sacred teachings of Satguru Kabir Saheb.'
    },
    commentary: {
      hi: 'वाणी का नित्य स्वाध्याय और मनन करें।',
      pb: 'ਬਾਣੀ ਦਾ ਨਿੱਤ ਸਵਾਧਿਆਏ ਅਤੇ ਮਨਨ ਕਰੋ।',
      en: 'Daily scripture study deepens realization.'
    }
  },
  {
    id: '58_rehatnama_0_43',
    ruleNumber: 43,
    orderNumber: 43,
    category: 'guru-maryada',
    title: { hi: 'रहतनामा (कबीर पंथ के 50 धार्मिक नियम)', pb: 'ਰਹਿਤਨਾਮਾ (ਕਬੀਰ ਪੰਥ ਦੇ ੫੦ ਧਾਰਮਿਕ ਨਿਯਮ)', en: 'Rehatnama Rule 43' },
    ruleText: {
      hi: 'जितने धर्म संसार में प्रचलित हैं, सबके आचार्य कबीर साहेब हैं, ऐसा कबीर पंथियों को ध्यान करना चाहिए, परंतु उनके मुक्तिदाता तो स्वयं कबीर साहेब और चार गुरु तथा उनके वंशों को ही ठहराया गया है, दूसरे को नहीं कहा।',
      pb: 'ਸੰਸਾਰ ਵਿੱਚ ਪ੍ਰਚਲਿਤ ਸਾਰੇ ਧਰਮਾਂ ਦੇ ਮੂਲ ਆਚਾਰਯ ਕਬੀਰ ਸਾਹੇਬ ਹਨ।',
      en: 'Understand the supreme lineage and teachings of Satguru Kabir Saheb.'
    },
    commentary: {
      hi: 'कबीर पंथ की मर्यादा और आचार्य परंपरा का आदर करें।',
      pb: 'ਕਬੀਰ ਪੰਥ ਦੀ ਮਰਿਆਦਾ ਅਤੇ ਪਰੰਪਰਾ ਦਾ ਆਦਰ ਕਰੋ।',
      en: 'Honor the panthic tradition.'
    }
  },
  {
    id: '58_rehatnama_0_44',
    ruleNumber: 44,
    orderNumber: 44,
    category: 'daya-ahimsa',
    title: { hi: 'रहतनामा (कबीर पंथ के 50 धार्मिक नियम)', pb: 'ਰਹਿਤਨਾਮਾ (ਕਬੀਰ ਪੰਥ ਦੇ ੫੦ ਧਾਰਮਿਕ ਨਿਯਮ)', en: 'Rehatnama Rule 44' },
    ruleText: {
      hi: 'किसी को कभी शाप न देना, किसी से कुवचन न बोलना एवं किसी का अहित चिंतन न करना चाहिए।',
      pb: 'ਕਿਸੇ ਨੂੰ ਕਦੇ ਸ਼ਾਪ ਨਾ ਦਿਓ, ਮਾੜਾ ਨਾ ਬੋਲੋ।',
      en: 'Never curse anyone, speak harsh words, or wish ill for others.'
    },
    commentary: {
      hi: 'सबके प्रति सद्भाव और कल्याण की भावना रखें।',
      pb: 'ਸਭ ਪ੍ਰਤੀ ਸਦਭਾਵਨਾ ਰੱਖੋ।',
      en: 'Wish well for all beings.'
    }
  },
  {
    id: '58_rehatnama_0_45',
    ruleNumber: 45,
    orderNumber: 45,
    category: 'daya-ahimsa',
    title: { hi: 'रहतनामा (कबीर पंथ के 50 धार्मिक नियम)', pb: 'ਰਹਿਤਨਾਮਾ (ਕਬੀਰ ਪੰਥ ਦੇ ੫੦ ਧਾਰਮਿਕ ਨਿਯਮ)', en: 'Rehatnama Rule 45' },
    ruleText: {
      hi: 'परमात्मा को सर्वत्र पूर्ण जानना। किसी प्राणी को भी दुःख देने को ईश्वर को दुःख देने के तुल्य जाने।',
      pb: 'ਪ੍ਰਮਾਤਮਾ ਨੂੰ ਸਰਵਵਿਆਪਕ ਜਾਣੋ।',
      en: 'Recognize the Divine everywhere. Causing pain to any creature is paining the Divine.'
    },
    commentary: {
      hi: 'कण-कण में परमात्मा के दर्शन करें।',
      pb: 'ਕਣ-ਕਣ ਵਿੱਚ ਪ੍ਰਮਾਤਮਾ ਦੇ ਦਰਸ਼ਨ ਕਰੋ।',
      en: 'See God in all creation.'
    }
  },
  {
    id: '58_rehatnama_0_46',
    ruleNumber: 46,
    orderNumber: 46,
    category: 'sumiran-bhakti',
    title: { hi: 'रहतनामा (कबीर पंथ के 50 धार्मिक नियम)', pb: 'ਰਹਿਤਨਾਮਾ (ਕਬੀਰ ਪੰਥ ਦੇ ੫੦ ਧਾਰਮਿਕ ਨਿਯਮ)', en: 'Rehatnama Rule 46' },
    ruleText: {
      hi: 'अभिमानी कभी परमात्मा को व्यापक नहीं देख सकता।',
      pb: 'ਅਭਿਮਾਨੀ ਕਦੇ ਪ੍ਰਮਾਤਮਾ ਨੂੰ ਸਰਵਵਿਆਪਕ ਨਹੀਂ ਦੇਖ ਸਕਦਾ।',
      en: 'An arrogant person cannot perceive the omnipresent Divine.'
    },
    commentary: {
      hi: 'अभिमान त्यागकर ही परमात्मा की व्यापकता अनुभव होती है।',
      pb: 'ਅਭਿਮਾਨ ਤਿਆਗ ਕੇ ਹੀ ਪ੍ਰਮਾਤਮਾ ਦਾ ਅਨੁਭਵ ਹੁੰਦਾ ਹੈ।',
      en: 'Ego blinds spiritual vision.'
    }
  },
  {
    id: '58_rehatnama_0_47',
    ruleNumber: 47,
    orderNumber: 47,
    category: 'guru-maryada',
    title: { hi: 'रहतनामा (कबीर पंथ के 50 धार्मिक नियम)', pb: 'ਰਹਿਤਨਾਮਾ (ਕਬੀਰ ਪੰਥ ਦੇ ੫੦ ਧਾਰਮਿਕ ਨਿਯਮ)', en: 'Rehatnama Rule 47' },
    ruleText: {
      hi: 'गुरु की आज्ञाकारिता ही परम तपस्या है।',
      pb: 'ਗੁਰੂ ਦੀ ਆਗਿਆ ਦਾ ਪਾਲਣ ਕਰਨਾ ਹੀ ਪਰਮ ਤਪੱਸਿਆ ਹੈ।',
      en: 'Obedience to the Satguru is supreme austerity.'
    },
    commentary: {
      hi: 'गुरु आज्ञा का पालन करना साधना का सार है।',
      pb: 'ਗੁਰੂ ਆਗਿਆ ਦਾ ਪਾਲਣ ਕਰਨਾ ਸਾਧਨਾ ਦਾ ਸਾਰ ਹੈ।',
      en: 'Following Guru instructions purifies the soul.'
    }
  },
  {
    id: '58_rehatnama_0_48',
    ruleNumber: 48,
    orderNumber: 48,
    category: 'sumiran-bhakti',
    title: { hi: 'रहतनामा (कबीर पंथ के 50 धार्मिक नियम)', pb: 'ਰਹਿਤਨਾਮਾ (ਕਬੀਰ ਪੰਥ ਦੇ ੫੦ ਧਾਰਮਿਕ ਨਿਯਮ)', en: 'Rehatnama Rule 48' },
    ruleText: {
      hi: 'जब तक शरीर से लाड़-प्यार है, उसके पोषण में वृत्ति लगी हुई है, तब तक आज्ञाकारिता असंभव है।',
      pb: 'ਜਦੋਂ ਤੱਕ ਸਰੀਰ ਦਾ ਮੋਹ ਹੈ, ਤਦ ਤੱਕ ਸੱਚੀ ਆਗਿਆਕਾਰिता ਕਠਿਨ ਹੈ।',
      en: 'As long as attachment to the body remains, true obedience is difficult.'
    },
    commentary: {
      hi: 'देह-आसक्ति छोड़कर आज्ञाकारी बनें।',
      pb: 'ਦੇਹ-ਆਸਕਤੀ ਛੱਡ ਕੇ ਆਗਿਆਕਾਰੀ ਬਣੋ।',
      en: 'Surrender bodily attachments.'
    }
  },
  {
    id: '58_rehatnama_0_49',
    ruleNumber: 49,
    orderNumber: 49,
    category: 'sumiran-bhakti',
    title: { hi: 'रहतनामा (कबीर पंथ के 50 धार्मिक नियम)', pb: 'ਰਹਿਤਨਾਮਾ (ਕਬੀਰ ਪੰਥ ਦੇ ੫੦ ਧਾਰਮਿਕ ਨਿਯਮ)', en: 'Rehatnama Rule 49' },
    ruleText: {
      hi: 'मूर्ख, शठ तथा विद्याहीन को मुक्ति पद कभी नहीं मिलता।',
      pb: 'ਅਗਿਆਨੀ ਅਤੇ ਮੂਰਖ ਨੂੰ ਮੁਕਤੀ ਪਦ ਪ੍ਰਾਪਤ ਨਹੀਂ ਹੁੰਦਾ।',
      en: 'The ignorant and obstinate do not attain liberation.'
    },
    commentary: {
      hi: 'विवेक और ज्ञान के बिना मुक्ति संभव नहीं।',
      pb: 'ਵਿਵੇਕ ਅਤੇ ਗਿਆਨ ਤੋਂ ਬਿਨਾਂ ਮੁਕਤੀ ਸੰਭਵ ਨਹੀਂ।',
      en: 'Wisdom and discernment are necessary.'
    }
  },
  {
    id: '58_rehatnama_0_50',
    ruleNumber: 50,
    orderNumber: 50,
    category: 'sumiran-bhakti',
    title: { hi: 'रहतनामा (कबीर पंथ के 50 धार्मिक नियम)', pb: 'ਰਹਿਤਨਾਮਾ (ਕਬੀਰ ਪੰਥ ਦੇ ੫੦ ਧਾਰਮਿਕ ਨਿਯਮ)', en: 'Rehatnama Rule 50' },
    ruleText: {
      hi: 'जब तक शरीर का भय और चिंतन यानी देहाभिमान है, तब तक विदेह पद कदापि प्राप्त नहीं हो सकता। जो स्वयं विदेह हो, विदेह को प्राप्त हो।',
      pb: 'ਜਦੋਂ ਤੱਕ ਦੇਹਾਭਿਮਾਨ ਹੈ, ਤਦ ਤੱਕ ਵਿਦੇਹ ਪਦ ਪ੍ਰਾਪਤ ਨਹੀਂ ਹੋ ਸਕਦਾ।',
      en: 'Until bodily ego persists, Videha (formless realization) cannot be attained.'
    },
    commentary: {
      hi: 'देहाभिमान त्यागकर विदेह पद को प्राप्त करें।',
      pb: 'ਦੇਹਾਭਿਮਾਨ ਤਿਆਗ ਕੇ ਵਿਦੇਹ ਪਦ ਨੂੰ ਪ੍ਰਾਪਤ ਕਰੋ।',
      en: 'Transcending ego brings eternal freedom. || Saheb Bandagi Saheb ||'
    }
  }
];
