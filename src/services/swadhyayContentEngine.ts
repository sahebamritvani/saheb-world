import { Sakhi, Language } from '../types';
import { hindiToPunjabiWordConverter } from './transliteration';
import { ensureSatguruKabirSaheb, enforceCollectivePronouns } from '../utils/textSanitizer';
import { SANDHUKKARI_GLOSSARY } from './sandhukkariGlossary';

export interface CuratedStepDepth {
  step1Concise: { hi: string; pb: string; en: string };
  step4WhyTaught: { hi: string; pb: string; en: string };
  step4Drishtant: { hi: string; pb: string; en: string };
  step4MindAnalysis: { hi: string; pb: string; en: string };
  step6EsotericSymbols: { hi: string; pb: string; en: string };
  step6TattvaGyan: { hi: string; pb: string; en: string };
}

type ThemeKey =
  | 'shabd'
  | 'sweet-speech'
  | 'ego-inner'
  | 'guru'
  | 'naam'
  | 'maya'
  | 'chetavani'
  | 'satya-hypocrisy'
  | 'satsang'
  | 'prem-bhakti'
  | 'compassion'
  | 'mind-control'
  | 'yoga-ghat';

/**
 * Handcrafted, spiritually rich, collective-voice insights for signature Sakhis
 * guaranteeing zero overlap between Step 1, Step 4, and Step 6.
 */
