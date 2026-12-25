import { Language } from '../types';

export const SOLAH_SUKH_IMAGE_URL = '/assets/aistudio/16_sukh_c681986a.webp';

export interface SolahSukhVerseItem {
  num: number;
  line: Record<Language, string>;
  bhavarth: Record<Language, string>;
}

export const SOLAH_SUKH_HEADERS: Record<Language, string> = {
  hi: '॥ सत्यनाम ॥',
  pb: '॥ ਸਤਯਨਾਮ ॥',
  en: '॥ Satyanaam ॥',
};

export const SOLAH_SUKH_FOOTERS: Record<Language, string> = {
  hi: '॥ साहेब बंदगी साहेब ॥',
  pb: '॥ ਸਾਹੇਬ ਬੰਦਗੀ ਸਾਹੇਬ ॥',
  en: '॥ Saheb Bandagi Saheb ॥',
};

export const SOLAH_SUKH_META = {
  title: {
    hi: 'सोलह सुख (पावन पारिवारिक एवं आध्यात्मिक वाणी)',
    pb: 'ਸੋਲਹ ਸੁਖ (ਪਾਵਨ ਪਰਿਵਾਰਕ ਅਤੇ ਅਧਿਆਤਮਕ ਬਾਣੀ)',
    en: 'Solah Sukh (Sixteen Blessings of a Fulfilled Life)',
  },
  subtitle: {
    hi: 'निरोगी जीवन, सदाचार, सतगुरु दीक्षा, साधु समागम एवं संतोष का अमर संदेश',
    pb: 'ਨਿਰੋਗੀ ਜੀਵਨ, ਸਦਾਚਾਰ, ਸਤਗੁਰੂ ਦੀਖਿਆ, ਸਾਧੂ ਸਮਾਗਮ ਅਤੇ ਸੰਤੋਖ ਦਾ ਅਮਰ ਸੰਦੇਸ਼',
    en: 'Timeless wisdom on health, righteous livelihood, Satguru grace, holy company, and contentment',
  },
  closingCouplet: {
    hi: 'सोलह सुख ये होते भाविक जन । जो पावै सोइ धन्य हो जीवन ॥',
    pb: 'ਸੋਲਹ ਸੁਖ ਇਹ ਹੋਤੇ ਭਾਵਿਕ ਜਨ । ਜੋ ਪਾਵੈ ਸੋਈ ਧੰਨ ਹੋ ਜੀਵਨ ॥',
    en: 'Those blessed with these sixteen joys lead a truly fulfilled life.',
  },
};

export const SOLAH_SUKH_BHAVARTH: Record<Language, string> = {
  hi: 'स्वस्थ शरीर, सात्विक समृद्धि, सुशील परिवार, ऋण-मुक्त जीवन, उत्तम शिक्षा, सतगुरु की दीक्षा, संतों का संग और मन का संतोष—ये सोलह सुख जिस साधक के जीवन में आते हैं, उसका गृहस्थ जीवन धन्य हो जाता है।',
  pb: 'ਨਿਰੋਗ ਸਰੀਰ, ਨੇਕ ਕਮਾਈ, ਆਗਿਆਕਾਰੀ ਪਰਿਵਾਰ, ਕਰਜ਼-ਮੁਕਤ ਜੀਵਨ, ਉੱਤਮ ਵਿੱਦਿਆ, ਸਤਗੁਰੂ ਦੀ ਦੀਖਿਆ, ਸਾਧੂ-ਸੰਗਤ ਅਤੇ ਮਨ ਦਾ ਸੰਤੋਖ—ਇਹ ਸੋਲ੍ਹਾਂ ਸੁਖ ਜਿਸ ਜੀਵਨ ਵਿੱਚ ਵਸਦੇ ਹਨ, ਉਹ ਜੀਵਨ ਧੰਨ ਹੋ ਜਾਂਦਾ ਹੈ।',
  en: 'Good health, honest prosperity, a harmonious family, a debt-free life, noble education, sacred initiation from Satguru, company of true saints (Satsang), and inner contentment—when these sixteen blessings grace a seeker, household life becomes truly fulfilled.',
};

