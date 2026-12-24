import { MasterGranth, GranthVerse, GranthDialog } from './granthTypes';
import { enrichVerseWith5Steps } from '../../utils/verseEnricher';

export interface KabirSagarChapterMeta {
  id: string;
  chapterNumber: number;
  title: string;
  pbTitle: string;
  enTitle: string;
  summary: {
    hi: string;
    pb: string;
    en: string;
  };
}

export const KABIR_SAGAR_BODHS: KabirSagarChapterMeta[] = [
  {
    id: 'ks-bodh-1',
    chapterNumber: 1,
    title: 'ज्ञान सागर',
    pbTitle: 'ਗਿਆਨ ਸਾਗਰ',
    enTitle: 'Gyan Sagar',
    summary: {
      hi: 'सत्यपुरुष का परिचय, सृष्टि से पूर्व की अनादि स्थिति और आत्मज्ञान का आरंभ।',
      pb: 'ਸਤਯਪੁਰੁਸ਼ ਦਾ ਪਰਿਚਯ, ਸ੍ਰਿਸ਼ਟੀ ਤੋਂ ਪਹਿਲਾਂ ਦੀ ਅਨਾਦਿ ਸਥਿਤੀ ਅਤੇ ਆਤਮ-ਗਿਆਨ ਦਾ ਆਰੰਭ।',
      en: 'Introduction to Satyapurush, the primordial state before creation, and the dawn of Self-realization.',
    },
  },
  {
    id: 'ks-bodh-2',
    chapterNumber: 2,
    title: 'अनुराग सागर',
    pbTitle: 'ਅਨੁਰਾਗ ਸਾਗਰ',
    enTitle: 'Anurag Sagar',
    summary: {
      hi: 'धनी धर्मदास साहेब के प्रश्न, सृष्टि रचना, काल की माया और हंस उद्धार की संपूर्ण कथा।',
      pb: 'ਧਨੀ ਧਰਮਦਾਸ ਸਾਹੇਬ ਦੇ ਪ੍ਰਸ਼ਨ, ਸ੍ਰਿਸ਼ਟੀ ਰਚਨਾ, ਕਾਲ ਦੀ ਮਾਇਆ ਅਤੇ ਹੰਸ ਉਧਾਰ ਦੀ ਸੰਪੂਰਨ ਕਥਾ।',
      en: 'Dhani Dharmadas Saheb’s inquiries, cosmic creation, Kaal’s illusion, and the complete account of soul liberation.',
    },
  },
  {
    id: 'ks-bodh-3',
    chapterNumber: 3,
    title: 'अम्बु सागर',
    pbTitle: 'ਅੰਬੁ ਸਾਗਰ',
    enTitle: 'Ambu Sagar',
    summary: {
      hi: 'जल तत्व की उत्पत्ति, भवसागर का स्वरूप और सत्यनाम रूपी नौका से पार उतरने का भेद।',
      pb: 'ਜਲ ਤੱਤ ਦੀ ਉਤਪਤੀ, ਭਵਸਾਗਰ ਦਾ ਸਰੂਪ ਅਤੇ ਸਤਯਨਾਮ ਰੂਪੀ ਬੇੜੀ ਨਾਲ ਪਾਰ ਉਤਰਨ ਦਾ ਭੇਦ।',
      en: 'Origin of the water element, nature of the worldly ocean, and crossing over via the boat of Satyanaam.',
    },
  },
  {
    id: 'ks-bodh-4',
    chapterNumber: 4,
    title: 'विवेक सागर',
    pbTitle: 'ਵਿਵੇਕ ਸਾਗਰ',
    enTitle: 'Vivek Sagar',
    summary: {
      hi: 'सत्य और असत्य की परख, विवेक-बुद्धि का जागरण और मन की चंचलता पर विजय।',
      pb: 'ਸੱਚ ਅਤੇ ਝੂਠ ਦੀ ਪਰਖ, ਵਿਵੇਕ-ਬੁੱਧੀ ਦਾ ਜਾਗਰਣ ਅਤੇ ਮਨ ਦੀ ਚੰਚਲਤਾ ਉੱਤੇ ਜਿੱਤ।',
      en: 'Discerning Truth from illusion, awakening spiritual discrimination, and conquering mental restlessness.',
    },
  },
  {
    id: 'ks-bodh-5',
    chapterNumber: 5,
    title: 'सर्वज्ञ सागर',
    pbTitle: 'ਸਰਬੱਗ ਸਾਗਰ',
    enTitle: 'Sarvagya Sagar',
    summary: {
      hi: 'सर्वव्यापी परमात्मा की सर्वज्ञता और घट-घट में सतगुरु की उपस्थिति का बोध।',
      pb: 'ਸਰਬਵਿਆਪੀ ਪਰਮਾਤਮਾ ਦੀ ਸਰਬੱਗਤਾ ਅਤੇ ਘਟ-ਘਟ ਵਿੱਚ ਸਤਗੁਰੂ ਦੀ ਹਾਜ਼ਰੀ ਦਾ ਬੋਧ।',
      en: 'Omniscience of the Supreme Reality and realization of the Satguru’s presence within every heart.',
    },
  },
  {
    id: 'ks-bodh-6',
    chapterNumber: 6,
    title: 'ज्ञान प्रकाश',
    pbTitle: 'ਗਿਆਨ ਪ੍ਰਕਾਸ਼',
    enTitle: 'Gyan Prakash',
    summary: {
      hi: 'अज्ञान रूपी अंधकार के नाश और अंतरात्मा में दिव्य ज्ञान-ज्योति के प्रकट होने का वर्णन।',
      pb: 'ਅਗਿਆਨ ਰੂਪੀ ਹਨੇਰੇ ਦੇ ਨਾਸ਼ ਅਤੇ ਅੰਤਰਆਤਮਾ ਵਿੱਚ ਦਿਵਯ ਗਿਆਨ-ਜੋਤਿ ਦੇ ਪ੍ਰਗਟ ਹੋਣ ਦਾ ਵਰਣਨ।',
      en: 'Dispelling the darkness of ignorance and awakening the radiant light of inner wisdom.',
    },
  },
  {
    id: 'ks-bodh-7',
    chapterNumber: 7,
    title: 'अमर सिंह बोध',
    pbTitle: 'ਅਮਰ ਸਿੰਘ ਬੋਧ',
    enTitle: 'Amar Singh Bodh',
    summary: {
      hi: 'अमर सिंह को दिया गया सत्य भक्ति, नम्रता और सत्यलोक प्राप्ति का पावन उपदेश।',
      pb: 'ਅਮਰ ਸਿੰਘ ਨੂੰ ਦਿੱਤਾ ਗਿਆ ਸੱਚੀ ਭਗਤੀ, ਨਿਮਰਤਾ ਅਤੇ ਸਤਯਲੋਕ ਪ੍ਰਾਪਤੀ ਦਾ ਪਾਵਨ ਉਪਦੇਸ਼।',
      en: 'Sacred counsel to Amar Singh on genuine devotion, humility, and attaining Satyalok.',
    },
  },
  {
    id: 'ks-bodh-8',
    chapterNumber: 8,
    title: 'बीर सिंह बोध',
    pbTitle: 'ਬੀਰ ਸਿੰਘ ਬੋਧ',
    enTitle: 'Bir Singh Bodh',
    summary: {
      hi: 'राजा बीर सिंह के साथ सत्य धर्म, राजकाज में न्याय और अहंकार त्याग का संवाद।',
      pb: 'ਰਾਜਾ ਬੀਰ ਸਿੰਘ ਨਾਲ ਸੱਚੇ ਧਰਮ, ਰਾਜ-ਕਾਜ ਵਿੱਚ ਨਿਆਂ ਅਤੇ ਹੰਕਾਰ ਤਿਆਗ ਦਾ ਸੰਵਾਦ।',
      en: 'Dialogue with Raja Bir Singh on righteous duty, justice in governance, and renouncing ego.',
    },
  },
  {
    id: 'ks-bodh-9',
    chapterNumber: 9,
    title: 'भोपाल बोध',
    pbTitle: 'ਭੋਪਾਲ ਬੋਧ',
    enTitle: 'Bhopal Bodh',
    summary: {
      hi: 'जीव की वास्तविक पहचान और बाहरी भेष-भूषा से ऊपर उठकर भक्ति का रहस्य।',
      pb: 'ਜੀਵ ਦੀ ਅਸਲ ਪਛਾਣ ਅਤੇ ਬਾਹਰੀ ਭੇਖ-ਭੂਸ਼ਾ ਤੋਂ ਉੱਪਰ ਉੱਠ ਕੇ ਭਗਤੀ ਦਾ ਰਹੱਸ।',
      en: 'True identity of the soul and the essence of devotion beyond outward appearances.',
    },
  },
  {
    id: 'ks-bodh-10',
    chapterNumber: 10,
    title: 'जगजीवन बोध',
    pbTitle: 'ਜਗਜੀਵਨ ਬੋਧ',
    enTitle: 'Jagjeevan Bodh',
    summary: {
      hi: 'संसार में रहते हुए भी कमल के समान निर्लेप रहकर सत्यनाम स्मरण करने की युक्ति।',
      pb: 'ਸੰਸਾਰ ਵਿੱਚ ਰਹਿੰਦੇ ਹੋਏ ਵੀ ਕਮਲ ਵਾਂਗ ਨਿਰਲੇਪ ਰਹਿ ਕੇ ਸਤਯਨਾਮ ਸਿਮਰਨ ਦੀ ਜੁਗਤ।',
      en: 'The art of remembering Satyanaam while living detached in the world like a lotus.',
    },
  },
  {
    id: 'ks-bodh-11',
    chapterNumber: 11,
    title: 'गरूड़ बोध',
    pbTitle: 'ਗਰੂੜ ਬੋਧ',
    enTitle: 'Garud Bodh',
    summary: {
      hi: 'मोह रूपी सर्प के बंधन से मुक्ति और सत्यनाम की शक्ति से निर्भय होने का संवाद।',
      pb: 'ਮੋਹ ਰੂਪੀ ਸੱਪ ਦੇ ਬੰਧਨ ਤੋਂ ਮੁਕਤੀ ਅਤੇ ਸਤਯਨਾਮ ਦੀ ਸ਼ਕਤੀ ਨਾਲ ਨਿਰਭੈ ਹੋਣ ਦਾ ਸੰਵਾਦ।',
      en: 'Freedom from the serpent-snare of attachment and fearlessness through the power of Satyanaam.',
    },
  },
  {
    id: 'ks-bodh-12',
    chapterNumber: 12,
    title: 'हनुमान बोध',
    pbTitle: 'ਹਨੁਮਾਨ ਬੋਧ',
    enTitle: 'Hanuman Bodh',
    summary: {
      hi: 'हनुमान जी के साथ निष्काम सेवा, दासातन भक्ति और सार-शब्द के मर्म की चर्चा।',
      pb: 'ਹਨੁਮਾਨ ਜੀ ਨਾਲ ਨਿਸ਼ਕਾਮ ਸੇਵਾ, ਦਾਸਾਤਨ ਭਗਤੀ ਅਤੇ ਸਾਰ-ਸ਼ਬਦ ਦੇ ਮਰਮ ਦੀ ਚਰਚਾ।',
      en: 'Discourse with Hanuman Ji on selfless service, humble servitude, and the secret of Saar Shabd.',
    },
  },
  {
    id: 'ks-bodh-13',
    chapterNumber: 13,
    title: 'लक्ष्मण बोध',
    pbTitle: 'ਲਛਮਣ ਬੋਧ',
    enTitle: 'Lakshman Bodh',
    summary: {
      hi: 'संयम, ब्रह्मचर्य, आज्ञा पालन और सत्य गुरु की मर्यादा का आध्यात्मिक विवेचन।',
      pb: 'ਸੰਜਮ, ਬ੍ਰਹਮਚਰਜ, ਆਗਿਆ ਪਾਲਣ ਅਤੇ ਸੱਚੇ ਗੁਰੂ ਦੀ ਮਰਯਾਦਾ ਦਾ ਅਧਿਆਤਮਕ ਵਿਵੇਚਨ।',
      en: 'Spiritual exposition on self-restraint, discipline, obedience, and honor of the True Master.',
    },
  },
  {
    id: 'ks-bodh-14',
    chapterNumber: 14,
    title: 'मोहम्मद बोध',
    pbTitle: 'ਮੁਹੰਮਦ ਬੋਧ',
    enTitle: 'Mohammad Bodh',
    summary: {
      hi: 'मज़हबी कट्टरता से परे एक खुदा (सत्यपुरुष), दया और रूहानी बंदगी का पावन संवाद।',
      pb: 'ਮਜ਼ਹਬੀ ਕੱਟੜਤਾ ਤੋਂ ਪਰੇ ਇੱਕ ਖ਼ੁਦਾ (ਸਤਯਪੁਰੁਸ਼), ਦਇਆ ਅਤੇ ਰੂਹਾਨੀ ਬੰਦਗੀ ਦਾ ਪਾਵਨ ਸੰਵਾਦ।',
      en: 'Sacred dialogue beyond sectarianism on the One Supreme Reality, mercy, and true spiritual worship.',
    },
  },
  {
    id: 'ks-bodh-15',
    chapterNumber: 15,
    title: 'कफिर बोध',
    pbTitle: 'ਕਫਿਰ ਬੋਧ',
    enTitle: 'Kafir Bodh',
    summary: {
      hi: 'सच्चे साधक की पहचान, हृदय की शुद्धता और बाहरी पाखंड का तार्किक खंडन।',
      pb: 'ਸੱਚੇ ਸਾਧਕ ਦੀ ਪਛਾਣ, ਹਿਰਦੇ ਦੀ ਸ਼ੁੱਧਤਾ ਅਤੇ ਬਾਹਰੀ ਪਾਖੰਡ ਦਾ ਤਾਰਕਿਕ ਖੰਡਨ।',
      en: 'Recognizing a sincere seeker by purity of heart while refuting outer hypocrisy.',
    },
  },
  {
    id: 'ks-bodh-16',
    chapterNumber: 16,
    title: 'सुल्तान बोध',
    pbTitle: 'ਸੁਲਤਾਨ ਬੋਧ',
    enTitle: 'Sultan Bodh',
    summary: {
      hi: 'सांसारिक सत्ता की नश्वरता और वास्तविक आध्यात्मिक बादशाही का बोध।',
      pb: 'ਸੰਸਾਰਕ ਸੱਤਾ ਦੀ ਨਾਸ਼ਵਾਨਤਾ ਅਤੇ ਅਸਲ ਅਧਿਆਤਮਕ ਬਾਦਸ਼ਾਹੀ ਦਾ ਬੋਧ।',
      en: 'Transience of worldly empires contrasted with true inner spiritual sovereignty.',
    },
  },
  {
    id: 'ks-bodh-17',
    chapterNumber: 17,
    title: 'निरंजन बोध',
    pbTitle: 'ਨਿਰੰਜਨ ਬੋਧ',
    enTitle: 'Niranjan Bodh',
    summary: {
      hi: 'काल-निरंजन के स्वरूप, उसके लोक और उससे परे स्थित सत्यलोक का स्पष्ट अंतर।',
      pb: 'ਕਾਲ-ਨਿਰੰਜਨ ਦੇ ਸਰੂਪ, ਉਸਦੇ ਲੋਕ ਅਤੇ ਉਸ ਤੋਂ ਪਰੇ ਸਥਿਤ ਸਤਯਲੋਕ ਦਾ ਸਪਸ਼ਟ ਅੰਤਰ।',
      en: 'Clear distinction between Kaal-Niranjan’s domain and the eternal Satyalok beyond.',
    },
  },
  {
    id: 'ks-bodh-18',
    chapterNumber: 18,
    title: 'ज्ञान बोध',
    pbTitle: 'ਗਿਆਨ ਬੋਧ',
    enTitle: 'Gyan Bodh',
    summary: {
      hi: 'आत्म-तत्त्व, सुरति-शब्द योग और सहज समाधि के मूल सिद्धांतों का सार।',
      pb: 'ਆਤਮ-ਤੱਤ, ਸੁਰਤਿ-ਸ਼ਬਦ ਯੋਗ ਅਤੇ ਸਹਜ ਸਮਾਧੀ ਦੇ ਮੂਲ ਸਿਧਾਂਤਾਂ ਦਾ ਸਾਰ।',
      en: 'Essence of Self-knowledge, Surati-Shabd Yoga, and natural absorption in Truth.',
    },
  },
  {
    id: 'ks-bodh-19',
    chapterNumber: 19,
    title: 'भवतारण बोध',
    pbTitle: 'ਭਵਤਾਰਣ ਬੋਧ',
    enTitle: 'Bhavtaran Bodh',
    summary: {
      hi: 'संसार रूपी कठिन भवसागर से जीव को तारने वाले सत्यगुरु और सत्यनाम की महिमा।',
      pb: 'ਸੰਸਾਰ ਰੂਪੀ ਕਠਿਨ ਭਵਸਾਗਰ ਤੋਂ ਜੀਵ ਨੂੰ ਤਾਰਨ ਵਾਲੇ ਸਤਗੁਰੂ ਅਤੇ ਸਤਯਨਾਮ ਦੀ ਮਹਿਮਾ।',
      en: 'Glory of the Satguru and Satyanaam that ferry souls safely across the ocean of existence.',
    },
  },
  {
    id: 'ks-bodh-20',
    chapterNumber: 20,
    title: 'मुक्ति बोध',
    pbTitle: 'ਮੁਕਤੀ ਬੋਧ',
    enTitle: 'Mukti Bodh',
    summary: {
      hi: 'जन्म-मरण के ८४ लाख चक्र से पूर्ण मुक्ति (मोक्ष) प्राप्त करने का सीधा मार्ग।',
      pb: 'ਜਨਮ-ਮਰਨ ਦੇ ੮੪ ਲੱਖ ਚੱਕਰ ਤੋਂ ਪੂਰਨ ਮੁਕਤੀ (ਮੋਕਸ਼) ਪ੍ਰਾਪਤ ਕਰਨ ਦਾ ਸਿੱਧਾ ਮਾਰਗ।',
      en: 'Direct path to complete liberation from the cycle of 8.4 million births and deaths.',
    },
  },
  {
    id: 'ks-bodh-21',
    chapterNumber: 21,
    title: 'चोका स्वरोदय बोध',
    pbTitle: 'ਚੌਕਾ ਸਵਰੋਦਯ ਬੋਧ',
    enTitle: 'Chouka Swarodaya Bodh',
    summary: {
      hi: 'सत्संग चौका आरती की विधि, श्वास (स्वर) का विज्ञान और प्राण-सुमिरन का रहस्य।',
      pb: 'ਸਤਿਸੰਗ ਚੌਕਾ ਆਰਤੀ ਦੀ ਵਿਧੀ, ਸੁਆਸ (ਸਵਰ) ਦਾ ਵਿਗਿਆਨ ਅਤੇ ਪ੍ਰਾਣ-ਸਿਮਰਨ ਦਾ ਰਹੱਸ।',
      en: 'Sacred method of Satsang Chouka Aarti, breath awareness, and vital Simran.',
    },
  },
  {
    id: 'ks-bodh-22',
    chapterNumber: 22,
    title: 'कबीर बानी',
    pbTitle: 'ਕਬੀਰ ਬਾਣੀ',
    enTitle: 'Kabir Bani',
    summary: {
      hi: 'सतगुरु कबीर साहेब की चुनिंदा, सारगर्भित और हृदय को जगाने वाली पावन वाणियाँ।',
      pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦੀਆਂ ਚੋਣਵੀਆਂ, ਸਾਰਗਭਿਤ ਅਤੇ ਹਿਰਦੇ ਨੂੰ ਜਗਾਉਣ ਵਾਲੀਆਂ ਪਾਵਨ ਬਾਣੀਆਂ।',
      en: 'Selected awakening and heart-illuminating verses spoken by Satguru Kabir Saheb.',
    },
  },
  {
    id: 'ks-bodh-23',
    chapterNumber: 23,
    title: 'कर्म बोध',
    pbTitle: 'ਕਰਮ ਬੋਧ',
    enTitle: 'Karm Bodh',
    summary: {
      hi: 'संचित, प्रारब्ध और क्रियमाण कर्मों का सिद्धांत तथा नाम-भक्ति से कर्म-बंधन कटने का उपाय।',
      pb: 'ਸੰਚਿਤ, ਪ੍ਰਾਰਬਧ ਅਤੇ ਕ੍ਰਿਯਮਾਣ ਕਰਮਾਂ ਦਾ ਸਿਧਾਂਤ ਅਤੇ ਨਾਮ-ਭਗਤੀ ਨਾਲ ਕਰਮ-ਬੰਧਨ ਕੱਟਣ ਦਾ ਉਪਾਅ।',
      en: 'Law of accumulated, destiny, and current karma, and dissolving karmic bonds through Naam-Bhakti.',
    },
  },
  {
    id: 'ks-bodh-24',
    chapterNumber: 24,
    title: 'अमरमूल',
    pbTitle: 'ਅਮਰਮੂਲ',
    enTitle: 'Amarmool',
    summary: {
      hi: 'अविनाशी जड़ (सत्यनाम), पान-प्रसादी का महत्व और अखंड मुक्ति का सर्वोच्च रहस्य।',
      pb: 'ਅਵਿਨਾਸ਼ੀ ਜੜ੍ਹ (ਸਤਯਨਾਮ), ਪਾਨ-ਪ੍ਰਸਾਦੀ ਦੀ ਮਹੱਤਤਾ ਅਤੇ ਅਖੰਡ ਮੁਕਤੀ ਦਾ ਸਰਬੋਤਮ ਰਹੱਸ।',
      en: 'The immortal root of Satyanaam, sacred Paan-Prasadi, and supreme secret of eternal liberation.',
    },
  },
  {
    id: 'ks-bodh-25',
    chapterNumber: 25,
    title: 'उग्र गीता',
    pbTitle: 'ਉਗਰ ਗੀਤਾ',
    enTitle: 'Ugra Gita',
    summary: {
      hi: 'दुनिया के झूठे बंधनों से वैराग्य दिलाने वाला अत्यंत प्रभावी और स्पष्ट आध्यात्मिक संवाद।',
      pb: 'ਦੁਨੀਆ ਦੇ ਝੂਠੇ ਬੰਧਨਾਂ ਤੋਂ ਵੈਰਾਗ ਦਿਵਾਉਣ ਵਾਲਾ ਅਤਿ ਪ੍ਰਭਾਵਸ਼ਾਲੀ ਅਤੇ ਸਪਸ਼ਟ ਅਧਿਆਤਮਕ ਸੰਵਾਦ।',
      en: 'Powerfully direct spiritual dialogue inspiring detachment from transient worldly illusions.',
    },
  },
  {
    id: 'ks-bodh-26',
    chapterNumber: 26,
    title: 'ज्ञान स्थिति बोध',
    pbTitle: 'ਗਿਆਨ ਸਥਿਤੀ ਬੋਧ',
    enTitle: 'Gyan Sthiti Bodh',
    summary: {
      hi: 'ज्ञानी साधक की आंतरिक अवस्था, समभाव और अटूट मानसिक शांति का चित्रण।',
      pb: 'ਗਿਆਨੀ ਸਾਧਕ ਦੀ ਅੰਦਰੂਨੀ ਅਵਸਥਾ, ਸਮਭਾਵ ਅਤੇ ਅਟੁੱਟ ਮਾਨਸਿਕ ਸ਼ਾਂਤੀ ਦਾ ਚਿਤਰਣ।',
      en: 'Portrait of the enlightened seeker’s inner steadiness, equanimity, and unshakeable peace.',
    },
  },
  {
    id: 'ks-bodh-27',
    chapterNumber: 27,
    title: 'छोटा संतोष बोध',
    pbTitle: 'ਛੋਟਾ ਸੰਤੋਖ ਬੋਧ',
    enTitle: 'Chhota Santosh Bodh',
    summary: {
      hi: 'तृष्णा के त्याग और जीवन में संतोष रूपी धन को अपनाने के संक्षिप्त सूत्र।',
      pb: 'ਤ੍ਰਿਸ਼ਨਾ ਦੇ ਤਿਆਗ ਅਤੇ ਜੀਵਨ ਵਿੱਚ ਸੰਤੋਖ ਰੂਪੀ ਧਨ ਨੂੰ ਅਪਣਾਉਣ ਦੇ ਸੰਖੇਪ ਸੂਤਰ।',
      en: 'Concise sutras on renouncing craving and embracing the wealth of contentment.',
    },
  },
  {
    id: 'ks-bodh-28',
    chapterNumber: 28,
    title: 'बड़ा संतोष बोध',
    pbTitle: 'ਵੱਡਾ ਸੰਤੋਖ ਬੋਧ',
    enTitle: 'Bada Santosh Bodh',
    summary: {
      hi: 'संतोष की पराकाष्ठा, लोभ पर विजय और साहेब की रज़ा में राजी रहने का विस्तृत वर्णन।',
      pb: 'ਸੰਤੋਖ ਦੀ ਸਿਖਰ, ਲੋਭ ਉੱਤੇ ਜਿੱਤ ਅਤੇ ਸਾਹੇਬ ਦੀ ਰਜ਼ਾ ਵਿੱਚ ਰਾਜ਼ੀ ਰਹਿਣ ਦਾ ਵਿਸਤ੍ਰਿਤ ਵਰਣਨ।',
      en: 'Detailed exposition on supreme contentment, victory over greed, and abiding joyfully in Saheb’s will.',
    },
  },
  {
    id: 'ks-bodh-29',
    chapterNumber: 29,
    title: 'काया पांजी',
    pbTitle: 'ਕਾਇਆ ਪਾਂਜੀ',
    enTitle: 'Kaya Panji',
    summary: {
      hi: 'मानव शरीर (पिंड) में छिपे ब्रह्मांड के चक्रों, नाड़ियों और श्वास का लेखा-जोखा।',
      pb: 'ਮਨੁੱਖੀ ਸਰੀਰ (ਪਿੰਡ) ਵਿੱਚ ਛੁਪੇ ਬ੍ਰਹਿਮੰਡ ਦੇ ਚੱਕਰਾਂ, ਨਾੜੀਆਂ ਅਤੇ ਸੁਆਸਾਂ ਦਾ ਲੇਖਾ-ਜੋਖਾ।',
      en: 'Inner ledger of the cosmic centers, subtle channels, and breath within the human body.',
    },
  },
  {
    id: 'ks-bodh-30',
    chapterNumber: 30,
    title: 'पंच मुद्रा',
    pbTitle: 'ਪੰਜ ਮੁਦ੍ਰਾ',
    enTitle: 'Panch Mudra',
    summary: {
      hi: 'अंतर-साधना की पाँच गुप्त मुद्राएँ और मन को अंतर्मुखी करने की योग युक्तियाँ।',
      pb: 'ਅੰਤਰ-ਸਾਧਨਾ ਦੀਆਂ ਪੰਜ ਗੁਪਤ ਮੁਦ੍ਰਾਵਾਂ ਅਤੇ ਮਨ ਨੂੰ ਅੰਤਰਮੁਖੀ ਕਰਨ ਦੀਆਂ ਯੋਗ ਜੁਗਤੀਆਂ।',
      en: 'Five subtle inner mudras of meditation and contemplative techniques to turn the mind inward.',
    },
  },
  {
    id: 'ks-bodh-31',
    chapterNumber: 31,
    title: 'जैन धर्म बोध',
    pbTitle: 'ਜੈਨ ਧਰਮ ਬੋਧ',
    enTitle: 'Jain Dharm Bodh',
    summary: {
      hi: 'अहिंसा, दया, जीव-रक्षा और सत्य के मूल सिद्धांतों पर आधारित पावन संवाद।',
      pb: 'ਅਹਿੰਸਾ, ਦਇਆ, ਜੀਵ-ਰੱਖਿਆ ਅਤੇ ਸੱਚ ਦੇ ਮੂਲ ਸਿਧਾਂਤਾਂ ਉੱਤੇ ਆਧਾਰਿਤ ਪਾਵਨ ਸੰਵਾਦ।',
      en: 'Sacred dialogue centered on non-violence, universal compassion, protection of life, and Truth.',
    },
  },
  {
    id: 'ks-bodh-32',
    chapterNumber: 32,
    title: 'स्वसम वेद बोध',
    pbTitle: 'ਸਵਸਮ ਵੇਦ ਬੋਧ',
    enTitle: 'Swasam Ved Bodh',
    summary: {
      hi: 'किसी कागज़ के ग्रंथ से परे आत्मा के अपने भीतर अनुभव होने वाले ‘स्वसम वेद’ (आत्म-ज्ञान) का मर्म।',
      pb: 'ਕਾਗਜ਼ੀ ਗ੍ਰੰਥਾਂ ਤੋਂ ਪਰੇ ਆਤਮਾ ਦੇ ਆਪਣੇ ਅੰਦਰ ਅਨੁਭਵ ਹੋਣ ਵਾਲੇ ‘ਸਵਸਮ ਵੇਦ’ (ਆਤਮ-ਗਿਆਨ) ਦਾ ਮਰਮ।',
      en: 'Mystery of the self-realized inner Veda experienced directly within the soul beyond bookish lore.',
    },
  },
  {
    id: 'ks-bodh-33',
    chapterNumber: 33,
    title: 'धर्म बोध',
    pbTitle: 'ਧਰਮ ਬੋਧ',
    enTitle: 'Dharm Bodh',
    summary: {
      hi: 'सत्य, दया, क्षमा और परोपकार रूपी सच्चे मानव धर्म की व्याख्या।',
      pb: 'ਸੱਚ, ਦਇਆ, ਖਿਮਾ ਅਤੇ ਪਰਉਪਕਾਰ ਰੂਪੀ ਸੱਚੇ ਮਨੁੱਖੀ ਧਰਮ ਦੀ ਵਿਆਖਿਆ।',
      en: 'Exposition of true universal religion grounded in truthfulness, mercy, forgiveness, and altruism.',
    },
  },
  {
    id: 'ks-bodh-34',
    chapterNumber: 34,
    title: 'कमाल बोध',
    pbTitle: 'ਕਮਾਲ ਬੋਧ',
    enTitle: 'Kamal Bodh',
    summary: {
      hi: 'पुत्र कमाल जी के साथ वैराग्य, सेवा और नाम-भक्ति की महिमा का गहन संवाद।',
      pb: 'ਪੁੱਤਰ ਕਮਾਲ ਜੀ ਨਾਲ ਵੈਰਾਗ, ਸੇਵਾ ਅਤੇ ਨਾਮ-ਭਗਤੀ ਦੀ ਮਹਿਮਾ ਦਾ ਗਹਿਰਾ ਸੰਵਾਦ।',
      en: 'Deep dialogue with Kamal Ji on detachment, selfless service, and the glory of Naam-Bhakti.',
    },
  },
  {
    id: 'ks-bodh-35',
    chapterNumber: 35,
    title: 'श्वास गुञ्जार',
    pbTitle: 'ਸੁਆਸ ਗੁੰਜਾਰ',
    enTitle: 'Shwas Gunjar',
    summary: {
      hi: 'आते-जाते हर श्वास में सत्यनाम के अखंड अजपा जाप और नाद-गुंजन की साधना।',
      pb: 'ਆਉਂਦੇ-ਜਾਂਦੇ ਹਰ ਸੁਆਸ ਵਿੱਚ ਸਤਯਨਾਮ ਦੇ ਅਖੰਡ ਅਜਪਾ ਜਾਪ ਅਤੇ ਨਾਦ-ਗੁੰਜਨ ਦੀ ਸਾਧਨਾ।',
      en: 'Practice of unbroken silent Ajapa Simran and inner resonance of Satyanaam in every breath.',
    },
  },
  {
    id: 'ks-bodh-36',
    chapterNumber: 36,
    title: 'अगम निगम बोध',
    pbTitle: 'ਅਗਮ ਨਿਗਮ ਬੋਧ',
    enTitle: 'Agam Nigam Bodh',
    summary: {
      hi: 'वेद-शास्त्रों (निगम) से भी परे स्थित अगम-अगोचर सत्यलोक के रहस्यों का उद्घाटन।',
      pb: 'ਵੇਦ-ਸ਼ਾਸਤਰਾਂ (ਨਿਗਮ) ਤੋਂ ਵੀ ਪਰੇ ਸਥਿਤ ਅਗਮ-ਅਗੋਚਰ ਸਤਯਲੋਕ ਦੇ ਰਹੱਸਾਂ ਦਾ ਪ੍ਰਗਟਾਵਾ।',
      en: 'Unveiling the mysteries of the inaccessible Satyalok beyond outer scriptures.',
    },
  },
  {
    id: 'ks-bodh-37',
    chapterNumber: 37,
    title: 'सुमिरन बोध - 01',
    pbTitle: 'ਸਿਮਰਨ ਬੋਧ - 01',
    enTitle: 'Sumiran Bodh - 01',
    summary: {
      hi: 'प्रथम चरण — मन की एकाग्रता, भाव-शुद्धि और सत्यनाम सुमिरन के आरंभ की विधि।',
      pb: 'ਪਹਿਲਾ ਚਰਣ — ਮਨ ਦੀ ਇਕਾਗਰਤਾ, ਭਾਵ-ਸ਼ੁੱਧੀ ਅਤੇ ਸਤਯਨਾਮ ਸਿਮਰਨ ਦੇ ਆਰੰਭ ਦੀ ਵਿਧੀ।',
      en: 'First Stage — Method for mental concentration, purity of intention, and initiating Satyanaam Simran.',
    },
  },
  {
    id: 'ks-bodh-38',
    chapterNumber: 38,
    title: 'सुमिरन बोध - 02',
    pbTitle: 'ਸਿਮਰਨ ਬੋਧ - 02',
    enTitle: 'Sumiran Bodh - 02',
    summary: {
      hi: 'द्वितीय चरण — सुमिरन की गहराई, श्वासों से तारतम्य और ध्यान में स्थिरता।',
      pb: 'ਦੂਜਾ ਚਰਣ — ਸਿਮਰਨ ਦੀ ਗਹਿਰਾਈ, ਸੁਆਸਾਂ ਨਾਲ ਤਾਲਮੇਲ ਅਤੇ ਧਿਆਨ ਵਿੱਚ ਸਥਿਰਤਾ।',
      en: 'Second Stage — Deepening Simran, harmonizing with the breath, and steadiness in meditation.',
    },
  },
  {
    id: 'ks-bodh-39',
    chapterNumber: 39,
    title: 'सुमिरन बोध - 03',
    pbTitle: 'ਸਿਮਰਨ ਬੋਧ - 03',
    enTitle: 'Sumiran Bodh - 03',
    summary: {
      hi: 'तृतीय चरण — निरंतर अजपा सुमिरन, सुरति की ऊँची उड़ान और सहज आनंद की प्राप्ति।',
      pb: 'ਤੀਜਾ ਚਰਣ — ਨਿਰੰਤਰ ਅਜਪਾ ਸਿਮਰਨ, ਸੁਰਤਿ ਦੀ ਉੱਚੀ ਉਡਾਣ ਅਤੇ ਸਹਜ ਅਨੰਦ ਦੀ ਪ੍ਰਾਪਤੀ।',
      en: 'Third Stage — Effortless Ajapa Simran, elevated consciousness, and abiding in serene bliss.',
    },
  },
  {
    id: 'ks-bodh-40',
    chapterNumber: 40,
    title: 'कबीर चरित्र बोध',
    pbTitle: 'ਕਬੀਰ ਚਰਿੱਤਰ ਬੋਧ',
    enTitle: 'Kabir Charitra Bodh',
    summary: {
      hi: 'सतगुरु कबीर साहेब के पावन अवतरण, लोक-लीलाओं और मगहर प्रस्थान का गौरवशाली चरित्र।',
      pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦੇ ਪਾਵਨ ਪ੍ਰਕਾਸ਼, ਲੋਕ-ਲੀਲਾਵਾਂ ਅਤੇ ਮਗਹਰ ਪ੍ਰਸਥਾਨ ਦਾ ਗੌਰਵਸ਼ਾਲੀ ਚਰਿੱਤਰ।',
      en: 'Glorious life chronicle of Satguru Kabir Saheb’s manifestation, compassionate deeds, and Maghar departure.',
    },
  },
  {
    id: 'ks-bodh-41',
    chapterNumber: 41,
    title: 'गुरु महात्म्य बोध',
    pbTitle: 'ਗੁਰੂ ਮਹਾਤਮਯ ਬੋਧ',
    enTitle: 'Guru Mahatmya Bodh',
    summary: {
      hi: 'पूर्ण सतगुरु की अनंत महिमा, गुरु-चरणों की सेवा और गुरु कृपा के बिना ज्ञान की अपूर्णता।',
      pb: 'ਪੂਰਨ ਸਤਗੁਰੂ ਦੀ ਅਨੰਤ ਮਹਿਮਾ, ਗੁਰੂ-ਚਰਣਾਂ ਦੀ ਸੇਵਾ ਅਤੇ ਗੁਰੂ ਕਿਰਪਾ ਬਿਨਾਂ ਗਿਆਨ ਦੀ ਅਪੂਰਨਤਾ।',
      en: 'Infinite glory of the Perfect Satguru, humble service, and why wisdom remains incomplete without Guru’s grace.',
    },
  },
  {
    id: 'ks-bodh-42',
    chapterNumber: 42,
    title: 'जीव धर्म बोध',
    pbTitle: 'ਜੀਵ ਧਰਮ ਬੋਧ',
    enTitle: 'Jeev Dharm Bodh',
    summary: {
      hi: 'जीव (आत्मा) के मूल स्वभाव, सांसारिक कर्तव्यों और आत्मकल्याण के अंतिम लक्ष्य का पूर्ण निष्कर्ष।',
      pb: 'ਜੀਵ (ਆਤਮਾ) ਦੇ ਮੂਲ ਸੁਭਾਅ, ਸੰਸਾਰਕ ਫ਼ਰਜ਼ਾਂ ਅਤੇ ਆਤਮ-ਕਲਿਆਣ ਦੇ ਅੰਤਿਮ ਟੀਚੇ ਦਾ ਪੂਰਨ ਨਿਚੋੜ।',
      en: 'Complete culmination defining the soul’s true nature, worldly duties, and ultimate liberation.',
    },
  },
];

