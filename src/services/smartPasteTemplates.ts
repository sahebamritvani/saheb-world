import {
  Slot33SubMode,
  TemplateType,
  getTemplateTypeForSlot,
  purifyCommentaryText,
} from '../utils/sahebDataStore';
import { stripSmartPasteTags } from '../utils/textSanitizer';

export interface NoPasteSourceNote {
  badgeHi: string;
  titleHi: string;
  descriptionHi: string;
  sourceRefHi: string;
}

export const NO_PASTE_SOURCE_NOTES: Record<number, NoPasteSourceNote> = {
  13: {
    badgeHi: 'स्वचालित पाठ स्रोत (no_paste)',
    titleHi: 'स्लॉट #13: दैनिक पावन साखी — स्रोत स्लॉट #2 से पठित',
    descriptionHi:
      'दैनिक पावन साखी अपनी सभी साखियाँ सीधे स्लॉट #2 (सतगुरु कबीर साखी संग्रह ग्रन्थ) से पढ़ती है। नई साखी जोड़ने या संपादित करने के लिए स्लॉट #2 चुनें।',
    sourceRefHi: 'स्रोत डेटा: स्लॉट #2 (साखी संग्रह ग्रन्थ)',
  },
  15: {
    badgeHi: 'अखंड पाठ इंजन (no_paste)',
    titleHi: 'स्लॉट #15: अखंड साखी पाठ — स्रोत स्लॉट #2 से पठित',
    descriptionHi:
      'अखंड पाठ मोड निरंतर पाठ हेतु अपनी संपूर्ण साखियाँ स्लॉट #2 (साखी संग्रह ग्रन्थ) से लेता है। पाठ संपादन के लिए स्लॉट #2 का उपयोग करें।',
    sourceRefHi: 'स्रोत डेटा: स्लॉट #2 (साखी संग्रह ग्रन्थ)',
  },
  24: {
    badgeHi: 'साधना उपयोगिता (no_paste)',
    titleHi: 'स्लॉट #24: सत्यनाम मंत्र जाप काउंटर — इंटरैक्टिव साधना उपकरण',
    descriptionHi:
      'यह स्लॉट स्थानीय माला जाप संख्या व हज़ारी रिकॉर्ड ट्रैक करने वाला इंटरैक्टिव काउंटर है; इसमें ग्रंथ या वाणी पेस्ट नहीं की जाती।',
    sourceRefHi: 'स्थानीय साधना प्रगति व माला डेटा',
  },
  25: {
    badgeHi: 'साधना उपयोगिता (no_paste)',
    titleHi: 'स्लॉट #25: ध्यान व सुमिरन टाइमर — इंटरैक्टिव उपकरण',
    descriptionHi:
      'यह स्लॉट ध्यान सत्र व श्वास-सुमिरन समय प्रबंधन के लिए इंटरैक्टिव टाइमर है। इसमें वाणी पेस्ट की आवश्यकता नहीं है।',
    sourceRefHi: 'इंटरैक्टिव ध्यान टाइमर',
  },
  26: {
    badgeHi: 'साधना उपयोगिता (no_paste)',
    titleHi: 'स्लॉट #26: सात्विक जीवन एवं आचरण नियम (इंटरैक्टिव चेकलिस्ट)',
    descriptionHi:
      'यह स्लॉट दैनिक सात्विक आचरण की अंतर्निर्मित साधना सूची संचालित करता है; रहतनामा नियमों के लिए स्लॉट #58 का उपयोग करें।',
    sourceRefHi: 'स्थानीय आचरण प्रगति व स्लॉट #58 संदर्भ',
  },
  27: {
    badgeHi: 'विश्लेषण डैशबोर्ड (no_paste)',
    titleHi: 'स्लॉट #27: आध्यात्मिक प्रगति डैशबोर्ड — स्वचालित सांख्यिकी',
    descriptionHi:
      'यह स्लॉट उपयोगकर्ता के पठन, जप, ध्यान व स्वाध्याय आँकड़ों को स्वतः संकलित कर प्रदर्शित करता है।',
    sourceRefHi: 'स्रोत: स्थानीय साधना व अध्ययन प्रगति',
  },
  28: {
    badgeHi: 'लक्ष्य ट्रैकर (no_paste)',
    titleHi: 'स्लॉट #28: दैनिक साधना संकल्प एवं लक्ष्य — इंटरैक्टिव ट्रैकर',
    descriptionHi:
      'यह स्लॉट साधक के दैनिक पाठ व सुमिरन लक्ष्यों को स्थानीय रूप से ट्रैक करता है।',
    sourceRefHi: 'स्थानीय साधना लक्ष्य एवं हज़ारी लॉग',
  },
  30: {
    badgeHi: 'सत्संग मंच (no_paste)',
    titleHi: 'स्लॉट #30: पावन सत्संग व सामुदायिक विचार मंच',
    descriptionHi:
      'यह स्लॉट सामुदायिक सत्संग संवाद एवं विचार साझा करने का लाइव मंच है; इसमें स्थिर वाणी पेस्ट नहीं की जाती।',
    sourceRefHi: 'लाइव सत्संग समुदाय डेटा',
  },
  41: {
    badgeHi: 'अंतर-ग्रंथ प्रवचन इंजन (no_paste)',
    titleHi: 'स्लॉट #41: साहेब वाणी प्रवचन इंजन — ग्रंथ स्लॉट्स से पठित',
    descriptionHi:
      'प्रवचन इंजन विषय-आधारित प्रवचन तैयार करने के लिए सीधे स्लॉट #2 (साखी), #3 (बीजक), #4 (ग्रंथावली), #6 (उलटबांसी), #7 (शब्दावली) व #8 (गुरु ग्रंथ साहिब जी वाणी) से डेटा पढ़ता है।',
    sourceRefHi: 'स्रोत डेटा: स्लॉट #2, #3, #4, #6, #7, #8',
  },
  43: {
    badgeHi: 'कैलेंडर इंजन (no_paste)',
    titleHi: 'स्लॉट #43: कबीर पंथ जंत्री एवं पावन पर्व कैलेंडर',
    descriptionHi:
      'यह स्लॉट पूर्णिमा, प्राकट्य दिवस व आचार्य परंपरा तिथियों की अंतर्निर्मित पंचांग गणना प्रदर्शित करता है।',
    sourceRefHi: 'अंतर्निर्मित जंत्री व स्लॉट #40 तिथियाँ',
  },
  46: {
    badgeHi: 'खोज इंजन (no_paste)',
    titleHi: 'स्लॉट #46: महा-खोज (Deep Search) — सभी ग्रंथ स्लॉट्स से खोज',
    descriptionHi:
      'महा-खोज इंजन पूरे ऐप के सभी पावन ग्रंथ स्लॉट्स (#1 से #60) में त्वरित खोज करता है; इसमें अलग से डेटा पेस्ट नहीं किया जाता।',
    sourceRefHi: 'स्रोत डेटा: सभी सक्रिय ग्रंथ व वाणी स्लॉट्स',
  },
  47: {
    badgeHi: 'व्यक्तिगत डायरी (no_paste)',
    titleHi: 'स्लॉट #47: साधना डायरी व आत्म-लेखन — निजी संग्रह',
    descriptionHi:
      'साधना डायरी साधक के निजी चिंतन व स्व-लेखन नोट्स को स्थानीय/क्लाउड खाते में सुरक्षित रखती है।',
    sourceRefHi: 'साधक की निजी डायरी प्रविष्टियाँ',
  },
  48: {
    badgeHi: 'इंटरैक्टिव कैनवास स्टूडियो (no_paste)',
    titleHi: 'स्लॉट #48: कुदरत वॉलपेपर जनरेटर — इंटरैक्टिव कैनवास टूल',
    descriptionHi:
      'यह स्लॉट किसी भी साखी या वाणी को प्रकृति पृष्ठभूमि के साथ जोड़कर कस्टम वॉलपेपर बनाने का इंटरैक्टिव कैनवास टूल है। इसमें स्टैटिक डेटा या गैलरी फ़ोटो पेस्ट नहीं किए जाते — दिव्य चित्रों व तीर्थ वॉलपेपर के लिए स्लॉट #21 का उपयोग करें।',
    sourceRefHi: 'स्रोत वाणी: स्लॉट #2, #3, #13 (कैनवास टूल)',
  },
  49: {
    badgeHi: 'सिस्टम उपयोगिता (no_paste)',
    titleHi: 'स्लॉट #49: पावन वर्तनी व पाठ शोधक (Auto-Correct Tool)',
    descriptionHi:
      'यह आंतरिक उपयोगिता वाणी व टीकाओं में सतगुरु, सत्यनाम, साहेब जैसी पावन वर्तनी की शुद्धता सुनिश्चित करती है।',
    sourceRefHi: 'आंतरिक वर्तनी मानकीकरण इंजन',
  },
  50: {
    badgeHi: 'डायग्नोस्टिक उपकरण (no_paste)',
    titleHi: 'स्लॉट #50: ऐप स्वास्थ्य एवं सिंक डायग्नोस्टिक',
    descriptionHi:
      'यह स्लॉट स्थानीय डेटाबेस, ऑफ़लाइन कैश व क्लाउड सिंक की स्थिति की जाँच करता है।',
    sourceRefHi: 'सिस्टम स्वास्थ्य व स्टोरेज जाँच',
  },
  51: {
    badgeHi: 'स्थिर मार्गदर्शिका (no_paste)',
    titleHi: 'स्लॉट #51: उपयोगकर्ता मार्गदर्शिका (User Guide)',
    descriptionHi:
      'यह स्लॉट ऐप के सभी खंडों व पठन सुविधाओं का अंतर्निर्मित परिचय प्रदर्शित करता है।',
    sourceRefHi: 'अंतर्निर्मित मार्गदर्शिका सामग्री',
  },
  52: {
    badgeHi: 'स्थिर परिचय पृष्ठ (no_paste)',
    titleHi: 'स्लॉट #52: हमारे बारे में (About Saheb World)',
    descriptionHi:
      'यह स्लॉट साहेब वर्ल्ड के उद्देश्य, कबीर पंथ मर्यादा एवं निःशुल्क सेवा परिचय को प्रदर्शित करता है।',
    sourceRefHi: 'अंतर्निर्मित परिचय पृष्ठ',
  },
  53: {
    badgeHi: 'नीति पृष्ठ (no_paste)',
    titleHi: 'स्लॉट #53: अस्वीकरण (Disclaimer)',
    descriptionHi:
      'यह स्लॉट ऐप की आध्यात्मिक एवं शैक्षणिक अस्वीकरण नीति प्रदर्शित करता है।',
    sourceRefHi: 'स्थिर नीति दस्तावेज़',
  },
  54: {
    badgeHi: 'नीति पृष्ठ (no_paste)',
    titleHi: 'स्लॉट #54: गोपनीयता नीति (Privacy Policy)',
    descriptionHi:
      'यह स्लॉट उपयोगकर्ता डेटा सुरक्षा एवं गोपनीयता नीति प्रदर्शित करता है।',
    sourceRefHi: 'स्थिर नीति दस्तावेज़',
  },
  55: {
    badgeHi: 'इंटरैक्टिव कार्ड स्टूडियो (no_paste)',
    titleHi: 'स्लॉट #55: पावन वाणी कार्ड मेकर — ग्रंथ स्लॉट्स से पठित',
    descriptionHi:
      'वाणी कार्ड मेकर स्लॉट #2, #3, #8 आदि की किसी भी वाणी से साझा करने योग्य कार्ड बनाता है; इसमें अलग से वाणी पेस्ट नहीं की जाती।',
    sourceRefHi: 'स्रोत वाणी: स्लॉट #1–#8 व स्थानीय कैनवास',
  },
  56: {
    badgeHi: 'इंटरैक्टिव संकल्प टूल (no_paste)',
    titleHi: 'स्लॉट #56: सात्विक संकल्प पत्र — इंटरैक्टिव प्रतिज्ञा',
    descriptionHi:
      'यह स्लॉट साधक के सात्विक जीवन संकल्प व प्रमाण-पत्र निर्माण हेतु इंटरैक्टिव टूल है।',
    sourceRefHi: 'साधक की व्यक्तिगत संकल्प स्थिति',
  },
};