export const SOLAH_SUKH_FULL_TEXT: Record<Language, string> = {
  hi: `पहला सुख निरोगी काया । दूजा सुख घर में हो माया ॥
तीजा सुख कुलवंती नारी । चौथा सुख सुत आज्ञाकारी ॥
पाँचवा सुख सदन हो अपना । छठा सुख सिर कोई ऋण ना ॥
सातवाँ सुख चले व्यापारा । आठवाँ सुख हो सबका प्यारा ॥
नौवाँ सुख भाई औ' बहन हो । दसवाँ सुख न बैरी स्वजन हो ॥
ग्यारहवाँ मित्र हितैषी सच्चा । बारहवाँ सुख पड़ोसी अच्छा ॥
तेरहवाँ सुख उत्तम हो शिक्षा । चौदहवाँ सुख सतगुरु से दीक्षा ॥
पंद्रहवाँ सुख हो साधु समागम । सोलहवाँ सुख संतोष बसे मन ॥
सोलह सुख ये होते भाविक जन । जो पावै सोइ धन्य हो जीवन ॥`,
  pb: `ਪਹਿਲਾ ਸੁਖ ਨਿਰੋਗੀ ਕਾਇਆ । ਦੂਜਾ ਸੁਖ ਘਰ ਮੇਂ ਹੋ ਮਾਇਆ ॥
ਤੀਜਾ ਸੁਖ ਕੁਲਵੰਤੀ ਨਾਰੀ । ਚੌਥਾ ਸੁਖ ਸੁਤ ਆਗਿਆਕਾਰੀ ॥
ਪੰਜਵਾਂ ਸੁਖ ਸਦਨ ਹੋ ਅਪਨਾ । ਛੇਵਾਂ ਸੁਖ ਸਿਰ ਕੋਈ ਰਿਣ ਨਾ ॥
ਸੱਤਵਾਂ ਸੁਖ ਚਲੇ ਵਪਾਰਾ । ਅੱਠਵਾਂ ਸੁਖ ਹੋ ਸਭ ਕਾ ਪਿਆਰਾ ॥
ਨੌਵਾਂ ਸੁਖ ਭਾਈ ਔ' ਭੈਣ ਹੋ । ਦਸਵਾਂ ਸੁਖ ਨ ਬੈਰੀ ਸਵਜਨ ਹੋ ॥
ਗਿਆਰ੍ਹਵਾਂ ਮਿੱਤਰ ਹਿਤੈਸ਼ੀ ਸੱਚਾ । ਬਾਰ੍ਹਵਾਂ ਸੁਖ ਪੜੋਸੀ ਅੱਛਾ ॥
ਤੇਰ੍ਹਵਾਂ ਸੁਖ ਉੱਤਮ ਹੋ ਸਿੱਖਿਆ । ਚੌਦ੍ਹਵਾਂ ਸੁਖ ਸਤਗੁਰੂ ਸੇ ਦੀਖਿਆ ॥
ਪੰਦਰ੍ਹਵਾਂ ਸੁਖ ਹੋ ਸਾਧੂ ਸਮਾਗਮ । ਸੋਲ੍ਹਵਾਂ ਸੁਖ ਸੰਤੋਖ ਬਸੇ ਮਨ ॥
ਸੋਲਹ ਸੁਖ ਇਹ ਹੋਤੇ ਭਾਵਿਕ ਜਨ । ਜੋ ਪਾਵੈ ਸੋਈ ਧੰਨ ਹੋ ਜੀਵਨ ॥`,
  en: `1. A healthy, disease-free body; 2. Honest prosperity at home;
3. A virtuous life partner; 4. Respectful, obedient children;
5. A home of one's own; 6. A life completely free of debt;
7. Smooth, righteous livelihood; 8. Being loved and respected by all;
9. Affectionate brothers and sisters; 10. Harmony without enmity among kin;
11. A true, well-wishing friend; 12. Good, supportive neighbors;
13. Noble, uplifting education; 14. Sacred initiation from Satguru;
15. Company of true saints (Satsang); 16. Deep contentment within the heart.
Those blessed with these sixteen joys lead a truly fulfilled life.`,
};