const CURATED_SAKHI_DEPTH: Record<number, CuratedStepDepth> = {
  1106: {
    step1Concise: {
      hi: 'हमें अपने मुख से सदा शीतल, मधुर और विनम्र वचन बोलने चाहिए तथा मन में कभी अहंकार नहीं लाना चाहिए। सतगुरु कबीर साहेब समझाते हैं कि हमारा सच्चा प्रीतम (परमात्मा) भी हमारे भीतर ही बसता है और हमारा सबसे बड़ा शत्रु (अहंकार व कटु मन) भी हमारे ही अंतःकरण में रहता है।',
      pb: 'ਸਾਨੂੰ ਆਪਣੇ ਮੁੱਖ ਤੋਂ ਸਦਾ ਸ਼ੀਤਲ, ਮਿੱਠੇ ਅਤੇ ਨਿਮਰ ਬਚਨ ਬੋਲਣੇ ਚਾਹੀਦੇ ਹਨ ਅਤੇ ਮਨ ਵਿੱਚ ਕਦੇ ਹੰਕਾਰ ਨਹੀਂ ਲਿਆਉਣਾ ਚਾਹੀਦਾ। ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਸਮਝਾਉਂਦੇ ਹਨ ਕਿ ਸਾਡਾ ਸੱਚਾ ਪ੍ਰੀਤਮ (ਪਰਮਾਤਮਾ) ਵੀ ਸਾਡੇ ਅੰਦਰ ਹੀ ਵਸਦਾ ਹੈ ਅਤੇ ਸਾਡਾ ਸਭ ਤੋਂ ਵੱਡਾ ਦੁਸ਼ਮਣ (ਹੰਕਾਰ ਤੇ ਕੌੜਾ ਮਨ) ਵੀ ਸਾਡੇ ਆਪਣੇ ਹਿਰਦੇ ਵਿੱਚ ਹੀ ਰਹਿੰਦਾ ਹੈ।',
      en: 'We must always speak cooling, gentle, and humble words and never allow arrogance to enter our hearts. Satguru Kabir Saheb reveals that our Beloved Divine Friend and our greatest inner adversary (ego) both reside within our own consciousness.',
    },
    step4WhyTaught: {
      hi: 'सतगुरु कबीर साहेब ने यह अमूल्य शिक्षा इसलिए दी क्योंकि हम प्रायः अपने दुख, अशांति और कलह का कारण बाहर के लोगों या परिस्थितियों को मान बैठते हैं। वे हमें बाहरी दोषारोपण से हटाकर अपने ही भीतर झाँकने की कला सिखाते हैं—जब हमारी वाणी में शीतलता और हृदय में निरहंकारिता आती है, तभी भीतर छिपा शत्रु शांत होता है और अंतर्यामी साहेब का साक्षात्कार सुलभ होता है।',
      pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਨੇ ਇਹ ਉਪਦੇਸ਼ ਇਸ ਲਈ ਦਿੱਤਾ ਕਿਉਂਕਿ ਅਸੀਂ ਅਕਸਰ ਆਪਣੇ ਦੁੱਖਾਂ ਤੇ ਕਲੇਸ਼ ਦਾ ਕਾਰਨ ਬਾਹਰਲੇ ਲੋਕਾਂ ਨੂੰ ਮੰਨ ਲੈਂਦੇ ਹਾਂ। ਆਪ ਸਾਨੂੰ ਬਾਹਰਲੇ ਦੋਸ਼ ਕੱਢਣ ਦੀ ਬਜਾਏ ਆਪਣੇ ਅੰਦਰ ਝਾਕਣ ਦੀ ਜਾਚ ਸਿਖਾਉਂਦੇ ਹਨ—ਜਦੋਂ ਸਾਡੀ ਬੋਲੀ ਵਿੱਚ ਸ਼ੀਤਲਤਾ ਅਤੇ ਹਿਰਦੇ ਵਿੱਚ ਨਿਮਰਤਾ ਆਉਂਦੀ ਹੈ, ਤਦ ਹੀ ਅੰਦਰਲਾ ਦੁਸ਼ਮਣ ਸ਼ਾਂਤ ਹੁੰਦਾ ਹੈ ਅਤੇ ਅਕਾਲ ਪੁਰਖ ਦਾ ਮਿਲਾਪ ਹੁੰਦਾ ਹੈ।',
      en: 'Satguru Kabir Saheb imparted this insight because we habitually blame outsiders or circumstances for our turmoil. He turns our gaze inward: only when our speech becomes cooling and our heart drops arrogance does the inner adversary quiet down, opening the door to the Indwelling Beloved.',
    },
    step4Drishtant: {
      hi: 'घर हो, विद्यालय हो या कार्यक्षेत्र—जब किसी बात पर तीखी बहस छिड़ जाए और हम क्रोध व ज़िद से कड़वा उत्तर दे दें, तो छोटी-सी चिंगारी भड़ककर रिश्तों का स्नेह जला देती है। किंतु यदि हम क्षणभर रुककर शीतल और सम्मानपूर्ण शब्द बोलें, तो सामने वाले का आवेश भी पिघल जाता है। जैसे एक ही पात्र में आग बुझाने वाला शीतल जल भी हो सकता है और कड़वा विष भी—वैसे ही हमारे मन रूपी घर में प्रेम का अमृत भी है और अहंकार का विष भी। बड़ों से लेकर बच्चों तक सबके लिए यही जीवन-सूत्र है कि हम सदा शीतलता को सींचें।',
      pb: 'ਘਰ ਹੋਵੇ, ਸਕੂਲ ਹੋਵੇ ਜਾਂ ਕੰਮਕਾਜ—ਜਦੋਂ ਕਿਸੇ ਗੱਲ ਉੱਤੇ ਤਿੱਖੀ ਬਹਿਸ ਸ਼ੁਰੂ ਹੋ ਜਾਵੇ ਅਤੇ ਅਸੀਂ ਗੁੱਸੇ ਤੇ ਜ਼ਿੱਦ ਨਾਲ ਕੌੜਾ ਜਵਾਬ ਦੇ ਦੇਈਏ, ਤਾਂ ਨਿੱਕੀ ਜਿਹੀ ਚੰਗਿਆੜੀ ਭੜਕ ਕੇ ਰਿਸ਼ਤਿਆਂ ਨੂੰ ਸਾੜ ਦਿੰਦੀ ਹੈ। ਪਰ ਜੇਕਰ ਅਸੀਂ ਰੁਕ ਕੇ ਸ਼ੀਤਲ ਤੇ ਸਤਿਕਾਰ ਭਰੇ ਬੋਲ ਬੋਲੀਏ, ਤਾਂ ਦੂਜੇ ਦਾ ਗੁੱਸਾ ਵੀ ਪਿਘਲ ਜਾਂਦਾ ਹੈ। ਜਿਵੇਂ ਇੱਕੋ ਭਾਂਡੇ ਵਿੱਚ ਠੰਢਾ ਜਲ ਵੀ ਹੋ ਸਕਦਾ ਹੈ ਤੇ ਜ਼ਹਿਰ ਵੀ—ਇਵੇਂ ਹੀ ਸਾਡੇ ਮਨ ਵਿੱਚ ਪ੍ਰੇਮ ਰੂਪੀ ਅੰਮ੍ਰਿਤ ਵੀ ਹੈ ਅਤੇ ਹੰਕਾਰ ਰੂਪੀ ਜ਼ਹਿਰ ਵੀ।',
      en: 'Whether at home, school, or work, when a heated argument erupts and we snap back in stubborn anger, a tiny spark burns away months of affection. Yet when we pause for a breath and answer calmly with dignity, even the other person’s agitation softens. Like one vessel capable of holding either cool water or poison, our own inner heart holds both ego (the enemy) and love (the Beloved)—and we choose daily which one we nourish.',
    },
    step4MindAnalysis: {
      hi: 'कटु वाणी तभी निकलती है जब भीतर हमारा "अहं" घायल होता है। जब हम किसी की बात पर तुरंत प्रतिक्रिया देने से पहले अपने श्वास और अभिमान को देख लेते हैं, तो हम भीतर बैठे "दुसमन" (अहंकार) को पहचानकर वहीं निष्क्रिय कर देते हैं। आज अपने आपसे पूछें—किस क्षण में हमारी वाणी ने सत्य की बजाय अभिमान की रक्षा की?',
      pb: 'ਕੌੜੇ ਬੋਲ ਉਦੋਂ ਹੀ ਨਿਕਲਦੇ ਹਨ ਜਦੋਂ ਸਾਡੇ ਅੰਦਰਲਾ "ਹੰਕਾਰ" ਜ਼ਖ਼ਮੀ ਹੁੰਦਾ ਹੈ। ਜਦੋਂ ਅਸੀਂ ਪ੍ਰਤੀਕਿਰਿਆ ਦੇਣ ਤੋਂ ਪਹਿਲਾਂ ਆਪਣੇ ਅਭਿਮਾਨ ਨੂੰ ਪਛਾਣ ਲੈਂਦੇ ਹਾਂ, ਤਾਂ ਅਸੀਂ ਅੰਦਰ ਬੈਠੇ "ਦੁਸ਼ਮਣ" ਨੂੰ ਉੱਥੇ ਹੀ ਸ਼ਾਂਤ ਕਰ ਦਿੰਦੇ ਹਾਂ। ਅੱਜ ਪੁੱਛੀਏ—ਕਿਹੜੇ ਪਲ ਸਾਡੀ ਬੋਲੀ ਨੇ ਸੱਚ ਦੀ ਬਜਾਏ ਹੰਕਾਰ ਦਾ ਬਚਾਅ ਕੀਤਾ?',
      en: 'Harsh words erupt only when inner ego feels threatened. When we pause to notice rising pride before reacting, we disarm the inner "enemy" on the spot. Let us ask honestly today: in which conversation did we defend pride rather than nurture peace?',
    },
    step6EsotericSymbols: {
      hi: '• "शीतल शब्द": यह केवल मीठी सांसारिक बोली ही नहीं, बल्कि सतगुरु से प्राप्त वह "सार-शब्द" और अनहद अमृतमयी वाणी है जो काम, क्रोध, लोभ, मोह और अहंकार रूपी पंचाग्नि को शांत कर घट को शीतल करती है।\n• "अहं" तथा "दुसमन भी तुझ माहिं": कबीर पंथ के तत्वज्ञान में "दुसमन" कोई बाहरी व्यक्ति नहीं, अपितु घट के भीतर बैठा अहंकार, चंचल मन और काल-माया की वृत्ति है जो जीवात्मा (सुरति) को सत्य से भटकाती है।\n• "तेरा प्रीतम तुझहि में": परम प्रियतम सतपुरुष और सतगुरु साहेब कहीं बाहर तीर्थ या आकाश में नहीं, बल्कि स्वयं हमारे अपने घट-मंदिर (हृदय तथा दसवें द्वार) में निरंतर विराजमान हैं।',
      pb: '• "ਸ਼ੀਤਲ ਸ਼ਬਦ": ਇਹ ਕੇਵਲ ਦੁਨਿਆਵੀ ਮਿੱਠੀ ਬੋਲੀ ਹੀ ਨਹੀਂ, ਸਗੋਂ ਸਤਗੁਰੂ ਤੋਂ ਪ੍ਰਾਪਤ ਉਹ "ਸਾਰ-ਸ਼ਬਦ" ਅਤੇ ਅੰਮ੍ਰਿਤ ਬਾਣੀ ਹੈ ਜੋ ਕਾਮ, ਕ੍ਰੋਧ, ਲੋਭ, ਮੋਹ ਤੇ ਹੰਕਾਰ ਦੀ ਅੱਗ ਨੂੰ ਬੁਝਾ ਕੇ ਹਿਰਦੇ ਨੂੰ ਠੰਢਕ ਦਿੰਦੀ ਹੈ।\n• "ਅਹੰ" ਅਤੇ "ਦੁਸਮਨ ਭੀ ਤੁਝ ਮਾਹਿਂ": ਕਬੀਰ ਪੰਥ ਦੇ ਤੱਤ-ਗਿਆਨ ਵਿੱਚ "ਦੁਸ਼ਮਣ" ਕੋਈ ਬਾਹਰਲਾ ਮਨੁੱਖ ਨਹੀਂ, ਸਗੋਂ ਘਟ ਦੇ ਅੰਦਰ ਬੈਠਾ ਹੰਕਾਰ, ਚੰਚਲ ਮਨ ਅਤੇ ਕਾਲ-ਮਾਇਆ ਦੀ ਬਿਰਤੀ ਹੈ ਜੋ ਸੁਰਤ ਨੂੰ ਭਟਕਾਉਂਦੀ ਹੈ।\n• "ਤੇਰਾ ਪ੍ਰੀਤਮ ਤੁਝਹਿ ਮੇਂ": ਪਰਮ ਪ੍ਰੀਤਮ ਸਤਪੁਰੁਸ਼ ਤੇ ਸਤਗੁਰੂ ਸਾਹੇਬ ਬਾਹਰ ਤੀਰਥਾਂ ਵਿੱਚ ਨਹੀਂ, ਸਗੋਂ ਸਾਡੇ ਆਪਣੇ ਹੀ ਘਟ-ਮੰਦਿਰ (ਦਸਵੇਂ ਦੁਆਰ) ਵਿੱਚ ਸਦਾ ਵਿਰਾਜਮਾਨ ਹਨ।',
      en: '• "Shital Shabd" (Cooling Word): Beyond polite speech, this signifies the Satguru’s liberating Sar-Shabd and Anhad nectar that cools the five inner fires of lust, anger, greed, attachment, and ego.\n• "Aham" & "Dusman bhi tujh mahin" (Inner Enemy): In Kabir Panth tattva-gyan, the true enemy is never an outsider; it is inner ego, restless mind, and Kaal-Maya lurking inside consciousness.\n• "Tera Pritam tujhahi mein" (Beloved Within): The Supreme Beloved (Satpurush / Satguru) dwells inside our own Ghat-Mandir (heart sanctuary & Tenth Door)—revealed the moment "I-ness" dissolves.',
    },
    step6TattvaGyan: {
      hi: 'तत्व ज्ञान सूत्र: जहाँ "मैं" (अहं) खड़ा है वहाँ "प्रीतम" (परमात्मा) प्रकट नहीं होता; जैसे ही हमारी सुरति अहंकार छोड़कर शीतल शब्द में लीन होती है, उसी घट में शत्रु का नाश और प्रीतम का दर्शन एक साथ सिद्ध हो जाता है।',
      pb: 'ਤੱਤ-ਗਿਆਨ ਸੂਤਰ: ਜਿੱਥੇ "ਮੈਂ" (ਹੰਕਾਰ) ਖੜ੍ਹਾ ਹੈ ਉੱਥੇ "ਪ੍ਰੀਤਮ" ਪ੍ਰਗਟ ਨਹੀਂ ਹੁੰਦਾ; ਜਿਵੇਂ ਹੀ ਸਾਡੀ ਸੁਰਤ ਹੰਕਾਰ ਛੱਡ ਕੇ ਸ਼ੀਤਲ ਸ਼ਬਦ ਵਿੱਚ ਲੀਨ ਹੁੰਦੀ ਹੈ, ਉਸੇ ਘਟ ਵਿੱਚ ਦੁਸ਼ਮਣ ਦਾ ਨਾਸ਼ ਤੇ ਪ੍ਰੀਤਮ ਦੇ ਦਰਸ਼ਨ ਹੋ ਜਾਂਦੇ ਹਨ।',
      en: 'Tattva Gyan Core: Where "I" (ego) stands, the Beloved remains veiled; the instant our Surat dissolves ego into the cooling Shabd, the inner foe vanishes and the Beloved shines within.',
    },
  },
  1108: {
    step1Concise: {
      hi: 'जो साधक अंतरंग में परम सत्य (सार-शब्द) का सच्चा अन्वेषक बनता है, वह संत जन धन्य है। सतगुरु कबीर साहेब फरमाते हैं कि जो सत्य-शब्द को अपने हृदय में दृढ़ता से धारण कर लेता है, उसका अमूल्य मानव जीवन कभी व्यर्थ नष्ट नहीं होता और न वह भवसागर में भटकता है।',
      pb: 'ਜਿਹੜਾ ਸਾਧਕ ਆਪਣੇ ਹਿਰਦੇ ਵਿੱਚ ਪਰਮ ਸਤਿ (ਸਾਰ-ਸ਼ਬਦ) ਦਾ ਸੱਚਾ ਖੋਜੀ ਬਣਦਾ ਹੈ, ਉਹ ਸੰਤ ਧੰਨ ਹੈ। ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਫਰਮਾਉਂਦੇ ਹਨ ਕਿ ਜੋ ਸਤਯ-ਸ਼ਬਦ ਨੂੰ ਦ੍ਰਿੜ੍ਹਤਾ ਨਾਲ ਧਾਰਨ ਕਰ ਲੈਂਦਾ ਹੈ, ਉਸਦਾ ਅਮੋਲਕ ਜੀਵਨ ਕਦੇ ਭਟਕ ਕੇ ਵਿਅਰਥ ਨਸ਼ਟ ਨਹੀਂ ਹੁੰਦਾ।',
      en: 'Blessed is that noble seeker who earnestly investigates the Ultimate Living Word (Saar-Shabd). Satguru Kabir Saheb affirms that whoever firmly anchors the sacred Word within consciousness never wanders in vain.',
    },
    step4WhyTaught: {
      hi: 'सतगुरु कबीर साहेब ने यह उपदेश इसलिए दिया क्योंकि हम अक्सर बाहरी ग्रंथों, मंत्रों और कर्मकांडों के संग्रह में उलझे रहते हैं और भीतर गूँज रहे जीवित सत्य-शब्द (सार-शब्द) की खोज नहीं करते। साहेब चेतावनी देते हैं कि जब तक हमारी सुरति शब्द को दृढ़ता से नहीं पकड़ती, तब तक संसार के प्रपंचों और भ्रमों में अमूल्य जीवन व्यर्थ नष्ट (बिगोय) हो जाता है।',
      pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਨੇ ਇਹ ਉਪਦੇਸ਼ ਇਸ ਲਈ ਦਿੱਤਾ ਕਿਉਂਕਿ ਅਸੀਂ ਅਕਸਰ ਬਾਹਰੀ ਪੁਸਤਕਾਂ ਅਤੇ ਕਰਮਕਾਂਡਾਂ ਦੇ ਭਰਮ ਵਿੱਚ ਉਲਝੇ ਰਹਿੰਦੇ ਹਾਂ ਅਤੇ ਅੰਦਰ ਗੂੰਜਦੇ ਸੱਚੇ ਸਾਰ-ਸ਼ਬਦ ਦੀ ਖੋਜ ਨਹੀਂ ਕਰਦੇ। ਸਾਹੇਬ ਚੇਤਾਵਨੀ ਦਿੰਦੇ ਹਨ ਕਿ ਜਦੋਂ ਤੱਕ ਸਾਡੀ ਸੁਰਤ ਸ਼ਬਦ ਨੂੰ ਦ੍ਰਿੜ੍ਹਤਾ ਨਾਲ ਨਹੀਂ ਫੜਦੀ, ਜੀਵਨ ਵਿਅਰਥ ਭਟਕਣਾ ਵਿੱਚ ਨਸ਼ਟ ਹੋ ਜਾਂਦਾ ਹੈ।',
      en: 'Satguru Kabir Saheb gave this teaching because we easily lose ourselves collecting outer books and ceremonies rather than investigating the living Saar-Shabd resonating within. He warns that unless awareness firmly grasps the Word, precious life dissolves into confusion.',
    },
    step4Drishtant: {
      hi: 'गहरे समुद्र में गोता लगाने वाला खोजी ही तलहटी से सच्चा मोती निकाल पाता है, जबकि किनारे पर कंकड़-पत्थर बटोरने वाले खाली हाथ लौटते हैं—वैसे ही चाहे विद्यार्थी पढ़ाई में एकाग्रता खोज रहा हो या बुजुर्ग आत्म-शांति, जो सतगुरु की वाणी और सत्यनाम को गहराई से जीवन में उतारता है, वह किसी भी मानसिक तूफ़ान में डगमगाता नहीं। बाढ़ की तेज़ धारा में किनारे की मज़बूत रस्सी की तरह "गहि शब्द" हमें हर परिस्थिति से सुरक्षित पार लगाता है।',
      pb: 'ਡੂੰਘੇ ਸਮੁੰਦਰ ਵਿੱਚ ਗੋਤਾ ਲਾਉਣ ਵਾਲਾ ਸੱਚਾ ਖੋਜੀ ਹੀ ਹੇਠੋਂ ਮੋਤੀ ਕੱਢ ਕੇ ਲਿਆਉਂਦਾ ਹੈ, ਜਦਕਿ ਕੰਢੇ ਤੇ ਬੈਠਣ ਵਾਲੇ ਹੱਥ ਮਲਦੇ ਰਹਿ ਜਾਂਦੇ ਹਨ—ਤਿਵੇਂ ਹੀ ਜੋ ਸਤਗੁਰੂ ਦੀ ਬਾਣੀ ਅਤੇ ਸਤਯਨਾਮ ਨੂੰ ਡੂੰਘਾਈ ਨਾਲ ਅੰਦਰ ਵਸਾਉਂਦਾ ਹੈ, ਉਹ ਜੀਵਨ ਦੇ ਕਿਸੇ ਤੂਫ਼ਾਨ ਵਿੱਚ ਭਟਕਦਾ ਨਹੀਂ। ਹੜ੍ਹ ਵਿੱਚ ਮਜ਼ਬੂਤ ਰੱਸਾ ਫੜਨ ਵਾਂਗ "ਗਹਿ ਸ਼ਬਦ" ਸਾਨੂੰ ਹਰ ਔਖੀ ਘੜੀ ਵਿੱਚ ਸੁਰੱਖਿਅਤ ਪਾਰ ਲਾਉਂਦਾ ਹੈ।',
      en: 'Only a committed diver retrieves pearls from the ocean floor while bystanders collect pebbles on the shore; likewise, whether a student seeks steady focus or an elder seeks peace, rooting deeply in the Living Word keeps us unshakeable amid worldly noise like gripping a sturdy lifeline in a flood.',
    },
    step4MindAnalysis: {
      hi: 'हमारा मन स्वभाव से उथली बातों, विवादों और क्षणिक इच्छाओं में दौड़ता है। जब तक विवेक जागृत होकर मन को सतही शोर की बजाय सत्य का "खोजी" नहीं बनाता, तब तक ऊर्जा व्यर्थ बहती रहती है। सत्य-शब्द का अनुसंधान मन की चंचलता थामकर हमारी सुरति को निज-धाम से जोड़ता है।',
      pb: 'ਸਾਡਾ ਮਨ ਸੁਭਾਅ ਤੋਂ ਹੀ ਬਾਹਰੀ ਬਹਿਸਾਂ ਤੇ ਇੱਛਾਵਾਂ ਪਿੱਛੇ ਦੌੜਦਾ ਹੈ। ਜਦੋਂ ਤੱਕ ਵਿਵੇਕ ਜਾਗ ਕੇ ਮਨ ਨੂੰ ਸੱਚਾ ਖੋਜੀ ਨਹੀਂ ਬਣਾਉਂਦਾ, ਊਰਜਾ ਵਿਅਰਥ ਜਾਂਦੀ ਹੈ। ਸਤਯ-ਸ਼ਬਦ ਦੀ ਖੋਜ ਮਨ ਦੀ ਭਟਕਣਾ ਮਿਟਾ ਕੇ ਸਾਡੀ ਸੁਰਤ ਨੂੰ ਅੰਤਰਮੁਖੀ ਕਰਦੀ ਹੈ।',
      en: 'The untrained mind chases superficial chatter and fleeting impulses. Until discernment turns our attention into an earnest investigator ("Khoji"), vital energy dissipates. Seeking the living Word stills restlessness and centers awareness within.',
    },
    step6EsotericSymbols: {
      hi: '• "खोजी": कबीर पंथ सुरति-शब्द योग में "खोजी" केवल बौद्धिक चिंतक नहीं, बल्कि वह अंतर्मुखी अभ्यासी है जो श्वास-श्वास में सार-शब्द की पहचान करता है।\n• "शब्द" (सार-शब्द): यह वर्णनात्मक या अक्षरात्मक ध्वनि नहीं, बल्कि दसवें द्वार में गूँजने वाला अनादि, अक्रिय और अमर "निह-अक्षर" सत्य-तत्व है।\n• "गहि शब्द": सुरति का मन और पंचेन्द्रियों के विकारों से सिमटकर त्रिकुटी-दसम द्वार के अंतरंग नाद में एकाग्र व तल्लीन हो जाना ही "शब्द गहिना" है।\n• "बिगोय न जाय": काल, कर्म और माया के चक्रव्यूह से मुक्त होकर अमर लोक (सत्यलोक) में स्थायी प्रतिष्ठा प्राप्त करना।',
      pb: '• "ਖੋਜੀ": ਕਬੀਰ ਪੰਥ ਸੁਰਤ-ਸ਼ਬਦ ਯੋਗ ਵਿੱਚ "ਖੋਜੀ" ਕੇਵਲ ਬੌਧਿਕ ਵਿਚਾਰਕ ਨਹੀਂ, ਸਗੋਂ ਉਹ ਅੰਤਰਮੁਖੀ ਸਾਧਕ ਹੈ ਜੋ ਸੁਆਸ-ਸੁਆਸ ਵਿੱਚ ਸਾਰ-ਸ਼ਬਦ ਦੀ ਪਛਾਣ ਕਰਦਾ ਹੈ।\n• "ਸ਼ਬਦ" (ਸਾਰ-ਸ਼ਬਦ): ਇਹ ਕੇਵਲ ਅੱਖਰੀ ਬੋਲ ਨਹੀਂ, ਸਗੋਂ ਦਸਵੇਂ ਦੁਆਰ ਵਿੱਚ ਗੂੰਜਦਾ ਅਨਾਦੀ, ਅਵਿਨਾਸ਼ੀ "ਨਿਹ-ਅੱਖਰ" ਸਤਯ-ਤੱਤ ਹੈ।\n• "ਗਹਿ ਸ਼ਬਦ": ਸੁਰਤ ਦਾ ਬਾਹਰੀ ਵਿਕਾਰਾਂ ਤੋਂ ਸਿਮਟ ਕੇ ਅੰਦਰੂਨੀ ਨਾਦ ਵਿੱਚ ਲੀਨ ਹੋ ਜਾਣਾ ਹੀ "ਸ਼ਬਦ ਗਹਿਣਾ" ਹੈ।\n• "ਬਿਗੋਇ ਨ ਜਾਇ": ਕਾਲ ਅਤੇ ਮਾਇਆ ਦੇ ਬੰਧਨਾਂ ਤੋਂ ਮੁਕਤ ਹੋ ਕੇ ਅਮਰਲੋਕ ਵਿੱਚ ਸਥਾਈ ਮੁਕਤੀ ਪ੍ਰਾਪਤ ਕਰਨੀ।',
      en: '• "Khoji" (Inner Investigator): Not an armchair scholar, but an earnest practitioner attentive to the living pulse of truth in every breath.\n• "Shabd" (Saar-Shabd): Not ordinary spoken letters, but the uncreated, primordial "Nih-Akshar" resonance vibrantly alive at the Tenth Door.\n• "Gahi Shabd" (Grasping the Word): Withdrawing consciousness from sensory distraction into the inner divine sound current.\n• "Bigoy Na Jaay" (Never Ruined): Freedom from cycles of delusion and fear—anchoring life in eternal fulfillment.',
    },
    step6TattvaGyan: {
      hi: 'तत्व ज्ञान सूत्र: "सबद सबद बहु अंतरा, सार सबद चित लाय।" बाहरी शब्द केवल दिशा दिखाते हैं, किंतु अंतरंग सार-शब्द ही हमारी सुरति को काल-जाल से मुक्त कराता है। जो शब्द को थामता है, उसका जीवन कभी व्यर्थ नहीं जाता।',
      pb: 'ਤੱਤ-ਗਿਆਨ ਸੂਤਰ: "ਸਬਦ ਸਬਦ ਬਹੁ ਅੰਤਰਾ, ਸਾਰ ਸਬਦ ਚਿਤ ਲਾਇ।" ਬਾਹਰੀ ਸ਼ਬਦ ਕੇਵਲ ਰਾਹ ਦੱਸਦੇ ਹਨ, ਪਰ ਅੰਦਰੂਨੀ ਸਾਰ-ਸ਼ਬਦ ਹੀ ਸਾਡੀ ਸੁਰਤ ਨੂੰ ਕਾਲ ਤੋਂ ਮੁਕਤ ਕਰਦਾ ਹੈ। ਜੋ ਸ਼ਬਦ ਨੂੰ ਧਾਰਦਾ ਹੈ, ਉਸਦਾ ਜੀਵਨ ਅਮੋਲਕ ਬਣ ਜਾਂਦਾ ਹੈ।',
      en: 'Tattva Gyan Essence: "There are myriad outer words, but fix consciousness upon the Essential Word (Saar Shabd)." Spoken words merely point; the inward living Word keeps the soul fearless and fulfilled.',
    },
  },
  1: {
    step1Concise: {
      hi: 'हमारे समक्ष सतगुरु और गोविंद (परमात्मा) दोनों विद्यमान हैं—हम पहले किसके चरण स्पर्श करें? हम अपने सतगुरु पर बलिहारी हैं जिन्होंने कृपा करके हमें परमात्मा की पहचान और सत्य-पथ का दिव्य बोध कराया।',
      pb: 'ਸਾਡੇ ਸਾਹਮਣੇ ਸਤਗੁਰੂ ਅਤੇ ਗੋਵਿੰਦ (ਪਰਮਾਤਮਾ) ਦੋਵੇਂ ਖੜ੍ਹੇ ਹਨ—ਅਸੀਂ ਪਹਿਲਾਂ ਕਿਸਦੇ ਚਰਨੀਂ ਲੱਗੀਏ? ਅਸੀਂ ਆਪਣੇ ਸਤਗੁਰੂ ਤੋਂ ਬਲਿਹਾਰ ਜਾਂਦੇ ਹਾਂ ਜਿਨ੍ਹਾਂ ਨੇ ਸਾਨੂੰ ਪਰਮਾਤਮਾ ਦਾ ਸੱਚਾ ਦਰਸ਼ਨ ਕਰਵਾਇਆ।',
      en: 'Both Satguru and the Supreme Lord stand before us—whose feet should we touch first? Glory and surrender unto our Satguru, who revealed the Divine directly to our awareness.',
    },
    step4WhyTaught: {
      hi: 'यह साखी अंधविश्वास नहीं, बल्कि कृतज्ञता और विवेक का चरम शिखर है। बिना प्रकाश के अंधेरे कमरे में रखा अनमोल हीरा भी दिखाई नहीं देता; सतगुरु वह सजीव प्रकाश हैं जो हमारी सुप्त बुद्धि में परमात्मा का प्रत्यक्ष अनुभव जगाते हैं और हमें भटकाव से बचाते हैं।',
      pb: 'ਇਹ ਸਾਖੀ ਅੰਧਵਿਸ਼ਵਾਸ ਨਹੀਂ, ਸਗੋਂ ਸ਼ੁਕਰਾਨੇ ਤੇ ਵਿਵੇਕ ਦੀ ਸਿਖਰ ਹੈ। ਰੌਸ਼ਨੀ ਤੋਂ ਬਿਨਾਂ ਹਨੇਰੇ ਵਿੱਚ ਪਿਆ ਹੀਰਾ ਵੀ ਨਹੀਂ ਦਿਸਦਾ; ਸਤਗੁਰੂ ਉਹ ਜੀਵੰਤ ਜੋਤ ਹਨ ਜੋ ਸਾਡੇ ਅੰਦਰ ਪ੍ਰਭੂ ਦਾ ਅਨੁਭਵ ਜਗਾਉਂਦੇ ਹਨ।',
      en: 'This couplet is not blind hero-worship—it is the summit of gratitude and spiritual clarity. Without light, even a priceless diamond in a dark room stays unseen; the Satguru is that living light awakening direct recognition of the Divine within us.',
    },
    step4Drishtant: {
      hi: 'चाहे बच्चा हो, विद्यार्थी हो या अनुभवी गृहस्थ—जीवन में बिना सही मार्गदर्शक के हज़ारों किताबें और सूचनाएँ पढ़कर भी मन उलझा रहता है, क्योंकि जानकारी तो बहुत है पर सही दिशा नहीं। जब कोई सच्चा गुरु एक सटीक शब्द से हमारा भ्रम काट देता है, तब जीवन में तुरंत स्पष्टता और साहस लौट आता है। आज अपने माता-पिता, शिक्षकों और सतगुरु के प्रति हृदय से कृतज्ञता व्यक्त कर उनकी किसी एक सत्य सीख को आचरण में उतारें।',
      pb: 'ਭਾਵੇਂ ਬੱਚਾ ਹੋਵੇ, ਵਿਦਿਆਰਥੀ ਹੋਵੇ ਜਾਂ ਗ੍ਰਹਿਸਤੀ—ਸਹੀ ਰਾਹ-ਦਸੇਰੇ ਤੋਂ ਬਿਨਾਂ ਹਜ਼ਾਰਾਂ ਕਿਤਾਬਾਂ ਪੜ੍ਹ ਕੇ ਵੀ ਮਨ ਉਲਝਿਆ ਰਹਿੰਦਾ ਹੈ। ਜਦੋਂ ਸਤਗੁਰੂ ਇੱਕ ਸਹੀ ਬਚਨ ਨਾਲ ਸਾਡਾ ਭਰਮ ਕੱਟ ਦੇਣ, ਤਾਂ ਜੀਵਨ ਵਿੱਚ ਸਪੱਸ਼ਟਤਾ ਆ ਜਾਂਦੀ ਹੈ। ਅੱਜ ਸੱਚੇ ਮਾਰਗਦਰਸ਼ਨ ਦਾ ਸ਼ੁਕਰਾਨਾ ਕਰਦਿਆਂ ਇੱਕ ਸੱਚਾ ਨੇਮ ਅਪਣਾਓ।',
      en: 'Whether for a child learning life’s basics or an adult navigating major decisions, drowning in endless information without a wise guide leaves us confused. When a true Master cuts through doubt with one clear word, courage returns instantly. Let us honor our true guides today by putting one timeless lesson into action.',
    },
    step4MindAnalysis: {
      hi: 'मन का सूक्ष्म जाल यह है कि वह बिना झुके सब कुछ अपने आप जान लेने का दंभ भरता है। क्या हमारे भीतर सीखने की विनम्रता जीवित है, या "सब कुछ पता है" के अभिमान में हम सच्चे प्रकाश को अनदेखा कर रहे हैं?',
      pb: 'ਮਨ ਦਾ ਸੂਖਮ ਜਾਲ ਇਹ ਹੈ ਕਿ ਉਹ ਬਿਨਾਂ ਝੁਕੇ ਸਭ ਕੁਝ ਆਪ ਜਾਣਨ ਦਾ ਹੰਕਾਰ ਕਰਦਾ ਹੈ। ਕੀ ਸਾਡੇ ਵਿੱਚ ਸਿੱਖਣ ਦੀ ਨਿਮਰਤਾ ਹੈ, ਜਾਂ ਹੰਕਾਰ ਵਿੱਚ ਅਸੀਂ ਸੱਚੀ ਰੌਸ਼ਨੀ ਅਣਦੇਖੀ ਕਰ ਰਹੇ ਹਾਂ?',
      en: 'The subtle trap of ego is pretending we already know everything without bowing to learn. Are we keeping humble receptivity alive, or letting pride block inner light?',
    },
    step6EsotericSymbols: {
      hi: '• "गोविंद": सर्वव्यापक परम चेतना।\n• "गुरु आपने": वह जागृत शब्द-प्रकाश जो जीव और ब्रह्म के बीच का अज्ञान-पर्दा हटाता है।\n• "बलिहारी": अहंकार और मनमानी का प्रेमपूर्वक विसर्जन।',
      pb: '• "ਗੋਵਿੰਦ": ਸਰਬ-ਵਿਆਪਕ ਪਰਮ ਚੇਤਨਾ।\n• "ਗੁਰੂ ਆਪਨੇ": ਉਹ ਜਾਗ੍ਰਿਤ ਸ਼ਬਦ-ਜੋਤ ਜੋ ਜੀਵ ਤੇ ਪ੍ਰਭੂ ਵਿਚਕਾਰ ਅਗਿਆਨ ਦਾ ਪਰਦਾ ਹਟਾਉਂਦੀ ਹੈ।\n• "ਬਲਿਹਾਰੀ": ਹੰਕਾਰ ਤੇ ਮਨਮਰਜ਼ੀ ਦਾ ਨਿਮਰ ਸਮਰਪਣ।',
      en: '• "Govind": All-pervading Supreme Reality.\n• "Guru": The awakened Word-light removing the veil of ignorance between soul and Truth.\n• "Balihari": Grateful surrender of stubborn pride.',
    },
    step6TattvaGyan: {
      hi: 'तत्व सूत्र: कृतज्ञता, विनय और सतगुरु-निष्ठा के बिना आध्यात्मिक नेत्र कभी नहीं खुलते।',
      pb: 'ਤੱਤ ਸੂਤਰ: ਸ਼ੁਕਰਾਨੇ, ਨਿਮਰਤਾ ਤੇ ਸਤਗੁਰੂ-ਭਗਤੀ ਤੋਂ ਬਿਨਾਂ ਰੂਹਾਨੀ ਅੱਖ ਕਦੇ ਨਹੀਂ ਖੁੱਲ੍ਹਦੀ।',
      en: 'Essence: Without gratitude, humility, and reverence for Truth’s light, spiritual sight never opens.',
    },
  },
  2: {
    step1Concise: {
      hi: 'बड़े-बड़े ग्रंथ और पोथियाँ पढ़ते-पढ़ते संसार बीत गया पर कोई सच्चा ज्ञानी (पंडित) न बन सका। जिसने निश्छल प्रेम के केवल ढाई अक्षर हृदय में पढ़ और जी लिए, वही वास्तव में सच्चा ज्ञानी है।',
      pb: 'ਵੱਡੀਆਂ-ਵੱਡੀਆਂ ਪੋਥੀਆਂ ਪੜ੍ਹਦਿਆਂ ਜੱਗ ਬੀਤ ਗਿਆ ਪਰ ਕੋਈ ਸੱਚਾ ਵਿਦਵਾਨ ਨਾ ਬਣ ਸਕਿਆ। ਜਿਸਨੇ ਨਿਰਛਲ ਪ੍ਰੇਮ ਦੇ ਕੇਵਲ ਢਾਈ ਅੱਖਰ ਹਿਰਦੇ ਵਿੱਚ ਵਸਾ ਲਏ, ਉਹੀ ਅਸਲ ਗਿਆਨੀ ਹੈ।',
      en: 'The world exhausted itself reading heavy volumes, yet few became truly wise. Whoever reads and lives just the two-and-a-half syllables of selfless Love ("Prem") attains real wisdom.',
    },
    step4WhyTaught: {
      hi: 'मस्तिष्क का ज्ञान यदि हृदय में करुणा, धैर्य और प्रेम न जगाए, तो वह केवल अहंकार का भार बढ़ाता है। सतगुरु कबीर साहेब बौद्धिक अध्ययन के विरुद्ध नहीं, बल्कि उस शुष्क जानकारी के विरुद्ध हैं जो हमारे व्यवहार में रूखेपन और श्रेष्ठता-बोध को जन्म देती है।',
      pb: 'ਜੇ ਦਿਮਾਗ਼ ਦਾ ਗਿਆਨ ਦਿਲ ਵਿੱਚ ਕਰੁਣਾ ਤੇ ਪਿਆਰ ਨਾ ਜਗਾਵੇ, ਤਾਂ ਉਹ ਕੇਵਲ ਹੰਕਾਰ ਦਾ ਭਾਰ ਵਧਾਉਂਦਾ ਹੈ। ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਉਸ ਸੁੱਕੀ ਵਿਦਵਤਾ ਦੇ ਵਿਰੁੱਧ ਹਨ ਜੋ ਸਾਡੇ ਵਿਹਾਰ ਵਿੱਚ ਰੁੱਖਾਪਣ ਲਿਆਵੇ।',
      en: 'Knowledge stored solely in the intellect without compassion and patience merely inflates pride. Satguru Kabir Saheb challenges dry scholarship that sharpens arguments while leaving our hearts cold.',
    },
    step4Drishtant: {
      hi: 'घर या कार्यस्थल में हम अक्सर तर्क जीत जाते हैं, पर अपनों का दिल हार बैठते हैं। वास्तविक शक्ति किसी को बहस में हराने में नहीं, बल्कि तनाव के क्षण में भी सम्मान, स्नेह और अपनापन बचाए रखने में है। आज अपने परिवार के छोटे या बड़े किसी सदस्य की बात बिना टोके पूरे धैर्य से सुनें—यही "ढाई आखर प्रेम" का जीवंत अभ्यास है।',
      pb: 'ਅਸੀਂ ਅਕਸਰ ਬਹਿਸ ਜਿੱਤ ਜਾਂਦੇ ਹਾਂ ਪਰ ਆਪਣਿਆਂ ਦਾ ਦਿਲ ਹਾਰ ਬੈਠਦੇ ਹਾਂ। ਅਸਲੀ ਤਾਕਤ ਕਿਸੇ ਨੂੰ ਦਲੀਲ ਵਿੱਚ ਹਰਾਉਣ ਵਿੱਚ ਨਹੀਂ, ਸਗੋਂ ਤਣਾਅ ਵੇਲੇ ਵੀ ਸਤਿਕਾਰ ਤੇ ਪਿਆਰ ਬਚਾਉਣ ਵਿੱਚ ਹੈ। ਅੱਜ ਕਿਸੇ ਆਪਣੇ ਦੀ ਗੱਲ ਪੂਰੇ ਸਬਰ ਤੇ ਪਿਆਰ ਨਾਲ ਸੁਣੀਏ—ਇਹੀ "ਢਾਈ ਅੱਖਰ ਪ੍ਰੇਮ" ਦੀ ਅਸਲ ਪ੍ਰੀਖਿਆ ਹੈ।',
      en: 'How often we win an argument yet wound someone we love! Real strength is not proving others wrong—it is preserving warmth under pressure. Today, let us listen deeply to a child, elder, or colleague without interrupting or judging: that is living the "two-and-a-half letters of Love."',
    },
    step4MindAnalysis: {
      hi: 'मन बड़ी चालाकी से आध्यात्मिक पुस्तकों और उद्धरणों को अपने अहंकार का आभूषण बना लेता है। हमें ईमानदारी से पूछना चाहिए: क्या हमारी जानकारी हमें अधिक कोमल और क्षमाशील बना रही है, या दूसरों का आलोचक?',
      pb: 'ਮਨ ਬੜੀ ਚਲਾਕੀ ਨਾਲ ਧਾਰਮਿਕ ਗਿਆਨ ਨੂੰ ਵੀ ਆਪਣੇ ਹੰਕਾਰ ਦਾ ਗਹਿਣਾ ਬਣਾ ਲੈਂਦਾ ਹੈ। ਪੁੱਛੀਏ: ਕੀ ਸਾਡਾ ਗਿਆਨ ਸਾਨੂੰ ਵੱਧ ਨਿਮਰ ਤੇ ਦਿਆਲੂ ਬਣਾ ਰਿਹਾ ਹੈ, ਜਾਂ ਵੱਧ ਆਲੋਚਕ?',
      en: 'Ego skillfully turns even spiritual quotes into badges of superiority. Let us ask honestly: does what we read make us gentler and more forgiving, or quicker to judge others?',
    },
    step6EsotericSymbols: {
      hi: '• "पोथी": शब्दों और तर्कों तक सीमित बाह्य बुद्धि।\n• "ढाई आखर प्रेम": द्वैत को मिटाकर सर्वत्र एकत्व का अनुभव कराने वाली निश्छल समर्पण-चेतना।\n• "पंडित": वह समदर्शी विवेक जिसमें ज्ञान करुणा बनकर बहता है।',
      pb: '• "ਪੋਥੀ": ਕੇਵਲ ਅੱਖਰਾਂ ਤੇ ਦਲੀਲਾਂ ਤੱਕ ਸੀਮਿਤ ਬੁੱਧੀ।\n• "ਢਾਈ ਅੱਖਰ ਪ੍ਰੇਮ": ਦਵੈਤ ਮਿਟਾ ਕੇ ਏਕਤਾ ਦਿਵਾਉਣ ਵਾਲੀ ਨਿਰਛਲ ਪ੍ਰੇਮ-ਚੇਤਨਾ।\n• "ਪੰਡਿਤ": ਉਹ ਸਮਦਰਸ਼ੀ ਵਿਵੇਕ ਜਿਸ ਵਿੱਚ ਗਿਆਨ ਕਰੁਣਾ ਬਣ ਕੇ ਵਹਿੰਦਾ ਹੈ।',
      en: '• "Pothi": Book-bound intellect trapped in theory.\n• "Dhai Aakhar Prem": Ego-dissolving love that bridges separation.\n• "Pandit": Awakened wisdom flowing effortlessly as kindness.',
    },
    step6TattvaGyan: {
      hi: 'तत्व सूत्र: जो ज्ञान हृदय में प्रेम, सेवा और करुणा बनकर न उतरे, वह केवल शब्दों का बोझ है।',
      pb: 'ਤੱਤ ਸੂਤਰ: ਜੋ ਗਿਆਨ ਪ੍ਰੇਮ ਤੇ ਕਰੁਣਾ ਵਿੱਚ ਨਾ ਬਦਲੇ, ਉਹ ਕੇਵਲ ਸ਼ਬਦਾਂ ਦਾ ਭਾਰ ਹੈ।',
      en: 'Essence: Knowledge that does not flower into love and kindness remains a mental burden.',
    },
  },
  1115: {
    step1Concise: {
      hi: 'सतगुरु कबीर साहेब स्पष्ट करते हैं कि बाहरी तंत्र-मंत्र और चमत्कार के दावे झूठे भ्रम हैं; हे संसार! इनमें मत भटको। सार-शब्द (सत्यनाम) को जाने बिना कौवा जैसा चंचल मन कभी विवेकी हंस नहीं बन सकता।',
      pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਸਪੱਸ਼ਟ ਕਰਦੇ ਹਨ ਕਿ ਬਾਹਰੀ ਜੰਤਰ-ਮੰਤਰ ਤੇ ਭਰਮ ਸਭ ਝੂਠ ਹਨ। ਅੰਦਰੂਨੀ ਸਾਰ-ਸ਼ਬਦ (ਸਤਯਨਾਮ) ਦੀ ਪਛਾਣ ਤੋਂ ਬਿਨਾਂ ਕਾਂ ਵਰਗਾ ਮਨ ਕਦੇ ਹੰਸ ਨਹੀਂ ਬਣ ਸਕਦਾ।',
      en: 'All outer charms and ritual spells are illusions—let us not be deceived. Without realizing the Essential Word (Saar-Shabd), the crow-like mind cannot transform into a discerning swan.',
    },
    step4WhyTaught: {
      hi: 'जब जीवन में संकट या भय आता है, तो मन तुरंत किसी शॉर्टकट, तावीज़ या चमत्कारी उपाय की ओर भागता है ताकि हमें अपने स्वभाव को बदलने का परिश्रम न करना पड़े। सतगुरु कबीर साहेब निर्भीकता से समझाते हैं कि आंतरिक रूपांतरण किसी बाहरी टोटके से नहीं होता—सच्चा चरित्र, विवेक और सत्यनाम ही वास्तविक रसायन हैं।',
      pb: 'ਜਦੋਂ ਮੁਸ਼ਕਲ ਆਉਂਦੀ ਹੈ ਤਾਂ ਮਨ ਤੁਰੰਤ ਕਿਸੇ ਸ਼ਾਰਟਕੱਟ ਜਾਂ ਚਮਤਕਾਰੀ ਟੋਟਕੇ ਵੱਲ ਭੱਜਦਾ ਹੈ ਤਾਂ ਜੋ ਸਾਨੂੰ ਆਪਣਾ ਸੁਭਾਅ ਨਾ ਬਦਲਣਾ ਪਵੇ। ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਨਿਡਰ ਹੋ ਕੇ ਦੱਸਦੇ ਹਨ ਕਿ ਅੰਦਰੂਨੀ ਬਦਲਾਅ ਬਿਨਾਂ ਕੋਈ ਬਾਹਰੀ ਉਪਾਅ ਸੱਚਾ ਨਹੀਂ।',
      en: 'Under stress or fear, the mind craves shortcuts and magic fixes so we never have to transform our habits. Satguru Kabir Saheb fearlessly dismantles superstition: genuine growth comes only from inner clarity, character, and living Truth.',
    },
    step4Drishtant: {
      hi: 'जैसे टूटी हुई आदतों, क्रोध या आलस्य को कोई बाहरी धागा या रस्म ठीक नहीं कर सकती—उन्हें केवल हमारा जागरूक संकल्प और निरंतर अभ्यास ही बदलता है। किसी परीक्षा, काम या पारिवारिक उलझन से घबराकर शॉर्टकट खोजने के बजाय शांत मन से मूल कारण को पहचानें, और बाहरी निर्भरता छोड़कर आत्म-विवेक व सत्यनाम पर भरोसा रखें।',
      pb: 'ਜਿਵੇਂ ਮਾੜੀਆਂ ਆਦਤਾਂ ਜਾਂ ਗੁੱਸੇ ਨੂੰ ਕੋਈ ਬਾਹਰੀ ਧਾਗਾ ਠੀਕ ਨਹੀਂ ਕਰ ਸਕਦਾ—ਉਨ੍ਹਾਂ ਨੂੰ ਕੇਵਲ ਸਾਡਾ ਸੱਚਾ ਸੰਕਲਪ ਤੇ ਅਭਿਆਸ ਹੀ ਬਦਲਦਾ ਹੈ। ਘਬਰਾਹਟ ਵਿੱਚ ਸ਼ਾਰਟਕੱਟ ਲੱਭਣ ਦੀ ਥਾਂ ਸ਼ਾਂਤ ਮਨ ਨਾਲ ਅਸਲ ਜੜ੍ਹ ਨੂੰ ਪਛਾਣੀਏ ਤੇ ਸਤਯਨਾਮ ਉੱਤੇ ਭਰੋਸਾ ਰੱਖੀਏ।',
      en: 'No external talisman can heal anger, procrastination, or fear—only steady awareness and disciplined daily effort can. When challenges hit today, let us refuse fear-driven shortcuts and rely on clear discernment and calm inner grounding.',
    },
    step4MindAnalysis: {
      hi: 'कौवा और हंस हमारे ही मन की दो अवस्थाएँ हैं: कौवा मन सदा दोष, भय और चमत्कार के शोर में भटकता है; हंस मन शांत विवेक से सार चुनता है। आज हमारा मन किस प्रवृत्ति को पोषित कर रहा है?',
      pb: 'ਕਾਂ ਤੇ ਹੰਸ ਸਾਡੀਆਂ ਹੀ ਦੋ ਮਾਨਸਿਕ ਅਵਸਥਾਵਾਂ ਹਨ: ਕਾਂ-ਮਨ ਸ਼ੱਕ, ਡਰ ਤੇ ਦਿਖਾਵੇ ਵਿੱਚ ਭਟਕਦਾ ਹੈ; ਹੰਸ-ਮਨ ਸ਼ਾਂਤ ਵਿਵੇਕ ਨਾਲ ਸਾਰ ਚੁਣਦਾ ਹੈ। ਅੱਜ ਸਾਡਾ ਮਨ ਕਿਸ ਪਾਸੇ ਹੈ?',
      en: 'Crow and swan represent two states within us: the crow-mind chases rumor, fear, and easy fixes; the swan-mind chooses quiet truth. Which one are we feeding today?',
    },
    step6EsotericSymbols: {
      hi: '• "जंत्र-मंत्र": भय और अज्ञान पर आधारित बाह्य कर्मकांड व अंधविश्वास।\n• "कागा हंस न होय": मन के स्वभाव-परिवर्तन (विवेक जागृति) बिना सच्ची आध्यात्मिक श्रेष्ठता नहीं आती।\n• "सार सबद": वह अविनाशी ज्ञान-तत्त्व जो भय को निर्भयता में बदल देता है।',
      pb: '• "ਜੰਤਰ-ਮੰਤਰ": ਡਰ ਤੇ ਅਗਿਆਨ ਉੱਤੇ ਆਧਾਰਿਤ ਬਾਹਰੀ ਕਰਮਕਾਂਡ।\n• "ਕਾਗਾ ਹੰਸ ਨ ਹੋਇ": ਅੰਦਰੂਨੀ ਸੁਭਾਅ ਬਦਲੇ ਬਿਨਾਂ ਸੱਚਾ ਆਤਮ-ਗਿਆਨ ਨਹੀਂ ਮਿਲਦਾ।\n• "ਸਾਰ ਸਬਦ": ਉਹ ਅਵਿਨਾਸ਼ੀ ਤੱਤ ਜੋ ਡਰ ਨੂੰ ਨਿਰਭੈਤਾ ਵਿੱਚ ਬਦਲਦਾ ਹੈ।',
      en: '• "Jantra-Mantra": Fear-based superstition and shortcuts.\n• "Crow vs Swan": Without inner discernment (Saar-Shabd), outer habits remain unchanged.\n• "Saar Shabd": The fearless wisdom-core transforming illusion into clarity.',
    },
    step6TattvaGyan: {
      hi: 'तत्व सूत्र: सत्य का कोई बाहरी शॉर्टकट नहीं; जागरूक विवेक और सत्यनाम ही परम रसायन हैं।',
      pb: 'ਤੱਤ ਸੂਤਰ: ਸੱਚ ਦਾ ਕੋਈ ਬਾਹਰੀ ਸ਼ਾਰਟਕੱਟ ਨਹੀਂ; ਜਾਗ੍ਰਿਤ ਵਿਵੇਕ ਤੇ ਸਤਯਨਾਮ ਹੀ ਪਰਮ ਰਸਾਇਣ ਹਨ।',
      en: 'Essence: Awakening has no superstitious shortcut; living discernment and Satyanaam are the true alchemy.',
    },
  },
  1117: {
    step1Concise: {
      hi: 'हमें अपने भीतर के देह-अहंकार ("आपा") को छोड़कर ऐसी शांत, विनम्र और मधुर वाणी बोलनी चाहिए जो सुनने वालों को भी शीतलता प्रदान करे और हमारे स्वयं के मन को भी सच्चा सुख व शांति दे।',
      pb: 'ਸਾਨੂੰ ਆਪਣੇ ਅੰਦਰਲੇ ਹੰਕਾਰ ("ਆਪਾ") ਨੂੰ ਛੱਡ ਕੇ ਐਸੀ ਮਿੱਠੀ ਤੇ ਸ਼ਾਂਤ ਬੋਲੀ ਬੋਲਣੀ ਚਾਹੀਦੀ ਹੈ ਜੋ ਦੂਜਿਆਂ ਦੇ ਹਿਰਦੇ ਨੂੰ ਵੀ ਠੰਢਕ ਦੇਵੇ ਅਤੇ ਸਾਡੇ ਮਨ ਨੂੰ ਵੀ ਸੁੱਖ ਮਿਲੇ।',
      en: 'Let us release bodily ego ("Aapa") and speak such calm, humble, cooling speech that soothes the hearts of listeners while bringing deep serenity to our own minds.',
    },
    step4WhyTaught: {
      hi: 'प्रायः हम समझते हैं कि क्रोध या तीखा जवाब देने से सामने वाला झुक जाएगा और हमें जीत का सुख मिलेगा—पर होता ठीक उल्टा है: पहला आघात हमारी ही मानसिक शांति को लगता है। सतगुरु कबीर साहेब वाणी का मनोविज्ञान खोलते हैं कि दूसरों को शीतलता देने वाली वाणी दरअसल अपने ही चित्त की रक्षा करने का सर्वोत्तम कवच है।',
      pb: 'ਅਕਸਰ ਅਸੀਂ ਸੋਚਦੇ ਹਾਂ ਕਿ ਗੁੱਸੇ ਨਾਲ ਬੋਲਣ ਨਾਲ ਦੂਜਾ ਦਬ ਜਾਵੇਗਾ, ਪਰ ਪਹਿਲੀ ਸੱਟ ਸਾਡੀ ਆਪਣੀ ਸ਼ਾਂਤੀ ਨੂੰ ਲੱਗਦੀ ਹੈ। ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦੱਸਦੇ ਹਨ ਕਿ ਦੂਜਿਆਂ ਨੂੰ ਠੰਢਕ ਦੇਣ ਵਾਲੀ ਬੋਲੀ ਅਸਲ ਵਿੱਚ ਸਾਡੇ ਆਪਣੇ ਹੀ ਮਨ ਨੂੰ ਸੁਖੀ ਰੱਖਣ ਦਾ ਸਭ ਤੋਂ ਉੱਤਮ ਤਰੀਕਾ ਹੈ।',
      en: 'We often assume a sharp comeback proves strength, yet the first mind burned by harsh speech is always our own. Satguru Kabir Saheb reveals a profound psychology: speaking with dignity and cooling warmth protects our own peace just as much as it heals the listener.',
    },
    step4Drishtant: {
      hi: 'जब कोई परिवार में, मित्रों के बीच या कार्यस्थल पर उत्तेजित होकर बोले, तब तुरंत उसी स्वर में उत्तर देना आग में घी डालना है। बस ३ सेकंड का मौन लें, श्वास शांत करें और सम्मानपूर्वक सौम्य वाक्य बोलें—हम तुरंत अनुभव करेंगे कि सामने वाले का आवेग पिघल रहा है और हमारा दिन हल्का व प्रसन्न बना हुआ है।',
      pb: 'ਜਦੋਂ ਕੋਈ ਪਰਿਵਾਰ ਜਾਂ ਕੰਮ ਤੇ ਗੁੱਸੇ ਵਿੱਚ ਬੋਲੇ, ਤਾਂ ਤੁਰੰਤ ਉਸੇ ਸੁਰ ਵਿੱਚ ਜਵਾਬ ਦੇਣਾ ਅੱਗ ਵਿੱਚ ਤੇਲ ਪਾਉਣ ਵਾਂਗ ਹੈ। ਬਸ ੩ ਸਕਿੰਟ ਰੁਕੋ, ਸਾਹ ਲਓ ਅਤੇ ਸ਼ਾਂਤ ਤੇ ਸਤਿਕਾਰ ਭਰਿਆ ਜਵਾਬ ਦਿਓ—ਅਸੀਂ ਆਪ ਵੇਖਾਂਗੇ ਕਿ ਦੂਜੇ ਦਾ ਗੁੱਸਾ ਠੰਢਾ ਪਵੇਗਾ ਅਤੇ ਸਾਡਾ ਮਨ ਹਲਕਾ ਰਹੇਗਾ।',
      en: 'When someone snaps at home, online, or at work, matching their tone pours fuel on fire. Pause three seconds, calm the breath, and reply respectfully without pride—tension softens instantly while our own inner peace stays untouched.',
    },
    step4MindAnalysis: {
      hi: '"आपा खोय" केवल चुप रहना या कमजोरी नहीं, बल्कि भीतर की झूठी श्रेष्ठता ("हम ही बड़े हैं") को विसर्जित करना है। आज किस वार्तालाप में हमारी जीभ सत्य और प्रेम से पहले घायल अहंकार की रक्षा करने दौड़ी?',
      pb: '"ਆਪਾ ਖੋਇ" ਦਾ ਅਰਥ ਕਮਜ਼ੋਰੀ ਨਹੀਂ, ਸਗੋਂ ਅੰਦਰਲੇ ਝੂਠੇ ਮਾਣ ਨੂੰ ਛੱਡਣਾ ਹੈ। ਅੱਜ ਕਿਸ ਗੱਲਬਾਤ ਵਿੱਚ ਸਾਡੀ ਜ਼ੁਬਾਨ ਸੱਚ ਦੀ ਬਜਾਏ ਹੰਕਾਰ ਨੂੰ ਬਚਾਉਣ ਦੌੜੀ?',
      en: 'Letting go of "Aapa" (ego) is never weakness—it is dropping fragile self-importance. In which conversation today did we defend pride instead of preserving harmony?',
    },
    step6EsotericSymbols: {
      hi: '• "तन का आपा": देहाभिमान और तुरंत प्रतिक्रिया देने वाली अहं-वृत्ति।\n• "शीतल करे": मन की क्रोधाग्नि बुझाकर अमृत-संतुलन स्थापित करना।\n• "औरन को शीतल": वाणी के माध्यम से सर्वत्र सद्भाव और शांति का प्रसार।',
      pb: '• "ਤਨ ਕਾ ਆਪਾ": ਸਰੀਰਕ ਹੰਕਾਰ ਅਤੇ ਤੁਰੰਤ ਗੁੱਸੇ ਵਿੱਚ ਆਉਣ ਵਾਲੀ ਬਿਰਤੀ।\n• "ਸ਼ੀਤਲ ਕਰੇ": ਕ੍ਰੋਧ ਦੀ ਅੱਗ ਬੁਝਾ ਕੇ ਅੰਦਰੂਨੀ ਸ਼ਾਂਤੀ ਕਾਇਮ ਕਰਨੀ।\n• "ਔਰਨ ਕੋ ਸ਼ੀਤਲ": ਬੋਲੀ ਰਾਹੀਂ ਹਰ ਪਾਸੇ ਸ਼ਾਂਤੀ ਤੇ ਪ੍ਰੇਮ ਫੈਲਾਉਣਾ।',
      en: '• "Tan ka Aapa": Body-identified pride and defensive reactivity.\n• "Shital Kare": Quenching inner anger to restore serene clarity.\n• "Auran ko Shital": Radiating calm goodwill through every spoken word.',
    },
    step6TattvaGyan: {
      hi: 'तत्व सूत्र: मधुर, निरहंकार वाणी ही भीतर के संतत्व और मानसिक परिपक्वता का जीवंत प्रमाण है।',
      pb: 'ਤੱਤ ਸੂਤਰ: ਨਿਮਰ ਤੇ ਸ਼ੀਤਲ ਬੋਲੀ ਹੀ ਅੰਦਰੂਨੀ ਸੰਤ-ਸੁਭਾਅ ਦਾ ਸਬੂਤ ਹੈ।',
      en: 'Essence: Gentle, ego-free speech is the clearest sign of spiritual maturity.',
    },
  },
};