export function getNoPasteSourceNote(slotNumber: number): NoPasteSourceNote {
  return (
    NO_PASTE_SOURCE_NOTES[slotNumber] || {
      badgeHi: 'रीड-ओनली / स्वचालित स्लॉट (no_paste)',
      titleHi: `स्लॉट #${slotNumber}: स्वचालित स्रोत आधारित स्लॉट`,
      descriptionHi:
        'यह स्लॉट अपना डेटा सीधे अन्य स्रोत स्लॉट्स या इंटरैक्टिव टूल से प्राप्त करता है। इसमें स्मार्ट पेस्ट की आवश्यकता नहीं है।',
      sourceRefHi: 'अंतर्निर्मित स्रोत प्रणाली',
    }
  );
}

export interface ArchetypeTemplateMeta {
  templateType: TemplateType;
  badgeHi: string;
  tagsSummaryHi: string;
  hintHi: string;
  getPlaceholder: (slotNumber: number) => string;
  getBlankTemplate: (slotNumber: number) => string;
}

const ARCHETYPE_TEMPLATES: Record<Exclude<TemplateType, 'no_paste'>, ArchetypeTemplateMeta> = {
  nitnem: {
    templateType: 'nitnem',
    badgeHi: 'नितनेम गुटका साहेब (Slot #1)',
    tagsSummaryHi:
      '[SLOT] • [CHAPTER] • [ORDER] • [TITLE_HI/PA/EN] • [VERSE_PAIRS] (पद-दर-पद) या [BODY_HI/PA/EN] • [BHAVARTH_HI/PA/EN] • [JEEVAN_SANDESH_HI/PA/EN] • [GLOSSARY] (वैकल्पिक)',
    hintHi:
      'पद-दर-पद नितनेम पाठ के लिए `[VERSE_PAIRS]` (`|| HI:`, `|| PA:`, `|| EN:`) अथवा `[BODY_HI/PA/EN]` + `[BHAVARTH_HI/PA/EN]` और `[JEEVAN_SANDESH_HI/PA/EN]` जोड़ें। कई पाठ `===NEXT===` से अलग करें।',
    getPlaceholder: (slotNumber) =>
      `[SLOT: ${slotNumber}]
[CHAPTER: 0]
[ORDER: 1]
[TITLE_HI: बंदीछोड़ सतगुरु कबीर साहेब वंदना]
[TITLE_PA: ਬੰਦੀਛੋੜ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਵੰਦਨਾ]
[TITLE_EN: Bandichhod Satguru Kabir Saheb Vandana]
[VERSE_PAIRS]
शीश झुकाकर चरणन में, वंदना करें हम बारंबार॥
भवसागर से पार करो तुम, हे बंदीछोड़ सतगुरु तारणहार॥
|| HI: हम अपने अहंकार को झुकाकर सतगुरु के चरणों में बार-बार वंदना करते हैं।
|| PA: ਅਸੀਂ ਆਪਣਾ ਸਿਰ ਝੁਕਾ ਕੇ ਸਤਗੁਰੂ ਦੇ ਚਰਨਾਂ ਵਿੱਚ ਵਾਰ-ਵਾਰ ਵੰਦਨਾ ਕਰਦੇ ਹਾਂ।
|| EN: Bowing our heads at your feet, we offer reverence again and again.
[JEEVAN_SANDESH_HI]
सच्ची वंदना केवल शब्द दोहराना नहीं, कथनी और करनी को एक बनाना है।
[JEEVAN_SANDESH_PA]
ਸੱਚੀ ਵੰਦਨਾ ਕੇਵਲ ਸ਼ਬਦ ਦੁਹਰਾਉਣਾ ਨਹੀਂ, ਕਥਨੀ ਤੇ ਕਰਨੀ ਨੂੰ ਇੱਕ ਕਰਨਾ ਹੈ।
[JEEVAN_SANDESH_EN]
True prayer is making our spoken words and daily deeds one.
===NEXT===`,
    getBlankTemplate: (slotNumber) =>
      `[SLOT: ${slotNumber}]
[CHAPTER: prabhat]
[ORDER: 1]
[TITLE_HI: ]
[TITLE_PA: ]
[TITLE_EN: ]
[VERSE_PAIRS]
(मूल पद यहाँ लिखें)
|| HI: 
|| PA: 
|| EN: 

[JEEVAN_SANDESH_HI]

[JEEVAN_SANDESH_PA]

[JEEVAN_SANDESH_EN]

[GLOSSARY]
शब्द: अर्थ
===NEXT===`,
  },

  sggs_shabad: {
    templateType: 'sggs_shabad',
    badgeHi: 'SGGS कबीर बाणी (Slot #8)',
    tagsSummaryHi:
      '[SLOT] • [CHAPTER] • [ANG] • [TITLE_HI/PA/EN] • [GURMUKHI] • [DEVANAGARI] • [ROMAN] • [SHABDARTH_HI/PA/EN] • [BHAVARTH_HI/PA/EN] • [CHINTAN_HI/PA/EN] • [ACHARAN_HI/PA/EN] • [SAMARPAN_HI/PA/EN]',
    hintHi:
      'SGGS कबीर बाणी (केवल स्लॉट #8 हेतु [GURMUKHI], [DEVANAGARI], [ROMAN] + ५-चरणीय त्रैभाषी व्याख्या)। मूल बाणी अक्षुण्ण रहती है।',
    getPlaceholder: (slotNumber) =>
      `[SLOT: ${slotNumber}]
[CHAPTER: 2]
[ANG: 323]
[TITLE_HI: राग गौड़ी • शब्द १]
[TITLE_PA: ਰਾਗੁ ਗਉੜੀ • ਸ਼ਬਦੁ ੧]
[TITLE_EN: Raag Gauri • Shabad 1]
[GURMUKHI]
ਗੁਰਮੁਖਿ ਬਾਣੀ ਮੂਲ ਪਾਠ...
[DEVANAGARI]
देवनागरी मूल पाठ...
[ROMAN]
Roman transliteration line...
[SHABDARTH_HI]
शब्द: हिंदी अर्थ
[SHABDARTH_PA]
ਸ਼ਬਦ: ਪੰਜਾਬੀ ਅਰਥ
[SHABDARTH_EN]
Word: English meaning
[BHAVARTH_HI]
शुद्ध हिंदी भावार्थ...
[BHAVARTH_PA]
ਸ਼ੁੱਧ ਪੰਜਾਬੀ ਭਾਵਾਰਥ...
[BHAVARTH_EN]
Pure English translation...
[CHINTAN_HI]
दैनिक चिंतन...
[CHINTAN_PA]
ਰੋਜ਼ਾਨਾ ਚਿੰਤਨ...
[CHINTAN_EN]
Daily contemplation...
[ACHARAN_HI]
व्यावहारिक आचरण...
[ACHARAN_PA]
ਵਿਵਹਾਰਕ ਆਚਰਣ...
[ACHARAN_EN]
Practical conduct...
[SAMARPAN_HI]
हे सतगुरु कबीर साहेब, हमें सत्यनाम का आश्रय दें।
[SAMARPAN_PA]
ਹੇ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ, ਸਾਨੂੰ ਸਤਯਨਾਮ ਦਾ ਆਸਰਾ ਬਖ਼ਸ਼ੋ।
[SAMARPAN_EN]
O Satguru Kabir Saheb, grant us shelter in Satyanaam.
===NEXT===`,
    getBlankTemplate: (slotNumber) =>
      `[SLOT: ${slotNumber}]
[CHAPTER: 1]
[ANG: ]
[TITLE_HI: ]
[TITLE_PA: ]
[TITLE_EN: ]
[GURMUKHI]

[DEVANAGARI]

[ROMAN]

[SHABDARTH_HI]
शब्द: हिंदी अर्थ
[SHABDARTH_PA]
ਸ਼ਬਦ: ਪੰਜਾਬੀ ਅਰਥ
[SHABDARTH_EN]
Word: English meaning
[BHAVARTH_HI]

[BHAVARTH_PA]

[BHAVARTH_EN]

[CHINTAN_HI]

[CHINTAN_PA]

[CHINTAN_EN]

[ACHARAN_HI]

[ACHARAN_PA]

[ACHARAN_EN]

[SAMARPAN_HI]

[SAMARPAN_PA]

[SAMARPAN_EN]

===NEXT===`,
  },

  kabir_sagar_dialogue: {
    templateType: 'kabir_sagar_dialogue',
    badgeHi: 'कबीर सागर संवाद (Slot #5 — शून्य पृष्ठ संख्या)',
    tagsSummaryHi:
      '[SLOT] • [SECTION_ID] • [PRASANG] • दोहराने योग्य [JIGYASA] / [SATGURU_VANI] • [DOHA] • [SARAL_BHAVARTH_HI/PA/EN] • [DEEP_INSIGHT] • [DAILY_DISCIPLINE]',
    hintHi:
      'कबीर सागर संवाद प्रारूप (बिना पृष्ठ संख्या के): [JIGYASA] व [SATGURU_VANI] को संवाद क्रम में जितनी बार चाहें दोहराएं, फिर [DOHA] व सार जोड़ें।',
    getPlaceholder: (slotNumber) =>
      `[SLOT: ${slotNumber}]
[SECTION_ID: ks-bodh-1]
[PRASANG]
धनी धर्मदास साहेब जी की विनम्र जिज्ञासा पर सतगुरु कबीर साहेब जी का अमर बोध संवाद...
[JIGYASA]
हे दयालु सतगुरु साहेब, जीव इस भवसागर से पार कैसे हो सकता है?
[SATGURU_VANI]
हे धर्मदास, एक सत्यनाम के सारशब्द और गुरु-मर्यादा से ही जीव अमरलोक पहुँचता है।
[DOHA]
सत्यनाम को साध ले, सब कुछ सधता जाय।
कहैं कबीर इस मूल बिन, सारा जीवन जाय॥
[SARAL_BHAVARTH_HI]
सरल हिंदी भावार्थ...
[SARAL_BHAVARTH_PA]
ਸਰਲ ਪੰਜਾਬੀ ਭਾਵਾਰਥ...
[SARAL_BHAVARTH_EN]
Simple English essence...
[DEEP_INSIGHT]
गहन आध्यात्मिक मर्म...
[DAILY_DISCIPLINE]
दैनिक साधना नियम: प्रातः सत्यनाम सुमिरन व सत्य आचरण।
===NEXT===`,
    getBlankTemplate: (slotNumber) =>
      `[SLOT: ${slotNumber}]
[SECTION_ID: ks-bodh-1]
[PRASANG]

[JIGYASA]

[SATGURU_VANI]

[DOHA]

[SARAL_BHAVARTH_HI]

[SARAL_BHAVARTH_PA]

[SARAL_BHAVARTH_EN]

[DEEP_INSIGHT]

[DAILY_DISCIPLINE]

===NEXT===`,
  },

  granth_5step: {
    templateType: 'granth_5step',
    badgeHi: '५-चरणीय सद्ग्रंथ (Slots #2, #3, #4, #6, #7, #35, #36)',
    tagsSummaryHi:
      '[SLOT] • [CHAPTER] • [ORDER] • [TITLE_HI/PA/EN] • [MOOL_VANI] • [SHABDARTH_HI/PA/EN] • [BHAVARTH_HI/PA/EN] • [CHINTAN_HI/PA/EN] • [ACHARAN_HI/PA/EN] • [SAMARPAN_HI/PA/EN]',
    hintHi:
      '५-चरणीय ग्रंथ वाणी ([MOOL_VANI] अक्षुण्ण रहती है; शब्दार्थ, भावार्थ, चिंतन, आचरण व समर्पण की त्रैभाषी व्याख्या सतगुरु, सत्यनाम, साहेब वर्तनी सहित सहेजी जाती है)।',
    getPlaceholder: (slotNumber) =>
      `[SLOT: ${slotNumber}]
[CHAPTER: 1]
[ORDER: 1]
[TITLE_HI: गुरुदेव महिमा पद १]
[TITLE_PA: ਗੁਰਦੇਵ ਮਹਿਮਾ ਪਦ ੧]
[TITLE_EN: Glory of Satguru · Verse 1]
[MOOL_VANI]
सतगुरु के सदके करूँ, दिल अपनी का साच।
कलयुग हम सूँ लड़ि पड़्या, मुहकम मेरा बाच॥
[SHABDARTH_HI]
सदके: न्योछावर
[SHABDARTH_PA]
ਸਦਕੇ: ਕੁਰਬਾਨ
[SHABDARTH_EN]
Sadke: Devoted surrender
[BHAVARTH_HI]
शुद्ध हिंदी भावार्थ...
[BHAVARTH_PA]
ਸ਼ੁੱਧ ਪੰਜਾਬੀ ਭਾਵਾਰਥ...
[BHAVARTH_EN]
Pure English interpretation...
[CHINTAN_HI]
दैनिक चिंतन...
[CHINTAN_PA]
ਰੋਜ਼ਾਨਾ ਚਿੰਤਨ...
[CHINTAN_EN]
Daily contemplation...
[ACHARAN_HI]
व्यावहारिक आचरण...
[ACHARAN_PA]
ਵਿਵਹਾਰਕ ਆਚਰਣ...
[ACHARAN_EN]
Practical conduct...
[SAMARPAN_HI]
हे सतगुरु कबीर साहेब, हमें सत्यनाम भक्ति में दृढ़ रखें।
[SAMARPAN_PA]
ਹੇ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ, ਸਾਨੂੰ ਸਤਯਨਾਮ ਭਗਤੀ ਵਿੱਚ ਦ੍ਰਿੜ੍ਹ ਰੱਖੋ।
[SAMARPAN_EN]
O Satguru Kabir Saheb, keep us steadfast in Satyanaam devotion.
===NEXT===`,
    getBlankTemplate: (slotNumber) =>
      `[SLOT: ${slotNumber}]
[CHAPTER: 1]
[ORDER: 1]
[TITLE_HI: ]
[TITLE_PA: ]
[TITLE_EN: ]
[MOOL_VANI]

[SHABDARTH_HI]
शब्द: हिंदी अर्थ
[SHABDARTH_PA]
ਸ਼ਬਦ: ਪੰਜਾਬੀ ਅਰਥ
[SHABDARTH_EN]
Word: English meaning
[BHAVARTH_HI]

[BHAVARTH_PA]

[BHAVARTH_EN]

[CHINTAN_HI]

[CHINTAN_PA]

[CHINTAN_EN]

[ACHARAN_HI]

[ACHARAN_PA]

[ACHARAN_EN]

[SAMARPAN_HI]

[SAMARPAN_PA]

[SAMARPAN_EN]

===NEXT===`,
  },

  sakhi_11step: {
    templateType: 'sakhi_11step',
    badgeHi: '११-चरणीय स्वाध्याय साखी (Slot #33)',
    tagsSummaryHi:
      '[SLOT] • [SAKHI_NO] • [GRANTH] • [ANG_NAME] • [STEP_1_MOOL_VANI] • [STEP_1_ARTH_HI/PA/EN] • [STEP_1_PATH_VIDHI_HI] • [STEP_2_SANDARBH_HI/PA/EN] • [STEP_3_SHABDARTH] • [STEP_4_*] • [STEP_5_QUIZ] • [STEP_6_*] • [STEP_7_SHIKSHA_HI] • [STEP_8_SAMANANTAR] • [STEP_9_CHINTAN_HI] • [STEP_10_DHYAN_HI] • [STEP_11_AASHIRVAD_HI] • [STEP_11_SANKALP_HI]',
    hintHi:
      '११-चरणीय पूर्ण स्वाध्याय साखी डेटा पेस्ट करें (प्रश्नोत्तरी के लिए ऊपर "प्रश्नोत्तरी" टॉगल चुनें)।',
    getPlaceholder: (slotNumber) =>
      `[SLOT: ${slotNumber}]
[SAKHI_NO: 1]
[GRANTH: सतगुरु कबीर साखी संग्रह]
[ANG_NAME: गुरुदेव को अंग]
[STEP_1_MOOL_VANI]
सतगुरु की महिमा अनंत, अनंत किया उपगार।
लोचन अनंत उघाड़िया, अनंत दिखावणहार॥
[STEP_1_ARTH_HI]
सतगुरु की महिमा अनंत है और उन्होंने हम पर अनंत उपकार किए हैं।
[STEP_1_ARTH_PA]
ਸਤਗੁਰੂ ਦੀ ਮਹਿਮਾ ਅਨੰਤ ਹੈ ਅਤੇ ਉਨ੍ਹਾਂ ਨੇ ਸਾਡੇ ਉੱਤੇ ਅਨੰਤ ਉਪਕਾਰ ਕੀਤੇ ਹਨ।
[STEP_1_ARTH_EN]
Infinite is the glory of Satguru, who opened our inner spiritual vision.
[STEP_1_PATH_VIDHI_HI]
प्रातः शांत बैठकर तीन बार सतगुरु वंदना सहित सस्वर पाठ करें।
[STEP_2_SANDARBH_HI]
गुरु-शिष्य संबंध व ज्ञान चक्षु के उद्घाटित होने का पावन प्रसंग।
[STEP_2_SANDARBH_PA]
ਗੁਰੂ-ਸ਼ਿਸ਼ ਸੰਬੰਧ ਅਤੇ ਗਿਆਨ ਚੱਖੂ ਖੁੱਲ੍ਹਣ ਦਾ ਪਾਵਨ ਪ੍ਰਸੰਗ।
[STEP_2_SANDARBH_EN]
Sacred context of awakening inner spiritual sight through Satguru grace.
[STEP_3_SHABDARTH]
उपगार: उपकार | लोचन: दिव्य नेत्र | उघाड़िया: खोल दिए
[STEP_4_BHAVARTH_HI]
भक्ति और आत्म-साक्षात्कार का प्रथम द्वार सतगुरु की कृपा है।
[STEP_4_PRERNA_HI]
सत्संग में विनम्र जिज्ञासु बनकर सत्यनाम ज्ञान ग्रहण करें।
[STEP_4_MANTHAN_HI]
क्या हम बाहरी नेत्रों से परे अपने विवेक-नेत्र को जाग्रत कर रहे हैं?
[STEP_5_QUIZ]
सतगुरु ने शिष्य के कौन-से नेत्र खोले? | बाहरी नेत्र | अनंत ज्ञान-लोचन | स्वप्न नेत्र | भौतिक दृष्टि | 1 | सतगुरु ने अनंत ज्ञान-लोचन खोलकर सत्यनाम दर्शन कराया।
[STEP_6_RAHASYA_HI]
'लोचन अनंत' का अर्थ त्रिकुटी और सहस्रदल कमल के भीतर दिव्य दृष्टि का खुलना है।
[STEP_6_NISHKARSH_HI]
सतगुरु कृपा के बिना परम सत्य की अनुभूति असंभव है।
[STEP_7_SHIKSHA_HI]
अहंकार त्यागकर सतगुरु चरणों में श्रद्धा व सत्यनाम सुमिरन अपनाएं।
[STEP_8_SAMANANTAR]
कबीर बीजक व श्री गुरु ग्रंथ साहिब जी में गुरु-महिमा के समानांतर पद।
[STEP_9_CHINTAN_HI]
आज मैं अपनी किस आदत को सतगुरु की शिक्षा के अनुरूप सुधार सकता हूँ?
[STEP_10_DHYAN_HI]
दोनों भृकुटियों के मध्य श्वेत प्रकाश का ध्यान करते हुए सत्यनाम सुमिरन करें।
[STEP_11_AASHIRVAD_HI]
सतगुरु कबीर साहेब आपको अटल सत्यनाम भक्ति व शांति प्रदान करें।
[STEP_11_SANKALP_HI]
मैं आज दिनभर सत्य, दया और सत्यनाम सुमिरन में स्थिर रहूँगा।
===NEXT===`,
    getBlankTemplate: (slotNumber) =>
      `[SLOT: ${slotNumber}]
[SAKHI_NO: 1]
[GRANTH: ]
[ANG_NAME: ]
[STEP_1_MOOL_VANI]

[STEP_1_ARTH_HI]

[STEP_1_ARTH_PA]

[STEP_1_ARTH_EN]

[STEP_1_PATH_VIDHI_HI]

[STEP_2_SANDARBH_HI]

[STEP_2_SANDARBH_PA]

[STEP_2_SANDARBH_EN]

[STEP_3_SHABDARTH]
शब्द: अर्थ | शब्द२: अर्थ२
[STEP_4_BHAVARTH_HI]

[STEP_4_PRERNA_HI]

[STEP_4_MANTHAN_HI]

[STEP_5_QUIZ]
प्रश्न | विकल्प A | विकल्प B | विकल्प C | विकल्प D | 0 | स्पष्टीकरण
[STEP_6_RAHASYA_HI]

[STEP_6_NISHKARSH_HI]

[STEP_7_SHIKSHA_HI]

[STEP_8_SAMANANTAR]

[STEP_9_CHINTAN_HI]

[STEP_10_DHYAN_HI]

[STEP_11_AASHIRVAD_HI]

[STEP_11_SANKALP_HI]

===NEXT===`,
  },

  rehatnama: {
    templateType: 'rehatnama',
    badgeHi: 'कबीर पंथ रहतनामा (Slot #58)',
    tagsSummaryHi: '[SLOT] • [RULE] • [TEXT_HI] • [TEXT_PA] • [TEXT_EN]',
    hintHi:
      'रहतनामा नियम संख्या `[RULE: 1..50]` व तीनों भाषाओं `[TEXT_HI]`, `[TEXT_PA]`, `[TEXT_EN]` में नियम पेस्ट करें।',
    getPlaceholder: (slotNumber) =>
      `[SLOT: ${slotNumber}]
[RULE: 1]
[TEXT_HI]
एक अविगत सत्य पुरुष एवं सतगुरु कबीर साहेब में अनन्य भक्ति रखें।
[TEXT_PA]
ਇੱਕ ਅਵਿਗਤ ਸਤਯ ਪੁਰਸ਼ ਅਤੇ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਵਿੱਚ ਅਨੰਨ ਭਗਤੀ ਰੱਖੋ।
[TEXT_EN]
Hold unwavering devotion toward the Eternal Truth Purusha and Satguru Kabir Saheb.
===NEXT===`,
    getBlankTemplate: (slotNumber) =>
      `[SLOT: ${slotNumber}]
[RULE: 1]
[TEXT_HI]

[TEXT_PA]

[TEXT_EN]

===NEXT===`,
  },

  acharya_parampara: {
    templateType: 'acharya_parampara',
    badgeHi: 'आचार्य परंपरा व वंश बयालीस (Slot #40)',
    tagsSummaryHi:
      '[SLOT] • [VANSH] • [NAME_HI/PA/EN] • [PRAKATYA] • [CHADAR_TILAK] • [GADDI_HI/PA/EN] • [SATLOK_GAMAN] • [NOTE_HI/PA/EN]',
    hintHi:
      'वंश क्रमांक `[VANSH]`, नाम `[NAME_HI/PA/EN]`, प्राकट्य `[PRAKATYA]`, चादर तिलक `[CHADAR_TILAK]`, गद्दी `[GADDI_HI/PA/EN]`, सतलोक गमन `[SATLOK_GAMAN]` और विवरण `[NOTE_HI/PA/EN]` जोड़ें।',
    getPlaceholder: (slotNumber) =>
      `[SLOT: ${slotNumber}]
[VANSH: 1]
[NAME_HI: प्रथम वंशाचार्य श्री चूड़ामणि नाम साहेब जी]
[NAME_PA: ਪ੍ਰਥਮ ਵੰਸ਼ਾਚਾਰੀਆ ਸ੍ਰੀ ਚੂੜਾਮਣੀ ਨਾਮ ਸਾਹੇਬ ਜੀ]
[NAME_EN: 1st Vanshacharya Sri Chudamani Naam Saheb Ji]
[PRAKATYA: संवत १५०९, बांधवगढ़]
[CHADAR_TILAK: धनी धर्मदास साहेब जी द्वारा प्रदत्त]
[GADDI_HI: बांधवगढ़ व कुदुरमाल गद्दी]
[GADDI_PA: ਬਾਂਧਵਗੜ੍ਹ ਅਤੇ ਕੁਦੁਰਮਾਲ ਗੱਦੀ]
[GADDI_EN: Bandhavgarh & Kudurmaal Gaddi]
[SATLOK_GAMAN: संवत १५९०]
[NOTE_HI]
धनी धर्मदास साहेब जी के प्रथम पावन पुत्र व वंश बयालीस परंपरा के आदि संवाहक।
[NOTE_PA]
ਧਨੀ ਧਰਮਦਾਸ ਸਾਹੇਬ ਜੀ ਦੇ ਪ੍ਰਥਮ ਪਾਵਨ ਪੁੱਤਰ ਅਤੇ ਵੰਸ਼ ਬਿਆਲੀ ਪਰੰਪਰਾ ਦੇ ਆਦਿ ਸੰਵਾਹਕ।
[NOTE_EN]
First sacred son of Dhani Dharmadas Saheb Ji and foundational bearer of the Vansh Bayalis lineage.
===NEXT===`,
    getBlankTemplate: (slotNumber) =>
      `[SLOT: ${slotNumber}]
[VANSH: 1]
[NAME_HI: ]
[NAME_PA: ]
[NAME_EN: ]
[PRAKATYA: ]
[CHADAR_TILAK: ]
[GADDI_HI: ]
[GADDI_PA: ]
[GADDI_EN: ]
[SATLOK_GAMAN: ]
[NOTE_HI]

[NOTE_PA]

[NOTE_EN]

===NEXT===`,
  },

  general_vani: {
    templateType: 'general_vani',
    badgeHi: 'सामान्य पावन वाणी / पाठ (General Vani)',
    tagsSummaryHi:
      '[SLOT] • [CHAPTER] • [ORDER] • [TITLE_HI/PA/EN] • [BODY_HI/PA/EN] • [BHAVARTH_HI/PA/EN]',
    hintHi:
      'सामान्य वाणी व संग्रह स्लॉट्स (#9–#12, #14, #16–#20, #22, #23, #29, #37–#39, #44, #45, #59) हेतु अध्याय, क्रम, शीर्षक, मूल वाणी `[BODY_HI/PA/EN]` व भावार्थ `[BHAVARTH_HI/PA/EN]` भरें।',
    getPlaceholder: (slotNumber) =>
      `[SLOT: ${slotNumber}]
[CHAPTER: 1]
[ORDER: 1]
[TITLE_HI: पावन वाणी शीर्षक]
[TITLE_PA: ਪਾਵਨ ਬਾਣੀ ਸਿਰਲੇਖ]
[TITLE_EN: Sacred Vani Title]
[BODY_HI]
सत्यनाम सुमिरन करौ, हृदय धरौ विश्वास...
[BODY_PA]
ਸਤਯਨਾਮ ਸਿਮਰਨ ਕਰੋ, ਹਿਰਦੇ ਧਰੋ ਵਿਸ਼ਵਾਸ...
[BODY_EN]
Remember Satyanaam with unwavering faith in the heart...
[BHAVARTH_HI]
सरल हिंदी भावार्थ...
[BHAVARTH_PA]
ਸਰਲ ਪੰਜਾਬੀ ਭਾਵਾਰਥ...
[BHAVARTH_EN]
Pure English essence...
===NEXT===`,
    getBlankTemplate: (slotNumber) =>
      `[SLOT: ${slotNumber}]
[CHAPTER: 1]
[ORDER: 1]
[TITLE_HI: ]
[TITLE_PA: ]
[TITLE_EN: ]
[BODY_HI]

[BODY_PA]

[BODY_EN]

[BHAVARTH_HI]

[BHAVARTH_PA]

[BHAVARTH_EN]

===NEXT===`,
  },

  quiz: {
    templateType: 'quiz',
    badgeHi: 'प्रश्नोत्तरी / ज्ञान क्विज़ (Slots #34, #42, #57 व #33 प्रश्नोत्तरी)',
    tagsSummaryHi:
      '[SLOT] • [SOURCE_SLOT] • [SOURCE_KEY] • [QUESTION_HI/PA/EN] • [OPTIONS_HI/PA/EN] • [ANSWER_INDEX] • [EXPLANATION_HI/PA/EN]',
    hintHi:
      'क्विज़ प्रश्न पेस्ट करें: `[OPTIONS_HI/PA/EN]` में विकल्प `|` या नई पंक्ति से अलग करें तथा `[ANSWER_INDEX]` में शून्य-आधारित सही क्रम (`0`–`3`) लिखें।',
    getPlaceholder: (slotNumber) =>
      `[SLOT: ${slotNumber}]
[SOURCE_SLOT: ${slotNumber === 34 ? 6 : slotNumber === 42 ? 5 : slotNumber === 33 ? 2 : 40}]
[SOURCE_KEY: item-1]
[QUESTION_HI: सतगुरु कबीर साहेब का पावन प्राकट्य किस सरोवर में हुआ था?]
[QUESTION_PA: ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦਾ ਪਾਵਨ ਪ੍ਰਕਾਸ਼ ਕਿਸ ਸਰੋਵਰ ਵਿੱਚ ਹੋਇਆ ਸੀ?]
[QUESTION_EN: In which sacred pond did Satguru Kabir Saheb manifest?]
[OPTIONS_HI: लहरतारा (काशी) | मानसरोवर | पुष्कर | त्रिवेणी]
[OPTIONS_PA: ਲਹਿਰਤਾਰਾ (ਕਾਸ਼ੀ) | ਮਾਨਸਰੋਵਰ | ਪੁਸ਼ਕਰ | ਤ੍ਰਿਵੇਣੀ]
[OPTIONS_EN: Lahartara (Kashi) | Mansarovar | Pushkar | Triveni]
[ANSWER_INDEX: 0]
[EXPLANATION_HI: काशी के लहरतारा तालाब में कमल पुष्प पर सतगुरु कबीर साहेब प्रकट हुए थे।]
[EXPLANATION_PA: ਕਾਸ਼ੀ ਦੇ ਲਹਿਰਤਾਰਾ ਸਰੋਵਰ ਵਿੱਚ ਕਮਲ ਫੁੱਲ ਉੱਤੇ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਪ੍ਰਗਟ ਹੋਏ ਸਨ।]
[EXPLANATION_EN: Satguru Kabir Saheb manifested on a lotus in the sacred Lahartara pond in Kashi.]
===NEXT===`,
    getBlankTemplate: (slotNumber) =>
      `[SLOT: ${slotNumber}]
[SOURCE_SLOT: ]
[SOURCE_KEY: ]
[QUESTION_HI: ]
[QUESTION_PA: ]
[QUESTION_EN: ]
[OPTIONS_HI: विकल्प 1 | विकल्प 2 | विकल्प 3 | विकल्प 4]
[OPTIONS_PA: ਵਿਕਲਪ 1 | ਵਿਕਲਪ 2 | ਵਿਕਲਪ 3 | ਵਿਕਲਪ 4]
[OPTIONS_EN: Option 1 | Option 2 | Option 3 | Option 4]
[ANSWER_INDEX: 0]
[EXPLANATION_HI: ]
[EXPLANATION_PA: ]
[EXPLANATION_EN: ]
===NEXT===`,
  },

  media: {
    templateType: 'media',
    badgeHi: 'मीडिया व दर्शन गैलरी (Slots #21, #31, #32)',
    tagsSummaryHi:
      '[SLOT] • [ORDER] • [MEDIA_TYPE: image|audio|video] • [TITLE_HI/PA/EN] • [MEDIA_URL] • [CAPTION_HI/PA/EN] • [TAGS]',
    hintHi:
      'मीडिया प्रविष्टि पेस्ट करें (#21 के लिए `image` + Cloudinary URL स्वतः `f_auto,q_auto` अनुकूलित व तीर्थ वॉलपेपर हेतु `teerth` टैग; #31 के लिए `audio`; #32 के लिए केवल Cloudinary `.mp4` `video`)।',
    getPlaceholder: (slotNumber) => {
      const mType = slotNumber === 31 ? 'audio' : slotNumber === 32 ? 'video' : 'image';
      const urlSample =
        mType === 'video'
          ? 'https://res.cloudinary.com/your-cloud/video/upload/v1/satsang.mp4'
          : mType === 'audio'
          ? 'https://res.cloudinary.com/your-cloud/video/upload/v1/bhajan.mp3'
          : 'https://res.cloudinary.com/h2q54ogt/image/upload/f_auto,q_auto/v1797260108/Charoyug_01.jpg';
      const tagSample =
        slotNumber === 32
          ? 'satsang, video'
          : slotNumber === 31
          ? 'bhajan, audio'
          : 'darshan, teerth, wallpaper';
      return `[SLOT: ${slotNumber}]
[ORDER: 1]
[MEDIA_TYPE: ${mType}]
[TITLE_HI: सतगुरु कबीर साहेब पावन दर्शन]
[TITLE_PA: ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਪਾਵਨ ਦਰਸ਼ਨ]
[TITLE_EN: Satguru Kabir Saheb Sacred Darshan]
[MEDIA_URL: ${urlSample}]
[CAPTION_HI: पावन सत्संग एवं दिव्य दर्शन छवि]
[CAPTION_PA: ਪਾਵਨ ਸਤਿਸੰਗ ਅਤੇ ਦਿਵਯ ਦਰਸ਼ਨ ਛਵੀ]
[CAPTION_EN: Sacred Satsang & Divine Darshan]
[TAGS: ${tagSample}]
===NEXT===`;
    },
    getBlankTemplate: (slotNumber) => {
      const mType = slotNumber === 31 ? 'audio' : slotNumber === 32 ? 'video' : 'image';
      const defaultTags = slotNumber === 21 ? 'darshan, teerth' : '';
      return `[SLOT: ${slotNumber}]
[ORDER: 1]
[MEDIA_TYPE: ${mType}]
[TITLE_HI: ]
[TITLE_PA: ]
[TITLE_EN: ]
[MEDIA_URL: ]
[CAPTION_HI: ]
[CAPTION_PA: ]
[CAPTION_EN: ]
[TAGS: ${defaultTags}]
===NEXT===`;
    },
  },

  sanskar_baal: {
    templateType: 'sanskar_baal',
    badgeHi: 'गृहस्थ संस्कार एवं बाल वाटिका (Slot #60)',
    tagsSummaryHi:
      '[SLOT: 60] • [SUB_TYPE: sanskar|baal_vatika] • [ORDER] • [TITLE_HI/PA/EN] • [DOHA] • [RITUAL_STEPS_HI/PA/EN] • [KATHA_HI/PA/EN] • [BAL_SANKALP_HI/PA/EN] • [BHAVARTH_HI/PA/EN] • [ACHARAN_HI/PA/EN]',
    hintHi:
      'स्लॉट #60 के लिए `[SUB_TYPE: sanskar]` (संस्कार विधि + चरण + दोहा + अर्थ) या `[SUB_TYPE: baal_vatika]` (बाल साखी + `[KATHA]` + `[BAL_SANKALP]`) पेस्ट करें।',
    getPlaceholder: (slotNumber) => `[SLOT: ${slotNumber}]
[SUB_TYPE: sanskar]
[ORDER: 7]
[TITLE_HI: ७. पावन संत-आगमन व गृह-सत्संग संस्कार]
[TITLE_PA: ੭. ਪਾਵਨ ਸੰਤ-ਆਗਮਨ ਅਤੇ ਗ੍ਰਿਹ-ਸਤਿਸੰਗ ਸੰਸਕਾਰ]
[TITLE_EN: 7. Sacred Saint Welcome & Home Satsang]
[RITUAL_STEPS_HI]
संत-महात्माओं के आगमन पर विनम्र दंडवत व आसन अर्पण।
चौका आरती व सत्यनाम सुमिरन के साथ सात्विक भोजन सेवा।
[RITUAL_STEPS_PA]
ਸੰਤ-ਮਹਾਤਮਾਵਾਂ ਦੇ ਆਗਮਨ ਉੱਤੇ ਨਿਮਰ ਪ੍ਰਣਾਮ ਅਤੇ ਆਸਣ ਅਰਪਣ।
ਚੌਕਾ ਆਰਤੀ ਤੇ ਸਤਯਨਾਮ ਸਿਮਰਨ ਨਾਲ ਸਾਤਵਿਕ ਭੋਜਨ ਸੇਵਾ।
[RITUAL_STEPS_EN]
Humble greeting and offering a clean seat to visiting saints.
Performing Chouka Aarti, Satyanaam remembrance, and pure vegetarian meal service.
[DOHA]
संत मिलन को चालिये, तज माया अभिमान।
ज्यों ज्यों पग आगे धरै, कोटिन यज्ञ समान॥
[BHAVARTH_HI]
संत समागम अहंकार मिटाकर घर में आध्यात्मिक शांति और सत्य आचरण स्थापित करता है।
[BHAVARTH_PA]
ਸੰਤ ਸਮਾਗਮ ਹੰਕਾਰ ਮਿਟਾ ਕੇ ਘਰ ਵਿੱਚ ਸ਼ਾਂਤੀ ਅਤੇ ਸੱਚਾ ਆਚਰਣ ਸਥਾਪਿਤ ਕਰਦਾ ਹੈ।
[BHAVARTH_EN]
Satsang with holy souls dissolves ego and brings harmony into the household.
[ACHARAN_HI]
घर में आए हर अतिथि व साधक का सादगी व प्रेम से सत्कार करें।
===NEXT===

[SLOT: ${slotNumber}]
[SUB_TYPE: baal_vatika]
[ORDER: 4]
[TITLE_HI: बाल कथा ४: सत्य बोलने का साहस]
[TITLE_PA: ਬਾਲ ਕਥਾ ੪: ਸੱਚ ਬੋਲਣ ਦਾ ਸਾਹਸ]
[TITLE_EN: 4. Story: Courage to Speak Truth]
[AGE_GROUP: ५–१२ वर्ष]
[DOHA]
साँच बराबर तप नहीं, झूठ बराबर पाप।
जाके हिरदै साँच है, ताके हिरदै आप॥
[KATHA_HI]
एक बालक ने खेलते समय भूलवश मिट्टी का घड़ा तोड़ दिया, पर उसने बिना डरे सच स्वीकार किया। सच सुनकर गुरुजी ने उसे क्षमा कर आशीर्वाद दिया।
[KATHA_PA]
ਇੱਕ ਬਾਲਕ ਨੇ ਖੇਡਦੇ ਸਮੇਂ ਭੁੱਲ ਨਾਲ ਮਿੱਟੀ ਦਾ ਘੜਾ ਤੋੜ ਦਿੱਤਾ, ਪਰ ਉਸ ਨੇ ਨਿਡਰ ਹੋ ਕੇ ਸੱਚ ਦੱਸ ਦਿੱਤਾ। ਗੁਰੂ ਜੀ ਨੇ ਉਸ ਨੂੰ ਆਸ਼ੀਰਵਾਦ ਦਿੱਤਾ।
[KATHA_EN]
When a child accidentally broke a clay pot, speaking truth fearlessly earned gentle appreciation and trust.
[BAL_SANKALP_HI]
आज मैं हर परिस्थिति में बिना डरे सच बोलूँगा।
[BAL_SANKALP_PA]
ਅੱਜ ਮੈਂ ਹਰ ਹਾਲਤ ਵਿੱਚ ਨਿਡਰ ਹੋ ਕੇ ਸੱਚ ਬੋਲਾਂਗਾ।
[BAL_SANKALP_EN]
Today I will always speak the truth without fear.
===NEXT===`,
    getBlankTemplate: (slotNumber) => `[SLOT: ${slotNumber}]
[SUB_TYPE: sanskar]
[ORDER: 1]
[TITLE_HI: ]
[TITLE_PA: ]
[TITLE_EN: ]
[RITUAL_STEPS_HI]

[RITUAL_STEPS_PA]

[RITUAL_STEPS_EN]

[DOHA]

[BHAVARTH_HI]

[BHAVARTH_PA]

[BHAVARTH_EN]

[ACHARAN_HI]

[KATHA_HI]

[KATHA_PA]

[KATHA_EN]

[BAL_SANKALP_HI]

[BAL_SANKALP_PA]

[BAL_SANKALP_EN]

===NEXT===`,
  },
};

