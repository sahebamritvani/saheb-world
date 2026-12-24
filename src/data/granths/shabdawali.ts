import { MasterGranth } from './granthTypes';
import { enrichVerseWith5Steps } from '../../utils/verseEnricher';

export const SHABDAWALI_GRANTH: MasterGranth = {
  id: 'shabdawali-granth',
  slug: 'shabdawali',
  title: {
    hi: 'सतगुरु कबीर शब्दावली (१० मुख्य प्रकरण)',
    pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸ਼ਬਦਾਵਲੀ (੧੦ ਮੁੱਖ ਪ੍ਰਕਰਣ)',
    en: 'Satguru Kabir Shabdavali (10 Thematic Sections)',
  },
  shortTitle: {
    hi: 'शब्दावली',
    pb: 'ਸ਼ਬਦਾਵਲੀ',
    en: 'Shabdavali',
  },
  subtitle: {
    hi: 'चेतावनी, प्रेम, विरह, ज्ञान एवं सुमिरन पदों का पावन रागबद्ध संग्रह',
    pb: 'ਚੇਤਾਵਨੀ, ਪ੍ਰੇਮ, ਬਿਰਹਾ, ਗਿਆਨ ਅਤੇ ਸਿਮਰਨ ਪਦਾਂ ਦਾ ਪਾਵਨ ਸੰਗ੍ਰਹਿ',
    en: 'Sacred Hymns of Awakening, Divine Love, Surati-Shabd Yoga & Satyanaam',
  },
  category: 'shabda',
  iconName: 'Music',
  bannerColor: 'from-amber-700 to-indigo-900',
  accentColor: 'text-amber-700',
  totalChapters: 10,
  estimatedHours: {
    hi: '२० घण्टे स्वाध्याय',
    pb: '੨੦ ਘੰਟੇ ਅਧਿਐਨ',
    en: '20 Hours Study',
  },
  description: {
    hi: 'सतगुरु कबीर साहेब की पावन रागबद्ध शब्दावली व भक्ति पदों का अलौकिक संग्रह। इसमें चेतावनी, गुरु महिमा, सत्यनाम, मन प्रबोध, वैराग्य, प्रेम-विरह, पाखंड खंडन, सुरति-शब्द योग, संत संगति एवं अमरलोक के १० विशद आध्यात्मिक प्रकरण संगृहीत हैं।',
    pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦੀ ਪਾਵਨ ਰਾਗਬੱਧ ਸ਼ਬਦਾਵਲੀ ਤੇ ਭਗਤੀ ਪਦਾਂ ਦਾ ਦੈਵੀ ਸੰਗ੍ਰਹਿ। ਇਸ ਵਿੱਚ ੧੦ ਪਵਿੱਤਰ ਪ੍ਰਕਰਣ ਦਰਜ ਹਨ।',
    en: 'Canonical collection of lyrical hymns and devotional songs by Satguru Kabir Saheb across 10 vital thematic sections.',
  },
  chapters: [
    {
      id: 'shabdawali-sec-1',
      chapterNumber: 1,
      title: {
        hi: '१. गुरु महिमा शबद',
        pb: '੧. ਗੁਰੂ ਮਹਿਮਾ ਸ਼ਬਦ',
        en: '1. Guru Mahima Shabad (Glory of Satguru)',
      },
      subtitle: {
        hi: 'सतगुरु चरणों की शरणागति, ज्ञान-प्रकाश एवं कृपा-वर्षा',
        pb: 'ਸਤਗੁਰੂ ਚਰਨਾਂ ਦੀ ਸ਼ਰਣਾਗਤੀ ਤੇ ਕਿਰਪਾ',
        en: 'Grace, Inner Light and Refuge of the True Satguru',
      },
      description: {
        hi: 'सतगुरु की महिमा एवं अज्ञान के अंधकार को मिटाकर अंतःकरण में ज्ञान का दीपक जलाने वाले पावन पद।',
        pb: 'ਸਤਗੁਰੂ ਦੀ ਮਹਿਮਾ ਅਤੇ ਅੰਦਰਲੇ ਗਿਆਨ ਦਾ ਦੀਵਾ ਜਗਾਉਣ ਵਾਲੇ ਪਾਵਨ ਸ਼ਬਦ।',
        en: 'Hymns glorifying the True Master who kindles the eternal lamp of inner wisdom.',
      },
      verses: [
        enrichVerseWith5Steps(
          {
            id: 'shabdawali-v-1',
            type: 'shabad',
            lines: {
              hi: [
 '॥ सत्यनाम ॥',
 'सतगुरु सवाँ कोई सगा न साईं, ता सम और न दाता।',
 'सत्यनाम दे अटल अभय पद, काटे कर्म विधाता॥',
 '॥ साहेब बंदगी साहेब ॥',
              ],
              pb: [
 '॥ ਸਤਯਨਾਮ ॥',
 'ਸਤਗੁਰੂ ਸਵਾਂ ਕੋਈ ਸਗਾ ਨ ਸਾਈਂ, ਤਾ ਸਮ ਔਰ ਨ ਦਾਤਾ।',
 'ਸਤਯਨਾਮ ਦੇ ਅਟਲ ਅਭੈ ਪਦ, ਕਾਟੇ ਕਰਮ ਬਿਧਾਤਾ॥',
 '॥ ਸਾਹੇਬ ਬੰਦਗੀ ਸਾਹੇਬ ॥',
              ],
              en: [
 '॥ Satyanaam ॥',
 'None in existence is a truer kin or guardian than the Satguru; no giver equals Him.',
 'Bestowing Satyanaam and eternal fearlessness, He severs the ties of cosmic karma.',
 '॥ Saheb Bandagi Saheb ॥',
              ],
            },
            shabdarth: {
              hi: [
                { word: 'सवाँ', meaning: 'समान/बराबरी' },
                { word: 'सगा', meaning: 'सच्चा आत्मीय हितैषी' },
                { word: 'अभय पद', meaning: 'निर्भय आत्मिक स्थिति' }
              ],
              pb: [
                { word: 'ਸਵਾਂ', meaning: 'ਬਰਾਬਰ' },
                { word: 'ਸਗਾ', meaning: 'ਸੱਚਾ ਹਿਤੈਸ਼ੀ' },
                { word: 'ਅਭੈ ਪਦ', meaning: 'ਨਿਰਭਉ ਅਵਸਥਾ' }
              ],
              en: [
                { word: 'Sawaan', meaning: 'Equal/alike' },
                { word: 'Saga', meaning: 'True spiritual kin' },
                { word: 'Abhay Pad', meaning: 'State of fearless liberation' }
              ],
            },
            bhavarth: {
              hi: 'सतगुरु कबीर साहेब बताते हैं कि सम्पूर्ण संसार में पूर्ण सतगुरु के समान कोई सच्चा हितैषी और दाता नहीं है। वे बिना किसी स्वार्थ के हमें सत्यनाम का अमर भेद देकर जन्म-जन्मांतर के कर्म-बंधन से मुक्त कर देते हैं।',
              pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਫ਼ਰਮਾਉਂਦੇ ਹਨ ਕਿ ਪੂਰਨ ਸਤਗੁਰੂ ਵਰਗਾ ਕੋਈ ਦਾਤਾ ਨਹੀਂ ਜੋ ਸਤਯਨਾਮ ਬਖਸ਼ ਕੇ ਜੀਵ ਨੂੰ ਕਰਮਾਂ ਦੇ ਜਾਲ ਤੋਂ ਛੁਡਾਉਂਦਾ ਹੈ।',
              en: 'Satguru Kabir Saheb declares that no benefactor equals the True Satguru, who awakens us to Satyanaam and dissolves all karmic bondage.',
            },
            contemplation: {
              hi: 'दैनिक जीवन में जब हम सांसारिक संबंधों की सीमाओं को देखते हैं, तब हमें पूर्ण सतगुरु की निष्काम करुणा का स्मरण करना चाहिए और अपने चित्त को केवल सत्यनाम में समर्पित रखना चाहिए।',
              pb: 'ਸੰਸਾਰਕ ਰਿਸ਼ਤਿਆਂ ਦੇ ਮੋਹ ਤੋਂ ਉੱਪਰ ਉੱਠ ਕੇ ਸਤਗੁਰੂ ਦੀ ਰਹਿਮਤ ਤੇ ਸਤਯਨਾਮ ਦਾ ਧਿਆਨ ਧਰੋ।',
              en: 'Reflect daily that worldly bonds are transient, whereas the unconditional grace of the Satguru anchors us in eternal truth.',
            },
            practicalApplication: {
              hi: 'प्रातःकाल उठते ही सतगुरु के चरणों का ध्यान करें, अहंकार का त्याग करके सबके प्रति विनम्र भाव रखें और हर कार्य में सत्यनाम का सुमिरन बनाए रखें।',
              pb: 'ਅੰਮ੍ਰਿਤ ਵੇਲੇ ਸਤਗੁਰੂ ਚਰਨਾਂ ਦਾ ਧਿਆਨ ਕਰੋ ਅਤੇ ਸਤਯਨਾਮ ਦਾ ਸਿਮਰਨ ਕਰਦੇ ਹੋਏ ਨਿਮਰਤਾ ਧਾਰਨ ਕਰੋ।',
              en: 'Begin each morning remembering the Satguru, renouncing ego, and maintaining inner mindfulness of Satyanaam in all daily tasks.',
            },
            samarpanPrayer: {
              hi: 'हे परम कृपालु सतगुरु कबीर साहेब! हमारी बुद्धि को अपने पावन चरणों में स्थिर रखें। हमें सत्यनाम की अनन्य प्रीति प्रदान करें ताकि हम माया के भ्रम से सदा निर्लिप्त रहें। ॥ साहेब बंदगी साहेब ॥',
              pb: 'ਹੇ ਪਰਮ ਕ੍ਰਿਪਾਲੂ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ! ਸਾਡੀ ਬੁੱਧੀ ਨੂੰ ਆਪਣੇ ਚਰਨਾਂ ਵਿੱਚ ਟਿਕਾਓ ਅਤੇ ਸਤਯਨਾਮ ਦਾ ਪ੍ਰੇਮ ਬਖਸ਼ੋ। ॥ ਸਾਹੇਬ ਬੰਦਗੀ ਸਾਹੇਬ ॥',
              en: 'O Merciful Satguru Kabir Saheb! Anchor our consciousness at Your lotus feet and bless us with unwavering love for Satyanaam. ॥ Saheb Bandagi Saheb ॥',
            },
          },
 'गुरु महिमा शबद'
        ),
      ],
    },
    {
      id: 'shabdawali-sec-2',
      chapterNumber: 2,
      title: {
        hi: '२. सत्यनाम महिमा शबद',
        pb: '੨. ਸਤਯਨਾਮ ਮਹਿਮਾ ਸ਼ਬਦ',
        en: '2. Satyanaam Mahima Shabad (Glory of the True Name)',
      },
      subtitle: {
        hi: 'अखंड निःअक्षर सत्यनाम की महिमा एवं घट में दिव्य प्रकाश',
        pb: 'ਅਖੰਡ ਸਤਯਨਾਮ ਦੀ ਮਹਿਮਾ ਤੇ ਅੰਦਰਲਾ ਪ੍ਰਕਾਸ਼',
        en: 'The Eternal Unstruck Name and Radiant Inner Illumination',
      },
      description: {
        hi: 'सत्यनाम का निरंतर अजपा-जाप करने से समस्त सांसारिक भय मिटने तथा मुक्ति पाने का दिव्य संदेश।',
        pb: 'ਸਤਯਨਾਮ ਦੇ ਸਿਮਰਨ ਨਾਲ ਸਾਰੇ ਦੁੱਖ-ਭੈਅ ਦੂਰ ਹੋਣ ਦਾ ਪਾਵਨ ਸੰਦੇਸ਼।',
        en: 'Hymns revealing the power of continuous remembrance of Satyanaam that dispels all delusion.',
      },
      verses: [
        enrichVerseWith5Steps(
          {
            id: 'shabdawali-v-2',
            type: 'shabad',
            lines: {
              hi: [
 '॥ सत्यनाम ॥',
 'सत्यनाम के सुमिरने, मिटि गई सकल बलाय।',
 'घट भीतर दीपक जलै, अमर लोक को जाय॥',
 '॥ साहेब बंदगी साहेब ॥',
              ],
              pb: [
 '॥ ਸਤਯਨਾਮ ॥',
 'ਸਤਯਨਾਮ ਕੇ ਸਿਮਰਨੇ, ਮਿਟਿ ਗਈ ਸਕਲ ਬਲਾਇ।',
 'ਘਟ ਭੀਤਰ ਦੀਪਕ ਜਲੈ, ਅਮਰ ਲੋਕ ਕੋ ਜਾਇ॥',
 '॥ ਸਾਹੇਬ ਬੰਦਗੀ ਸਾਹੇਬ ॥',
              ],
              en: [
 '॥ Satyanaam ॥',
 'Through the remembrance of Satyanaam, all tribulations and illusions dissolve.',
 'The inner lamp blazes within the heart, lighting the pathway to Amar Lok.',
 '॥ Saheb Bandagi Saheb ॥',
              ],
            },
            shabdarth: {
              hi: [
                { word: 'सकल बलाय', meaning: 'समस्त संकट व अविद्या' },
                { word: 'घट भीतर', meaning: 'हृदय/अंतःकरण में' },
                { word: 'अमर लोक', meaning: 'शाश्वत सत्यलोक' }
              ],
              pb: [
                { word: 'ਸਕਲ ਬਲਾਇ', meaning: 'ਸਾਰੇ ਕਲੇਸ਼' },
                { word: 'ਘਟ ਭੀਤਰ', meaning: 'ਹਿਰਦੇ ਅੰਦਰ' },
                { word: 'ਅਮਰ ਲੋਕ', meaning: 'ਸਤਯਲੋਕ' }
              ],
              en: [
                { word: 'Sakal Balaay', meaning: 'All tribulations and delusions' },
                { word: 'Ghat Bheetar', meaning: 'Within the heart' },
                { word: 'Amar Lok', meaning: 'Eternal Realm of Truth' }
              ],
            },
            bhavarth: {
              hi: 'सतगुरु कबीर साहेब समझाते हैं कि जब हम सच्चे मन से सत्यनाम का सुमिरन करते हैं, तो हमारे भीतर के सारे अंधकार, भय और संशय नष्ट हो जाते हैं। घट के भीतर ज्ञान का अखंड दीपक जल उठता है और जीव अमरलोक का अधिकारी बनता है।',
              pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਸਮਝਾਉਂਦੇ ਹਨ ਕਿ ਸਤਯਨਾਮ ਸਿਮਰਨ ਨਾਲ ਸਾਰੇ ਡਰ ਮਿਟ ਜਾਂਦੇ ਹਨ ਅਤੇ ਹਿਰਦੇ ਵਿੱਚ ਗਿਆਨ ਦਾ ਪ੍ਰਕਾਸ਼ ਹੁੰਦਾ ਹੈ।',
              en: 'Satguru Kabir Saheb teaches that authentic remembrance of Satyanaam kindles inner spiritual illumination and guides the soul to the eternal abode.',
            },
            contemplation: {
              hi: 'हम दिनभर की आपाधापी में भी यह स्मरण रखें कि केवल सत्यनाम ही शाश्वत सहारा है; बाह्य संसार की कोई वस्तु हमारे साथ जाने वाली नहीं है।',
              pb: 'ਯਾਦ ਰੱਖੋ ਕਿ ਸਿਰਫ਼ ਸਤਯਨਾਮ ਹੀ ਅਟੱਲ ਸੱਚ ਹੈ; ਬਾਕੀ ਸਭ ਨਾਸ਼ਵਾਨ ਹੈ।',
              en: 'Reflect that amidst the rush of daily life, only Satyanaam is eternal; external pursuits pass like mist.',
            },
            practicalApplication: {
              hi: 'प्रत्येक श्वास के साथ अंतर में सत्यनाम की ध्वनि का ध्यान करें। वाणी से सदा सत्य और मधुर वचन बोलें।',
              pb: 'ਹਰ ਸੁਆਸ ਨਾਲ ਸਤਯਨਾਮ ਜਪੋ ਅਤੇ ਹਮੇਸ਼ਾ ਮਿੱਠਾ ਬੋਲੋ।',
              en: 'Attune inner awareness to the sound of Satyanaam with every breath, and speak words of truth and gentle peace.',
            },
            samarpanPrayer: {
              hi: 'हे साहेब! हमें ऐसी निष्ठा प्रदान करें कि हमारा मन एक क्षण के लिए भी सत्यनाम से विमुख न हो। हमारे अंतर का दीपक सदा प्रज्वलित रहे। ॥ साहेब बंदगी साहेब ॥',
              pb: 'ਹੇ ਸਾਹੇਬ! ਸਾਨੂੰ ਸਤਯਨਾਮ ਦਾ ਅਟੁੱਟ ਪ੍ਰੇਮ ਦਿਓ ਤਾਂ ਜੋ ਸਾਡਾ ਮਨ ਕਦੇ ਨਾ ਡੋਲੇ। ॥ ਸਾਹੇਬ ਬੰਦਗੀ ਸਾਹੇਬ ॥',
              en: 'O Saheb! Grant us unwavering devotion so our minds never waver from Satyanaam, keeping the inner flame forever bright. ॥ Saheb Bandagi Saheb ॥',
            },
          },
 'सत्यनाम महिमा शबद'
        ),
      ],
    },
    {
      id: 'shabdawali-sec-3',
      chapterNumber: 3,
      title: {
        hi: '३. चेतावनी शबद',
        pb: '੩. ਚੇਤਾਵਨੀ ਸ਼ਬਦ',
        en: '3. Chetawani Shabad (Awakening & Counsel)',
      },
      subtitle: {
        hi: 'संसार की नश्वरता एवं मोह-निद्रा से जागने का पुकार',
        pb: 'ਸੰਸਾਰ ਦੀ ਨਾਸ਼ਵਾਨਤਾ ਤੇ ਮੋਹ ਦੀ ਨੀਂਦ ਤੋਂ ਜਾਗਣਾ',
        en: 'Awakening from the Slumber of Maya and Transience',
      },
      description: {
        hi: 'मानव जीवन के अमूल्य अवसर को व्यर्थ न गंवाकर समय रहते आत्म-कल्याण करने की पावन चेतावनी।',
        pb: 'ਮਨੁੱਖਾ ਜਨਮ ਦੇ ਅਮੁੱਲੇ ਅਵਸਰ ਨੂੰ ਸਫ਼ਲ ਕਰਨ ਦੀ ਪਾਵਨ ਚੇਤਾਵਨੀ।',
        en: 'Sacred verses urging the seeker to awaken from illusion and value the precious gift of human life.',
      },
      verses: [
        enrichVerseWith5Steps(
          {
            id: 'shabdawali-v-3',
            type: 'shabad',
            lines: {
              hi: [
 '॥ सत्यनाम ॥',
 'जागो रे नर सोवत काहै, बीती उमरिया सब बातन में।',
 'सत्यनाम बिन मुकति न होई, पड़िहौ काल की घातन में॥',
 '॥ साहेब बंदगी साहेब ॥',
              ],
              pb: [
 '॥ ਸਤਯਨਾਮ ॥',
 'ਜਾਗੋ ਰੇ ਨਰ ਸੋਵਤ ਕਾਹੇ, ਬੀਤੀ ਉਮਰੀਆ ਸਭ ਬਾਤਨ ਮੇਂ।',
 'ਸਤਯਨਾਮ ਬਿਨ ਮੁਕਤਿ ਨ ਹੋਈ, ਪੜਿਹੌ ਕਾਲ ਕੀ ਘਾਤਨ ਮੇਂ॥',
 '॥ ਸਾਹੇਬ ਬੰਦਗੀ ਸਾਹੇਬ ॥',
              ],
              en: [
 '॥ Satyanaam ॥',
 'Awaken, O seeker! Why slumber when the span of life slips away in idle chatter?',
 'Without Satyanaam there is no liberation; you fall prey to the snares of time and decay.',
 '॥ Saheb Bandagi Saheb ॥',
              ],
            },
            shabdarth: {
              hi: [
                { word: 'सोवत काहै', meaning: 'क्यों सो रहे हो' },
                { word: 'उमरिया', meaning: 'जीवन की आयु' },
                { word: 'काल की घातन', meaning: 'मृत्यु व कर्म का प्रहार' }
              ],
              pb: [
                { word: 'ਸੋਵਤ ਕਾਹੇ', meaning: 'ਕਿਉਂ ਸੌਂ ਰਹੇ ਹੋ' },
                { word: 'ਉਮਰੀਆ', meaning: 'ਜੀਵਨ ਦੀ ਆਯੂ' },
                { word: 'ਕਾਲ ਕੀ ਘਾਤ', meaning: 'ਮੌਤ ਦਾ ਚੱਕਰ' }
              ],
              en: [
                { word: 'Sowat Kahe', meaning: 'Why slumber heedlessly' },
                { word: 'Umariya', meaning: 'Span of life' },
                { word: 'Kaal ki Ghaat', meaning: 'Snare of mortal time' }
              ],
            },
            bhavarth: {
              hi: 'सतगुरु कबीर साहेब हमें चेताते हैं कि व्यर्थ की सांसारिक बातों और प्रपंचों में हमारी आयु बीतती जा रही है। यदि हमने अभी सत्यनाम की शरण नहीं ली, तो काल का चक्र हमें बांध लेगा। इसलिए तत्काल जागकर सुमिरन में लगें।',
              pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਸੁਚੇਤ ਕਰਦੇ ਹਨ ਕਿ ਵਿਅਰਥ ਗੱਲਾਂ ਵਿੱਚ ਉਮਰ ਬੀਤ ਰਹੀ ਹੈ, ਸਤਯਨਾਮ ਬਿਨਾਂ ਮੁਕਤੀ ਸੰਭਵ ਨਹੀਂ।',
              en: 'Satguru Kabir Saheb sounds the spiritual call: human life is fleeting, and without anchoring in Satyanaam, the mind remains trapped in worldly cycles.',
            },
            contemplation: {
              hi: 'हम स्वयं से पूछें कि आज के दिन हमने कितना समय व्यर्थ की चिंताओं में खोया और कितना समय सत्यनाम के ध्यान में लगाया। जीवन का हर पल अमूल्य है।',
              pb: 'ਆਪਣੇ ਆਪ ਨੂੰ ਪੁੱਛੋ ਕਿ ਕਿੰਨਾ ਸਮਾਂ ਸਿਮਰਨ ਵਿੱਚ ਲਗਾਇਆ ਅਤੇ ਕਿੰਨਾ ਵਿਅਰਥ ਗਵਾਇਆ।',
              en: 'Contemplate how much of our day was spent in anxious distractions versus steady mindfulness of the Divine Truth.',
            },
            practicalApplication: {
              hi: 'आलस्य और व्यर्थ प्रलाप का त्याग करें। दिनचर्या में से कम से कम कुछ समय शांत बैठकर आत्म-निरीक्षण और सुमिरन हेतु अवश्य निकालें।',
              pb: 'ਆਲਸ ਛੱਡ ਕੇ ਰੋਜ਼ਾਨਾ ਸ਼ਾਂਤ ਚਿੱਤ ਹੋ ਕੇ ਆਤਮ-ਚਿੰਤਨ ਕਰੋ।',
              en: 'Set aside laziness and idle gossip. Devote fixed undisturbed moments each day to inner silence and prayer.',
            },
            samarpanPrayer: {
              hi: 'हे सतगुरु! हमारी मोह-निद्रा को भंग कर दीजिए। हमें अपने स्वरूप का बोध कराइए ताकि हम काल के भय से मुक्त होकर सत्य में रम जाएं। ॥ साहेब बंदगी साहेब ॥',
              pb: 'ਹੇ ਸਤਗੁਰੂ! ਸਾਡੀ ਮੋਹ ਦੀ ਨੀਂਦ ਤੋੜੋ ਅਤੇ ਸਾਨੂੰ ਸੱਚ ਦਾ ਮਾਰਗ ਦਿਖਾਓ। ॥ ਸਾਹੇਬ ਬੰਦਗੀ ਸਾਹੇਬ ॥',
              en: 'O Satguru! Awaken us from the slumber of delusion and guide our steps on the path of Truth. ॥ Saheb Bandagi Saheb ॥',
            },
          },
 'चेतावनी शबद'
        ),
      ],
    },
    {
      id: 'shabdawali-sec-4',
      chapterNumber: 4,
      title: {
        hi: '४. मन व माया प्रबोध शबद',
        pb: '੪. ਮਨ ਵ ਮਾਇਆ ਪ੍ਰਬੋਧ ਸ਼ਬਦ',
        en: '4. Man & Maya Prabodh Shabad (Mind Mastery & Maya)',
      },
      subtitle: {
        hi: 'चंचल मन पर विजय एवं माया के बहुरूपों की पहचान',
        pb: 'ਮਨ ਦੀ ਚੰਚਲਤਾ ਤੇ ਮਾਇਆ ਦੇ ਛਲ ਤੋਂ ਬਚਾਅ',
        en: 'Overcoming the Restless Mind and Seeing Through Cosmic Illusion',
      },
      description: {
        hi: 'माया के कपटपूर्ण फंदों को पहचानकर मन को सत्यनाम के अंकुश से वश में करने का आध्यात्मिक रहस्य।',
        pb: 'ਮਾਇਆ ਦੇ ਧੋਖੇ ਨੂੰ ਸਮਝ ਕੇ ਮਨ ਨੂੰ ਵੱਸ ਕਰਨ ਦਾ ਭੇਦ।',
        en: 'Hymns revealing the deceptive allure of Maya and how to tame the restless mind through divine contemplation.',
      },
      verses: [
        enrichVerseWith5Steps(
          {
            id: 'shabdawali-v-4',
            type: 'shabad',
            lines: {
              hi: [
 '॥ सत्यनाम ॥',
 'माया महा ठगनी हम जानी।',
 'तिरगुन फांस लिए कर डोलै, बोलै मधुरी बानी॥',
 '॥ साहेब बंदगी साहेब ॥',
              ],
              pb: [
 '॥ ਸਤਯਨਾਮ ॥',
 'ਮਾਇਆ ਮਹਾ ਠਗਨੀ ਹਮ ਜਾਨੀ।',
 'ਤਿਰਗੁਨ ਫਾਂਸ ਲਿਏ ਕਰ ਡੋਲੈ, ਬੋਲੈ ਮਧੁਰੀ ਬਾਨੀ॥',
 '॥ ਸਾਹੇਬ ਬੰਦਗੀ ਸਾਹੇਬ ॥',
              ],
              en: [
 '॥ Satyanaam ॥',
 'We recognize Maya as the master enchantress of illusion.',
 'Holding the triple snare of the three gunas, she speaks sweet, luring words.',
 '॥ Saheb Bandagi Saheb ॥',
              ],
            },
            shabdarth: {
              hi: [
                { word: 'महा ठगनी', meaning: 'बड़ा धोखा देने वाली' },
                { word: 'तिरगुन फांस', meaning: 'सत्व, रज, तम का फंदा' },
                { word: 'कर डोलै', meaning: 'हाथ में लिए घूमती है' }
              ],
              pb: [
                { word: 'ਮਹਾ ਠਗਨੀ', meaning: 'ਵੱਡੀ ਧੋਖੇਬਾਜ਼' },
                { word: 'ਤਿਰਗੁਨ ਫਾਂਸ', meaning: 'ਤਿੰਨਾਂ ਗੁਣਾਂ ਦਾ ਜਾਲ' },
                { word: 'ਕਰ ਡੋਲੈ', meaning: 'ਹੱਥ ਵਿੱਚ ਲਈ ਫਿਰਦੀ ਹੈ' }
              ],
              en: [
                { word: 'Maha Thagni', meaning: 'Master enchantress' },
                { word: 'Tirgun Faans', meaning: 'Snare of the three gunas' },
                { word: 'Kar Dolai', meaning: 'Holds in her hand' }
              ],
            },
            bhavarth: {
              hi: 'सतगुरु कबीर साहेब स्पष्ट करते हैं कि यह सांसारिक माया अत्यंत चतुर ठगनी है। यह बाहर से मधुर और आकर्षक प्रतीत होती है, किंतु भीतर से जीव को तीनों गुणों के बंधन में बांधकर भटकाती रहती है। केवल विवेकवान साधक ही इससे बच पाते हैं।',
              pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦੱਸਦੇ ਹਨ ਕਿ ਮਾਇਆ ਬਹੁਤ ਚਲਾਕ ਹੈ ਜੋ ਮਿੱਠੇ ਭਰਮਾਂ ਵਿੱਚ ਜੀਵ ਨੂੰ ਉਲਝਾਉਂਦੀ ਹੈ।',
              en: 'Satguru Kabir Saheb exposes Maya as the subtle enchantress that entraps souls through outwardly pleasant attractions, binding them in worldly cycles.',
            },
            contemplation: {
              hi: 'हम जब भी किसी वस्तु या विषय के प्रति अंध-आकर्षण अनुभव करें, तो रुककर विचार करें कि क्या यह हमें सत्यनाम से दूर ले जा रहा है अथवा परमात्मा के निकट।',
              pb: 'ਵਿਚਾਰੋ ਕਿ ਕੀ ਦੁਨਿਆਵੀ ਲਾਲਚ ਸਾਨੂੰ ਸੱਚੇ ਮਾਰਗ ਤੋਂ ਭਟਕਾ ਤਾਂ ਨਹੀਂ ਰਹੇ।',
              en: 'Whenever fascinated by external temptations, pause and question whether it brings us closer to Truth or deeper into delusion.',
            },
            practicalApplication: {
              hi: 'अपनी आवश्यकताओं और इच्छाओं में भेद करना सीखें। सादगीपूर्ण जीवन अपनाएं और मन को सतगुरु की वाणी के निरंतर श्रवण से शांत रखें।',
              pb: 'ਸਾਦਾ ਜੀਵਨ ਜੀਓ ਅਤੇ ਮਨ ਨੂੰ ਸਤਗੁਰੂ ਦੀ ਬਾਣੀ ਨਾਲ ਜੋੜੋ।',
              en: 'Distinguish true needs from endless desires. Lead a simple, contented life and quiet the mind through sacred scriptures.',
            },
            samarpanPrayer: {
              hi: 'हे साहेब! हमारी रक्षा इस मायावी जाल से कीजिए। हमारे मन पर अपने सत्यनाम का अंकुश स्थापित कर दीजिए। ॥ साहेब बंदगी साहेब ॥',
              pb: 'ਹੇ ਸਾਹੇਬ! ਸਾਡੀ ਰੱਖਿਆ ਮਾਇਆ ਦੇ ਜਾਲ ਤੋਂ ਕਰੋ ਅਤੇ ਮਨ ਨੂੰ ਸਥਿਰਤਾ ਬਖਸ਼ੋ। ॥ ਸਾਹੇਬ ਬੰਦਗੀ ਸਾਹੇਬ ॥',
              en: 'O Saheb! Protect our hearts from the traps of Maya and steady our minds in Your holy remembrance. ॥ Saheb Bandagi Saheb ॥',
            },
          },
 'मन व माया प्रबोध शबद'
        ),
      ],
    },
    {
      id: 'shabdawali-sec-5',
      chapterNumber: 5,
      title: {
        hi: '५. वैराग्य एवं त्याग शबद',
        pb: '੫. ਵੈਰਾਗ ਤੇ ਤਿਆਗ ਸ਼ਬਦ',
        en: '5. Vairagya & Tyag Shabad (Dispassion & Detachment)',
      },
      subtitle: {
        hi: 'सांसारिक तृष्णाओं से उपरामता एवं अंतर में परम शांति',
        pb: 'ਸੰਸਾਰਕ ਤ੍ਰਿਸ਼ਨਾਵਾਂ ਦਾ ਤਿਆਗ ਤੇ ਅੰਦਰਲੀ ਸ਼ਾਂਤੀ',
        en: 'Inner Detachment, Serenity, and Freedom from Craving',
      },
      description: {
        hi: 'धन, पद और देह के मिथ्या अभिमान को छोड़कर अंतरंग वैराग्य धारण करने का पावन उपदेश।',
        pb: 'ਮਿਥਿਆ ਹੰਕਾਰ ਤਿਆਗ ਕੇ ਅੰਦਰਲਾ ਵੈਰਾਗ ਧਾਰਨ ਕਰਨ ਦਾ ਉਪਦੇਸ਼।',
        en: 'Hymns cultivating authentic dispassion and shedding attachment to perishable possessions and titles.',
      },
      verses: [
        enrichVerseWith5Steps(
          {
            id: 'shabdawali-v-5',
            type: 'shabad',
            lines: {
              hi: [
 '॥ सत्यनाम ॥',
 'पानी केरा बुदबुदा, अस मानुस की जात।',
 'एक दिना छिप जाएगा, ज्यों तारा परभात॥',
 '॥ साहेब बंदगी साहेब ॥',
              ],
              pb: [
 '॥ ਸਤਯਨਾਮ ॥',
 'ਪਾਨੀ ਕੇਰਾ ਬੁਦਬੁਦਾ, ਅਸ ਮਾਨੁਸ ਕੀ ਜਾਤ।',
 'ਏਕ ਦਿਨਾ ਛਿਪ ਜਾਏਗਾ, ਜਿਉਂ ਤਾਰਾ ਪਰਭਾਤ॥',
 '॥ ਸਾਹੇਬ ਬੰਦਗੀ ਸਾਹੇਬ ॥',
              ],
              en: [
 '॥ Satyanaam ॥',
 'Like a bubble upon the surface of water, such is the fragile existence of human form.',
 'One day it will vanish from sight, just like the morning star at dawn.',
 '॥ Saheb Bandagi Saheb ॥',
              ],
            },
            shabdarth: {
              hi: [
                { word: 'बुदबुदा', meaning: 'जल का बुलबुला' },
                { word: 'मानुस जात', meaning: 'मनुष्य की नश्वर देह' },
                { word: 'परभात', meaning: 'प्रभात/प्रातःकाल' }
              ],
              pb: [
                { word: 'ਬੁਦਬੁਦਾ', meaning: 'ਪਾਣੀ ਦਾ ਬੁਲਬੁਲਾ' },
                { word: 'ਮਾਨੁਸ', meaning: 'ਮਨੁੱਖਾ ਦੇਹੀ' },
                { word: 'ਪਰਭਾਤ', meaning: 'ਸਵੇਰ ਦਾ ਸਮਾਂ' }
              ],
              en: [
                { word: 'Budbuda', meaning: 'Water bubble' },
                { word: 'Maanus', meaning: 'Mortal human form' },
                { word: 'Parbhaat', meaning: 'Early dawn light' }
              ],
            },
            bhavarth: {
              hi: 'सतगुरु कबीर साहेब स्मरण कराते हैं कि मानव शरीर जल के बुलबुले के समान क्षणभंगुर है। जैसे सुबह का तारा सूर्योदय होते ही विलीन हो जाता है, वैसे ही यह देह भी एक दिन शांत हो जाएगी। अतः नश्वर वस्तुओं का मोह त्याग कर अमर सत्यनाम का आश्रय लें।',
              pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਯਾਦ ਕਰਾਉਂਦੇ ਹਨ ਕਿ ਇਹ ਸਰੀਰ ਪਾਣੀ ਦੇ ਬੁਲਬੁਲੇ ਵਰਗਾ ਹੈ, ਇਸ ਲਈ ਨਾਸ਼ਵਾਨ ਚੀਜ਼ਾਂ ਦਾ ਹੰਕਾਰ ਛੱਡੋ।',
              en: 'Satguru Kabir Saheb reminds us that mortal body is as transient as a ripple on water. Let go of vanity and cling to the eternal Truth.',
            },
            contemplation: {
              hi: 'जब हम संसार की अनित्यता को हृदय से स्वीकार कर लेते हैं, तब हमारे भीतर क्रोध, ईर्ष्या और लोभ की अग्नि स्वतः शांत हो जाती है।',
              pb: 'ਜਦੋਂ ਅਸੀਂ ਸਮਝ ਲੈਂਦੇ ਹਾਂ ਕਿ ਸਭ ਕੁਝ ਅਸਥਾਈ ਹੈ, ਤਾਂ ਲੋਭ ਤੇ ਕ੍ਰੋਧ ਮਿਟ ਜਾਂਦੇ ਹਨ।',
              en: 'Accepting the transience of all conditioned things naturally cools the fires of greed, jealousy, and anger.',
            },
            practicalApplication: {
              hi: 'दूसरों की सफलताओं से ईर्ष्या न करें। जो प्राप्त है, उसमें संतोष रखें और किसी भी वस्तु का अहंकार मन में न आने दें।',
              pb: 'ਸੰਤੋਖ ਧਾਰਨ ਕਰੋ ਅਤੇ ਕਿਸੇ ਵੀ ਚੀਜ਼ ਦਾ ਹੰਕਾਰ ਨਾ ਕਰੋ।',
              en: 'Practice contentment with what is present. Celebrate the good in others and let humility be our garment.',
            },
            samarpanPrayer: {
              hi: 'हे साहेब! हमें सच्चा वैराग्य प्रदान करें ताकि हम संसार में रहते हुए भी कमल के पत्ते की भांति निर्लेप रहें। ॥ साहेब बंदगी साहेब ॥',
              pb: 'ਹੇ ਸਾਹੇਬ! ਸਾਨੂੰ ਸੱਚਾ ਵੈਰਾਗ ਬਖਸ਼ੋ ਤਾਂ ਜੋ ਅਸੀਂ ਸੰਸਾਰ ਵਿੱਚ ਰਹਿੰਦੇ ਹੋਏ ਵੀ ਨਿਰਲੇਪ ਰਹੀਏ। ॥ ਸਾਹੇਬ ਬੰਦਗੀ ਸਾਹੇਬ ॥',
              en: 'O Saheb! Bless us with pure detachment, that we may live in this world unblemished, like a lotus leaf in water. ॥ Saheb Bandagi Saheb ॥',
            },
          },
 'वैराग्य एवं त्याग शबद'
        ),
      ],
    },
    {
      id: 'shabdawali-sec-6',
      chapterNumber: 6,
      title: {
        hi: '६. प्रेम एवं विरह शबद',
        pb: '੬. ਪ੍ਰੇਮ ਤੇ ਬਿਰਹਾ ਸ਼ਬਦ',
        en: '6. Prem & Viraha Shabad (Divine Love & Longing)',
      },
      subtitle: {
        hi: 'प्रीतम मिलन की परम तड़प एवं अखंड अंतर्मुखी अनुराग',
        pb: 'ਪ੍ਰੀਤਮ ਮਿਲਾਪ ਦੀ ਤੜਪ ਤੇ ਅਟੁੱਟ ਪ੍ਰੇਮ',
        en: 'Heartfelt Yearning and Undivided Devotion for the Beloved Satguru',
      },
      description: {
        hi: 'जब साधक के अंतःकरण में साहेब के दर्शन की सच्ची विरह-ज्वाला धधकती है, तब परमात्मा का साक्षात्कार होता है।',
        pb: 'ਸਾਹੇਬ ਦੇ ਦਰਸ਼ਨਾਂ ਦੀ ਸੱਚੀ ਤਾਂਘ ਅਤੇ ਪ੍ਰੇਮ ਭਗਤੀ ਦੇ ਪਾਵਨ ਸ਼ਬਦ।',
        en: 'Poignant hymns expressing the soul’s sweet ache of separation and unwavering devotion to the Divine.',
      },
      verses: [
        enrichVerseWith5Steps(
          {
            id: 'shabdawali-v-6',
            type: 'shabad',
            lines: {
              hi: [
 '॥ सत्यनाम ॥',
 'नैना अंतर आव तु, ज्यों हों नैन झँपेउ।',
 'ना हौं देखौं और को, ना तुझ देखन देउ॥',
 '॥ साहेब बंदगी साहेब ॥',
              ],
              pb: [
 '॥ ਸਤਯਨਾਮ ॥',
 'ਨੈਨਾ ਅੰਤਰ ਆਵ ਤੂ, ਜਿਉਂ ਹੋਂ ਨੈਨ ਝੰਪੇਉ।',
 'ਨਾ ਹੋਂ ਦੇਖੋਂ ਔਰ ਕੋ, ਨਾ ਤੁਝ ਦੇਖਨ ਦੇਉ॥',
 '॥ ਸਾਹੇਬ ਬੰਦਗੀ ਸਾਹੇਬ ॥',
              ],
              en: [
 '॥ Satyanaam ॥',
 'Enter within my eyes, my Beloved, the moment I close my eyelids in stillness;',
 'Neither shall I look upon any other, nor allow my gaze to stray from You.',
 '॥ Saheb Bandagi Saheb ॥',
              ],
            },
            shabdarth: {
              hi: [
                { word: 'नैना अंतर', meaning: 'नेत्रों के भीतर' },
                { word: 'झँपेउ', meaning: 'बंद करूं/मींचूं' },
                { word: 'ना तुझ देखन देउ', meaning: 'अन्यत्र ध्यान न जाने दूं' }
              ],
              pb: [
                { word: 'ਨੈਨਾ ਅੰਤਰ', meaning: 'ਅੱਖਾਂ ਦੇ ਅੰਦਰ' },
                { word: 'ਝੰਪੇਉ', meaning: 'ਮੀਚਾਂ' },
                { word: 'ਅਨੰਨ ਪ੍ਰੇਮ', meaning: 'ਇਕਾਗਰ ਧਿਆਨ' }
              ],
              en: [
                { word: 'Naina Antar', meaning: 'Within the eyes' },
                { word: 'Jhampeu', meaning: 'Close the eyelids' },
                { word: 'Ek-Nishtha', meaning: 'Undivided single-minded love' }
              ],
            },
            bhavarth: {
              hi: 'भक्त अपने आराध्य सतगुरु से अनन्य एकनिष्ठ प्रेम की याचना करता है कि हे साहेब, आप मेरे नयनों के भीतर विराजें। जैसे ही मैं नेत्र बंद करूं, केवल आपका ही दर्शन हो और मेरा चित्त किसी अन्य सांसारिक आकर्षण में न भटके।',
              pb: 'ਸਾਧਕ ਅਰਦਾਸ ਕਰਦਾ ਹੈ ਕਿ ਹੇ ਸਤਗੁਰੂ, ਤੁਸੀਂ ਮੇਰੇ ਅੰਦਰ ਵਸੋ ਤਾਂ ਜੋ ਮੇਰਾ ਮਨ ਕਿਸੇ ਹੋਰ ਪਾਸੇ ਨਾ ਭਟਕੇ।',
              en: 'The devotee expresses unreserved devotion, pleading that when outer eyes close in contemplation, only the radiance of the Beloved illuminates the soul.',
            },
            contemplation: {
              hi: 'सच्चा प्रेम केवल बाहरी शब्दों का नहीं, अपितु चित्त की एकाग्रता का नाम है। हमारा ध्यान जहाँ होगा, हमारी ऊर्जा भी वहीं प्रवाहित होगी।',
              pb: 'ਸੱਚਾ ਪ੍ਰੇਮ ਹਿਰਦੇ ਦੀ ਇਕਾਗਰਤਾ ਹੈ। ਸਾਡਾ ਧਿਆਨ ਸਤਗੁਰੂ ਵਿੱਚ ਲੱਗਾ ਰਹੇ।',
              en: 'True divine love is total inner concentration. Where our sustained attention rests, there our spiritual consciousness blooms.',
            },
            practicalApplication: {
              hi: 'दिन में कई बार क्षणभर के लिए नेत्र बंद करके अंतर में विराजमान साहेब की उपस्थिति का अनुभव करें और व्यर्थ दृश्यों से अपनी दृष्टि को बचाएं।',
              pb: 'ਦਿਨ ਵਿੱਚ ਕਈ ਵਾਰ ਅੱਖਾਂ ਬੰਦ ਕਰਕੇ ਅੰਦਰਲੇ ਸਤਗੁਰੂ ਦਾ ਅਨੁਭਵ ਕਰੋ।',
              en: 'Pause periodically during work to close the eyes, feeling the gentle presence of the Master within, shielding our senses from negativity.',
            },
            samarpanPrayer: {
              hi: 'हे प्रीतम साहेब! हमारे नयनों में केवल अपनी पावन मूरत बसा लीजिए। हमें ऐसा प्रेम दीजिए जो कभी क्षीण न हो। ॥ साहेब बंदगी साहेब ॥',
              pb: 'ਹੇ ਪ੍ਰੀਤਮ ਸਾਹੇਬ! ਸਾਡੇ ਹਿਰਦੇ ਵਿੱਚ ਆਪਣਾ ਪਿਆਰ ਵਸਾਓ। ॥ ਸਾਹੇਬ ਬੰਦਗੀ ਸਾਹੇਬ ॥',
              en: 'O Beloved Saheb! Reside in the inner sanctuary of our eyes, and bless us with love that never fades. ॥ Saheb Bandagi Saheb ॥',
            },
          },
 'प्रेम एवं विरह शबद'
        ),
      ],
    },
    {
      id: 'shabdawali-sec-7',
      chapterNumber: 7,
      title: {
        hi: '७. पाखंड खंडन शबद',
        pb: '੭. ਪਾਖੰਡ ਖੰਡਨ ਸ਼ਬਦ',
        en: '7. Pakhand Khandan Shabad (Shattering Hypocrisy)',
      },
      subtitle: {
        hi: 'बाह्य आडंबर, रूढ़ियों एवं अंधविश्वासों का निर्भीक निराकरण',
        pb: 'ਬਾਹਰੀ ਦਿਖਾਵੇ ਤੇ ਵਹਿਮਾਂ-ਭਰਮਾਂ ਦਾ ਖੰਡਨ',
        en: 'Fearless Rejection of Empty Rituals and Superstition',
      },
      description: {
        hi: 'तिलक, माला, तीर्थ और कर्मकांड के बाह्य दिखावे के स्थान पर हृदय की पवित्रता अपनाने का क्रांतिकारी स्वर।',
        pb: 'ਬਾਹਰੀ ਪਾਖੰਡ ਛੱਡ ਕੇ ਹਿਰਦੇ ਦੀ ਸ਼ੁੱਧਤਾ ਅਪਣਾਉਣ ਦਾ ਸੁਨੇਹਾ।',
        en: 'Revolutionary verses clearing away superficial ostentation to anchor devotion in genuine purity of conduct.',
      },
      verses: [
        enrichVerseWith5Steps(
          {
            id: 'shabdawali-v-7',
            type: 'shabad',
            lines: {
              hi: [
 '॥ सत्यनाम ॥',
 'माला फेरत जुग भया, फिरा न मन का फेर।',
 'कर का मनका डारि दे, मन का मनका फेर॥',
 '॥ साहेब बंदगी साहेब ॥',
              ],
              pb: [
 '॥ ਸਤਯਨਾਮ ॥',
 'ਮਾਲਾ ਫੇਰਤ ਜੁਗ ਭਯਾ, ਫਿਰਾ ਨ ਮਨ ਕਾ ਫੇਰ।',
 'ਕਰ ਕਾ ਮਨਕਾ ਡਾਰਿ ਦੇ, ਮਨ ਕਾ ਮਨਕਾ ਫੇਰ॥',
 '॥ ਸਾਹੇਬ ਬੰਦਗੀ ਸਾਹੇਬ ॥',
              ],
              en: [
 '॥ Satyanaam ॥',
 'Ages have passed turning the beads of the rosary, yet the wandering circle of the mind has not turned.',
 'Cast aside the bead in your physical hand; turn the bead of your own inner mind!',
 '॥ Saheb Bandagi Saheb ॥',
              ],
            },
            shabdarth: {
              hi: [
                { word: 'जुग भया', meaning: 'युगों बीत गए' },
                { word: 'मन का फेर', meaning: 'मन का भटकाव/कपट' },
                { word: 'मनका', meaning: 'माला का दाना/मोती' }
              ],
              pb: [
                { word: 'ਜੁਗ ਭਯਾ', meaning: 'ਜੁੱਗ ਬੀਤ ਗਏ' },
                { word: 'ਕਰ', meaning: 'ਹੱਥ' },
                { word: 'ਮਨਕਾ', meaning: 'ਮਾਲਾ ਦਾ ਦਾਣਾ' }
              ],
              en: [
                { word: 'Jug Bhaya', meaning: 'Ages have passed' },
                { word: 'Man ka Pher', meaning: 'Inner wandering/deceit' },
                { word: 'Manka', meaning: 'Bead of the rosary' }
              ],
            },
            bhavarth: {
              hi: 'सतगुरु कबीर साहेब बाह्य आडंबर पर प्रहार करते हुए कहते हैं कि हाथ में माला घुमाते हुए युग बीत गए, लेकिन मन की चंचलता और मैल नहीं मिटी। हाथ की लकड़ी की माला छोड़कर अपने मन को सत्यनाम के ध्यान में एकाग्र करो।',
              pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਫ਼ਰਮਾਉਂਦੇ ਹਨ ਕਿ ਹੱਥ ਵਿੱਚ ਮਾਲਾ ਫੇਰਨ ਨਾਲ ਕੁਝ ਨਹੀਂ ਹੁੰਦਾ, ਜਦੋਂ ਤੱਕ ਮਨ ਸ਼ੁੱਧ ਨਾ ਹੋਵੇ।',
              en: 'Satguru Kabir Saheb emphasizes that turning physical beads is worthless if the mind remains steeped in deceit. True prayer is turning the consciousness toward internal purity.',
            },
            contemplation: {
              hi: 'हम अपने आचरण को देखें—क्या हम धर्म का केवल दिखावा कर रहे हैं अथवा वास्तव में हमारे हृदय में करुणा, सत्य और निष्कपटता का वास है?',
              pb: 'ਸੋਚੋ ਕਿ ਕੀ ਸਾਡੇ ਅੰਦਰ ਸੱਚੀ ਦਇਆ ਤੇ ਨੇਕੀ ਹੈ ਜਾਂ ਸਿਰਫ਼ ਦਿਖਾਵਾ।',
              en: 'Reflect upon whether our spiritual practice is genuine and inward, or merely a theatrical mask for others to praise.',
            },
            practicalApplication: {
              hi: 'किसी भी प्रकार के धार्मिक पाखंड और अंधविश्वास से दूर रहें। मन में कपट रखकर की गई पूजा व्यर्थ है; सत्य, सेवा और सदाचार ही सच्ची भक्ति है।',
              pb: 'ਸੱਚੀ ਸੇਵਾ ਤੇ ਨੇਕ ਆਚਰਣ ਹੀ ਅਸਲ ਭਗਤੀ ਹੈ।',
              en: 'Abandon spiritual pretensions. Cultivate honest living, selfless service, and truthful speech as our daily offering.',
            },
            samarpanPrayer: {
              hi: 'हे साहेब! हमें निष्कपट और सरल बनाइए। हमारे मन के समस्त विकारों को धोकर हमें सत्य के मार्ग पर चलाइए। ॥ साहेब बंदगी साहेब ॥',
              pb: 'ਹੇ ਸਾਹੇਬ! ਸਾਨੂੰ ਸਾਫ਼ ਦਿਲ ਤੇ ਸਰਲ ਸੁਭਾਅ ਬਖਸ਼ੋ। ॥ ਸਾਹੇਬ ਬੰਦਗੀ ਸਾਹੇਬ ॥',
              en: 'O Saheb! Cleanse our hearts of all deception and grant us pure simplicity on the highway of Truth. ॥ Saheb Bandagi Saheb ॥',
            },
          },
 'पाखंड खंडन शबद'
        ),
      ],
    },
    {
      id: 'shabdawali-sec-8',
      chapterNumber: 8,
      title: {
        hi: '८. सुरति-शब्द योग शबद',
        pb: '੮. ਸੁਰਤਿ-ਸ਼ਬਦ ਯੋਗ ਸ਼ਬਦ',
        en: '8. Surati-Shabd Yoga Shabad (Inner Resonance & Union)',
      },
      subtitle: {
        hi: 'सुरति का शब्द में लय एवं अनहद नाद का श्रवण',
        pb: 'ਸੁਰਤ ਦਾ ਸ਼ਬਦ ਵਿੱਚ ਲੀਨ ਹੋਣਾ ਤੇ ਅਨਹਦ ਨਾਦ',
        en: 'Merging of Attention in the Primordial Word & Unstruck Sound',
      },
      description: {
        hi: 'बाह्य इन्द्रियों को समेटकर अंतर के गगन मंडल में सार-शब्द के दिव्य संगीत का अनुभव करने की योग साधना।',
        pb: 'ਅੰਦਰਲੇ ਅਨਹਦ ਸ਼ਬਦ ਨਾਲ ਸੁਰਤ ਜੋੜਨ ਦੀ ਗੂੜ੍ਹ ਸਾਧਨਾ।',
        en: 'Sacred yogic hymns guiding the seeker to withdraw senses and merge awareness into the inner unstruck symphony.',
      },
      verses: [
        enrichVerseWith5Steps(
          {
            id: 'shabdawali-v-8',
            type: 'shabad',
            lines: {
              hi: [
 '॥ सत्यनाम ॥',
 'सुरति समानी शब्द में, निरति भई भरपूर।',
 'बिन पग चलना बिन पंख उड़ना, तहाँ साहेब का नूर॥',
 '॥ साहेब बंदगी साहेब ॥',
              ],
              pb: [
 '॥ ਸਤਯਨਾਮ ॥',
 'ਸੁਰਤਿ ਸਮਾਨੀ ਸ਼ਬਦ ਮੇਂ, ਨਿਰਤਿ ਭਈ ਭਰਪੂਰ।',
 'ਬਿਨ ਪਗ ਚਲਨਾ ਬਿਨ ਪੰਖ ਉੜਨਾ, ਤਹਾਂ ਸਾਹੇਬ ਕਾ ਨੂਰ॥',
 '॥ ਸਾਹੇਬ ਬੰਦਗੀ ਸਾਹੇਬ ॥',
              ],
              en: [
 '॥ Satyanaam ॥',
 'When attentive consciousness dissolves into the Word, spiritual vision becomes totally fulfilled.',
 'Walking without feet, soaring without wings—there radiates the magnificent light of Saheb.',
 '॥ Saheb Bandagi Saheb ॥',
              ],
            },
            shabdarth: {
              hi: [
                { word: 'सुरति', meaning: 'ध्यान/चेतना' },
                { word: 'निरति', meaning: 'अंतर्दृष्टि/परख' },
                { word: 'नूर', meaning: 'परमपिता का दिव्य प्रकाश' }
              ],
              pb: [
                { word: 'ਸੁਰਤਿ', meaning: 'ਧਿਆਨ' },
                { word: 'ਨਿਰਤਿ', meaning: 'ਅੰਦਰਲੀ ਪਰਖ' },
                { word: 'ਨੂਰ', meaning: 'ਦੈਵੀ ਪ੍ਰਕਾਸ਼' }
              ],
              en: [
                { word: 'Surati', meaning: 'Concentrated awareness' },
                { word: 'Nirati', meaning: 'Intuitive discernment' },
                { word: 'Noor', meaning: 'Divine celestial radiance' }
              ],
            },
            bhavarth: {
              hi: 'जब साधक की सुरति (ध्यान) सतगुरु के सार-शब्द में लीन हो जाती है, तो उसकी दृष्टि पूर्णतः दिव्य हो जाती है। वहाँ स्थूल शरीर की सीमाओं से परे आत्मा स्वतंत्र विचरण करती है और साहेब के अनिर्वचनीय प्रकाश का दर्शन करती है।',
              pb: 'ਜਦੋਂ ਸੁਰਤ ਸ਼ਬਦ ਵਿੱਚ ਜੁੜ ਜਾਂਦੀ ਹੈ ਤਾਂ ਜੀਵ ਨੂੰ ਸੱਚੇ ਸਾਹੇਬ ਦੇ ਦੈਵੀ ਪ੍ਰਕਾਸ਼ ਦਾ ਦਰਸ਼ਨ ਹੁੰਦਾ ਹੈ।',
              en: 'When pure awareness unites with the primordial melody of Truth, the soul transcends physical limitations and contemplates the limitless radiance of Saheb.',
            },
            contemplation: {
              hi: 'हमारे अंतःकरण में सतत एक मौन संगीत गूंज रहा है। जब हम बाहर का शोर बंद करते हैं, तभी अंतर का वह शांत अनाहत नाद सुनाई देता है।',
              pb: 'ਅੰਦਰਲੇ ਸ਼ਾਂਤ ਸ਼ਬਦ ਨੂੰ ਸੁਣਨ ਲਈ ਬਾਹਰੀ ਸ਼ੋਰ ਨੂੰ ਸ਼ਾਂਤ ਕਰੋ।',
              en: 'An unstruck melody hums quietly within the heart. Only when we silence worldly noise can we perceive its serene grace.',
            },
            practicalApplication: {
              hi: 'प्रतिदिन एकांत में बैठकर श्वास-प्रश्वास के साथ चित्त को भृकुटि के मध्य एकाग्र करने का अभ्यास करें।',
              pb: 'ਰੋਜ਼ਾਨਾ ਇਕਾਂਤ ਵਿੱਚ ਬੈਠ ਕੇ ਧਿਆਨ ਨੂੰ ਅੰਦਰ ਟਿਕਾਉਣ ਦਾ ਅਭਿਆਸ ਕਰੋ।',
              en: 'Spend time daily in quiet meditation, centering inner awareness with calm, natural breathing.',
            },
            samarpanPrayer: {
              hi: 'हे सतगुरु कबीर साहेब! हमारी सुरति को अपने पावन शब्द में लीन कर दीजिए ताकि हम इस भवसागर से पार उतर सकें। ॥ साहेब बंदगी साहेब ॥',
              pb: 'ਹੇ ਸਤਗੁਰੂ! ਸਾਡੀ ਸੁਰਤ ਨੂੰ ਸ਼ਬਦ ਨਾਲ ਜੋੜੋ ਅਤੇ ਭਵਸਾਗਰ ਤੋਂ ਪਾਰ ਲੰਘਾਓ। ॥ ਸਾਹੇਬ ਬੰਦਗੀ ਸਾਹੇਬ ॥',
              en: 'O Satguru Kabir Saheb! Merge our consciousness into Your sacred Word, that we may safely cross this mortal ocean. ॥ Saheb Bandagi Saheb ॥',
            },
          },
 'सुरति-शब्द योग शबद'
        ),
      ],
    },
    {
      id: 'shabdawali-sec-9',
      chapterNumber: 9,
      title: {
        hi: '९. संत लक्षण एवं संगति शबद',
        pb: '੯. ਸੰਤ ਲੱਛਣ ਤੇ ਸੰਗਤਿ ਸ਼ਬਦ',
        en: '9. Sant Lakshan & Sangati Shabad (Characteristics of Saints)',
      },
      subtitle: {
        hi: 'सच्चे संतों की पहचान एवं सत्संग का अमूल्य फल',
        pb: 'ਸੱਚੇ ਸੰਤਾਂ ਦੀ ਪਰਖ ਤੇ ਸਤਿਸੰਗਤ ਦਾ ਲਾਭ',
        en: 'The Marks of True Holy Souls and the Transformative Power of Satsang',
      },
      description: {
        hi: 'संतों के शांत, दयालु और समदर्शी स्वभाव का वर्णन तथा सत्संग द्वारा पापी से पापी जीव के उद्धार का पावन कथन।',
        pb: 'ਸੰਤਾਂ ਦੀ ਨਿਰਮਲ ਸੰਗਤ ਨਾਲ ਜੀਵ ਦੇ ਕਲਿਆਣ ਦਾ ਉਪਦੇਸ਼।',
        en: 'Hymns depicting the equanimous nature of true saints whose sublime fellowship purifies every heart.',
      },
      verses: [
        enrichVerseWith5Steps(
          {
            id: 'shabdawali-v-9',
            type: 'shabad',
            lines: {
              hi: [
 '॥ सत्यनाम ॥',
 'संत बड़े परमारथी, सीतल जाको अंग।',
 'औरन को सुख देत हैं, राखत रंग-अनंग॥',
 '॥ साहेब बंदगी साहेब ॥',
              ],
              pb: [
 '॥ ਸਤਯਨਾਮ ॥',
 'ਸੰਤ ਬੜੇ ਪਰਮਾਰਥੀ, ਸੀਤਲ ਜਾਕੋ ਅੰਗ।',
 'ਔਰਨ ਕੋ ਸੁਖ ਦੇਤ ਹੈਂ, ਰਾਖਤ ਰੰਗ-ਅਨੰਗ॥',
 '॥ ਸਾਹੇਬ ਬੰਦਗੀ ਸਾਹੇਬ ॥',
              ],
              en: [
 '॥ Satyanaam ॥',
 'Saints are the supreme benefactors of creation, their very presence cool and soothing.',
 'They bestow joy upon everyone, remaining forever untouched by personal desires.',
 '॥ Saheb Bandagi Saheb ॥',
              ],
            },
            shabdarth: {
              hi: [
                { word: 'परमारथी', meaning: 'परोपकारी/कल्याणकारी' },
                { word: 'सीतल', meaning: 'शीतल एवं शांत' },
                { word: 'रंग-अनंग', meaning: 'राग-द्वेष से परे' }
              ],
              pb: [
                { word: 'ਪਰਮਾਰਥੀ', meaning: 'ਪਰਉਪਕਾਰੀ' },
                { word: 'ਸੀਤਲ', meaning: 'ਠੰਢਾ ਤੇ ਸ਼ਾਂਤ' },
                { word: 'ਰੰਗ-ਅਨੰਗ', meaning: 'ਨਿਰਲੇਪ' }
              ],
              en: [
                { word: 'Parmarthi', meaning: 'Benevolent benefactor' },
                { word: 'Seetal', meaning: 'Serene and soothing' },
                { word: 'Rang-Anang', meaning: 'Free from worldly attachments' }
              ],
            },
            bhavarth: {
              hi: 'सतगुरु कबीर साहेब समझाते हैं कि सच्चे संत अत्यंत परोपकारी होते हैं। उनके संपर्क में आने वाले का हृदय शीतल हो जाता है। वे चंदन के वृक्ष की तरह सभी को सुख और शांति प्रदान करते हैं तथा स्वयं राग-द्वेष से सर्वथा मुक्त रहते हैं।',
              pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦੱਸਦੇ ਹਨ ਕਿ ਸੱਚੇ ਸੰਤ ਪਰਉਪਕਾਰੀ ਹੁੰਦੇ ਹਨ ਜੋ ਸਭ ਨੂੰ ਸ਼ਾਂਤੀ ਤੇ ਸੁੱਖ ਬਖਸ਼ਦੇ ਹਨ।',
              en: 'Satguru Kabir Saheb explains that true holy souls live solely for the spiritual upliftment of humanity, sharing boundless peace without a trace of worldly selfishness.',
            },
            contemplation: {
              hi: 'सत्संग वह पावन पारस पत्थर है जो लोहे जैसी अशुद्ध बुद्धि को भी स्वर्ण बना देता है। हमें सदैव शुभ संगति की खोज करनी चाहिए।',
              pb: 'ਸਤਿਸੰਗਤ ਪਾਰਸ ਵਰਗੀ ਹੈ ਜੋ ਜੀਵ ਨੂੰ ਪਵਿੱਤਰ ਕਰ ਦਿੰਦੀ ਹੈ।',
              en: 'Holy fellowship is the philosopher’s stone that transforms an untamed mind into a vessel of gold. Always seek righteous company.',
            },
            practicalApplication: {
              hi: 'कलुषित और निंदा करने वाले वातावरण से बचें। संतों के वचनों का पठन-पाठन करें और स्वयं भी सबके प्रति दयावान आचरण रखें।',
              pb: 'ਨਿੰਦਾ ਤੋਂ ਬਚੋ ਅਤੇ ਸਭ ਨਾਲ ਪ੍ਰੇਮ ਤੇ ਦਇਆ ਵਾਲਾ ਵਿਹਾਰ ਕਰੋ।',
              en: 'Avoid slanderous or toxic environments. Read saintly discourses and treat all creatures with gentle empathy.',
            },
            samarpanPrayer: {
              hi: 'हे साहेब! हमें नित्य सत्संग की कृपा प्रदान करें। हमारे चित्त को संतों की पावन संगति में जोड़े रखें। ॥ साहेब बंदगी साहेब ॥',
              pb: 'ਹੇ ਸਾਹੇਬ! ਸਾਨੂੰ ਸਦਾ ਸੰਤਾਂ ਦੀ ਸੰਗਤ ਬਖਸ਼ੋ। ॥ ਸਾਹੇਬ ਬੰਦਗੀ ਸਾਹੇਬ ॥',
              en: 'O Saheb! Bless us perpetually with holy satsang, keeping our hearts aligned with saintly virtues. ॥ Saheb Bandagi Saheb ॥',
            },
          },
 'संत लक्षण एवं संगति शबद'
        ),
      ],
    },
    {
      id: 'shabdawali-sec-10',
      chapterNumber: 10,
      title: {
        hi: '१०. अमरलोक (सत्यलोक) शबद',
        pb: '੧੦. ਅਮਰਲੋਕ (ਸਤਯਲੋਕ) ਸ਼ਬਦ',
        en: '10. Amar Lok (Satya Lok) Shabad (The Eternal Realm)',
      },
      subtitle: {
        hi: 'अमरलोक का पावन स्वरूप, जन्म-मरण से मुक्ति एवं नित्य आनंद',
        pb: 'ਅਮਰਲੋਕ ਦਾ ਦੈਵੀ ਸਰੂਪ ਤੇ ਜਨਮ-ਮਰਨ ਤੋਂ ਛੁਟਕਾਰਾ',
        en: 'The Eternal Realm of Truth, Immortality and Undying Bliss',
      },
      description: {
        hi: 'जहाँ न काल है, न कर्म, न जन्म और न मरण—उस दिव्य अमरलोक (सत्यलोक) की महिमा का अलौकिक गान।',
        pb: 'ਸਤਯਲੋਕ ਦੀ ਅਖੰਡ ਮਹਿਮਾ ਜਿੱਥੇ ਕਾਲ ਤੇ ਦੁੱਖ ਦਾ ਕੋਈ ਵਾਸ ਨਹੀਂ।',
        en: 'Sublime revelations of the imperishable world of Truth where the liberated soul rejoices in eternal freedom.',
      },
      verses: [
        enrichVerseWith5Steps(
          {
            id: 'shabdawali-v-10',
            type: 'shabad',
            lines: {
              hi: [
 '॥ सत्यनाम ॥',
 'चलो सखी वा देस, जहाँ दुख-दरद न व्यापई।',
 'सत्यनाम का राज, काल तहाँ नहिं कांपई॥',
 '॥ साहेब बंदगी साहेब ॥',
              ],
              pb: [
 '॥ ਸਤਯਨਾਮ ॥',
 'ਚਲੋ ਸਖੀ ਵਾ ਦੇਸ, ਜਹਾਂ ਦੁਖ-ਦਰਦ ਨ ਵਿਆਪਈ।',
 'ਸਤਯਨਾਮ ਕਾ ਰਾਜ, ਕਾਲ ਤਹਾਂ ਨਹਿਂ ਕਾਂਪਈ॥',
 '॥ ਸਾਹੇਬ ਬੰਦਗੀ ਸਾਹੇਬ ॥',
              ],
              en: [
 '॥ Satyanaam ॥',
 'Come, O companion soul! Let us journey to that sublime realm where suffering and sorrow never touch.',
 'Where the sovereign reign of Satyanaam shines supreme, and the shadows of time dare not enter.',
 '॥ Saheb Bandagi Saheb ॥',
              ],
            },
            shabdarth: {
              hi: [
                { word: 'वा देस', meaning: 'उस अमरलोक/सत्यलोक में' },
                { word: 'दुख-दरद न व्यापई', meaning: 'क्लेश स्पर्श नहीं करता' },
                { word: 'काल तहाँ नहिं', meaning: 'मृत्यु का भय नहीं' }
              ],
              pb: [
                { word: 'ਵਾ ਦੇਸ', meaning: 'ਸਤਯਲੋਕ ਅੰਦਰ' },
                { word: 'ਵਿਆਪਈ', meaning: 'ਕਸ਼ਟ ਨਹੀਂ ਪੈਂਦਾ' },
                { word: 'ਕਾਲ', meaning: 'ਮੌਤ' }
              ],
              en: [
                { word: 'Waa Des', meaning: 'In that eternal realm' },
                { word: 'Dukh-Darad na vyaapai', meaning: 'Grief never touches' },
                { word: 'Kaal', meaning: 'Mortal time and decay' }
              ],
            },
            bhavarth: {
              hi: 'सतगुरु कबीर साहेब सभी जीवात्माओं को अपने निज घर ‘अमरलोक’ (सत्यलोक) चलने का पावन आह्वान करते हैं। वह ऐसा परम पावन धाम है जहाँ न कोई शोक है, न रोग, न कर्म और न काल। वहाँ केवल सत्यनाम का अखंड साम्राज्य और परमानंद है।',
              pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਸਭ ਨੂੰ ਸਤਯਲੋਕ ਜਾਣ ਦਾ ਸੱਦਾ ਦਿੰਦੇ ਹਨ ਜਿੱਥੇ ਸਦਾ ਅਨੰਦ ਤੇ ਸ਼ਾਂਤੀ ਹੈ।',
              en: 'Satguru Kabir Saheb beckons all souls to return to their true eternal home, Amar Lok, where sorrow, disease, karma, and time cease to exist in the radiant presence of Truth.',
            },
            contemplation: {
              hi: 'हम संसार में परदेशी यात्री हैं। हमारा वास्तविक घर यह नश्वर लोक नहीं, अपितु सतगुरु का सत्यलोक है। अपनी आत्मा को उस शाश्वत लक्ष्य के प्रति निरंतर सजग रखें।',
              pb: 'ਅਸੀਂ ਇਸ ਸੰਸਾਰ ਵਿੱਚ ਮੁਸਾਫ਼ਿਰ ਹਾਂ; ਸਾਡਾ ਅਸਲ ਘਰ ਸਤਯਲੋਕ ਹੈ।',
              en: 'We are sovereign pilgrims on this earth. Our timeless abode is the sanctuary of Truth. Let this realization guide all our actions.',
            },
            practicalApplication: {
              hi: 'संसार में अपने कर्तव्यों का पालन निष्काम भाव से करें, किंतु हृदय का बंधन केवल सत्यलोक और सत्यनाम से जोड़कर रखें।',
              pb: 'ਆਪਣੇ ਫ਼ਰਜ਼ ਨਿਭਾਉਂਦੇ ਹੋਏ ਮਨ ਨੂੰ ਸਤਯਨਾਮ ਨਾਲ ਜੋੜ ਕੇ ਰੱਖੋ।',
              en: 'Perform everyday worldly responsibilities selflessly, while keeping the soul’s deepest anchor linked with Amar Lok and Satyanaam.',
            },
            samarpanPrayer: {
              hi: 'हे सतगुरु कबीर साहेब! हमें इस संसार चक्र से पार लगाकर अपने अमरलोक में शरण प्रदान कीजिए। ॥ साहेब बंदगी साहेब ॥',
              pb: 'ਹੇ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ! ਸਾਨੂੰ ਆਪਣੇ ਅਮਰਲੋਕ ਵਿੱਚ ਥਾਂ ਬਖਸ਼ੋ। ॥ ਸਾਹੇਬ ਬੰਦਗੀ ਸਾਹੇਬ ॥',
              en: 'O Satguru Kabir Saheb! Guide us safely beyond the cycles of birth and death, and grant us eternal refuge in Your Amar Lok. ॥ Saheb Bandagi Saheb ॥',
            },
          },
 'अमरलोक (सत्यलोक) शबद'
        ),
      ],
    },
  ],
};