const CURATED_SIGNATURE_GUARD: Record<number, RegExp> = {
  1: /गुरु गोविंद|ਗੁਰੂ ਗੋਵਿੰਦ/,
  2: /पोथी पढ़ि|ਪੋਥੀ ਪੜ੍ਹ/,
  1106: /शीतल शब्द|ਪ੍ਰੀਤਮ ਤੁਝਹਿ/,
  1108: /खोजी होय|ਖੋਜੀ ਹੋਇ/,
  1115: /जंत्र मंत्र|ਜੰਤ੍ਰ ਮੰਤ੍ਰ/,
  1117: /ऐसा बोलिये|ਆਪਾ ਖੋਇ/,
};

/**
 * Rich, verse-specific Sant-Vani symbol & metaphor knowledge base.
 * Used dynamically whenever words or imagery appear in any Sakhi (couple text OR wordMeanings)
 * so every couplet produces unique, grounded, age-inclusive explanation & esoteric insight.
 */
interface VerseImageryInsight {
  id: string;
  pattern: RegExp;
  essenceHi: string;
  essencePb: string;
  essenceEn: string;
  lifeHi: string;
  lifePb: string;
  lifeEn: string;
  mirrorHi: string;
  mirrorPb: string;
  mirrorEn: string;
  esotericHi: string;
  esotericPb: string;
  esotericEn: string;
}