export function getArchetypeTemplateMeta(
  slotNumber: number,
  slot33SubMode: Slot33SubMode = 'sakhi_11step'
): ArchetypeTemplateMeta | null {
  const tType = getTemplateTypeForSlot(slotNumber, slot33SubMode);
  if (tType === 'no_paste') return null;
  return ARCHETYPE_TEMPLATES[tType];
}

// ---------------------------------------------------------------------------
// Round-Trip Smart Paste Serializer (Record -> Archetype Smart Paste Blocks)
// ---------------------------------------------------------------------------

function readLoc(val: unknown): { hi: string; pb: string; en: string } {
  if (!val) return { hi: '', pb: '', en: '' };
  if (typeof val === 'string') {
    const clean = stripSmartPasteTags(val).trim();
    return { hi: clean, pb: '', en: '' };
  }
  if (typeof val === 'object' && !Array.isArray(val)) {
    const o = val as Record<string, unknown>;
    return {
      hi: stripSmartPasteTags(String(o.hi ?? o.hindi ?? '')).trim(),
      pb: stripSmartPasteTags(String(o.pb ?? o.pa ?? o.punjabi ?? '')).trim(),
      en: stripSmartPasteTags(String(o.en ?? o.english ?? '')).trim(),
    };
  }
  return { hi: '', pb: '', en: '' };
}

