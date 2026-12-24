import { MasterGranth } from './granthTypes';
import { enrichVerseWith5Steps } from '../../utils/verseEnricher';

export const GRANTHAVALI_GRANTH: MasterGranth = {
  id: 'kabir-granthavali-granth',
  slug: 'granthavali',
  title: {
    hi: 'सतगुरु कबीर ग्रंथावली (१२ मुख्य राग व अंग)',
    pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਗ੍ਰੰਥਾਵਲੀ (੧੨ ਮੁੱਖ ਰਾਗ ਤੇ ਅੰਗ)',
    en: 'Satguru Kabir Granthavali (12 Key Ragas & Sections)',
  },
  shortTitle: {
    hi: 'कबीर ग्रंथावली',
    pb: 'ਕਬੀਰ ਗ੍ਰੰਥਾਵਲੀ',
    en: 'Kabir Granthavali',
  },
  subtitle: {
    hi: 'राग-बद्ध पदावली, साखी एवं रमैनी का प्रामाणिक ऐतिहासिक शोध संकलन',
    pb: 'ਰਾਗ-ਬੱਧ ਪਦਾਵਲੀ, ਸਾਖੀ ਅਤੇ ਰਮੈਣੀ ਦਾ ਪ੍ਰਮਾਣਿਕ ਸੰਗ੍ਰਹਿ',
    en: 'Canonical Research Compilation of Ragas, Sakhis & Ramainis',
  },
  category: 'mool-granth',
  iconName: 'Scroll',
  bannerColor: 'from-amber-700 to-stone-800',
  accentColor: 'text-amber-700',
  totalChapters: 12,
  estimatedHours: {
    hi: '२४ घण्टे स्वाध्याय',
    pb: '੨੪ ਘੰਟੇ ਅਧਿਐਨ',
    en: '24 Hours Study',
  },
  description: {
    hi: 'सतगुरु कबीर ग्रंथावली शास्त्रीय रागों में आबद्ध पदों, साखियों और रमैनियों का सर्वाधिक प्रामाणिक शोध संकलन है। इसमें राग गौड़ी, रामकली, आसा, सोरठि, भैरव, बिलावल, धनासरी, मारू, केदारा-सारंग, प्रभाती-बसंत, ग्रंथावली साखियाँ एवं रमैनियों के १२ पावन अध्याय संकलित हैं।',
    pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਗ੍ਰੰਥਾਵਲੀ ਸ਼ਾਸਤਰੀ ਰਾਗਾਂ, ਸਾਖੀਆਂ ਅਤੇ ਰਮੈਣੀਆਂ ਦਾ ਪ੍ਰਮਾਣਿਕ ਖੋਜ ਸੰਗ੍ਰਹਿ ਹੈ। ਇਸ ਵਿੱਚ ੧੨ ਮੁੱਖ ਅਧਿਆਏ ਦਰਜ ਹਨ।',
    en: 'The definitive canonical compilation of Satguru Kabir Saheb’s poetry across classical ragas, sakhis, and ramainis, spanning 12 master sections.',
  },
  chapters: [
    {
      id: 'granthavali-ch-1',
      chapterNumber: 1,
      title: {
        hi: '१. राग गौड़ी पदावली',
        pb: '੧. ਰਾਗ ਗੌੜੀ ਪਦਾਵਲੀ',
        en: '1. Raag Gaudi Padavali',
      },
      subtitle: {
        hi: 'आध्यात्मिक मिलन, घट-बोध एवं अलौकिक विवाह उत्सव',
        pb: 'ਆਤਮਿਕ ਮਿਲਾਪ ਤੇ ਘਟ-ਬੋਧ ਦੇ ਪਾਵਨ ਪਦ',
        en: 'Inner Mystical Union and Soul Awakening',
      },
      description: {
        hi: 'राग गौड़ी में निबद्ध पावन पद, जिसमें आत्मा का परमात्मा रूपी भरतार से अविभाज्य संबंध प्रकट किया गया है।',
        pb: 'ਰਾਗ ਗੌੜੀ ਦੇ ਪਾਵਨ ਪਦ ਜਿਨ੍ਹਾਂ ਵਿੱਚ ਆਤਮਾ ਦਾ ਪਰਮਾਤਮਾ ਨਾਲ ਮਿਲਾਪ ਵਰਣਿਤ ਹੈ।',
        en: 'Sacred verses in Raag Gaudi celebrating the soul’s joyful reunion with the Supreme Master.',
      },
      verses: [
        enrichVerseWith5Steps(
          {
            id: 'granthavali-v-1',
            type: 'shabad',
            lines: {
              hi: [
 '॥ सत्यनाम ॥',
 'हम घरि आयो हो राजा राम भरतार।',
 'तन-रत करि मैं मन-रत करिहौं, पंचौ तत्व बराती॥',
 '॥ साहेब बंदगी साहेब ॥',
              ],
              pb: [
 '॥ ਸਤਯਨਾਮ ॥',
 'ਹਮ ਘਰਿ ਆਯੋ ਹੋ ਰਾਜਾ ਰਾਮ ਭਰਤਾਰ।',
 'ਤਨ-ਰਤ ਕਰਿ ਮੈਂ ਮਨ-ਰਤ ਕਰਿਹੋਂ, ਪੰਚੌ ਤਤ੍ਵ ਬਰਾਤੀ॥',
 '॥ ਸਾਹੇਬ ਬੰਦਗੀ ਸਾਹੇਬ ॥',
              ],
              en: [
 '॥ Satyanaam ॥',
 'Into our inner home has arrived the Supreme Sovereign Beloved.',
 'Body and mind are devoted in pure adoration, with the five elements as the joyous wedding company.',
 '॥ Saheb Bandagi Saheb ॥',
              ],
            },
            shabdarth: {
              hi: [
                { word: 'घरि', meaning: 'हृदय-रूपी अंतःकरण' },
                { word: 'भरतार', meaning: 'परमात्मा/स्वामी' },
                { word: 'पंचौ तत्व', meaning: 'पांचों मूल तत्व' }
              ],
              pb: [
                { word: 'ਘਰਿ', meaning: 'ਹਿਰਦਾ' },
                { word: 'ਭਰਤਾਰ', meaning: 'ਪ੍ਰਭੂ' },
                { word: 'ਪੰਚੌ ਤਤ੍ਵ', meaning: 'ਪੰਜ ਤੱਤ' }
              ],
              en: [
                { word: 'Ghari', meaning: 'Inner sanctuary of heart' },
                { word: 'Bhartaar', meaning: 'Divine Lord and Master' },
                { word: 'Panchau Tatva', meaning: 'The five primordial elements' }
              ],
            },
            bhavarth: {
              hi: 'सतगुरु कबीर साहेब आंतरिक साक्षात्कार का रूपक बांधते हुए कहते हैं कि जब हमारे घट में सतगुरु साहेब की उपस्थिति का साक्षात अनुभव होता है, तब सम्पूर्ण चराचर और पंचतत्व उस दिव्य मिलन के साक्षी बन जाते हैं।',
              pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਆਤਮਿਕ ਮਿਲਾਪ ਦਾ ਅਲੌਕਿਕ ਆਨੰਦ ਪ੍ਰਗਟ ਕਰਦੇ ਹਨ ਜਿੱਥੇ ਪੰਜੇ ਤੱਤ ਵੀ ਪਰਮਾਤਮਾ ਦੀ ਰਜ਼ਾ ਵਿੱਚ ਲੀਨ ਹੋ ਜਾਂਦੇ ਹਨ।',
              en: 'Satguru Kabir Saheb portrays the supreme mystical realization where the Divine Master is recognized residing right within the heart.',
            },
            contemplation: {
              hi: 'हम यह स्मरण रखें कि हमारी आत्मा परमात्मा की ही शाश्वत अंश है। जब हम सांसारिक वासनाओं से विमुख होकर अंतर्मुख होते हैं, तब वह सनातन मिलन स्वतः घटित होता है।',
              pb: 'ਸਦਾ ਯਾਦ ਰੱਖੋ ਕਿ ਆਤਮਾ ਸੱਚੇ ਪ੍ਰਭੂ ਦਾ ਅੰਸ਼ ਹੈ; ਅੰਤਰਮੁਖ ਹੋ ਕੇ ਉਸ ਮਿਲਾਪ ਨੂੰ ਮਹਿਸੂਸ ਕਰੋ।',
              en: 'Reflect that the soul is fundamentally one with Divine Radiance; when sensory distractions cease, inner communion unfolds naturally.',
            },
            practicalApplication: {
              hi: 'अपने दैनिक कार्यों को सतगुरु की सेवा समझकर करें। किसी भी व्यक्ति को हीन न समझें क्योंकि सभी के भीतर वही चेतन सत्ता विद्यमान है।',
              pb: 'ਸਭ ਵਿੱਚ ਸੱਚੇ ਸਾਹੇਬ ਦਾ ਨੂਰ ਵੇਖ ਕੇ ਨਿਮਰਤਾ ਨਾਲ ਸੇਵਾ ਕਰੋ।',
              en: 'Regard every daily responsibility as an offering to the Satguru. See the divine light shining within every living being.',
            },
            samarpanPrayer: {
              hi: 'हे परमपिता साहेब! हमारे अंतःकरण को अपनी दिव्य उपस्थिति से भर दीजिए। हमारे मन को सदा अपनी प्रीति में रंग दीजिए। ॥ साहेब बंदगी साहेब ॥',
              pb: 'ਹੇ ਸਾਹੇਬ! ਸਾਡੇ ਹਿਰਦੇ ਵਿੱਚ ਆਪਣਾ ਵਾਸ ਕਰੋ ਅਤੇ ਮਨ ਨੂੰ ਪਵਿੱਤਰ ਕਰੋ। ॥ ਸਾਹੇਬ ਬੰਦਗੀ ਸਾਹੇਬ ॥',
              en: 'O Supreme Saheb! Sanctify our inner sanctuary with Your divine presence and immerse our hearts in Your eternal love. ॥ Saheb Bandagi Saheb ॥',
            },
          },
 'राग गौड़ी पदावली'
        ),
      ],
    },
    {
      id: 'granthavali-ch-2',
      chapterNumber: 2,
      title: {
        hi: '२. राग रामकली पदावली',
        pb: '੨. ਰਾਗ ਰਾਮਕਲੀ ਪਦਾਵਲੀ',
        en: '2. Raag Ramkali Padavali',
      },
      subtitle: {
        hi: 'अवधूत ज्ञान, आंतरिक यौगिक बोध एवं सहज समाधि',
        pb: 'ਗਿਆਨ ਬੋਧ ਤੇ ਸਹਿਜ ਸਮਾਧੀ ਦੇ ਸ਼ਬਦ',
        en: 'Avadhuta Wisdom, Yogic Intuition and Natural Absorption',
      },
      description: {
        hi: 'राग रामकली में योगियों और अवधूतों को संबोधित कर बाह्य क्रिया-कलापों के स्थान पर सहज सत्यनाम समाधि का उपदेश।',
        pb: 'ਯੋਗੀਆਂ ਨੂੰ ਬਾਹਰੀ ਕਰਮਕਾਂਡ ਛੱਡ ਕੇ ਸਹਿਜ ਸਿਮਰਨ ਦਾ ਉਪਦੇਸ਼।',
        en: 'Verses in Raag Ramkali challenging rigid ascetics to embrace natural Sahaj Samadhi through the True Word.',
      },
      verses: [
        enrichVerseWith5Steps(
          {
            id: 'granthavali-v-2',
            type: 'shabad',
            lines: {
              hi: [
 '॥ सत्यनाम ॥',
 'अवधूं ऐसा ज्ञान विचार।',
 'बस्ती में जो सुंनि उपजै, सुंनि में उपज्या सारा संसारा॥',
 '॥ साहेब बंदगी साहेब ॥',
              ],
              pb: [
 '॥ ਸਤਯਨਾਮ ॥',
 'ਅਵਧੂੰ ਐਸਾ ਗਿਆਨ ਵਿਚਾਰ।',
 'ਬਸਤੀ ਮੇਂ ਜੋ ਸੁੰਨਿ ਉਪਜੈ, ਸੁੰਨਿ ਮੇਂ ਉਪਜਿਆ ਸਾਰਾ ਸੰਸਾਰਾ॥',
 '॥ ਸਾਹੇਬ ਬੰਦਗੀ ਸਾਹੇਬ ॥',
              ],
              en: [
 '॥ Satyanaam ॥',
 'O renunciant! Contemplate such profound knowledge:',
 'Cultivate the silent void within the bustling crowd; from that stillness arises all reality.',
 '॥ Saheb Bandagi Saheb ॥',
              ],
            },
            shabdarth: {
              hi: [
                { word: 'अवधूं', meaning: 'विरक्त अवधूत/साधक' },
                { word: 'बस्ती', meaning: 'संसार/भीड़' },
                { word: 'सुंनि', meaning: 'शून्य/परम शांत समाधि' }
              ],
              pb: [
                { word: 'ਅਵਧੂੰ', meaning: 'ਤਿਆਗੀ ਸਾਧੂ' },
                { word: 'ਬਸਤੀ', meaning: 'ਸੰਸਾਰ' },
                { word: 'ਸੁੰਨਿ', meaning: 'ਨਿਰਵਿਕਲਪ ਸਮਾਧੀ' }
              ],
              en: [
                { word: 'Avadhoon', meaning: 'Spiritual renunciant' },
                { word: 'Basti', meaning: 'Worldly town/bustle' },
                { word: 'Sunni', meaning: 'Void of pristine silence' }
              ],
            },
            bhavarth: {
              hi: 'सतगुरु कबीर साहेब अवधूत को सम्बोधित करते हैं कि जंगल भागने की आवश्यकता नहीं है। संसार की भीड़ में रहते हुए भी चित्त को शून्य (परम शांत स्थिति) में स्थिर करना ही सच्चा ज्ञान विचार है।',
              pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਫ਼ਰਮਾਉਂਦੇ ਹਨ ਕਿ ਜੰਗਲਾਂ ਵਿੱਚ ਭਟਕਣ ਦੀ ਲੋੜ ਨਹੀਂ, ਸੰਸਾਰ ਵਿੱਚ ਰਹਿੰਦੇ ਹੋਏ ਵੀ ਮਨ ਨੂੰ ਸ਼ਾਂਤ ਰੱਖਣਾ ਅਸਲ ਗਿਆਨ ਹੈ।',
              en: 'Satguru Kabir Saheb counsels that fleeing to forests is unnecessary; true wisdom is maintaining inner stillness while actively fulfilling duties in the world.',
            },
            contemplation: {
              hi: 'हम संसार के कोलाहल में भी अपने अंतःकरण को एक शांत सरोवर की भांति बनाए रख सकते हैं, यदि हमारी सुरति सत्यनाम में टिकी रहे।',
              pb: 'ਸੰਸਾਰ ਦੇ ਸ਼ੋਰ ਵਿੱਚ ਵੀ ਅੰਦਰੋਂ ਸ਼ਾਂਤ ਰਹਿਣ ਦਾ ਯਤਨ ਕਰੋ।',
              en: 'Even amid outer commotion, our inner heart remains like a serene lake when anchored in the True Name.',
            },
            practicalApplication: {
              hi: 'दिनभर में जब भी अशांति या तनाव का अनुभव हो, तुरंत कुछ क्षण मौन होकर अपने श्वास के साथ सत्यनाम का स्मरण करें।',
              pb: 'ਜਦੋਂ ਵੀ ਤਣਾਅ ਮਹਿਸੂਸ ਹੋਵੇ, ਮੌਨ ਹੋ ਕੇ ਸਤਯਨਾਮ ਦਾ ਧਿਆਨ ਧਰੋ।',
              en: 'Whenever tension arises during work, pause in silent stillness for a few breaths and center awareness in Satyanaam.',
            },
            samarpanPrayer: {
              hi: 'हे साहेब! हमें ऐसी सहज समाधि का दान दीजिए कि संसार के द्वंद्व हमारे आंतरिक संतुलन को कभी भंग न कर सकें। ॥ साहेब बंदगी साहेब ॥',
              pb: 'ਹੇ ਸਾਹੇਬ! ਸਾਨੂੰ ਸਹਿਜ ਅਵਸਥਾ ਬਖਸ਼ੋ ਤਾਂ ਜੋ ਮਨ ਕਦੇ ਅਸ਼ਾਂਤ ਨਾ ਹੋਵੇ। ॥ ਸਾਹੇਬ ਬੰਦਗੀ ਸਾਹੇਬ ॥',
              en: 'O Saheb! Bless us with steady equanimity, so the dualities of worldly life never shake our inner peace. ॥ Saheb Bandagi Saheb ॥',
            },
          },
 'राग रामकली पदावली'
        ),
      ],
    },
    {
      id: 'granthavali-ch-3',
      chapterNumber: 3,
      title: {
        hi: '३. राग आसा पदावली',
        pb: '੩. ਰਾਗ ਆਸਾ ਪਦਾਵਲੀ',
        en: '3. Raag Asa Padavali',
      },
      subtitle: {
        hi: 'मंगलचार, आशा-उमंग एवं परमात्मा के प्रति एकनिष्ठ अनुराग',
        pb: 'ਮੰਗਲਚਾਰ ਤੇ ਸੱਚੀ ਪ੍ਰੀਤ ਦੇ ਸ਼ਬਦ',
        en: 'Hymns of Spiritual Aspiration and Joyous Praise',
      },
      description: {
        hi: 'राग आसा के प्रसिद्ध पद, जिसमें जीव-दुल्हन को मंगल गान गाने और सत्यनाम रूपी सुहाग को प्राप्त करने की प्रेरणा दी गई है।',
        pb: 'ਰਾਗ ਆਸਾ ਦੇ ਪਾਵਨ ਪਦ ਜਿਨ੍ਹਾਂ ਵਿੱਚ ਸੱਚੇ ਸੁਹਾਗ ਸਤਯਨਾਮ ਦੀ ਮਹਿਮਾ ਹੈ।',
        en: 'Uplifting hymns in Raag Asa inspiring the seeking soul to sing spiritual songs and embrace divine devotion.',
      },
      verses: [
        enrichVerseWith5Steps(
          {
            id: 'granthavali-v-3',
            type: 'shabad',
            lines: {
              hi: [
 '॥ सत्यनाम ॥',
 'दुलहिनी गावहु मंगलचार।',
 'हम घरि आए राजा राम भरतार॥',
 '॥ साहेब बंदगी साहेब ॥',
              ],
              pb: [
 '॥ ਸਤਯਨਾਮ ॥',
 'ਦੁਲਹਿਨੀ ਗਾਵਹੁ ਮੰਗਲਚਾਰ।',
 'ਹਮ ਘਰਿ ਆਏ ਰਾਜਾ ਰਾਮ ਭਰਤਾਰ॥',
 '॥ ਸਾਹੇਬ ਬੰਦਗੀ ਸਾਹੇਬ ॥',
              ],
              en: [
 '॥ Satyanaam ॥',
 'Sing songs of sacred rejoicing, O bridal souls!',
 'Into our inner home has stepped the Divine Master.',
 '॥ Saheb Bandagi Saheb ॥',
              ],
            },
            shabdarth: {
              hi: [
                { word: 'दुलहिनी', meaning: 'साधक जीवात्मा' },
                { word: 'मंगलचार', meaning: 'शुभ मंगल गान' },
                { word: 'भरतार', meaning: 'सतगुरु/परमात्मा' }
              ],
              pb: [
                { word: 'ਦੁਲਹਿਨੀ', meaning: 'ਜੀਵਾਤਮਾ' },
                { word: 'ਮੰਗਲਚਾਰ', meaning: 'ਸ਼ੁਭ ਗੀਤ' },
                { word: 'ਭਰਤਾਰ', meaning: 'ਸਤਗੁਰੂ' }
              ],
              en: [
                { word: 'Dulahini', meaning: 'Devoted soul' },
                { word: 'Mangalchaar', meaning: 'Hymns of spiritual celebration' },
                { word: 'Bhartaar', meaning: 'Beloved Satguru' }
              ],
            },
            bhavarth: {
              hi: 'सतगुरु कबीर साहेब समस्त साधकों को संबोधित करते हुए कहते हैं कि हे जीवात्माओं! अपने अंतःकरण में आध्यात्मिक उल्लास का मंगलाचरण करो, क्योंकि पूर्ण सतगुरु की कृपा से हमारे घट में परमात्मा का आगमन हुआ है।',
              pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਫ਼ਰਮਾਉਂਦੇ ਹਨ ਕਿ ਹੇ ਜੀਵ! ਖ਼ੁਸ਼ੀ ਦੇ ਮੰਗਲ ਗੀਤ ਗਾਓ ਕਿਉਂਕਿ ਸਤਗੁਰੂ ਦੀ ਕਿਰਪਾ ਨਾਲ ਹਿਰਦੇ ਵਿੱਚ ਪ੍ਰਭੂ ਪ੍ਰਗਟ ਹੋਏ ਹਨ।',
              en: 'Satguru Kabir Saheb invites all spiritual aspirants to rejoice, for through the grace of the True Master, the Divine Light shines within the heart.',
            },
            contemplation: {
              hi: 'भक्ति में कोई निराशा या उदासी नहीं है। सच्चा सुमिरन हमारे जीवन को उमंग, पवित्रता और अखंड आनंद से भर देता है।',
              pb: 'ਸੱਚੀ ਭਗਤੀ ਜੀਵਨ ਵਿੱਚ ਅਨੰਦ ਤੇ ਸ਼ਾਂਤੀ ਲਿਆਉਂਦੀ ਹੈ।',
              en: 'Authentic devotion harbors no gloom. Sincere remembrance infuses every moment with sacred joy and lightness.',
            },
            practicalApplication: {
              hi: 'सदा प्रसन्नचित्त रहें और अपने आसपास के वातावरण को भी प्रेम और उत्साह से आलोकित करें। कटुता का त्याग करें।',
              pb: 'ਹਮੇਸ਼ਾ ਪ੍ਰਸੰਨ ਰਹੋ ਅਤੇ ਸਭ ਨਾਲ ਪ੍ਰੇਮ ਵੰਡੋ।',
              en: 'Maintain cheerful gratitude and radiate warmth to all around us, casting aside all bitterness.',
            },
            samarpanPrayer: {
              hi: 'हे सतगुरु साहेब! हमारे हृदय में निरंतर अपने नाम का मंगल उत्सव बनाए रखें। हमारी वाणी सदा आपके गुण गाए। ॥ साहेब बंदगी साहेब ॥',
              pb: 'ਹੇ ਸਤਗੁਰੂ ਸਾਹੇਬ! ਸਾਡੀ ਰਸਨਾ ਸਦਾ ਤੁਹਾਡਾ ਨਾਮ ਜਪੇ। ॥ ਸਾਹੇਬ ਬੰਦਗੀ ਸਾਹੇਬ ॥',
              en: 'O Satguru Saheb! Let our speech perpetually sing Your holy praise and let our hearts remain filled with divine bliss. ॥ Saheb Bandagi Saheb ॥',
            },
          },
 'राग आसा पदावली'
        ),
      ],
    },
    {
      id: 'granthavali-ch-4',
      chapterNumber: 4,
      title: {
        hi: '४. राग सोरठि पदावली',
        pb: '੪. ਰਾਗ ਸੋਰਠਿ ਪਦਾਵਲੀ',
        en: '4. Raag Sorathi Padavali',
      },
      subtitle: {
        hi: 'मन का रंगना, बाह्य भेष का त्याग एवं अंतःकरण की शुद्धि',
        pb: 'ਮਨ ਦੀ ਸ਼ੁੱਧਤਾ ਤੇ ਬਾਹਰੀ ਭੇਖ ਦਾ ਤਿਆਗ',
        en: 'Inward Purity vs Outward Religious Guises',
      },
      description: {
        hi: 'राग सोरठि में संकलित प्रसिद्ध पद, जिसमें कपड़ों को गेरुआ रंगने के बजाय मन को भक्ति के रंग में रंगने की सीख दी गई है।',
        pb: 'ਰਾਗ ਸੋਰਠਿ ਦੇ ਸ਼ਬਦ ਜੋ ਮਨ ਨੂੰ ਰੰਗਣ ਦੀ ਸਿੱਖਿਆ ਦਿੰਦੇ ਹਨ।',
        en: 'Famous hymns in Raag Sorathi urging seekers to dye the mind in devotion rather than merely wearing saffron clothes.',
      },
      verses: [
        enrichVerseWith5Steps(
          {
            id: 'granthavali-v-4',
            type: 'shabad',
            lines: {
              hi: [
 '॥ सत्यनाम ॥',
 'मन ना रँगाये, रँगाये जोगी कपड़ा।',
 'आसन मारि मंदिर में बैठे, नाम छांड़ि पूजन लागे पथरा॥',
 '॥ साहेब बंदगी साहेब ॥',
              ],
              pb: [
 '॥ ਸਤਯਨਾਮ ॥',
 'ਮਨ ਨਾ ਰੰਗਾਏ, ਰੰਗਾਏ ਜੋਗੀ ਕਪੜਾ।',
 'ਆਸਨ ਮਾਰਿ ਮੰਦਿਰ ਮੇਂ ਬੈਠੇ, ਨਾਮ ਛਾਂੜਿ ਪੂਜਨ ਲਾਗੇ ਪਥਰਾ॥',
 '॥ ਸਾਹੇਬ ਬੰਦਗੀ ਸਾਹੇਬ ॥',
              ],
              en: [
 '॥ Satyanaam ॥',
 'You dyed your outer clothes, O ascetic, but failed to dye your mind.',
 'Sitting in postured stillness within walls, you abandoned the True Name to worship stones.',
 '॥ Saheb Bandagi Saheb ॥',
              ],
            },
            shabdarth: {
              hi: [
                { word: 'मन ना रँगाये', meaning: 'मन को भक्ति में नहीं रंगा' },
                { word: 'आसन मारि', meaning: 'समाधि का बाह्य ढोंग' },
                { word: 'पथरा', meaning: 'निर्जीव पत्थर' }
              ],
              pb: [
                { word: 'ਜੋਗੀ', meaning: 'ਸਾਧੂ' },
                { word: 'ਆਸਨ', meaning: 'ਸਮਾਧੀ' },
                { word: 'ਪਥਰਾ', meaning: 'ਪੱਥਰ' }
              ],
              en: [
                { word: 'Man na rangaaye', meaning: 'Mind left undyed in love' },
                { word: 'Aasan maari', meaning: 'Rigid physical posture' },
                { word: 'Pathra', meaning: 'Lifeless stone' }
              ],
            },
            bhavarth: {
              hi: 'सतगुरु कबीर साहेब बाह्य भेषधारियों को समझाते हैं कि केवल गेरुए वस्त्र पहन लेने से कोई साधु नहीं बनता। यदि मन में वासनाएं भरी हैं और सत्यनाम का सुमिरन नहीं है, तो सब साधन निष्फल हैं। मन को रंगना ही सच्ची साधना है।',
              pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਸਮਝਾਉਂਦੇ ਹਨ ਕਿ ਕੱਪੜੇ ਰੰਗਣ ਨਾਲ ਕੁਝ ਨਹੀਂ ਹੁੰਦਾ, ਮਨ ਨੂੰ ਸਤਯਨਾਮ ਦੇ ਰੰਗ ਵਿੱਚ ਰੰਗੋ।',
              en: 'Satguru Kabir Saheb emphasizes that dyeing outward robes does not make one holy; authentic spirituality requires dyeing the mind in the truthful color of Satyanaam.',
            },
            contemplation: {
              hi: 'हम विचार करें कि क्या हम केवल लोगों को प्रभावित करने के लिए धार्मिक आचरण करते हैं, अथवा एकांत में भी हमारा आचरण उतना ही निष्कलंक और सत्यनिष्ठ है?',
              pb: 'ਵਿਚਾਰ ਕਰੋ ਕਿ ਕੀ ਸਾਡਾ ਮਨ ਸੱਚਮੁੱਚ ਸ਼ੁੱਧ ਹੈ ਜਾਂ ਸਿਰਫ਼ ਬਾਹਰੀ ਦਿਖਾਵਾ ਹੈ।',
              en: 'Examine whether our spiritual standards are kept only for public display, or if we remain just as sincere in absolute solitude.',
            },
            practicalApplication: {
              hi: 'बाहरी दिखावे और प्रदर्शन से बचें। अपने अंतःकरण को द्वेष, छल और कपट से मुक्त करके सत्यनाम में लीन रखें।',
              pb: 'ਦਿਖਾਵੇ ਤੋਂ ਬਚੋ ਅਤੇ ਦਿਲ ਨੂੰ ਸਾਫ਼ ਰੱਖੋ।',
              en: 'Refrain from ostentation. Strive for transparency of character, cleansing the heart of prejudice and deceit.',
            },
            samarpanPrayer: {
              hi: 'हे साहेब! हमारे मन को अपने नाम के सच्चे रंग में रंग दीजिए, ताकि हमारा जीवन कपट-रहित और निर्मल बन सके। ॥ साहेब बंदगी साहेब ॥',
              pb: 'ਹੇ ਸਾਹੇਬ! ਸਾਡੇ ਮਨ ਨੂੰ ਆਪਣੇ ਸੱਚੇ ਪ੍ਰੇਮ ਵਿੱਚ ਰੰਗੋ। ॥ ਸਾਹੇਬ ਬੰਦਗੀ ਸਾਹੇਬ ॥',
              en: 'O Saheb! Dye our mind in the indelible color of Your True Name, making our conduct pure and transparent. ॥ Saheb Bandagi Saheb ॥',
            },
          },
 'राग सोरठि पदावली'
        ),
      ],
    },
    {
      id: 'granthavali-ch-5',
      chapterNumber: 5,
      title: {
        hi: '५. राग भैरव पदावली',
        pb: '੫. ਰਾਗ ਭੈਰਵ ਪਦਾਵਲੀ',
        en: '5. Raag Bhairav Padavali',
      },
      subtitle: {
        hi: 'सहज समाधि, निडरता एवं घट में अखंड सत्य साक्षात्कार',
        pb: 'ਸਹਿਜ ਸਮਾਧੀ ਤੇ ਨਿਰਭਉ ਅਵਸਥਾ ਦੇ ਸ਼ਬਦ',
        en: 'Fearless Realization and Constant Sahaj Devotion',
      },
      description: {
        hi: 'राग भैरव में गाए जाने वाले गंभीर पद, जिसमें साधक को निडर होकर सतगुरु की सहज समाधि में लीन रहने का निर्देश है।',
        pb: 'ਰਾਗ ਭੈਰਵ ਦੇ ਗੰਭੀਰ ਸ਼ਬਦ ਜੋ ਸਹਿਜ ਸਮਾਧੀ ਦਾ ਰਸਤਾ ਦਿਖਾਉਂਦੇ ਹਨ।',
        en: 'Profound hymns in Raag Bhairav celebrating the natural contemplation that continues through all activities.',
      },
      verses: [
        enrichVerseWith5Steps(
          {
            id: 'granthavali-v-5',
            type: 'shabad',
            lines: {
              hi: [
 '॥ सत्यनाम ॥',
 'संतौ सहज समाधि भली।',
 'सांईं ते मिलन भयो जा दिन ते, सुरति न अंत चली॥',
 '॥ साहेब बंदगी साहेब ॥',
              ],
              pb: [
 '॥ ਸਤਯਨਾਮ ॥',
 'ਸੰਤੌ ਸਹਜ ਸਮਾਧਿ ਭਲੀ।',
 'ਸਾਂਈਂ ਤੇ ਮਿਲਨ ਭਯੋ ਜਾ ਦਿਨ ਤੇ, ਸੁਰਤਿ ਨ ਅੰਤ ਚਲੀ॥',
 '॥ ਸਾਹੇਬ ਬੰਦਗੀ ਸਾਹੇਬ ॥',
              ],
              en: [
 '॥ Satyanaam ॥',
 'O holy saints! Sublime indeed is the natural state of Sahaj Samadhi.',
 'Ever since the day union with the Master occurred, my attention wanders no more.',
 '॥ Saheb Bandagi Saheb ॥',
              ],
            },
            shabdarth: {
              hi: [
                { word: 'सहज समाधि', meaning: 'उठते-बैठते स्वाभाविक ध्यान' },
                { word: 'सांईं', meaning: 'परमपिता सतगुरु' },
                { word: 'सुरति न अंत चली', meaning: 'ध्यान अन्यत्र नहीं भटकता' }
              ],
              pb: [
                { word: 'ਸਹਜ ਸਮਾਧਿ', meaning: 'ਸੁਭਾਵਿਕ ਧਿਆਨ' },
                { word: 'ਸਾਂਈਂ', meaning: 'ਪਰਮਾਤਮਾ' },
                { word: 'ਸੁਰਤਿ', meaning: 'ਧਿਆਨ' }
              ],
              en: [
                { word: 'Sahaj Samadhi', meaning: 'Effortless continuous devotion' },
                { word: 'Saanyi', meaning: 'Supreme Satguru' },
                { word: 'Surati na ant chali', meaning: 'Attention never wanders' }
              ],
            },
            bhavarth: {
              hi: 'सतगुरु कबीर साहेब सहज समाधि की महिमा बताते हैं कि जब साधक को सतगुरु के माध्यम से सत्य का साक्षात्कार हो जाता है, तब उसे आंखें मूंदकर किसी विशेष मुद्रा में बैठने की अनिवार्यता नहीं रहती; उसका हर कर्म ही पूजा बन जाता है।',
              pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਫ਼ਰਮਾਉਂਦੇ ਹਨ ਕਿ ਸਹਿਜ ਸਮਾਧੀ ਉਹ ਹੈ ਜਿੱਥੇ ਹਰ ਕੰਮ ਕਰਦੇ ਹੋਏ ਵੀ ਮਨ ਸਤਗੁਰੂ ਨਾਲ ਜੁੜਿਆ ਰਹਿੰਦਾ ਹੈ।',
              en: 'Satguru Kabir Saheb extols Sahaj Samadhi: once awareness touches divine reality through the Satguru, every gesture and breath becomes continuous worship.',
            },
            contemplation: {
              hi: 'क्या हम काम करते हुए भी ईश्वर को याद रख सकते हैं? हाथ काम में और सुरति सत्यनाम में—यही गृहस्थ साधक की सबसे श्रेष्ठ साधना है।',
              pb: 'ਹੱਥ ਕਾਰ ਵੱਲ ਤੇ ਦਿਲ ਯਾਰ ਵੱਲ—ਇਹੀ ਸੱਚੀ ਸਾਧਨਾ ਹੈ।',
              en: 'Hands engaged in righteous work while the heart rests in the Beloved—this is the highest discipline of a spiritual householder.',
            },
            practicalApplication: {
              hi: 'कार्यालय, व्यापार या घर के कार्यों के बीच-बीच में निरंतर सत्यनाम का आंतरिक सुमिरन करते रहें।',
              pb: 'ਕੰਮ ਕਰਦੇ ਹੋਏ ਵੀ ਮਨ ਹੀ ਮਨ ਸਤਯਨਾਮ ਸਿਮਰਦੇ ਰਹੋ।',
              en: 'Maintain silent inner mindfulness of Satyanaam while going about daily duties at work or home.',
            },
            samarpanPrayer: {
              hi: 'हे साहेब! हमें ऐसी कृपा दें कि हमारा उठना, बैठना, चलना और बोलना सब आपकी पावन स्मृति में समा जाए। ॥ साहेब बंदगी साहेब ॥',
              pb: 'ਹੇ ਸਾਹੇਬ! ਸਾਡਾ ਹਰ ਕਰਮ ਤੁਹਾਡੀ ਯਾਦ ਵਿੱਚ ਗੁਜ਼ਰੇ। ॥ ਸਾਹੇਬ ਬੰਦਗੀ ਸਾਹੇਬ ॥',
              en: 'O Saheb! May our rising, sitting, speaking, and walking be sanctified in Your sweet remembrance. ॥ Saheb Bandagi Saheb ॥',
            },
          },
 'राग भैरव पदावली'
        ),
      ],
    },
    {
      id: 'granthavali-ch-6',
      chapterNumber: 6,
      title: {
        hi: '६. राग बिलावल पदावली',
        pb: '੬. ਰਾਗ ਬਿਲਾਵਲ ਪਦਾਵਲੀ',
        en: '6. Raag Bilawal Padavali',
      },
      subtitle: {
        hi: 'घट-घट वासी परमात्मा की खोज एवं बाह्य तीर्थों की व्यर्थता',
        pb: 'ਹਿਰਦੇ ਅੰਦਰ ਰੱਬ ਦੀ ਭਾਲ ਦੇ ਪਾਵਨ ਸ਼ਬਦ',
        en: 'The Indwelling Divine within Every Heart',
      },
      description: {
        hi: 'राग बिलावल का अमर पद "मोको कहाँ ढूँढ़े रे बंदे, मैं तो तेरे पास में", जिसमें परमात्मा की सर्वव्यापकता प्रतिपादित है।',
        pb: 'ਰਾਗ ਬਿਲਾਵਲ ਦਾ ਪ੍ਰਸਿੱਧ ਸ਼ਬਦ "ਮੋਕੋ ਕਹਾਂ ਢੂੰਢੇ ਰੇ ਬੰਦੇ"।',
        en: 'The immortal hymn in Raag Bilawal reminding humanity that the Divine is not found in distant shrines but in one’s own breath.',
      },
      verses: [
        enrichVerseWith5Steps(
          {
            id: 'granthavali-v-6',
            type: 'shabad',
            lines: {
              hi: [
 '॥ सत्यनाम ॥',
 'मोको कहाँ ढूँढ़े रे बंदे, मैं तो तेरे पास में।',
 'ना मैं देवल ना मैं मसजिद, ना काबे कैलास में॥',
 '॥ साहेब बंदगी साहेब ॥',
              ],
              pb: [
 '॥ ਸਤਯਨਾਮ ॥',
 'ਮੋਕੋ ਕਹਾਂ ਢੂੰਢੇ ਰੇ ਬੰਦੇ, ਮੈਂ ਤੋ ਤੇਰੇ ਪਾਸ ਮੇਂ।',
 'ਨਾ ਮੈਂ ਦੇਵਲ ਨਾ ਮੈਂ ਮਸਜਿਦ, ਨਾ ਕਾਬੇ ਕੈਲਾਸ ਮੇਂ॥',
 '॥ ਸਾਹੇਬ ਬੰਦਗੀ ਸਾਹੇਬ ॥',
              ],
              en: [
 '॥ Satyanaam ॥',
 'Where do you seek Me, O seeker? Look within—I am right beside you.',
 'Neither dwell I in temple nor mosque; neither in Kaaba nor upon Kailash.',
 '॥ Saheb Bandagi Saheb ॥',
              ],
            },
            shabdarth: {
              hi: [
                { word: 'देवल', meaning: 'मंदिर/देवालय' },
                { word: 'पास में', meaning: 'घट के भीतर' },
                { word: 'काबे कैलास', meaning: 'बाह्य तीर्थ स्थान' }
              ],
              pb: [
                { word: 'ਦੇਵਲ', meaning: 'ਮੰਦਰ' },
                { word: 'ਪਾਸ ਮੇਂ', meaning: 'ਹਿਰਦੇ ਵਿੱਚ' },
                { word: 'ਕੈਲਾਸ', meaning: 'ਤੀਰਥ' }
              ],
              en: [
                { word: 'Dewal', meaning: 'Temple edifice' },
                { word: 'Paas mein', meaning: 'Dwelling within the heart' },
                { word: 'Kaabe/Kailash', meaning: 'External pilgrim shrines' }
              ],
            },
            bhavarth: {
              hi: 'सतगुरु कबीर साहेब स्पष्ट करते हैं कि परमात्मा किसी ईंट-पत्थर के भवन या तीर्थों में सीमित नहीं है। वह तो प्रत्येक जीव के श्वास-श्वास में विद्यमान है। यदि सच्चा विश्वास और प्रेम हो, तो एक पल की खोज में घट के भीतर ही उसके दर्शन हो जाते हैं।',
              pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਫ਼ਰਮਾਉਂਦੇ ਹਨ ਕਿ ਪ੍ਰਭੂ ਬਾਹਰੀ ਤੀਰਥਾਂ ਵਿੱਚ ਨਹੀਂ, ਹਰ ਜੀਵ ਦੇ ਦਿਲ ਅੰਦਰ ਵੱਸਦਾ ਹੈ।',
              en: 'Satguru Kabir Saheb proclaims that the Creator is never confined to stone edifices or pilgrimages; the Beloved dwells intimately within the seeker’s own breath.',
            },
            contemplation: {
              hi: 'हम ईश्वर को दूर आकाश में या किसी विशेष स्थान पर ढूंढते हैं, जबकि वह हमारे हृदय में अत्यंत निकट विराजमान है। अपनी दृष्टि को बाहर से हटाकर भीतर मोड़ें।',
              pb: 'ਪ੍ਰਭੂ ਕਿਤੇ ਦੂਰ ਨਹੀਂ, ਸਾਡੇ ਆਪਣੇ ਹਿਰਦੇ ਵਿੱਚ ਹੈ; ਅੰਦਰ ਝਾਤੀ ਮਾਰੋ।',
              en: 'We search across distant horizons, forgetting that the Infinite Presence vibrates in the quiet sanctuary of our own soul.',
            },
            practicalApplication: {
              hi: 'किसी भी प्राणी को कष्ट न पहुँचाएं, क्योंकि घट-घट में वही साहेब विराजमान है। सबके प्रति आदर और प्रेम भाव रखें।',
              pb: 'ਕਿਸੇ ਦਾ ਦਿਲ ਨਾ ਦੁਖਾਓ ਕਿਉਂਕਿ ਸਭ ਵਿੱਚ ਪ੍ਰਭੂ ਦੀ ਜੋਤ ਹੈ।',
              en: 'Harm no living being, for the same divine radiance animates every life. Greet everyone with heartfelt respect.',
            },
            samarpanPrayer: {
              hi: 'हे घट-घट वासी साहेब! हमें अपने भीतर आपके पावन दर्शन की समझ प्रदान कीजिए। हमारा मन व्यर्थ की भटकाव से मुक्त हो। ॥ साहेब बंदगी साहेब ॥',
              pb: 'ਹੇ ਅੰਤਰਜਾਮੀ ਸਾਹੇਬ! ਸਾਨੂੰ ਆਪਣੇ ਅੰਦਰ ਤੁਹਾਡੇ ਦਰਸ਼ਨ ਕਰਨ ਦੀ ਸੋਝੀ ਬਖਸ਼ੋ। ॥ ਸਾਹੇਬ ਬੰਦਗੀ ਸਾਹੇਬ ॥',
              en: 'O Indwelling Saheb! Bestow the intuitive clarity to perceive You right within, freeing us from aimless seeking. ॥ Saheb Bandagi Saheb ॥',
            },
          },
 'राग बिलावल पदावली'
        ),
      ],
    },
    {
      id: 'granthavali-ch-7',
      chapterNumber: 7,
      title: {
        hi: '७. राग धनासरी पदावली',
        pb: '੭. ਰਾਗ ਧਨਾਸਰੀ ਪਦਾਵਲੀ',
        en: '7. Raag Dhanasari Padavali',
      },
      subtitle: {
        hi: 'परम कृतज्ञता, भक्ति की निर्मलता एवं गुरु कृपा गान',
        pb: 'ਸ਼ੁਕਰਾਨਾ ਤੇ ਭਗਤੀ ਦੀ ਨਿਰਮਲਤਾ ਦੇ ਸ਼ਬਦ',
        en: 'Devotional Gratitude and Purity of the Heart',
      },
      description: {
        hi: 'राग धनासरी में संकलित पद, जिसमें सतगुरु की असीम कृपा के प्रति कृतज्ञता और आत्म-समर्पण की भावना प्रवाहित होती है।',
        pb: 'ਰਾਗ ਧਨਾਸਰੀ ਦੇ ਸ਼ਬਦ ਜੋ ਗੁਰੂ ਕਿਰਪਾ ਦਾ ਸ਼ੁਕਰਾਨਾ ਕਰਦੇ ਹਨ।',
        en: 'Lyrical hymns in Raag Dhanasari offering humble gratitude for the unfathomable grace of the True Master.',
      },
      verses: [
        enrichVerseWith5Steps(
          {
            id: 'granthavali-v-7',
            type: 'shabad',
            lines: {
              hi: [
 '॥ सत्यनाम ॥',
 'सनक सनंदन जय जयकारा, अगम अपार सुहाई।',
 'सतगुरु मिले तो भरम मिटाया, सत्यनाम लौ लाई॥',
 '॥ साहेब बंदगी साहेब ॥',
              ],
              pb: [
 '॥ ਸਤਯਨਾਮ ॥',
 'ਸਨਕ ਸਨੰਦਨ ਜਯ ਜਯਕਾਰਾ, ਅਗਮ ਅਪਾਰ ਸੁਹਾਈ।',
 'ਸਤਗੁਰੂ ਮਿਲੇ ਤੋ ਭਰਮ ਮਿਟਾਯਾ, ਸਤਯਨਾਮ ਲੌ ਲਾਈ॥',
 '॥ ਸਾਹੇਬ ਬੰਦਗੀ ਸਾਹੇਬ ॥',
              ],
              en: [
 '॥ Satyanaam ॥',
 'The great ancient sages sing glories of the Unfathomable Supreme.',
 'When the True Satguru was met, all delusions vanished, attuning the soul to the eternal flame of Satyanaam.',
 '॥ Saheb Bandagi Saheb ॥',
              ],
            },
            shabdarth: {
              hi: [
                { word: 'अगम अपार', meaning: 'असीम एवं अनंत' },
                { word: 'भरम मिटाया', meaning: 'संशय नष्ट किया' },
                { word: 'लौ लाई', meaning: 'अखंड ध्यान लगाया' }
              ],
              pb: [
                { word: 'ਅਗਮ ਅਪਾਰ', meaning: 'ਬੇਅੰਤ' },
                { word: 'ਭਰਮ ਮਿਟਾਯਾ', meaning: 'ਸੰਸੇ ਦੂਰ ਕੀਤੇ' },
                { word: 'ਲੌ ਲਾਈ', meaning: 'ਪ੍ਰੀਤ ਜੋੜੀ' }
              ],
              en: [
                { word: 'Agam Apaar', meaning: 'Boundless and infinite' },
                { word: 'Bharam mitaaya', meaning: 'Dissolved all illusions' },
                { word: 'Lau laayi', meaning: 'Ignited devotional absorption' }
              ],
            },
            bhavarth: {
              hi: 'सतगुरु कबीर साहेब बताते हैं कि जब हमें पूर्ण सतगुरु की प्राप्ति होती है, तो वे हमारे सभी संशय और अज्ञान को एक क्षण में दूर कर देते हैं और हमारा चित्त सत्यनाम के अखंड प्रकाश में जोड़ देते हैं।',
              pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਫ਼ਰਮਾਉਂਦੇ ਹਨ ਕਿ ਸਤਗੁਰੂ ਦੀ ਮਿਹਰ ਨਾਲ ਸਾਰੇ ਵਹਿਮ ਮਿਟ ਜਾਂਦੇ ਹਨ ਅਤੇ ਸਤਯਨਾਮ ਦੀ ਲੌਅ ਲੱਗਦੀ ਹੈ।',
              en: 'Satguru Kabir Saheb rejoices that meeting the True Master clears centuries of doubts, anchoring the heart in the steady radiance of the Word.',
            },
            contemplation: {
              hi: 'हमें जो भी ज्ञान या सद्बुद्धि प्राप्त हुई है, वह सब सतगुरु की ही कृपा है। इस कृपा के प्रति सदैव कृतज्ञता का भाव रखना ही सच्ची शिष्यता है।',
              pb: 'ਜੋ ਕੁਝ ਵੀ ਮਿਲਿਆ ਹੈ, ਉਹ ਸਤਗੁਰੂ ਦੀ ਦਾਤ ਹੈ; ਸਦਾ ਸ਼ੁਕਰਗੁਜ਼ਾਰ ਰਹੋ।',
              en: 'All wisdom and insight we possess flow from the grace of the Satguru. Living in quiet gratitude is the hallmark of true discipleship.',
            },
            practicalApplication: {
              hi: 'जीवन में जब भी सफलता या शांति मिले, उसका श्रेय अपने अहंकार को देने के बजाय सतगुरु को समर्पित करें।',
              pb: 'ਹਰ ਸਫ਼ਲਤਾ ਲਈ ਸਤਗੁਰੂ ਦਾ ਸ਼ੁਕਰਾਨਾ ਕਰੋ।',
              en: 'Attribute every blessing and success to the Divine Master’s kindness rather than feeding personal ego.',
            },
            samarpanPrayer: {
              hi: 'हे सतगुरु! आपका कोटि-कोटि धन्यवाद कि आपने हमें अंधकार से निकाल कर सत्यनाम का मार्ग दिखाया। ॥ साहेब बंदगी साहेब ॥',
              pb: 'ਹੇ ਸਤਗੁਰੂ! ਤੁਹਾਡਾ ਲੱਖ-ਲੱਖ ਸ਼ੁਕਰ ਹੈ ਕਿ ਸਾਨੂੰ ਸੱਚਾ ਰਾਹ ਬਖਸ਼ਿਆ। ॥ ਸਾਹੇਬ ਬੰਦਗੀ ਸਾਹੇਬ ॥',
              en: 'O Satguru! Countless thanks to You for lifting us from darkness and unveiling the highway of Satyanaam. ॥ Saheb Bandagi Saheb ॥',
            },
          },
 'राग धनासरी पदावली'
        ),
      ],
    },
    {
      id: 'granthavali-ch-8',
      chapterNumber: 8,
      title: {
        hi: '८. राग मारू पदावली',
        pb: '੮. ਰਾਗ ਮਾਰੂ ਪਦਾਵਲੀ',
        en: '8. Raag Maru Padavali',
      },
      subtitle: {
        hi: 'वीर भाव की साधना, काल से संग्राम एवं सच्चे शूरवीर का लक्षण',
        pb: 'ਸੱਚੀ ਸੂਰਮਤਾ ਤੇ ਕਾਲ ਨਾਲ ਸੰਘਰਸ਼ ਦੇ ਸ਼ਬਦ',
        en: 'Spiritual Valour, Overcoming Temptation & the True Hero',
      },
      description: {
        hi: 'राग मारू के ओजस्वी पद, जिसमें काम-क्रोध और माया रूपी शत्रु को परास्त करने वाले साधक को सच्चा शूरवीर कहा गया है।',
        pb: 'ਰਾਗ ਮਾਰੂ ਦੇ ਵੀਰ ਰਸ ਵਾਲੇ ਸ਼ਬਦ ਜੋ ਵਿਕਾਰਾਂ ਨੂੰ ਜਿੱਤਣ ਦੀ ਪ੍ਰੇਰਨਾ ਦਿੰਦੇ ਹਨ।',
        en: 'Heroic spiritual hymns in Raag Maru honoring the seeker who battles inner weaknesses to attain spiritual mastery.',
      },
      verses: [
        enrichVerseWith5Steps(
          {
            id: 'granthavali-v-8',
            type: 'shabad',
            lines: {
              hi: [
 '॥ सत्यनाम ॥',
 'साधो सो सतगुरु मोहि भावै।',
 'जो घट भीतर शब्द सुनावै, भरम करम सब दूर बहावै॥',
 '॥ साहेब बंदगी साहेब ॥',
              ],
              pb: [
 '॥ ਸਤਯਨਾਮ ॥',
 'ਸਾਧੋ ਸੋ ਸਤਗੁਰੂ ਮੋਹਿ ਭਾਵੈ।',
 'ਜੋ ਘਟ ਭੀਤਰ ਸ਼ਬਦ ਸੁਨਾਵੈ, ਭਰਮ ਕਰਮ ਸਭ ਦੂਰ ਬਹਾਵੈ॥',
 '॥ ਸਾਹੇਬ ਬੰਦਗੀ ਸਾਹੇਬ ॥',
              ],
              en: [
 '॥ Satyanaam ॥',
 'O holy seekers! He alone is the True Satguru who pleases my heart,',
 'Who awakens the Word within the inner vessel and washes away all illusions and karmic bindings.',
 '॥ Saheb Bandagi Saheb ॥',
              ],
            },
            shabdarth: {
              hi: [
                { word: 'मोहि भावै', meaning: 'मुझे प्रिय लगता है' },
                { word: 'शब्द सुनावै', meaning: 'अनाहत सार-शब्द का अनुभव कराए' },
                { word: 'भरम करम', meaning: 'अंधविश्वास व कर्म-बंधन' }
              ],
              pb: [
                { word: 'ਮੋਹਿ ਭਾਵੈ', meaning: 'ਮੈਨੂੰ ਪਿਆਰਾ ਲੱਗਦਾ ਹੈ' },
                { word: 'ਸ਼ਬਦ ਸੁਨਾਵੈ', meaning: 'ਅੰਦਰਲਾ ਸ਼ਬਦ ਸੁਣਾਏ' },
                { word: 'ਭਰਮ ਕਰਮ', meaning: 'ਕਰਮਕਾਂਡ' }
              ],
              en: [
                { word: 'Mohi bhaavai', meaning: 'Delights my heart' },
                { word: 'Shabd sunaavai', meaning: 'Awakens the inner Word' },
                { word: 'Bharam karam', meaning: 'Superstition and ritualism' }
              ],
            },
            bhavarth: {
              hi: 'सतगुरु कबीर साहेब स्पष्ट करते हैं कि सच्चा सतगुरु वही है जो साधक को बाहर भटकाने के बजाय उसके अपने घट के भीतर अनहद शब्द का प्रत्यक्ष अनुभव करा दे और उसके समस्त भरम-जंजाल समाप्त कर दे।',
              pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਫ਼ਰਮਾਉਂਦੇ ਹਨ ਕਿ ਸੱਚਾ ਸਤਗੁਰੂ ਉਹ ਹੈ ਜੋ ਅੰਦਰਲਾ ਸ਼ਬਦ ਸੁਣਾ ਕੇ ਸਾਰੇ ਵਹਿਮ ਮਿਟਾ ਦੇਵੇ।',
              en: 'Satguru Kabir Saheb declares that the genuine Master never leads seekers on fruitless outer quests, but opens the ear of the soul to the inner unstruck Word.',
            },
            contemplation: {
              hi: 'सच्चा शूरवीर वह नहीं जो बाहर तलवार चलाता है, अपितु वह है जो अपने मन के विकारों—क्रोध, लोभ, अहंकार—पर विजय प्राप्त करता है।',
              pb: 'ਅਸਲ ਸੂਰਮਾ ਉਹ ਹੈ ਜੋ ਆਪਣੇ ਮਨ ਦੇ ਵਿਕਾਰਾਂ ਨੂੰ ਜਿੱਤਦਾ ਹੈ।',
              en: 'The true warrior is not one who wields a sword outwardly, but one who conquers the inner demons of pride, anger, and desire.',
            },
            practicalApplication: {
              hi: 'जब भी मन में क्रोध या वासना का वेग उठे, तुरंत रुक जाएं और विवेक की तलवार से उस वेग को शांत करें।',
              pb: 'ਕ੍ਰੋਧ ਤੇ ਕਾਮ ਆਉਣ ਵੇਲੇ ਸ਼ਾਂਤ ਹੋ ਕੇ ਵਿਵੇਕ ਦੀ ਵਰਤੋਂ ਕਰੋ।',
              en: 'When waves of anger or lust arise, pause firmly and dismantle them with the weapon of discerning awareness.',
            },
            samarpanPrayer: {
              hi: 'हे साहेब! हमें मन और माया के विरुद्ध इस आंतरिक संग्राम में विजयी होने का आत्मबल प्रदान कीजिए। ॥ साहेब बंदगी साहेब ॥',
              pb: 'ਹੇ ਸਾਹੇਬ! ਸਾਨੂੰ ਵਿਕਾਰਾਂ ਨੂੰ ਜਿੱਤਣ ਦਾ ਆਤਮਿਕ ਬਲ ਬਖਸ਼ੋ। ॥ ਸਾਹੇਬ ਬੰਦਗੀ ਸਾਹੇਬ ॥',
              en: 'O Saheb! Grant us spiritual resilience to emerge victorious in the inner battle against delusion and ego. ॥ Saheb Bandagi Saheb ॥',
            },
          },
 'राग मारू पदावली'
        ),
      ],
    },
    {
      id: 'granthavali-ch-9',
      chapterNumber: 9,
      title: {
        hi: '९. राग केदारा एवं सारंग पदावली',
        pb: '੯. ਰਾਗ ਕੇਦਾਰਾ ਤੇ ਸਾਰੰਗ ਪਦਾਵਲੀ',
        en: '9. Raag Kedara & Sarang Padavali',
      },
      subtitle: {
        hi: 'परम दीनता, सत्यनाम की डोरी एवं अहंकार का पूर्ण विसर्जन',
        pb: 'ਨਿਮਰਤਾ ਤੇ ਹੰਕਾਰ ਦੇ ਤਿਆਗ ਦੇ ਸ਼ਬਦ',
        en: 'Utter Humility, Surrender and Dissolution of Pride',
      },
      description: {
        hi: 'राग केदारा एवं सारंग में रचे गए पद, जिसमें साधक स्वयं को साहेब के चरणों का दास मानकर पूर्ण शरणागति व्यक्त करता है।',
        pb: 'ਰਾਗ ਕੇਦਾਰਾ ਤੇ ਸਾਰੰਗ ਦੇ ਨਿਮਰਤਾ ਭਰੇ ਪਾਵਨ ਸ਼ਬਦ।',
        en: 'Heart-melting hymns in Raag Kedara and Sarang embodying total humility and surrender at the feet of the Master.',
      },
      verses: [
        enrichVerseWith5Steps(
          {
            id: 'granthavali-v-9',
            type: 'shabad',
            lines: {
              hi: [
 '॥ सत्यनाम ॥',
 'कबीर कूता राम का, मुतिया मेरा नाउँ।',
 'गले राम की जेवड़ी, जित खैंचे तित जाउँ॥',
 '॥ साहेब बंदगी साहेब ॥',
              ],
              pb: [
 '॥ ਸਤਯਨਾਮ ॥',
 'ਕਬੀਰ ਕੂਤਾ ਰਾਮ ਕਾ, ਮੁਤੀਆ ਮੇਰਾ ਨਾਉਂ।',
 'ਗਲੇ ਰਾਮ ਕੀ ਜੇਵੜੀ, ਜਿਤ ਖੈਂਚੇ ਤਿਤ ਜਾਉਂ॥',
 '॥ ਸਾਹੇਬ ਬੰਦਗੀ ਸਾਹੇਬ ॥',
              ],
              en: [
 '॥ Satyanaam ॥',
 'Kabir declares himself the faithful dog of the Supreme Beloved, named Motiya.',
 'The leash of the Master rests gently around my neck; wherever He leads, there I gladly go.',
 '॥ Saheb Bandagi Saheb ॥',
              ],
            },
            shabdarth: {
              hi: [
                { word: 'कूता', meaning: 'निष्ठावान सेवक' },
                { word: 'जेवड़ी', meaning: 'प्रेम की पावन डोरी' },
                { word: 'तित जाउँ', meaning: 'उधर ही जाता हूँ' }
              ],
              pb: [
                { word: 'ਕੂਤਾ', meaning: 'ਵਫ਼ਾਦਾਰ ਸੇਵਕ' },
                { word: 'ਜੇਵੜੀ', meaning: 'ਪ੍ਰੇਮ ਦੀ ਰੱਸੀ' },
                { word: 'ਤਿਤ ਜਾਉਂ', meaning: 'ਓਧਰ ਹੀ ਜਾਵਾਂ' }
              ],
              en: [
                { word: 'Koota', meaning: 'Devoted humble servant' },
                { word: 'Jewadi', meaning: 'Bond of pure love' },
                { word: 'Tit jaaun', meaning: 'Thither I follow' }
              ],
            },
            bhavarth: {
              hi: 'सतगुरु कबीर साहेब परम दीनता और समर्पण का आदर्श प्रस्तुत करते हैं। वे कहते हैं कि मैंने अपना सम्पूर्ण अस्तित्व अपने साहेब को सौंप दिया है। उनके प्रेम की डोरी मेरे गले में है, वे जहाँ और जिस परिस्थिति में मुझे रखें, मैं उसी में प्रसन्न हूँ।',
              pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਨਿਮਰਤਾ ਦੀ ਮਿਸਾਲ ਦਿੰਦੇ ਹਨ ਕਿ ਸਾਡਾ ਸਭ ਕੁਝ ਸਾਹੇਬ ਦੇ ਹੱਥ ਹੈ, ਜਿਵੇਂ ਉਹ ਰੱਖਣ ਉਵੇਂ ਹੀ ਰਾਜ਼ੀ ਰਹਿਣਾ ਚਾਹੀਦਾ ਹੈ।',
              en: 'Satguru Kabir Saheb presents the supreme ideal of devotional surrender: placing all personal will in the hands of the Divine Master, rejoicing in whatever comes.',
            },
            contemplation: {
              hi: 'अहंकार ही परमात्मा और हमारे बीच की एकमात्र दीवार है। जब हम अपनी इच्छा को परमात्मा की इच्छा में विलीन कर देते हैं, तो सारा तनाव समाप्त हो जाता है।',
              pb: 'ਹੰਕਾਰ ਛੱਡ ਕੇ ਰਜ਼ਾ ਵਿੱਚ ਰਾਜ਼ੀ ਰਹਿਣਾ ਹੀ ਸਭ ਤੋਂ ਵੱਡੀ ਸ਼ਾਂਤੀ ਹੈ।',
              en: 'Ego is the single barrier between the soul and Divine Grace. When our personal will merges into Divine Will, all anxiety dissolves.',
            },
            practicalApplication: {
              hi: 'जीवन की परिस्थितियों पर शिकायत करना बंद करें। सुख और दुख दोनों को सतगुरु का प्रसाद मानकर समभाव से स्वीकार करें।',
              pb: 'ਸ਼ਿਕਵਾ ਕਰਨਾ ਛੱਡੋ ਅਤੇ ਹਰ ਹਾਲ ਵਿੱਚ ਖ਼ੁਸ਼ ਰਹੋ।',
              en: 'Stop complaining about circumstances. Welcome both joys and sorrows with equal grace as lessons from the Master.',
            },
            samarpanPrayer: {
              hi: 'हे साहेब! हमारा अहंकार नष्ट कर दीजिए। हमें अपनी रज़ा में राजी रहने की शक्ति और सच्ची दीनता प्रदान कीजिए। ॥ साहेब बंदगी साहेब ॥',
              pb: 'ਹੇ ਸਾਹੇਬ! ਸਾਡਾ ਹੰਕਾਰ ਦੂਰ ਕਰੋ ਅਤੇ ਸਾਨੂੰ ਆਪਣੀ ਰਜ਼ਾ ਵਿੱਚ ਰਹਿਣਾ ਸਿਖਾਓ। ॥ ਸਾਹੇਬ ਬੰਦਗੀ ਸਾਹੇਬ ॥',
              en: 'O Saheb! Uproot our pride and bestow upon us the serenity to live contentedly in Your sacred will. ॥ Saheb Bandagi Saheb ॥',
            },
          },
 'राग केदारा एवं सारंग पदावली'
        ),
      ],
    },
    {
      id: 'granthavali-ch-10',
      chapterNumber: 10,
      title: {
        hi: '१०. राग प्रभाती एवं बसंत पदावली',
        pb: '੧੦. ਰਾਗ ਪ੍ਰਭਾਤੀ ਤੇ ਬਸੰਤ ਪਦਾਵਲੀ',
        en: '10. Raag Prabhati & Basant Padavali',
      },
      subtitle: {
        hi: 'घूंघट का पट खोलना, प्रातःकालीन आत्म-जागरण एवं आध्यात्मिक वसंत',
        pb: 'ਆਤਮਿਕ ਜਾਗਰਣ ਤੇ ਬਸੰਤ ਰੁੱਤ ਦੇ ਪਾਵਨ ਸ਼ਬਦ',
        en: 'Lifting the Veil of Delusion, Dawn Awakening & Spiritual Spring',
      },
      description: {
        hi: 'राग प्रभाती व बसंत के प्रसिद्ध पद, जिसमें अज्ञान का पर्दा हटाकर अंतर में प्रियतम के साक्षात्कार का आमंत्रण है।',
        pb: 'ਰਾਗ ਪ੍ਰਭਾਤੀ ਤੇ ਬਸੰਤ ਦੇ ਸ਼ਬਦ ਜੋ ਅਗਿਆਨ ਦਾ ਪਰਦਾ ਹਟਾਉਣ ਦਾ ਸੰਦੇਸ਼ ਦਿੰਦੇ ਹਨ।',
        en: 'Celebrated hymns in Raag Prabhati and Basant heralding the spiritual dawn and lifting the veil of ignorance.',
      },
      verses: [
        enrichVerseWith5Steps(
          {
            id: 'granthavali-v-10',
            type: 'shabad',
            lines: {
              hi: [
 '॥ सत्यनाम ॥',
 'घूंघट का पट खोल रे, तोहे पिया मिलेंगे।',
 'घट-घट में वह सांईं रमता, कटुक वचन मत बोल रे॥',
 '॥ साहेब बंदगी साहेब ॥',
              ],
              pb: [
 '॥ ਸਤਯਨਾਮ ॥',
 'ਘੂੰਘਟ ਕਾ ਪਟ ਖੋਲ ਰੇ, ਤੋਹੇ ਪਿਆ ਮਿਲੈਂਗੇ।',
 'ਘਟ-ਘਟ ਮੇਂ ਵਹ ਸਾਂਈਂ ਰਮਤਾ, ਕਟੁਕ ਬਚਨ ਮਤ ਬੋਲ ਰੇ॥',
 '॥ ਸਾਹੇਬ ਬੰਦਗੀ ਸਾਹੇਬ ॥',
              ],
              en: [
 '॥ Satyanaam ॥',
 'Open the veil of your heart’s delusion, and you shall meet your Beloved.',
 'Within every vessel that Lord Master permeates; therefore speak harsh words to none.',
 '॥ Saheb Bandagi Saheb ॥',
              ],
            },
            shabdarth: {
              hi: [
                { word: 'घूंघट का पट', meaning: 'अविद्या व अहंकार का पर्दा' },
                { word: 'पिया', meaning: 'परमात्मा/सतगुरु' },
                { word: 'कटुक वचन', meaning: 'कड़वे और चुभने वाले शब्द' }
              ],
              pb: [
                { word: 'ਘੂੰਘਟ ਕਾ ਪਟ', meaning: 'ਅਗਿਆਨ ਦਾ ਪਰਦਾ' },
                { word: 'ਪਿਆ', meaning: 'ਪ੍ਰਭੂ' },
                { word: 'ਕਟੁਕ ਬਚਨ', meaning: 'ਕੌੜੇ ਬੋਲ' }
              ],
              en: [
                { word: 'Ghoonghat ka pat', meaning: 'Veil of ego and ignorance' },
                { word: 'Piya', meaning: 'Beloved Satguru' },
                { word: 'Katuk bachan', meaning: 'Hurtful, bitter words' }
              ],
            },
            bhavarth: {
              hi: 'सतगुरु कबीर साहेब साधक को उपदेश देते हैं कि अपने मन पर पड़ा अज्ञान, संकोच और अहंकार का पर्दा हटा दो, तभी तुम्हें अपने अंतर में प्रियतम साहेब का दर्शन होगा। और जब तुम जान लोगे कि वह परमात्मा सभी में रमण कर रहा है, तो किसी से भी कटु वचन मत बोलो।',
              pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਫ਼ਰਮਾਉਂਦੇ ਹਨ ਕਿ ਅਹੰਕਾਰ ਦਾ ਪਰਦਾ ਹਟਾਓ ਤਾਂ ਅੰਦਰਲੇ ਪ੍ਰਭੂ ਦੇ ਦਰਸ਼ਨ ਹੋਣਗੇ; ਕਿਸੇ ਨਾਲ ਕੌੜਾ ਨਾ ਬੋਲੋ।',
              en: 'Satguru Kabir Saheb counsels that when we remove the veil of self-centered illusion, the Beloved reveals Himself within. Realizing He resides in all, we can never utter a harsh word.',
            },
            contemplation: {
              hi: 'हमारी वाणी ही हमारे अंतःकरण का दर्पण है। जब हम किसी का अपमान करते हैं, तो वास्तव में उसके भीतर बैठे परमात्मा का ही निरादर करते हैं।',
              pb: 'ਸਾਡੀ ਬੋਲੀ ਸਾਡੇ ਮਨ ਦਾ ਸ਼ੀਸ਼ਾ ਹੈ; ਕਿਸੇ ਦਾ ਨਿਰਾਦਰ ਨਾ ਕਰੋ।',
              en: 'Our speech mirrors our inner sanctuary. Speaking harshly to another is disrespecting the Divine residing within them.',
            },
            practicalApplication: {
              hi: 'सदा मधुर, शांत और आदरपूर्ण भाषा का प्रयोग करें। किसी की निंदा न करें और न ही व्यर्थ वाद-विवाद में उलझें।',
              pb: 'ਸਦਾ ਮਿੱਠਾ ਬੋਲੋ ਅਤੇ ਨਿੰਦਾ ਤੋਂ ਬਚੋ।',
              en: 'Speak gently and respectfully. Refuse to engage in petty arguments, slander, or malicious gossip.',
            },
            samarpanPrayer: {
              hi: 'हे साहेब! हमारी आंखों से अज्ञान का घूंघट हटा दीजिए। हमारी वाणी को अमृतमय और हृदय को प्रेममय बना दीजिए। ॥ साहेब बंदगी साहेब ॥',
              pb: 'ਹੇ ਸਾਹੇਬ! ਸਾਡੇ ਮਨ ਦਾ ਭਰਮ ਦੂਰ ਕਰੋ ਅਤੇ ਜ਼ੁਬਾਨ ਨੂੰ ਮਿੱਠੀ ਕਰੋ। ॥ ਸਾਹੇਬ ਬੰਦਗੀ ਸਾਹੇਬ ॥',
              en: 'O Saheb! Lift the veil of illusion from our spiritual eyes, fill our speech with sweetness and our hearts with love. ॥ Saheb Bandagi Saheb ॥',
            },
          },
 'राग प्रभाती एवं बसंत पदावली'
        ),
      ],
    },
    {
      id: 'granthavali-ch-11',
      chapterNumber: 11,
      title: {
        hi: '११. ग्रंथावली संकलित साखियाँ',
        pb: '੧੧. ਗ੍ਰੰਥਾਵਲੀ ਸੰਕਲਿਤ ਸਾਖੀਆਂ',
        en: '11. Granthavali Compiled Sakhis',
      },
      subtitle: {
        hi: 'गुरुदेव, सुमिरन, विरह, पर्चा एवं सांच अंग के प्रामाणिक दोहे',
        pb: 'ਗੁਰੂਦੇਵ, ਸਿਮਰਨ ਤੇ ਸਾਂਚ ਅੰਗ ਦੀਆਂ ਪ੍ਰਮਾਣਿਕ ਸਾਖੀਆਂ',
        en: 'Canonical Couplets across Gurudev, Sumiran, Parchai & Truth Angas',
      },
      description: {
        hi: 'बाबू श्यामसुंदर दास द्वारा संपादित कबीर ग्रंथावली की मूल साखियाँ, जो जीवन की व्यावहारिक और पारमार्थिक दिशा तय करती हैं।',
        pb: 'ਕਬੀਰ ਗ੍ਰੰਥਾਵਲੀ ਦੀਆਂ ਮੂਲ ਸਾਖੀਆਂ ਦਾ ਵਿਸ਼ੇਸ਼ ਸੰਗ੍ਰਹਿ।',
        en: 'Core authentic Sakhis from the historical Kabir Granthavali critical edition providing ethical and mystical guidance.',
      },
      verses: [
        enrichVerseWith5Steps(
          {
            id: 'granthavali-v-11',
            type: 'sakhi',
            lines: {
              hi: [
 '॥ सत्यनाम ॥',
 'सतगुरु की महिमा अनंत, अनंत किया उपकार।',
 'लोचन अनंत उघाड़िया, अनंत दिखावणहार॥',
 '॥ साहेब बंदगी साहेब ॥',
              ],
              pb: [
 '॥ ਸਤਯਨਾਮ ॥',
 'ਸਤਗੁਰੂ ਕੀ ਮਹਿਮਾ ਅਨੰਤ, ਅਨੰਤ ਕੀਆ ਉਪਕਾਰ।',
 'ਲੋਚਨ ਅਨੰਤ ਉਘਾੜਿਆ, ਅਨੰਤ ਦਿਖਾਵਣਹਾਰ॥',
 '॥ ਸਾਹੇਬ ਬੰਦਗੀ ਸਾਹੇਬ ॥',
              ],
              en: [
 '॥ Satyanaam ॥',
 'Boundless is the glory of the Satguru, and infinite is His benevolence.',
 'He opened the spiritual eye of infinity, revealing the infinite Truth.',
 '॥ Saheb Bandagi Saheb ॥',
              ],
            },
            shabdarth: {
              hi: [
                { word: 'अनंत उपकार', meaning: 'असीम कृपा' },
                { word: 'लोचन अनंत', meaning: 'ज्ञान के दिव्य नेत्र' },
                { word: 'दिखावणहार', meaning: 'सत्य का साक्षात कराने वाले' }
              ],
              pb: [
                { word: 'ਅਨੰਤ', meaning: 'ਬੇਅੰਤ' },
                { word: 'ਲੋਚਨ', meaning: 'ਗਿਆਨ ਦੀਆਂ ਅੱਖਾਂ' },
                { word: 'ਦਿਖਾਵਣਹਾਰ', meaning: 'ਦਰਸ਼ਨ ਕਰਾਉਣ ਵਾਲੇ' }
              ],
              en: [
                { word: 'Anant Upkaar', meaning: 'Infinite benevolence' },
                { word: 'Lochan Anant', meaning: 'Eye of divine vision' },
                { word: 'Dikhaavanhaar', meaning: 'Revealer of boundless Truth' }
              ],
            },
            bhavarth: {
              hi: 'सतगुरु कबीर साहेब गुरुदेव अंग में उद्घोष करते हैं कि सतगुरु की महिमा और उपकार की कोई सीमा नहीं है। उन्होंने हमारी अज्ञानता की पट्टी खोलकर अंतर्दृष्टि प्रदान की, जिससे हम उस अनंत परमात्मा का साक्षात अनुभव कर सके।',
              pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਫ਼ਰਮਾਉਂਦੇ ਹਨ ਕਿ ਸਤਗੁਰੂ ਦੀ ਮਹਿਮਾ ਅਪਾਰ ਹੈ ਜਿਨ੍ਹਾਂ ਨੇ ਸਾਡੀਆਂ ਗਿਆਨ ਦੀਆਂ ਅੱਖਾਂ ਖੋਲ੍ਹ ਕੇ ਪ੍ਰਭੂ ਦਾ ਦਰਸ਼ਨ ਕਰਵਾਇਆ।',
              en: 'Satguru Kabir Saheb extols the infinite grace of the True Master, who opens the soul’s inner eye to perceive the eternal and boundless Reality.',
            },
            contemplation: {
              hi: 'सतगुरु के बिना ज्ञान की आंखें कभी नहीं खुल सकतीं। संसार में जितनी भी विद्याएं हैं, वे केवल बाह्य जीवन चलाती हैं; आत्म-ज्ञान केवल सतगुरु ही देते हैं।',
              pb: 'ਸਤਗੁਰੂ ਬਿਨਾਂ ਆਤਮ-ਗਿਆਨ ਸੰਭਵ ਨਹੀਂ; ਗੁਰੂ ਚਰਨਾਂ ਨਾਲ ਜੁੜੋ।',
              en: 'Worldly education teaches outer skills; only the Satguru bestows the inner sight that perceives the eternal truth.',
            },
            practicalApplication: {
              hi: 'नित्य साखी का पाठ करें और उसके अर्थ को अपने व्यवहार में उतारें। सतगुरु के उपदेशों को अपने जीवन की मार्गदर्शिका बनाएं।',
              pb: 'ਰੋਜ਼ਾਨਾ ਸਾਖੀ ਦਾ ਅਧਿਐਨ ਕਰੋ ਅਤੇ ਨੇਕ ਰਾਹ ਤੇ ਚੱਲੋ।',
              en: 'Reflect upon a sacred Sakhi daily and align thoughts, speech, and decisions with its compassionate wisdom.',
            },
            samarpanPrayer: {
              hi: 'हे अनंत कृपालु सतगुरु! हमारे अज्ञान-रूपी अंधकार को हर लीजिए। हमें सदैव अपने ज्ञान-प्रकाश में स्थिर रखिए। ॥ साहेब बंदगी साहेब ॥',
              pb: 'ਹੇ ਸਤਗੁਰੂ! ਸਾਡਾ ਅਗਿਆਨ ਦੂਰ ਕਰੋ ਅਤੇ ਗਿਆਨ ਦੀ ਰੌਸ਼ਨੀ ਬਖਸ਼ੋ। ॥ ਸਾਹੇਬ ਬੰਦਗੀ ਸਾਹੇਬ ॥',
              en: 'O Merciful Satguru! Dispel the veil of darkness from our mind and keep us forever established in Your radiant wisdom. ॥ Saheb Bandagi Saheb ॥',
            },
          },
 'ग्रंथावली संकलित साखियाँ'
        ),
      ],
    },
    {
      id: 'granthavali-ch-12',
      chapterNumber: 12,
      title: {
        hi: '१२. ग्रंथावली संकलित रमैनियाँ',
        pb: '੧੨. ਗ੍ਰੰਥਾਵਲੀ ਸੰਕਲਿਤ ਰਮੈਣੀਆਂ',
        en: '12. Granthavali Compiled Ramainis',
      },
      subtitle: {
        hi: 'चौपाई-दोहा बद्ध तत्वज्ञान, सृष्टि रहस्य एवं सार-शब्द की घोषणा',
        pb: 'ਚੌਪਈ-ਦੋਹਾ ਰਮੈਣੀ ਤੇ ਤੱਤ-ਗਿਆਨ ਦੇ ਪਾਵਨ ਬਚਨ',
        en: 'Quatrain-Couplet Ramainis on Cosmic Creation and Essential Truth',
      },
      description: {
        hi: 'कबीर ग्रंथावली में संकलित दार्शनिक रमैनियाँ, जो सूक्ष्म तत्वज्ञान और सृष्टि के मिथ्या आडंबरों का रहस्योद्घाटन करती हैं।',
        pb: 'ਕਬੀਰ ਗ੍ਰੰਥਾਵਲੀ ਦੀਆਂ ਰਮੈਣੀਆਂ ਜੋ ਸ੍ਰਿਸ਼ਟੀ ਦੇ ਗੂੜ੍ਹ ਭੇਦ ਪ੍ਰਗਟ ਕਰਦੀਆਂ ਹਨ।',
        en: 'Metaphysical Ramainis in chaupai-doha meter unveiling the mechanics of creation and proclaiming the supreme Word.',
      },
      verses: [
        enrichVerseWith5Steps(
          {
            id: 'granthavali-v-12',
            type: 'ramaini',
            lines: {
              hi: [
 '॥ सत्यनाम ॥',
 'प्रथमहि एकै आप समाना, तहाँ न रहा कोई आना जाना।',
 'सत्यनाम जब कीन्ह पसारा, उपजे जीव अनंत अपारा॥',
 '॥ साहेब बंदगी साहेब ॥',
              ],
              pb: [
 '॥ ਸਤਯਨਾਮ ॥',
 'ਪ੍ਰਥਮਹਿ ਏਕੈ ਆਪ ਸਮਾਨਾ, ਤਹਾਂ ਨ ਰਹਾ ਕੋਈ ਆਨਾ ਜਾਨਾ।',
 'ਸਤਯਨਾਮ ਜਬ ਕੀਨ੍ਹ ਪਸਾਰਾ, ਉਪਜੇ ਜੀਵ ਅਨੰਤ ਅਪਾਰਾ॥',
 '॥ ਸਾਹੇਬ ਬੰਦਗੀ ਸਾਹੇਬ ॥',
              ],
              en: [
 '॥ Satyanaam ॥',
 'In the beginning, the Supreme Self alone rested in serene wholeness; there existed neither coming nor going.',
 'When the expanse of Satyanaam resonated forth, countless souls emanated into being.',
 '॥ Saheb Bandagi Saheb ॥',
              ],
            },
            shabdarth: {
              hi: [
                { word: 'प्रथमहि', meaning: 'सृष्टि के आरंभ में' },
                { word: 'आप समाना', meaning: 'स्वयं में लीन' },
                { word: 'कीन्ह पसारा', meaning: 'विस्तार किया' }
              ],
              pb: [
                { word: 'ਪ੍ਰਥਮਹਿ', meaning: 'ਸ਼ੁਰੂ ਵਿੱਚ' },
                { word: 'ਪਸਾਰਾ', meaning: 'ਫੈਲਾਅ' },
                { word: 'ਸਤਯਨਾਮ', meaning: 'ਸੱਚਾ ਨਾਮ' }
              ],
              en: [
                { word: 'Prathamahi', meaning: 'In the beginning' },
                { word: 'Aap samaana', meaning: 'Self-contained in stillness' },
                { word: 'Keenh pasaara', meaning: 'Expanded into cosmic creation' }
              ],
            },
            bhavarth: {
              hi: 'सतगुरु कबीर साहेब रमैनी में सृष्टि की मूल स्थिति का निरूपण करते हैं कि सृष्टि से पहले केवल एक परमात्मा ही अपने स्वरूप में स्थित था। जब सत्यनाम की ध्वनि प्रस्फुटित हुई, तभी समस्त लोकों और जीवों का प्राकट्य हुआ। अतः मूल स्रोत केवल सत्यनाम है।',
              pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਸਮਝਾਉਂਦੇ ਹਨ ਕਿ ਸ੍ਰਿਸ਼ਟੀ ਤੋਂ ਪਹਿਲਾਂ ਸਿਰਫ਼ ਇੱਕ ਪਰਮਾਤਮਾ ਸੀ ਅਤੇ ਸਤਯਨਾਮ ਨਾਲ ਹੀ ਸਾਰੀ ਰਚਨਾ ਹੋਈ।',
              en: 'Satguru Kabir Saheb explains that before manifest creation, only the pristine Divine Self existed. Through the cosmic vibration of Satyanaam, all existence unfolded.',
            },
            contemplation: {
              hi: 'जब हम यह जान लेते हैं कि सम्पूर्ण संसार की उत्पत्ति और लय सत्यनाम में ही है, तो हम सांसारिक प्रपंचों को छोड़कर मूल स्रोत से जुड़ने का यत्न करते हैं।',
              pb: 'ਸਾਰਾ ਸੰਸਾਰ ਸਤਯਨਾਮ ਤੋਂ ਉਪਜਿਆ ਹੈ, ਇਸ ਲਈ ਮੂਲ ਨਾਲ ਜੁੜੋ।',
              en: 'Knowing that all creation springs from and returns to Satyanaam, our sole spiritual endeavor is to link our attention back to this Primordial Source.',
            },
            practicalApplication: {
              hi: 'जड़ और नश्वर संसार की शाखाओं को सींचने के बजाय सत्यनाम रूपी जड़ को सींचें, जिससे पूरा जीवन स्वतः हरा-भरा और धन्य हो जाएगा।',
              pb: 'ਸਤਯਨਾਮ ਦਾ ਸਿਮਰਨ ਕਰੋ ਜੋ ਸਾਰੇ ਜੀਵਨ ਦਾ ਮੂਲ ਆਧਾਰ ਹੈ।',
              en: 'Water the root of life—Satyanaam—rather than obsessing over the transient leaves of worldly anxieties.',
            },
            samarpanPrayer: {
              hi: 'हे सृष्टिकर्ता साहेब! हमें अपने मूल स्वरूप सत्यनाम की निरंतर स्मृति में लीन रखिए। ॥ साहेब बंदगी साहेब ॥',
              pb: 'ਹੇ ਪ੍ਰਭੂ ਸਾਹੇਬ! ਸਾਨੂੰ ਸਦਾ ਆਪਣੇ ਸਤਯਨਾਮ ਦੀ ਯਾਦ ਵਿੱਚ ਰੱਖੋ। ॥ ਸਾਹੇਬ ਬੰਦਗੀ ਸਾਹੇਬ ॥',
              en: 'O Creator Saheb! Keep our consciousness perpetually united with Your primordial Satyanaam. ॥ Saheb Bandagi Saheb ॥',
            },
          },
 'ग्रंथावली संकलित रमैनियाँ'
        ),
      ],
    },
  ],
};