export const SOLAH_SUKH_ITEMS: SolahSukhVerseItem[] = [
  {
    num: 1,
    line: { hi: 'पहला सुख निरोगी काया ।', pb: 'ਪਹਿਲਾ ਸੁਖ ਨਿਰੋਗੀ ਕਾਇਆ ।', en: 'A healthy, disease-free body.' },
    bhavarth: {
      hi: 'स्वस्थ एवं रोग-रहित शरीर ही साधना, सेवा और जीवन के समस्त सुखों का प्रथम आधार है।',
      pb: 'ਨਿਰੋਗ ਤੇ ਰੋਗ-ਰਹਿਤ ਸਰੀਰ ਹੀ ਸਾਧਨਾ ਤੇ ਸੇਵਾ ਦਾ ਪਹਿਲਾ ਆਧਾਰ ਹੈ।',
      en: 'A healthy, disciplined body is the first foundation for devotion, service, and peaceful living.',
    },
  },
  {
    num: 2,
    line: { hi: 'दूजा सुख घर में हो माया ॥', pb: 'ਦੂਜਾ ਸੁਖ ਘਰ ਮੇਂ ਹੋ ਮਾਇਆ ॥', en: 'Honest prosperity at home.' },
    bhavarth: {
      hi: 'परिवार के पालन-पोषण और सात्विक दान-सेवा के लिए ईमानदारी से अर्जित पर्याप्त धन होना।',
      pb: 'ਪਰਿਵਾਰ ਦੇ ਪਾਲਣ-ਪੋਸ਼ਣ ਤੇ ਨੇਕ ਸੇਵਾ ਲਈ ਇਮਾਨਦਾਰੀ ਦੀ ਕਮਾਈ ਹੋਣੀ।',
      en: 'Sufficient, honestly earned resources to care for family and practice generosity.',
    },
  },
  {
    num: 3,
    line: { hi: 'तीजा सुख कुलवंती नारी ।', pb: 'ਤੀਜਾ ਸੁਖ ਕੁਲਵੰਤੀ ਨਾਰੀ ।', en: 'A virtuous life partner.' },
    bhavarth: {
      hi: 'संस्कारी, धैर्यशील और प्रेमपूर्ण जीवनसाथी गृहस्थ आश्रम को सुख और मर्यादा से भर देता है।',
      pb: 'ਸੰਸਕਾਰੀ ਤੇ ਧੀਰਜਵਾਨ ਜੀਵਨਸਾਥੀ ਘਰ ਨੂੰ ਸ਼ਾਂਤੀ ਅਤੇ ਮਰਿਆਦਾ ਨਾਲ ਭਰਦਾ ਹੈ।',
      en: 'A noble, respectful partner nurtures harmony, wisdom, and grace within the household.',
    },
  },
  {
    num: 4,
    line: { hi: 'चौथा सुख सुत आज्ञाकारी ॥', pb: 'ਚੌਥਾ ਸੁਖ ਸੁਤ ਆਗਿਆਕਾਰੀ ॥', en: 'Respectful, obedient children.' },
    bhavarth: {
      hi: 'माता-पिता व बड़ों का सम्मान करने वाली सद्गुणी संतान परिवार के गौरव और आनंद को बढ़ाती है।',
      pb: 'ਮਾਤਾ-ਪਿਤਾ ਦਾ ਸਤਿਕਾਰ ਕਰਨ ਵਾਲੀ ਸੰਤਾਨ ਪਰਿਵਾਰ ਦਾ ਮਾਣ ਵਧਾਉਂਦੀ ਹੈ।',
      en: 'Virtuous, attentive children bring enduring joy and dignity to the family.',
    },
  },
  {
    num: 5,
    line: { hi: 'पाँचवा सुख सदन हो अपना ।', pb: 'ਪੰਜਵਾਂ ਸੁਖ ਸਦਨ ਹੋ ਅਪਨਾ ।', en: "A home of one's own." },
    bhavarth: {
      hi: 'सात्विक वातावरण से परिपूर्ण अपना सुरक्षित निवास मन को स्थिरता और निश्चिंतता देता है।',
      pb: 'ਸਾਤਵਿਕ ਮਾਹੌਲ ਵਾਲਾ ਆਪਣਾ ਘਰ ਮਨ ਨੂੰ ਸਥਿਰਤਾ ਤੇ ਸੁਕੂਨ ਦਿੰਦਾ ਹੈ।',
      en: "A secure, peaceful home of one's own fosters stability and calm devotion.",
    },
  },
  {
    num: 6,
    line: { hi: 'छठा सुख सिर कोई ऋण ना ॥', pb: 'ਛੇਵਾਂ ਸੁਖ ਸਿਰ ਕੋਈ ਰਿਣ ਨਾ ॥', en: 'A life completely free of debt.' },
    bhavarth: {
      hi: 'कर्ज़ से मुक्त जीवन व्यक्ति को मानसिक चिंता से बचाता है और सत्यनाम सुमिरन में मन स्थिर रखता है।',
      pb: 'ਕਰਜ਼-ਮੁਕਤ ਜੀਵਨ ਮਨ ਨੂੰ ਚਿੰਤਾ ਤੋਂ ਬਚਾ ਕੇ ਸਤਯਨਾਮ ਸਿਮਰਨ ਵਿੱਚ ਸਥਿਰ ਰੱਖਦਾ ਹੈ।',
      en: 'Being debt-free frees the mind from anxiety and supports steady Satyanaam remembrance.',
    },
  },
  {
    num: 7,
    line: { hi: 'सातवाँ सुख चले व्यापारा ।', pb: 'ਸੱਤਵਾਂ ਸੁਖ ਚਲੇ ਵਪਾਰਾ ।', en: 'Smooth, righteous livelihood.' },
    bhavarth: {
      hi: 'ईमानदारी और परिश्रम से चलता हुआ आजीविका कार्य परिवार में समृद्धि व संतुलन बनाए रखता है।',
      pb: 'ਇਮਾਨਦਾਰੀ ਤੇ ਮਿਹਨਤ ਨਾਲ ਚੱਲਦਾ ਕੰਮਕਾਜ ਪਰਿਵਾਰ ਵਿੱਚ ਸੁੱਖ-ਸ਼ਾਂਤੀ ਬਣਾਈ ਰੱਖਦਾ ਹੈ।',
      en: 'Steady, ethical work ensures self-reliance and harmony.',
    },
  },
  {
    num: 8,
    line: { hi: 'आठवाँ सुख हो सबका प्यारा ॥', pb: 'ਅੱਠਵਾਂ ਸੁਖ ਹੋ ਸਭ ਕਾ ਪਿਆਰਾ ॥', en: 'Being loved and respected by all.' },
    bhavarth: {
      hi: 'मधुर वाणी, विनम्रता और परोपकार के गुणों से समाज में सभी के प्रति स्नेह और सम्मान मिलना।',
      pb: 'ਮਿੱਠੀ ਬਾਣੀ ਤੇ ਨਿਮਰਤਾ ਨਾਲ ਸਭ ਦਾ ਪਿਆਰ ਤੇ ਸਤਿਕਾਰ ਪ੍ਰਾਪਤ ਹੋਣਾ।',
      en: 'Kind speech, humility, and fairness win genuine affection and trust from everyone.',
    },
  },
  {
    num: 9,
    line: { hi: "नौवाँ सुख भाई औ' बहन हो ।", pb: "ਨੌਵਾਂ ਸੁਖ ਭਾਈ ਔ' ਭੈਣ ਹੋ ।", en: 'Affectionate brothers and sisters.' },
    bhavarth: {
      hi: 'स्नेही भाई-बहनों का साथ जीवन के हर सुख-दुख में सबसे बड़ा भावनात्मक सहारा बनता है।',
      pb: 'ਸਨੇਹੀ ਭਾਈ-ਭੈਣਾਂ ਦਾ ਸਾਥ ਜੀਵਨ ਦੇ ਹਰ ਮੋੜ ਉੱਤੇ ਵੱਡਾ ਸਹਾਰਾ ਹੁੰਦਾ ਹੈ।',
      en: 'Supportive siblings stand as a lifelong source of strength and affection.',
    },
  },
  {
    num: 10,
    line: { hi: 'दसवाँ सुख न बैरी स्वजन हो ॥', pb: 'ਦਸਵਾਂ ਸੁਖ ਨ ਬੈਰੀ ਸਵਜਨ ਹੋ ॥', en: 'Harmony without enmity among kin.' },
    bhavarth: {
      hi: 'अपने सगे-संबंधियों और प्रियजनों से बैर-द्वेष न होना जीवन में गहरी शांति और विश्वास लाता है।',
      pb: 'ਆਪਣੇ ਰਿਸ਼ਤੇਦਾਰਾਂ ਨਾਲ ਵੈਰ-ਵਿਰੋਧ ਨਾ ਹੋਣਾ ਮਨ ਨੂੰ ਗਹਿਰੀ ਸ਼ਾਂਤੀ ਦਿੰਦਾ ਹੈ।',
      en: 'Living without resentment among family members preserves peace of heart.',
    },
  },
  {
    num: 11,
    line: { hi: 'ग्यारहवाँ मित्र हितैषी सच्चा ।', pb: 'ਗਿਆਰ੍ਹਵਾਂ ਮਿੱਤਰ ਹਿਤੈਸ਼ੀ ਸੱਚਾ ।', en: 'A true, well-wishing friend.' },
    bhavarth: {
      hi: 'जो कठिन समय में सत्य और धर्म की सही सलाह दे, ऐसा सच्चा मित्र जीवन की अमूल्य निधि है।',
      pb: 'ਜੋ ਔਖੇ ਵੇਲੇ ਸੱਚੀ ਸਲਾਹ ਦੇਵੇ, ਅਜਿਹਾ ਸੱਚਾ ਮਿੱਤਰ ਅਨਮੋਲ ਦੌਲਤ ਹੈ।',
      en: 'A sincere friend who guides us toward truth and virtue is a priceless gift.',
    },
  },
  {
    num: 12,
    line: { hi: 'बारहवाँ सुख पड़ोसी अच्छा ॥', pb: 'ਬਾਰ੍ਹਵਾਂ ਸੁਖ ਪੜੋਸੀ ਅੱਛਾ ॥', en: 'Good, supportive neighbors.' },
    bhavarth: {
      hi: 'सद्भावी और सहयोगी पड़ोसी आसपास के वातावरण को सुरक्षित, शांत और सौहार्दपूर्ण बनाता है।',
      pb: 'ਚੰਗਾ ਤੇ ਸਹਿਯੋਗੀ ਪੜੋਸੀ ਆਸ-ਪਾਸ ਦੇ ਮਾਹੌਲ ਨੂੰ ਸ਼ਾਂਤ ਤੇ ਸੁਰੱਖਿਅਤ ਰੱਖਦਾ ਹੈ।',
      en: 'Kind, cooperative neighbors make daily community life serene and supportive.',
    },
  },
  {
    num: 13,
    line: { hi: 'तेरहवाँ सुख उत्तम हो शिक्षा ।', pb: 'ਤੇਰ੍ਹਵਾਂ ਸੁਖ ਉੱਤਮ ਹੋ ਸਿੱਖਿਆ ।', en: 'Noble, uplifting education.' },
    bhavarth: {
      hi: 'विवेक, नैतिकता और आध्यात्मिक बोध जगाने वाली उत्तम शिक्षा व्यक्ति को श्रेष्ठ मार्ग दिखाती है।',
      pb: 'ਵਿਵੇਕ, ਨੈਤਿਕਤਾ ਅਤੇ ਸਦਗੁਣਾਂ ਵਾਲੀ ਉੱਤਮ ਵਿੱਦਿਆ ਸਹੀ ਮਾਰਗ ਦਿਖਾਉਂਦੀ ਹੈ।',
      en: 'Wise, character-building education illuminates judgment and righteous conduct.',
    },
  },
  {
    num: 14,
    line: { hi: 'चौदहवाँ सुख सतगुरु से दीक्षा ॥', pb: 'ਚੌਦ੍ਹਵਾਂ ਸੁਖ ਸਤਗੁਰੂ ਸੇ ਦੀਖਿਆ ॥', en: 'Sacred initiation from Satguru.' },
    bhavarth: {
      hi: 'सच्चे सतगुरु कबीर साहेब के मार्ग से सत्यनाम दीक्षा मिलना जन्म-मरण के बंधन से मुक्ति का द्वार है।',
      pb: 'ਸੱਚੇ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦੇ ਮਾਰਗ ਤੋਂ ਸਤਯਨਾਮ ਦੀਖਿਆ ਮਿਲਣਾ ਮੁਕਤੀ ਦਾ ਦੁਆਰ ਹੈ।',
      en: 'Receiving Satyanaam initiation from Satguru opens the doorway to liberation and truth.',
    },
  },
  {
    num: 15,
    line: { hi: 'पंद्रहवाँ सुख हो साधु समागम ।', pb: 'ਪੰਦਰ੍ਹਵਾਂ ਸੁਖ ਹੋ ਸਾਧੂ ਸਮਾਗਮ ।', en: 'Company of true saints (Satsang).' },
    bhavarth: {
      hi: 'सच्चे संतों व साधकों के सत्संग से कुसंगति मिटती है और हृदय में भक्ति का प्रकाश बढ़ता है।',
      pb: 'ਸੱਚੇ ਸੰਤਾਂ ਦੀ ਸਾਧੂ-ਸੰਗਤ ਨਾਲ ਮਨ ਨਿਰਮਲ ਹੁੰਦਾ ਹੈ ਤੇ ਭਗਤੀ ਵਧਦੀ ਹੈ।',
      en: 'Holy Satsang purifies the mind and kindles steady devotion.',
    },
  },
  {
    num: 16,
    line: { hi: 'सोलहवाँ सुख संतोष बसे मन ॥', pb: 'ਸੋਲ੍ਹਵਾਂ ਸੁਖ ਸੰਤੋਖ ਬਸੇ ਮਨ ॥', en: 'Deep contentment within the heart.' },
    bhavarth: {
      hi: 'जिस मन में संतोष रूपी धन बसता है, वही साधक सत्यनाम की शरण में सदा परम सुखी रहता है।',
      pb: 'ਜਿਸ ਮਨ ਵਿੱਚ ਸੰਤੋਖ ਵਸੇ, ਉਹੀ ਸਾਧਕ ਸਤਯਨਾਮ ਦੀ ਸ਼ਰਨ ਵਿੱਚ ਸਦਾ ਸੁਖੀ ਰਹਿੰਦਾ ਹੈ।',
      en: 'A contented heart resting in Satyanaam enjoys true, unshakeable peace.',
    },
  },
];