function readLinesTriple(raw: Record<string, unknown>): { hi: string; pb: string; en: string } {
  const toStr = (v: unknown): string => {
    if (Array.isArray(v)) {
      return v.map((x) => stripSmartPasteTags(String(x ?? '')).trim()).filter(Boolean).join('\n');
    }
    if (typeof v === 'string') return stripSmartPasteTags(v).trim();
    return '';
  };

  if (raw.lines && typeof raw.lines === 'object' && !Array.isArray(raw.lines)) {
    const lo = raw.lines as Record<string, unknown>;
    return {
      hi: toStr(lo.hi ?? lo.devanagari ?? lo.hindi),
      pb: toStr(lo.pb ?? lo.pa ?? lo.gurmukhi),
      en: toStr(lo.en ?? lo.english ?? lo.roman),
    };
  }

  return {
    hi: toStr(raw.moolDevanagari ?? raw.lines ?? raw.verseHi ?? raw.text ?? raw.content),
    pb: toStr(raw.moolGurmukhi ?? raw.versePb ?? raw.pbLines),
    en: toStr(raw.moolRoman ?? raw.verseEn ?? raw.enLines),
  };
}

function readShabdarthByLang(rawShab: unknown): { hi: string; pb: string; en: string; flat: string } {
  const hiLines: string[] = [];
  const pbLines: string[] = [];
  const enLines: string[] = [];
  const flatPairs: string[] = [];

  if (rawShab && typeof rawShab === 'object' && !Array.isArray(rawShab)) {
    const so = rawShab as Record<string, unknown>;
    const extractList = (arr: unknown, out: string[]) => {
      if (!Array.isArray(arr)) return;
      arr.forEach((e) => {
        if (!e || typeof e !== 'object') return;
        const eo = e as Record<string, unknown>;
        const w = stripSmartPasteTags(String(eo.word ?? '')).trim();
        const m =
          typeof eo.meaning === 'string'
            ? stripSmartPasteTags(eo.meaning).trim()
            : stripSmartPasteTags(String((eo.meaning as Record<string, unknown>)?.hi ?? '')).trim();
        if (w && m) out.push(`${w}: ${m}`);
      });
    };
    extractList(so.hi, hiLines);
    extractList(so.pb ?? so.pa, pbLines);
    extractList(so.en, enLines);
  } else if (Array.isArray(rawShab)) {
    rawShab.forEach((entry) => {
      if (!entry || typeof entry !== 'object') return;
      const eo = entry as Record<string, unknown>;
      const wHi = stripSmartPasteTags(String(eo.word ?? '')).trim();
      const wPb = stripSmartPasteTags(String(eo.wordPb ?? wHi)).trim();
      const wEn = stripSmartPasteTags(String(eo.wordEn ?? wHi)).trim();
      const m = readLoc(eo.meaning);
      if (wHi && m.hi) {
        hiLines.push(`${wHi}: ${m.hi}`);
        flatPairs.push(`${wHi}: ${m.hi}`);
      }
      if (wPb && m.pb) pbLines.push(`${wPb}: ${m.pb}`);
      if (wEn && m.en) enLines.push(`${wEn}: ${m.en}`);
    });
  }

  return {
    hi: hiLines.join('\n'),
    pb: pbLines.join('\n'),
    en: enLines.join('\n'),
    flat: flatPairs.join(' | '),
  };
}