const VERSE_IMAGERY_LEXICON: VerseImageryInsight[] = [
  {
    id: 'maati-kumhaar',
    pattern: /माटी|कुम्हार|रूँदे|माटि|काया|हाड़|हड्डी|बुलबुला|मिट्टी|माँस|चाम|ਭੁਰ|ਮਾਟੀ|ਕੁਮ੍ਹਾਰ|ਕਾਇਆ/,
    essenceHi: 'कुम्हार द्वारा मिट्टी रौंदने और हाड़-काया के बिंब से सतगुरु कबीर साहेब शरीर की नश्वरता उजागर करते हैं—जिस देह, बल और पद पर हम आज गर्व करते हैं, समय का एक चक्र उसे पुनः धूल में मिला देता है।',
    essencePb: 'ਕੁਮ੍ਹਾਰ ਵੱਲੋਂ ਮਿੱਟੀ ਰੌਂਦਣ ਅਤੇ ਨਾਸ਼ਵਾਨ ਕਾਇਆ ਦੇ ਪ੍ਰਤੀਕ ਰਾਹੀਂ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਸਮਝਾਉਂਦੇ ਹਨ ਕਿ ਜਿਸ ਸਰੀਰ ਤੇ ਰੂਪ ਦਾ ਅਸੀਂ ਮਾਣ ਕਰਦੇ ਹਾਂ, ਸਮੇਂ ਦੇ ਚੱਕਰ ਨਾਲ ਉਹ ਮੁੜ ਮਿੱਟੀ ਵਿੱਚ ਸਮਾ ਜਾਂਦਾ ਹੈ।',
    essenceEn: 'Through the potter trampling clay and the fragile frame of bones, Satguru Kabir Saheb reveals physical impermanence—the body and status we boast about today inevitably return to dust.',
    lifeHi: 'परिवार में संपत्ति, सौंदर्य या पद को लेकर अहंकार करना ऐसा है जैसे रेत के महल पर इतराना। चाहे स्कूल का विद्यार्थी हो या अनुभवी वरिष्ठ—नश्वर वस्तुओं का घमंड छोड़कर यदि हम विनम्र व्यवहार और सद्गुण कमाएँ, तो जीवन हर उम्र में आदर और शांति से भर उठता है।',
    lifePb: 'ਰੂਪ, ਦੌਲਤ ਜਾਂ ਅਹੁਦੇ ਦਾ ਹੰਕਾਰ ਕਰਨਾ ਰੇਤ ਦੇ ਮਹਿਲ ਉੱਤੇ ਮਾਣ ਕਰਨ ਵਾਂਗ ਹੈ। ਹਰ ਉਮਰ ਲਈ ਇਹੀ ਸਬਕ ਹੈ ਕਿ ਨਾਸ਼ਵਾਨ ਚੀਜ਼ਾਂ ਦਾ ਮਾਣ ਛੱਡ ਕੇ ਨਿਮਰਤਾ ਤੇ ਨੇਕ ਗੁਣ ਕਮਾਈਏ।',
    lifeEn: 'Boasting over looks, status, or possessions is like bragging about a sandcastle. Across every age—childhood to old age—trading fragile pride for humility and character fills life with lasting peace.',
    mirrorHi: 'क्या हम अपनी नश्वर देह, उम्र, रूप या पद के अस्थायी आवरण को ही अपना स्थायी अस्तित्व मानकर अपनों से रूखा व्यवहार कर रहे हैं?',
    mirrorPb: 'ਕੀ ਅਸੀਂ ਆਪਣੇ ਨਾਸ਼ਵਾਨ ਸਰੀਰ ਜਾਂ ਅਹੁਦੇ ਨੂੰ ਹੀ ਸਭ ਕੁਝ ਮੰਨ ਕੇ ਆਪਣਿਆਂ ਨਾਲ ਰੁੱਖਾ ਵਿਹਾਰ ਕਰ ਰਹੇ ਹਾਂ?',
    mirrorEn: 'Are we mistaking temporary appearance, wealth, or status for our true worth and letting pride distance us from others?',
    esotericHi: '• "माटी/काया": पंचतत्त्व से निर्मित अस्थायी देह-पात्र, जिसके भीतर अमर आत्म-चेतना (हंस) वास करती है।',
    esotericPb: '• "ਮਾਟੀ/ਕਾਇਆ": ਪੰਜ ਤੱਤਾਂ ਦਾ ਨਾਸ਼ਵਾਨ ਭਾਂਡਾ, ਜਿਸਦੇ ਅੰਦਰ ਅਮਰ ਆਤਮਾ ਵਸਦੀ ਹੈ।',
    esotericEn: '• "Maati / Kaya": The temporary five-element clay vessel housing the immortal conscious soul.',
  },
  {
    id: 'kasturi-ghat',
    pattern: /कस्तूरी|मृग|कुंडलि|घट|भीतर|तीरथ|मस्जिद|काशी|पोहुप|नाभि|कबा|कस्तूर|ਕਸਤੂਰੀ|ਮ੍ਰਿਗ|ਘਟ/,
    essenceHi: 'कस्तूरी मृग के दृष्टांत से सतगुरु साहेब स्पष्ट करते हैं कि हम जिस परम आनंद और ईश्वर को बाहर जंगलों, तीर्थों या वस्तुओं में खोजते हैं, वह सुगंध की भाँति हमारे ही अंतःकरण (घट) में पहले से मौजूद है।',
    essencePb: 'ਕਸਤੂਰੀ ਹਿਰਨ ਦੇ ਪ੍ਰਤੀਕ ਰਾਹੀਂ ਸਤਗੁਰੂ ਸਾਹੇਬ ਸਮਝਾਉਂਦੇ ਹਨ ਕਿ ਜਿਸ ਸੁੱਖ ਤੇ ਪ੍ਰਭੂ ਨੂੰ ਅਸੀਂ ਬਾਹਰ ਤੀਰਥਾਂ ਤੇ ਚੀਜ਼ਾਂ ਵਿੱਚ ਲੱਭਦੇ ਹਾਂ, ਉਹ ਖੁਸ਼ਬੂ ਵਾਂਗ ਸਾਡੇ ਆਪਣੇ ਹਿਰਦੇ (ਘਟ) ਵਿੱਚ ਹੀ ਮੌਜੂਦ ਹੈ।',
    essenceEn: 'With the musk-deer searching the forest for a fragrance hidden in its own navel, Satguru Saheb exposes our outward chase: the peace and Divine Presence we hunt outside are already humming within.',
    lifeHi: 'आज हर कोई नए फोन, यात्रा या लोगों की प्रशंसा में सुकून खोजता है, पर हर बाहरी खुशी कुछ ही दिन में फीकी पड़ जाती है। जब हम रोज़ पाँच मिनट शांत बैठकर भीतर के श्वास व सत्यनाम से जुड़ते हैं, तो बच्चों से लेकर बड़ों तक सबको भीतर से ही निर्मल संतोष मिलने लगता है।',
    lifePb: 'ਅੱਜ ਅਸੀਂ ਨਵੀਆਂ ਚੀਜ਼ਾਂ ਤੇ ਤਾਰੀਫ਼ਾਂ ਵਿੱਚ ਸੁੱਖ ਲੱਭਦੇ ਹਾਂ, ਪਰ ਬਾਹਰੀ ਖੁਸ਼ੀ ਜਲਦੀ ਫਿੱਕੀ ਪੈ ਜਾਂਦੀ ਹੈ। ਰੋਜ਼ ਕੁਝ ਮਿੰਟ ਸ਼ਾਂਤ ਬੈਠ ਕੇ ਅੰਦਰੂਨੀ ਸਤਯਨਾਮ ਨਾਲ ਜੁੜਨ ਤੇ ਅਸਲ ਸੰਤੋਖ ਅੰਦਰੋਂ ਹੀ ਮਿਲ ਜਾਂਦਾ ਹੈ।',
    lifeEn: 'We endlessly chase new purchases, praise, or distractions hoping to feel whole, yet outer thrills always fade. Sitting quietly for five inward minutes each day lets young and old alike taste deep, self-reliant calm.',
    mirrorHi: 'मन की किस अशांति या खालीपन को भरने के लिए हम आज भी बाहर की वस्तुओं और लोगों की स्वीकृति पर निर्भर हैं?',
    mirrorPb: 'ਮਨ ਦੇ ਕਿਹੜੇ ਖਾਲੀਪਣ ਨੂੰ ਭਰਨ ਲਈ ਅਸੀਂ ਅੱਜ ਵੀ ਬਾਹਰਲੀਆਂ ਚੀਜ਼ਾਂ ਤੇ ਲੋਕਾਂ ਦੀ ਵਾਹ-ਵਾਹ ਤੇ ਨਿਰਭਰ ਹਾਂ?',
    mirrorEn: 'Which inner restlessness are we still trying to medicate with outer possessions or applause instead of quiet inward stillness?',
    esotericHi: '• "कस्तूरी / घट": दसवें द्वार और हृदय-कमल में स्पंदित दिव्य चेतना की सुगंध, जो अंतर्मुखी ध्यान से प्रकट होती है।',
    esotericPb: '• "ਕਸਤੂਰੀ / ਘਟ": ਦਸਵੇਂ ਦੁਆਰ ਤੇ ਹਿਰਦੇ-ਕਮਲ ਵਿੱਚ ਵਸਦੀ ਦਿਵਯ ਜੋਤ ਦੀ ਸੁਗੰਧ, ਜੋ ਅੰਤਰਮੁਖੀ ਧਿਆਨ ਨਾਲ ਪ੍ਰਗਟ ਹੁੰਦੀ ਹੈ।',
    esotericEn: '• "Kasturi / Ghat": The fragrance of the Indwelling Word vibrating at the heart-center and Tenth Door.',
  },
  {
    id: 'nindak-aangan',
    pattern: /निंदक|नियरे|आँगन|कुटी|साबुन|बिन पानी|उजला|निन्दा|ਨਿੰਦਕ|ਆਂਗਣ|ਸਾਬੁਨ/,
    essenceHi: 'निंदक को आँगन में कुटी बनवाकर पास रखने का अद्भुत सुझाव देकर सतगुरु कबीर साहेब दिखाते हैं कि सच्चा आलोचक बिना पानी और साबुन के हमारे स्वभाव की मलिनता साफ कर देता है।',
    essencePb: 'ਨਿੰਦਕ ਨੂੰ ਵਿਹੜੇ ਵਿੱਚ ਰੱਖਣ ਦੀ ਅਨੋਖੀ ਸਿੱਖਿਆ ਰਾਹੀਂ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦੱਸਦੇ ਹਨ ਕਿ ਸੱਚਾ ਆਲੋਚਕ ਬਿਨਾਂ ਪਾਣੀ ਤੇ ਸਾਬਣ ਦੇ ਸਾਡੇ ਸੁਭਾਅ ਦੀਆਂ ਕਮੀਆਂ ਧੋ ਦਿੰਦਾ ਹੈ।',
    essenceEn: 'Counseling us to house our critic right in our courtyard, Satguru Kabir Saheb shows that constructive criticism cleanses our character without water or soap.',
    lifeHi: 'घर में माता-पिता की टोक हो, विद्यालय में शिक्षक की सलाह या दफ़्तर में सहकर्मी की आलोचना—हमारा अहं तुरंत चिढ़ जाता है। यदि हम गुस्सा करने की बजाय पूछें कि "क्या इसमें हमारे सुधार का कोई संकेत छिपा है?", तो हर आलोचना हमें पहले से अधिक परिपक्व और उज्ज्वल बना देती है।',
    lifePb: 'ਘਰ ਵਿੱਚ ਮਾਪਿਆਂ ਦੀ ਟੋਕ ਹੋਵੇ ਜਾਂ ਕੰਮ ਤੇ ਅਧਿਕਾਰੀ ਦੀ ਆਲੋਚਨਾ—ਅਸੀਂ ਝੱਟ ਚਿੜ ਜਾਂਦੇ ਹਾਂ। ਜੇ ਗੁੱਸੇ ਦੀ ਥਾਂ ਆਪਣੀ ਸੁਧਾਰ-ਗੁੰਜਾਇਸ਼ ਵੇਖੀਏ, ਤਾਂ ਹਰ ਆਲੋਚਨਾ ਸਾਨੂੰ ਹੋਰ ਨਿਖਾਰ ਦਿੰਦੀ ਹੈ।',
    lifeEn: 'Whether a parent corrects a child, a teacher flags an error, or a colleague critiques our work, pride makes us defensive. If we extract the grain of truth calmly instead of snapping back, every critique polishes our character.',
    mirrorHi: 'जब कोई हमारी त्रुटि दिखाता है, तब हम अपनी कमज़ोरी सुधारते हैं या उल्टा उसकी निंदा करके अपने अहंकार को बचाते हैं?',
    mirrorPb: 'ਜਦੋਂ ਕੋਈ ਸਾਡੀ ਕਮੀ ਦੱਸਦਾ ਹੈ, ਤਾਂ ਅਸੀਂ ਸੁਧਾਰ ਕਰਦੇ ਹਾਂ ਜਾਂ ਉਲਟਾ ਬਹਿਸ ਕਰਕੇ ਆਪਣਾ ਹੰਕਾਰ ਬਚਾਉਂਦੇ ਹਾਂ?',
    mirrorEn: 'When someone points out a flaw in us, do we welcome growth or scramble to defend our ego?',
    esotericHi: '• "निंदक / बिन साबुन निरमल": अहंकार-क्षालन की वह कसौटी जो बिना बाह्य कर्मकांड के अंतःकरण को निर्मल कर देती है।',
    esotericPb: '• "ਨਿੰਦਕ / ਬਿਨ ਸਾਬੁਨ ਨਿਰਮਲ": ਹੰਕਾਰ ਧੋਣ ਦੀ ਉਹ ਕਸੌਟੀ ਜੋ ਅੰਦਰਲੇ ਮੈਲ ਨੂੰ ਸਹਿਜੇ ਹੀ ਸਾਫ਼ ਕਰ ਦਿੰਦੀ ਹੈ।',
    esotericEn: '• "Nindak / Soapless Cleanser": Ego-refining feedback that polishes the inner mirror of the mind.',
  },
  {
    id: 'sheetal-vaani',
    pattern: /बानी|वचन|बचन|औषधि|तीर|शीतल|मीठा|मधुर|रसना|कठोर|बोल|ਬਾਣੀ|ਬਚਨ|ਮੀਠਾ|ਸ਼ੀਤਲ/,
    essenceHi: 'शब्द को कभी शीतल औषधि तो कभी मर्म को बेधने वाला तीर बताकर सतगुरु साहेब वाणी की अपार शक्ति समझाते हैं—एक विचारहीन वाक्य संबंध तोड़ देता है और एक मधुर शब्द टूटे मन को जोड़ देता है।',
    essencePb: 'ਬਚਨ ਨੂੰ ਕਦੇ ਦਵਾਈ ਅਤੇ ਕਦੇ ਤੀਰ ਦੱਸ ਕੇ ਸਤਗੁਰੂ ਸਾਹੇਬ ਬੋਲੀ ਦੀ ਤਾਕਤ ਸਮਝਾਉਂਦੇ ਹਨ—ਇੱਕ ਕੌੜਾ ਬੋਲ ਰਿਸ਼ਤੇ ਤੋੜ ਦਿੰਦਾ ਹੈ ਤੇ ਇੱਕ ਮਿੱਠਾ ਬੋਲ ਟੁੱਟੇ ਦਿਲ ਜੋੜ ਦਿੰਦਾ ਹੈ।',
    essenceEn: 'Comparing words to both healing medicine and piercing arrows, Satguru Saheb reveals how speech either wounds deeply or cools and restores broken hearts.',
    lifeHi: 'आज सुबह से शाम तक हम सैकड़ों वाक्य बोलते और लिखते हैं—मैसेज पर भी और आमने-सामने भी। क्रोध की स्थिति में केवल तीन गहरे श्वास रुककर कोमल, सम्मानपूर्ण शब्द चुन लेना हमारे घर के बच्चों, बुजुर्गों और मित्रों के बीच अद्भुत अपनापन बना देता है।',
    lifePb: 'ਅਸੀਂ ਦਿਨ ਭਰ ਅਣਗਿਣਤ ਬੋਲ ਬੋਲਦੇ ਤੇ ਲਿਖਦੇ ਹਾਂ। ਗੁੱਸੇ ਵੇਲੇ ਬਸ ਤਿੰਨ ਸੁਆਸ ਰੁਕ ਕੇ ਮਿੱਠੇ ਤੇ ਸਤਿਕਾਰ ਭਰੇ ਬੋਲ ਚੁਣਨਾ ਘਰ ਤੇ ਸਮਾਜ ਵਿੱਚ ਅਦਭੁਤ ਪਿਆਰ ਬਣਾਈ ਰੱਖਦਾ ਹੈ।',
    lifeEn: 'Between spoken conversations and digital messages, we emit hundreds of words daily. Pausing for three calm breaths when irritated so our tongue speaks healing truth protects harmony across generations.',
    mirrorHi: 'आज हमने किसी की अनुपस्थिति या क्रोध के आवेश में ऐसा कौन-सा कटु वचन रोका या बोला जिसने किसी के मन को प्रभावित किया?',
    mirrorPb: 'ਅੱਜ ਗੁੱਸੇ ਜਾਂ ਕਾਹਲੀ ਵਿੱਚ ਸਾਡੇ ਮੂੰਹੋਂ ਨਿਕਲੇ ਕਿਹੜੇ ਬੋਲ ਨੇ ਕਿਸੇ ਨੂੰ ਸੁੱਖ ਜਾਂ ਦੁੱਖ ਦਿੱਤਾ?',
    mirrorEn: 'In moments of impatience today, did our words heal like medicine or wound like arrows?',
    esotericHi: '• "शीतल बचन / औषधि": सतगुरु की अमृतमयी वाणी और वाक्-संयम जो हृदय की क्रोधाग्नि को शांत कर ध्यान की भूमि तैयार करता है।',
    esotericPb: '• "ਸ਼ੀਤਲ ਬਚਨ / ਔਸ਼ਧੀ": ਬੋਲੀ ਦਾ ਸੰਜਮ ਜੋ ਕ੍ਰੋਧ ਦੀ ਅੱਗ ਬੁਝਾ ਕੇ ਹਿਰਦੇ ਵਿੱਚ ਸ਼ਾਂਤੀ ਲਿਆਉਂਦਾ ਹੈ।',
    esotericEn: '• "Shital Bachan": Disciplined, compassionate speech calming mental heat so inward meditation can flourish.',
  },
  {
    id: 'heera-kaudi',
    pattern: /हीरा|कौड़ी|जन्म|जनम|मानुष|रतन|अनमोल|लाहा|बनिज|ਹੀਰਾ|ਕੌਡੀ|ਜਨਮ|ਮਨੁੱਖ/,
    essenceHi: 'अनमोल हीरे और तुच्छ कौड़ी के अंतर से सतगुरु कबीर साहेब चेताते हैं कि दुर्लभ मनुष्य जीवन आत्म-साक्षात्कार और सत्यनाम के लिए मिला है, इसे केवल क्षुद्र भोग और ईर्ष्या में कौड़ियों के मोल नहीं खोना चाहिए।',
    essencePb: 'ਅਮੋਲਕ ਹੀਰੇ ਤੇ ਤੁੱਛ ਕੌਡੀ ਦੀ ਮਿਸਾਲ ਰਾਹੀਂ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਚੇਤਾਵਨੀ ਦਿੰਦੇ ਹਨ ਕਿ ਇਹ ਦੁਰਲੱਭ ਮਨੁੱਖਾ ਜਨਮ ਸਤਯਨਾਮ ਤੇ ਸੱਚੀ ਕਮਾਈ ਲਈ ਮਿਲਿਆ ਹੈ, ਇਸਨੂੰ ਵਿਅਰਥ ਝਗੜਿਆਂ ਵਿੱਚ ਨਾ ਗੁਆਈਏ।',
    essenceEn: 'Contrasting a priceless diamond with worthless cowrie shells, Satguru Kabir Saheb warns against trading this rare human birth for trivial status, gossip, and greed.',
    lifeHi: 'जिस प्रकार किसी को अनमोल समय और स्वास्थ्य मिले हों और वह उसे व्यर्थ की मोबाइल स्क्रॉलिंग, नशे या कड़वाहट में गँवा दे—तो वह हीरा देकर कौड़ी ले रहा है। अपने दिन का कम से कम कुछ समय अच्छे अध्ययन, परिवार की सेवा और सत्यनाम सुमिरन में लगाना ही जीवन के हीरे को सार्थक करना है।',
    lifePb: 'ਜਿਵੇਂ ਕੋਈ ਅਮੋਲਕ ਸਮਾਂ ਤੇ ਸਿਹਤ ਵਿਅਰਥ ਝਗੜਿਆਂ ਜਾਂ ਬੇਲੋੜੇ ਮਨੋਰੰਜਨ ਵਿੱਚ ਗੁਆ ਦੇਵੇ—ਉਹ ਹੀਰੇ ਬਦਲੇ ਕੌਡੀ ਲੈ ਰਿਹਾ ਹੈ। ਦਿਨ ਦਾ ਕੁਝ ਸਮਾਂ ਸਿਮਰਨ, ਸੇਵਾ ਤੇ ਚੰਗੇ ਕਰਮਾਂ ਵਿੱਚ ਲਾਉਣਾ ਹੀ ਜੀਵਨ ਨੂੰ ਸਫਲ ਕਰਨਾ ਹੈ।',
    lifeEn: 'Spending our precious time and health on endless distraction, resentment, or addictive habits is trading a diamond for pebbles. Investing daily moments in learning, kindness, and inner remembrance honors life’s true value.',
    mirrorHi: 'आज हमारे बहुमूल्य समय रूपी हीरे का बड़ा हिस्सा किन तुच्छ चिंताओं और व्यर्थ की तुलना में खर्च हो रहा है?',
    mirrorPb: 'ਅੱਜ ਸਾਡੇ ਅਮੋਲਕ ਸਮੇਂ ਰੂਪੀ ਹੀਰੇ ਦਾ ਵੱਡਾ ਹਿੱਸਾ ਕਿਹੜੀਆਂ ਬੇਕਾਰ ਚਿੰਤਾਵਾਂ ਵਿੱਚ ਖਰਚ ਹੋ ਰਿਹਾ ਹੈ?',
    mirrorEn: 'What trivial distractions are quietly stealing the priceless diamond of our daily attention?',
    esotericHi: '• "मानुष जन्म / हीरा": दुर्लभ आत्म-चेतना का अवसर, जहाँ जीवात्मा काल के पाश को काटकर अमर पद पा सकती है।',
    esotericPb: '• "ਮਨੁੱਖਾ ਜਨਮ / ਹੀਰਾ": ਦੁਰਲੱਭ ਆਤਮ-ਚੇਤਨਾ ਦਾ ਅਵਸਰ, ਜਿੱਥੇ ਜੀਵ ਕਾਲ ਦੇ ਬੰਧਨ ਕੱਟ ਕੇ ਅਮਰਲੋਕ ਪਾ ਸਕਦਾ ਹੈ।',
    esotericEn: '• "Human Birth / Diamond": The rare conscious opportunity to awaken beyond karma and illusion.',
  },
  {
    id: 'deepak-patanga',
    pattern: /दीपक|पतंग|बाती|तेल|दिया|अँधियारा|उजियारा|ज्योति|रोशनी|ਦੀਪਕ|ਪਤੰਗ|ਜੋਤ/,
    essenceHi: 'दीपक और पतंगे अथवा बाती-तेल के बिंब से सतगुरु साहेब दो सत्य दिखाते हैं: या तो मोहित जीव माया की चमक में जलता है, या प्रेम-विवेक का दीपक हृदय में जलाकर जन्मों का अज्ञान-अंधकार मिटा देता है।',
    essencePb: 'ਦੀਵੇ ਤੇ ਪਤੰਗੇ ਦੇ ਪ੍ਰਤੀਕ ਰਾਹੀਂ ਸਤਗੁਰੂ ਸਾਹੇਬ ਦੱਸਦੇ ਹਨ ਕਿ ਮੋਹ ਦੀ ਚਮਕ ਵਿੱਚ ਸੜਨ ਦੀ ਬਜਾਏ ਗਿਆਨ ਤੇ ਪ੍ਰੇਮ ਦਾ ਦੀਵਾ ਹਿਰਦੇ ਵਿੱਚ ਜਗਾ ਕੇ ਅਗਿਆਨ ਦਾ ਹਨੇਰਾ ਮਿਟਾਉਣਾ ਚਾਹੀਦਾ ਹੈ।',
    essenceEn: 'Through lamp, wick, and moth imagery, Satguru Saheb contrasts blind infatuation with the inner lamp of Wisdom that dissolves lifetimes of darkness.',
    lifeHi: 'जैसे पतंगा चमकीली लौ के आकर्षण में बिना सोचे कूद पड़ता है, वैसे ही हम क्षणिक क्रोध, लोभ या दिखावे की चमक में फँसकर नुकसान उठाते हैं। यदि हम हर कदम उठाने से पहले विवेक का छोटा-सा दीपक जलाकर परिणाम सोच लें, तो बड़े-बड़े संकट स्वतः टल जाते हैं।',
    lifePb: 'ਜਿਵੇਂ ਪਤੰਗਾ ਝੂਠੀ ਚਮਕ ਪਿੱਛੇ ਬਿਨਾਂ ਸੋਚੇ ਸੜ ਜਾਂਦਾ ਹੈ, ਤਿਵੇਂ ਅਸੀਂ ਛੋਟੇ ਲਾਲਚ ਜਾਂ ਗੁੱਸੇ ਵਿੱਚ ਨੁਕਸਾਨ ਕਰ ਬੈਠਦੇ ਹਾਂ। ਹਰ ਕਦਮ ਤੋਂ ਪਹਿਲਾਂ ਵਿਵੇਕ ਦਾ ਦੀਵਾ ਜਗਾ ਕੇ ਸੋਚਣਾ ਵੱਡੇ ਦੁੱਖਾਂ ਤੋਂ ਬਚਾ ਲੈਂਦਾ ਹੈ।',
    lifeEn: 'Just as a moth dives blindly into blinding glare, impulsive anger or temptation pulls us into regret. Pausing to light the small lamp of foresight before acting prevents needless storms.',
    mirrorHi: 'किस बाहरी चकाचौंध या आवेग के पीछे हम बिना परिणाम सोचे पतंगे की तरह खिंचते जा रहे हैं?',
    mirrorPb: 'ਕਿਹੜੀ ਬਾਹਰਲੀ ਚਮਕ ਪਿੱਛੇ ਅਸੀਂ ਬਿਨਾਂ ਨਤੀਜਾ ਸੋਚੇ ਪਤੰਗੇ ਵਾਂਗ ਖਿੱਚੇ ਜਾ ਰਹੇ ਹਾਂ?',
    mirrorEn: 'Which glittering distraction or impulse is tempting us to act without foresight today?',
    esotericHi: '• "दीपक / ज्योति": हृदय-गगन में सतगुरु-शब्द से प्रज्वलित दिव्य ज्ञान-प्रकाश जो मोह-अंधकार का नाश करता है।',
    esotericPb: '• "ਦੀਪਕ / ਜੋਤ": ਹਿਰਦੇ ਵਿੱਚ ਸਤਗੁਰੂ-ਸ਼ਬਦ ਨਾਲ ਜਗਦੀ ਗਿਆਨ-ਰੌਸ਼ਨੀ ਜੋ ਭਰਮ ਦਾ ਹਨੇਰਾ ਮਿਟਾਉਂਦੀ ਹੈ।',
    esotericEn: '• "Lamp / Flame": Awakened Word-light dispelling inner delusion within the heart.',
  },
  {
    id: 'maya-thagini',
    pattern: /माया|ठगिनी|मिठास|मक्खी|तृष्णा|लोभ|कंचन|दाम|कामिनी|गुड़|ਮਾਇਆ|ਠਗਿਨੀ|ਤ੍ਰਿਸ਼ਨਾ|ਲੋਭ/,
    essenceHi: 'माया को मीठी ठगिनी या गुड़ में फँसती मक्खी के समान बताकर सतगुरु कबीर साहेब चेताते हैं कि अनियंत्रित लालच प्रारंभ में मधुर लगता है, पर अंत में आत्मिक स्वतंत्रता के पंख जकड़ लेता है।',
    essencePb: 'ਮਾਇਆ ਨੂੰ ਮਿੱਠੀ ਠੱਗਣੀ ਜਾਂ ਗੁੜ ਵਿੱਚ ਫਸੀ ਮੱਖੀ ਵਾਂਗ ਦੱਸ ਕੇ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਚੇਤਾਵਨੀ ਦਿੰਦੇ ਹਨ ਕਿ ਬੇਕਾਬੂ ਲਾਲਚ ਸ਼ੁਰੂ ਵਿੱਚ ਮਿੱਠਾ ਲੱਗਦਾ ਹੈ, ਪਰ ਅੰਤ ਵਿੱਚ ਮਨ ਦੀ ਆਜ਼ਾਦੀ ਬੰਨ੍ਹ ਲੈਂਦਾ ਹੈ।',
    essenceEn: 'Depicting Maya as a honey-coated snare trapping the greedy fly, Satguru Kabir Saheb cautions that unchecked craving tastes sweet at first but glues down the wings of freedom.',
    lifeHi: 'आज के बाज़ार और विज्ञापन हमें लगातार अहसास कराते हैं कि "अभी और चाहिए", वरना हम अधूरे हैं। आवश्यकता और लालसा के बीच स्पष्ट लकीर खींचकर संतोष अपनाते ही आधी चिंता गायब हो जाती है और घर में सादगी व सुकून लौट आता है।',
    lifePb: 'ਅੱਜ ਦਾ ਦਿਖਾਵਾ ਸਾਨੂੰ ਹਮੇਸ਼ਾ ਕਹਿੰਦਾ ਹੈ ਕਿ "ਹੋਰ ਚਾਹੀਦਾ ਹੈ"। ਲੋੜ ਅਤੇ ਲਾਲਚ ਵਿਚਕਾਰ ਲਕੀਰ ਖਿੱਚ ਕੇ ਸੰਤੋਖ ਅਪਣਾਉਂਦਿਆਂ ਹੀ ਅੱਧੀ ਚਿੰਤਾ ਮੁੱਕ ਜਾਂਦੀ ਹੈ।',
    lifeEn: 'Modern noise constantly tells us "you need more." The moment we draw a clean boundary between genuine needs and restless greed, half of daily anxiety evaporates.',
    mirrorHi: 'कौन-सी अतिरिक्त चाह या तुलना आज हमारे संतोष को चुराकर हमें भीतर से बेचैन बना रही है?',
    mirrorPb: 'ਕਿਹੜੀ ਵਾਧੂ ਚਾਹ ਜਾਂ ਤੁਲਨਾ ਅੱਜ ਸਾਡੇ ਸੰਤੋਖ ਨੂੰ ਚੁਰਾ ਕੇ ਸਾਨੂੰ ਬੇਚੈਨ ਕਰ ਰਹੀ ਹੈ?',
    mirrorEn: 'Which unnecessary craving or comparison is stealing our peace and contentment right now?',
    esotericHi: '• "माया / गुड़": इंद्रिय-आसक्ति और "मेरा-तेरा" का वह मीठा बंधन जो सुरति को ऊर्ध्व गति से रोकता है।',
    esotericPb: '• "ਮਾਇਆ / ਗੁੜ": ਇੰਦਰੀਆਂ ਦਾ ਮੋਹ ਤੇ ਲਾਲਚ ਦਾ ਉਹ ਬੰਧਨ ਜੋ ਸੁਰਤ ਨੂੰ ਉੱਪਰ ਉੱਠਣ ਤੋਂ ਰੋਕਦਾ ਹੈ।',
    esotericEn: '• "Maya / Sweet Snare": Sensory attachment binding awareness down instead of letting Surat rise.',
  },
  {
    id: 'taruwar-sarwar',
    pattern: /तरुवर|वृक्ष|सरवर|तालाब|परोपकार|परमारथ|फल|छाया|मेह|बादल|नदी|ਪਾਣੀ|ਰੁੱਖ|ਸਰੋਵਰ|ਪਰਉਪਕਾਰ/,
    essenceHi: 'फलदार वृक्ष और निर्मल सरोवर के उदाहरण से सतगुरु साहेब समझाते हैं कि प्रकृति की हर श्रेष्ठ वस्तु स्वयं नहीं खाती, बल्कि दूसरों की प्यास बुझाने और छाया देने में ही अपना जीवन सार्थक करती है।',
    essencePb: 'ਫਲਦਾਰ ਰੁੱਖ ਅਤੇ ਨਿਰਮਲ ਸਰੋਵਰ ਦੀ ਮਿਸਾਲ ਰਾਹੀਂ ਸਤਗੁਰੂ ਸਾਹੇਬ ਸਮਝਾਉਂਦੇ ਹਨ ਕਿ ਕੁਦਰਤ ਦੀ ਹਰ ਉੱਤਮ ਚੀਜ਼ ਦੂਜਿਆਂ ਦੀ ਪਿਆਸ ਬੁਝਾਉਣ ਤੇ ਛਾਂ ਦੇਣ ਵਿੱਚ ਹੀ ਆਪਣਾ ਜੀਵਨ ਸਫਲ ਕਰਦੀ ਹੈ।',
    essenceEn: 'Pointing to fruit trees and tranquil lakes that never consume their own yield, Satguru Saheb teaches that true nobility expresses itself in selfless service to others.',
    lifeHi: 'छोटा बच्चा अपने खिलौने या भोजन बाँटकर खुश होता है और बड़ा व्यक्ति अपना अनुभव, समय व सहयोग देकर—जिस घर या समाज में "केवल हमारा स्वार्थ" नहीं बल्कि "सबका भला" केंद्र में रहता है, वहाँ तनाव की जगह आशीर्वाद फलता है। आज किसी एक व्यक्ति या बेज़ुबान जीव की निस्वार्थ मदद करें।',
    lifePb: 'ਜਿਸ ਘਰ ਜਾਂ ਸਮਾਜ ਵਿੱਚ "ਕੇਵਲ ਮੇਰਾ ਸਵਾਰਥ" ਨਹੀਂ ਸਗੋਂ "ਸਭ ਦਾ ਭਲਾ" ਕੇਂਦਰ ਵਿੱਚ ਹੁੰਦਾ ਹੈ, ਉੱਥੇ ਆਨੰਦ ਵਸਦਾ ਹੈ। ਅੱਜ ਕਿਸੇ ਲੋੜਵੰਦ ਜਾਂ ਬੇਜ਼ੁਬਾਨ ਜੀਵ ਦੀ ਨਿਸ਼ਕਾਮ ਮਦਦ ਜ਼ਰੂਰ ਕਰੀਏ।',
    lifeEn: 'Whether a child sharing willingly or an elder offering wisdom and care, homes thrive when "the good of all" replaces narrow selfishness. Let us perform one quiet act of selfless kindness today.',
    mirrorHi: 'आज के दिन हमने केवल अपने लाभ से ऊपर उठकर किस प्राणी या व्यक्ति का बोझ हल्का करने के लिए हाथ बढ़ाया?',
    mirrorPb: 'ਅੱਜ ਅਸੀਂ ਆਪਣੇ ਸਵਾਰਥ ਤੋਂ ਉੱਪਰ ਉੱਠ ਕੇ ਕਿਸ ਵਿਅਕਤੀ ਜਾਂ ਜੀਵ ਦਾ ਦੁੱਖ ਵੰਡਾਇਆ?',
    mirrorEn: 'Today, how did we step beyond self-interest to lighten someone else’s load?',
    esotericHi: '• "तरुवर / परमारथ": स्वार्थ-विसर्जन की वह अवस्था जहाँ साधक सर्वत्र एक ही चैतन्य का दर्शन कर सेवाभाव से ओतप्रोत रहता है।',
    esotericPb: '• "ਤਰੁਵਰ / ਪਰਮਾਰਥ": ਸਵਾਰਥ ਤਿਆਗ ਕੇ ਸਭ ਵਿੱਚ ਇੱਕੋ ਪ੍ਰਭੂ ਵੇਖਦਿਆਂ ਸੇਵਾ-ਭਾਵ ਵਿੱਚ ਜੀਣਾ।',
    esotericEn: '• "Fruit Tree / Altruism": Dissolving selfishness to behold and serve the One Spirit in all beings.',
  },
  {
    id: 'samundar-moti-boond',
    pattern: /समंद|समुद्र|सागर|सीप|मोती|बूंद|बून्द|हंसा|मानसरोवर|मुक्ता|ਸਮੁੰਦਰ|ਮੋਤੀ|ਬੂੰਦ|ਹੰਸਾ/,
    essenceHi: 'समुद्र में गहराई से मोती खोजने अथवा बूँद के सागर में समाने के बिंब से सतगुरु कबीर साहेब संकेत करते हैं कि उथली चर्चा छोड़कर अंतःकरण की गहराई में उतरने पर ही वास्तविक बोध-रत्न मिलता है।',
    essencePb: 'ਸਮੁੰਦਰ ਦੀ ਡੂੰਘਾਈ ਵਿੱਚੋਂ ਮੋਤੀ ਲੱਭਣ ਜਾਂ ਬੂੰਦ ਦੇ ਸਾਗਰ ਵਿੱਚ ਸਮਾਉਣ ਦੇ ਪ੍ਰਤੀਕ ਰਾਹੀਂ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦੱਸਦੇ ਹਨ ਕਿ ਉਤਲੀਆਂ ਗੱਲਾਂ ਛੱਡ ਕੇ ਅੰਦਰਲੀ ਡੂੰਘਾਈ ਵਿੱਚ ਉਤਰਨ ਤੇ ਹੀ ਸੱਚਾ ਗਿਆਨ-ਮੋਤੀ ਮਿਲਦਾ ਹੈ।',
    essenceEn: 'With the ocean diver finding pearls and the drop merging into the sea, Satguru Kabir Saheb shows that depth—not surface skimming—yields priceless realization.',
    lifeHi: 'पढ़ाई हो, संगीत हो या ध्यान—ऊपर-ऊपर से जल्दबाज़ी करने से अधूरा परिणाम मिलता है, पर शांत एकाग्रता से गहराई में उतरने पर अद्भुत निपुणता और आनंद प्रकट होता है। जब हमारा छोटा अहंकार ("बूँद") सेवा और सत्य के विशाल भाव ("सागर") में विलीन होता है, तब डर मिट जाता है।',
    lifePb: 'ਪੜ੍ਹਾਈ ਹੋਵੇ, ਕੰਮ ਹੋਵੇ ਜਾਂ ਭਗਤੀ—ਉੱਪਰੋਂ ਕਾਹਲੀ ਕਰਨ ਨਾਲ ਸਫਲਤਾ ਨਹੀਂ ਮਿਲਦੀ, ਪਰ ਸ਼ਾਂਤ ਇਕਾਗਰਤਾ ਨਾਲ ਡੂੰਘਾਈ ਵਿੱਚ ਜਾਣ ਤੇ ਅਦਭੁਤ ਆਨੰਦ ਮਿਲਦਾ ਹੈ।',
    lifeEn: 'In study, craft, or meditation, rushing across the surface brings only fragments; patient focus unlocks mastery. When our small ego ("the drop") surrenders into universal truth ("the ocean"), anxiety dissolves.',
    mirrorHi: 'क्या हम हर कार्य व साधना को केवल ऊपर-ऊपर से निपटा रहे हैं, या उसमें गहराई और एकाग्रता के साथ उतरने का साहस रख रहे हैं?',
    mirrorPb: 'ਕੀ ਅਸੀਂ ਹਰ ਕੰਮ ਤੇ ਸਾਧਨਾ ਨੂੰ ਕੇਵਲ ਉੱਪਰੋਂ-ਉੱਪਰੋਂ ਨਿਬੇੜ ਰਹੇ ਹਾਂ, ਜਾਂ ਡੂੰਘੀ ਇਕਾਗਰਤਾ ਨਾਲ ਕਰ ਰਹੇ ਹਾਂ?',
    mirrorEn: 'Are we skimming life on the surface in a hurry, or diving deep with wholehearted focus?',
    esotericHi: '• "बूंद-सागर / मोती": जीवात्मा (सुरति) का अपने परम स्रोत सतपुरुष-सिंधु में विलय और सार-तत्त्व की प्राप्ति।',
    esotericPb: '• "ਬੂੰਦ-ਸਾਗਰ / ਮੋਤੀ": ਸੁਰਤ ਦਾ ਆਪਣੇ ਮੂਲ ਸਰੋਤ ਸਤਪੁਰੁਸ਼ ਸਾਗਰ ਵਿੱਚ ਸਮਾਉਣਾ ਤੇ ਨਾਮ-ਰਤਨ ਪਾਉਣਾ।',
    esotericEn: '• "Drop & Ocean / Pearl": Surat diving past sensory ripples to merge into the Infinite Source.',
  },
  {
    id: 'naiya-khewat',
    pattern: /नैया|नाव|खेवट|भवसागर|पार|मँझधार|लहर|तैरा|ਬੇੜੀ|ਮਲਾਹ|ਭਵਸਾਗਰ/,
    essenceHi: 'जीवन रूपी नैया और भवसागर की लहरों के रूपक द्वारा सतगुरु साहेब स्पष्ट करते हैं कि अहंकार या अंधी दौड़ के सहारे कोई पार नहीं उतरता—सच्चा विवेक और सतगुरु का शब्द ही सुरक्षित खेवनहार है।',
    essencePb: 'ਜੀਵਨ ਰੂਪੀ ਬੇੜੀ ਅਤੇ ਭਵਸਾਗਰ ਦੀਆਂ ਲਹਿਰਾਂ ਦੀ ਮਿਸਾਲ ਰਾਹੀਂ ਸਤਗੁਰੂ ਸਾਹੇਬ ਦੱਸਦੇ ਹਨ ਕਿ ਹੰਕਾਰ ਨਾਲ ਕੋਈ ਪਾਰ ਨਹੀਂ ਲੱਗਦਾ—ਸੱਚਾ ਵਿਵੇਕ ਤੇ ਸਤਗੁਰੂ ਦਾ ਸ਼ਬਦ ਹੀ ਸੁਰੱਖਿਅਤ ਮਲਾਹ ਹੈ।',
    essenceEn: 'Using a boat navigating turbulent waves, Satguru Saheb reveals that arrogance cannot steer us safely—living wisdom and the Satguru’s Word are the true helmsman.',
    lifeHi: 'अचानक कोई कठिनाई आए—जैसे परीक्षा का डर, परिवार की चिंता या आर्थिक अनिश्चितता—तो घबराया हुआ मन और गलतियाँ करता है। पर जब हम सत्य, धैर्य और सतगुरु पर विश्वास को पतवार बना लेते हैं, तो बड़ी से बड़ी लहर भी हमारी नाव डुबो नहीं पाती।',
    lifePb: 'ਜਦੋਂ ਅਚਾਨਕ ਕੋਈ ਮੁਸ਼ਕਲ ਆਵੇ ਤਾਂ ਘਬਰਾਇਆ ਮਨ ਹੋਰ ਗਲਤੀਆਂ ਕਰਦਾ ਹੈ। ਪਰ ਜਦੋਂ ਅਸੀਂ ਸੱਚ, ਧੀਰਜ ਅਤੇ ਸਤਗੁਰੂ ਤੇ ਭਰੋਸੇ ਨੂੰ ਚੱਪੂ ਬਣਾ ਲੈਂਦੇ ਹਾਂ, ਤਾਂ ਵੱਡੀ ਤੋਂ ਵੱਡੀ ਲਹਿਰ ਵੀ ਬੇੜੀ ਨੂੰ ਡੋਬ ਨਹੀਂ ਸਕਦੀ।',
    lifeEn: 'When sudden storms hit—health scares, exams, or family stress—panic wrecks the boat. Holding fast to truthfulness, patience, and trust in Satyanaam keeps our vessel steady through any wave.',
    mirrorHi: 'जीवन के कठिन थपेड़ों के बीच हम घबराहट को अपनी पतवार बना रहे हैं या शांत विवेक और सत्यनाम को?',
    mirrorPb: 'ਔਖੀਆਂ ਘੜੀਆਂ ਵਿੱਚ ਅਸੀਂ ਘਬਰਾਹਟ ਨੂੰ ਆਪਣਾ ਆਗੂ ਬਣਾ ਰਹੇ ਹਾਂ ਜਾਂ ਸ਼ਾਂਤ ਵਿਵੇਕ ਤੇ ਸਤਯਨਾਮ ਨੂੰ?',
    mirrorEn: 'In stormy moments, do we hand the rudder to panic or to calm, faithful awareness?',
    esotericHi: '• "नैया / खेवट": जीवन-चेतना की नौका और सतगुरु-शब्द रूपी नाविक जो संसार-सागर से पार लगाता है।',
    esotericPb: '• "ਬੇੜੀ / ਖੇਵਟ": ਜੀਵਨ-ਚੇਤਨਾ ਦੀ ਬੇੜੀ ਤੇ ਸਤਗੁਰੂ-ਸ਼ਬਦ ਰੂਪੀ ਮਲਾਹ ਜੋ ਭਵਸਾਗਰ ਤੋਂ ਪਾਰ ਲਾਉਂਦਾ ਹੈ।',
    esotericEn: '• "Boat / Ferryman": Human consciousness guided safely across time’s currents by the Guru’s Word.',
  },
  {
    id: 'soop-chandan',
    pattern: /सूप|सार|थोथा|चंदन|भुजंग|विष|संगत|संगति|कुसंग|साध|साधु|ਛੱਜ|ਚੰਦਨ|ਸੰਗਤ|ਸਾਧੂ/,
    essenceHi: 'सूप (अनाज-भूसा अलग करना) अथवा चंदन-वृक्ष के बिंब से सतगुरु कबीर साहेब दिखाते हैं कि सच्चा विवेकी हर परिस्थिति से केवल सार ग्रहण करता है और कुसंग के विष से अपनी पवित्रता बचाए रखता है।',
    essencePb: 'ਛੱਜ (ਦਾਣੇ ਰੱਖ ਕੇ ਫੋਕ ਉਡਾਉਣਾ) ਜਾਂ ਚੰਦਨ ਦੇ ਰੁੱਖ ਦੀ ਮਿਸਾਲ ਰਾਹੀਂ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦੱਸਦੇ ਹਨ ਕਿ ਵਿਵੇਕੀ ਮਨੁੱਖ ਹਰ ਹਾਲਾਤ ਵਿੱਚੋਂ ਚੰਗਾ ਸਾਰ ਚੁਣਦਾ ਹੈ ਅਤੇ ਕੁਸੰਗਤ ਦੇ ਜ਼ਹਿਰ ਤੋਂ ਬਚਿਆ ਰਹਿੰਦਾ ਹੈ।',
    essenceEn: 'With the winnowing basket keeping grain over chaff and sandalwood keeping cool despite serpents, Satguru Kabir Saheb extols wise discernment and serene character.',
    lifeHi: 'आज के दौर में हमारे कानों और आँखों के सामने अच्छी और बुरी दोनों तरह की बातें आती हैं—मित्रों में भी और इंटरनेट पर भी। सूप की तरह नकारात्मक अफवाह, कड़वाहट और ईर्ष्या को उड़ाकर केवल सत्य व सद्भाव को हृदय में रखना हमें सदा शांत और सकारात्मक बनाए रखता है।',
    lifePb: 'ਅੱਜ ਸਾਡੇ ਸਾਹਮਣੇ ਚੰਗੀਆਂ ਤੇ ਮਾੜੀਆਂ ਦੋਵੇਂ ਗੱਲਾਂ ਆਉਂਦੀਆਂ ਹਨ। ਛੱਜ ਵਾਂਗ ਨਿੰਦਾ ਤੇ ਈਰਖਾ ਨੂੰ ਉਡਾ ਕੇ ਕੇਵਲ ਸੱਚ ਤੇ ਸਦਭਾਵਨਾ ਨੂੰ ਰੱਖਣਾ ਹੀ ਮਨ ਨੂੰ ਸ਼ਾਂਤ ਰੱਖਦਾ ਹੈ।',
    lifeEn: 'Every day brings both wisdom and toxic gossip to our screens and circles. Like a winnowing fan discarding chaff, filtering out cynicism while preserving what uplifts protects our peace.',
    mirrorHi: 'आज हमने किन विचारों, संगति या चर्चाओं को अपने मन के आँगन में जगह दी—क्या वे हमारी करुणा बढ़ा रहे हैं या कड़वाहट?',
    mirrorPb: 'ਅੱਜ ਅਸੀਂ ਕਿਹੜੇ ਵਿਚਾਰਾਂ ਤੇ ਸੰਗਤ ਨੂੰ ਆਪਣੇ ਮਨ ਵਿੱਚ ਥਾਂ ਦਿੱਤੀ—ਕੀ ਉਹ ਪਿਆਰ ਵਧਾ ਰਹੇ ਹਨ ਜਾਂ ਕੜਵਾਹਟ?',
    mirrorEn: 'What company and thoughts did we invite into our mental home today—and did they leave us calmer or sharper?',
    esotericHi: '• "सूप / चंदन": असत् से सत् को अलग करने वाला हंस-विवेक और कुवृत्तियों के बीच भी अक्षुण्ण रहने वाली शांति।',
    esotericPb: '• "ਛੱਜ / ਚੰਦਨ": ਝੂਠ ਵਿੱਚੋਂ ਸੱਚ ਨੂੰ ਵੱਖ ਕਰਨ ਵਾਲਾ ਹੰਸ-ਵਿਵੇਕ ਤੇ ਬੁਰਾਈਆਂ ਵਿੱਚ ਰਹਿੰਦਿਆਂ ਵੀ ਅਡੋਲ ਰਹਿਣ ਵਾਲੀ ਸ਼ਾਂਤੀ।',
    esotericEn: '• "Winnow / Sandalwood": Discerning truth from noise and remaining uncorrupted amid negativity.',
  },
  {
    id: 'kaal-aaj',
    pattern: /काल करे|आज कर|पल में|परलय|मरण|मरना|चबीना|चैत|चेत|बेरा|ਅੱਜ ਕਰ|ਕਾਲ|ਮੌਤ|ਚੇਤ/,
    essenceHi: 'समय के प्रबल वेग और क्षणभंगुर जीवन की चेतावनी देकर सतगुरु कबीर साहेब आलस्य और टालमटोल की जड़ काटते हैं—जो शुभ कार्य और सुमिरन करना है, उसका श्रेष्ठ मुहूर्त अभी इसी क्षण है।',
    essencePb: 'ਸਮੇਂ ਦੀ ਤੇਜ਼ ਗਤੀ ਤੇ ਨਾਸ਼ਵਾਨ ਜੀਵਨ ਦੀ ਚੇਤਾਵਨੀ ਦੇ ਕੇ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਆਲਸ ਤੇ ਟਾਲਮਟੋਲ ਦੀ ਜੜ੍ਹ ਕੱਟਦੇ ਹਨ—ਜੋ ਨੇਕ ਕੰਮ ਤੇ ਸਿਮਰਨ ਕਰਨਾ ਹੈ, ਉਸਦਾ ਸਹੀ ਸਮਾਂ ਹੁਣੇ ਹੀ ਹੈ।',
    essenceEn: 'Reminding us how swiftly time rushes forward, Satguru Kabir Saheb cuts through procrastination—every noble action, kindness, and remembrance belongs to this very moment.',
    lifeHi: 'हम अक्सर क्षमा माँगना, अच्छा काम शुरू करना, माता-पिता को समय देना या ध्यान लगाना "कल" पर टालते हैं। पर जीवन में केवल आज का क्षण ही वास्तव में हमारे हाथ में है। आज का एक नेक कदम अभी उठा लेना टालमटोल की सारी थकान मिटा देता है।',
    lifePb: 'ਅਸੀਂ ਅਕਸਰ ਚੰਗੇ ਕੰਮ, ਪੜ੍ਹਾਈ, ਮਾਫ਼ੀ ਜਾਂ ਸਿਮਰਨ "ਕੱਲ੍ਹ" ਉੱਤੇ ਟਾਲਦੇ ਹਾਂ, ਪਰ ਸਾਡੇ ਹੱਥ ਵਿੱਚ ਕੇਵਲ ਅੱਜ ਦਾ ਪਲ ਹੈ। ਅੱਜ ਦਾ ਇੱਕ ਨੇਕ ਕਦਮ ਹੁਣੇ ਚੁੱਕਣਾ ਸਾਰੀ ਸੁਸਤੀ ਮਿਟਾ ਦਿੰਦਾ ਹੈ।',
    lifeEn: 'We postpone calling elders, apologizing, studying earnestly, or meditating until "tomorrow." Yet only this present breath truly belongs to us. Taking one sincere step now breaks the spell of delay.',
    mirrorHi: 'ऐसा कौन-सा सही कर्तव्य, क्षमा या साधना-संकल्प है जिसे हम "कल" के बहाने आज फिर टाल रहे हैं?',
    mirrorPb: 'ਕਿਹੜਾ ਸਹੀ ਫ਼ਰਜ਼ ਜਾਂ ਚੰਗਾ ਸੰਕਲਪ ਹੈ ਜਿਸ ਨੂੰ ਅਸੀਂ "ਕੱਲ੍ਹ" ਦੇ ਬਹਾਨੇ ਅੱਜ ਫਿਰ ਟਾਲ ਰਹੇ ਹਾਂ?',
    mirrorEn: 'What overdue kindness, duty, or inner practice are we still postponing to an imaginary "tomorrow"?',
    esotericHi: '• "काल / आज": मृत्यु और समय का बोध जो सुरति को "वर्तमान क्षण" में जाग्रत कर सत्यनाम में स्थिर कर देता है।',
    esotericPb: '• "ਕਾਲ / ਅੱਜ": ਸਮੇਂ ਦੀ ਸਮਝ ਜੋ ਸੁਰਤ ਨੂੰ "ਵਰਤਮਾਨ ਪਲ" ਵਿੱਚ ਜਗਾ ਕੇ ਸਤਯਨਾਮ ਨਾਲ ਜੋੜਦੀ ਹੈ।',
    esotericEn: '• "Kaal / Today": Awakening urgency so awareness anchors in the living Now rather than drifting.',
  },
  {
    id: 'saanch-paakhand',
    pattern: /साँच|सांच|झूठ|पाखंड|पोथी|तीरथ|मथुरा|काशी|माला|तिलक|कथनी|करनी|ਸੱਚ|ਝੂਠ|ਪਾਖੰਡ|ਕਥਨੀ|ਕਰਨੀ/,
    essenceHi: 'बाहरी आडंबर, झूठ और केवल कथनी-मात्र के धर्म पर प्रहार कर सतगुरु साहेब उद्घोष करते हैं कि जहाँ मन, वचन और कर्म की पारदर्शी सच्चाई है, वहीं स्वयं परमात्मा का प्रत्यक्ष वास होता है।',
    essencePb: 'ਬਾਹਰੀ ਦਿਖਾਵੇ ਤੇ ਕੇਵਲ ਗੱਲਾਂ ਦੇ ਧਰਮ ਉੱਤੇ ਚੋਟ ਕਰਕੇ ਸਤਗੁਰੂ ਸਾਹੇਬ ਫ਼ਰਮਾਉਂਦੇ ਹਨ ਕਿ ਜਿੱਥੇ ਮਨ, ਬੋਲ ਤੇ ਕਰਮ ਵਿੱਚ ਪਾਰਦਰਸ਼ੀ ਸੱਚਾਈ ਹੈ, ਉੱਥੇ ਹੀ ਪ੍ਰਭੂ ਦਾ ਵਾਸਾ ਹੁੰਦਾ ਹੈ।',
    essenceEn: 'Exposing hollow display and lip-service piety, Satguru Saheb declares that wherever honesty aligns thought, word, and action, the Divine dwells directly.',
    lifeHi: 'दिखावे से लोगों की क्षणिक प्रशंसा तो मिल सकती है, पर अंदर का भय और तनाव केवल सच्चाई से ही मिटता है। परीक्षा में ईमानदारी हो, व्यापार में सच्चा व्यवहार हो या संबंधों में पारदर्शिता—सत्य पर टिकने वाला व्यक्ति सिर ऊँचा रखकर निर्भय सोता है।',
    lifePb: 'ਦਿਖਾਵੇ ਨਾਲ ਪਲ ਭਰ ਦੀ ਵਾਹ-ਵਾਹ ਤਾਂ ਮਿਲ ਸਕਦੀ ਹੈ, ਪਰ ਅੰਦਰਲਾ ਡਰ ਕੇਵਲ ਸੱਚਾਈ ਨਾਲ ਹੀ ਮਿਟਦਾ ਹੈ। ਪੜ੍ਹਾਈ, ਵਪਾਰ ਜਾਂ ਰਿਸ਼ਤਿਆਂ ਵਿੱਚ ਸੱਚਾ ਰਹਿਣ ਵਾਲਾ ਮਨੁੱਖ ਸਦਾ ਨਿਰਭੈ ਰਹਿੰਦਾ ਹੈ।',
    lifeEn: 'Performances earn fleeting applause, yet only integrity brings fearless peace. Whether in schoolwork, business, or family promises, honesty lets us sleep without anxiety.',
    mirrorHi: 'हमारी बातों के आदर्श और अकेले में हमारे वास्तविक आचरण के बीच आज कहाँ अंतर दिखाई दे रहा है?',
    mirrorPb: 'ਸਾਡੀਆਂ ਵੱਡੀਆਂ ਗੱਲਾਂ ਤੇ ਇਕਾਂਤ ਵਿੱਚ ਸਾਡੇ ਅਸਲੀ ਵਿਹਾਰ ਵਿਚਕਾਰ ਅੱਜ ਕਿੱਥੇ ਫ਼ਰਕ ਦਿਸ ਰਿਹਾ ਹੈ?',
    mirrorEn: 'Where do our private habits today still fall short of the ideals we speak aloud?',
    esotericHi: '• "साँच / करनी": वह निर्मल आंतरिक पारदर्शिता जिसके बिना कोई भी बाहरी जप, माला या वेश फलित नहीं होता।',
    esotericPb: '• "ਸਾਂਚ / ਕਰਨੀ": ਉਹ ਨਿਰਮਲ ਅੰਦਰੂਨੀ ਸੱਚਾਈ ਜਿਸ ਤੋਂ ਬਿਨਾਂ ਕੋਈ ਬਾਹਰੀ ਭੇਖ ਜਾਂ ਰਸਮ ਸਫਲ ਨਹੀਂ ਹੁੰਦੀ।',
    esotericEn: '• "Saanch / Karni": Transparent inner truthfulness—the true soil where spiritual grace takes root.',
  },
  {
    id: 'sumiran-surat-shabd',
    pattern: /सुमिरन|सिमरन|सत्यनाम|शब्द|सबद|सुरति|निरति|अनहद|अजपा|श्वास|स्वांस|ਧਿਆਨ|ਸਿਮਰਨ|ਸਤਯਨਾਮ|ਸ਼ਬਦ|ਸੁਰਤ/,
    essenceHi: 'अजपा सुमिरन और सुरति-शब्द योग का मर्म खोलते हुए सतगुरु कबीर साहेब बताते हैं कि श्वास-प्रश्वास में "सत्यनाम" की लय जोड़ लेने पर जन्मों के कर्म-संस्कार व भय स्वतः कट जाते हैं।',
    essencePb: 'ਅਜਪਾ ਸਿਮਰਨ ਤੇ ਸੁਰਤ-ਸ਼ਬਦ ਯੋਗ ਦਾ ਭੇਦ ਖੋਲ੍ਹਦਿਆਂ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦੱਸਦੇ ਹਨ ਕਿ ਸੁਆਸ-ਸੁਆਸ ਵਿੱਚ "ਸਤਯਨਾਮ" ਦੀ ਲਗਨ ਜੋੜਨ ਨਾਲ ਜਨਮਾਂ ਦੇ ਭਰਮ ਤੇ ਡਰ ਕੱਟੇ ਜਾਂਦੇ ਹਨ।',
    essenceEn: 'Unveiling Ajapa Simran and Surat-Shabd Yoga, Satguru Kabir Saheb reveals that weaving "Satyanaam" gently into every breath severs ancient anxiety and delusion.',
    lifeHi: 'दिनभर के काम, पढ़ाई और जिम्मेदारियों के बीच मन बिना लंगर वाली नाव की तरह भटकता है। हर एक-दो घंटे पर बस ३० सेकंड रुककर श्वास के साथ भीतर "सत्यनाम" स्मरण कर लेने से मानसिक थकान उतरती है और मन में अद्भुत स्थिरता आ जाती है।',
    lifePb: 'ਦਿਨ ਭਰ ਦੀਆਂ ਜ਼ਿੰਮੇਵਾਰੀਆਂ ਵਿੱਚ ਮਨ ਭਟਕਦਾ ਰਹਿੰਦਾ ਹੈ। ਹਰ ਘੰਟੇ ਬਾਅਦ ਕੁਝ ਪਲ ਰੁਕ ਕੇ ਸੁਆਸ ਨਾਲ "ਸਤਯਨਾਮ" ਸਿਮਰਨ ਕਰਨ ਨਾਲ ਮਾਨਸਿਕ ਥਕਾਵਟ ਉੱਤਰਦੀ ਹੈ ਤੇ ਸਥਿਰਤਾ ਆਉਂਦੀ ਹੈ।',
    lifeEn: 'Between tasks, deadlines, and chores, attention scatters easily. Pausing for thirty quiet seconds every couple of hours to ride the breath with silent Satyanaam resets stress and restores clarity.',
    mirrorHi: 'आज के व्यस्त घंटों में हमने कितनी बार मन को चिंताओं से वापस बुलाकर शांत श्वास और सत्यनाम स्मरण से जोड़ा?',
    mirrorPb: 'ਅੱਜ ਦੇ ਰੁਝੇਵਿਆਂ ਵਿੱਚ ਅਸੀਂ ਕਿੰਨੀ ਵਾਰ ਮਨ ਨੂੰ ਚਿੰਤਾਵਾਂ ਤੋਂ ਮੋੜ ਕੇ ਸੁਆਸਾਂ ਤੇ ਸਤਯਨਾਮ ਨਾਲ ਜੋੜਿਆ?',
    mirrorEn: 'During busy hours today, how often did we gather scattered worry back into calm breath remembrance?',
    esotericHi: '• "सुमिरन / सुरति-शब्द": बाह्य शब्दों से परे श्वास की लय में रमा अनादि सत्यनाम स्पंदन, जो सुरति को दशम द्वार में स्थिर करता है।',
    esotericPb: '• "ਸਿਮਰਨ / ਸੁਰਤ-ਸ਼ਬਦ": ਬਾਹਰੀ ਅੱਖਰਾਂ ਤੋਂ ਪਰ੍ਹੇ ਸੁਆਸਾਂ ਵਿੱਚ ਰਮਿਆ ਅਨਾਦੀ ਸਤਯਨਾਮ, ਜੋ ਸੁਰਤ ਨੂੰ ਦਸਵੇਂ ਦੁਆਰ ਵਿੱਚ ਟਿਕਾਉਂਦਾ ਹੈ।',
    esotericEn: '• "Sumiran / Surat-Shabd": Breath-woven remembrance of Satyanaam lifting consciousness beyond restless thought.',
  },
  {
    id: 'satguru-govind',
    pattern: /सतगुरु|गुरु|सतिगुर|गोविंद|गोविन्द|चेला|निगुरा|सतिगुरु|ਸਤਿਗੁਰੂ|ਗੁਰੂ|ਗੋਵਿੰਦ/,
    essenceHi: 'सतगुरु की अद्वितीय महिमा दर्शाते हुए यह वाणी स्पष्ट करती है कि सत्य का मार्ग स्वयं अपनी अक्ल के अभिमान से नहीं, बल्कि पूर्ण सतगुरु के विवेक-प्रकाश और शरणागति से ही खुलता है।',
    essencePb: 'ਸਤਗੁਰੂ ਦੀ ਅਪਾਰ ਮਹਿਮਾ ਦਰਸਾਉਂਦਿਆਂ ਇਹ ਬਾਣੀ ਸਪੱਸ਼ਟ ਕਰਦੀ ਹੈ ਕਿ ਸੱਚ ਦਾ ਮਾਰਗ ਮਨ ਦੇ ਹੰਕਾਰ ਨਾਲ ਨਹੀਂ, ਸਗੋਂ ਪੂਰਨ ਸਤਗੁਰੂ ਦੀ ਗਿਆਨ-ਜੋਤ ਤੇ ਸ਼ਰਧਾ ਨਾਲ ਹੀ ਖੁੱਲ੍ਹਦਾ ਹੈ।',
    essenceEn: 'Celebrating the liberating guidance of the Satguru, this verse shows that truth opens not through stubborn guesswork, but through humble trust in awakened wisdom.',
    lifeHi: 'अंधेरे कमरे में रखा खजाना भी बिना टॉर्च के नहीं दिखता। जीवन में भी जब हम अपनी जिद छोड़कर माता-पिता, सच्चे शिक्षक और सतगुरु की शिक्षा को आदर से सुनते हैं, तब वर्षों की उलझन कुछ क्षणों में सुलझ जाती है।',
    lifePb: 'ਹਨੇਰੇ ਕਮਰੇ ਵਿੱਚ ਪਿਆ ਖ਼ਜ਼ਾਨਾ ਵੀ ਰੌਸ਼ਨੀ ਤੋਂ ਬਿਨਾਂ ਨਹੀਂ ਦਿਸਦਾ। ਜਦੋਂ ਅਸੀਂ ਆਪਣੀ ਜ਼ਿੱਦ ਛੱਡ ਕੇ ਸਤਗੁਰੂ ਤੇ ਸੱਚੇ ਮਾਰਗਦਰਸ਼ਕਾਂ ਦੀ ਗੱਲ ਨਿਮਰਤਾ ਨਾਲ ਸੁਣਦੇ ਹਾਂ, ਤਾਂ ਔਖੇ ਮਸਲੇ ਸਹਿਜੇ ਹੀ ਹੱਲ ਹੋ ਜਾਂਦੇ ਹਨ।',
    lifeEn: 'Even treasure in a dark room remains invisible without a lamp. Setting aside stubborn pride to heed tested wisdom from teachers, elders, and the Satguru resolves years of confusion.',
    mirrorHi: 'क्या हम निर्णय लेते समय मनमानी जिद को चुनते हैं या सतगुरु के पावन उपदेश और सत्य-विवेक को?',
    mirrorPb: 'ਕੀ ਅਸੀਂ ਫ਼ੈਸਲੇ ਲੈਂਦੇ ਸਮੇਂ ਮਨਮੁਖੀ ਜ਼ਿੱਦ ਨੂੰ ਚੁਣਦੇ ਹਾਂ ਜਾਂ ਸਤਗੁਰੂ ਦੇ ਸੱਚੇ ਉਪਦੇਸ਼ ਨੂੰ?',
    mirrorEn: 'When choosing our next step, do we follow stubborn impulse or timeless spiritual guidance?',
    esotericHi: '• "सतगुरु": अज्ञान-निद्रा को भंग कर जीव के भीतर आत्म-ज्योति प्रज्वलित करने वाला चेतन शब्द-प्रकाश।',
    esotericPb: '• "ਸਤਿਗੁਰੂ": ਅਗਿਆਨ ਦੀ ਨੀਂਦ ਤੋੜ ਕੇ ਅੰਦਰ ਆਤਮ-ਜੋਤ ਜਗਾਉਣ ਵਾਲੀ ਚੇਤਨ ਸ਼ਬਦ-ਰੌਸ਼ਨੀ।',
    esotericEn: '• "Satguru": The living Word-light breaking spiritual slumber and illuminating truth within.',
  },
  {
    id: 'prem-bhakti-sura',
    pattern: /प्रेम|प्रीत|विरह|बिरह|भक्ति|सूरा|शीश|प्रीतम|दुसमन|हृदय|ਪ੍ਰੇਮ|ਬਿਰਹਾ|ਭਗਤੀ|ਸੂਰਾ/,
    essenceHi: 'प्रेम, विरह और आध्यात्मिक शूरवीरता के माध्यम से सतगुरु कबीर साहेब यह सत्य प्रकट करते हैं कि परमात्मा बाहरी सौदेबाजी से नहीं, बल्कि अहंकार-रहित समर्पण और गहरी तड़प से मिलते हैं।',
    essencePb: 'ਪ੍ਰੇਮ, ਬਿਰਹਾ ਅਤੇ ਰੂਹਾਨੀ ਸੂਰਬੀਰਤਾ ਰਾਹੀਂ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਪ੍ਰਗਟ ਕਰਦੇ ਹਨ ਕਿ ਪ੍ਰਭੂ ਬਾਹਰੀ ਸੌਦੇਬਾਜ਼ੀ ਨਾਲ ਨਹੀਂ, ਸਗੋਂ ਹੰਕਾਰ-ਰਹਿਤ ਸਮਰਪਣ ਤੇ ਸੱਚੀ ਲਗਨ ਨਾਲ ਮਿਲਦੇ ਹਨ।',
    essenceEn: 'Through devotion, longing, and spiritual courage, Satguru Kabir Saheb reveals that truth is realized not through bargaining, but through wholehearted, ego-free surrender.',
    lifeHi: 'जहाँ रिश्तों और कर्तव्यों में केवल "हमें क्या मिलेगा" का हिसाब चलता है, वहाँ थकान और शिकायत जन्म लेती है; किंतु जहाँ निस्वार्थ स्नेह और निष्ठा होती है, वहाँ साधारण काम भी आनंद बन जाता है।',
    lifePb: 'ਜਿੱਥੇ ਰਿਸ਼ਤਿਆਂ ਤੇ ਕੰਮਾਂ ਵਿੱਚ ਕੇਵਲ "ਸਾਨੂੰ ਕੀ ਮਿਲੇਗਾ" ਦਾ ਹਿਸਾਬ ਚੱਲਦਾ ਹੈ, ਉੱਥੇ ਸ਼ਿਕਾਇਤ ਰਹਿੰਦੀ ਹੈ; ਪਰ ਜਿੱਥੇ ਨਿਸ਼ਕਾਮ ਪਿਆਰ ਆ ਜਾਵੇ, ਉੱਥੇ ਹਰ ਕੰਮ ਆਨੰਦ ਬਣ ਜਾਂਦਾ ਹੈ।',
    lifeEn: 'Keeping scorecards breeds exhaustion and resentment; wholehearted sincerity turns ordinary duties and relationships into quiet joy.',
    mirrorHi: 'क्या हमारे स्नेह, सेवा और भक्ति में भी अनजाने में स्वार्थ या अपेक्षाओं की शर्तें छिपी हुई हैं?',
    mirrorPb: 'ਕੀ ਸਾਡੇ ਪਿਆਰ, ਸੇਵਾ ਅਤੇ ਭਗਤੀ ਵਿੱਚ ਵੀ ਅਣਜਾਣੇ ਵਿੱਚ ਸਵਾਰਥ ਜਾਂ ਸ਼ਰਤਾਂ ਛੁਪੀਆਂ ਹੋਈਆਂ ਹਨ?',
    mirrorEn: 'Are hidden scorecards or conditions quietly coloring our love and service today?',
    esotericHi: '• "प्रेम / शीश उतारना": देह-अहंकार को अर्पित कर द्वैत से अद्वैत में प्रवेश करने की साधना।',
    esotericPb: '• "ਪ੍ਰੇਮ / ਸੀਸ ਉਤਾਰਨਾ": ਹੰਕਾਰ ਨੂੰ ਅਰਪਣ ਕਰਕੇ ਦਵੈਤ ਤੋਂ ਏਕਤਾ ਵਿੱਚ ਪ੍ਰਵੇਸ਼ ਕਰਨ ਦੀ ਸਾਧਨਾ।',
    esotericEn: '• "Love / Surrendering Ego": Laying down selfish pride to enter undivided union with Truth.',
  },
  {
    id: 'man-markat-ahankar',
    pattern: /मन|मर्कट|चंचल|अहंकार|अभिमान|आपा|मैं|बुरा|खोया|कंप|गरब|ਮਨ|ਹੰਕਾਰ|ਆਪਾ|ਅਭਿਮਾਨ/,
    essenceHi: 'मन की चंचलता और भीतर छिपे अहंकार ("आपा") को सामने लाकर सतगुरु कबीर साहेब दिखाते हैं कि बाहर की दुनिया को सुधारने से पहले अपने ही मन का साक्षी और संयमी बनना आवश्यक है।',
    essencePb: 'ਮਨ ਦੀ ਭਟਕਣਾ ਅਤੇ ਅੰਦਰਲੇ ਹੰਕਾਰ ("ਆਪਾ") ਨੂੰ ਸਾਹਮਣੇ ਲਿਆ ਕੇ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦੱਸਦੇ ਹਨ ਕਿ ਦੁਨੀਆ ਸੁਧਾਰਨ ਤੋਂ ਪਹਿਲਾਂ ਆਪਣੇ ਹੀ ਮਨ ਉੱਤੇ ਕਾਬੂ ਪਾਉਣਾ ਜ਼ਰੂਰੀ ਹੈ।',
    essenceEn: 'Spotlighting the restless mind and hidden ego ("Aapa"), Satguru Kabir Saheb teaches that mastering our own inner reactions comes before fixing the world outside.',
    lifeHi: 'बाहरी घटनाएँ हमेशा हमारे वश में नहीं होतीं, पर छोटी-सी बात पर क्रोधित होकर दिन खराब कर लेना या शांत रहकर समझदारी से उत्तर देना—यह सौ प्रतिशत हमारे मन के हाथ में है। मन के आवेश को पांच क्षण साक्षी होकर देख लेना ही आत्म-विजय है।',
    lifePb: 'ਬਾਹਰਲੇ ਹਾਲਾਤ ਹਮੇਸ਼ਾ ਸਾਡੇ ਵੱਸ ਵਿੱਚ ਨਹੀਂ ਹੁੰਦੇ, ਪਰ ਨਿੱਕੀ ਗੱਲ ਤੇ ਗੁੱਸੇ ਹੋਣਾ ਜਾਂ ਸ਼ਾਂਤੀ ਨਾਲ ਸਿਆਣਪ ਵਰਤਣੀ ਸਾਡੇ ਆਪਣੇ ਹੱਥ ਵਿੱਚ ਹੈ। ਮਨ ਦੇ ਉਬਾਲ ਨੂੰ ਸਾਖੀ ਹੋ ਕੇ ਵੇਖ ਲੈਣਾ ਹੀ ਅਸਲੀ ਜਿੱਤ ਹੈ।',
    lifeEn: 'We cannot control every outer event, yet whether we explode in frustration or respond calmly belongs completely to us. Witnessing an emotional wave pass before reacting hands mastery back to us.',
    mirrorHi: 'आज किन छोटे प्रसंगों में हमारा मन सेवक न रहकर क्रोध, चिंता या अभिमान के रूप में हम पर हावी हुआ?',
    mirrorPb: 'ਅੱਜ ਕਿਹੜੀਆਂ ਨਿੱਕੀਆਂ ਗੱਲਾਂ ਤੇ ਸਾਡਾ ਮਨ ਗੁੱਸੇ, ਚਿੰਤਾ ਜਾਂ ਹੰਕਾਰ ਬਣ ਕੇ ਸਾਡੇ ਉੱਤੇ ਹਾਵੀ ਹੋਇਆ?',
    mirrorEn: 'In which ordinary moment today did irritation, worry, or ego seize the reins of our mind?',
    esotericHi: '• "मन / आपा": बहिर्मुखी संकल्प-विकल्प, जिन्हें शांत कर ध्यान (सुरति) को केंद्रित किया जाता है।',
    esotericPb: '• "ਮਨ / ਆਪਾ": ਬਾਹਰ ਭਟਕਦੇ ਵਿਚਾਰ, ਜਿਨ੍ਹਾਂ ਨੂੰ ਸ਼ਾਂਤ ਕਰਕੇ ਸੁਰਤ ਨੂੰ ਅੰਦਰ ਟਿਕਾਇਆ ਜਾਂਦਾ ਹੈ।',
    esotericEn: '• "Man / Aapa": Outward mental turbulence stilled into centered witness awareness.',
  },
];