const SPECIFIC_BODH_VERSES: Record<string, GranthVerse[]> = {
  // Preserving 100% of existing #1 ज्ञान सागर verses while enriching with Satsang Samvad dialogues
 'ज्ञान सागर': [
    {
      id: 'ks-gyan-sagar-1',
      type: 'sakhi',
      category: 'Prasang',
      prasangPrishthabhumi: {
        hi: 'काशी में धनी धर्मदास साहेब जी ने सतगुरु कबीर साहेब के श्रीचरणों में विनती कर प्रश्न किया कि हे दयालु साहेब, सृष्टि रचना से पूर्व आप कहाँ विराजमान थे और इस संसार में पधारने का आपका पावन उद्देश्य क्या है?',
        pb: 'ਕਾਸ਼ੀ ਵਿੱਚ ਧਨੀ ਧਰਮਦਾਸ ਸਾਹੇਬ ਜੀ ਨੇ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦੇ ਚਰਣਾਂ ਵਿੱਚ ਬੇਨਤੀ ਕਰਕੇ ਪ੍ਰਸ਼ਨ ਕੀਤਾ ਕਿ ਹੇ ਦਿਆਲੂ ਸਾਹੇਬ, ਸ੍ਰਿਸ਼ਟੀ ਤੋਂ ਪਹਿਲਾਂ ਆਪ ਕਿੱਥੇ ਬਿਰਾਜਮਾਨ ਸੀ ਅਤੇ ਇਸ ਸੰਸਾਰ ਵਿੱਚ ਆਉਣ ਦਾ ਪਾਵਨ ਉਦੇਸ਼ ਕੀ ਹੈ?',
        en: 'In Kashi, Dhani Dharmadas Saheb bowed at the lotus feet of Satguru Kabir Saheb and humbly inquired about His eternal origin before creation and His compassionate purpose in this world.',
      },
      dialogues: [
        {
          role: 'seeker',
          speaker: {
            hi: 'धनी धर्मदास साहेब (जिज्ञासा)',
            pb: 'ਧਨੀ ਧਰਮਦਾਸ ਸਾਹੇਬ (ਜਿਗਿਆਸਾ)',
            en: 'Dhani Dharmadas Saheb (Inquiry)',
          },
          text: {
            hi: 'हे समर्थ सतगुरु कबीर साहेब! हम सब जीव अज्ञान के अंधकार में भटक रहे हैं। कृपया हमें बताएं कि सृष्टि से पूर्व आपका अनादि स्वरूप क्या था और आप हम जीवों के उद्धार हेतु क्यों प्रकट हुए?',
            pb: 'ਹੇ ਸਮਰੱਥ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ! ਅਸੀਂ ਸਭ ਜੀਵ ਅਗਿਆਨ ਦੇ ਹਨੇਰੇ ਵਿੱਚ ਭਟਕ ਰਹੇ ਹਾਂ। ਕਿਰਪਾ ਕਰਕੇ ਸਾਨੂੰ ਦੱਸੋ ਕਿ ਸ੍ਰਿਸ਼ਟੀ ਤੋਂ ਪਹਿਲਾਂ ਆਪ ਜੀ ਦਾ ਅਨਾਦਿ ਸਰੂਪ ਕੀ ਸੀ?',
            en: 'O Almighty Satguru Kabir Saheb! We souls are wandering in the darkness of ignorance. Kindly reveal to us Your eternal abode prior to creation and the purpose of Your manifestation.',
          },
        },
        {
          role: 'satguru',
          speaker: {
            hi: 'सतगुरु कबीर साहेब (दिव्य वाणी)',
            pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ (ਦਿਵਯ ਬਾਣੀ)',
            en: 'Satguru Kabir Saheb (Divine Counsel)',
          },
          text: {
            hi: 'हे धर्मदास, सुनो—हम आदि और अंत से परे अचल अमरलोक (सत्यलोक) के वासी हैं। काल के भ्रम और उदासी को मिटाकर भटके हुए हंसों (आत्माओं) को सत्यनाम का प्रकाश देने के लिए ही हम धरा पर प्रकट हुए हैं।',
            pb: 'ਹੇ ਧਰਮਦਾਸ, ਸੁਣੋ—ਅਸੀਂ ਆਦਿ ਅਤੇ ਅੰਤ ਤੋਂ ਪਰੇ ਅਚਲ ਅਮਰਲੋਕ (ਸਤਯਲੋਕ) ਦੇ ਵਾਸੀ ਹਾਂ। ਭਟਕੇ ਹੋਏ ਹੰਸਾਂ ਨੂੰ ਸਤਯਨਾਮ ਦਾ ਪ੍ਰਕਾਸ਼ ਦੇਣ ਲਈ ਹੀ ਅਸੀਂ ਪ੍ਰਗਟ ਹੋਏ ਹਾਂ।',
            en: 'Listen, O Dharmadas—We are eternal dwellers of the imperishable Amar Lok beyond beginning and end. We appeared solely to dispel the sorrow of Kaal and awaken worthy souls with Satyanaam.',
          },
          embeddedVerse: {
            hi: [
 'आदि अंत हम अचल अनादी, अमर लोक के वासी।',
 'हंस उबारन कारन आए, मेटन काल उदासी॥',
            ],
            pb: [
 'ਆਦਿ ਅੰਤ ਹਮ ਅਚਲ ਅਨਾਦੀ, ਅਮਰ ਲੋਕ ਕੇ ਵਾਸੀ।',
 'ਹੰਸ ਉਬਾਰਨ ਕਾਰਨ ਆਏ, ਮੇਟਨ ਕਾਲ ਉਦਾਸੀ॥',
            ],
            en: [
 'From beginning to end We are eternal and unchanging, dwellers of Amar Lok.',
 'We manifested to liberate worthy souls and remove the sorrow of Kaal.',
            ],
          },
        },
      ],
      lines: {
        hi: ['आदि अंत हम अचल अनादी, अमर लोक के वासी।', 'हंस उबारन कारन आए, मेटन काल उदासी॥'],
        pb: ['ਆਦਿ ਅੰਤ ਹਮ ਅਚਲ ਅਨਾਦੀ, ਅਮਰ ਲੋਕ ਕੇ ਵਾਸੀ।', 'ਹੰਸ ਉਬਾਰਨ ਕਾਰਨ ਆਏ, ਮੇਟਨ ਕਾਲ ਉਦਾਸੀ॥'],
        en: ['From beginning to end We are eternal and unchanging, dwellers of Amar Lok.', 'We manifested to liberate worthy souls and remove the sorrow of Kaal.'],
      },
      bhavarth: {
        hi: 'सतगुरु कबीर साहेब धनी धर्मदास साहेब जी से फरमाते हैं कि वे आदि-अंत से रहित सत्यलोक के स्वामी हैं और भटके जीवों को सत्यनाम का बोध देकर काल-चक्र से मुक्त करने हेतु प्रकट हुए हैं।',
        pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਧਨੀ ਧਰਮਦਾਸ ਸਾਹੇਬ ਜੀ ਨੂੰ ਫ਼ਰਮਾਉਂਦੇ ਹਨ ਕਿ ਉਹ ਅਮਰਲੋਕ ਦੇ ਸਵਾਮੀ ਹਨ ਅਤੇ ਜੀਵਾਂ ਨੂੰ ਸਤਯਨਾਮ ਦਾ ਬੋਧ ਦੇ ਕੇ ਮੁਕਤ ਕਰਨ ਲਈ ਪ੍ਰਗਟ ਹੋਏ ਹਨ।',
        en: 'Satguru Kabir Saheb reveals His eternal origin in Amar Lok and His compassionate mission to awaken souls with Satyanaam.',
      },
      saralBhavarth: {
        hi: 'हमें यह स्पष्ट बोध होता है कि सतगुरु कबीर साहेब साधारण देहधारी नहीं, बल्कि सत्यलोक से पधारे करुणामय तारणहार हैं। उनका प्रत्येक वचन हमारे भीतर छिपे अमर आत्मा को जगाने के लिए है।',
        pb: 'ਸਾਨੂੰ ਇਹ ਸਪਸ਼ਟ ਬੋਧ ਹੁੰਦਾ ਹੈ ਕਿ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਸਤਯਲੋਕ ਤੋਂ ਪਧਾਰੇ ਕਰੁਣਾਮਈ ਤਾਰਣਹਾਰ ਹਨ। ਉਨ੍ਹਾਂ ਦਾ ਹਰ ਬਚਨ ਸਾਡੀ ਆਤਮਾ ਨੂੰ ਜਗਾਉਣ ਲਈ ਹੈ।',
        en: 'We realize that Satguru Kabir Saheb comes from the eternal Amar Lok out of boundless compassion to awaken the dormant spirit within us.',
      },
      deepInsight: {
        hi: 'जैसे कोई प्रवासी पक्षी अपने मूल देश को भूलकर पिंजरे में उदास बैठा हो और उसे अपने अनंत आकाश की याद दिलाई जाए, वैसे ही सतगुरु हमें स्मरण कराते हैं कि हम काल-माया के अस्थायी संसार के नहीं, बल्कि अमरलोक के आनंदमय अंश हैं।',
        pb: 'ਜਿਵੇਂ ਕੋਈ ਪੰਛੀ ਪਿੰਜਰੇ ਵਿੱਚ ਉਦਾਸ ਬੈਠਾ ਹੋਵੇ ਅਤੇ ਉਸਨੂੰ ਆਪਣੇ ਅਨੰਤ ਅਕਾਸ਼ ਦੀ ਯਾਦ ਦਿਵਾਈ ਜਾਵੇ, ਤਿਵੇਂ ਸਤਗੁਰੂ ਸਾਨੂੰ ਅਮਰਲੋਕ ਦਾ ਅਸਲ ਘਰ ਚੇਤੇ ਕਰਵਾਉਂਦੇ ਹਨ।',
        en: 'Just as a caged bird reminded of the boundless sky remembers its true home, Satguru awakens us to remember that we belong not to transient anxiety, but to eternal Amar Lok.',
      },
      dailyDiscipline: {
        title: {
          hi: 'आज का जीवन सूत्र: आत्म-परिचय व निर्भय सुमिरन',
          pb: 'ਅੱਜ ਦਾ ਜੀਵਨ ਸੂਤਰ: ਆਤਮ-ਪਛਾਣ ਅਤੇ ਨਿਰਭੈ ਸਿਮਰਨ',
          en: 'Today’s Life Formula: Self-Identity & Fearless Remembrance',
        },
        actionStep: {
          hi: 'आज हम संसार की चिंताओं में उलझने से पहले यह स्मरण रखें कि हम अमरलोक की चेतन आत्मा हैं और दिन के कार्यों के बीच ५ मिनट शांत बैठकर सत्यनाम का सुमिरन करें।',
          pb: 'ਅੱਜ ਅਸੀਂ ਸੰਸਾਰ ਦੀਆਂ ਚਿੰਤਾਵਾਂ ਵਿੱਚ ਉਲਝਣ ਤੋਂ ਪਹਿਲਾਂ ਚੇਤੇ ਰੱਖੀਏ ਕਿ ਅਸੀਂ ਅਮਰਲੋਕ ਦੀ ਚੇਤਨ ਆਤਮਾ ਹਾਂ ਅਤੇ ੫ ਮਿੰਟ ਸ਼ਾਂਤ ਬੈਠ ਕੇ ਸਤਯਨਾਮ ਦਾ ਸਿਮਰਨ ਕਰੀਏ।',
          en: 'Before getting swept into worldly worries today, let us remember our eternal spiritual nature and spend 5 quiet minutes in Satyanaam remembrance.',
        },
      },
      contemplation: {
        hi: 'क्या हम स्वयं को केवल नश्वर शरीर मानकर दुःखी हो रहे हैं, या सतगुरु की वाणी से अपने अमर आत्मा को पहचानने का प्रयास कर रहे हैं?',
        pb: 'ਕੀ ਅਸੀਂ ਆਪਣੇ ਆਪ ਨੂੰ ਕੇਵਲ ਨਾਸ਼ਵਾਨ ਸਰੀਰ ਮੰਨ ਕੇ ਦੁਖੀ ਹੋ ਰਹੇ ਹਾਂ, ਜਾਂ ਸਤਗੁਰੂ ਦੀ ਬਾਣੀ ਰਾਹੀਂ ਆਪਣੀ ਅਮਰ ਆਤਮਾ ਨੂੰ ਪਛਾਣ ਰਹੇ ਹਾਂ?',
        en: 'Are we grieving by identifying solely with the mortal body, or awakening to our immortal soul through the Satguru’s Word?',
      },
      practicalApplication: {
        hi: 'जब भी दिन में मन उदास या भयभीत हो, तब हम तुरंत गहरी श्वास लेकर हृदय में सत्यनाम का उच्चारण करें और सतगुरु के संरक्षण का अनुभव करें।',
        pb: 'ਜਦੋਂ ਵੀ ਦਿਨ ਵਿੱਚ ਮਨ ਉਦਾਸ ਜਾਂ ਡਰਿਆ ਹੋਵੇ, ਤਦ ਅਸੀਂ ਗਹਿਰਾ ਸਾਹ ਲੈ ਕੇ ਹਿਰਦੇ ਵਿੱਚ ਸਤਯਨਾਮ ਦਾ ਸਿਮਰਨ ਕਰੀਏ।',
        en: 'Whenever worry or sadness arises during the day, let us pause, breathe steadily, and anchor our awareness in Satyanaam.',
      },
      samarpanPrayer: {
        hi: 'हे अमरलोक के स्वामी सतगुरु कबीर साहेब! हमें हमारे वास्तविक निज घर का स्मरण कराएं और हमारे हृदय से काल-भ्रम की समस्त उदासी दूर करें।',
        pb: 'ਹੇ ਅਮਰਲੋਕ ਦੇ ਸਵਾਮੀ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ! ਸਾਨੂੰ ਸਾਡੇ ਅਸਲ ਨਿਜ ਘਰ ਦਾ ਚੇਤਾ ਕਰਵਾਓ ਅਤੇ ਸਾਡੇ ਹਿਰਦੇ ਦੀ ਉਦਾਸੀ ਦੂਰ ਕਰੋ।',
        en: 'O Sovereign of Amar Lok, Satguru Kabir Saheb! Remind us of our true eternal home and dispel every shadow of sorrow from our hearts.',
      },
    },
    {
      id: 'ks-gyan-sagar-2',
      type: 'chaupai',
      category: 'Prasang',
      prasangPrishthabhumi: {
        hi: 'धनी धर्मदास साहेब ने पुनः जिज्ञासा की कि इस अपार संसार-सागर में भटका हुआ जीव काल के जाल से सुरक्षित कैसे बच सकता है और पार उतरने का सबसे सरल व अचूक साधन क्या है?',
        pb: 'ਧਨੀ ਧਰਮਦਾਸ ਸਾਹੇਬ ਨੇ ਮੁੜ ਜਿਗਿਆਸਾ ਕੀਤੀ ਕਿ ਇਸ ਭਵਸਾਗਰ ਵਿੱਚ ਭਟਕਿਆ ਜੀਵ ਕਾਲ ਦੇ ਜਾਲ ਤੋਂ ਸੁਰੱਖਿਅਤ ਕਿਵੇਂ ਬਚ ਸਕਦਾ ਹੈ?',
        en: 'Dhani Dharmadas Saheb inquired further how a struggling soul can remain safe from Kaal’s snare and find the surest vessel to cross the worldly ocean.',
      },
      dialogues: [
        {
          role: 'seeker',
          speaker: {
            hi: 'धनी धर्मदास साहेब (जिज्ञासा)',
            pb: 'ਧਨੀ ਧਰਮਦਾਸ ਸਾਹੇਬ (ਜਿਗਿਆਸਾ)',
            en: 'Dhani Dharmadas Saheb (Inquiry)',
          },
          text: {
            hi: 'हे दीनबंधु साहेब! संसार रूपी भवसागर अत्यंत गहरा है और काम, क्रोध, मोह व काल की लहरें हमें घेर लेती हैं। हमारी रक्षा कैसे होगी?',
            pb: 'ਹੇ ਦੀਨਬੰਧੂ ਸਾਹੇਬ! ਸੰਸਾਰ ਰੂਪੀ ਭਵਸਾਗਰ ਬਹੁਤ ਡੂੰਘਾ ਹੈ ਅਤੇ ਕਾਮ, ਕ੍ਰੋਧ, ਮੋਹ ਦੀਆਂ ਲਹਿਰਾਂ ਸਾਨੂੰ ਘੇਰ ਲੈਂਦੀਆਂ ਹਨ। ਸਾਡੀ ਰੱਖਿਆ ਕਿਵੇਂ ਹੋਵੇਗੀ?',
            en: 'O Compassionate Saheb! The ocean of existence is vast and waves of desire, anger, and delusion overwhelm us. How can we be protected?',
          },
        },
        {
          role: 'satguru',
          speaker: {
            hi: 'सतगुरु कबीर साहेब (दिव्य वाणी)',
            pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ (ਦਿਵਯ ਬਾਣੀ)',
            en: 'Satguru Kabir Saheb (Divine Counsel)',
          },
          text: {
            hi: 'हे धर्मदास! जो जिज्ञासु हंस पूर्ण सतगुरु की शरण में आकर श्रद्धा से उनकी वाणी सुनता है और ‘सत्यनाम’ रूपी दृढ़ नौका को थाम लेता है, उसे काल कभी ग्रास नहीं बना सकता।',
            pb: 'ਹੇ ਧਰਮਦਾਸ! ਜੋ ਜਿਗਿਆਸੂ ਹੰਸ ਪੂਰਨ ਸਤਗੁਰੂ ਦੀ ਸ਼ਰਣ ਵਿੱਚ ਆ ਕੇ ਸ਼ਰਧਾ ਨਾਲ ਬਾਣੀ ਸੁਣਦਾ ਹੈ ਅਤੇ ‘ਸਤਯਨਾਮ’ ਦੀ ਬੇੜੀ ਫੜ ਲੈਂਦਾ ਹੈ, ਉਸਨੂੰ ਕਾਲ ਕਦੇ ਨਹੀਂ ਖਾ ਸਕਦਾ।',
            en: 'O Dharmadas! The sincere soul who takes refuge with the Perfect Satguru and holds firmly to the boat of Satyanaam is never consumed by Kaal and crosses safely.',
          },
          embeddedVerse: {
            hi: [
 'सतगुरु शरण जो हंस सुनावै, ताको काल कबहुँ नहिं खावै।',
 'सत्यनाम नौका गहि लेई, भवसागर से पार उतारि देई॥',
            ],
            pb: [
 'ਸਤਗੁਰੂ ਸ਼ਰਣ ਜੋ ਹੰਸ ਸੁਣਾਵੈ, ਤਾਕੋ ਕਾਲ ਕਬਹੂੰ ਨਹਿਂ ਖਾਵੈ।',
 'ਸਤਯਨਾਮ ਨੌਕਾ ਗਹਿ ਲੇਈ, ਭਵਸਾਗਰ ਸੇ ਪਾਰ ਉਤਾਰਿ ਦੇਈ॥',
            ],
            en: [
 'The soul that listens in the Satguru’s sanctuary is never devoured by Kaal.',
 'Grasping the boat of Satyanaam ferries the seeker safely across the worldly ocean.',
            ],
          },
        },
      ],
      lines: {
        hi: ['सतगुरु शरण जो हंस सुनावै, ताको काल कबहुँ नहिं खावै।', 'सत्यनाम नौका गहि लेई, भवसागर से पार उतारि देई॥'],
        pb: ['ਸਤਗੁਰੂ ਸ਼ਰਣ ਜੋ ਹੰਸ ਸੁਣਾਵੈ, ਤਾਕੋ ਕਾਲ ਕਬਹੂੰ ਨਹਿਂ ਖਾਵੈ।', 'ਸਤਯਨਾਮ ਨੌਕਾ ਗਹਿ ਲੇਈ, ਭਵਸਾਗਰ ਸੇ ਪਾਰ ਉਤਾਰਿ ਦੇਈ॥'],
        en: ['The soul that listens in the Satguru’s sanctuary is never devoured by Kaal.', 'Grasping the boat of Satyanaam ferries the seeker safely across the worldly ocean.'],
      },
      bhavarth: {
        hi: 'पूर्ण सतगुरु की शरण और सत्यनाम रूपी नौका का आधार लेने से जीव जन्म-मरण के भवसागर से पार उतरकर अमर लोक को प्राप्त होता है।',
        pb: 'ਪੂਰਨ ਸਤਗੁਰੂ ਦੀ ਸ਼ਰਣ ਅਤੇ ਸਤਯਨਾਮ ਦੀ ਬੇੜੀ ਦਾ ਆਸਰਾ ਲੈਣ ਨਾਲ ਜੀਵ ਭਵਸਾਗਰ ਤੋਂ ਪਾਰ ਉਤਰ ਜਾਂਦਾ ਹੈ।',
        en: 'Taking refuge in the True Master and holding fast to Satyanaam carries the soul across the sea of rebirth.',
      },
      saralBhavarth: {
        hi: 'जैसे उफनती नदी को पार करने के लिए केवल तैरने का अहंकार काफी नहीं, बल्कि एक मज़बूत नाव और कुशल नाविक की आवश्यकता होती है—वैसे ही भवसागर से पार जाने के लिए हमें सतगुरु की शरण और सत्यनाम रूपी नाव का आश्रय लेना चाहिए।',
        pb: 'ਜਿਵੇਂ ਭਰੀ ਨਦੀ ਪਾਰ ਕਰਨ ਲਈ ਮਜ਼ਬੂਤ ਬੇੜੀ ਤੇ ਮਲਾਹ ਦੀ ਲੋੜ ਹੁੰਦੀ ਹੈ, ਤਿਵੇਂ ਭਵਸਾਗਰ ਤੋਂ ਪਾਰ ਜਾਣ ਲਈ ਸਤਗੁਰੂ ਦੀ ਸ਼ਰਣ ਅਤੇ ਸਤਯਨਾਮ ਦੀ ਬੇੜੀ ਹੀ ਸਹਾਰਾ ਹੈ।',
        en: 'Just as crossing a turbulent river requires a sturdy boat and skilled navigator, crossing the ocean of worldly confusion requires the Satguru’s shelter and the vessel of Satyanaam.',
      },
      deepInsight: {
        hi: 'व्यावहारिक जीवन में जब भारी संकट या निर्णय की दुविधा आती है, तब अहंकार हमें डगमगा देता है। किंतु यदि हम सतगुरु-वचनों पर अडिग विश्वास और सत्यनाम की मर्यादा में रहें, तो कठिन परिस्थितियाँ भी हमारा कुछ नहीं बिगाड़ पातीं।',
        pb: 'ਜਦੋਂ ਜੀਵਨ ਵਿੱਚ ਭਾਰੀ ਸੰਕਟ ਆਉਂਦੇ ਹਨ, ਤਦ ਹੰਕਾਰ ਡਗਮਗਾ ਦਿੰਦਾ ਹੈ; ਪਰ ਸਤਗੁਰੂ-ਬਚਨਾਂ ਉੱਤੇ ਅਟੱਲ ਭਰੋਸਾ ਸਾਨੂੰ ਸੁਰੱਖਿਅਤ ਰੱਖਦਾ ਹੈ।',
        en: 'In difficult moments of life, pride causes panic, whereas steady faith in the Satguru’s guidance keeps our inner vessel steady through any storm.',
      },
      dailyDiscipline: {
        title: {
          hi: 'आज का जीवन सूत्र: सत्यनाम नौका का दृढ़ आश्रय',
          pb: 'ਅੱਜ ਦਾ ਜੀਵਨ ਸੂਤਰ: ਸਤਯਨਾਮ ਬੇੜੀ ਦਾ ਅਟੱਲ ਆਸਰਾ',
          en: 'Today’s Life Formula: Holding Fast to Satyanaam',
        },
        actionStep: {
          hi: 'आज हम अपने हर छोटे-बड़े कार्य का आरंभ और अंत "सत्यनाम साहेब" के श्रद्धापूर्ण स्मरण से करें तथा किसी भी निंदा या क्रोध के प्रसंग में शांत रहें।',
          pb: 'ਅੱਜ ਅਸੀਂ ਆਪਣੇ ਹਰ ਕੰਮ ਦੀ ਸ਼ੁਰੂਆਤ ਅਤੇ ਅੰਤ "ਸਤਯਨਾਮ ਸਾਹੇਬ" ਦੇ ਸਿਮਰਨ ਨਾਲ ਕਰੀਏ ਅਤੇ ਨਿੰਦਾ ਜਾਂ ਕ੍ਰੋਧ ਤੋਂ ਦੂਰ ਰਹੀਏ।',
          en: 'Let us begin and conclude every task today with quiet remembrance of "Satyanaam Saheb" and respond calmly rather than reacting in anger.',
        },
      },
      contemplation: {
        hi: 'क्या हमने अपने मन रूपी यात्री को सत्यनाम की नाव में बिठाया है, या हम अभी भी अहंकार के सहारे तैरने का प्रयास कर रहे हैं?',
        pb: 'ਕੀ ਅਸੀਂ ਆਪਣੇ ਮਨ ਨੂੰ ਸਤਯਨਾਮ ਦੀ ਬੇੜੀ ਵਿੱਚ ਬਿਠਾਇਆ ਹੈ, ਜਾਂ ਹੰਕਾਰ ਦੇ ਸਹਾਰੇ ਤੈਰਨ ਦੀ ਕੋਸ਼ਿਸ਼ ਕਰ ਰਹੇ ਹਾਂ?',
        en: 'Have we boarded the vessel of Satyanaam, or are we still trying to swim across life’s ocean on fragile ego?',
      },
      practicalApplication: {
        hi: 'प्रतिदिन कम से कम एक पावन साखी या कबीर सागर संवाद का स्वाध्याय कर हम उसे अपने आचरण में उतारने का संकल्प लें।',
        pb: 'ਰੋਜ਼ਾਨਾ ਘੱਟੋ-ਘੱਟ ਇੱਕ ਪਾਵਨ ਸੰਵਾਦ ਦਾ ਸਵਾਧਿਆਇ ਕਰਕੇ ਉਸਨੂੰ ਆਪਣੇ ਜੀਵਨ ਵਿੱਚ ਅਪਣਾਉਣ ਦਾ ਸੰਕਲਪ ਲਈਏ।',
        en: 'Resolve to study at least one sacred dialogue daily and apply one practical lesson directly to our conduct.',
      },
      samarpanPrayer: {
        hi: 'हे सतगुरु कबीर साहेब! हमें सदा अपनी पावन शरण में रखें और सत्यनाम रूपी नौका से हमारे जीवन को भवसागर से पार लगाएं।',
        pb: 'ਹੇ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ! ਸਾਨੂੰ ਸਦਾ ਆਪਣੀ ਪਾਵਨ ਸ਼ਰਣ ਵਿੱਚ ਰੱਖੋ ਅਤੇ ਸਤਯਨਾਮ ਦੀ ਬੇੜੀ ਨਾਲ ਪਾਰ ਲਗਾਓ।',
        en: 'O Satguru Kabir Saheb! Keep us ever within Your sacred sanctuary and ferry us safely across with the boat of Satyanaam.',
      },
    },
  ],
 'अनुराग सागर': [
    {
      id: 'ks-anurag-sagar-1',
      type: 'sakhi',
      category: 'Prasang',
      prasangPrishthabhumi: {
        hi: 'अनुराग सागर के आरंभ में धनी धर्मदास साहेब ने सतगुरु कबीर साहेब से सृष्टि की रचना, अक्षर पुरुष, निरंजन और त्रिदेवों के वास्तविक क्रम का भेद पूछा।',
        pb: 'ਅਨੁਰਾਗ ਸਾਗਰ ਦੇ ਆਰੰਭ ਵਿੱਚ ਧਨੀ ਧਰਮਦਾਸ ਸਾਹੇਬ ਨੇ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਤੋਂ ਸ੍ਰਿਸ਼ਟੀ ਰਚਨਾ ਅਤੇ ਤ੍ਰਿਦੇਵਾਂ ਦਾ ਭੇਦ ਪੁੱਛਿਆ।',
        en: 'At the opening of Anurag Sagar, Dhani Dharmadas Saheb asked Satguru Kabir Saheb to clarify the hierarchy of cosmic creation.',
      },
      dialogues: [
        {
          role: 'seeker',
          speaker: {
            hi: 'धनी धर्मदास साहेब (जिज्ञासा)',
            pb: 'ਧਨੀ ਧਰਮਦਾਸ ਸਾਹੇਬ (ਜਿਗਿਆਸਾ)',
            en: 'Dhani Dharmadas Saheb (Inquiry)',
          },
          text: {
            hi: 'हे साहेब! यह संपूर्ण जगत किस वृक्ष की भाँति फैला हुआ है और इसके मूल में कौन विराजमान है? हमें यह सृष्टि-रहस्य समझाइए।',
            pb: 'ਹੇ ਸਾਹੇਬ! ਇਹ ਸੰਸਾਰ ਕਿਸ ਰੁੱਖ ਵਾਂਗ ਫੈਲਿਆ ਹੋਇਆ ਹੈ ਅਤੇ ਇਸਦੀ ਜੜ੍ਹ ਵਿੱਚ ਕੌਣ ਬਿਰਾਜਮਾਨ ਹੈ?',
            en: 'O Saheb! How is this vast universe structured like a tree, and who abides at its primordial root?',
          },
        },
        {
          role: 'satguru',
          speaker: {
            hi: 'सतगुरु कबीर साहेब (दिव्य वाणी)',
            pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ (ਦਿਵਯ ਬਾਣੀ)',
            en: 'Satguru Kabir Saheb (Divine Counsel)',
          },
          text: {
            hi: 'हे धर्मदास! अक्षर पुरुष एक महान वृक्ष के समान हैं, निरंजन उसकी मुख्य डाल है, ब्रह्मा-विष्णु-महेश तीन शाखाएँ हैं और यह संपूर्ण संसार पत्तों के समान अस्थायी है। मूल सत्यपुरुष इससे भी परे अचल हैं।',
            pb: 'ਹੇ ਧਰਮਦਾਸ! ਅਕਸ਼ਰ ਪੁਰੁਸ਼ ਇੱਕ ਰੁੱਖ ਸਮਾਨ ਹਨ, ਨਿਰੰਜਨ ਉਸਦੀ ਡਾਲ, ਤਿੰਨ ਦੇਵ ਸ਼ਾਖਾਵਾਂ ਅਤੇ ਸੰਸਾਰ ਪੱਤਿਆਂ ਵਾਂਗ ਅਸਥਾਈ ਹੈ।',
            en: 'O Dharmadas! Akshar Purush is like a great tree, Niranjan its main bough, the three deities are branches, and the universe consists of passing leaves—while the Root Satyapurush transcends all.',
          },
          embeddedVerse: {
            hi: [
 'अक्षर पुरुष एक पेड़ है, निरंजन वाकी डार।',
 'तीनों देवा शाखा हैं, पात रूप संसार॥',
            ],
            pb: [
 'ਅਕਸ਼ਰ ਪੁਰੁਸ਼ ਏਕ ਪੇੜ ਹੈ, ਨਿਰੰਜਨ ਵਾਕੀ ਡਾਰ।',
 'ਤੀਨੋਂ ਦੇਵਾ ਸਾਖਾ ਹੈਂ, ਪਾਤ ਰੂਪ ਸੰਸਾਰ॥',
            ],
            en: [
 'Akshar Purush is like a great tree, and Niranjan is its branch.',
 'The three deities are sub-branches, and the entire universe is like passing leaves.',
            ],
          },
        },
      ],
      lines: {
        hi: ['अक्षर पुरुष एक पेड़ है, निरंजन वाकी डार।', 'तीनों देवा शाखा हैं, पात रूप संसार॥'],
        pb: ['ਅਕਸ਼ਰ ਪੁਰੁਸ਼ ਏਕ ਪੇੜ ਹੈ, ਨਿਰੰਜਨ ਵਾਕੀ ਡਾਰ।', 'ਤੀਨੋਂ ਦੇਵਾ ਸਾਖਾ ਹੈਂ, ਪਾਤ ਰੂਪ ਸੰਸਾਰ॥'],
        en: ['Akshar Purush is like a great tree, and Niranjan is its branch.', 'The three deities are sub-branches, and the entire universe is like passing leaves.'],
      },
      bhavarth: {
        hi: 'अनुराग सागर में सतगुरु कबीर साहेब धनी धर्मदास साहेब जी को सृष्टि की संरचना स्पष्ट करते हैं कि काल-माया का विस्तार अस्थायी पत्तों जैसा है, अतः हमें मूल सत्यपुरुष और सत्यनाम की खोज करनी चाहिए।',
        pb: 'ਅਨੁਰਾਗ ਸਾਗਰ ਵਿੱਚ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਧਨੀ ਧਰਮਦਾਸ ਸਾਹੇਬ ਜੀ ਨੂੰ ਸ੍ਰਿਸ਼ਟੀ ਦਾ ਭੇਦ ਦੱਸਦੇ ਹਨ ਕਿ ਸੰਸਾਰ ਪੱਤਿਆਂ ਵਾਂਗ ਅਸਥਾਈ ਹੈ।',
        en: 'In Anurag Sagar, Satguru Kabir unveils cosmic creation to Dhani Dharmadas Saheb: outer forms are transient leaves while the Root Supreme Truth endures eternally.',
      },
      saralBhavarth: {
        hi: 'जिस प्रकार वृक्ष की डालियाँ और पत्ते बदलते व झड़ते रहते हैं, किंतु जड़ में ही जीवन का आधार होता है, उसी प्रकार हमें भी बाहरी नाशवान विस्तार में न उलझकर सृष्टि के मूल सत्यपुरुष और सत्यनाम से जुड़ना चाहिए।',
        pb: 'ਜਿਵੇਂ ਰੁੱਖ ਦੇ ਪੱਤੇ ਝੜਦੇ ਰਹਿੰਦੇ ਹਨ ਪਰ ਜੜ੍ਹ ਵਿੱਚ ਹੀ ਜੀਵਨ ਹੁੰਦਾ ਹੈ, ਤਿਵੇਂ ਸਾਨੂੰ ਵੀ ਮੂਲ ਸਤਯਪੁਰੁਸ਼ ਤੇ ਸਤਯਨਾਮ ਨਾਲ ਜੁੜਨਾ ਚਾਹੀਦਾ ਹੈ।',
        en: 'Just as leaves fall each season while life flows from the hidden root, we must look beyond outer temporary appearances and connect with the Root Truth—Satyanaam.',
      },
      deepInsight: {
        hi: 'दृष्टांत: माली यदि केवल सूखे पत्तों पर पानी छिड़के और जड़ को भूल जाए तो वृक्ष नहीं बचता; पर जड़ को सींचने से पूरा वृक्ष हरा-भरा हो जाता है। ठीक वैसे ही एक सत्यनाम रूपी जड़ को सींचने से हमारा समस्त जीवन संवर जाता है।',
        pb: 'ਦ੍ਰਿਸ਼ਟਾਂਤ: ਜੜ੍ਹ ਨੂੰ ਸਿੰਜਣ ਨਾਲ ਸਾਰਾ ਰੁੱਖ ਹਰਾ-ਭਰਾ ਹੋ ਜਾਂਦਾ ਹੈ; ਤਿਵੇਂ ਇੱਕ ਸਤਯਨਾਮ ਦੀ ਭਗਤੀ ਨਾਲ ਸਾਡਾ ਸਮੁੱਚਾ ਜੀਵਨ ਸਫਲ ਹੋ ਜਾਂਦਾ ਹੈ।',
        en: 'Example: Watering only the leaves leaves the tree parched, whereas nourishing the root revives every branch. Devotion to One Satyanaam nourishes every aspect of our life.',
      },
      dailyDiscipline: {
        title: {
          hi: 'आज का जीवन सूत्र: मूल को सींचें, शाखाओं में न उलझें',
          pb: 'ਅੱਜ ਦਾ ਜੀਵਨ ਸੂਤਰ: ਜੜ੍ਹ ਨੂੰ ਸਿੰਜੋ, ਟਾਹਣੀਆਂ ਵਿੱਚ ਨਾ ਉਲਝੋ',
          en: 'Today’s Life Formula: Nourish the Root',
        },
        actionStep: {
          hi: 'आज हम व्यर्थ के बाहरी विवादों व दिखावे से बचकर केवल एक सत्यनाम के स्मरण और सात्विक सेवा में अपना मन लगाएं।',
          pb: 'ਅੱਜ ਅਸੀਂ ਵਿਅਰਥ ਦੇ ਬਾਹਰੀ ਵਿਵਾਦਾਂ ਤੋਂ ਬਚ ਕੇ ਕੇਵਲ ਇੱਕ ਸਤਯਨਾਮ ਦੇ ਸਿਮਰਨ ਤੇ ਸੇਵਾ ਵਿੱਚ ਮਨ ਲਗਾਈਏ।',
          en: 'Avoid fruitless outer debates today and invest our energy in quiet remembrance of One Satyanaam and compassionate service.',
        },
      },
    },
    {
      id: 'ks-anurag-sagar-2',
      type: 'chaupai',
      category: 'Prasang',
      prasangPrishthabhumi: {
        hi: 'सृष्टि के रहस्य को सुनकर धनी धर्मदास साहेब ने पूछा कि बिना कर्मकांड के केवल किस एक आधार से जीव का अंतिम कल्याण संभव है?',
        pb: 'ਸ੍ਰਿਸ਼ਟੀ ਦਾ ਭੇਦ ਸੁਣ ਕੇ ਧਨੀ ਧਰਮਦਾਸ ਸਾਹੇਬ ਨੇ ਪੁੱਛਿਆ ਕਿ ਕਿਸ ਇੱਕ ਆਧਾਰ ਨਾਲ ਜੀਵ ਦਾ ਅੰਤਿਮ ਕਲਿਆਣ ਸੰਭਵ ਹੈ?',
        en: 'Hearing the cosmic order, Dhani Dharmadas Saheb asked what sole anchor guarantees true liberation.',
      },
      dialogues: [
        {
          role: 'seeker',
          speaker: {
            hi: 'धनी धर्मदास साहेब (जिज्ञासा)',
            pb: 'ਧਨੀ ਧਰਮਦਾਸ ਸਾਹੇਬ (ਜਿਗਿਆਸਾ)',
            en: 'Dhani Dharmadas Saheb (Inquiry)',
          },
          text: {
            hi: 'हे सतगुरु देव! जब समस्त सांसारिक रूप पत्तों की तरह क्षणभंगुर हैं, तो हम किस अविनाशी आधार को पकड़ें जिससे हमारा जन्म-मरण मिट जाए?',
            pb: 'ਹੇ ਸਤਗੁਰੂ ਦੇਵ! ਜਦੋਂ ਸਭ ਸੰਸਾਰਕ ਰੂਪ ਨਾਸ਼ਵਾਨ ਹਨ, ਤਾਂ ਅਸੀਂ ਕਿਸ ਅਵਿਨਾਸ਼ੀ ਆਧਾਰ ਨੂੰ ਫੜੀਏ?',
            en: 'O Satguru Dev! When all outer forms are fleeting, what imperishable anchor should we hold onto for eternal liberation?',
          },
        },
        {
          role: 'satguru',
          speaker: {
            hi: 'सतगुरु कबीर साहेब (दिव्य वाणी)',
            pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ (ਦਿਵਯ ਬਾਣੀ)',
            en: 'Satguru Kabir Saheb (Divine Counsel)',
          },
          text: {
            hi: 'हे धर्मदास, हमारे इन वचनों को प्रमाण मानो—सत्यनाम के बिना किसी भी प्रकार से जीव का कल्याण नहीं होता। जो हंस सत्यनाम को हृदय में धारण कर लेता है, वही भवजल से पार उतरता है।',
            pb: 'ਹੇ ਧਰਮਦਾਸ, ਸਾਡੇ ਬਚਨਾਂ ਨੂੰ ਪ੍ਰਮਾਣ ਮੰਨੋ—ਸਤਯਨਾਮ ਦੇ ਬਿਨਾਂ ਕਲਿਆਣ ਨਹੀਂ ਹੁੰਦਾ। ਜੋ ਹੰਸ ਸਤਯਨਾਮ ਹਿਰਦੇ ਵਿੱਚ ਧਾਰਨ ਕਰਦਾ ਹੈ, ਉਹੀ ਪਾਰ ਉਤਰਦਾ ਹੈ।',
            en: 'Accept Our word as eternal testimony, O Dharmadas: without Satyanaam there is no liberation. Only the soul enshrining Satyanaam within crosses the ocean of existence.',
          },
          embeddedVerse: {
            hi: [
 'सुनो धर्मदास मम बचन प्रमाना, बिन सत्यनाम नहीं कल्याणा।',
 'सत्यनाम जो हिरदै धारी, सो हंस उतरे भव जल पारी॥',
            ],
            pb: [
 'ਸੁਣੋ ਧਰਮਦਾਸ ਮਮ ਬਚਨ ਪ੍ਰਮਾਣਾ, ਬਿਨ ਸਤਯਨਾਮ ਨਹੀਂ ਕਲਿਆਣਾ।',
 'ਸਤਯਨਾਮ ਜੋ ਹਿਰਦੈ ਧਾਰੀ, ਸੋ ਹੰਸ ਉਤਰੇ ਭਵ ਜਲ ਪਾਰੀ॥',
            ],
            en: [
 'Listen, O Dharmadas, to My eternal testimony: without Satyanaam there is no liberation.',
 'Whichever soul enshrines Satyanaam within the heart crosses the ocean of existence.',
            ],
          },
        },
      ],
      lines: {
        hi: ['सुनो धर्मदास मम बचन प्रमाना, बिन सत्यनाम नहीं कल्याणा।', 'सत्यनाम जो हिरदै धारी, सो हंस उतरे भव जल पारी॥'],
        pb: ['ਸੁਣੋ ਧਰਮਦਾਸ ਮਮ ਬਚਨ ਪ੍ਰਮਾਣਾ, ਬਿਨ ਸਤਯਨਾਮ ਨਹੀਂ ਕਲਿਆਣਾ।', 'ਸਤਯਨਾਮ ਜੋ ਹਿਰਦੈ ਧਾਰੀ, ਸੋ ਹੰਸ ਉਤਰੇ ਭਵ ਜਲ ਪਾਰੀ॥'],
        en: ['Listen, O Dharmadas, to My eternal testimony: without Satyanaam there is no liberation.', 'Whichever soul enshrines Satyanaam within the heart crosses the ocean of existence.'],
      },
      bhavarth: {
        hi: 'सतगुरु कबीर साहेब धनी धर्मदास साहेब जी से कहते हैं कि सत्यनाम की अविरल साधना के बिना जीव का वास्तविक कल्याण और अमरलोक गमन संभव नहीं है।',
        pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਧਨੀ ਧਰਮਦਾਸ ਸਾਹੇਬ ਜੀ ਨੂੰ ਉਪਦੇਸ਼ ਦਿੰਦੇ ਹਨ ਕਿ ਸਤਯਨਾਮ ਦੇ ਬਿਨਾਂ ਜੀਵ ਦਾ ਅਸਲ ਕਲਿਆਣ ਸੰਭਵ ਨਹੀਂ।',
        en: 'Satguru Kabir teaches Dhani Dharmadas Saheb that inner remembrance of Satyanaam is the indispensable bridge to Amar Lok.',
      },
      saralBhavarth: {
        hi: 'ऊपरी वाणी से केवल दोहराना काफी नहीं, बल्कि जब हम सत्यनाम को प्रेम व निष्ठा के साथ अपने हृदय में धारण करते हैं, तभी हमारा आंतरिक जीवन निर्मल और मुक्त होता है।',
        pb: 'ਕੇਵਲ ਜ਼ੁਬਾਨ ਨਾਲ ਕਹਿਣਾ ਕਾਫ਼ੀ ਨਹੀਂ, ਸਗੋਂ ਪ੍ਰੇਮ ਨਾਲ ਸਤਯਨਾਮ ਨੂੰ ਹਿਰਦੇ ਵਿੱਚ ਵਸਾਉਣ ਨਾਲ ਹੀ ਜੀਵਨ ਨਿਰਮਲ ਤੇ ਮੁਕਤ ਹੁੰਦਾ ਹੈ।',
        en: 'True transformation occurs not through lip-service, but when we enshrine Satyanaam lovingly within our own heart.',
      },
      dailyDiscipline: {
        title: {
          hi: 'आज का जीवन सूत्र: हृदय में सत्यनाम की स्थापना',
          pb: 'ਅੱਜ ਦਾ ਜੀਵਨ ਸੂਤਰ: ਹਿਰਦੇ ਵਿੱਚ ਸਤਯਨਾਮ ਦੀ ਸਥਾਪਨਾ',
          en: 'Today’s Life Formula: Enshrining Satyanaam Within',
        },
        actionStep: {
          hi: 'आज हम मौन रहकर मन के भीतर १०८ बार बिना होंठ हिलाए हृदय से सत्यनाम का शांत सुमिरन करें।',
          pb: 'ਅੱਜ ਅਸੀਂ ਮੌਨ ਰਹਿ ਕੇ ਮਨ ਦੇ ਅੰਦਰ ੧੦੮ ਵਾਰ ਬੁੱਲ੍ਹ ਹਿਲਾਏ ਬਿਨਾਂ ਹਿਰਦੇ ਤੋਂ ਸਤਯਨਾਮ ਦਾ ਸਿਮਰਨ ਕਰੀਏ।',
          en: 'Practice 108 silent inward repetitions of Satyanaam from the heart today without moving the lips.',
        },
      },
    },
  ],
 'अमरमूल': [
    {
      id: 'ks-amarmool-1',
      type: 'sakhi',
      category: 'Prasang',
      prasangPrishthabhumi: {
        hi: 'अमरमूल ग्रंथ में धनी धर्मदास साहेब ने मुक्ति के अटल मूल और अखंड पान-प्रसादी के सार का प्रश्न किया।',
        pb: 'ਅਮਰਮੂਲ ਗ੍ਰੰਥ ਵਿੱਚ ਧਨੀ ਧਰਮਦਾਸ ਸਾਹੇਬ ਨੇ ਮੁਕਤੀ ਦੀ ਅਟੱਲ ਜੜ੍ਹ (ਅਮਰਮੂਲ) ਬਾਰੇ ਪ੍ਰਸ਼ਨ ਕੀਤਾ।',
        en: 'In Amarmool, Dhani Dharmadas Saheb asked about the imperishable root of spiritual freedom.',
      },
      dialogues: [
        {
          role: 'seeker',
          speaker: {
            hi: 'धनी धर्मदास साहेब (जिज्ञासा)',
            pb: 'ਧਨੀ ਧਰਮਦਾਸ ਸਾਹੇਬ (ਜਿਗਿਆਸਾ)',
            en: 'Dhani Dharmadas Saheb (Inquiry)',
          },
          text: {
            hi: 'हे साहेब! अनेक साधनाओं और ग्रंथों का अटल अमर मूल क्या है, जिसे पकड़कर हमारे समस्त भ्रम के बंधन टूट जाएं?',
            pb: 'ਹੇ ਸਾਹੇਬ! ਸਾਰੀਆਂ ਸਾਧਨਾਵਾਂ ਦੀ ਅਟੱਲ ਅਮਰ ਜੜ੍ਹ ਕੀ ਹੈ, ਜਿਸ ਨਾਲ ਸਾਡੇ ਭਰਮ ਦੇ ਬੰਧਨ ਟੁੱਟ ਜਾਣ?',
            en: 'O Saheb! What is the immortal root of all spiritual wisdom that severs every net of delusion?',
          },
        },
        {
          role: 'satguru',
          speaker: {
            hi: 'सतगुरु कबीर साहेब (दिव्य वाणी)',
            pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ (ਦਿਵਯ ਬਾਣੀ)',
            en: 'Satguru Kabir Saheb (Divine Counsel)',
          },
          text: {
            hi: 'हे धर्मदास! सत्यनाम ही समस्त आध्यात्मिक जीवन का अमर मूल और निज सार है। इसका बारंबार सुमिरन करने से माया के सारे जाल कट जाते हैं और विशाल अमरलोक की प्राप्ति होती है।',
            pb: 'ਹੇ ਧਰਮਦਾਸ! ਸਤਯਨਾਮ ਹੀ ਅਧਿਆਤਮਕ ਜੀਵਨ ਦੀ ਅਮਰ ਜੜ੍ਹ ਤੇ ਨਿਜ ਸਾਰ ਹੈ। ਇਸਦੇ ਬਾਰੰਬਾਰ ਸਿਮਰਨ ਨਾਲ ਅਮਰ ਪਦ ਪ੍ਰਾਪਤ ਹੁੰਦਾ ਹੈ।',
            en: 'O Dharmadas! Satyanaam alone is the immortal root and core essence. Ceaseless remembrance dissolves every illusion and opens the boundless Abode of Immortality.',
          },
          embeddedVerse: {
            hi: [
 'अमर मूल सत्यनाम निज सार, ताको सुमिरै बारम्बार।',
 'छूटै भ्रम बंधन सब जाला, मिले अमर पद लोक विशाला॥',
            ],
            pb: [
 'ਅਮਰ ਮੂਲ ਸਤਯਨਾਮ ਨਿਜ ਸਾਰ, ਤਾਕੋ ਸਿਮਰੈ ਬਾਰੰਬਾਰ।',
 'ਛੂਟੈ ਭ੍ਰਮ ਬੰਧਨ ਸਭ ਜਾਲਾ, ਮਿਲੇ ਅਮਰ ਪਦ ਲੋਕ ਵਿਸ਼ਾਲਾ॥',
            ],
            en: [
 'The Immortal Root is the essence of Satyanaam—remember it ceaselessly.',
 'Every net of delusion dissolves, and the soul attains the boundless Immortal Abode.',
            ],
          },
        },
      ],
      lines: {
        hi: ['अमर मूल सत्यनाम निज सार, ताको सुमिरै बारम्बार।', 'छूटै भ्रम बंधन सब जाला, मिले अमर पद लोक विशाला॥'],
        pb: ['ਅਮਰ ਮੂਲ ਸਤਯਨਾਮ ਨਿਜ ਸਾਰ, ਤਾਕੋ ਸਿਮਰੈ ਬਾਰੰਬਾਰ।', 'ਛੂਟੈ ਭ੍ਰਮ ਬੰਧਨ ਸਭ ਜਾਲਾ, ਮਿਲੇ ਅਮਰ ਪਦ ਲੋਕ ਵਿਸ਼ਾਲਾ॥'],
        en: ['The Immortal Root is the essence of Satyanaam—remember it ceaselessly.', 'Every net of delusion dissolves, and the soul attains the boundless Immortal Abode.'],
      },
      bhavarth: {
        hi: 'अमरमूल ग्रन्थ में धनी धर्मदास साहेब जी को बताया गया है कि समस्त वेद-शास्त्रों का अटल मूल केवल सत्यनाम है; इसके निश्छल सुमिरन से माया के सारे बंधन टूट जाते हैं।',
        pb: 'ਅਮਰਮੂਲ ਗ੍ਰੰਥ ਵਿੱਚ ਧਨੀ ਧਰਮਦਾਸ ਸਾਹੇਬ ਜੀ ਨੂੰ ਦੱਸਿਆ ਗਿਆ ਹੈ ਕਿ ਸਭ ਦਾ ਅਟੱਲ ਮੂਲ ਕੇਵਲ ਸਤਯਨਾਮ ਹੈ।',
        en: 'Amarmool affirms to Dhani Dharmadas Saheb that Satyanaam is the immortal root of liberation, dissolving all illusion.',
      },
      saralBhavarth: {
        hi: 'सत्यनाम कोई साधारण शब्द नहीं, बल्कि हमारे अस्तित्व की अमर जड़ है। जैसे बार-बार सींचने से पौधा विशाल वृक्ष बनता है, वैसे ही निरंतर सुमिरन से हमारा मन सब भ्रमों से मुक्त हो जाता है।',
        pb: 'ਸਤਯਨਾਮ ਸਾਡੀ ਹੋਂਦ ਦੀ ਅਮਰ ਜੜ੍ਹ ਹੈ; ਲਗਾਤਾਰ ਸਿਮਰਨ ਨਾਲ ਸਾਡਾ ਮਨ ਸਾਰੇ ਭਰਮਾਂ ਤੋਂ ਮੁਕਤ ਹੋ ਜਾਂਦਾ ਹੈ।',
        en: 'Satyanaam is the eternal root of our being; constant remembrance frees our mind from every web of worry and doubt.',
      },
      dailyDiscipline: {
        title: {
          hi: 'आज का जीवन सूत्र: अविरल सुमिरन अभ्यास',
          pb: 'ਅੱਜ ਦਾ ਜੀਵਨ ਸੂਤਰ: ਨਿਰੰਤਰ ਸਿਮਰਨ ਅਭਿਆਸ',
          en: 'Today’s Life Formula: Ceaseless Simran Practice',
        },
        actionStep: {
          hi: 'आज हम प्रातः और रात्रि सोने से पहले कम से कम १० बार कृतज्ञता के साथ "सत्यनाम साहेब" का स्मरण कर अपने दिन को समर्पित करें।',
          pb: 'ਅੱਜ ਅਸੀਂ ਸਵੇਰੇ ਤੇ ਰਾਤ ਸੌਣ ਤੋਂ ਪਹਿਲਾਂ ਧੰਨਵਾਦ ਸਹਿਤ "ਸਤਯਨਾਮ ਸਾਹੇਬ" ਦਾ ਸਿਮਰਨ ਕਰਕੇ ਆਪਣਾ ਦਿਨ ਸਮਰਪਿਤ ਕਰੀਏ।',
          en: 'Dedicate both morning and bedtime today with grateful remembrance of "Satyanaam Saheb".',
        },
      },
    },
  ],
 'सुमिरन बोध - 01': [
    {
      id: 'ks-sumiran-1',
      type: 'sakhi',
      category: 'Prasang',
      prasangPrishthabhumi: {
        hi: 'जिज्ञासु साधकों द्वारा सुमिरन की महिमा और मन की शांति का सरल मार्ग पूछने पर सतगुरु कबीर साहेब ने सुमिरन बोध का प्रथम उपदेश दिया।',
        pb: 'ਜਿਗਿਆਸੂ ਸਾਧਕਾਂ ਵੱਲੋਂ ਸਿਮਰਨ ਦੀ ਮਹਿਮਾ ਅਤੇ ਮਨ ਦੀ ਸ਼ਾਂਤੀ ਦਾ ਮਾਰਗ ਪੁੱਛਣ ਤੇ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਨੇ ਸਿਮਰਨ ਬੋਧ ਦਾ ਉਪਦੇਸ਼ ਦਿੱਤਾ।',
        en: 'When seekers asked how Simran transforms inner restlessness into lasting peace, Satguru Kabir Saheb imparted the first Sumiran Bodh.',
      },
      dialogues: [
        {
          role: 'seeker',
          speaker: {
            hi: 'जिज्ञासु साधक (जिज्ञासा)',
            pb: 'ਜਿਗਿਆਸੂ ਸਾਧਕ (ਜਿਗਿਆਸਾ)',
            en: 'Sincere Seeker (Inquiry)',
          },
          text: {
            hi: 'हे सतगुरु साहेब! मन के भीतर उठने वाले संताप और अशांति को शांत करने का सबसे सहज उपाय क्या है?',
            pb: 'ਹੇ ਸਤਗੁਰੂ ਸਾਹੇਬ! ਮਨ ਦੇ ਅੰਦਰ ਉੱਠਣ ਵਾਲੇ ਦੁੱਖ ਤੇ ਅਸ਼ਾਂਤੀ ਨੂੰ ਸ਼ਾਂਤ ਕਰਨ ਦਾ ਸਭ ਤੋਂ ਸਹਿਜ ਉਪਾਅ ਕੀ ਹੈ?',
            en: 'O Satguru Saheb! What is the simplest, surest remedy to calm inner distress and restlessness of mind?',
          },
        },
        {
          role: 'satguru',
          speaker: {
            hi: 'सतगुरु कबीर साहेब (दिव्य वाणी)',
            pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ (ਦਿਵਯ ਬਾਣੀ)',
            en: 'Satguru Kabir Saheb (Divine Counsel)',
          },
          text: {
            hi: 'सुमिरन से ही वास्तविक सुख उत्पन्न होता है और सुमिरन से ही समस्त दुःख दूर हो जाते हैं। जो साधक निश्छल भाव से सुमिरन करता है, साहेब स्वयं उसके सहायक बन जाते हैं।',
            pb: 'ਸਿਮਰਨ ਨਾਲ ਹੀ ਅਸਲ ਸੁਖ ਪੈਦਾ ਹੁੰਦਾ ਹੈ ਅਤੇ ਸਿਮਰਨ ਨਾਲ ਹੀ ਸਾਰੇ ਦੁੱਖ ਦੂਰ ਹੁੰਦੇ ਹਨ। ਸਿਮਰਨ ਕਰਨ ਨਾਲ ਸਾਹੇਬ ਆਪ ਸਹਾਈ ਹੁੰਦੇ ਹਨ।',
            en: 'From Simran springs true serenity, and through Simran sorrow fades away. Whoever practices sincere remembrance finds Saheb ever present as helper and protector.',
          },
          embeddedVerse: {
            hi: [
 'सुमिरन से सुख होत है, सुमिरन से दुख जाय।',
 'कहैं कबीर सुमिरन किए, साहेब मिलै सहाय॥',
            ],
            pb: [
 'ਸਿਮਰਨ ਸੇ ਸੁਖ ਹੋਤ ਹੈ, ਸਿਮਰਨ ਸੇ ਦੁਖ ਜਾਇ।',
 'ਕਹੈਂ ਕਬੀਰ ਸਿਮਰਨ ਕੀਏ, ਸਾਹੇਬ ਮਿਲੈ ਸਹਾਇ॥',
            ],
            en: [
 'Through remembrance true peace arises, and through remembrance sorrow departs.',
 'Satguru Kabir says: steadfastly practicing Simran brings the helping grace of Saheb.',
            ],
          },
        },
      ],
      lines: {
        hi: ['सुमिरन से सुख होत है, सुमिरन से दुख जाय।', 'कहैं कबीर सुमिरन किए, साहेब मिलै सहाय॥'],
        pb: ['ਸਿਮਰਨ ਸੇ ਸੁਖ ਹੋਤ ਹੈ, ਸਿਮਰਨ ਸੇ ਦੁਖ ਜਾਇ।', 'ਕਹੈਂ ਕਬੀਰ ਸਿਮਰਨ ਕੀਏ, ਸਾਹੇਬ ਮਿਲੈ ਸਹਾਇ॥'],
        en: ['Through remembrance true peace arises, and through remembrance sorrow departs.', 'Satguru Kabir says: steadfastly practicing Simran brings the helping grace of Saheb.'],
      },
      bhavarth: {
        hi: 'सत्यनाम का निरंतर सुमिरन मन के समस्त संताप मिटाकर भीतर असीम शांति और सतगुरु की प्रत्यक्ष कृपा प्रकट करता है।',
        pb: 'ਸਤਯਨਾਮ ਦਾ ਨਿਰੰਤਰ ਸਿਮਰਨ ਮਨ ਦੇ ਸਾਰੇ ਦੁੱਖ ਦੂਰ ਕਰਕੇ ਅਸੀਮ ਸ਼ਾਂਤੀ ਅਤੇ ਸਾਹੇਬ ਦੀ ਕਿਰਪਾ ਪ੍ਰਗਟ ਕਰਦਾ ਹੈ।',
        en: 'Steadfast Simran dispels inner distress and awakens serenity and Saheb’s grace.',
      },
      saralBhavarth: {
        hi: 'जब हम सुख-दुःख दोनों परिस्थितियों में सत्यनाम का सुमिरन नहीं छोड़ते, तो दुःख की चुभन शांत हो जाती है और हर कदम पर हमें सतगुरु साहेब की अदृश्य सहायता का अनुभव होता है।',
        pb: 'ਜਦੋਂ ਅਸੀਂ ਸੁੱਖ-ਦੁੱਖ ਵਿੱਚ ਸਤਯਨਾਮ ਦਾ ਸਿਮਰਨ ਨਹੀਂ ਛੱਡਦੇ, ਤਾਂ ਹਰ ਕਦਮ ਤੇ ਸਾਨੂੰ ਸਤਗੁਰੂ ਸਾਹੇਬ ਦੀ ਸਹਾਇਤਾ ਦਾ ਅਨੁਭਵ ਹੁੰਦਾ ਹੈ।',
        en: 'When we maintain remembrance in both joy and hardship, inner anxiety melts away and we feel Saheb’s quiet guidance at every step.',
      },
      dailyDiscipline: {
        title: {
          hi: 'आज का जीवन सूत्र: श्वास-श्वास सुखदायी सुमिरन',
          pb: 'ਅੱਜ ਦਾ ਜੀਵਨ ਸੂਤਰ: ਸੁਆਸ-ਸੁਆਸ ਸੁਖਦਾਈ ਸਿਮਰਨ',
          en: 'Today’s Life Formula: Peaceful Simran in Every Breath',
        },
        actionStep: {
          hi: 'आज किसी भी तनाव के क्षण में शिकायत करने के बजाय हम १ मिनट मौन रहकर मन में सत्यनाम का सुमिरन करें।',
          pb: 'ਅੱਜ ਕਿਸੇ ਵੀ ਤਣਾਅ ਦੇ ਸਮੇਂ ਸ਼ਿਕਾਇਤ ਕਰਨ ਦੀ ਬਜਾਏ ਅਸੀਂ ੧ ਮਿੰਟ ਮੌਨ ਰਹਿ ਕੇ ਮਨ ਵਿੱਚ ਸਤਯਨਾਮ ਦਾ ਸਿਮਰਨ ਕਰੀਏ।',
          en: 'Instead of complaining during a stressful moment today, pause for 1 silent minute of Satyanaam remembrance.',
        },
      },
    },
  ],
 'गुरु महात्म्य बोध': [
    {
      id: 'ks-guru-mahatmya-1',
      type: 'sakhi',
      category: 'Prasang',
      prasangPrishthabhumi: {
        hi: 'धनी धर्मदास साहेब जी ने पूछा कि अज्ञान के कठोर द्वार किसकी कृपा से खुलते हैं और समर्थ सतगुरु की क्या पहचान है?',
        pb: 'ਧਨੀ ਧਰਮਦਾਸ ਸਾਹੇਬ ਜੀ ਨੇ ਪੁੱਛਿਆ ਕਿ ਅਗਿਆਨ ਦੇ ਕਠੋਰ ਦਰਵਾਜ਼ੇ ਕਿਸਦੀ ਕਿਰਪਾ ਨਾਲ ਖੁੱਲ੍ਹਦੇ ਹਨ?',
        en: 'Dhani Dharmadas Saheb asked how the heavy doors of spiritual ignorance open and what distinguishes the True Satguru.',
      },
      dialogues: [
        {
          role: 'seeker',
          speaker: {
            hi: 'धनी धर्मदास साहेब (जिज्ञासा)',
            pb: 'ਧਨੀ ਧਰਮਦਾਸ ਸਾਹੇਬ (ਜਿਗਿਆਸਾ)',
            en: 'Dhani Dharmadas Saheb (Inquiry)',
          },
          text: {
            hi: 'हे साहेब! जन्म-जन्मांतरों के अज्ञान व अहंकार के कठोर कपाट किस सामर्थ्य से खुल सकते हैं?',
            pb: 'ਹੇ ਸਾਹੇਬ! ਜਨਮਾਂ-ਜਨਮਾਂਤਰਾਂ ਦੇ ਅਗਿਆਨ ਤੇ ਹੰਕਾਰ ਦੇ ਕਠੋਰ ਕਪਾਟ ਕਿਸ ਸਮਰੱਥਾ ਨਾਲ ਖੁੱਲ੍ਹ ਸਕਦੇ ਹਨ?',
            en: 'O Saheb! By whose strength can the iron-locked doors of age-old ignorance and ego be broken open?',
          },
        },
        {
          role: 'satguru',
          speaker: {
            hi: 'सतगुरु कबीर साहेब (दिव्य वाणी)',
            pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ (ਦਿਵਯ ਬਾਣੀ)',
            en: 'Satguru Kabir Saheb (Divine Counsel)',
          },
          text: {
            hi: 'पूर्ण सतगुरु ही सच्चे शूरवीर हैं जो ज्ञान के बाण से अज्ञान का कठोर किवाड़ तोड़कर शिष्य को भीतर ही अमर घर (सत्यलोक) दिखा देते हैं, जहाँ फिर आना-जाना समाप्त हो जाता है।',
            pb: 'ਪੂਰਨ ਸਤਗੁਰੂ ਹੀ ਸੱਚੇ ਸੂਰਮੇ ਹਨ ਜੋ ਅਗਿਆਨ ਦੇ ਲੋਹੇ ਵਰਗੇ ਦਰਵਾਜ਼ੇ ਖੋਲ੍ਹ ਕੇ ਅੰਦਰ ਅਮਰ ਘਰ ਦਿਖਾ ਦਿੰਦੇ ਹਨ।',
            en: 'The True Satguru is the fearless spiritual warrior who shatters the iron gates of delusion and reveals the Immortal Sanctuary within where rebirth ceases.',
          },
          embeddedVerse: {
            hi: [
 'सतगुरु सांचा सूरमा, ताते लोह कपाट।',
 'खोलि दिखाए अमर घर, जहाँ न आवत जाट॥',
            ],
            pb: [
 'ਸਤਗੁਰੂ ਸਾਂਚਾ ਸੂਰਮਾ, ਤੋੜੈ ਲੋਹ ਕਪਾਟ।',
 'ਖੋਲ੍ਹਿ ਦਿਖਾਏ ਅਮਰ ਘਰ, ਜਹਾਂ ਨ ਆਵਤ ਜਾਟ॥',
            ],
            en: [
 'The Satguru is the true spiritual warrior who shatters the iron gates of ignorance.',
 'He opens and reveals the Immortal Home where coming and going cease.',
            ],
          },
        },
      ],
      lines: {
        hi: ['सतगुरु सांचा सूरमा, ताते लोह कपाट।', 'खोलि दिखाए अमर घर, जहाँ न आवत जाट॥'],
        pb: ['ਸਤਗੁਰੂ ਸਾਂਚਾ ਸੂਰਮਾ, ਤੋੜੈ ਲੋਹ ਕਪਾਟ।', 'ਖੋਲ੍ਹਿ ਦਿਖਾਏ ਅਮਰ ਘਰ, ਜਹਾਂ ਨ ਆਵਤ ਜਾਟ॥'],
        en: ['The Satguru is the true spiritual warrior who shatters the iron gates of ignorance.', 'He opens and reveals the Immortal Home where coming and going cease.'],
      },
      bhavarth: {
        hi: 'समर्थ सतगुरु धनी धर्मदास साहेब जी को समझाते हैं कि वे शिष्य के अज्ञान रूपी कठोर कपाट खोलकर उसे घट के भीतर सत्यलोक का अमर प्रकाश दिखा देते हैं।',
        pb: 'ਸਮਰੱਥ ਸਤਗੁਰੂ ਧਨੀ ਧਰਮਦਾਸ ਸਾਹੇਬ ਜੀ ਨੂੰ ਸਮਝਾਉਂਦੇ ਹਨ ਕਿ ਉਹ ਸਾਧਕ ਦੇ ਅਗਿਆਨ ਦੇ ਦਰਵਾਜ਼ੇ ਖੋਲ੍ਹ ਕੇ ਅੰਦਰ ਅਮਰਲੋਕ ਦਾ ਪ੍ਰਕਾਸ਼ ਦਿਖਾ ਦਿੰਦੇ ਹਨ।',
        en: 'The True Master breaks open the locked doors of delusion and reveals the eternal inner sanctuary.',
      },
      saralBhavarth: {
        hi: 'सतगुरु कोई चमत्कार दिखाकर नहीं, बल्कि हमारे भीतर छिपे सत्य को जगाकर हमें जन्म-मरण और भय के बंधन से सदा के लिए मुक्त कर देते हैं।',
        pb: 'ਸਤਗੁਰੂ ਸਾਡੇ ਅੰਦਰ ਛੁਪੇ ਸੱਚ ਨੂੰ ਜਗਾ ਕੇ ਸਾਨੂੰ ਜਨਮ-ਮਰਨ ਅਤੇ ਡਰ ਦੇ ਬੰਧਨਾਂ ਤੋਂ ਮੁਕਤ ਕਰ ਦਿੰਦੇ ਹਨ।',
        en: 'The Satguru liberates us not by outer spectacle, but by awakening the immortal Truth inside our own consciousness.',
      },
      dailyDiscipline: {
        title: {
          hi: 'आज का जीवन सूत्र: गुरु-वचन के प्रति कृतज्ञता',
          pb: 'ਅੱਜ ਦਾ ਜੀਵਨ ਸੂਤਰ: ਗੁਰੂ-ਬਚਨਾਂ ਪ੍ਰਤਿ ਸ਼ੁਕਰਾਨਾ',
          en: 'Today’s Life Formula: Gratitude for the Satguru’s Word',
        },
        actionStep: {
          hi: 'आज हम विनम्र भाव से सतगुरु की पावन शिक्षाओं का आदर करें और अपने अहंकार को झुकने का अभ्यास करें।',
          pb: 'ਅੱਜ ਅਸੀਂ ਨਿਮਰ ਭਾਵ ਨਾਲ ਸਤਗੁਰੂ ਦੀਆਂ ਪਾਵਨ ਸਿੱਖਿਆਵਾਂ ਦਾ ਸਤਿਕਾਰ ਕਰੀਏ ਅਤੇ ਹੰਕਾਰ ਨੂੰ ਝੁਕਾਉਣ ਦਾ ਅਭਿਆਸ ਕਰੀਏ।',
          en: 'Practice humility today by bowing our pride before the Satguru’s wisdom and treating everyone with gentle respect.',
        },
      },
    },
  ],
};

