import { Language } from '../types';

export interface AshramLocation {
  id: string;
  name: {
    hi: string;
    pb: string;
    en: string;
  };
  location: {
    hi: string;
    pb: string;
    en: string;
  };
  significanceTag: {
    hi: string;
    pb: string;
    en: string;
  };
  description: {
    hi: string;
    pb: string;
    en: string;
  };
  mapsUrl: string;
  type: 'historical' | 'regional';
  imageUrl?: string;
  galleryImages?: Array<{
    url: string;
    caption: { hi: string; pb: string; en: string };
  }>;
}

export const ASHRAMS_DATA: AshramLocation[] = [
  {
    id: 'lahartara',
    type: 'historical',
    name: {
      hi: 'लहरतारा',
      pb: 'ਲਹਿਰਤਾਰਾ',
      en: 'Lahartara',
    },
    location: {
      hi: 'काशी / वाराणसी, उत्तर प्रदेश',
      pb: 'ਕਾਸ਼ੀ / ਵਾਰਾਣਸੀ, ਉੱਤਰ ਪ੍ਰਦੇਸ਼',
      en: 'Kashi / Varanasi, Uttar Pradesh',
    },
    significanceTag: {
      hi: 'महत्व: सतगुरु कबीर साहेब का पावन प्राकट्य स्थल',
      pb: 'ਮਹੱਤਵ: ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦਾ ਪਾਵਨ ਪ੍ਰਗਟ ਸਥਾਨ',
      en: 'Significance: Sacred Manifestation (Prakatya) Site of Satguru Kabir Saheb',
    },
    description: {
      hi: 'ज्येष्ठ शुक्ल पूर्णिमा, संवत १४५५ (सन् १३९८) को काशी के पवित्र लहरतारा सरोवर में कमल के पुष्प पर सतगुरु कबीर साहेब का दिव्य प्राकट्य हुआ। यहीं से नीरू और नीमा जी को बालक रूप में साहेब प्राप्त हुए। यह स्थान विश्वभर के कबीर अनुयायियों के लिए परम आस्था का केंद्र है।',
      pb: 'ਜੇਠ ਸੁਦੀ ਪੂਰਨਮਾਸ਼ੀ, ਸੰਮਤ ੧੪੫੫ (ਸੰਨ ੧੩੯੮) ਨੂੰ ਕਾਸ਼ੀ ਦੇ ਪਵਿੱਤਰ ਲਹਿਰਤਾਰਾ ਸਰੋਵਰ ਵਿੱਚ ਕਮਲ ਦੇ ਫੁੱਲ ਉੱਤੇ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦਾ ਦਿਵ੍ਯ ਪ੍ਰਕਾਸ਼ ਹੋਇਆ। ਇੱਥੋਂ ਹੀ ਨੀਰੂ ਅਤੇ ਨੀਮਾ ਜੀ ਨੂੰ ਬਾਲਕ ਰੂਪ ਵਿੱਚ ਸਾਹੇਬ ਪ੍ਰਾਪਤ ਹੋਏ। ਇਹ ਸਥਾਨ ਦੁਨੀਆ ਭਰ ਦੇ ਕਬੀਰ ਨਾਮ-ਲੇਵਾ ਸੰਗਤਾਂ ਲਈ ਪਰਮ ਆਸਥਾ ਦਾ ਕੇਂਦਰ ਹੈ।',
      en: 'On Jyeshtha Shukla Purnima, Vikram Samvat 1455 (1398 CE), Satguru Kabir Saheb manifested miraculously upon a lotus flower in the sacred Lahartara pond in Kashi, where He was found by Neeru and Neema. It stands as a supreme center of faith for Kabir followers worldwide.',
    },
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Lahartara+Kabir+Ashram+Varanasi',
  },
  {
    id: 'kabir-chaura-kashi',
    type: 'historical',
    name: {
      hi: 'कबीर चौरा मूलगादी मठ',
      pb: 'ਕਬੀਰ ਚੌਰਾ ਮੂਲਗਾਦੀ ਮੱਠ',
      en: 'Kabir Chaura Moolgadi Math',
    },
    location: {
      hi: 'काशी / वाराणसी, उत्तर प्रदेश',
      pb: 'ਕਾਸ਼ੀ / ਵਾਰਾਣਸੀ, ਉੱਤਰ ਪ੍ਰਦੇਸ਼',
      en: 'Kashi / Varanasi, Uttar Pradesh',
    },
    significanceTag: {
      hi: 'महत्व: सतगुरु कबीर साहेब की पावन साधना एवं उपदेश स्थली',
      pb: 'ਮਹੱਤਵ: ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦੀ ਪਾਵਨ ਸਾਧਨਾ ਅਤੇ ਉਪਦੇਸ਼ ਸਥਲੀ',
      en: 'Significance: Sacred Meditation & Teaching Seat of Satguru Kabir Saheb',
    },
    description: {
      hi: 'काशी नगर के मध्य स्थित कबीर चौरा मूलगादी मठ सतगुरु कबीर साहेब की पावन साधना, सत्संग एवं उपदेश स्थली है। यहीं निवास कर सतगुरु कबीर साहेब ने विश्व को सत्यनाम, समता, करुणा और निर्गुण भक्ति का अमूल्य संदेश दिया तथा धनी धर्मदास साहेब सहित अनेक संतों को सत्य मार्ग दिखाया।',
      pb: 'ਕਾਸ਼ੀ ਨਗਰ ਦੇ ਵਿਚਕਾਰ ਸਥਿਤ ਕਬੀਰ ਚੌਰਾ ਮੂਲਗਾਦੀ ਮੱਠ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦੀ ਪਾਵਨ ਸਾਧਨਾ, ਸਤਿਸੰਗ ਅਤੇ ਉਪਦੇਸ਼ ਸਥਲੀ ਹੈ। ਇੱਥੇ ਨਿਵਾਸ ਕਰਕੇ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਨੇ ਸੰਸਾਰ ਨੂੰ ਸਤਯਨਾਮ, ਸਮਾਨਤਾ, ਕਰੁਣਾ ਅਤੇ ਨਿਰਗੁਣ ਭਗਤੀ ਦਾ ਅਮੋਲਕ ਸੰਦੇਸ਼ ਦਿੱਤਾ।',
      en: 'Located in the heart of Kashi, Kabir Chaura Moolgadi Math is the sacred seat of meditation and discourse where Satguru Kabir Saheb lived, taught the timeless message of Satyanaam, equality, and compassion, and guided countless seekers.',
    },
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Kabir+Chaura+Math+Varanasi',
  },
  {
    id: 'maghar',
    type: 'historical',
    name: {
      hi: 'मगहर',
      pb: 'ਮਗਹਰ',
      en: 'Maghar',
    },
    location: {
      hi: 'संत कबीर नगर, उत्तर प्रदेश',
      pb: 'ਸੰਤ ਕਬੀਰ ਨਗਰ, ਉੱਤਰ ਪ੍ਰਦੇਸ਼',
      en: 'Sant Kabir Nagar, Uttar Pradesh',
    },
    significanceTag: {
      hi: 'महत्व: सतगुरु कबीर साहेब का पावन निर्वाण (अंतर्ध्यान) स्थल',
      pb: 'ਮਹੱਤਵ: ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦਾ ਪਾਵਨ ਨਿਰਵਾਣ (ਅੰਤਰਧਿਆਨ) ਸਥਾਨ',
      en: 'Significance: Sacred Departure (Nirvana) Site of Satguru Kabir Saheb',
    },
    description: {
      hi: 'तत्कालीन अंधविश्वास (कि काशी में मरने से स्वर्ग और मगहर में मरने से नरक मिलता है) को तोड़ने के लिए सतगुरु कबीर साहेब अपने अंतिम समय में काशी छोड़कर मगहर पधारे। संवत १५७५ (सन् १५१८) में माघ शुक्ल एकादशी को यहीं से साहेब ने सशरीर परमधाम गमन किया और चादर के नीचे सुगंधित पुष्प मिले। यहाँ हिंदू और मुस्लिम दोनों आस्थाओं के स्मारक सद्भाव का संदेश देते हैं।',
      pb: 'ਉਸ ਸਮੇਂ ਦੇ ਅੰਧਵਿਸ਼ਵਾਸ (ਕਿ ਕਾਸ਼ੀ ਵਿੱਚ ਮਰਨ ਨਾਲ ਸਵਰਗ ਅਤੇ ਮਗਹਰ ਵਿੱਚ ਮਰਨ ਨਾਲ ਨਰਕ ਮਿਲਦਾ ਹੈ) ਨੂੰ ਤੋੜਨ ਲਈ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਅੰਤਿਮ ਸਮੇਂ ਕਾਸ਼ੀ ਛੱਡ ਕੇ ਮਗਹਰ ਪਧਾਰੇ। ਸੰਮਤ ੧੫੭੫ (ਸੰਨ ੧੫੧੮) ਵਿੱਚ ਮਾਘ ਸੁਦੀ ਇਕਾਦਸ਼ੀ ਨੂੰ ਇੱਥੋਂ ਹੀ ਸਾਹੇਬ ਸਰੀਰ ਸਮੇਤ ਪਰਮਧਾਮ ਪਧਾਰੇ ਅਤੇ ਚਾਦਰ ਹੇਠੋਂ ਸੁਗੰਧਿਤ ਫੁੱਲ ਪ੍ਰਾਪਤ ਹੋਏ। ਇੱਥੇ ਸਾਂਝੀਵਾਲਤਾ ਅਤੇ ਭਾਈਚਾਰੇ ਦਾ ਅਦਭੁਤ ਸੰਦੇਸ਼ ਮਿਲਦਾ ਹੈ।',
      en: 'To shatter the prevailing superstition that dying in Kashi grants heaven while dying in Maghar leads to hell, Satguru Kabir Saheb left Kashi for Maghar in His final days. On Magh Shukla Ekadashi, Samvat 1575 (1518 CE), He departed from this mortal world, leaving behind fragrant flowers beneath His shroud. Today, adjacent shrines stand here as timeless symbols of communal harmony.',
    },
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Kabir+Samadhi+and+Mazar+Maghar',
    imageUrl: '/assets/aistudio/Maghar_smadhi_sthal_03_8cdf008f.jpg',
    galleryImages: [
      {
        url: '/assets/aistudio/Maghar_smadhi_sthal_03_8cdf008f.jpg',
        caption: {
          hi: 'प्रभात विहंगम दर्शन',
          pb: 'ਪ੍ਰਭਾਤ ਵਿਹੰਗਮ ਦਰਸ਼ਨ',
          en: 'Morning Aerial View',
        },
      },
      {
        url: '/assets/aistudio/Magarh_samadhi_sthal_01_9844512f.jpg',
        caption: {
          hi: 'स्वर्णिम मेहराब दर्शन',
          pb: 'ਸੁਨਹਿਰੀ ਮੇਹਰਾਬ ਦਰਸ਼ਨ',
          en: 'Golden Arch View',
        },
      },
    ],
  },
  {
    id: 'kabir-chaura-puri',
    type: 'historical',
    name: {
      hi: 'कबीर चौरा मठ (जगन्नाथ पुरी)',
      pb: 'ਕਬੀਰ ਚੌਰਾ ਮੱਠ (ਜਗਨਨਾਥ ਪੁਰੀ)',
      en: 'Kabir Chaura Math (Jagannath Puri)',
    },
    location: {
      hi: 'जगन्नाथ पुरी, ओडिशा',
      pb: 'ਜਗਨਨਾਥ ਪੁਰੀ, ਉੜੀਸਾ',
      en: 'Jagannath Puri, Odisha',
    },
    significanceTag: {
      hi: 'महत्व: सतगुरु कबीर साहेब द्वारा समता एवं करुणा की लीला का ऐतिहासिक स्थल',
      pb: 'ਮਹੱਤਵ: ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਵੱਲੋਂ ਸਮਾਨਤਾ ਅਤੇ ਕਰੁਣਾ ਦੀ ਲੀਲਾ ਦਾ ਇਤਿਹਾਸਕ ਅਸਥਾਨ',
      en: 'Significance: Historic Site of Satguru Kabir Saheb’s Leela of Equality & Compassion',
    },
    description: {
      hi: 'सागर तट पर बसे जगन्नाथ पुरी में स्थित कबीर चौरा मठ सतगुरु कबीर साहेब द्वारा समता, करुणा एवं आध्यात्मिक एकता की पावन लीला का ऐतिहासिक स्थल है। यहाँ सतगुरु कबीर साहेब ने कर्मकांड और भेदभाव से ऊपर उठकर समस्त प्राणियों में एक सत्यनाम और मानव प्रेम का दिव्य आदर्श स्थापित किया।',
      pb: 'ਸਮੁੰਦਰ ਕੰਢੇ ਵਸੇ ਜਗਨਨਾਥ ਪੁਰੀ ਵਿੱਚ ਸਥਿਤ ਕਬੀਰ ਚੌਰਾ ਮੱਠ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਵੱਲੋਂ ਸਮਾਨਤਾ, ਕਰੁਣਾ ਅਤੇ ਰੂਹਾਨੀ ਏਕਤਾ ਦੀ ਪਾਵਨ ਲੀਲਾ ਦਾ ਇਤਿਹਾਸਕ ਅਸਥਾਨ ਹੈ। ਇੱਥੇ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਨੇ ਭੇਦਭਾਵ ਤੋਂ ਉੱਪਰ ਉੱਠ ਕੇ ਸਭ ਵਿੱਚ ਸਤਯਨਾਮ ਅਤੇ ਪ੍ਰੇਮ ਦਾ ਆਦਰਸ਼ ਸਥਾਪਿਤ ਕੀਤਾ।',
      en: 'Situated near the sea in Jagannath Puri, Kabir Chaura Math marks the historic site where Satguru Kabir Saheb manifested divine equality and universal compassion, uplifting seekers beyond ritualistic barriers toward the unifying Truth of Satyanaam.',
    },
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Kabir+Chaura+Math+Jagannath+Puri+Odisha',
    imageUrl: '/assets/aistudio/Jagannath_puri_math_04_2065dee0.jpg',
    galleryImages: [
      {
        url: '/assets/aistudio/Jagannath_puri_math_04_2065dee0.jpg',
        caption: {
          hi: 'बाह्य मंदिर दर्शन',
          pb: 'ਬਾਹਰੀ ਮੰਦਰ ਦਰਸ਼ਨ',
          en: 'Exterior Shrine View',
        },
      },
      {
        url: '/assets/aistudio/Jagannath_puri_math_02_314a7044.jpg',
        caption: {
          hi: 'गर्भगृह एवं गद्दी दर्शन',
          pb: 'ਗਰਭਗ੍ਰਹਿ ਤੇ ਗੱਦੀ ਦਰਸ਼ਨ',
          en: 'Inner Sanctum & Gaddi',
        },
      },
    ],
  },
  {
    id: 'bandhavgarh',
    type: 'historical',
    name: {
      hi: 'बांधवगढ़',
      pb: 'ਬਾਂਧਵਗੜ੍ਹ',
      en: 'Bandhavgarh',
    },
    location: {
      hi: 'उमरिया, मध्य प्रदेश',
      pb: 'ਉਮਰੀਆ, ਮੱਧ ਪ੍ਰਦੇਸ਼',
      en: 'Umaria, Madhya Pradesh',
    },
    significanceTag: {
      hi: 'महत्व: आदि गद्दी एवं वंश बयालीस का उद्गम स्थल',
      pb: 'ਮਹੱਤਵ: ਆਦਿ ਗੱਦੀ ਅਤੇ ਵੰਸ਼ ਬਿਆਲੀ ਦਾ ਉਦਗਮ ਸਥਾਨ',
      en: 'Significance: Adi Gaddi & Origin of Vansh Bayalis',
    },
    description: {
      hi: 'सतगुरु कबीर साहेब के प्रमुख शिष्य धनी धर्मदास साहेब जी की कर्मस्थली और कबीर धर्मदास वंशावली की प्रथम गद्दी। यहीं पर सतगुरु कबीर साहेब ने धर्मदास साहेब को \'वंश बयालीस\' का आशीर्वाद दिया और प्रथम वंशाचार्य चूड़ामणि नाम साहेब जी ने पंथ की पावन ध्वजा फहराई।',
      pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦੇ ਪ੍ਰਮੁੱਖ ਸ਼ਿਸ਼ ਧਨੀ ਧਰਮਦਾਸ ਸਾਹੇਬ ਜੀ ਦੀ ਕਰਮ ਭੂਮੀ ਅਤੇ ਕਬੀਰ ਧਰਮਦਾਸ ਵੰਸ਼ਾਵਲੀ ਦੀ ਪਹਿਲੀ ਗੱਦੀ। ਇੱਥੇ ਹੀ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਨੇ ਧਰਮਦਾਸ ਸਾਹੇਬ ਨੂੰ \'ਵੰਸ਼ ਬਿਆਲੀ\' ਦਾ ਵਰਦਾਨ ਦਿੱਤਾ ਅਤੇ ਪਹਿਲੇ ਵੰਸ਼ਾਚਾਰੀਆ ਚੂੜਾਮਣੀ ਨਾਮ ਸਾਹੇਬ ਜੀ ਨੇ ਪੰਥ ਦਾ ਪਾਵਨ ਝੰਡਾ ਲਹਿਰਾਇਆ।',
      en: 'The spiritual workplace of Dhani Dharmadas Saheb Ji and the original seat (Adi Gaddi) of the Kabir Dharmadas lineage. It was here that Satguru Kabir Saheb blessed Dharmadas Ji with the \'Vansh Bayalis\' lineage, and the 1st Vanshacharya, Chudamani Naam Saheb Ji, hoisted the sacred flag of the Panth.',
    },
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Bandhavgarh+Kabir+Ashram',
    imageUrl: '/assets/aistudio/Dharamdas_aaminmata_smadhi_2d1b68f2.jpg',
    galleryImages: [
      {
        url: '/assets/aistudio/Dharamdas_aaminmata_smadhi_2d1b68f2.jpg',
        caption: {
          hi: 'धनी धर्मदास साहेब एवं माता आमिनी देवी समाधि',
          pb: 'ਧਨੀ ਧਰਮਦਾਸ ਸਾਹੇਬ ਤੇ ਮਾਤਾ ਆਮਿਨੀ ਦੇਵੀ ਸਮਾਧੀ',
          en: 'Dharamdas Saheb & Mata Amini Devi Samadhi',
        },
      },
    ],
  },
  {
    id: 'kawardha',
    type: 'historical',
    name: {
      hi: 'कवर्धा',
      pb: 'ਕਵਰਧਾ',
      en: 'Kawardha',
    },
    location: {
      hi: 'कबीरधाम, छत्तीसगढ़',
      pb: 'ਕਬੀਰਧਾਮ, ਛੱਤੀਸਗੜ੍ਹ',
      en: 'Kabirdham, Chhattisgarh',
    },
    significanceTag: {
      hi: 'महत्व: ऐतिहासिक वंशाचार्य गद्दी',
      pb: 'ਮਹੱਤਵ: ਇਤਿਹਾਸਕ ਵੰਸ਼ਾਚਾਰੀਆ ਗੱਦੀ',
      en: 'Significance: Historic Vanshacharya Seat',
    },
    description: {
      hi: 'बांधवगढ़ के पश्चात कबीर धर्मदास वंशावली के अनेक पूज्य आचार्यों ने कवर्धा को अपना मुख्य केंद्र बनाया। विशेष रूप से ८वें वंशाचार्य हक़ नाम साहेब जी से लेकर ११वें वंशाचार्य तक यह स्थान सत्यनाम प्रचार और चौका-आरती परंपरा का प्रमुख केंद्र रहा।',
      pb: 'ਬਾਂਧਵਗੜ੍ਹ ਤੋਂ ਬਾਅਦ ਕਬੀਰ ਧਰਮਦਾਸ ਵੰਸ਼ਾਵਲੀ ਦੇ ਅਨੇਕਾਂ ਪੂਜਨੀਕ ਆਚਾਰੀਆਂ ਨੇ ਕਵਰਧਾ ਨੂੰ ਆਪਣਾ ਮੁੱਖ ਕੇਂਦਰ ਬਣਾਇਆ। ਖ਼ਾਸ ਕਰਕੇ ੮ਵੇਂ ਵੰਸ਼ਾਚਾਰੀਆ ਹੱਕ ਨਾਮ ਸਾਹੇਬ ਜੀ ਤੋਂ ਲੈ ਕੇ ੧੧ਵੇਂ ਵੰਸ਼ਾਚਾਰੀਆ ਤੱਕ ਇਹ ਸਥਾਨ ਸਤਯਨਾਮ ਪ੍ਰਚਾਰ ਅਤੇ ਚੌਕਾ-ਆਰਤੀ ਪਰੰਪਰਾ ਦਾ ਪ੍ਰਮੁੱਖ ਕੇਂਦਰ ਰਿਹਾ।',
      en: 'Following Bandhavgarh, several revered Acharyas of the Dharmadas lineage established Kawardha as their principal spiritual center. Particularly from the 8th Vanshacharya, Haq Naam Saheb Ji, through the 11th Vanshacharya, Kawardha served as a major hub for propagating Satyanaam and the Chauka-Aarti tradition.',
    },
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Kawardha+Kabir+Ashram',
  },
  {
    id: 'damakheda',
    type: 'historical',
    name: {
      hi: 'कबीर धर्मनगर, दामाखेड़ा',
      pb: 'ਕਬੀਰ ਧਰਮਨਗਰ, ਦਾਮਾਖੇੜਾ',
      en: 'Kabir Dharmanagar, Damakheda',
    },
    location: {
      hi: 'बलौदाबाजार, छत्तीसगढ़',
      pb: 'ਬਲੌਦਾਬਾਜ਼ਾਰ, ਛੱਤੀਸਗੜ੍ਹ',
      en: 'Balodabazar, Chhattisgarh',
    },
    significanceTag: {
      hi: 'महत्व: वर्तमान मुख्य आचार्य गद्दी एवं विश्व मुख्यालय',
      pb: 'ਮਹੱਤਵ: ਵਰਤਮਾਨ ਮੁੱਖ ਆਚਾਰੀਆ ਗੱਦੀ ਅਤੇ ਵਿਸ਼ਵ ਹੈੱਡਕੁਆਰਟਰ',
      en: 'Significance: Present Principal Acharya Gaddi & Global Headquarters',
    },
    description: {
      hi: 'सन् १९०३ में १२वें वंशाचार्य पूज्य उग्र नाम साहेब जी द्वारा स्थापित यह पावन धाम वर्तमान में कबीर धर्मदास वंशावली का सर्वोच्च केंद्र है। वर्तमान में १५वें वंशाचार्य पंथ श्री हुजूर प्रकाशमुनि नाम साहेब जी एवं १६वें भावी वंशाचार्य युवराज श्री उदितमुनि नाम साहेब जी यहीं से विश्वभर में पंथ का संचालन कर रहे हैं। प्रतिवर्ष माघ पूर्णिमा पर यहाँ भव्य अंतर्राष्ट्रीय संत समागम एवं मेला लगता है।',
      pb: 'ਸੰਨ ੧੯੦੩ ਵਿੱਚ ੧੨ਵੇਂ ਵੰਸ਼ਾਚਾਰੀਆ ਪੂਜਨੀਕ ਉਗਰ ਨਾਮ ਸਾਹੇਬ ਜੀ ਵੱਲੋਂ ਸਥਾਪਿਤ ਇਹ ਪਾਵਨ ਧਾਮ ਵਰਤਮਾਨ ਵਿੱਚ ਕਬੀਰ ਧਰਮਦਾਸ ਵੰਸ਼ਾਵਲੀ ਦਾ ਸਰਵਉੱਚ ਕੇਂਦਰ ਹੈ। ਵਰਤਮਾਨ ਵਿੱਚ ੧੫ਵੇਂ ਵੰਸ਼ਾਚਾਰੀਆ ਪੰਥ ਸ੍ਰੀ ਹਜ਼ੂਰ ਪ੍ਰਕਾਸ਼ਮੁਨੀ ਨਾਮ ਸਾਹੇਬ ਜੀ ਅਤੇ ੧੬ਵੇਂ ਭਾਵੀ ਵੰਸ਼ਾਚਾਰੀਆ ਯੁਵਰਾਜ ਸ੍ਰੀ ਉਦਿਤਮੁਨੀ ਨਾਮ ਸਾਹੇਬ ਜੀ ਇੱਥੋਂ ਹੀ ਵਿਸ਼ਵ ਭਰ ਵਿੱਚ ਪੰਥ ਦਾ ਸੰਚਾਲਨ ਕਰ ਰਹੇ ਹਨ। ਹਰ ਸਾਲ ਮਾਘ ਪੂਰਨਮਾਸ਼ੀ \'ਤੇ ਇੱਥੇ ਵਿਸ਼ਾਲ ਅੰਤਰਰਾਸ਼ਟਰੀ ਸੰਤ ਸਮਾਗਮ ਅਤੇ ਮੇਲਾ ਲੱਗਦਾ ਹੈ।',
      en: 'Founded in 1903 by the 12th Vanshacharya, Pujya Ugra Naam Saheb Ji, Damakheda is the present supreme headquarters of the Kabir Dharmadas lineage. Currently, the 15th Vanshacharya, Panth Shri Huzoor Prakashmuni Naam Saheb Ji, and the 16th Future Vanshacharya, Yuvraj Shri Uditmuni Naam Saheb Ji, guide the global Panth from here. Every year on Magh Purnima, a grand international Sant Samagam and fair is hosted here.',
    },
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Damakheda+Kabir+Ashram+Chhattisgarh',
  },
];