function cleanLineSnippet(raw: string): string {
  return (raw || '')
    .replace(/[।॥|]+/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function getCoupletLines(sakhi: Sakhi, language: Language): [string, string] {
  const rawText = (sakhi.text?.[language] || sakhi.text?.hi || '').trim();
  const explicitLines = rawText
    .split(/\r?\n/)
    .map((l) => cleanLineSnippet(l))
    .filter(Boolean);
  if (explicitLines.length >= 2) {
    return [explicitLines[0], explicitLines.slice(1).join(' ')];
  }
  const single = explicitLines[0] || '';
  const dandaSplit = single.split(/[।|]\s*/).filter(Boolean);
  if (dandaSplit.length >= 2) {
    return [cleanLineSnippet(dandaSplit[0]), cleanLineSnippet(dandaSplit.slice(1).join(' '))];
  }
  return [single, ''];
}

function detectThemeAndImagery(sakhi: Sakhi): {
  primaryTheme: ThemeKey;
  matchedInsights: VerseImageryInsight[];
} {
  const wordsBlob = (sakhi.wordMeanings?.hi || [])
    .map((w) => `${w.word} ${w.meaning}`)
    .join(' ');
  const verseBlob = [
    sakhi.text?.hi || '',
    sakhi.text?.pb || '',
    wordsBlob,
    sakhi.bhavarth?.hi || '',
    sakhi.categoryTitle?.hi || '',
    sakhi.category || '',
  ]
    .join(' ')
    .toLowerCase();

  let primaryTheme: ThemeKey = 'mind-control';
  if (
    sakhi.category === 'shabd-ko-ang' ||
    /शब्द को अंग|खोजी|सार शब्द|सत्य शब्द|गहि शब्द|गुरु शब्द|शबद\b/.test(verseBlob)
  ) {
    primaryTheme = 'shabd';
  } else if (/शीतल शब्द|कुटिल|बचन|वचन|वाणी|बानी|रसना|बोल|मीठा|मधुर/.test(verseBlob)) {
    primaryTheme = 'sweet-speech';
  } else if (/प्रीतम तुझहि|दुसमन भी तुझ|अहं|अहंकार|आपा|अभिमान|रोड़ा|बुरा जो देखन/.test(verseBlob)) {
    primaryTheme = 'ego-inner';
  } else if (/सतगुरु|सतिगुर|गुरु|गोविन्द|गोविंद|चेला|निगुरा|चुम्बक/.test(verseBlob)) {
    primaryTheme = 'guru';
  } else if (/सुमिरन|सिमरन|सत्यनाम|सार शब्द|नाम|श्वास|स्वांस|अजपा/.test(verseBlob)) {
    primaryTheme = 'naam';
  } else if (/कस्तूरी|घट|भीतर|सुरति|अनहद|दसम|मानसरोवर|हंस|गगन/.test(verseBlob)) {
    primaryTheme = 'yoga-ghat';
  } else if (/माया|तृष्णा|लोभ|लालच|कंचन|दाम|ठगिनी|मोह/.test(verseBlob)) {
    primaryTheme = 'maya';
  } else if (/माटी|कुम्हार|काया|हाड़|हड्डी|काल|मरण|मरना|बुलबुला|मानुस जनम|चेतावनी/.test(verseBlob)) {
    primaryTheme = 'chetavani';
  } else if (/साँच|सांच|सत्य|झूठ|पाखंड|पोथी|तीरथ|कथनी|करनी/.test(verseBlob)) {
    primaryTheme = 'satya-hypocrisy';
  } else if (/साधु|संत|सत्संग|संगति|कुसंग|चंदन|सूप|निंदक/.test(verseBlob)) {
    primaryTheme = 'satsang';
  } else if (/प्रेम|प्रीत|विरह|बिरह|भक्ति|सूरा|शीश|ढाई आखर/.test(verseBlob)) {
    primaryTheme = 'prem-bhakti';
  } else if (/दया|करुणा|अहिंसा|परोपकार|तरुवर|सरवर|जीव/.test(verseBlob)) {
    primaryTheme = 'compassion';
  }

  // Match strictly against the Sakhi's own couplet text + wordMeanings first so imagery is ultra-specific
  const directVerseBlob = `${sakhi.text?.hi || ''} ${sakhi.text?.pb || ''} ${wordsBlob}`.toLowerCase();
  let matchedInsights = VERSE_IMAGERY_LEXICON.filter((item) => item.pattern.test(directVerseBlob));

  if (matchedInsights.length === 0) {
    matchedInsights = VERSE_IMAGERY_LEXICON.filter((item) => item.pattern.test(verseBlob));
  }

  return { primaryTheme, matchedInsights };
}

function getEssenceSentenceByLang(insight: VerseImageryInsight, lang: Language): string {
  return lang === 'pb' ? insight.essencePb : lang === 'en' ? insight.essenceEn : insight.essenceHi;
}

function getLifeSentenceByLang(insight: VerseImageryInsight, lang: Language): string {
  return lang === 'pb' ? insight.lifePb : lang === 'en' ? insight.lifeEn : insight.lifeHi;
}

function getMirrorSentenceByLang(insight: VerseImageryInsight, lang: Language): string {
  return lang === 'pb' ? insight.mirrorPb : lang === 'en' ? insight.mirrorEn : insight.mirrorHi;
}

function getEsotericSentenceByLang(insight: VerseImageryInsight, lang: Language): string {
  return lang === 'pb' ? insight.esotericPb : lang === 'en' ? insight.esotericEn : insight.esotericHi;
}

/**
 * Finds matching SANDHUKKARI_GLOSSARY entries for tokens appearing in this Sakhi.
 */
function matchSandhukkariTokens(sakhi: Sakhi, lang: Language): Array<{ term: string; literal: string; esoteric: string }> {
  const raw = `${sakhi.text?.hi || ''} ${sakhi.text?.pb || ''}`;
  const tokens = raw
    .replace(/[।॥|,.;:'"?!\n\r()]/g, ' ')
    .split(/\s+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2);

  const glossaryEntries = Object.values(SANDHUKKARI_GLOSSARY);
  const matched: Array<{ term: string; literal: string; esoteric: string }> = [];
  const seen = new Set<string>();

  for (const tok of tokens) {
    const found = glossaryEntries.find(
      (g) =>
        g.word === tok ||
        g.punjabi === tok ||
        tok.includes(g.word) ||
        tok.includes(g.punjabi)
    );
    if (found && !seen.has(found.word)) {
      seen.add(found.word);
      const displayTerm = lang === 'pb' ? found.punjabi : lang === 'en' ? `${found.transliteration} (${found.word})` : found.word;
      matched.push({
        term: displayTerm,
        literal: found.literalMeaning[lang] || found.literalMeaning.hi,
        esoteric: found.esotericMeaning[lang] || found.esotericMeaning.hi,
      });
    }
    if (matched.length >= 4) break;
  }
  return matched;
}

/**
 * Checks whether two Swadhyay step strings are identical or heavily overlapping (>60% shared word stems)
 * so no two steps repeat the same phrasing.
 */
export function areTextsOverlapping(textA: string, textB: string): boolean {
  const norm = (s: string) =>
    (s || '')
      .toLowerCase()
      .replace(/[।॥|,.;:'"?!()\n\r•\-–—\d१२३४५६७८९०੧੨੩੪੫੬੭੮੯੦]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

  const a = norm(textA);
  const b = norm(textB);
  if (!a || !b) return false;
  if (a === b || a.includes(b) || b.includes(a)) return true;

  const stemsA = Array.from(new Set(a.split(' ').filter((w) => w.length >= 3).map((w) => w.slice(0, 4))));
  const stemsB = new Set(b.split(' ').filter((w) => w.length >= 3).map((w) => w.slice(0, 4)));
  if (stemsA.length < 4 || stemsB.size < 4) return false;

  let hits = 0;
  for (const s of stemsA) {
    if (stemsB.has(s)) hits++;
  }
  const minRatio = hits / Math.min(stemsA.length, stemsB.size);
  const maxRatio = hits / Math.max(stemsA.length, stemsB.size);
  return minRatio >= 0.68 && (maxRatio >= 0.25 || Math.min(stemsA.length, stemsB.size) >= 12);
}

/**
 * Step 1 Recitation & Couplet Structure Guidance (strictly focuses on pronunciation, pauses & meter).
 */
export function buildStep1RecitationGuide(sakhi: Sakhi, language: Language): string {
  const [line1, line2] = getCoupletLines(sakhi, language);
  const categoryTitle = sakhi.categoryTitle?.[language] || sakhi.categoryTitle?.hi || '';
  const hasComma = (sakhi.text?.[language] || sakhi.text?.hi || '').includes(',');

  if (language === 'pb') {
    const pauseNote = hasComma
      ? 'ਹਰ ਤੁਕ ਦੇ ਅਲਪਵਿਰਾਮ (,) ਉੱਤੇ ਇੱਕ ਸ਼ਾਂਤ ਸਾਹ ਦਾ ਵਿਸ਼ਰਾਮ (ਯਤਿ) ਲੈਂਦੇ ਹੋਏ ਸਪੱਸ਼ਟ ਉਚਾਰਨ ਕਰੋ।'
      : 'ਪਹਿਲੀ ਅਤੇ ਦੂਜੀ ਤੁਕ ਦੇ ਵਿਚਕਾਰ ਅੱਧਾ ਸਾਹ ਠਹਿਰਾ ਕੇ ਸੰਤੁਲਿਤ ਲੈਅ ਵਿੱਚ ਪਾਠ ਕਰੋ।';
    return enforceCollectivePronouns(
      ensureSatguruKabirSaheb(
        line1 && line2
          ? `'${categoryTitle}' ਦਾ ਇਹ ਦੋਹਾ ਦੋ ਚਰਨਾਂ ਵਿੱਚ ਬੱਝਾ ਹੈ: ਪਹਿਲੇ ਚਰਨ ("${line1}") ਵਿੱਚ ਮੁੱਖ ਵਿਚਾਰ ਦੀ ਨੀਂਹ ਰੱਖੀ ਗਈ ਹੈ, ਅਤੇ ਦੂਜੇ ਚਰਨ ("${line2}") ਵਿੱਚ ਸਤਗੁਰੂ ਸਾਹੇਬ ਅੰਤਿਮ ਨਿਰਣਾ ਪ੍ਰਗਟ ਕਰਦੇ ਹਨ। ${pauseNote}`
          : `'${categoryTitle}' ਦੀ ਇਸ ਪਾਵਨ ਤੁਕ ਦਾ ਸਪੱਸ਼ਟ, ਧੀਮੀ ਗਤੀ ਅਤੇ ਸ਼ਰਧਾ ਭਰੀ ਲੈਅ ਵਿੱਚ ਪਾਠ ਕਰੀਏ। ${pauseNote}`
      ),
      language
    );
  }

  if (language === 'en') {
    const pauseNote = hasComma
      ? 'Observe a gentle half-breath pause at the comma (Visraam) inside each line before completing the couplet cadence.'
      : 'Pause steadily for one calm breath between the first and second lines so every Sandhukkari syllable resonates clearly.';
    return enforceCollectivePronouns(
      ensureSatguruKabirSaheb(
        line1 && line2
          ? `This Doha in '${categoryTitle}' unfolds across two rhythmic halves: the opening line ("${line1}") poses the core situation, while the closing line ("${line2}") seals Satguru Saheb’s decisive truth. ${pauseNote}`
          : `Recite this verse from '${categoryTitle}' slowly and evenly with quiet focus. ${pauseNote}`
      ),
      language
    );
  }

  const pauseNote = hasComma
    ? 'प्रत्येक पंक्ति के अल्पविराम (,) पर १ सेकंड का विश्राम लेते हुए दोनों चरणों का शुद्ध, शांत लय में उच्चारण करें।'
    : 'प्रथम और द्वितीय पंक्ति के मध्य सहज श्वास का विश्राम रखते हुए संधुक्कड़ी शब्दों का स्पष्ट उच्चारण करें।';
  return enforceCollectivePronouns(
    ensureSatguruKabirSaheb(
      line1 && line2
        ? `'${categoryTitle}' का यह दोहा दो संतुलित चरणों में रचित है—प्रथम पंक्ति ("${line1}") विषय का आधार प्रस्तुत करती है और द्वितीय पंक्ति ("${line2}") में सतगुरु कबीर साहेब उसका निर्णायक सत्य उद्घोषित करते हैं। ${pauseNote}`
        : `'${categoryTitle}' की इस पावन वाणी का शांत, स्पष्ट और एकाग्र स्वर में पाठ करें। ${pauseNote}`
    ),
    language
  );
}

/**
 * Step 2 Rich Context & Spiritual Background (distinct from Step 1 literal meaning and Step 4 everyday stories).
 */
export function buildStep2RichContext(
  sakhi: Sakhi,
  language: Language
): { relevanceText: string; spiritualSignificance: string } {
  const categoryTitle = sakhi.categoryTitle?.[language] || sakhi.categoryTitle?.hi || '';
  const angProfile = getAngSpiritualProfile(sakhi, language);
  const words = (sakhi.wordMeanings?.[language] || sakhi.wordMeanings?.hi || []).filter((w) => w?.word);
  const w0 = words[0];
  const step1Meaning = getStep1ConciseMeaning(sakhi, language);
  const rawContextNote = enforceCollectivePronouns(
    ensureSatguruKabirSaheb((sakhi.contextNote?.[language] || sakhi.contextNote?.hi || '').trim()),
    language
  );
  const safeContextNote =
    rawContextNote && !areTextsOverlapping(rawContextNote, step1Meaning) ? rawContextNote : '';

  const backgroundIntro =
    language === 'pb'
      ? `ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਜੀ ਨੇ '${categoryTitle}' (ਸਾਖੀ #${sakhi.number}, ${sakhi.grantha}) ਦੀ ਰਚਨਾ ਉਸ ਵੇਲੇ ਕੀਤੀ ਜਦੋਂ ਸਮਾਜ ਬਾਹਰੀ ਰੀਤਾਂ, ਸ਼ਬਦ-ਜਾਲ ਅਤੇ ਅਹੰਕਾਰ ਵਿੱਚ ਉਲਝ ਕੇ ਅਸਲੀ ਆਤਮਿਕ ਮਾਰਗ ਤੋਂ ਭਟਕ ਰਿਹਾ ਸੀ।`
      : language === 'en'
      ? `Within '${categoryTitle}' (Sakhi #${sakhi.number}, ${sakhi.grantha}), Satguru Kabir Saheb addresses seekers caught between outward conventions, restless intellect, and real inner awakening.`
      : `सतगुरु कबीर साहेब ने '${categoryTitle}' (साखी #${sakhi.number}, ${sakhi.grantha}) के अंतर्गत यह प्रसंग ऐसे साधकों के लिए रचा जो बाहरी आडंबरों, तर्क-वितर्क या मानसिक द्वंद्व में उलझकर सत्य मार्ग से दूर हो रहे थे।`;

  const traditionBridge =
    language === 'pb'
      ? `${safeContextNote ? `${safeContextNote} ` : ''}ਇਸ ਅੰਗ ਦੀ ਪਿੱਠਭੂਮੀ ਸਾਨੂੰ ਦਰਸਾਉਂਦੀ ਹੈ ਕਿ ਅਸਲੀ ਧਰਮ ਕੇਵਲ ਕਿਤਾਬੀ ਪੜ੍ਹਾਈ ਨਹੀਂ, ਸਗੋਂ ${angProfile.angFocus} ਨੂੰ ਜੀਵਨ ਦੀ ਨੀਂਹ ਬਣਾਉਣਾ ਹੈ।`
      : language === 'en'
      ? `${safeContextNote ? `${safeContextNote} ` : ''}The historical and spiritual backdrop of this section shifts religion from dry debate into ${angProfile.angFocus.toLowerCase()}.`
      : `${safeContextNote ? `${safeContextNote} ` : ''}इस अंग की ऐतिहासिक एवं आध्यात्मिक पृष्ठभूमि हमें बाहरी मान्यताओं से निकालकर सीधे ${angProfile.angFocus} की नींव पर प्रतिष्ठित करती है।`;

  const perspectiveShift =
    language === 'pb'
      ? `ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਫ਼ਰਮਾਉਂਦੇ ਹਨ ਕਿ '${categoryTitle}' ਦਾ ਅਧਿਐਨ ਕਰਨ ਵਾਲਾ ਸਾਧਕ ਜਦੋਂ ${
          w0 ? `"${w0.word}" (${w0.meaning}) ਦੇ ਸੰਦਰਭ ਨੂੰ` : 'ਇਸ ਪ੍ਰਸੰਗ ਦੇ ਮਰਮ ਨੂੰ'
        } ਸਮਝ ਲੈਂਦਾ ਹੈ, ਤਾਂ ਉਸਦੀ ਦ੍ਰਿਸ਼ਟੀ ਬਾਹਰਲੇ ਦੋਸ਼ ਲੱਭਣ ਦੀ ਬਜਾਏ ਅੰਦਰਲੇ ਸੁਧਾਰ ਵੱਲ ਮੁੜ ਜਾਂਦੀ ਹੈ। ਇਹੀ ਦ੍ਰਿਸ਼ਟੀ-ਪਰਿਵਰਤਨ ਅਗਲੀ ਗਹਿਰੀ ਵਿਆਖਿਆ ਦਾ ਆਧਾਰ ਬਣਦਾ ਹੈ।`
      : language === 'en'
      ? `Satguru Kabir Saheb reveals here that once we understand the context behind '${categoryTitle}'${
          w0 ? ` and its pivotal term "${w0.word}" (${w0.meaning})` : ''
        }, our attention pivots cleanly from outer distraction toward inner discernment. This shift in perspective prepares us for the practical Satsang reflection ahead.`
      : `सतगुरु कबीर साहेब फरमाते हैं कि जब साधक '${categoryTitle}' के इस प्रसंग${
          w0 ? ` एवं प्रमुख पद "${w0.word}" (${w0.meaning})` : ''
        } की गहराई समझ लेता है, तब उसकी दृष्टि बाहरी वस्तुओं और दूसरों पर दोष मढ़ने से हटकर आत्म-जागृति की ओर मुड़ जाती है। यही दृष्टि-परिवर्तन आगे की गहन व्याख्या की आधारशिला बनता है।`;

  return {
    relevanceText: enforceCollectivePronouns(ensureSatguruKabirSaheb(`${backgroundIntro} ${traditionBridge}`.trim()), language),
    spiritualSignificance: enforceCollectivePronouns(ensureSatguruKabirSaheb(perspectiveShift), language),
  };
}

/**
 * Generates crisp 2-3 sentence literal translation for Step 1 (सरल अर्थ)
 * cleanly separated from Step 4 Satsang and Step 6 Esoteric Symbolism.
 */
export function getStep1ConciseMeaning(sakhi: Sakhi, language: Language): string {
  const sakhiTextHi = sakhi.text?.hi || '';
  const signatureRule = CURATED_SIGNATURE_GUARD[sakhi.number];
  const curated =
    CURATED_SAKHI_DEPTH[sakhi.number] && (!signatureRule || signatureRule.test(sakhiTextHi))
      ? CURATED_SAKHI_DEPTH[sakhi.number]
      : null;

  if (curated) {
    return enforceCollectivePronouns(
      ensureSatguruKabirSaheb(curated.step1Concise[language] || curated.step1Concise.hi),
      language
    );
  }

  const raw = (sakhi.bhavarth?.[language] || sakhi.bhavarth?.hi || '').trim();
  const clean = enforceCollectivePronouns(ensureSatguruKabirSaheb(raw), language);
  const sentences = clean
    .split(/(?<=[।.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  if (sentences.length <= 3) {
    return clean;
  }
  return sentences.slice(0, 3).join(' ');
}

export interface Step4DistinctContent {
  whyTaught: string;
  satsangWithDrishtant: string;
  mindMayaAnalysis: string;
}

/**
 * Generates Step 4 (गहरा सत्संग एवं व्यवहारिक व्याख्या) strictly from THIS Sakhi's
 * couplet halves, words, imagery, and real-world illustrations — ZERO reuse of Step 1/2/7/9/11 lines.
 */
export function buildStep4SatsangContent(sakhi: Sakhi, language: Language): Step4DistinctContent {
  const sakhiTextHi = sakhi.text?.hi || '';
  const signatureRule = CURATED_SIGNATURE_GUARD[sakhi.number];
  const curated =
    CURATED_SAKHI_DEPTH[sakhi.number] && (!signatureRule || signatureRule.test(sakhiTextHi))
      ? CURATED_SAKHI_DEPTH[sakhi.number]
      : null;

  const contemplation = enforceCollectivePronouns(
    ensureSatguruKabirSaheb((sakhi.contemplation?.[language] || sakhi.contemplation?.hi || '').trim()),
    language
  );

  if (curated) {
    const why = curated.step4WhyTaught[language] || curated.step4WhyTaught.hi;
    const drishtant = curated.step4Drishtant[language] || curated.step4Drishtant.hi;
    const mind = curated.step4MindAnalysis[language] || curated.step4MindAnalysis.hi;

    return {
      whyTaught: enforceCollectivePronouns(ensureSatguruKabirSaheb(why), language),
      satsangWithDrishtant: enforceCollectivePronouns(ensureSatguruKabirSaheb(drishtant), language),
      mindMayaAnalysis: enforceCollectivePronouns(ensureSatguruKabirSaheb(mind), language),
    };
  }

  const { matchedInsights } = detectThemeAndImagery(sakhi);
  const angProfile = getAngSpiritualProfile(sakhi, language);
  const [line1, line2] = getCoupletLines(sakhi, language);
  const categoryTitle = sakhi.categoryTitle?.[language] || sakhi.categoryTitle?.hi || '';

  const words = (sakhi.wordMeanings?.[language] || sakhi.wordMeanings?.hi || []).filter(
    (w) => w?.word && w?.meaning && w.meaning.trim().length > 1
  );
  const w0 = words[0];
  const w1 = words[1];
  const w2 = words[2];

  const primaryInsight = matchedInsights[0];
  const secondaryInsight = matchedInsights[1];
  const sandhukkariMatches = matchSandhukkariTokens(sakhi, language);

  // BLOCK 1: 💎 वास्तविक एवं गूढ़ भावार्थ (Psychological & Spiritual Reason + Verse Contrast)
  const vocabularySpotlight = (() => {
    if (w0 && w1) {
      return language === 'pb'
        ? `ਇਸ ਬਾਣੀ ਦੇ ਦੋ ਮੁੱਖ ਥੰਮ੍ਹ "${w0.word}" (${w0.meaning}) ਅਤੇ "${w1.word}" (${w1.meaning})${w2 ? ` ਦੇ ਨਾਲ "${w2.word}" (${w2.meaning})` : ''} ਹਨ, ਜੋ ਮਿਲ ਕੇ ਮਨੁੱਖੀ ਸੋਚ ਤੇ ਆਚਰਨ ਦੀ ਜੜ੍ਹ ਸਪੱਸ਼ਟ ਕਰਦੇ ਹਨ।`
        : language === 'en'
        ? `Notice how "${w0.word}" (${w0.meaning}) interacts directly with "${w1.word}" (${w1.meaning})${w2 ? ` and "${w2.word}" (${w2.meaning})` : ''}: together they show how inner discernment reshapes everyday conduct.`
        : `इस साखी के दो केंद्रीय भाव-स्तंभ "${w0.word}" (${w0.meaning}) तथा "${w1.word}" (${w1.meaning})${w2 ? ` व "${w2.word}" (${w2.meaning})` : ''} आपस में गहराई से जुड़े हैं—ये स्पष्ट करते हैं कि बाहरी उलझनों का स्थायी समाधान भीतर के विवेक से ही निकलता है।`;
    }
    if (w0) {
      return language === 'pb'
        ? `ਇੱਥੇ "${w0.word}" (${w0.meaning}) ਦਾ ਸੰਕੇਤ ਹੀ ਪੂਰੇ ਦੋਹੇ ਦੀ ਦਾਰਸ਼ਨਿਕ ਦਿਸ਼ਾ ਤੈਅ ਕਰਦਾ ਹੈ।`
        : language === 'en'
        ? `Here "${w0.word}" (${w0.meaning}) acts as the philosophical hinge turning the whole couplet inward.`
        : `यहाँ "${w0.word}" (${w0.meaning}) का मार्मिक संकेत ही पूरे दोहे की आध्यात्मिक दिशा निश्चित करता है।`;
    }
    if (sandhukkariMatches[0]) {
      const m = sandhukkariMatches[0];
      return language === 'pb'
        ? `ਇਸ ਤੁਕ ਵਿੱਚ "${m.term}" (${m.literal}) ਦਾ ਮਰਮ ਸਾਡੀ ਚੇਤਨਾ ਨੂੰ ਜਗਾਉਂਦਾ ਹੈ।`
        : language === 'en'
        ? `The key term "${m.term}" (${m.literal}) unlocks the psychological clarity inside this verse.`
        : `इस पंक्ति में प्रयुक्त "${m.term}" (${m.literal}) पद साधक की सुप्त बुद्धि को झकझोरकर जगाता है।`;
    }
    return '';
  })();

  const verseContrastPart =
    line1 && line2
      ? language === 'pb'
        ? `ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ '${categoryTitle}' ਦੀ ਸਾਖੀ #${sakhi.number} ਵਿੱਚ ਪਹਿਲੀ ਤੁਕ ("${line1}") ਰਾਹੀਂ ਮਨੁੱਖ ਦੇ ਆਮ ਸੁਭਾਅ ਨੂੰ ਸਾਹਮਣੇ ਰੱਖਦੇ ਹਨ ਅਤੇ ਦੂਜੀ ਤੁਕ ("${line2}") ਵਿੱਚ ਉਸਦਾ ਅਟੱਲ ਅਧਿਆਤਮਿਕ ਨਤੀਜਾ ਸਪੱਸ਼ਟ ਕਰਦੇ ਹਨ।`
        : language === 'en'
        ? `In Sakhi #${sakhi.number} ('${categoryTitle}'), Satguru Kabir Saheb diagnoses everyday human habit in the opening line ("${line1}") and reveals its unerring spiritual consequence in the closing line ("${line2}").`
        : `'${categoryTitle}' की साखी #${sakhi.number} में सतगुरु कबीर साहेब प्रथम पंक्ति ("${line1}") द्वारा मनुष्य की स्वाभाविक वृत्ति का चित्रण करते हैं और दूसरी पंक्ति ("${line2}") में उसका अटल आध्यात्मिक परिणाम दिखाते हैं।`
      : line1
      ? language === 'pb'
        ? `ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ '${categoryTitle}' (ਸਾਖੀ #${sakhi.number}) ਵਿੱਚ "${line1}" ਰਾਹੀਂ ਸਾਡੀ ਸੋਚ ਨੂੰ ਗਹਿਰਾਈ ਦਿੰਦੇ ਹਨ।`
        : language === 'en'
        ? `Through "${line1}" in '${categoryTitle}' (Sakhi #${sakhi.number}), Satguru Kabir Saheb illuminates the deeper truth beneath daily appearances.`
        : `'${categoryTitle}' की साखी #${sakhi.number} में "${line1}" के द्वारा सतगुरु कबीर साहेब जीवन के सूक्ष्म सत्य को उद्घाटित करते हैं।`
      : '';

  const imageryEssence = primaryInsight
    ? getEssenceSentenceByLang(primaryInsight, language)
    : language === 'pb'
    ? `ਇਸ ਬਾਣੀ ਦਾ ਕੇਂਦਰੀ ਮਰਮ ਸਾਨੂੰ ਦੱਸਦਾ ਹੈ ਕਿ ਅਸਲੀ ਸ਼ਾਂਤੀ ਬਾਹਰਲੇ ਦਿਖਾਵੇ ਨਾਲ ਨਹੀਂ ਸਗੋਂ ਆਚਰਨ ਦੀ ਪਵਿੱਤਰਤਾ ਨਾਲ ਮਿਲਦੀ ਹੈ।`
    : language === 'en'
    ? `At its root, this verse reveals that lasting serenity grows from inner sincerity rather than outward display.`
    : `इस वाणी का गूढ़ तात्पर्य यही है कि स्थायी आनंद किसी बाहरी दिखावे से नहीं, बल्कि अंतःकरण की शुद्धता और विवेक से जन्म लेता है।`;

  const secondaryNuance = secondaryInsight ? ` ${getEssenceSentenceByLang(secondaryInsight, language)}` : '';

  const whyTaught = `${verseContrastPart} ${imageryEssence}${vocabularySpotlight ? `\n\n${vocabularySpotlight}` : ''}${secondaryNuance}`.trim();

  // BLOCK 2: 🔥 दैनिक जीवन दृष्टांत व प्रेरणा (Concrete Everyday Life Example for Household / Study / Work)
  const wordActionBridge = w0
    ? language === 'pb'
      ? `ਘਰ, ਵਿੱਦਿਆਲਯ ਜਾਂ ਕਾਰਜ-ਸਥਾਨ ਵਿੱਚ ਜਦੋਂ ਕਾਹਲੀ ਜਾਂ ਤਣਾਅ ਆਵੇ, ਤਦ "${w0.word}" (${w0.meaning}) ਦੀ ਇਹ ਸਿੱਖਿਆ ਯਾਦ ਰੱਖਣ ਨਾਲ ਗ਼ਲਤ ਪ੍ਰਤੀਕਿਰਿਆ ਰੁਕ ਜਾਂਦੀ ਹੈ ਅਤੇ ਸੰਬੰਧਾਂ ਵਿੱਚ ਸਹਿਜਤਾ ਬਣੀ ਰਹਿੰਦੀ ਹੈ।`
      : language === 'en'
      ? `At home, in study, or at work, pausing during stressful moments to recall "${w0.word}" (${w0.meaning}) stops impulsive reactions and preserves harmony.`
      : `परिवार, विद्यालय या कार्यस्थल में जब मतभेद अथवा आवेश उत्पन्न हो, तब क्षणभर रुककर "${w0.word}" (${w0.meaning}) के मर्म को याद कर लेने से व्यर्थ का तनाव थम जाता है और आपसी प्रेम सुरक्षित रहता है।`
    : language === 'pb'
    ? `ਛੋਟੇ ਬੱਚਿਆਂ ਤੋਂ ਲੈ ਕੇ ਬਜ਼ੁਰਗਾਂ ਤੱਕ—ਹਰ ਉਮਰ ਦੇ ਮੈਂਬਰ ਜਦੋਂ ਇਸ ਦ੍ਰਿਸ਼ਟਾਂਤ ਨੂੰ ਰੋਜ਼ਾਨਾ ਬੋਲਚਾਲ ਤੇ ਫ਼ੈਸਲਿਆਂ ਵਿੱਚ ਲਾਗੂ ਕਰਦੇ ਹਨ, ਤਾਂ ਘਰ ਵਿੱਚ ਸਹਿਜ ਸ਼ਾਂਤੀ ਵਸਦੀ ਹੈ।`
    : language === 'en'
    ? `From students building steady habits to elders guiding families, putting this illustration into everyday choices transforms ordinary moments into quiet strength.`
    : `विद्यार्थी हों, गृहस्थ हों या वरिष्ठ साधक—हर आयु वर्ग के व्यक्ति जब अपने प्रतिदिन के संवाद और निर्णयों में इस दृष्टांत को उतारते हैं, तब जीवन में अद्भुत हल्कापन व आत्मविश्वास प्रकट होता है।`;

  const lifeMotivationNarrative = primaryInsight
    ? `${getLifeSentenceByLang(primaryInsight, language)} ${wordActionBridge}`
    : language === 'pb'
    ? `ਅੱਜ ਦੇ ਦੌੜ-ਭੱਜ ਭਰੇ ਜੀਵਨ ਵਿੱਚ ਮਨੁੱਖ ਬਾਹਰ ਦੀਆਂ ਸਹੂਲਤਾਂ ਤਾਂ ਇਕੱਠੀਆਂ ਕਰ ਲੈਂਦਾ ਹੈ ਪਰ ਮਨ ਦੀ ਸਥਿਰਤਾ ਗੁਆ ਬੈਠਦਾ ਹੈ। ਸਾਖੀ #${sakhi.number} (${categoryTitle}) ਸਾਨੂੰ ਇਹੀ ਵਿਹਾਰਕ ਦ੍ਰਿਸ਼ਟਾਂਤ ਦਿੰਦੀ ਹੈ ਕਿ ਰੋਜ਼ਾਨਾ ਦੇ ਛੋਟੇ ਵਿਹਾਰ ਵਿੱਚ ਧੀਰਜ, ਸੱਚਾਈ ਅਤੇ ਨਿਮਰਤਾ ਲਿਆ ਕੇ ਹੀ ਅਸਲੀ ਸੁੱਖ ਮਿਲਦਾ ਹੈ। ${wordActionBridge}`
    : language === 'en'
    ? `In modern fast-paced routines, people gather outer conveniences while losing inner poise. Sakhi #${sakhi.number} (${categoryTitle}) paints a clear everyday truth: bringing patience, honesty, and mindfulness into ordinary interactions builds enduring calm. ${wordActionBridge}`
    : `आधुनिक भागदौड़ में मनुष्य बाहरी सुविधाएँ तो जुटा लेता है, किंतु छोटी-सी प्रतिकूलता आते ही धैर्य खो बैठता है। साखी #${sakhi.number} ('${categoryTitle}') का यह सजीव दृष्टांत स्पष्ट करता है कि यदि हम प्रतिदिन के सामान्य व्यवहार में ही सजगता और विनम्रता का अभ्यास करें, तो मानसिक अशांति की जड़ स्वतः समाप्त हो जाती है। ${wordActionBridge}`;

  const satsangWithDrishtant = lifeMotivationNarrative.trim();

  // BLOCK 3: 🧭 मन-माया विश्लेषण (Psychological diagnosis of Mind / Ego / Maya — distinct from Step 9 inquiry questions)
  const focusWord = w1?.word || w0?.word;
  const focusMeaning = (w1 || w0)?.meaning;

  const mindDiagnosisPrefix = focusWord
    ? language === 'pb'
      ? `ਮਨ ਤੇ ਮਾਇਆ ਦਾ ਜਾਲ: "${focusWord}" (${focusMeaning}) ਦੇ ਪ੍ਰਸੰਗ ਵਿੱਚ ਸਾਡਾ ਮਨ ਅਕਸਰ ਸੱਚ ਦੀ ਥਾਂ ਸਹੂਲਤ, ਹੰਕਾਰ ਤੇ ਆਦਤ ਨੂੰ ਚੁਣਦਾ ਹੈ।`
      : language === 'en'
      ? `Mind & Ego Mechanism: Around "${focusWord}" (${focusMeaning}), the unguarded mind prefers habit, convenience, and self-importance over quiet awareness.`
      : `मन व माया का सूक्ष्म तंत्र: "${focusWord}" (${focusMeaning}) के संदर्भ में हमारा अज्ञानी मन प्रायः सत्य व संयम की अपेक्षा अपनी सुविधा, आलस्य और अभिमान को बचाने लगता है।`
    : language === 'pb'
    ? `ਮਨ ਤੇ ਮਾਇਆ ਦਾ ਜਾਲ: ਸਾਡਾ ਚੰਚਲ ਮਨ ਬਾਹਰਲੇ ਬਹਾਨੇ ਲੱਭ ਕੇ ਅੰਦਰਲੇ ਵਿਕਾਰਾਂ ਉੱਤੇ ਪਰਦਾ ਪਾਉਂਦਾ ਰਹਿੰਦਾ ਹੈ।`
    : language === 'en'
    ? `Mind & Ego Mechanism: Left unobserved, the restless mind keeps inventing external excuses to protect subtle pride.`
    : `मन व माया का सूक्ष्म तंत्र: बिना साक्षी-दृष्टि के हमारा मन बाहरी परिस्थितियों को दोष देकर भीतर छिपे क्रोध, मोह और अहंकार का संरक्षण करता रहता है।`;

  const insightMindDetail = primaryInsight
    ? getMirrorSentenceByLang(primaryInsight, language)
    : language === 'pb'
    ? `ਜਦੋਂ ਅਸੀਂ ਆਵੇਗ ਵਿੱਚ ਆਏ ਬਿਨਾਂ ਆਪਣੀ ਬਿਰਤੀ ਨੂੰ ਵੇਖਦੇ ਹਾਂ, ਤਦ ਮਾਇਆ ਦੀ ਪਕੜ ਢਿੱਲੀ ਪੈ ਜਾਂदी ਹੈ।`
    : language === 'en'
    ? `The moment we observe an emotional impulse instead of blindly obeying it, Maya’s grip loosens immediately.`
    : `जिस क्षण हम प्रतिक्रिया करने से पहले अपनी उठती हुई वृत्ति को साक्षी बनकर पहचान लेते हैं, उसी क्षण माया और अहंकार की पकड़ ढीली पड़ जाती है।`;

  const mindMayaAnalysis = `${mindDiagnosisPrefix} ${
    contemplation && !areTextsOverlapping(contemplation, mindDiagnosisPrefix)
      ? `${insightMindDetail}`
      : insightMindDetail
  }`.trim();

  return {
    whyTaught: enforceCollectivePronouns(ensureSatguruKabirSaheb(whyTaught), language),
    satsangWithDrishtant: enforceCollectivePronouns(ensureSatguruKabirSaheb(satsangWithDrishtant), language),
    mindMayaAnalysis: enforceCollectivePronouns(ensureSatguruKabirSaheb(mindMayaAnalysis), language),
  };
}

/**
 * Generates Step 6 (आध्यात्मिक रहस्य एवं तत्व ज्ञान) strictly from THIS Sakhi's
 * inner yogic symbolism, Sandhukkari vocabulary roots, and Tattva-Gyan synthesis — ZERO dictionary/Step-4 overlap.
 */
export function buildStep6EsotericContent(sakhi: Sakhi, language: Language): string {
  const sakhiTextHi = sakhi.text?.hi || '';
  const signatureRule = CURATED_SIGNATURE_GUARD[sakhi.number];
  const curated =
    CURATED_SAKHI_DEPTH[sakhi.number] && (!signatureRule || signatureRule.test(sakhiTextHi))
      ? CURATED_SAKHI_DEPTH[sakhi.number]
      : null;

  if (curated) {
    const syms = curated.step6EsotericSymbols[language] || curated.step6EsotericSymbols.hi;
    const tattva = curated.step6TattvaGyan[language] || curated.step6TattvaGyan.hi;
    const header =
      language === 'pb'
        ? `🔑 ਅੰਦਰੂਨੀ ਪ੍ਰਤੀਕਾਂ ਤੇ ਸੁਰਤ-ਸ਼ਬਦ ਯੋਗ ਦਾ ਗੂੜ੍ਹ ਭੇਦ (ਸਾਖੀ #${sakhi.number}):`
        : language === 'en'
        ? `🔑 Inner Esoteric & Yogic Symbolism (Sakhi #${sakhi.number}):`
        : `🔑 अंतरंग प्रतीकों एवं योगिक रहस्य का विस्तृत मर्म (साखी #${sakhi.number}):`;
    return enforceCollectivePronouns(ensureSatguruKabirSaheb(`${header}\n\n${syms}\n\n✨ ${tattva}`), language);
  }

  const { matchedInsights } = detectThemeAndImagery(sakhi);
  const angProfile = getAngSpiritualProfile(sakhi, language);
  const [line1, line2] = getCoupletLines(sakhi, language);
  const sandhukkariMatches = matchSandhukkariTokens(sakhi, language);
  const words = (sakhi.wordMeanings?.[language] || sakhi.wordMeanings?.hi || []).slice(0, 5);

  const symbolLines: string[] = [];

  // 1. Add rich matched imagery decoders first (unique per couplet imagery)
  matchedInsights.slice(0, 3).forEach((ins) => {
    const line = getEsotericSentenceByLang(ins, language);
    if (line && !symbolLines.some((s) => areTextsOverlapping(s, line))) {
      symbolLines.push(line);
    }
  });

  // 2. Add exact Sandhukkari glossary deep spiritual/yogic meanings (esoteric field, NOT literal dictionary)
  sandhukkariMatches.forEach((m) => {
    const line =
      language === 'pb'
        ? `• "${m.term}" (ਯੋਗਿਕ ਪ੍ਰਤੀਕ): ${m.esoteric}`
        : language === 'en'
        ? `• "${m.term}" (Yogic Symbol): ${m.esoteric}`
        : `• "${m.term}" (गूढ़ योगिक संकेत): ${m.esoteric}`;
    if (!symbolLines.some((s) => areTextsOverlapping(s, line))) {
      symbolLines.push(line);
    }
  });

  // 3. Decode remaining unique Sakhi keywords in relation to Surat, mind-vikars, and Ghat-Mandir
  words.forEach((w, idx) => {
    if (symbolLines.length >= 4) return;
    const firstToken = w.word.split(/[\s(]/)[0];
    const alreadyCovered = firstToken && symbolLines.some((s) => s.includes(firstToken));
    if (alreadyCovered) return;

    const appearsInLine2 = line2 && firstToken && line2.includes(firstToken);
    if (language === 'pb') {
      symbolLines.push(
        appearsInLine2
          ? `• "${w.word}" (${w.meaning}): ਸੁਰਤ-ਸ਼ਬਦ ਯੋਗ ਦੀ ਦ੍ਰਿਸ਼ਟੀ ਤੋਂ ਦੂਜੀ ਤੁਕ ਵਿੱਚ ਇਹ ਸ਼ਬਦ ਅੰਦਰੂਨੀ ਸ਼ੁੱਧੀ ਅਤੇ ਕਾਲ-ਜਾਲ ਤੋਂ ਮੁਕਤੀ ਦਾ ਪਰਿਣਾਮ ਦਰਸਾਉਂਦਾ ਹੈ।`
          : `• "${w.word}" (${w.meaning}): ਪਹਿਲੀ ਤੁਕ ਵਿੱਚ ਇਹ ਪ੍ਰਤੀਕ ਸਾਡੇ ਅੰਤਹਕਰਣ ਦੀ ${idx === 0 ? 'ਮੂਲ ਅਵਸਥਾ (ਘਟ-ਸਥਿਤੀ)' : 'ਸੂਖਮ ਬਿਰਤੀ'} ਦਾ ਭੇਦ ਖੋਲ੍ਹਦਾ ਹੈ।`
      );
    } else if (language === 'en') {
      symbolLines.push(
        appearsInLine2
          ? `• "${w.word}" (${w.meaning}): Esoterically in the second line, this term signifies the awakening of Surat beyond mind-maya turbulence.`
          : `• "${w.word}" (${w.meaning}): In the opening line, this metaphor unveils the ${idx === 0 ? 'core state of inner consciousness (Ghat)' : 'subtle inner tendency'} being refined.`
      );
    } else {
      symbolLines.push(
        appearsInLine2
          ? `• "${w.word}" (${w.meaning}): तत्वज्ञान की दृष्टि से दूसरी पंक्ति में यह पद मन-माया के आवरण हटने और सुरति के शुद्ध होने का परिचायक है।`
          : `• "${w.word}" (${w.meaning}): प्रथम पंक्ति में यह प्रतीक हमारे घट-मंदिर की ${idx === 0 ? 'अंतर्निहित अवस्था' : 'सूक्ष्म मनोवृत्ति'} का आध्यात्मिक संकेत प्रस्तुत करता है।`
      );
    }
  });

  const header =
    language === 'pb'
      ? `🔑 ਸਾਖੀ #${sakhi.number} ਦੇ ਪ੍ਰਤੀਕਾਂ ਦਾ ਗੂੜ੍ਹ ਭੇਦ ਤੇ ਤੱਤ-ਗਿਆਨ:`
      : language === 'en'
      ? `🔑 Inner Symbolism & Yogic Tattva Gyan (Sakhi #${sakhi.number}):`
      : `🔑 प्रतीकों का सूक्ष्म, योगिक एवं आध्यात्मिक रहस्य (साखी #${sakhi.number}):`;

  const bridgeOverview =
    line1 && line2
      ? language === 'pb'
        ? `ਅੰਤਰੰਗ ਘਟ-ਰੂਪਕ: ਬਾਹਰੀ ਸ਼ਬਦਾਂ ਤੋਂ ਪਾਰ, "${line1}" ਜੀਵਾਤਮਾ ਦੀ ਮਾਨਸਿਕ ਉਲਝਣ ਜਾਂ ਸਾਧਨਾ ਦੇ ਪ੍ਰਾਰੰਭ ਨੂੰ ਦਰਸਾਉਂਦਾ ਹੈ, ਜਦਕਿ "${line2}" ਸਾਡੀ ਸੁਰਤ ਨੂੰ ਦਸਵੇਂ ਦੁਆਰ ਅਤੇ ਸਾਰ-ਸ਼ਬਦ ਦੇ ਸੱਚੇ ਅਨੁਭਵ ਵੱਲ ਮੋੜਦਾ ਹੈ।`
        : language === 'en'
        ? `Inner Ghat-Mandir Allegory: Beneath surface imagery, "${line1}" portrays the soul’s starting tension in the mind-world, while "${line2}" turns Surat inward toward Tenth-Door clarity and living Truth.`
        : `अंतरंग घट-मंदिर रूपक: इस दोहे का बाह्य शब्द-चित्र भीतर की गहरी साधना को दर्शाता है—"${line1}" जहाँ मन-माया की परिस्थिति को दिखाता है, वहीं "${line2}" हमारी सुरति को दसवें द्वार एवं अनादि सार-शब्द के साक्षात्कार की ओर मोड़ता है।`
      : angProfile.meditationAnchor;

  const tattvaLabel =
    language === 'pb' ? '✨ ਕਬੀਰ ਪੰਥ ਤੱਤ-ਸਾਰ:' : language === 'en' ? '✨ Kabir Panth Tattva Gyan:' : '✨ कबीर तत्व-ज्ञान निष्कर्ष:';

  const tattvaSynthesis =
    words[0] && line2
      ? language === 'pb'
        ? `ਜਦੋਂ ਸਾਧਕ "${words[0].word}" ਦੇ ਪ੍ਰਤੀਕਾਤਮਕ ਭੇਦ ਨੂੰ ਅਮਲੀ ਤੌਰ 'ਤੇ ਸਮਝ ਕੇ ਪੰਜ ਵਿਕਾਰਾਂ ਤੋਂ ਸੁਰਤ ਨੂੰ ਸਮੇਟਦਾ ਹੈ, ਤਦ "${line2}" ਦੀ ਸੱਚਾਈ ਕੇਵਲ ਪੜ੍ਹੀ ਹੋਈ ਗੱਲ ਨਹੀਂ ਰਹਿੰਦੀ, ਸਗੋਂ ਅੰਦਰਲਾ ਜੀਵੰਤ ਅਨੁਭਵ ਬਣ ਜਾਂਦੀ ਹੈ।`
        : language === 'en'
        ? `When awareness decodes "${words[0].word}" inwardly and withdraws attention from sensory distraction, "${line2}" ceases to be mere poetry and unfolds as living realization inside.`
        : `जब साधक "${words[0].word}" के गुप्त आध्यात्मिक संकेत को समझकर पंचेन्द्रियों के भटकाव से अपनी सुरति समेट लेता है, तब "${line2}" केवल शाब्दिक कथन न रहकर घट के भीतर जीवंत अनुभूति बन जाता है।`
      : angProfile.blessingPhrase;

  const symbolBlock = symbolLines.length > 0 ? `\n\n${symbolLines.join('\n')}` : '';

  return enforceCollectivePronouns(
    ensureSatguruKabirSaheb(`${header}\n\n${bridgeOverview}${symbolBlock}\n\n${tattvaLabel} ${tattvaSynthesis}`),
    language
  );
}

/**
 * Derives a distinct spiritual essence for Granth Library verses when a dataset has
 * copied bhavarth verbatim into spiritualEssence — dynamically grounded in THAT verse's text & imagery.
 */
export function deriveDistinctSpiritualEssence(
  verseTextHi: string,
  bhavarthHi: string,
  existingEssence: string | undefined,
  language: Language
): string {
  const normalizedBhavarth = (bhavarthHi || '').trim();
  const normalizedExisting = (existingEssence || '').trim();
  if (normalizedExisting && normalizedExisting !== normalizedBhavarth) {
    const base = ensureSatguruKabirSaheb(normalizedExisting);
    return enforceCollectivePronouns(base, language);
  }

  const pseudoSakhi = {
    number: 0,
    text: { hi: verseTextHi, pb: '', en: '' },
    bhavarth: { hi: normalizedBhavarth, pb: '', en: '' },
    categoryTitle: { hi: '', pb: '', en: '' },
    category: '',
    wordMeanings: { hi: [], pb: [], en: [] },
  } as unknown as Sakhi;

  const { matchedInsights } = detectThemeAndImagery(pseudoSakhi);
  const angProfile = getAngSpiritualProfile(pseudoSakhi, language);
  const sandhukkari = matchSandhukkariTokens(pseudoSakhi, language);

  const primary = matchedInsights[0];
  const essenceLine = primary ? getEssenceSentenceByLang(primary, language) : angProfile.angFocus;
  const esotericLine = primary
    ? getEsotericSentenceByLang(primary, language)
    : sandhukkari[0]
    ? `"${sandhukkari[0].term}": ${sandhukkari[0].esoteric}`
    : angProfile.meditationAnchor;

  return enforceCollectivePronouns(ensureSatguruKabirSaheb(`${essenceLine} ${esotericLine}`), language);
}

export interface AngSpiritualProfile {
  themeKey: ThemeKey;
  angTitle: string;
  angFocus: string;
  practiceDirective: string;
  meditationAnchor: string;
  reflectionLens: string;
  blessingPhrase: string;
}

const ANG_PROFILES: Record<
  ThemeKey,
  Record<Language, Omit<AngSpiritualProfile, 'themeKey' | 'angTitle'>>
> = {
  shabd: {
    hi: {
      angFocus: 'शाश्वत, निह-अक्षर "सत्यनाम" सार-शब्द में हमारी सुरति को दृढ़ता से स्थिर करना और काल-भ्रम से रक्षा पाना',
      practiceDirective: 'बाहरी वाद-विवाद व कर्मकांडों से ध्यान हटाकर आज हम प्रत्येक श्वास में सतगुरु-प्रदत्त "सत्यनाम" शब्द का अंतरंग आश्रय ग्रहण करें।',
      meditationAnchor: 'दसवें द्वार में निरंतर गूँजते अनादि "सत्यनाम" सार-शब्द में अपनी सुरति को एकाग्र कर अडिग विश्राम करें',
      reflectionLens: 'क्या हमारी चेतना बाहरी शब्दों व तर्कों में भटक रही है, या वह शाश्वत "सत्यनाम" शब्द में दृढ़ता से टिकी है?',
      blessingPhrase: 'सतगुरु कबीर साहेब की कृपा से हमारी सुरति शाश्वत "सत्यनाम" शब्द में अडिग स्थित हो और काल-भय से सदा सुरक्षित रहे।',
    },
    pb: {
      angFocus: 'ਅਵਿਨਾਸ਼ੀ "ਸਤਯਨਾਮ" ਸਾਰ-ਸ਼ਬਦ ਵਿੱਚ ਸਾਡੀ ਸੁਰਤ ਨੂੰ ਦ੍ਰਿੜ੍ਹਤਾ ਨਾਲ ਟਿਕਾਉਣਾ ਅਤੇ ਕਾਲ ਦੇ ਭੈਅ ਤੋਂ ਬਚਣਾ',
      practiceDirective: 'ਬਾਹਰੀ ਬਹਿਸਾਂ ਤੇ ਦਿਖਾਵੇ ਤੋਂ ਹਟ ਕੇ ਅੱਜ ਅਸੀਂ ਹਰ ਸੁਆਸ ਵਿੱਚ ਸਤਗੁਰੂ ਦੇ "ਸਤਯਨਾਮ" ਸ਼ਬਦ ਦਾ ਸਹਾਰਾ ਲਈਏ।',
      meditationAnchor: 'ਅੰਦਰੂਨੀ ਅਨਾਦੀ "ਸਤਯਨਾਮ" ਸ਼ਬਦ-ਧੁਨ ਵਿੱਚ ਆਪਣੀ ਸੁਰਤ ਨੂੰ ਅਡੋਲ ਟਿਕਾ ਕੇ ਸ਼ਾਂਤੀ ਦਾ ਅਨੁਭਵ ਕਰੀਏ',
      reflectionLens: 'ਕੀ ਸਾਡੀ ਸੁਰਤ ਬਾਹਰੀ ਗੱਲਾਂ ਵਿੱਚ ਭਟਕ ਰਹੀ ਹੈ, ਜਾਂ ਸਦੀਵੀ "ਸਤਯਨਾਮ" ਸ਼ਬਦ ਵਿੱਚ ਦ੍ਰਿੜ੍ਹਤਾ ਨਾਲ ਜੁੜੀ ਹੋਈ ਹੈ?',
      blessingPhrase: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦੀ ਕਿਰਪਾ ਨਾਲ ਸਾਡੀ ਸੁਰਤ ਅਮਰ "ਸਤਯਨਾਮ" ਸ਼ਬਦ ਵਿੱਚ ਅਡਿੱਗ ਟਿਕੇ।',
    },
    en: {
      angFocus: 'Anchoring our consciousness (Surat) firmly in the eternal, uncreated "Satyanaam" Shabd beyond rituals and Kaal',
      practiceDirective: 'Let us step back from outer arguments today and anchor attention steadily in the living Satyanaam Shabd.',
      meditationAnchor: 'Gather scattered thoughts inward and rest Surat steadily in the unbroken resonance of Satyanaam Shabd',
      reflectionLens: 'Is our awareness drifting in outer mental chatter, or is it anchored in the eternal Satyanaam Shabd?',
      blessingPhrase: 'May Satguru Kabir Saheb anchor our awareness eternally in the living Satyanaam Shabd, safe beyond fear and illusion.',
    },
  },
  'sweet-speech': {
    hi: {
      angFocus: 'वाणी में शीतलता, विनम्रता और अहंकार-त्याग द्वारा भीतर बसे प्रीतम का सम्मान करना',
      practiceDirective: 'प्रतिक्रिया देने से पहले हम तीन श्वास रुकें और कठिन परिस्थिति में भी केवल शीतल व सम्मानजनक शब्द बोलें।',
      meditationAnchor: 'हृदय-आकाश में शीतल शब्द की अमृत-तरंगों को अनुभव करते हुए भीतर के कटु अहं को शांत करें',
      reflectionLens: 'क्या आज हमारी वाणी ने किसी के मन को शीतलता पहुँचाई या हमारे अहंकार ने कठोर शब्द निकाले?',
      blessingPhrase: 'सतगुरु कबीर साहेब की कृपा से हमारी वाणी में शीतल अमृत और हृदय में निरहंकार प्रेम सदैव प्रवाहित रहे।',
    },
    pb: {
      angFocus: 'ਬੋਲੀ ਵਿੱਚ ਸ਼ੀਤਲਤਾ, ਨਿਮਰਤਾ ਅਤੇ ਹੰਕਾਰ-ਤਿਆਗ ਰਾਹੀਂ ਅੰਦਰਲੇ ਪ੍ਰੀਤਮ ਦੀ ਕਦਰ ਕਰਨੀ',
      practiceDirective: 'ਬੋਲਣ ਤੋਂ ਪਹਿਲਾਂ ਅਸੀਂ ਰੁਕ ਕੇ ਸੋਚੀਏ ਅਤੇ ਔਖੇ ਵੇਲੇ ਵੀ ਕੇਵਲ ਸ਼ੀਤਲ ਤੇ ਨਿਮਰ ਬਚਨ ਬੋਲੀਏ।',
      meditationAnchor: 'ਹਿਰਦੇ ਵਿੱਚ ਸ਼ੀਤਲ ਸ਼ਬਦ ਦੀ ਠੰਢਕ ਮਹਿਸੂਸ ਕਰਦਿਆਂ ਅੰਦਰਲੇ ਹੰਕਾਰ ਨੂੰ ਸ਼ਾਂਤ ਕਰੀਏ',
      reflectionLens: 'ਕੀ ਅੱਜ ਸਾਡੀ ਬੋਲੀ ਨੇ ਕਿਸੇ ਨੂੰ ਸ਼ਾਂਤੀ ਦਿੱਤੀ ਜਾਂ ਸਾਡੇ ਹੰਕਾਰ ਨੇ ਕੌੜੇ ਬੋਲ ਕੱਢੇ?',
      blessingPhrase: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦੀ ਕਿਰਪਾ ਨਾਲ ਸਾਡੀ ਬੋਲੀ ਵਿੱਚ ਸ਼ੀਤਲਤਾ ਅਤੇ ਹਿਰਦੇ ਵਿੱਚ ਨਿਮਰਤਾ ਸਦਾ ਬਣੀ ਰਹੇ।',
    },
    en: {
      angFocus: 'Cultivating cooling, gentle speech and humility to honor the Indwelling Beloved',
      practiceDirective: 'Let us pause for three calm breaths before replying today so every word carries healing rather than ego.',
      meditationAnchor: 'Feel the cooling wave of Shital Shabd calming inner friction and pride within the heart sanctuary',
      reflectionLens: 'Did our words today bring cooling peace to others, or did injured pride make them sharp?',
      blessingPhrase: 'May Satguru Kabir Saheb bless our speech with cooling grace and our hearts with ego-free peace.',
    },
  },
  'ego-inner': {
    hi: {
      angFocus: 'बाहरी दोषारोपण छोड़कर भीतर छिपे अहंकार ("आपा") को पहचानना और निर्मल निरहंकारिता धारण करना',
      practiceDirective: 'आज हम दूसरों की त्रुटि गिनने की बजाय अपने क्रोध, श्रेष्ठता-बोध या तुलना के भाव को साक्षी बनकर शांत करें।',
      meditationAnchor: '"मैं-पन" और कर्तापन को श्वास के साथ विसर्जित कर हृदय में एक ही साहेब की उपस्थिति निहारें',
      reflectionLens: 'आज किस प्रसंग में हमारा "मैं" आहत हुआ और हमने बाहर दोष मढ़कर अपने अहंकार को बचाया?',
      blessingPhrase: 'सतगुरु कबीर साहेब की कृपा से हमारे भीतर का "मैं-पन" गलकर विनम्रता और समदृष्टि में रूपांतरित हो।',
    },
    pb: {
      angFocus: 'ਬਾਹਰਲੇ ਦੋਸ਼ ਕੱਢਣ ਦੀ ਬਜਾਏ ਅੰਦਰਲੇ ਹੰਕਾਰ ("ਆਪਾ") ਨੂੰ ਪਛਾਣ ਕੇ ਨਿਮਰਤਾ ਧਾਰਨ ਕਰਨੀ',
      practiceDirective: 'ਅੱਜ ਅਸੀਂ ਦੂਜਿਆਂ ਦੀਆਂ ਕਮੀਆਂ ਗਿਣਨ ਦੀ ਥਾਂ ਆਪਣੇ ਹੰਕਾਰ ਅਤੇ ਗੁੱਸੇ ਨੂੰ ਸਾਖੀ-ਭਾਵ ਨਾਲ ਸ਼ਾਂਤ ਕਰੀਏ।',
      meditationAnchor: '"ਮੈਂ-ਪੁਣੇ" ਨੂੰ ਸੁਆਸਾਂ ਨਾਲ ਤਿਆਗ ਕੇ ਅੰਦਰ ਵਸਦੇ ਇੱਕੋ ਸਾਹੇਬ ਦੀ ਹਜ਼ੂਰੀ ਮਹਿਸੂਸ ਕਰੀਏ',
      reflectionLens: 'ਅੱਜ ਕਿਸ ਗੱਲ ਤੇ ਸਾਡਾ ਹੰਕਾਰ ਜਾਗਿਆ ਅਤੇ ਅਸੀਂ ਬਾਹਰ ਦੋਸ਼ ਲੱਭਣ ਲੱਗ ਪਏ?',
      blessingPhrase: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦੀ ਕਿਰਪਾ ਨਾਲ ਸਾਡੇ ਹਿਰਦੇ ਵਿੱਚੋਂ ਹੰਕਾਰ ਮਿਟੇ ਤੇ ਸੱਚੀ ਨਿਮਰਤਾ ਵਸੇ।',
    },
    en: {
      angFocus: 'Uncovering and dissolving inner ego rather than blaming external people or circumstances',
      practiceDirective: 'Whenever irritation arises today, let us turn the spotlight inward to notice pride instead of judging others.',
      meditationAnchor: 'Let go of self-importance with every exhalation until only silent humility remains inside',
      reflectionLens: 'Where did wounded pride make us defensive or quick to judge someone else today?',
      blessingPhrase: 'May Satguru Kabir Saheb melt away every trace of pride, awakening radiant humility within us.',
    },
  },
  guru: {
    hi: {
      angFocus: 'पूर्ण सतगुरु के शब्द-ज्ञान और विवेक-दृष्टि के प्रति अटल श्रद्धा व समर्पण',
      practiceDirective: 'किसी भी निर्णय से पहले हम अपनी मनमानी की बजाय सतगुरु की शिक्षा और सत्य-विवेक को प्राथमिकता दें।',
      meditationAnchor: 'हृदय-कमल में सतगुरु के शब्द-प्रकाश का ध्यान करते हुए पूर्ण शरणागति में स्थित हों',
      reflectionLens: 'क्या हम अपने मन की चंचल इच्छाओं का अनुसरण कर रहे हैं या सतगुरु के सत्य उपदेश की आज्ञा में चल रहे हैं?',
      blessingPhrase: 'सतगुरु कबीर साहेब की पावन चरण-कृपा सदैव हमारे मार्ग को सत्य-विवेक से आलोकित करती रहे।',
    },
    pb: {
      angFocus: 'ਪੂਰਨ ਸਤਗੁਰੂ ਦੇ ਸ਼ਬਦ-ਗਿਆਨ ਅਤੇ ਵਿਵੇਕ ਪ੍ਰਤੀ ਅਟੱਲ ਸ਼ਰਧਾ ਤੇ ਸਮਰਪਣ',
      practiceDirective: 'ਅੱਜ ਕਿਸੇ ਵੀ ਫ਼ੈਸਲੇ ਸਮੇਂ ਅਸੀਂ ਮਨਮੁਖੀ ਜ਼ਿੱਦ ਛੱਡ ਕੇ ਸਤਗੁਰੂ ਦੇ ਸੱਚੇ ਉਪਦੇਸ਼ ਨੂੰ ਅੱਗੇ ਰੱਖੀਏ।',
      meditationAnchor: 'ਹਿਰਦੇ ਵਿੱਚ ਸਤਗੁਰੂ ਦੀ ਗਿਆਨ-ਜੋਤ ਦਾ ਧਿਆਨ ਧਰ ਕੇ ਨਿਮਰ ਸ਼ਰਧਾ ਵਿੱਚ ਟਿਕੀਏ',
      reflectionLens: 'ਕੀ ਅਸੀਂ ਆਪਣੇ ਮਨ ਦੀਆਂ ਇੱਛਾਵਾਂ ਪਿੱਛੇ ਚੱਲ ਰਹੇ ਹਾਂ ਜਾਂ ਸਤਗੁਰੂ ਦੇ ਹੁਕਮ ਦੀ ਪਾਲਣਾ ਕਰ ਰਹੇ ਹਾਂ?',
      blessingPhrase: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦੀ ਅਪਾਰ ਮਿਹਰ ਸਾਡੇ ਜੀਵਨ ਨੂੰ ਸਦਾ ਸਹੀ ਮਾਰਗ ਤੇ ਚਲਾਏ।',
    },
    en: {
      angFocus: 'Wholehearted trust and surrender to the living wisdom-guidance of the true Satguru',
      practiceDirective: 'Before acting today, let us choose the Satguru’s timeless principle over impulsive personal preference.',
      meditationAnchor: 'Rest awareness in grateful receptivity to the Satguru’s inner light dispelling doubt',
      reflectionLens: 'Are we following restless whims, or walking faithfully in the light of the Satguru’s teaching?',
      blessingPhrase: 'May the illuminating grace of Satguru Kabir Saheb guide every step of our inner journey.',
    },
  },
  naam: {
    hi: {
      angFocus: 'श्वास-प्रश्वास के साथ अविरत "सत्यनाम" स्मरण (अजपा सुमिरन) की जीवंत साधना',
      practiceDirective: 'दैनिक कार्यों के मध्य हर एक घंटे पर हम १ मिनट रुककर तीन बार मौन रूप से श्वास में "सत्यनाम" का सिमरन करें।',
      meditationAnchor: 'आती-जाती श्वास की लय में बिना होंठ हिलाए सहज "सत्यनाम" सुमिरन की डोर थामे रहें',
      reflectionLens: 'आज हमारे दिन का कितना समय व्यर्थ चिंताओं में गया और कितनी घड़ियाँ "सत्यनाम" स्मरण से पावन हुईं?',
      blessingPhrase: 'सतगुरु कबीर साहेब की कृपा से हमारा प्रत्येक श्वास "सत्यनाम" के अमृतमय सुमिरन से सार्थक हो।',
    },
    pb: {
      angFocus: 'ਸੁਆਸ-ਸੁਆਸ ਨਿਰੰਤਰ "ਸਤਯਨਾਮ" ਸਿਮਰਨ (ਅਜਪਾ ਜਾਪ) ਦੀ ਸਜੀਵ ਸਾਧਨਾ',
      practiceDirective: 'ਰੋਜ਼ਾਨਾ ਕੰਮਾਂ ਦੇ ਵਿਚਕਾਰ ਰੁਕ ਕੇ ਅਸੀਂ ਕੁਝ ਪਲ ਸੁਆਸਾਂ ਨਾਲ ਮਾਨਸਿਕ "ਸਤਯਨਾਮ" ਸਿਮਰਨ ਜ਼ਰੂਰ ਕਰੀਏ।',
      meditationAnchor: 'ਆਉਂਦੇ-ਜਾਂਦੇ ਸੁਆਸਾਂ ਦੀ ਲੈਅ ਵਿੱਚ ਸਹਿਜ "ਸਤਯਨਾਮ" ਸਿਮਰਨ ਨਾਲ ਸੁਰਤ ਨੂੰ ਜੋੜੀ ਰੱਖੀਏ',
      reflectionLens: 'ਅੱਜ ਸਾਡੇ ਦਿਨ ਦਾ ਕਿੰਨਾ ਸਮਾਂ ਵਿਅਰਥ ਚਿੰਤਾਵਾਂ ਵਿੱਚ ਗਿਆ ਅਤੇ ਕਿੰਨਾ ਸਮਾਂ "ਸਤਯਨਾਮ" ਸਿਮਰਨ ਵਿੱਚ ਸਫਲ ਹੋਇਆ?',
      blessingPhrase: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦੀ ਬਖਸ਼ਿਸ਼ ਨਾਲ ਸਾਡਾ ਹਰ ਸੁਆਸ "ਸਤਯਨਾਮ" ਸਿਮਰਨ ਨਾਲ ਸਫਲ ਹੋਵੇ।',
    },
    en: {
      angFocus: 'Unbroken breath-synchronized inner remembrance (Ajapa Simran) of Satyanaam',
      practiceDirective: 'Let us pause briefly between daily tasks to anchor three calm breaths in silent Satyanaam remembrance.',
      meditationAnchor: 'Ride each natural inhalation and exhalation with silent, loving awareness of Satyanaam',
      reflectionLens: 'How much of our attention today stayed anchored in Satyanaam versus scattered worry?',
      blessingPhrase: 'May every breath we take be sanctified with the peaceful remembrance of Satyanaam.',
    },
  },
  maya: {
    hi: {
      angFocus: 'माया, तृष्णा और नश्वर मोह के आकर्षण से ऊपर उठकर संतोष और विवेक में स्थित होना',
      practiceDirective: 'आज हम अनावश्यक तुलना, दिखावे या लोभ की एक इच्छा को पहचानकर संतोषपूर्वक त्याग दें।',
      meditationAnchor: 'बाह्य वस्तुओं से मन को समेटकर भीतर स्थित असीम संतोष और आत्म-ऐश्वर्य का अनुभव करें',
      reflectionLens: 'कौन-सी तृष्णा या दिखावे की चाह हमें आज भीतर की शांति से दूर खींच रही है?',
      blessingPhrase: 'सतगुरु कबीर साहेब की कृपा से हम माया की चकाचौंध से अलिप्त रहकर संतोष-धन से समृद्ध रहें।',
    },
    pb: {
      angFocus: 'ਮਾਇਆ, ਤ੍ਰਿਸ਼ਨਾ ਅਤੇ ਨਾਸ਼ਵਾਨ ਮੋਹ ਤੋਂ ਉੱਪਰ ਉੱਠ ਕੇ ਸੰਤੋਖ ਤੇ ਵਿਵੇਕ ਵਿੱਚ ਟਿਕਣਾ',
      practiceDirective: 'ਅੱਜ ਅਸੀਂ ਬੇਲੋੜੇ ਦਿਖਾਵੇ ਜਾਂ ਲਾਲਚ ਦੀ ਕਿਸੇ ਇੱਕ ਇੱਛਾ ਨੂੰ ਪਛਾਣ ਕੇ ਸੰਤੋਖ ਨਾਲ ਛੱਡ ਦੇਈਏ।',
      meditationAnchor: 'ਬਾਹਰਲੀਆਂ ਚੀਜ਼ਾਂ ਤੋਂ ਮਨ ਸਮੇਟ ਕੇ ਅੰਦਰਲੇ ਸੰਤੋਖ ਤੇ ਸ਼ਾਂਤੀ ਦਾ ਅਨੁਭਵ ਕਰੀਏ',
      reflectionLens: 'ਕਿਹੜੀ ਤ੍ਰਿਸ਼ਨਾ ਜਾਂ ਦਿਖਾਵੇ ਦੀ ਚਾਹ ਸਾਨੂੰ ਅੱਜ ਅੰਦਰੂਨੀ ਸ਼ਾਂਤੀ ਤੋਂ ਦੂਰ ਖਿੱਚ ਰਹੀ ਹੈ?',
      blessingPhrase: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦੀ ਕਿਰਪਾ ਨਾਲ ਅਸੀਂ ਮਾਇਆ ਦੇ ਮੋਹ ਤੋਂ ਨਿਰਲੇਪ ਰਹਿ ਕੇ ਸੰਤੋਖ-ਧਨ ਨਾਲ ਭਰਪੂਰ ਰਹੀਏ।',
    },
    en: {
      angFocus: 'Rising above Maya, craving, and fleeting attachment into serene contentment',
      practiceDirective: 'Today let us spot one unnecessary desire for comparison or show and release it with gratitude.',
      meditationAnchor: 'Withdraw attention from outward glitter into quiet contentment and inner sufficiency',
      reflectionLens: 'Which craving or urge to impress is pulling us away from inner peace today?',
      blessingPhrase: 'May Satguru Kabir Saheb bless us with unshakeable contentment amid passing illusions.',
    },
  },
  chetavani: {
    hi: {
      angFocus: 'समय और नश्वर काया की क्षणभंगुरता समझकर आलस्य त्यागना व आज ही सत्य साधना में जुटना',
      practiceDirective: 'किसी भी शुभ कार्य या सुमिरन को हम "कल" पर न टालें—आज ही कम से कम १० मिनट एकाग्र साधना और क्षमा-भाव अपनाएं।',
      meditationAnchor: 'प्रत्येक बीतते श्वास की अनमोल कीमत अनुभव करते हुए सतगुरु-चरणों में सजग रहें',
      reflectionLens: 'कौन-सा शुभ कार्य या क्षमा-भावना हम व्यर्थ ही "कल" के लिए टाल रहे हैं?',
      blessingPhrase: 'सतगुरु कबीर साहेब की कृपा से हमारा प्रत्येक वर्तमान क्षण सत्यनाम एवं सद्कर्म में सार्थक हो।',
    },
    pb: {
      angFocus: 'ਸਮੇਂ ਤੇ ਨਾਸ਼ਵਾਨ ਸਰੀਰ ਦੀ ਅਸਲੀਅਤ ਸਮਝ ਕੇ ਆਲਸ ਛੱਡਣਾ ਤੇ ਅੱਜ ਹੀ ਸੱਚੀ ਸਾਧਨਾ ਵਿੱਚ ਜੁੱਟਣਾ',
      practiceDirective: 'ਕਿਸੇ ਵੀ ਚੰਗੇ ਕੰਮ ਜਾਂ ਸਿਮਰਨ ਨੂੰ ਅਸੀਂ "ਕੱਲ੍ਹ" ਉੱਤੇ ਨਾ ਟਾਲੀਏ—ਅੱਜ ਹੀ ਨਿਮਰਤਾ ਤੇ ਸਿਮਰਨ ਦੀ ਸ਼ੁਰੂਆਤ ਕਰੀਏ।',
      meditationAnchor: 'ਹਰ ਲੰਘਦੇ ਸੁਆਸ ਦੀ ਕੀਮਤ ਸਮਝਦਿਆਂ ਸਤਗੁਰੂ ਚਰਨਾਂ ਵਿੱਚ ਜਾਗ੍ਰਿਤ ਰਹੀਏ',
      reflectionLens: 'ਕਿਹੜਾ ਚੰਗਾ ਕੰਮ ਅਸੀਂ ਬਿਨਾਂ ਵਜ੍ਹਾ "ਕੱਲ੍ਹ" ਉੱਤੇ ਟਾਲ ਰਹੇ ਹਾਂ?',
      blessingPhrase: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦੀ ਕਿਰਪਾ ਨਾਲ ਸਾਡਾ ਹਰ ਵਰਤਮਾਨ ਪਲ ਸਤਯਨਾਮ ਤੇ ਨੇਕ ਕਰਮਾਂ ਵਿੱਚ ਸਫਲ ਹੋਵੇ।',
    },
    en: {
      angFocus: 'Recognizing life’s brevity to drop procrastination and embrace truth today',
      practiceDirective: 'Let us stop deferring forgiveness or meditation to tomorrow—practice one decisive good deed right now.',
      meditationAnchor: 'Honor the priceless gift of this present breath in alert, grateful stillness',
      reflectionLens: 'What overdue kindness or spiritual discipline are we still postponing to tomorrow?',
      blessingPhrase: 'May every present moment unfold meaningfully in mindfulness and truth.',
    },
  },
  'satya-hypocrisy': {
    hi: {
      angFocus: 'बाह्य आडंबर व दिखावा त्यागकर मन, वचन और कर्म में पारदर्शी सत्य धारण करना',
      practiceDirective: 'आज हम बिना किसी दिखावे या प्रशंसा की अपेक्षा के पूर्ण ईमानदारी से एक कर्तव्य निभाएं।',
      meditationAnchor: 'भीतर के कपट व भय को त्यागकर सत्य-स्वरूप परमात्मा के समक्ष निश्छल हृदय से बैठें',
      reflectionLens: 'क्या हमारी कथनी और हमारी वास्तविक करनी के बीच कहीं कोई विरोधाभास तो नहीं छिपा है?',
      blessingPhrase: 'सतगुरु कबीर साहेब की कृपा से हमारे हृदय में पारदर्शी सत्य और निश्छल भक्ति सदैव प्रतिष्ठित रहे।',
    },
    pb: {
      angFocus: 'ਬਾਹਰੀ ਦਿਖਾਵਾ ਛੱਡ ਕੇ ਮਨ, ਬਚਨ ਅਤੇ ਕਰਮ ਵਿੱਚ ਪਾਰਦਰਸ਼ੀ ਸੱਚਾਈ ਧਾਰਨ ਕਰਨੀ',
      practiceDirective: 'ਅੱਜ ਅਸੀਂ ਬਿਨਾਂ ਕਿਸੇ ਦਿਖਾਵੇ ਜਾਂ ਵਾਹ-ਵਾਹ ਦੀ ਉਮੀਦ ਦੇ ਪੂਰੀ ਇਮਾਨਦਾਰੀ ਨਾਲ ਆਪਣਾ ਫ਼ਰਜ਼ ਨਿਭਾਈਏ।',
      meditationAnchor: 'ਅੰਦਰਲੇ ਕਪਟ ਤੇ ਡਰ ਨੂੰ ਛੱਡ ਕੇ ਸੱਚੇ ਹਿਰਦੇ ਨਾਲ ਪਰਮਾਤਮਾ ਦੀ ਹਜ਼ੂਰੀ ਵਿੱਚ ਬੈਠੀਏ',
      reflectionLens: 'ਕੀ ਸਾਡੀ ਕਹਿਣੀ ਅਤੇ ਸਾਡੀ ਅਸਲ ਕਰਨੀ ਵਿਚਕਾਰ ਅੱਜ ਕਿੱਥੇ ਫ਼ਰਕ ਦਿਸ ਰਿਹਾ ਹੈ?',
      blessingPhrase: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦੀ ਮਿਹਰ ਨਾਲ ਸਾਡੇ ਹਿਰਦੇ ਵਿੱਚ ਸਦਾ ਸੱਚ ਅਤੇ ਨਿਰਛਲਤਾ ਵਸੇ।',
    },
    en: {
      angFocus: 'Replacing outward performance with transparent honesty in thought, speech, and action',
      practiceDirective: 'Today let us carry out one responsibility with complete sincerity even when nobody is watching.',
      meditationAnchor: 'Drop subtle pretense and rest openly before inner conscience in simple truth',
      reflectionLens: 'Is there any mismatch between what we profess and how we quietly live?',
      blessingPhrase: 'May transparent honesty and authentic devotion shine through everything we do.',
    },
  },
  satsang: {
    hi: {
      angFocus: 'सूप जैसा सार-ग्राही विवेक विकसित कर सज्जनों की संगति व सत्संग चुनना',
      practiceDirective: 'निंदा या नकारात्मक चर्चा से स्वयं को दूर रखकर आज हम किसी संत-वाणी या सद्गुणों का चिंतन करें।',
      meditationAnchor: 'संत-सत्संग के पावन प्रभामंडल में अपने मन को शांत कर सद्भाव को ग्रहण करें',
      reflectionLens: 'आज हमने किस संगति या विचार को अपने भीतर स्थान दिया—सच्चे सत्संग को या निंदा-कुसंग को?',
      blessingPhrase: 'सतगुरु कबीर साहेब की कृपा से हमें सदैव सज्जनों की पावन संगति और हंस-विवेक प्राप्त हो।',
    },
    pb: {
      angFocus: 'ਛੱਜ ਵਾਂਗ ਸਾਰ-ਗ੍ਰਾਹੀ ਵਿਵੇਕ ਅਪਣਾ ਕੇ ਸਤਿਸੰਗ ਅਤੇ ਗੁਣਵਾਨ ਸੰਗਤ ਚੁਣਨੀ',
      practiceDirective: 'ਨਿੰਦਾ ਤੇ ਵਿਅਰਥ ਬਹਿਸ ਤੋਂ ਦੂਰ ਰਹਿ ਕੇ ਅੱਜ ਅਸੀਂ ਕਿਸੇ ਪਾਵਨ ਬਾਣੀ ਜਾਂ ਚੰਗੇ ਗੁਣਾਂ ਦਾ ਚਿੰਤਨ ਕਰੀਏ।',
      meditationAnchor: 'ਸਤਿਸੰਗ ਦੀ ਪਾਵਨ ਸ਼ਾਂਤੀ ਵਿੱਚ ਬੈਠ ਕੇ ਮਨ ਵਿੱਚ ਸਦਭਾਵਨਾ ਵਸਾਈਏ',
      reflectionLens: 'ਅੱਜ ਅਸੀਂ ਕਿਸ ਸੰਗਤ ਜਾਂ ਵਿਚਾਰ ਨੂੰ ਥਾਂ ਦਿੱਤੀ—ਸੱਚੇ ਸਤਿਸੰਗ ਨੂੰ ਜਾਂ ਨਿੰਦਾ-ਕੁਸੰਗਤ ਨੂੰ?',
      blessingPhrase: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦੀ ਕਿਰਪਾ ਨਾਲ ਸਾਨੂੰ ਸਦਾ ਚੰਗੀ ਸੰਗਤ ਤੇ ਵਿਵੇਕ ਮਿਲਦਾ ਰਹੇ।',
    },
    en: {
      angFocus: 'Choosing uplifting association and swan-like discernment that keeps truth over gossip',
      practiceDirective: 'Let us step away from cynicism or gossip today and nourish our minds with wise, peaceful company.',
      meditationAnchor: 'Enter the quiet fellowship of noble thoughts, releasing negativity effortlessly',
      reflectionLens: 'What mental company and conversations shaped our energy today?',
      blessingPhrase: 'May uplifting Satsang and clear discernment bless every step of our path.',
    },
  },
  'prem-bhakti': {
    hi: {
      angFocus: 'शुष्क तर्क से ऊपर उठकर निश्छल प्रेम, करुणा और विनम्र समर्पण में प्रवेश करना',
      practiceDirective: 'आज हम बिना किसी शर्त या बदले की अपेक्षा के किसी प्रियजन या सहयोगी के प्रति धैर्य और स्नेह प्रकट करें।',
      meditationAnchor: 'हृदय के प्रेम-कमल को खोलकर निश्छल समर्पण भाव से सतगुरु को निहारें',
      reflectionLens: 'क्या हमारी साधना केवल बौद्धिक जानकारी तक सीमित है या उसमें हृदय का निश्छल प्रेम व करुणा भी है?',
      blessingPhrase: 'सतगुरु कबीर साहेब की कृपा से हमारा हृदय निश्छल प्रेम और अनन्य समर्पण से परिपूर्ण रहे।',
    },
    pb: {
      angFocus: 'ਸੁੱਕੇ ਤਰਕ ਤੋਂ ਉੱਪਰ ਉੱਠ ਕੇ ਨਿਰਛਲ ਪ੍ਰੇਮ, ਕਰੁਣਾ ਅਤੇ ਨਿਮਰ ਸਮਰਪਣ ਵਿੱਚ ਵਸਣਾ',
      practiceDirective: 'ਅੱਜ ਅਸੀਂ ਬਿਨਾਂ ਕਿਸੇ ਸ਼ਰਤ ਜਾਂ ਬਦਲੇ ਦੀ ਆਸ ਦੇ ਕਿਸੇ ਆਪਣੇ ਪ੍ਰਤੀ ਧੀਰਜ ਅਤੇ ਪਿਆਰ ਦਿਖਾਈਏ।',
      meditationAnchor: 'ਹਿਰਦੇ ਵਿੱਚ ਨਿਰਛਲ ਪ੍ਰੇਮ ਤੇ ਸ਼ਰਧਾ ਜਗਾ ਕੇ ਸਤਗੁਰੂ ਚਰਨਾਂ ਵਿੱਚ ਜੁੜੀਏ',
      reflectionLens: 'ਸਾਡੀ ਸਾਧਨਾ ਕੇਵਲ ਦਿਮਾਗੀ ਜਾਣਕਾਰੀ ਤੱਕ ਹੈ ਜਾਂ ਉਸ ਵਿੱਚ ਦਿਲ ਦਾ ਸੱਚਾ ਪ੍ਰੇਮ ਵੀ ਹੈ?',
      blessingPhrase: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦੀ ਬਖਸ਼ਿਸ਼ ਨਾਲ ਸਾਡਾ ਹਿਰਦਾ ਨਿਰਛਲ ਪ੍ਰੇਮ ਨਾਲ ਭਰਪੂਰ ਰਹੇ।',
    },
    en: {
      angFocus: 'Transcending dry intellectualism into pure, unconditional love and humble devotion',
      practiceDirective: 'Offer warm patience and genuine kindness to someone today without keeping any hidden scorecard.',
      meditationAnchor: 'Soften the heart space into quiet, selfless devotion beyond anxious calculation',
      reflectionLens: 'Does our knowledge merely fill our heads, or does it soften our hearts into real love?',
      blessingPhrase: 'May pure, selfless love and quiet devotion illuminate our daily lives.',
    },
  },
  compassion: {
    hi: {
      angFocus: 'सर्वभूत-दया, सात्विक अहिंसा और निस्वार्थ परोपकार द्वारा प्रत्येक जीव में साहेब को देखना',
      practiceDirective: 'आज हम किसी आवश्यकतामंद व्यक्ति अथवा बेज़ुबान प्राणी के प्रति एक निस्वार्थ दया-कार्य अवश्य करें।',
      meditationAnchor: 'समस्त प्राणियों के प्रति करुणा और मंगल-कामना की शीतल तरंगें हृदय से प्रवाहित करें',
      reflectionLens: 'क्या आज हमारा व्यवहार किसी कमज़ोर, सेवक या बेज़ुबान जीव के प्रति कठोर तो नहीं रहा?',
      blessingPhrase: 'सतगुरु कबीर साहेब की कृपा से हमारे हृदय में समस्त जीवों के प्रति करुणा और सात्विक अहिंसा सदैव बनी रहे।',
    },
    pb: {
      angFocus: 'ਸਰਬ-ਜੀਵ ਦਇਆ, ਸਾਤਵਿਕ ਅਹਿੰਸਾ ਅਤੇ ਪਰਉਪਕਾਰ ਰਾਹੀਂ ਹਰ ਜੀਵ ਵਿੱਚ ਸਾਹੇਬ ਦੇ ਦਰਸ਼ਨ ਕਰਨੇ',
      practiceDirective: 'ਅੱਜ ਅਸੀਂ ਕਿਸੇ ਲੋੜਵੰਦ ਵਿਅਕਤੀ ਜਾਂ ਬੇਜ਼ੁਬਾਨ ਜੀਵ ਪ੍ਰਤੀ ਕੋਈ ਨਿਸ਼ਕਾਮ ਭਲਾਈ ਦਾ ਕੰਮ ਜ਼ਰੂਰ ਕਰੀਏ।',
      meditationAnchor: 'ਸਮੂਹ ਜੀਵਾਂ ਦੀ ਭਲਾਈ ਅਤੇ ਸ਼ਾਂਤੀ ਲਈ ਹਿਰਦੇ ਤੋਂ ਕਰੁਣਾ ਦਾ ਭਾਵ ਪ੍ਰਗਟ ਕਰੀਏ',
      reflectionLens: 'ਅੱਜ ਸਾਡਾ ਵਿਹਾਰ ਕਿਸੇ ਕਮਜ਼ੋਰ ਜਾਂ ਬੇਜ਼ੁਬਾਨ ਜੀਵ ਪ੍ਰਤੀ ਕਠੋਰ ਤਾਂ ਨਹੀਂ ਰਿਹਾ?',
      blessingPhrase: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦੀ ਕਿਰਪਾ ਨਾਲ ਸਾਡੇ ਅੰਦਰ ਸਦਾ ਦਇਆ ਤੇ ਪਰਉਪਕਾਰ ਦਾ ਵਾਸ ਰਹੇ।',
    },
    en: {
      angFocus: 'Practicing universal compassion, ahimsa, and selfless service toward all living beings',
      practiceDirective: 'Perform one discreet act of kindness today for a struggling person, elder, or voiceless creature.',
      meditationAnchor: 'Radiate quiet goodwill and non-harming warmth from the heart toward all life',
      reflectionLens: 'Were we patient and gentle toward someone tired, vulnerable, or silent today?',
      blessingPhrase: 'May universal compassion and gentle non-violence guide our hands and hearts.',
    },
  },
  'yoga-ghat': {
    hi: {
      angFocus: 'बाहरी तीर्थों का भटकाव छोड़कर घट के भीतर गूँज रहे सत्य व अनहद की अनुभूति करना',
      practiceDirective: 'आज हम १५ मिनट मौन बैठकर अपनी दृष्टि और ध्यान को बाहर से समेटकर घट के भीतर केंद्रित करें।',
      meditationAnchor: 'नेत्र बंद कर अंतराकाश में कस्तूरी-समान भीतर व्याप्त सत्य-सुगंध का साक्षात्कार करें',
      reflectionLens: 'क्या हम शांति को अभी भी बाहर खोज रहे हैं, जबकि असली खजाना हमारे अपने ही घट में है?',
      blessingPhrase: 'सतगुरु कबीर साहेब की कृपा से हमारा घट-मंदिर आत्म-ज्ञान और अनहद प्रकाश से आलोकित हो।',
    },
    pb: {
      angFocus: 'ਬਾਹਰਲੀ ਭਟਕਣਾ ਛੱਡ ਕੇ ਆਪਣੇ ਹੀ ਘਟ ਅੰਦਰ ਵਸਦੇ ਸੱਚ ਤੇ ਅਨਹਦ ਦਾ ਅਨੁਭਵ ਕਰਨਾ',
      practiceDirective: 'ਅੱਜ ਅਸੀਂ ੧੫ ਮਿੰਟ ਮੌਨ ਬੈਠ ਕੇ ਆਪਣਾ ਧਿਆਨ ਬਾਹਰ ਤੋਂ ਸਮੇਟ ਕੇ ਹਿਰਦੇ ਅੰਦਰ ਟਿਕਾਈਏ।',
      meditationAnchor: 'ਅੱਖਾਂ ਬੰਦ ਕਰਕੇ ਆਪਣੇ ਅੰਦਰ ਹੀ ਕਸਤੂਰੀ ਵਾਂਗ ਵਸੀ ਸੱਚੀ ਸ਼ਾਂਤੀ ਨੂੰ ਮਹਿਸੂਸ ਕਰੀਏ',
      reflectionLens: 'ਕੀ ਅਸੀਂ ਸ਼ਾਂਤੀ ਨੂੰ ਹਾਲੇ ਵੀ ਬਾਹਰ ਲੱਭ ਰਹੇ ਹਾਂ, ਜਦਕਿ ਅਸਲ ਖ਼ਜ਼ਾਨਾ ਸਾਡੇ ਆਪਣੇ ਘਟ ਵਿੱਚ ਹੈ?',
      blessingPhrase: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦੀ ਮਿਹਰ ਨਾਲ ਸਾਡਾ ਹਿਰਦਾ ਅੰਦਰੂਨੀ ਪ੍ਰਕਾਸ਼ ਨਾਲ ਰੋਸ਼ਨ ਹੋਵੇ।',
    },
    en: {
      angFocus: 'Turning inward from external quests to discover the living treasure inside our own heart',
      practiceDirective: 'Sit in unbroken silence for 10–15 minutes today, gently drawing attention home inside.',
      meditationAnchor: 'Look gently inward to sense the musk-like presence already glowing within the heart',
      reflectionLens: 'Are we still hunting outside for peace that already awaits inside our own stillness?',
      blessingPhrase: 'May our inner sanctuary shine with awakened stillness and self-realization.',
    },
  },
  'mind-control': {
    hi: {
      angFocus: 'चंचल मन की तरंगों को साक्षी भाव व विवेक से संयमित कर सुरति को शांत रखना',
      practiceDirective: 'क्रोध या चिंता उठने पर हम तुरंत प्रतिक्रिया न देकर ५ गहरे श्वासों तक साक्षी बनकर मन को शांत करें।',
      meditationAnchor: 'मन के संकल्प-विकल्पों को बादलों की तरह गुजरते देख शांत साक्षी-चेतना में स्थिर रहें',
      reflectionLens: 'आज हमारा मन हमारा सेवक रहा, या उसने क्रोध व व्याकुलता के माध्यम से हम पर शासन किया?',
      blessingPhrase: 'सतगुरु कबीर साहेब की कृपा से हमारा मन संयत, शांत और सत्य-विवेक का अनुगामी बने।',
    },
    pb: {
      angFocus: 'ਚੰਚਲ ਮਨ ਦੀਆਂ ਲਹਿਰਾਂ ਨੂੰ ਸਾਖੀ-ਭਾਵ ਤੇ ਵਿਵੇਕ ਨਾਲ ਕਾਬੂ ਕਰਕੇ ਸੁਰਤ ਨੂੰ ਸ਼ਾਂਤ ਰੱਖਣਾ',
      practiceDirective: 'ਗੁੱਸੇ ਜਾਂ ਚਿੰਤਾ ਵੇਲੇ ਅਸੀਂ ਤੁਰੰਤ ਬੋਲਣ ਦੀ ਬਜਾਏ ੫ ਡੂੰਘੇ ਸੁਆਸ ਲੈ ਕੇ ਮਨ ਨੂੰ ਸ਼ਾਂਤ ਕਰੀਏ।',
      meditationAnchor: 'ਮਨ ਦੇ ਫੁਰਨਿਆਂ ਨੂੰ ਬੱਦਲਾਂ ਵਾਂਗ ਲੰਘਦੇ ਵੇਖਦਿਆਂ ਸ਼ਾਂਤ ਸਾਖੀ-ਭਾਵ ਵਿੱਚ ਟਿਕੀਏ',
      reflectionLens: 'ਅੱਜ ਸਾਡਾ ਮਨ ਸਾਡਾ ਸੇਵਕ ਰਿਹਾ, ਜਾਂ ਉਸਨੇ ਗੁੱਸੇ ਤੇ ਭਟਕਣਾ ਰਾਹੀਂ ਸਾਡੇ ਤੇ ਰਾਜ ਕੀਤਾ?',
      blessingPhrase: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦੀ ਕਿਰਪਾ ਨਾਲ ਸਾਡਾ ਮਨ ਸਦਾ ਸ਼ਾਂਤ, ਸੰਜਮੀ ਤੇ ਵਿਵੇਕਸ਼ੀਲ ਬਣੇ।',
    },
    en: {
      angFocus: 'Observing and steadying the restless mind through calm witness-awareness',
      practiceDirective: 'When irritation or worry spikes today, refrain from reacting immediately and take five calm breaths.',
      meditationAnchor: 'Watch restless thoughts drift past like clouds while resting in quiet witness stillness',
      reflectionLens: 'Did our minds serve wisdom today, or pull us around through anger and worry?',
      blessingPhrase: 'May calm discernment and steady peace govern our minds today and always.',
    },
  },
};

export function getAngSpiritualProfile(sakhi: Sakhi, language: Language): AngSpiritualProfile {
  const { primaryTheme } = detectThemeAndImagery(sakhi);
  const langKey: Language = language === 'pb' ? 'pb' : language === 'en' ? 'en' : 'hi';
  const profile = ANG_PROFILES[primaryTheme]?.[langKey] || ANG_PROFILES['mind-control'][langKey];
  const angTitle = sakhi.categoryTitle?.[langKey] || sakhi.categoryTitle?.hi || '';
  return {
    themeKey: primaryTheme,
    angTitle,
    ...profile,
  };
}

export interface Step10DynamicMeditationData {
  subtitle: string;
  sadhanaMethodName: string;
  stages: Array<{
    stageNumber: number;
    title: string;
    instruction: string;
  }>;
}

/**
 * Generates deeply Sakhi-specific, non-repetitive 3-stage Step 10 Surat-Shabd meditation
 * anchored directly in THIS Sakhi's own couplet lines, archaic terms, imagery, and resolution.
 */
export function buildStep10DynamicMeditation(
  sakhi: Sakhi,
  language: Language
): Step10DynamicMeditationData {
  const langKey: Language = language === 'pb' ? 'pb' : language === 'en' ? 'en' : 'hi';
  const [line1, line2] = getCoupletLines(sakhi, langKey);
  const words = sakhi.wordMeanings?.[langKey] || sakhi.wordMeanings?.hi || [];
  const w0 = words[0];
  const w1 = words[1] || words[0];
  const angTitle = sakhi.categoryTitle?.[langKey] || sakhi.categoryTitle?.hi || '';
  const angProfile = getAngSpiritualProfile(sakhi, langKey);

  const isNigura =
    /nigura|saakat|निगुरा|साकट/.test(
      `${sakhi.category || ''} ${sakhi.categoryTitle?.hi || ''} ${sakhi.text?.hi || ''}`.toLowerCase()
    );

  const cleanTerm = (term?: string) => (term || '').replace(/\s*\([^)]*\)\s*/g, '').trim();
  const term0 = cleanTerm(w0?.word);
  const term1 = cleanTerm(w1?.word);

  const prayerRaw = (sakhi.samarpanPrayer?.[langKey] || sakhi.samarpanPrayer?.hi || '')
    .replace(/साहेब बंदगी साहेब!?|ਸਾਹੇਬ ਬੰਦਗੀ ਸਾਹੇਬ!?|Saheb Bandagi Saheb!?/gi, '')
    .trim();
  const prayerCore = prayerRaw.split(/[।.!?]/)[0]?.trim() || '';

  const seed = (Number(sakhi.number) || 1) + cleanLineSnippet(line1).length;

  const subtitle =
    langKey === 'pb'
      ? term0
        ? `ਸਾਖੀ #${sakhi.number} ("${term0}" — ${w0.meaning}) 'ਤੇ ਆਧਾਰਿਤ ੩-ਚਰਣੀ ਸੁਰਤ-ਸ਼ਬਦ ਅਭਿਆਸ`
        : `ਸਾਖੀ #${sakhi.number} (${angTitle}) ਦੀਆਂ ਤੁਕਾਂ ਨਾਲ ਜੁੜਿਆ ੩-ਚਰਣੀ ਸੁਆਸ-ਧਿਆਨ`
      : langKey === 'en'
      ? term0
        ? `3-Stage Breath & Awareness Practice Anchored in Sakhi #${sakhi.number} ("${term0}")`
        : `3-Stage Contemplation Rooted Directly in the Lines of Sakhi #${sakhi.number}`
      : term0
      ? `साखी #${sakhi.number} ("${term0}" — ${w0.meaning}) पर केंद्रित ३-चरणीय सूरत-शब्द साधना`
      : `साखी #${sakhi.number} (${angTitle}) की पंक्तियों पर आधारित ३-चरणीय श्वास-ध्यान`;

  const sadhanaMethodName =
    langKey === 'pb'
      ? isNigura
        ? `ਨਿਮਰਤਾ ਤੇ ਸਤਗੁਰੂ-ਸ਼ਰਣਾਗਤੀ ਧਿਆਨ (${term0 || angTitle})`
        : term0
        ? `"${term0}" (${w0.meaning}) — ਸੁਰਤ-ਸ਼ਬਦ ਤੇ ਸਤਯਨਾਮ ਅਭਿਆਸ`
        : `${angTitle} — ਸਹਿਜ ਸੁਆਸ ਸਿਮਰਨ ਯੋਗ`
      : langKey === 'en'
      ? isNigura
        ? `Receptive Humility & Satguru-Listening Sadhana (${term0 || angTitle})`
        : term0
        ? `"${term0}" (${w0.meaning}) — Surat-Shabd Awareness Practice`
        : `${angTitle} — Breath-Anchored Satyanaam Sadhana`
      : isNigura
      ? `हठ-विसर्जन एवं सतगुरु-शरणागति ध्यान (${term0 || angTitle})`
      : term0
      ? `"${term0}" (${w0.meaning}) — एकाग्र सूरत-शब्द व सत्यनाम साधना`
      : `${angTitle} — अंतरंग श्वास-सत्यनाम योग`;

  // Stage 1: Anchoring in Line 1 + Sakhi's own mirror/term
  const stage1TitleVariants =
    langKey === 'pb'
      ? [
          term0 ? `ਸਾਖੀ-ਪਾਠ ਤੇ "${term0}" ਦੀ ਪਰਖ` : `ਪਹਿਲੀ ਤੁਕ ਦਾ ਸਹਿਜ ਧਿਆਨ`,
          `ਸੁਆਸ ਸਥਿਰਤਾ ਤੇ "${angTitle}" ਚੇਤਨਾ`,
        ]
      : langKey === 'en'
      ? [
          term0 ? `Still Posture & Mirroring "${term0}"` : `Grounding in the Opening Line`,
          `Calm Breath & Honest Self-Observation`,
        ]
      : [
          term0 ? `प्रथम चरण: "${term0}" के दर्पण में आत्म-अवलोकन` : `प्रथम चरण: मूल पंक्ति के साथ स्थिर आसन`,
          `प्रथम चरण: श्वास-स्थिरता व साखी-पावन स्मरण`,
        ];

  const stage1Instruction =
    langKey === 'pb'
      ? `ਰੀੜ੍ਹ ਦੀ ਹੱਡੀ ਸਿੱਧੀ ਰੱਖ ਕੇ ਸੁਖਾਵਨ ਆਸਣ ਵਿੱਚ ਬੈਠੋ ਅਤੇ ੩ ਲੰਬੇ, ਸ਼ਾਂਤ ਸੁਆਸ ਲਓ। ਅੱਖਾਂ ਬੰਦ ਕਰਕੇ ਪਹਿਲੀ ਤੁਕ "${line1}" ਨੂੰ ਮਨ ਹੀ ਮਨ ਧੀਮੀ ਗਤੀ ਨਾਲ ਦੁਹਰਾਓ${
          w0
            ? ` ਅਤੇ ਬਿਨਾਂ ਕਿਸੇ ਪੱਖਪਾਤ ਦੇ ਵੇਖੋ ਕਿ ਸਾਡੇ ਸੁਭਾਅ ਵਿੱਚ "${w0.word}" (${w0.meaning}) ਦੀ ਅਵਸਥਾ ਕਿੱਥੇ ਦਿਖਾਈ ਦਿੰਦੀ ਹੈ।`
            : ' ਅਤੇ ਬਾਹਰਲੀ ਭਟਕਣਾ ਤੋਂ ਆਪਣੀ ਸੁਰਤ ਨੂੰ ਅੰਦਰ ਹਿਰਦੇ ਵਿੱਚ ਇਕੱਠਾ ਕਰੋ।'
        } ਮੋਢਿਆਂ ਅਤੇ ਮੱਥੇ ਦਾ ਤਣਾਅ ਢਿੱਲਾ ਛੱਡ ਕੇ ਕੇਵਲ ਇਸ ਪਲ ਦੇ ਸਾਖੀ ਬਣੋ।`
      : langKey === 'en'
      ? `Sit upright with a relaxed spine, soften your shoulders, and take three slow, unhurried breaths. Silently repeat the opening line "${line1}"${
          w0
            ? `, observing calmly where "${w0.word}" (${w0.meaning}) appears in our daily habits without self-criticism.`
            : `, gathering scattered attention gently into the quiet present moment.`
        } Let outer errands wait while awareness settles steadily inward.`
      : `सुखासन में मेरुदंड सीधा रखकर कंधों को ढीला छोड़ें और नेत्र मूंदकर ३ गहरे, शांत श्वास लें। मन ही मन पहली पंक्ति "${line1}" का धीमी लय में स्मरण करें${
          w0
            ? ` तथा बिना किसी आत्म-ग्लानि के साक्षी भाव से देखें कि हमारे अपने आचरण में "${w0.word}" (${w0.meaning}) का प्रसंग कहाँ उत्पन्न होता है।`
            : ` और दसों दिशाओं में भटकते चित्त को समेटकर हृदय-केंद्र में ले आएं।`
        } बाहरी विचारों को आते-जाते देखकर केवल इस पावन क्षण में विश्राम करें।`;

  // Stage 2: Line 2 pivot + Breath Satyanaam + Practical/Insight weave
  const stage2TitleVariants =
    langKey === 'pb'
      ? [
          term1 && term1 !== term0 ? `ਦੂਜਾ ਪੜਾਅ: "${term1}" ਤੇ ਸੁਆਸ-ਸਤਯਨਾਮ` : `ਦੂਜਾ ਪੜਾਅ: ਦੂਜੀ ਤੁਕ ਦਾ ਅੰਦਰੂਨੀ ਮਰਮ`,
          `ਦੂਜਾ ਪੜਾਅ: "${angTitle}" ਵਿੱਚ ਸੁਰਤ-ਲੈਅ`,
        ]
      : langKey === 'en'
      ? [
          term1 && term1 !== term0 ? `Stage 2: Breath Rhythm & "${term1}"` : `Stage 2: Breathing Into the Second Line`,
          `Stage 2: Satyanaam Cadence & Inner Turning`,
        ]
      : [
          term1 && term1 !== term0 ? `द्वितीय चरण: "${term1}" एवं श्वास-सत्यनाम लय` : `द्वितीय चरण: दूसरी पंक्ति का अंतरंग धारण`,
          `द्वितीय चरण: अजपा श्वास एवं विवेक-जागरण`,
        ];

  const stage2Instruction =
    langKey === 'pb'
      ? `ਹੁਣ ਦੂਜੀ ਤੁਕ "${line2 || line1}" ਦੇ ਅਟੱਲ ਭਾਵ ਨੂੰ ਹਿਰਦੇ ਵਿੱਚ ਵਸਾਉਂਦਿਆਂ ਸੁਆਸ ਦੀ ਗਤੀ ਨਾਲ ਜੁੜੋ: ਹਰ ਸੁਆਸ ਅੰਦਰ ਲੈਂਦਿਆਂ ਮਨ ਵਿੱਚ "ਸਤਯ" ਅਤੇ ਸੁਆਸ ਛੱਡਦਿਆਂ "ਨਾਮ" ਦਾ ਮਾਨਸਿਕ ਸਿਮਰਨ ਕਰੋ। ਜਿਵੇਂ ਹੀ ਕੋਈ ਭਟਕਦਾ ਵਿਚਾਰ ਆਵੇ, ਮੁਸਕਰਾ ਕੇ ਸੁਰਤ ਨੂੰ ਮੁੜ '${angTitle}' ਦੇ ਕੇਂਦਰੀ ਧਿਆਨ-ਬਿੰਦੂ (${angProfile.meditationAnchor}) 'ਤੇ ਲੈ ਆਓ।`
      : langKey === 'en'
      ? `Now breathe the turning point of the second line—"${line2 || line1}"—deep into awareness. On each gentle inhale mentally resonate "Satya", and on each exhale release tension with "Naam". Whenever a wandering thought pulls attention away, notice it lightly and return Surat to today’s focus: ${angProfile.meditationAnchor}.`
      : `अब दूसरी पंक्ति "${line2 || line1}" के निर्णायक मर्म को अंतःकरण में बसाते हुए श्वास की सहज लय से जुड़ें। प्रत्येक श्वास भीतर लेते समय मन में "सत्य" और बाहर छोड़ते समय "नाम" का अजपा सुमिरन करें। यदि बीच में कोई सांसारिक विचार उठे, तो बिना झुंझलाए अपनी सुरति को पुनः '${angTitle}' के ध्यान-केंद्र (${angProfile.meditationAnchor}) पर स्थिर कर लें।`;

  // Stage 3: Theme-specific Silent Witness & Satguru Samarpan
  const stage3Title =
    langKey === 'pb'
      ? isNigura
        ? `ਤੀਜਾ ਪੜਾਅ: ਹੱਠ-ਤਿਆਗ ਤੇ ਸਤਗੁਰੂ-ਸ਼ਰਣ`
        : `ਤੀਜਾ ਪੜਾਅ: ਮੌਨ ਸਾਖੀ-ਭਾਵ ਤੇ ਦਸਮ-ਦੁਆਰ ਸ਼ਾਂਤੀ`
      : langKey === 'en'
      ? isNigura
        ? `Stage 3: Releasing Obstinacy & Quiet Receptivity`
        : `Stage 3: Silent Witness & Inner Surrender`
      : isNigura
      ? `तृतीय चरण: हठ-त्याग एवं सतगुरु-शरणागति`
      : `तृतीय चरण: मौन घट-दर्शन व अखंड शांति`;

  const stage3Closing =
    prayerCore ||
    (langKey === 'pb'
      ? `ਅਸੀਂ ਆਪਣੇ ਹੰਕਾਰ ਤੇ ਚੰਚਲਤਾ ਨੂੰ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦੇ ਚਰਨਾਂ ਵਿੱਚ ਸਮਰਪਿਤ ਕਰਕੇ ਨਿਰਮਲ ਆਨੰਦ ਵਿੱਚ ਟਿਕੀਏ`
      : langKey === 'en'
      ? `We release restless pride at the lotus feet of Satguru Kabir Saheb and dwell in calm equanimity`
      : `हम अपनी सारी व्याकुलता और अभिमान सतगुरु कबीर साहेब के पावन चरणों में अर्पित कर अखंड शांति में स्थित हों`);

  const stage3Instruction =
    langKey === 'pb'
      ? `ਅੰਤਿਮ ੧ ਮਿੰਟ ਵਿੱਚ ਮਾਨਸਿਕ ਬੋਲਾਂ ਨੂੰ ਵੀ ਵਿਰਾਮ ਦੇ ਕੇ ਭਰੂ-ਮੱਧ ਵਿੱਚ ਅਖੰਡ ਮੌਨ ਅਤੇ ਖਾਮੋਸ਼ੀ ਦਾ ਅਨੁਭਵ ਕਰੋ। ਸਾਹ ਸਹਿਜ ਚੱਲਣ ਦਿਓ ਤੇ ਹੁਣ ਪੂਰਨ ਨਿਮਰਤਾ ਨਾਲ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਅੱਗੇ ਇਹ ਸਮਰਪਣ ਭਾਵ ਰੱਖਦਿਆਂ ਅੱਖਾਂ ਖੋਲ੍ਹੋ: "${stage3Closing}"।`
      : langKey === 'en'
      ? `During the final minute, let even mental words dissolve into silent spaciousness at the brow center while natural breath flows effortlessly. Carry this stillness gently back into daily speech and work with this quiet intention: "${stage3Closing}".`
      : `अंतिम क्षणों में मानसिक जप को भी विराम देकर भृकुटि-मध्य में पूर्ण निःशब्द मौन का अनुभव करें और श्वास को स्वतः प्रवाहित होने दें। सतगुरु कबीर साहेब के समक्ष हृदय से यह भाव धारण कर शांत मुस्कान सहित नेत्र खोलें: "${stage3Closing}"।`;

  return {
    subtitle: enforceCollectivePronouns(ensureSatguruKabirSaheb(subtitle), langKey),
    sadhanaMethodName: enforceCollectivePronouns(ensureSatguruKabirSaheb(sadhanaMethodName), langKey),
    stages: [
      {
        stageNumber: 1,
        title: stage1TitleVariants[seed % stage1TitleVariants.length],
        instruction: enforceCollectivePronouns(ensureSatguruKabirSaheb(stage1Instruction), langKey),
      },
      {
        stageNumber: 2,
        title: stage2TitleVariants[(seed + 1) % stage2TitleVariants.length],
        instruction: enforceCollectivePronouns(ensureSatguruKabirSaheb(stage2Instruction), langKey),
      },
      {
        stageNumber: 3,
        title: stage3Title,
        instruction: enforceCollectivePronouns(ensureSatguruKabirSaheb(stage3Instruction), langKey),
      },
    ],
  };
}