function buildDefaultBodhVerse(bodh: KabirSagarChapterMeta, idx: number): GranthVerse[] {
  const dialoguesV1: GranthDialog[] = [
    {
      role: 'seeker',
      speaker: {
        hi: 'धनी धर्मदास साहेब (जिज्ञासा)',
        pb: 'ਧਨੀ ਧਰਮਦਾਸ ਸਾਹੇਬ (ਜਿਗਿਆਸਾ)',
        en: 'Dhani Dharmadas Saheb (Inquiry)',
      },
      text: {
        hi: `हे करुणामय सतगुरु कबीर साहेब! कृपया हमें '${bodh.title}' के गूढ़ तत्व और जीव-कल्याण के मार्ग का उपदेश दीजिए: ${bodh.summary.hi}`,
        pb: `ਹੇ ਕਰੁਣਾਮਈ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ! ਕਿਰਪਾ ਕਰਕੇ ਸਾਨੂੰ '${bodh.pbTitle}' ਦੇ ਗੂੜ੍ਹ ਤੱਤ ਦਾ ਉਪਦੇਸ਼ ਦਿਓ: ${bodh.summary.pb}`,
        en: `O Compassionate Satguru Kabir Saheb! Kindly reveal to us the inner essence of '${bodh.enTitle}': ${bodh.summary.en}`,
      },
    },
    {
      role: 'satguru',
      speaker: {
        hi: 'सतगुरु कबीर साहेब (दिव्य वाणी)',
        pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ (ਦਿਵਯ ਬਾਣੀ)',
        en: 'Satguru Kabir Saheb (Divine Counsel)',
      },
      text: {
        hi: `हे धर्मदास, ध्यान से सुनो—'${bodh.title}' का मूल सार यही है कि हम बाहरी संसार के प्रपंच छोड़कर एक सत्यनाम की शरण ग्रहण करें। इससे जीव के जन्म-जन्मांतरों के बंधन कट जाते हैं।`,
        pb: `ਹੇ ਧਰਮਦਾਸ, ਧਿਆਨ ਨਾਲ ਸੁਣੋ—'${bodh.pbTitle}' ਦਾ ਮੂਲ ਸਾਰ ਇਹੀ ਹੈ ਕਿ ਅਸੀਂ ਬਾਹਰੀ ਪ੍ਰਪੰਚ ਛੱਡ ਕੇ ਇੱਕ ਸਤਯਨਾਮ ਦੀ ਸ਼ਰਣ ਲਈਏ।`,
        en: `Listen attentively, O Dharmadas—the essence of '${bodh.enTitle}' is to rise above outer distractions and take refuge in One Satyanaam, severing every karmic bond.`,
      },
      embeddedVerse: {
        hi: [
 `सत्यनाम सतगुरु कबीर साहेब, बोध कहैं निज सार (${bodh.title})।`,
 'धनी धर्मदास साहेब प्रति बोले, छूटै सकल संसार जंजाल॥',
        ],
        pb: [
 `ਸਤਯਨਾਮ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ, ਬੋਧ ਕਹੈਂ ਨਿਜ ਸਾਰ (${bodh.pbTitle})।`,
 'ਧਨੀ ਧਰਮਦਾਸ ਸਾਹੇਬ ਪ੍ਰਤਿ ਬੋਲੇ, ਛੂਟੈ ਸਕਲ ਸੰਸਾਰ ਜੰਜਾਲ॥',
        ],
        en: [
 `Satguru Kabir Saheb reveals the inner essence in ${bodh.enTitle}.`,
 'Addressing Dhani Dharmadas Saheb, He liberates souls from worldly illusions.',
        ],
      },
    },
  ];

  const dialoguesV2: GranthDialog[] = [
    {
      role: 'seeker',
      speaker: {
        hi: 'जिज्ञासु साधक (जिज्ञासा)',
        pb: 'ਜਿਗਿਆਸੂ ਸਾਧਕ (ਜਿਗਿਆਸਾ)',
        en: 'Devout Seeker (Inquiry)',
      },
      text: {
        hi: 'हे साहेब! हम सामान्य गृहस्थ व साधक अपने दैनिक जीवन में माया के जाल से बचते हुए अमरलोक का मार्ग कैसे प्रशस्त करें?',
        pb: 'ਹੇ ਸਾਹੇਬ! ਅਸੀਂ ਸਾਧਾਰਨ ਸਾਧਕ ਆਪਣੇ ਰੋਜ਼ਾਨਾ ਜੀਵਨ ਵਿੱਚ ਮਾਇਆ ਦੇ ਜਾਲ ਤੋਂ ਬਚਦੇ ਹੋਏ ਅਮਰਲੋਕ ਦਾ ਮਾਰਗ ਕਿਵੇਂ ਪ੍ਰਾਪਤ ਕਰੀਏ?',
        en: 'O Saheb! How can we seekers living amidst daily responsibilities steer clear of Maya’s snares and walk toward Amar Lok?',
      },
    },
    {
      role: 'satguru',
      speaker: {
        hi: 'सतगुरु कबीर साहेब (दिव्य वाणी)',
        pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ (ਦਿਵਯ ਬਾਣੀ)',
        en: 'Satguru Kabir Saheb (Divine Counsel)',
      },
      text: {
        hi: 'सत्यनाम की अविरल स्मृति, दया, संतोष और सतगुरु के वचनों में अटल विश्वास—यही काल-जाल को काटने का एकमात्र अचूक उपाय है।',
        pb: 'ਸਤਯਨਾਮ ਦੀ ਨਿਰੰਤਰ ਯਾਦ, ਦਇਆ, ਸੰਤੋਖ ਅਤੇ ਸਤਗੁਰੂ ਦੇ ਬਚਨਾਂ ਵਿੱਚ ਅਟੱਲ ਭਰੋਸਾ—ਇਹੀ ਕਾਲ-ਜਾਲ ਕੱਟਣ ਦਾ ਅਚੁੱਕ ਉਪਾਅ ਹੈ।',
        en: 'Unbroken remembrance of Satyanaam, compassion, contentment, and steadfast faith in the Satguru’s words form the sure path beyond Maya.',
      },
      embeddedVerse: {
        hi: [
 'सुनो धर्मदास मम बचन अपारा, सत्यनाम बिन उतरै न पारा।',
 'अमर लोक की गाथा गाई, काल जाल की फंद मिटाई॥',
        ],
        pb: [
 'ਸੁਣੋ ਧਰਮਦਾਸ ਮਮ ਬਚਨ ਅਪਾਰਾ, ਸਤਯਨਾਮ ਬਿਨ ਉਤਰੈ ਨ ਪਾਰਾ।',
 'ਅਮਰ ਲੋਕ ਕੀ ਗਾਥਾ ਗਾਈ, ਕਾਲ ਜਾਲ ਕੀ ਫੰਦ ਮਿਟਾਈ॥',
        ],
        en: [
 'Listen, O Dharmadas, to My infinite word: without Satyanaam none cross the ocean.',
 'Singing the praise of Amar Lok shatters the trap of Kaal.',
        ],
      },
    },
  ];

  return [
    {
      id: `ks-bodh-${idx + 1}-v1`,
      type: 'sakhi',
      category: 'Prasang',
      prasangPrishthabhumi: {
        hi: `श्री कबीर सागर के अध्याय ${idx + 1} '${bodh.title}' में धनी धर्मदास साहेब जी की विनम्र जिज्ञासा पर सतगुरु कबीर साहेब यह पावन तत्वज्ञान स्पष्ट करते हैं: ${bodh.summary.hi}`,
        pb: `ਸ਼੍ਰੀ ਕਬੀਰ ਸਾਗਰ ਦੇ ਅਧਿਆਏ ${idx + 1} '${bodh.pbTitle}' ਵਿੱਚ ਧਨੀ ਧਰਮਦਾਸ ਸਾਹੇਬ ਜੀ ਦੀ ਜਿਗਿਆਸਾ ਉੱਤੇ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਇਹ ਪਾਵਨ ਗਿਆਨ ਸਪਸ਼ਟ ਕਰਦੇ ਹਨ।`,
        en: `In Chapter ${idx + 1} '${bodh.enTitle}' of Sri Kabir Sagar, Satguru Kabir Saheb answers Dhani Dharmadas Saheb’s heartfelt inquiry: ${bodh.summary.en}`,
      },
      dialogues: dialoguesV1,
      lines: {
        hi: [
 `सत्यनाम सतगुरु कबीर साहेब, बोध कहैं निज सार (${bodh.title})।`,
 'धनी धर्मदास साहेब प्रति बोले, छूटै सकल संसार जंजाल॥',
        ],
        pb: [
 `ਸਤਯਨਾਮ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ, ਬੋਧ ਕਹੈਂ ਨਿਜ ਸਾਰ (${bodh.pbTitle})।`,
 'ਧਨੀ ਧਰਮਦਾਸ ਸਾਹੇਬ ਪ੍ਰਤਿ ਬੋਲੇ, ਛੂਟੈ ਸਕਲ ਸੰਸਾਰ ਜੰਜਾਲ॥',
        ],
        en: [
 `Satguru Kabir Saheb reveals the inner essence in ${bodh.enTitle}.`,
 'Addressing Dhani Dharmadas Saheb, He liberates souls from worldly illusions.',
        ],
      },
      bhavarth: {
        hi: `श्री कबीर सागर के '${bodh.title}' में सतगुरु कबीर साहेब और धनी धर्मदास साहेब जी का पावन संवाद है, जिसमें हमें ${bodh.summary.hi} का स्पष्ट ज्ञान प्राप्त होता है।`,
        pb: `ਸ਼੍ਰੀ ਕਬੀਰ ਸਾਗਰ ਦੇ '${bodh.pbTitle}' ਵਿੱਚ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਅਤੇ ਧਨੀ ਧਰਮਦਾਸ ਸਾਹੇਬ ਜੀ ਦਾ ਪਾਵਨ ਸੰਵਾਦ ਹੈ।`,
        en: `In '${bodh.enTitle}' of Sri Kabir Sagar, Satguru Kabir Saheb imparts divine dialogue to Dhani Dharmadas Saheb clarifying ${bodh.summary.en}`,
      },
      saralBhavarth: {
        hi: `'${bodh.title}' हमें सिखाता है कि जीवन का सच्चा लक्ष्य केवल बाहरी समृद्धि नहीं, बल्कि अंतरात्मा की जागृति और सत्यनाम की शरण पाना है।`,
        pb: `'${bodh.pbTitle}' ਸਾਨੂੰ ਸਿਖਾਉਂਦਾ ਹੈ ਕਿ ਜੀਵਨ ਦਾ ਸੱਚਾ ਟੀਚਾ ਅੰਤਰਆਤਮਾ ਦੀ ਜਾਗ੍ਰਿਤੀ ਅਤੇ ਸਤਯਨਾਮ ਦੀ ਸ਼ਰਣ ਪ੍ਰਾਪਤ ਕਰਨਾ ਹੈ।`,
        en: `'${bodh.enTitle}' teaches us that life’s true purpose is inner awakening and taking shelter in Satyanaam.`,
      },
      deepInsight: {
        hi: `व्यावहारिक दृष्टांत: जैसे गहरे सागर की सतह पर लहरें उछलती हैं किंतु तल में असीम शांति होती है, वैसे ही यदि हम '${bodh.title}' के सत्य को समझकर अपने भीतर स्थिर हो जाएं, तो बाहरी उतार-चढ़ाव हमें विचलित नहीं कर पाते।`,
        pb: `ਦ੍ਰਿਸ਼ਟਾਂਤ: ਜਿਵੇਂ ਡੂੰਘੇ ਸਾਗਰ ਦੀ ਤਹਿ ਵਿੱਚ ਅਸੀਮ ਸ਼ਾਂਤੀ ਹੁੰਦੀ ਹੈ, ਤਿਵੇਂ '${bodh.pbTitle}' ਦੇ ਸੱਚ ਨੂੰ ਸਮਝ ਕੇ ਅਸੀਂ ਅੰਦਰੋਂ ਸਥਿਰ ਹੋ ਸਕਦੇ ਹਾਂ।`,
        en: `Practical Example: While waves churn on the ocean’s surface, its depths remain calm. Understanding '${bodh.enTitle}' anchors our minds in deep inner stillness.`,
      },
      dailyDiscipline: {
        title: {
          hi: `आज का जीवन सूत्र (${bodh.title})`,
          pb: `ਅੱਜ ਦਾ ਜੀਵਨ ਸੂਤਰ (${bodh.pbTitle})`,
          en: `Today’s Life Formula (${bodh.enTitle})`,
        },
        actionStep: {
          hi: `आज हम '${bodh.title}' की शिक्षा को स्मरण रखते हुए सत्य, विनम्रता और सत्यनाम सुमिरन के साथ अपने कर्तव्यों का निर्वहन करें।`,
          pb: `ਅੱਜ ਅਸੀਂ '${bodh.pbTitle}' ਦੀ ਸਿੱਖਿਆ ਨੂੰ ਚੇਤੇ ਰੱਖਦੇ ਹੋਏ ਸੱਚ, ਨਿਮਰਤਾ ਅਤੇ ਸਤਯਨਾਮ ਸਿਮਰਨ ਨਾਲ ਆਪਣੇ ਫ਼ਰਜ਼ ਨਿਭਾਈਏ।`,
          en: `Applying '${bodh.enTitle}' today, let us fulfill our duties with truthfulness, humility, and steady Satyanaam remembrance.`,
        },
      },
      contemplation: {
        hi: `क्या हम '${bodh.title}' के इस पावन संदेश को केवल पढ़कर छोड़ देते हैं, या अपने दैनिक आचरण में इसे उतारने का सचेत प्रयास करते हैं?`,
        pb: `ਕੀ ਅਸੀਂ '${bodh.pbTitle}' ਦੇ ਇਸ ਪਾਵਨ ਸੰਦੇਸ਼ ਨੂੰ ਕੇਵਲ ਪੜ੍ਹ ਕੇ ਛੱਡ ਦਿੰਦੇ ਹਾਂ, ਜਾਂ ਆਪਣੇ ਰੋਜ਼ਾਨਾ ਜੀਵਨ ਵਿੱਚ ਅਪਣਾਉਂਦੇ ਹਾਂ?`,
        en: `Do we merely read '${bodh.enTitle}' intellectually, or consciously live its spiritual guidance each day?`,
      },
      practicalApplication: {
        hi: 'आज हम किसी एक व्यक्ति से अत्यंत मधुर व विनम्र संवाद करें और क्रोध या अहंकार के भाव को मन में स्थान न दें।',
        pb: 'ਅੱਜ ਅਸੀਂ ਕਿਸੇ ਇੱਕ ਵਿਅਕਤੀ ਨਾਲ ਬੇਹੱਦ ਮਿੱਠਾ ਤੇ ਨਿਮਰ ਸੰਵਾਦ ਕਰੀਏ ਅਤੇ ਕ੍ਰੋਧ ਨੂੰ ਮਨ ਵਿੱਚ ਥਾਂ ਨਾ ਦੇਈਏ।',
        en: 'Speak gently and humbly with everyone we meet today, giving no room to pride or irritability.',
      },
      samarpanPrayer: {
        hi: `हे सतगुरु कबीर साहेब! '${bodh.title}' का यह दिव्य बोध हमारे अंतःकरण में प्रज्वलित करें और हमें सदा सत्यनाम के मार्ग पर अडिग रखें।`,
        pb: `ਹੇ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ! '${bodh.pbTitle}' ਦਾ ਇਹ ਦਿਵਯ ਬੋਧ ਸਾਡੇ ਹਿਰਦੇ ਵਿੱਚ ਜਗਾਓ ਅਤੇ ਸਾਨੂੰ ਸਤਯਨਾਮ ਦੇ ਮਾਰਗ ਤੇ ਅਟੱਲ ਰੱਖੋ।`,
        en: `O Satguru Kabir Saheb! Illuminate '${bodh.enTitle}' within our hearts and keep us steadfast on the path of Satyanaam.`,
      },
    },
    {
      id: `ks-bodh-${idx + 1}-v2`,
      type: 'chaupai',
      category: 'Prasang',
      prasangPrishthabhumi: {
        hi: `संवाद के अगले चरण में सतगुरु कबीर साहेब '${bodh.title}' के अंतर्गत काल-माया के बंधनों से बचने और अमरलोक के आनंद को प्राप्त करने का उपाय बताते हैं।`,
        pb: `ਸੰਵਾਦ ਦੇ ਅਗਲੇ ਚਰਣ ਵਿੱਚ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ '${bodh.pbTitle}' ਅਧੀਨ ਕਾਲ-ਮਾਇਆ ਦੇ ਬੰਧਨਾਂ ਤੋਂ ਬਚਣ ਦਾ ਉਪਾਅ ਦੱਸਦੇ ਹਨ।`,
        en: `Continuing the dialogue in '${bodh.enTitle}', Satguru Kabir Saheb explains how to break free from Maya and attain Amar Lok.`,
      },
      dialogues: dialoguesV2,
      lines: {
        hi: [
 'सुनो धर्मदास मम बचन अपारा, सत्यनाम बिन उतरै न पारा।',
 'अमर लोक की गाथा गाई, काल जाल की फंद मिटाई॥',
        ],
        pb: [
 'ਸੁਣੋ ਧਰਮਦਾਸ ਮਮ ਬਚਨ ਅਪਾਰਾ, ਸਤਯਨਾਮ ਬਿਨ ਉਤਰੈ ਨ ਪਾਰਾ।',
 'ਅਮਰ ਲੋਕ ਕੀ ਗਾਥਾ ਗਾਈ, ਕਾਲ ਜਾਲ ਕੀ ਫੰਦ ਮਿਟਾਈ॥',
        ],
        en: [
 'Listen, O Dharmadas, to My infinite word: without Satyanaam none cross the ocean.',
 'Singing the praise of Amar Lok shatters the trap of Kaal.',
        ],
      },
      bhavarth: {
        hi: 'सतगुरु कबीर साहेब समझाते हैं कि सत्यनाम की शरण और अमरलोक की भक्ति ही समस्त दुखों और काल के बंधनों का एकमात्र अचूक निवारण है।',
        pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਸਮਝਾਉਂਦੇ ਹਨ ਕਿ ਸਤਯਨਾਮ ਦੀ ਸ਼ਰਣ ਅਤੇ ਅਮਰਲੋਕ ਦੀ ਭਗਤੀ ਸਾਰੇ ਦੁੱਖਾਂ ਦਾ ਨਿਵਾਰਣ ਹੈ।',
        en: 'Satguru Kabir explains that taking refuge in Satyanaam and devotion to Amar Lok is the sole remedy for all sorrows.',
      },
      saralBhavarth: {
        hi: 'मन की शंकाओं को छोड़कर जब हम निष्कपट भाव से सत्यनाम का सहारा लेते हैं, तो हमारे भीतर का भय और भ्रम स्वतः समाप्त हो जाता है।',
        pb: 'ਮਨ ਦੀਆਂ ਸ਼ੰਕਾਵਾਂ ਛੱਡ ਕੇ ਜਦੋਂ ਅਸੀਂ ਨਿਸ਼ਕਪਟ ਭਾਵ ਨਾਲ ਸਤਯਨਾਮ ਦਾ ਸਹਾਰਾ ਲੈਂਦੇ ਹਾਂ, ਤਾਂ ਅੰਦਰਲਾ ਡਰ ਤੇ ਭਰਮ ਮਿਟ ਜਾਂਦਾ ਹੈ।',
        en: 'Releasing doubt and sincerely relying upon Satyanaam dissolves fear and confusion from within.',
      },
      deepInsight: {
        hi: 'जैसे दीपक जलते ही वर्षों पुराना अंधेरा एक क्षण में समाप्त हो जाता है, वैसे ही सतगुरु के ज्ञान से जन्मों का अज्ञान और कर्म-भय मिट जाता है।',
        pb: 'ਜਿਵੇਂ ਦੀਵਾ ਜਗਦੇ ਹੀ ਹਨੇਰਾ ਇੱਕ ਪਲ ਵਿੱਚ ਖ਼ਤਮ ਹੋ ਜਾਂਦਾ ਹੈ, ਤਿਵੇਂ ਸਤਗੁਰੂ ਦੇ ਗਿਆਨ ਨਾਲ ਜਨਮਾਂ ਦਾ ਅਗਿਆਨ ਮਿਟ ਜਾਂਦਾ ਹੈ।',
        en: 'Just as a single lamp instantly dispels age-old darkness, the light of the Satguru’s Word clears deep-rooted confusion.',
      },
      dailyDiscipline: {
        title: {
          hi: 'आज का जीवन सूत्र: निर्भय एवं निश्छल जीवन',
          pb: 'ਅੱਜ ਦਾ ਜੀਵਨ ਸੂਤਰ: ਨਿਰਭੈ ਅਤੇ ਨਿਸ਼ਕਪਟ ਜੀਵਨ',
          en: 'Today’s Life Formula: Fearless & Sincere Living',
        },
        actionStep: {
          hi: 'आज हम कम से कम ५ मिनट शांत एकांत में बैठकर श्वासों पर ध्यान टिकाएं और सत्यनाम की धुन का अनुभव करें।',
          pb: 'ਅੱਜ ਅਸੀਂ ਘੱਟੋ-ਘੱਟ ੫ ਮਿੰਟ ਸ਼ਾਂਤ ਇਕਾਂਤ ਵਿੱਚ ਬੈਠ ਕੇ ਸੁਆਸਾਂ ਉੱਤੇ ਧਿਆਨ ਟਿਕਾਈਏ ਅਤੇ ਸਤਯਨਾਮ ਦਾ ਸਿਮਰਨ ਕਰੀਏ।',
          en: 'Sit quietly for at least 5 minutes today, observing the breath and abiding in the silent resonance of Satyanaam.',
        },
      },
    },
  ];
}