export function serializeRecordToSmartPaste(
  slotNumber: number,
  raw: Record<string, unknown>,
  slot33SubMode: Slot33SubMode = 'sakhi_11step',
  indexFallback = 1
): string {
  const tType = getTemplateTypeForSlot(slotNumber, slot33SubMode);
  if (tType === 'no_paste') return '';

  const lines: string[] = [`[SLOT: ${slotNumber}]`];
  const pushTag = (tag: string, value?: string | number) => {
    const str = value === undefined || value === null ? '' : String(value).trim();
    if (!str) return;
    lines.push(`[${tag}: ${str}]`);
  };
  const pushBlock = (tag: string, value?: string) => {
    const str = String(value ?? '').trim();
    if (!str) return;
    lines.push(`[${tag}]`, str);
  };

  if (tType === 'nitnem') {
    const title = readLoc(raw.title);
    const body = readLinesTriple(raw);
    const bh = readLoc(raw.bhavarth);
    const jm = readLoc(raw.lifeMessage ?? raw.jeevanSandesh ?? raw.chintan ?? raw.contemplation);
    const sh = readShabdarthByLang(raw.shabdarth ?? raw.wordMeanings ?? raw.glossary);
    const chapterTagValue =
      typeof raw.chapterNumber === 'number' && Number.isFinite(raw.chapterNumber)
        ? String(raw.chapterNumber)
        : String(raw.sectionId || raw.chapter || 'prabhat');
    pushTag('CHAPTER', chapterTagValue);
    pushTag('ORDER', Number(raw.orderNumber ?? raw.order ?? indexFallback) || indexFallback);
    pushTag('TITLE_HI', title.hi);
    pushTag('TITLE_PA', title.pb);
    pushTag('TITLE_EN', title.en);

    if (Array.isArray(raw.verses) && raw.verses.length > 0) {
      const pairBlocks: string[] = [];
      raw.verses.forEach((vItem) => {
        if (!vItem || typeof vItem !== 'object') return;
        const vo = vItem as Record<string, unknown>;
        const vLines = readLinesTriple(vo);
        const vBh = readLoc(vo.bhavarth);
        const stanzaParts: string[] = [];
        if (vLines.hi) stanzaParts.push(vLines.hi);
        if (vBh.hi) stanzaParts.push(`|| HI: ${purifyCommentaryText(vBh.hi, 'hi')}`);
        if (vBh.pb) stanzaParts.push(`|| PA: ${purifyCommentaryText(vBh.pb, 'pb')}`);
        if (vBh.en) stanzaParts.push(`|| EN: ${purifyCommentaryText(vBh.en, 'en')}`);
        if (stanzaParts.length > 0) pairBlocks.push(stanzaParts.join('\n'));
      });
      if (pairBlocks.length > 0) {
        pushBlock('VERSE_PAIRS', pairBlocks.join('\n\n'));
      }
    } else {
      pushBlock('BODY_HI', body.hi);
      pushBlock('BODY_PA', body.pb);
      pushBlock('BODY_EN', body.en);
      pushBlock('BHAVARTH_HI', purifyCommentaryText(bh.hi, 'hi'));
      pushBlock('BHAVARTH_PA', purifyCommentaryText(bh.pb, 'pb'));
      pushBlock('BHAVARTH_EN', purifyCommentaryText(bh.en, 'en'));
    }
    pushBlock('JEEVAN_SANDESH_HI', purifyCommentaryText(jm.hi, 'hi'));
    pushBlock('JEEVAN_SANDESH_PA', purifyCommentaryText(jm.pb, 'pb'));
    pushBlock('JEEVAN_SANDESH_EN', purifyCommentaryText(jm.en, 'en'));
    pushBlock('GLOSSARY', sh.hi);
  } else if (tType === 'sggs_shabad') {
    const title = readLoc(raw.title);
    const body = readLinesTriple(raw);
    const sh = readShabdarthByLang(raw.shabdarth ?? raw.wordMeanings);
    const bh = readLoc(raw.bhavarth);
    const ch = readLoc(raw.chintan ?? raw.contemplation);
    const ac = readLoc(raw.acharana ?? raw.practicalApplication);
    const sm = readLoc(raw.samarpan ?? raw.samarpanPrayer);
    pushTag('CHAPTER', Number(raw.chapterNum ?? raw.chapterNumber ?? 1) || 1);
    pushTag('ANG', Number(raw.ang ?? 0) || '');
    pushTag('TITLE_HI', title.hi);
    pushTag('TITLE_PA', title.pb);
    pushTag('TITLE_EN', title.en);
    pushBlock('GURMUKHI', body.pb);
    pushBlock('DEVANAGARI', body.hi);
    pushBlock('ROMAN', body.en);
    pushBlock('SHABDARTH_HI', sh.hi);
    pushBlock('SHABDARTH_PA', sh.pb);
    pushBlock('SHABDARTH_EN', sh.en);
    pushBlock('BHAVARTH_HI', purifyCommentaryText(bh.hi, 'hi'));
    pushBlock('BHAVARTH_PA', purifyCommentaryText(bh.pb, 'pb'));
    pushBlock('BHAVARTH_EN', purifyCommentaryText(bh.en, 'en'));
    pushBlock('CHINTAN_HI', purifyCommentaryText(ch.hi, 'hi'));
    pushBlock('CHINTAN_PA', purifyCommentaryText(ch.pb, 'pb'));
    pushBlock('CHINTAN_EN', purifyCommentaryText(ch.en, 'en'));
    pushBlock('ACHARAN_HI', purifyCommentaryText(ac.hi, 'hi'));
    pushBlock('ACHARAN_PA', purifyCommentaryText(ac.pb, 'pb'));
    pushBlock('ACHARAN_EN', purifyCommentaryText(ac.en, 'en'));
    pushBlock('SAMARPAN_HI', purifyCommentaryText(sm.hi, 'hi'));
    pushBlock('SAMARPAN_PA', purifyCommentaryText(sm.pb, 'pb'));
    pushBlock('SAMARPAN_EN', purifyCommentaryText(sm.en, 'en'));
  } else if (tType === 'kabir_sagar_dialogue') {
    const prasang = readLoc(raw.prasangPrishthabhumi ?? raw.prasang ?? raw.context);
    const doha = Array.isArray(raw.mulvani)
      ? raw.mulvani.join('\n')
      : readLinesTriple({ ...raw, lines: raw.mulvani ?? raw.lines }).hi;
    const bh = readLoc(raw.saralBhavarth ?? raw.bhavarth);
    const deep = readLoc(raw.deepInsight);
    const discObj = raw.dailyDiscipline as Record<string, unknown> | undefined;
    const disc = discObj && typeof discObj === 'object' && 'actionStep' in discObj
      ? readLoc(discObj.actionStep)
      : readLoc(raw.dailyDiscipline);

    pushTag('SECTION_ID', String(raw.sectionId || 'ks-bodh-1'));
    pushBlock('PRASANG', purifyCommentaryText(prasang.hi, 'hi'));
    const dialogues = Array.isArray(raw.dialogues) ? (raw.dialogues as Array<Record<string, unknown>>) : [];
    dialogues.forEach((d) => {
      const role = String(d.role || '').toLowerCase();
      const speakerHi = String((d.speaker as Record<string, unknown>)?.hi ?? '');
      const textVal = readLoc(d.text).hi;
      if (!textVal) return;
      if (role === 'satguru' || speakerHi.includes('कबीर')) {
        pushBlock('SATGURU_VANI', purifyCommentaryText(textVal, 'hi'));
      } else {
        pushBlock('JIGYASA', purifyCommentaryText(textVal, 'hi'));
      }
    });
    pushBlock('DOHA', doha);
    pushBlock('SARAL_BHAVARTH_HI', purifyCommentaryText(bh.hi, 'hi'));
    pushBlock('SARAL_BHAVARTH_PA', purifyCommentaryText(bh.pb, 'pb'));
    pushBlock('SARAL_BHAVARTH_EN', purifyCommentaryText(bh.en, 'en'));
    pushBlock('DEEP_INSIGHT', purifyCommentaryText(deep.hi, 'hi'));
    pushBlock('DAILY_DISCIPLINE', purifyCommentaryText(disc.hi, 'hi'));
  } else if (tType === 'granth_5step') {
    const title = readLoc(raw.title);
    const body = readLinesTriple(raw);
    const moolVani = body.hi || (typeof raw.verseHi === 'string' ? raw.verseHi : '');
    const sh = readShabdarthByLang(raw.shabdarth ?? raw.wordMeanings);
    const bh = readLoc(raw.bhavarth ?? raw.inwardEssenceHi);
    const ch = readLoc(raw.contemplation ?? raw.chintan ?? raw.outwardImageryHi);
    const ac = readLoc(raw.practicalApplication ?? raw.acharana ?? raw.practicalSadhanaHi);
    const sm = readLoc(raw.samarpanPrayer ?? raw.samarpan);
    pushTag('CHAPTER', String(raw.chapterNumber ?? raw.chapter ?? raw.sectionId ?? raw.ang ?? '1'));
    pushTag('ORDER', Number(raw.orderNumber ?? raw.number ?? raw.order ?? indexFallback) || indexFallback);
    pushTag('TITLE_HI', title.hi || String(raw.titleHi || ''));
    pushTag('TITLE_PA', title.pb || String(raw.titlePb || ''));
    pushTag('TITLE_EN', title.en || String(raw.titleEn || ''));
    pushBlock('MOOL_VANI', moolVani);
    pushBlock('SHABDARTH_HI', sh.hi || String(raw.outwardImageryHi || ''));
    pushBlock('SHABDARTH_PA', sh.pb || String(raw.outwardImageryPb || ''));
    pushBlock('SHABDARTH_EN', sh.en || String(raw.outwardImageryEn || ''));
    pushBlock('BHAVARTH_HI', purifyCommentaryText(bh.hi || String(raw.inwardEssenceHi || ''), 'hi'));
    pushBlock('BHAVARTH_PA', purifyCommentaryText(bh.pb || String(raw.inwardEssencePb || ''), 'pb'));
    pushBlock('BHAVARTH_EN', purifyCommentaryText(bh.en || String(raw.inwardEssenceEn || ''), 'en'));
    pushBlock('CHINTAN_HI', purifyCommentaryText(ch.hi, 'hi'));
    pushBlock('CHINTAN_PA', purifyCommentaryText(ch.pb, 'pb'));
    pushBlock('CHINTAN_EN', purifyCommentaryText(ch.en, 'en'));
    pushBlock('ACHARAN_HI', purifyCommentaryText(ac.hi || String(raw.practicalSadhanaHi || ''), 'hi'));
    pushBlock('ACHARAN_PA', purifyCommentaryText(ac.pb || String(raw.practicalSadhanaPb || ''), 'pb'));
    pushBlock('ACHARAN_EN', purifyCommentaryText(ac.en || String(raw.practicalSadhanaEn || ''), 'en'));
    pushBlock('SAMARPAN_HI', purifyCommentaryText(sm.hi, 'hi'));
    pushBlock('SAMARPAN_PA', purifyCommentaryText(sm.pb, 'pb'));
    pushBlock('SAMARPAN_EN', purifyCommentaryText(sm.en, 'en'));
  } else if (tType === 'sakhi_11step') {
    const arth = readLoc(raw.step1Arth ?? raw.bhavarth);
    const sandarbh = readLoc(raw.step2Sandarbh ?? raw.context);
    const sh = readShabdarthByLang(raw.step3Shabdarth ?? raw.shabdarth ?? raw.wordMeanings);
    const mool = readLinesTriple({ ...raw, lines: raw.step1MoolVani ?? raw.lines }).hi;
    pushTag('SAKHI_NO', Number(raw.sakhiNumber ?? raw.sakhiNo ?? raw.orderNumber ?? raw.order ?? indexFallback) || indexFallback);
    pushTag('GRANTH', String(raw.granth || 'सतगुरु कबीर साखी संग्रह'));
    pushTag('ANG_NAME', String(raw.angName || raw.category || 'गुरुदेव को अंग'));
    pushBlock('STEP_1_MOOL_VANI', mool);
    pushBlock('STEP_1_ARTH_HI', purifyCommentaryText(arth.hi, 'hi'));
    pushBlock('STEP_1_ARTH_PA', purifyCommentaryText(arth.pb, 'pb'));
    pushBlock('STEP_1_ARTH_EN', purifyCommentaryText(arth.en, 'en'));
    pushBlock('STEP_1_PATH_VIDHI_HI', purifyCommentaryText(String(raw.step1PathVidhiHi || ''), 'hi'));
    pushBlock('STEP_2_SANDARBH_HI', purifyCommentaryText(sandarbh.hi, 'hi'));
    pushBlock('STEP_2_SANDARBH_PA', purifyCommentaryText(sandarbh.pb, 'pb'));
    pushBlock('STEP_2_SANDARBH_EN', purifyCommentaryText(sandarbh.en, 'en'));
    pushBlock('STEP_3_SHABDARTH', sh.flat || sh.hi);
    pushBlock('STEP_4_BHAVARTH_HI', purifyCommentaryText(String(raw.step4BhavarthHi || ''), 'hi'));
    pushBlock('STEP_4_PRERNA_HI', purifyCommentaryText(String(raw.step4PrernaHi || ''), 'hi'));
    pushBlock('STEP_4_MANTHAN_HI', purifyCommentaryText(String(raw.step4ManthanHi || ''), 'hi'));
    pushBlock('STEP_5_QUIZ', String(raw.step5QuizRaw || ''));
    pushBlock('STEP_6_RAHASYA_HI', purifyCommentaryText(String(raw.step6RahasyaHi || ''), 'hi'));
    pushBlock('STEP_6_NISHKARSH_HI', purifyCommentaryText(String(raw.step6NishkarshHi || ''), 'hi'));
    pushBlock('STEP_7_SHIKSHA_HI', purifyCommentaryText(String(raw.step7ShikshaHi || ''), 'hi'));
    pushBlock('STEP_8_SAMANANTAR', purifyCommentaryText(String(raw.step8Samanantar || ''), 'hi'));
    pushBlock('STEP_9_CHINTAN_HI', purifyCommentaryText(String(raw.step9ChintanHi || ''), 'hi'));
    pushBlock('STEP_10_DHYAN_HI', purifyCommentaryText(String(raw.step10DhyanHi || ''), 'hi'));
    pushBlock('STEP_11_AASHIRVAD_HI', purifyCommentaryText(String(raw.step11AashirvadHi || ''), 'hi'));
    pushBlock('STEP_11_SANKALP_HI', purifyCommentaryText(String(raw.step11SankalpHi || ''), 'hi'));
  } else if (tType === 'rehatnama') {
    const ruleText = readLoc(raw.ruleText ?? raw.lines);
    const body = readLinesTriple(raw);
    pushTag('RULE', Number(raw.ruleNumber ?? raw.rule ?? raw.orderNumber ?? raw.order ?? indexFallback) || indexFallback);
    pushBlock('TEXT_HI', purifyCommentaryText(ruleText.hi || body.hi, 'hi'));
    pushBlock('TEXT_PA', purifyCommentaryText(ruleText.pb || body.pb, 'pb'));
    pushBlock('TEXT_EN', purifyCommentaryText(ruleText.en || body.en, 'en'));
  } else if (tType === 'acharya_parampara') {
    const name = readLoc(raw.name ?? raw.title);
    const gaddi = readLoc(raw.gaddi ?? raw.seat);
    const note = readLoc(raw.note ?? raw.bhavarth ?? raw.desc);
    pushTag('VANSH', Number(raw.vanshNumber ?? raw.vansh ?? raw.orderNumber ?? raw.order ?? indexFallback) || indexFallback);
    pushTag('NAME_HI', purifyCommentaryText(name.hi, 'hi'));
    pushTag('NAME_PA', purifyCommentaryText(name.pb, 'pb'));
    pushTag('NAME_EN', purifyCommentaryText(name.en, 'en'));
    pushTag('PRAKATYA', String(raw.prakatya || ''));
    pushTag('CHADAR_TILAK', String(raw.chadarTilak || ''));
    pushTag('GADDI_HI', purifyCommentaryText(gaddi.hi, 'hi'));
    pushTag('GADDI_PA', purifyCommentaryText(gaddi.pb, 'pb'));
    pushTag('GADDI_EN', purifyCommentaryText(gaddi.en, 'en'));
    pushTag('SATLOK_GAMAN', String(raw.satlokGaman || ''));
    pushBlock('NOTE_HI', purifyCommentaryText(note.hi, 'hi'));
    pushBlock('NOTE_PA', purifyCommentaryText(note.pb, 'pb'));
    pushBlock('NOTE_EN', purifyCommentaryText(note.en, 'en'));
  } else if (tType === 'quiz') {
    const q = readLoc(raw.question ?? raw.title);
    const exp = readLoc(raw.explanation ?? raw.bhavarth);
    const opts = (raw.options && typeof raw.options === 'object' ? raw.options : {}) as Record<string, unknown>;
    const toOpts = (v: unknown) =>
      Array.isArray(v) ? v.map((x) => String(x ?? '').trim()).filter(Boolean).join(' | ') : '';
    pushTag('SOURCE_SLOT', String(raw.sourceSlot ?? ''));
    pushTag('SOURCE_KEY', String(raw.sourceKey ?? ''));
    pushTag('QUESTION_HI', purifyCommentaryText(q.hi, 'hi'));
    pushTag('QUESTION_PA', purifyCommentaryText(q.pb, 'pb'));
    pushTag('QUESTION_EN', purifyCommentaryText(q.en, 'en'));
    pushTag('OPTIONS_HI', purifyCommentaryText(toOpts(opts.hi), 'hi'));
    pushTag('OPTIONS_PA', purifyCommentaryText(toOpts(opts.pb ?? opts.pa), 'pb'));
    pushTag('OPTIONS_EN', purifyCommentaryText(toOpts(opts.en), 'en'));
    pushTag('ANSWER_INDEX', Number(raw.correctIndex ?? raw.answerIndex ?? 0));
    pushBlock('EXPLANATION_HI', purifyCommentaryText(exp.hi, 'hi'));
    pushBlock('EXPLANATION_PA', purifyCommentaryText(exp.pb, 'pb'));
    pushBlock('EXPLANATION_EN', purifyCommentaryText(exp.en, 'en'));
  } else if (tType === 'sanskar_baal') {
    const subType = String(raw.subType || 'sanskar') === 'baal_vatika' ? 'baal_vatika' : 'sanskar';
    const title = readLoc(raw.title);
    const doha = readLinesTriple({ ...raw, lines: raw.doha ?? raw.sakhi ?? raw.lines }).hi;
    const steps = readLinesTriple({ ...raw, lines: raw.ritualSteps ?? raw.steps });
    const bh = readLoc(raw.meaning ?? raw.bhavarth);
    const ac = readLoc(raw.practicalGuidance ?? raw.acharana);
    const katha = readLoc(raw.katha);
    const sankalp = readLoc(raw.balSankalp);
    pushTag('SUB_TYPE', subType);
    pushTag('ORDER', Number(raw.orderNumber ?? raw.order ?? indexFallback) || indexFallback);
    pushTag('TITLE_HI', purifyCommentaryText(title.hi, 'hi'));
    pushTag('TITLE_PA', purifyCommentaryText(title.pb, 'pb'));
    pushTag('TITLE_EN', purifyCommentaryText(title.en, 'en'));
    pushBlock('DOHA', doha);
    if (subType === 'sanskar') {
      pushBlock('RITUAL_STEPS_HI', steps.hi);
      pushBlock('RITUAL_STEPS_PA', steps.pb);
      pushBlock('RITUAL_STEPS_EN', steps.en);
      pushBlock('BHAVARTH_HI', purifyCommentaryText(bh.hi, 'hi'));
      pushBlock('BHAVARTH_PA', purifyCommentaryText(bh.pb, 'pb'));
      pushBlock('BHAVARTH_EN', purifyCommentaryText(bh.en, 'en'));
      pushBlock('ACHARAN_HI', purifyCommentaryText(ac.hi, 'hi'));
      pushBlock('ACHARAN_PA', purifyCommentaryText(ac.pb, 'pb'));
      pushBlock('ACHARAN_EN', purifyCommentaryText(ac.en, 'en'));
    } else {
      pushBlock('KATHA_HI', purifyCommentaryText(katha.hi, 'hi'));
      pushBlock('KATHA_PA', purifyCommentaryText(katha.pb, 'pb'));
      pushBlock('KATHA_EN', purifyCommentaryText(katha.en, 'en'));
      pushBlock('BAL_SANKALP_HI', purifyCommentaryText(sankalp.hi, 'hi'));
      pushBlock('BAL_SANKALP_PA', purifyCommentaryText(sankalp.pb, 'pb'));
      pushBlock('BAL_SANKALP_EN', purifyCommentaryText(sankalp.en, 'en'));
    }
  } else if (tType === 'media') {
    const title = readLoc(raw.title);
    const cap = readLoc(raw.subtitle ?? raw.caption ?? raw.bhavarth);
    const mType = String(raw.mediaType || (slotNumber === 31 ? 'audio' : slotNumber === 32 ? 'video' : 'image'));
    const url = String(raw.mediaUrl || raw.imageUrl || raw.videoUrl || raw.audioUrl || '');
    const tags = Array.isArray(raw.tags) ? raw.tags.join(', ') : '';
    pushTag('ORDER', Number(raw.orderNumber ?? raw.order ?? indexFallback) || indexFallback);
    pushTag('MEDIA_TYPE', mType);
    pushTag('TITLE_HI', purifyCommentaryText(title.hi, 'hi'));
    pushTag('TITLE_PA', purifyCommentaryText(title.pb, 'pb'));
    pushTag('TITLE_EN', purifyCommentaryText(title.en, 'en'));
    pushTag('MEDIA_URL', url);
    pushTag('CAPTION_HI', purifyCommentaryText(cap.hi, 'hi'));
    pushTag('CAPTION_PA', purifyCommentaryText(cap.pb, 'pb'));
    pushTag('CAPTION_EN', purifyCommentaryText(cap.en, 'en'));
    pushTag('TAGS', tags);
  } else {
    // general_vani
    const title = readLoc(raw.title);
    const body = readLinesTriple(raw);
    const bh = readLoc(raw.bhavarth);
    pushTag('CHAPTER', Number(raw.chapterNumber ?? raw.chapterNum ?? 1) || 1);
    pushTag('ORDER', Number(raw.orderNumber ?? raw.order ?? indexFallback) || indexFallback);
    pushTag('TITLE_HI', title.hi);
    pushTag('TITLE_PA', title.pb);
    pushTag('TITLE_EN', title.en);
    pushBlock('BODY_HI', body.hi);
    pushBlock('BODY_PA', body.pb);
    pushBlock('BODY_EN', body.en);
    pushBlock('BHAVARTH_HI', purifyCommentaryText(bh.hi, 'hi'));
    pushBlock('BHAVARTH_PA', purifyCommentaryText(bh.pb, 'pb'));
    pushBlock('BHAVARTH_EN', purifyCommentaryText(bh.en, 'en'));
  }

  lines.push('===NEXT===');
  return lines.join('\n');
}

export function serializeSlotRecordsToSmartPaste(
  slotNumber: number,
  rawItems: Record<string, unknown>[],
  slot33SubMode: Slot33SubMode = 'sakhi_11step'
): string {
  const tType = getTemplateTypeForSlot(slotNumber, slot33SubMode);
  if (tType === 'no_paste') return '';
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    return ARCHETYPE_TEMPLATES[tType].getBlankTemplate(slotNumber);
  }
  return rawItems
    .map((item, idx) => serializeRecordToSmartPaste(slotNumber, item, slot33SubMode, idx + 1))
    .filter(Boolean)
    .join('\n\n');
}