export const KABIR_SAGAR_GRANTH: MasterGranth = {
  id: 'kabir-sagar',
  slug: 'kabir-sagar',
  title: {
    hi: 'श्री कबीर सागर (४२ पावन सागर एवं बोध)',
    pb: 'ਸ਼੍ਰੀ ਕਬੀਰ ਸਾਗਰ (੪੨ ਪਾਵਨ ਸਾਗਰ ਤੇ ਬੋਧ)',
    en: 'Sri Kabir Sagar (42 Sacred Sagars & Bodhs)',
  },
  shortTitle: {
    hi: 'श्री कबीर सागर',
    pb: 'ਸ਼੍ਰੀ ਕਬੀਰ ਸਾਗਰ',
    en: 'Sri Kabir Sagar',
  },
  subtitle: {
    hi: 'सतगुरु कबीर साहेब एवं धनी धर्मदास साहेब के मध्य ४२ भागों का दिव्य आध्यात्मिक संवाद महासागर',
    pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਅਤੇ ਧਨੀ ਧਰਮਦਾਸ ਸਾਹੇਬ ਦੇ ੪੨ ਭਾਗਾਂ ਦਾ ਦਿਵਯ ਅਧਿਆਤਮਕ ਸੰਵਾਦ ਮਹਾਸਾਗਰ',
    en: 'The Grand 42-Chapter Ocean of Sacred Dialogues between Satguru Kabir Saheb & Dhani Dharmadas Saheb',
  },
  category: 'mool-granth',
  iconName: 'Sparkles',
  bannerColor: 'from-amber-600 to-orange-700',
  accentColor: 'text-amber-600',
  totalChapters: 42,
  estimatedHours: {
    hi: '४२ अध्याय संवाद स्वाध्याय',
    pb: '੪੨ ਅਧਿਆਏ ਸੰਵਾਦ ਸਵਾਧਿਆਏ',
    en: '42 Chapters Sacred Dialogue Study',
  },
  description: {
    hi: 'श्री कबीर सागर सतगुरु कबीर साहेब एवं उनके परम शिष्य धनी धर्मदास साहेब (तथा विभिन्न जिज्ञासु साधकों) के मध्य हुए दिव्य आध्यात्मिक संवादों का ४२ भागों वाला महासागर है।',
    pb: 'ਸ਼੍ਰੀ ਕਬੀਰ ਸਾਗਰ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਅਤੇ ਧਨੀ ਧਰਮਦਾਸ ਸਾਹੇਬ ਦੇ ਵਿਚਕਾਰ ਹੋਏ ੪੨ ਭਾਗਾਂ ਦੇ ਦਿਵਯ ਅਧਿਆਤਮਕ ਸੰਵਾਦਾਂ ਦਾ ਮਹਾਸਾਗਰ ਹੈ।',
    en: 'Sri Kabir Sagar is the monumental 42-part spiritual ocean preserving the living dialogues between Satguru Kabir Saheb, Dhani Dharmadas Saheb, and sincere seekers.',
  },
  chapters: KABIR_SAGAR_BODHS.map((bodh, idx) => {
    const rawVerses = SPECIFIC_BODH_VERSES[bodh.title] || buildDefaultBodhVerse(bodh, idx);
    const enrichedVerses = rawVerses.map((v) => enrichVerseWith5Steps(v, bodh.title));
    return {
      id: bodh.id,
      chapterNumber: bodh.chapterNumber,
      title: {
        hi: `${bodh.chapterNumber}. ${bodh.title}`,
        pb: `${bodh.chapterNumber}. ${bodh.pbTitle}`,
        en: `${bodh.chapterNumber}. ${bodh.enTitle}`,
      },
      subtitle: {
        hi: `सत्संग संवाद प्रकरण — ${bodh.summary.hi}`,
        pb: `ਸਤਿਸੰਗ ਸੰਵਾਦ ਪ੍ਰਕਰਣ — ${bodh.summary.pb}`,
        en: `Satsang Dialogue — ${bodh.summary.en}`,
      },
      description: {
        hi: bodh.summary.hi,
        pb: bodh.summary.pb,
        en: bodh.summary.en,
      },
      verses: enrichedVerses,
    };
  }),
};
