import React, { useState, useMemo } from 'react';
import {
  BookOpen,
  Compass,
  Feather,
  Layers,
  ShieldCheck,
  ArrowUp,
  ArrowDown,
  ChevronRight,
} from 'lucide-react';
import { Language } from '../types';
import { useAppTheme } from '../theme/ThemeContext';
import { sacredHaptics } from '../services/haptics';

type TrilingualText = { hi: string; pb: string; en: string };
type ThreeLokaId = 'urdhva' | 'madhya' | 'adho';
type GuideTabId = 'lokas-dehas' | 'three-lokas' | 'six-bodies' | 'twelve-virtues' | 'twentyfive-prakritis';

export interface FourteenLokaItem {
  id: number;
  realmGroup: ThreeLokaId;
  lokaName: TrilingualText;
  dehaName: TrilingualText;
  essence: TrilingualText;
  guidance: TrilingualText;
  accentHex: string;
  bandLightHex: string;
  bandDarkHex: string;
}

export const THREE_LOKAS_GUIDE: Array<{
  id: ThreeLokaId;
  title: TrilingualText;
  span: TrilingualText;
  nature: TrilingualText;
  satguruInsight: TrilingualText;
  accentHex: string;
}> = [
  {
    id: 'urdhva',
    title: {
      hi: 'ऊर्ध्व लोक (लौकिक-आध्यात्मिक ऊर्ध्व मण्डल)',
      pb: 'ਊਰਧਵ ਲੋਕ (ਉੱਚ-ਅਧਿਆਤਮਿਕ ਮੰਡਲ)',
      en: 'Urdhva Loka (Upper Luminous Realms)',
    },
    span: {
      hi: 'लोक १ से ६ (सतलोक से भुवर्लोक)',
      pb: 'ਲੋਕ ੧ ਤੋਂ ੬ (ਸਤਲੋਕ ਤੋਂ ਭੁਵਰਲੋਕ)',
      en: 'Lokas 1 to 6 (Satlok down to Bhuvarlok)',
    },
    nature: {
      hi: 'सत्त्वगुण, ज्योति, सूक्ष्म विवेक और सतलोक-अमरता की ओर ऊर्ध्वमुखी चेतना के स्तर। सबसे ऊपर सतलोक (सत्यनाम का निज धाम) अविनाशी है।',
      pb: 'ਸਤੋਗੁਣ, ਜੋਤਿ, ਸੂਖਮ ਵਿਵੇਕ ਅਤੇ ਸਤਲੋਕ-ਅਮਰਤਾ ਵੱਲ ਉੱਚੀ ਚੇਤਨਾ ਦੇ ਪੱਧਰ। ਸਭ ਤੋਂ ਉੱਪਰ ਸਤਲੋਕ (ਸਤਯਨਾਮ ਦਾ ਨਿਜ ਧਾਮ) ਅਵਿਨਾਸ਼ੀ ਹੈ।',
      en: 'Higher realms of luminosity, sattvic harmony, and ascending awareness culminating at immutable Satlok, the true abode of Satyanaam.',
    },
    satguruInsight: {
      hi: 'सतगुरु कबीर साहेब फरमाते हैं कि तप, स्वर्ग और ऊपर के मंडल भी अनित्य हैं — केवल सत्यनाम से ही सुरत परम सतलोक में ठहरती है।',
      pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਫ਼ਰਮਾਉਂਦੇ ਹਨ ਕਿ ਤਪ, ਸਵਰਗ ਅਤੇ ਉੱਪਰਲੇ ਮੰਡਲ ਵੀ ਅਨਿੱਤ ਹਨ — ਕੇਵਲ ਸਤਯਨਾਮ ਨਾਲ ਹੀ ਸੁਰਤਿ ਸਤਲੋਕ ਵਿੱਚ ਠਹਿਰਦੀ ਹੈ।',
      en: 'Satguru Kabir Saheb teaches that even upper heavens remain within time unless Surat merges into Satyanaam in Satlok.',
    },
    accentHex: '#B47B1B',
  },
  {
    id: 'madhya',
    title: {
      hi: 'मध्य लोक (मृत्युलोक / साधना भूमि)',
      pb: 'ਮੱਧ ਲੋਕ (ਮ੍ਰਿਤੂਲੋਕ / ਸਾਧਨਾ ਭੂਮੀ)',
      en: 'Madhya Loka (Middle Earthly Realm)',
    },
    span: {
      hi: 'लोक ७ (भूर्लोक / पृथ्वी मंडल)',
      pb: 'ਲੋਕ ੭ (ਭੂਰਲੋਕ / ਧਰਤੀ ਮੰਡਲ)',
      en: 'Loka 7 (Bhurlok / Earthly Plane)',
    },
    nature: {
      hi: 'चेतना का वह पावन संगम जहाँ जीव कर्म, विवेक और सतगुरु संगति से अपनी सुरत को ऊर्ध्व की ओर मोड़ सकता है या अधो-मोह में भटक सकता है।',
      pb: 'ਚੇਤਨਾ ਦਾ ਉਹ ਪਾਵਨ ਸੰਗਮ ਜਿੱਥੇ ਜੀਵ ਕਰਮ, ਵਿਵੇਕ ਅਤੇ ਸਤਗੁਰੂ ਸੰਗਤ ਨਾਲ ਸੁਰਤਿ ਨੂੰ ਉੱਚਾ ਚੁੱਕ ਸਕਦਾ ਹੈ ਜਾਂ ਮੋਹ ਵਿੱਚ ਭਟਕ ਸਕਦਾ ਹੈ।',
      en: 'The pivotal middle realm of human birth where awakened souls can turn inward toward Satyanaam or remain bound by worldly attachment.',
    },
    satguruInsight: {
      hi: 'मानव देह दुर्लभ अवसर है — इसी मध्य लोक में पूर्ण सतगुरु से सत्यनाम की दीक्षा लेकर भवसागर से पार उतरा जाता है।',
      pb: 'ਮਨੁੱਖਾ ਦੇਹ ਦੁਰਲੱਭ ਅਵਸਰ ਹੈ — ਇਸੇ ਮੱਧ ਲੋਕ ਵਿੱਚ ਪੂਰਨ ਸਤਗੁਰੂ ਤੋਂ ਸਤਯਨਾਮ ਦੀ ਦੀਖਿਆ ਲੈ ਕੇ ਭਵਸਾਗਰ ਤੋਂ ਪਾਰ ਉਤਰਿਆ ਜਾਂਦਾ ਹੈ।',
      en: 'Human birth in Madhya Loka is the rare gateway where Satguru imparts Satyanaam to ferry the soul beyond cyclic existence.',
    },
    accentHex: '#8B2500',
  },
  {
    id: 'adho',
    title: {
      hi: 'अधो लोक (निम्नतम व अज्ञान आवरित मण्डल)',
      pb: 'ਅਧੋ ਲੋਕ (ਹੇਠਲੇ ਅਤੇ ਅਗਿਆਨ-ਢਕੇ ਮੰਡਲ)',
      en: 'Adho Loka (Lower / Dense Realms)',
    },
    span: {
      hi: 'लोक ८ से १४ (अतल से पाताल लोक)',
      pb: 'ਲੋਕ ੮ ਤੋਂ ੧੪ (ਅਤਲ ਤੋਂ ਪਾਤਾਲ ਲੋਕ)',
      en: 'Lokas 8 to 14 (Atal down to Patal Lok)',
    },
    nature: {
      hi: 'तमोगुण, काम-क्रोध-लोभ-मोह, स्थूल वासना और नाम-विस्मरण से जुड़े सात अधो स्तर, जिनका अंतिम तल पाताल लोक एवं स्थूल अधो देह है।',
      pb: 'ਤਮੋਗੁਣ, ਕਾਮ-ਕ੍ਰੋਧ-ਲੋਭ-ਮੋਹ, ਸਥੂਲ ਵਾਸਨਾ ਅਤੇ ਨਾਮ-ਵਿਸਰਣ ਨਾਲ ਜੁੜੇ ਸੱਤ ਹੇਠਲੇ ਪੱਧਰ, ਜਿਨ੍ਹਾਂ ਦਾ ਅੰਤਿਮ ਤਲ ਪਾਤਾਲ ਲੋਕ ਹੈ।',
      en: 'Seven descending planes governed by inertia, sensory craving, and forgetfulness of the Word, ending in Patal Lok.',
    },
    satguruInsight: {
      hi: 'सत्यनाम का सुमिरन और विवेक मन की अधोगामी वृत्तियों को शुद्ध कर सुरत को पुनः ज्योति व सत्य की ओर ले जाता है।',
      pb: 'ਸਤਯਨਾਮ ਦਾ ਸਿਮਰਨ ਅਤੇ ਵਿਵੇਕ ਮਨ ਦੀਆਂ ਹੇਠਲੀਆਂ ਬਿਰਤੀਆਂ ਨੂੰ ਸ਼ੁੱਧ ਕਰਕੇ ਸੁਰਤਿ ਨੂੰ ਮੁੜ ਸਤਯ ਵੱਲ ਲੈ ਜਾਂਦਾ ਹੈ।',
      en: 'Consistent Satyanaam remembrance and discernment purify downward tendencies and lift consciousness back toward Truth.',
    },
    accentHex: '#6D4C41',
  },
];

export const FOURTEEN_LOKAS_AND_DEHAS: FourteenLokaItem[] = [
  {
    id: 1,
    realmGroup: 'urdhva',
    lokaName: { hi: '१. सतलोक (सत्यलोक)', pb: '੧. ਸਤਲੋਕ (ਸਤਯਲੋਕ)', en: '1. Satlok (Satyalok)' },
    dehaName: { hi: 'सत्य देह (Satya Deha)', pb: 'ਸਤਯ ਦੇਹ (Satya Deha)', en: 'Satya Deha (Body of Eternal Truth)' },
    essence: {
      hi: 'परम पुरुष का अविनाशी निज धाम जहाँ न काल है, न माया — केवल सत्यनाम का अखंड प्रकाश है।',
      pb: 'ਪਰਮ ਪੁਰਸ਼ ਦਾ ਅਵਿਨਾਸ਼ੀ ਨਿਜ ਧਾਮ ਜਿੱਥੇ ਨਾ ਕਾਲ ਹੈ, ਨਾ ਮਾਇਆ — ਕੇਵਲ ਸਤਯਨਾਮ ਦਾ ਅਖੰਡ ਪ੍ਰਕਾਸ਼ ਹੈ।',
      en: 'The supreme, deathless abode of Param Purush beyond time and illusion, luminous with unbroken Satyanaam.',
    },
    guidance: {
      hi: 'हंस सुरत सत्यनाम और सतगुरु की कृपा से सत्य देह धारण कर निज घर लौटती है।',
      pb: 'ਹੰਸ ਸੁਰਤਿ ਸਤਯਨਾਮ ਅਤੇ ਸਤਗੁਰੂ ਦੀ ਕਿਰਪਾ ਨਾਲ ਸਤਯ ਦੇਹ ਧਾਰਨ ਕਰਕੇ ਨਿਜ ਘਰ ਪਰਤਦੀ ਹੈ।',
      en: 'Through Satguru’s grace and Satyanaam, the awakened soul attains Satya Deha and returns home.',
    },
    accentHex: '#B45309',
    bandLightHex: '#FEF3C7',
    bandDarkHex: '#451A03',
  },
  {
    id: 2,
    realmGroup: 'urdhva',
    lokaName: { hi: '२. तपोलोक', pb: '੨. ਤਪੋਲੋਕ', en: '2. Tapolok' },
    dehaName: { hi: 'तपो देह (Tapo Deha)', pb: 'ਤਪੋ ਦੇਹ (Tapo Deha)', en: 'Tapo Deha (Luminous Ascetic Body)' },
    essence: {
      hi: 'संयम, तपश्चर्या और एकाग्र निवृत्ति से प्रकाशित ऊर्ध्व आध्यात्मिक तल।',
      pb: 'ਸੰਜਮ, ਤਪੱਸਿਆ ਅਤੇ ਇਕਾਗਰਤਾ ਨਾਲ ਪ੍ਰਕਾਸ਼ਿਤ ਉੱਚ ਅਧਿਆਤਮਿਕ ਪੱਧਰ।',
      en: 'High contemplative plane radiant with inner discipline and unwavering austerity.',
    },
    guidance: {
      hi: 'तप से तेज प्राप्त होता है, परंतु बिना सत्यनाम के जीव निज धाम तक नहीं पहुँचता।',
      pb: 'ਤਪ ਨਾਲ ਤੇਜ ਮਿਲਦਾ ਹੈ, ਪਰ ਸਤਯਨਾਮ ਬਿਨਾਂ ਜੀਵ ਨਿਜ ਧਾਮ ਤੱਕ ਨਹੀਂ ਪਹੁੰਚਦਾ।',
      en: 'Austerity brings subtle radiance, yet only Satyanaam carries the soul beyond cosmic bounds.',
    },
    accentHex: '#B47B1B',
    bandLightHex: '#FEF9C3',
    bandDarkHex: '#3F2A08',
  },
  {
    id: 3,
    realmGroup: 'urdhva',
    lokaName: { hi: '३. जनलोक', pb: '੩. ਜਨਲੋਕ', en: '3. Janalok' },
    dehaName: { hi: 'जन देह (Jana Deha)', pb: 'ਜਨ ਦੇਹ (Jana Deha)', en: 'Jana Deha (Pure Sage Body)' },
    essence: {
      hi: 'विवेकशील साधकों, ज्ञानियों और निष्काम चिंतकों का सूक्ष्म लोक।',
      pb: 'ਵਿਵੇਕਸ਼ੀਲ ਸਾਧਕਾਂ, ਗਿਆਨੀਆਂ ਅਤੇ ਨਿਰਲੇਪ ਚਿੰਤਕਾਂ ਦਾ ਸੂਖਮ ਲੋਕ।',
      en: 'Refined realm of contemplative sages and detached spiritual seekers.',
    },
    guidance: {
      hi: 'ज्ञान और विवेक सद्गुण बढ़ाते हैं; भक्ति से वे सतगुरु चरणों में सार्थक होते हैं।',
      pb: 'ਗਿਆਨ ਅਤੇ ਵਿਵੇਕ ਸਦਗੁਣ ਵਧਾਉਂਦੇ ਹਨ; ਭਗਤੀ ਨਾਲ ਉਹ ਸਤਗੁਰੂ ਚਰਨਾਂ ਵਿੱਚ ਸਫਲ ਹੁੰਦੇ ਹਨ।',
      en: 'Discernment clears confusion and matures into pure devotion under Satguru’s guidance.',
    },
    accentHex: '#C28A2B',
    bandLightHex: '#FFFBEB',
    bandDarkHex: '#36260B',
  },
  {
    id: 4,
    realmGroup: 'urdhva',
    lokaName: { hi: '४. महर्लोक', pb: '੪. ਮਹਰਲੋਕ', en: '4. Maharlok' },
    dehaName: { hi: 'महर देह (Mahar Deha)', pb: 'ਮਹਰ ਦੇਹ (Mahar Deha)', en: 'Mahar Deha (Radiant Cosmic Body)' },
    essence: {
      hi: 'विशाल बोध और प्रलयरहित सद्भाव की ओर उन्मुख सूक्ष्म प्रकाश मंडल।',
      pb: 'ਵਿਸ਼ਾਲ ਬੋਧ ਅਤੇ ਸਦਭਾਵ ਵੱਲ ਉਨਮੁਖ ਸੂਖਮ ਪ੍ਰਕਾਸ਼ ਮੰਡਲ।',
      en: 'Expansive plane of higher wisdom bridging cosmic cycles and refined awareness.',
    },
    guidance: {
      hi: 'महाप्रलय के परे वही सुरत टिकती है जिसने शब्द-सार को पहचाना है।',
      pb: 'ਮਹਾਂਪਰਲੋ ਤੋਂ ਪਰੇ ਉਹੀ ਸੁਰਤਿ ਟਿਕਦੀ ਹੈ ਜਿਸ ਨੇ ਸ਼ਬਦ-ਸਾਰ ਨੂੰ ਪਛਾਣਿਆ ਹੈ।',
      en: 'Beyond dissolution endures only the consciousness anchored in the eternal Shabad.',
    },
    accentHex: '#A16207',
    bandLightHex: '#FBF3DC',
    bandDarkHex: '#31210A',
  },
  {
    id: 5,
    realmGroup: 'urdhva',
    lokaName: { hi: '५. स्वर्लोक (स्वर्गलोक)', pb: '੫. ਸਵਰਲੋਕ (ਸਵਰਗਲੋਕ)', en: '5. Svarlok (Heavenly Realm)' },
    dehaName: { hi: 'स्वर्ग देह (Svar Deha)', pb: 'ਸਵਰਗ ਦੇਹ (Svar Deha)', en: 'Svar Deha (Celestial Enjoyment Body)' },
    essence: {
      hi: 'पुण्य कर्मों के फलस्वरूप सुख व प्रकाश से भरा देव-सुख लोक, जो काल-सीमा में है।',
      pb: 'ਪੁੰਨ ਕਰਮਾਂ ਦੇ ਫਲ ਵਜੋਂ ਸੁੱਖ ਤੇ ਪ੍ਰਕਾਸ਼ ਨਾਲ ਭਰਪੂਰ ਦੇਵ-ਸੁੱਖ ਲੋਕ, ਜੋ ਕਾਲ ਦੀ ਸੀਮਾ ਵਿੱਚ ਹੈ।',
      en: 'Heavenly sphere of meritorious rewards — bright yet temporary within the wheel of karma.',
    },
    guidance: {
      hi: 'संत स्वर्ग-सुख की कामना नहीं करते; वे अमर सत्यलोक के अभिलाषी होते हैं।',
      pb: 'ਸੰਤ ਸਵਰਗ-ਸੁੱਖ ਦੀ ਕਾਮਨਾ ਨਹੀਂ ਕਰਦੇ; ਉਹ ਅਮਰ ਸਤਲੋਕ ਦੇ ਅਭਿਲਾਸ਼ੀ ਹੁੰਦੇ ਹਨ।',
      en: 'Saints seek neither temporary heaven nor karmic pleasure, aspiring solely for Amarlok.',
    },
    accentHex: '#9A6B19',
    bandLightHex: '#FAF0D8',
    bandDarkHex: '#2C1E0B',
  },
  {
    id: 6,
    realmGroup: 'urdhva',
    lokaName: { hi: '६. भुवर्लोक', pb: '੬. ਭੁਵਰਲੋਕ', en: '6. Bhuvarlok' },
    dehaName: { hi: 'भुवर देह (Bhuvar Deha)', pb: 'ਭੁਵਰ ਦੇਹ (Bhuvar Deha)', en: 'Bhuvar Deha (Astral / Breath Body)' },
    essence: {
      hi: 'पृथ्वी और स्वर्ग के बीच स्थित अंतरिक्ष व प्राण-वायुमय सूक्ष्म संचरण लोक।',
      pb: 'ਧਰਤੀ ਅਤੇ ਸਵਰਗ ਦੇ ਵਿਚਕਾਰ ਸਥਿਤ ਪੁਲਾੜ ਅਤੇ ਪ੍ਰਾਣ-ਵਾਯੂਮਈ ਸੂਖਮ ਲੋਕ।',
      en: 'Intermediate atmospheric and pranic plane connecting physical Earth with higher heavens.',
    },
    guidance: {
      hi: 'श्वास-श्वास में अजपा सुमिरन से प्राण और सुरत एक लय में आते हैं।',
      pb: 'ਸੁਆਸ-ਸੁਆਸ ਵਿੱਚ ਅਜਪਾ ਸਿਮਰਨ ਨਾਲ ਪ੍ਰਾਣ ਅਤੇ ਸੁਰਤਿ ਇੱਕ ਲੈਅ ਵਿੱਚ ਆਉਂਦੇ ਹਨ।',
      en: 'With breath-by-breath silent sumiran, prana steadies and awareness turns inward.',
    },
    accentHex: '#8E5B1A',
    bandLightHex: '#F7EBD0',
    bandDarkHex: '#281B0A',
  },
  {
    id: 7,
    realmGroup: 'madhya',
    lokaName: { hi: '७. भूर्लोक (मध्य लोक / पृथ्वी)', pb: '੭. ਭੂਰਲੋਕ (ਮੱਧ ਲੋਕ / ਧਰਤੀ)', en: '7. Bhurlok (Madhya Lok / Earth)' },
    dehaName: { hi: 'मध्य देह / मानव देह (Madhya Deha)', pb: 'ਮੱਧ ਦੇਹ / ਮਨੁੱਖਾ ਦੇਹ (Madhya Deha)', en: 'Madhya Deha (Human Earthly Body)' },
    essence: {
      hi: 'कर्म और मुक्ति का संगम — जहाँ २५ प्रकृतियों और छः देहों के बीच मानव चेतना जाग्रत होती है।',
      pb: 'ਕਰਮ ਅਤੇ ਮੁਕਤੀ ਦਾ ਸੰਗਮ — ਜਿੱਥੇ ੨੫ ਪ੍ਰਕਿਰਤੀਆਂ ਅਤੇ ੬ ਦੇਹਾਂ ਵਿਚਕਾਰ ਮਨੁੱਖੀ ਚੇਤਨਾ ਜਾਗਦੀ ਹੈ।',
      en: 'The crucial middle sphere where human awareness meets Satguru’s Word amidst the 25 Prakritis.',
    },
    guidance: {
      hi: 'सत्यनाम की दीक्षा और सत्संग यहीं से सुरत को ऊर्ध्व-पथ पर ले जाते हैं।',
      pb: 'ਸਤਯਨਾਮ ਦੀ ਦੀਖਿਆ ਅਤੇ ਸਤਸੰਗ ਇੱਥੋਂ ਹੀ ਸੁਰਤਿ ਨੂੰ ਉੱਚ-ਮਾਰਗ ਵੱਲ ਲੈ ਜਾਂਦੇ ਹਨ।',
      en: 'Satsang and Satyanaam initiation right here transform Madhya Deha into the boat of liberation.',
    },
    accentHex: '#8B2500',
    bandLightHex: '#FDE8D7',
    bandDarkHex: '#3D140A',
  },
  {
    id: 8,
    realmGroup: 'adho',
    lokaName: { hi: '८. अतल लोक', pb: '੮. ਅਤਲ ਲੋਕ', en: '8. Atal Lok' },
    dehaName: { hi: 'अतल देह (Atal Deha)', pb: 'ਅਤਲ ਦੇਹ (Atal Deha)', en: 'Atal Deha (Restless Desire Body)' },
    essence: {
      hi: 'अधो संसार का प्रथम सोपान — चंचल इच्छाओं और ऐश्वर्य-मोह से बँधी प्रवृत्ति।',
      pb: 'ਹੇਠਲੇ ਸੰਸਾਰ ਦਾ ਪਹਿਲਾ ਪੜਾਅ — ਚੰਚਲ ਇੱਛਾਵਾਂ ਅਤੇ ਐਸ਼ਵਰਯ-ਮੋਹ ਨਾਲ ਬੱਝੀ ਬਿਰਤੀ।',
      en: 'First of the seven descending planes marked by restless desire and fleeting sensory pride.',
    },
    guidance: {
      hi: 'संतोष और विवेक से मन की अस्थिर चंचलता शांत होती है।',
      pb: 'ਸੰਤੋਖ ਅਤੇ ਵਿਵੇਕ ਨਾਲ ਮਨ ਦੀ ਅਸਥਿਰ ਚੰਚਲਤਾ ਸ਼ਾਂਤ ਹੁੰਦੀ ਹੈ।',
      en: 'Contentment and discernment calm restless craving at its very root.',
    },
    accentHex: '#7C4A2D',
    bandLightHex: '#F5E7DA',
    bandDarkHex: '#251812',
  },
  {
    id: 9,
    realmGroup: 'adho',
    lokaName: { hi: '९. वितल लोक', pb: '੯. ਵਿਤਲ ਲੋਕ', en: '9. Vital Lok' },
    dehaName: { hi: 'वितल देह (Vital Deha)', pb: 'ਵਿਤਲ ਦੇਹ (Vital Deha)', en: 'Vital Deha (Craving-Bound Body)' },
    essence: {
      hi: 'लोभ और स्वामित्व-भाव की गहरी आसक्ति जहाँ विवेक धुंधला पड़ने लगता है।',
      pb: 'ਲੋਭ ਅਤੇ ਮਾਲਕੀ-ਭਾਵ ਦੀ ਡੂੰਘੀ ਆਸਕਤੀ ਜਿੱਥੇ ਵਿਵੇਕ ਧੁੰਦਲਾ ਪੈਣ ਲੱਗਦਾ ਹੈ।',
      en: 'Plane of possessive greed and material accumulation where inner clarity dims.',
    },
    guidance: {
      hi: 'दया व सेवा का भाव स्वार्थ की इस गाँठ को खोल देता है।',
      pb: 'ਦਇਆ ਤੇ ਸੇਵਾ ਦਾ ਭਾਵ ਸੁਆਰਥ ਦੀ ਇਸ ਗੰਢ ਨੂੰ ਖੋਲ੍ਹ ਦਿੰਦਾ ਹੈ।',
      en: 'Compassion and selfless service untie the knot of possessiveness.',
    },
    accentHex: '#73442A',
    bandLightHex: '#EFE0D1',
    bandDarkHex: '#221611',
  },
  {
    id: 10,
    realmGroup: 'adho',
    lokaName: { hi: '१०. सुतल लोक', pb: '੧੦. ਸੁਤਲ ਲੋਕ', en: '10. Sutal Lok' },
    dehaName: { hi: 'सुतल देह (Sutal Deha)', pb: 'ਸੁਤਲ ਦੇਹ (Sutal Deha)', en: 'Sutal Deha (Ego-Veiled Body)' },
    essence: {
      hi: 'अहंकार और स्व-प्रशंसा के आवरण का लोक जो बाहर से शुभ पर भीतर से बद्ध है।',
      pb: 'ਅਹੰਕਾਰ ਅਤੇ ਸਵੈ-ਪ੍ਰਸ਼ੰਸਾ ਦੇ ਪਰਦੇ ਦਾ ਲੋਕ ਜੋ ਬਾਹਰੋਂ ਸੁੰਦਰ ਪਰ ਅੰਦਰੋਂ ਬੱਝਾ ਹੈ।',
      en: 'Realm of subtle pride and self-importance veiled behind outward show.',
    },
    guidance: {
      hi: 'सच्ची नम्रता और "साहेब" की शरण अहंकार को सहज गला देती है।',
      pb: 'ਸੱਚੀ ਨਿਮਰਤਾ ਅਤੇ "ਸਾਹੇਬ" ਦੀ ਸ਼ਰਨ ਅਹੰਕਾਰ ਨੂੰ ਸਹਿਜ ਗਲਾ ਦਿੰਦੀ ਹੈ।',
      en: 'True humility and surrender to Saheb gently dissolve the illusion of ego.',
    },
    accentHex: '#6B3E26',
    bandLightHex: '#EAD9C8',
    bandDarkHex: '#1E1410',
  },
  {
    id: 11,
    realmGroup: 'adho',
    lokaName: { hi: '११. तलातल लोक', pb: '੧੧. ਤਲਾਤਲ ਲੋਕ', en: '11. Talatal Lok' },
    dehaName: { hi: 'तलातल देह (Talatal Deha)', pb: 'ਤਲਾਤਲ ਦੇਹ (Talatal Deha)', en: 'Talatal Deha (Deluded Craft Body)' },
    essence: {
      hi: 'चतुराई, पाखंड और भ्रामक तर्कों में उलझी हुई मायावी बुद्धि का स्तर।',
      pb: 'ਚਤੁਰਾਈ, ਪਾਖੰਡ ਅਤੇ ਭਰਮਾਊ ਤਰਕਾਂ ਵਿੱਚ ਉਲਝੀ ਮਾਇਆਵੀ ਬੁੱਧੀ ਦਾ ਪੱਧਰ।',
      en: 'Level of worldly cunning and illusory logic divorced from simple truth.',
    },
    guidance: {
      hi: 'सीधा-सरल हृदय और सत्य-वचन ही इस भ्रम-जाल को काटते हैं।',
      pb: 'ਸਿੱਧਾ-ਸਰਲ ਹਿਰਦਾ ਅਤੇ ਸਤਯ-ਬਚਨ ਹੀ ਇਸ ਭਰਮ-ਜਾਲ ਨੂੰ ਕੱਟਦੇ ਹਨ।',
      en: 'A guileless heart and truthful living cut through tangled mental illusion.',
    },
    accentHex: '#613722',
    bandLightHex: '#E4D1BE',
    bandDarkHex: '#1B120F',
  },
  {
    id: 12,
    realmGroup: 'adho',
    lokaName: { hi: '१२. महातल लोक', pb: '੧੨. ਮਹਾਤਲ ਲੋਕ', en: '12. Mahatal Lok' },
    dehaName: { hi: 'महातल देह (Mahatal Deha)', pb: 'ਮਹਾਤਲ ਦੇਹ (Mahatal Deha)', en: 'Mahatal Deha (Wrathful Instinct Body)' },
    essence: {
      hi: 'क्रोध, ईर्ष्या और द्वेष के प्रबल आवेगों का अन्धकारमय तल।',
      pb: 'ਕ੍ਰੋਧ, ਈਰਖਾ ਅਤੇ ਦਵੈਸ਼ ਦੇ ਪ੍ਰਬਲ ਵੇਗਾਂ ਦਾ ਹਨੇਰਾ ਤਲ।',
      en: 'Dark plane ruled by fierce anger, envy, and restless hostility.',
    },
    guidance: {
      hi: 'क्षमा और समता शीतल जल की तरह क्रोध की अग्नि को बुझाते हैं।',
      pb: 'ਖਿਮਾ ਅਤੇ ਸਮਤਾ ਠੰਢੇ ਜਲ ਵਾਂਗ ਕ੍ਰੋਧ ਦੀ ਅੱਗ ਨੂੰ ਬੁਝਾਉਂਦੇ ਹਨ।',
      en: 'Forgiveness and equanimity cool the fire of wrath like pure water.',
    },
    accentHex: '#57311E',
    bandLightHex: '#DEC9B5',
    bandDarkHex: '#18100D',
  },
  {
    id: 13,
    realmGroup: 'adho',
    lokaName: { hi: '१३. रसातल लोक', pb: '੧੩. ਰਸਾਤਲ ਲੋਕ', en: '13. Rasatal Lok' },
    dehaName: { hi: 'रसातल देह (Rasatal Deha)', pb: 'ਰਸਾਤਲ ਦੇਹ (Rasatal Deha)', en: 'Rasatal Deha (Sensory Indulgence Body)' },
    essence: {
      hi: 'इंद्रिय-रस और अंधी आसक्ति में डूबी चेतना जहाँ आत्म-स्मरण क्षीण हो जाता है।',
      pb: 'ਇੰਦਰੀ-ਰਸ ਅਤੇ ਅੰਨ੍ਹੀ ਆਸਕਤੀ ਵਿੱਚ ਡੁੱਬੀ ਚੇਤਨਾ ਜਿੱਥੇ ਆਤਮ-ਸਿਮਰਨ ਘਟ ਜਾਂਦਾ ਹੈ।',
      en: 'Realm of heavy sensory indulgence where spiritual wakefulness fades.',
    },
    guidance: {
      hi: 'वैराग्य और सात्त्विक आहार-विहार सुरत को पुनः जाग्रत करते हैं।',
      pb: 'ਵੈਰਾਗ ਅਤੇ ਸਾਤਵਿਕ ਆਹਾਰ-ਵਿਹਾਰ ਸੁਰਤਿ ਨੂੰ ਮੁੜ ਜਾਗ੍ਰਿਤ ਕਰਦੇ ਹਨ।',
      en: 'Inner detachment and pure living reawaken dormant spiritual consciousness.',
    },
    accentHex: '#4E2B1A',
    bandLightHex: '#D8C1AB',
    bandDarkHex: '#150E0C',
  },
  {
    id: 14,
    realmGroup: 'adho',
    lokaName: { hi: '१४. पाताल लोक', pb: '੧੪. ਪਾਤਾਲ ਲੋਕ', en: '14. Patal Lok' },
    dehaName: { hi: 'स्थूल अधो देह (Sthool Adho Deha)', pb: 'ਸਥੂਲ ਅਧੋ ਦੇਹ (Sthool Adho Deha)', en: 'Sthool Adho Deha (Lowest Dense Body)' },
    essence: {
      hi: 'चतुर्दश भुवन का सबसे निम्न अधो तल — घोर तमोगुण, जड़ता और नाम-विस्मरण की पराकाष्ठा।',
      pb: 'ਚੌਦਾਂ ਲੋਕਾਂ ਦਾ ਸਭ ਤੋਂ ਹੇਠਲਾ ਤਲ — ਘੋਰ ਤਮੋਗੁਣ, ਜੜ੍ਹਤਾ ਅਤੇ ਨਾਮ-ਵਿਸਰਣ ਦੀ ਹੱਦ।',
      en: 'The lowest plane of the 14 Lokas — extreme density, inertia, and complete forgetfulness of Satyanaam.',
    },
    guidance: {
      hi: 'कितने भी गहरे तम में जीव क्यों न हो, सतगुरु की कृपा और सत्यनाम-दीक्षा उसे पाताल से सतलोक तक उठा सकती है।',
      pb: 'ਕਿੰਨੇ ਵੀ ਡੂੰਘੇ ਹਨੇਰੇ ਵਿੱਚ ਜੀਵ ਕਿਉਂ ਨਾ ਹੋਵੇ, ਸਤਗੁਰੂ ਦੀ ਕਿਰਪਾ ਅਤੇ ਸਤਯਨਾਮ-ਦੀਖਿਆ ਉਸ ਨੂੰ ਪਾਤਾਲ ਤੋਂ ਸਤਲੋਕ ਤੱਕ ਉਠਾ ਸਕਦੀ ਹੈ।',
      en: 'No matter how deep the darkness, Satguru’s grace and Satyanaam can raise the soul from Patal Lok to Satlok.',
    },
    accentHex: '#452517',
    bandLightHex: '#D1B8A0',
    bandDarkHex: '#120C0A',
  },
];

export const SIX_BODIES_GUIDE: Array<{
  num: number;
  title: TrilingualText;
  role: TrilingualText;
  desc: TrilingualText;
}> = [
  {
    num: 1,
    title: { hi: 'सत्य देह (हंस देह)', pb: 'ਸਤਯ ਦੇਹ (ਹੰਸ ਦੇਹ)', en: '1. Satya Deha (Pure Hansa Body)' },
    role: { hi: 'परम सत्य एवं अविनाशी स्वरूप', pb: 'ਪਰਮ ਸਤਯ ਅਤੇ ਅਵਿਨਾਸ਼ੀ ਸਰੂਪ', en: 'Immutable Truth Vessel' },
    desc: {
      hi: 'जन्म-मरण से रहित आत्मा का मौलिक तेजस्वी स्वरूप, जो सत्यनाम की जागृति से प्रकट होता है।',
      pb: 'ਜਨਮ-ਮਰਨ ਤੋਂ ਰਹਿਤ ਆਤਮਾ ਦਾ ਮੂਲ ਤੇਜੱਸਵੀ ਸਰੂਪ, ਜੋ ਸਤਯਨਾਮ ਦੀ ਜਾਗ੍ਰਿਤੀ ਨਾਲ ਪ੍ਰਗਟ ਹੁੰਦਾ ਹੈ।',
      en: 'The deathless luminous form of the soul awakened through direct realization of Satyanaam.',
    },
  },
  {
    num: 2,
    title: { hi: 'परा देह (तुरीय देह)', pb: 'ਪਰਾ ਦੇਹ (ਤੁਰੀਆ ਦੇਹ)', en: '2. Para Deha (Transcendent Body)' },
    role: { hi: 'तीन गुणों से परे मौन चेतना', pb: 'ਤਿੰਨ ਗੁਣਾਂ ਤੋਂ ਪਰੇ ਮੋਨ ਚੇਤਨਾ', en: 'Beyond the Three Gunas' },
    desc: {
      hi: 'जाग्रत, स्वप्न और सुषुप्ति के पार स्थित वह शांत दशा जहाँ सुरत शब्द में लीन रहती है।',
      pb: 'ਜਾਗ੍ਰਿਤ, ਸੁਪਨ ਅਤੇ ਸੁਸ਼ੁਪਤੀ ਤੋਂ ਪਾਰ ਉਹ ਸ਼ਾਂਤ ਦਸ਼ਾ ਜਿੱਥੇ ਸੁਰਤਿ ਸ਼ਬਦ ਵਿੱਚ ਲੀਨ ਰਹਿੰਦੀ ਹੈ।',
      en: 'Silent meditative state beyond waking, dream, and deep sleep where Surat abides in the Word.',
    },
  },
  {
    num: 3,
    title: { hi: 'कारण देह', pb: 'ਕਾਰਨ ਦੇਹ', en: '3. Karan Deha (Causal Body)' },
    role: { hi: 'बीज-संस्कार व कर्म-आधार', pb: 'ਬੀਜ-ਸੰਸਕਾਰ ਅਤੇ ਕਰਮ-ਆਧਾਰ', en: 'Root Seed & Karmic Blueprint' },
    desc: {
      hi: 'पूर्व कर्मों व वासनाओं का सूक्ष्म बीज कोष, जो सतगुरु के ज्ञान-प्रकाश से भस्म होता है।',
      pb: 'ਪੂਰਬਲੇ ਕਰਮਾਂ ਅਤੇ ਵਾਸਨਾਵਾਂ ਦਾ ਸੂਖਮ ਬੀਜ ਕੋਸ਼, ਜੋ ਸਤਗੁਰੂ ਦੇ ਗਿਆਨ-ਪ੍ਰਕਾਸ਼ ਨਾਲ ਭਸਮ ਹੁੰਦਾ ਹੈ।',
      en: 'Subtle storehouse of causal impressions dissolved by Satguru’s illuminating wisdom.',
    },
  },
  {
    num: 4,
    title: { hi: 'सूक्ष्म देह', pb: 'ਸੂਖਮ ਦੇਹ', en: '4. Sukshma Deha (Subtle Mental Body)' },
    role: { hi: 'मन, बुद्धि, चित्त व अहंकार', pb: 'ਮਨ, ਬੁੱਧੀ, ਚਿੱਤ ਅਤੇ ਅਹੰਕਾਰ', en: 'Mind, Intellect & Inner Senses' },
    desc: {
      hi: 'विचारों, संकल्प-विकल्प और भावनाओं की देह; विवेक व सुमिरन द्वारा इसे निर्मल किया जाता है।',
      pb: 'ਵਿਚਾਰਾਂ, ਸੰਕਲਪ-ਵਿਕਲਪ ਅਤੇ ਭਾਵਨਾਵਾਂ ਦੀ ਦੇਹ; ਵਿਵੇਕ ਤੇ ਸਿਮਰਨ ਦੁਆਰਾ ਇਸ ਨੂੰ ਨਿਰਮਲ ਕੀਤਾ ਜਾਂਦਾ ਹੈ।',
      en: 'Vessel of thought, memory, and emotion — purified through discernment and constant sumiran.',
    },
  },
  {
    num: 5,
    title: { hi: 'प्राण देह', pb: 'ਪ੍ਰਾਣ ਦੇਹ', en: '5. Prana Deha (Vital Breath Body)' },
    role: { hi: 'पंच प्राण व अजपा श्वास प्रवाह', pb: 'ਪੰਜ ਪ੍ਰਾਣ ਅਤੇ ਅਜਪਾ ਸੁਆਸ ਪ੍ਰਵਾਹ', en: 'Five Vital Energies & Breath' },
    desc: {
      hi: 'प्राण, अपान, समान, उदान व व्यान का जीवनी-प्रवाह; हर श्वास को सत्यनाम में पिरोने का माध्यम।',
      pb: 'ਪ੍ਰਾਣ, ਅਪਾਨ, ਸਮਾਨ, ਉਦਾਨ ਅਤੇ ਵਿਆਨ ਦਾ ਜੀਵਨ-ਪ੍ਰਵਾਹ; ਹਰ ਸੁਆਸ ਨੂੰ ਸਤਯਨਾਮ ਵਿੱਚ ਪਰੋਣ ਦਾ ਮਾਧਿਅਮ।',
      en: 'Vital currents sustaining life — harmonized into silent ajapa remembrance with every breath.',
    },
  },
  {
    num: 6,
    title: { hi: 'स्थूल देह', pb: 'ਸਥੂਲ ਦੇਹ', en: '6. Sthool Deha (Physical Body)' },
    role: { hi: 'पाँच तत्वों का दृश्य घट', pb: 'ਪੰਜ ਤੱਤਾਂ ਦਾ ਦ੍ਰਿਸ਼ਟ ਘਟ', en: 'Five-Element Earthly Vessel' },
    desc: {
      hi: 'पृथ्वी, जल, अग्नि, वायु और आकाश से बना शरीर — सेवा, सत्संग और नाम-कमाई की अमूल्य नाव।',
      pb: 'ਧਰਤੀ, ਜਲ, ਅੱਗ, ਹਵਾ ਅਤੇ ਆਕਾਸ਼ ਤੋਂ ਬਣਿਆ ਸਰੀਰ — ਸੇਵਾ, ਸਤਸੰਗ ਅਤੇ ਨਾਮ-ਕਮਾਈ ਦੀ ਅਨਮੋਲ ਬੇੜੀ।',
      en: 'Physical body composed of five elements, meant for humble service, satsang, and Naam devotion.',
    },
  },
];

export const TWELVE_VIRTUES_GUIDE: Array<{
  num: number;
  name: TrilingualText;
  meaning: TrilingualText;
}> = [
  {
    num: 1,
    name: { hi: 'सत्य (साँच)', pb: 'ਸਤਯ (ਸੱਚ)', en: '1. Truth (Satya)' },
    meaning: { hi: 'मन, वाणी और कर्म में अटल सच्चाई — साँच बराबर तप नहीं।', pb: 'ਮਨ, ਬਾਣੀ ਅਤੇ ਕਰਮ ਵਿੱਚ ਅਟੱਲ ਸੱਚਾਈ।', en: 'Unwavering truthfulness in thought, speech, and conduct.' },
  },
  {
    num: 2,
    name: { hi: 'दया', pb: 'ਦਇਆ', en: '2. Compassion (Daya)' },
    meaning: { hi: 'हर प्राणी में साहेब का अंश देख करुणा व मदद करना।', pb: 'ਹਰ ਪ੍ਰਾਣੀ ਵਿੱਚ ਸਾਹੇਬ ਦਾ ਅੰਸ਼ ਵੇਖ ਕਰੁਣਾ ਕਰਨੀ।', en: 'Gentle mercy toward all beings, seeing Saheb within each.' },
  },
  {
    num: 3,
    name: { hi: 'क्षमा', pb: 'ਖਿਮਾ', en: '3. Forgiveness (Kshama)' },
    meaning: { hi: 'बैर-विरोध को त्यागकर उदार हृदय से क्षमा करना।', pb: 'ਵੈਰ-ਵਿਰੋਧ ਤਿਆਗ ਕੇ ਖੁੱਲ੍ਹੇ ਦਿਲ ਨਾਲ ਮਾਫ਼ ਕਰਨਾ।', en: 'Releasing resentment and answering injury with forbearance.' },
  },
  {
    num: 4,
    name: { hi: 'संतोष', pb: 'ਸੰਤੋਖ', en: '4. Contentment (Santosh)' },
    meaning: { hi: 'तृष्णा का अंत कर ईमानदार श्रम व कृपा में तृप्ति पाना।', pb: 'ਤ੍ਰਿਸ਼ਨਾ ਛੱਡ ਕੇ ਇਮਾਨਦਾਰ ਕਮਾਈ ਅਤੇ ਕਿਰਪਾ ਵਿੱਚ ਸੰਤੁਸ਼ਟ ਰਹਿਣਾ।', en: 'Inner fullness free from restless greed.' },
  },
  {
    num: 5,
    name: { hi: 'विवेक', pb: 'ਵਿਵੇਕ', en: '5. Discernment (Vivek)' },
    meaning: { hi: 'सत्य और असत्य, सार और असार का नीर-क्षीर विवेक।', pb: 'ਸੱਚ ਅਤੇ ਝੂਠ, ਸਾਰ ਅਤੇ ਅਸਾਰ ਦਾ ਨੀਰ-ਖੀਰ ਵਿਵੇਕ।', en: 'Clear spiritual insight separating the eternal from the fleeting.' },
  },
  {
    num: 6,
    name: { hi: 'वैराग्य', pb: 'ਵੈਰਾਗ', en: '6. Detachment (Vairagya)' },
    meaning: { hi: 'संसार में रहते हुए भी भीतर से आसक्ति-रहित कमलवत् रहना।', pb: 'ਸੰਸਾਰ ਵਿੱਚ ਰਹਿੰਦਿਆਂ ਵੀ ਅੰਦਰੋਂ ਨਿਰਲੇਪ ਕਮਲ ਵਾਂਗ ਰਹਿਣਾ।', en: 'Living responsibly in the world while remaining inwardly unbound.' },
  },
  {
    num: 7,
    name: { hi: 'नम्रता (दीनता)', pb: 'ਨਿਮਰਤਾ (ਦੀਨਤਾ)', en: '7. Humility (Namrata)' },
    meaning: { hi: 'मान-बड़ाई और अहंकार से दूर रहकर सहज झुकना।', pb: 'ਮਾਣ-ਵਡਿਆਈ ਅਤੇ ਹੰਕਾਰ ਤੋਂ ਦੂਰ ਰਹਿ ਕੇ ਸਹਿਜ ਝੁਕਣਾ।', en: 'Meekness free of vanity, bowing to Truth in all.' },
  },
  {
    num: 8,
    name: { hi: 'शील (सदाचार)', pb: 'ਸ਼ੀਲ (ਸਦਾਚਾਰ)', en: '8. Pure Conduct (Sheel)' },
    meaning: { hi: 'पवित्र आचरण, मर्यादा, इंद्रिय-संयम और सात्विक जीवन।', pb: 'ਪਵਿੱਤਰ ਆਚਰਨ, ਮਰਿਆਦਾ, ਇੰਦਰੀ-ਸੰਜਮ ਅਤੇ ਸਾਤਵਿਕ ਜੀਵਨ।', en: 'Spotless character, self-restraint, and pure daily conduct.' },
  },
  {
    num: 9,
    name: { hi: 'अहिंसा', pb: 'ਅਹਿੰਸਾ', en: '9. Non-Violence (Ahimsa)' },
    meaning: { hi: 'मन, वचन या कर्म से किसी भी जीव को पीड़ा न देना।', pb: 'ਮਨ, ਬਚਨ ਜਾਂ ਕਰਮ ਨਾਲ ਕਿਸੇ ਵੀ ਜੀਵ ਨੂੰ ਦੁੱਖ ਨਾ ਦੇਣਾ।', en: 'Harmlessness toward all life in thought, word, and action.' },
  },
  {
    num: 10,
    name: { hi: 'समता (समदृष्टि)', pb: 'ਸਮਤਾ (ਸਮਦ੍ਰਿਸ਼ਟੀ)', en: '10. Equanimity (Samata)' },
    meaning: { hi: 'सुख-दुख, मान-अपमान में समभाव और समदृष्टि रखना।', pb: 'ਸੁੱਖ-ਦੁੱਖ, ਮਾਣ-ਅਪਮਾਨ ਵਿੱਚ ਸਮਭਾਵ ਅਤੇ ਸਮਦ੍ਰਿਸ਼ਟੀ ਰੱਖਣੀ।', en: 'Steady balance through praise, blame, joy, and sorrow.' },
  },
  {
    num: 11,
    name: { hi: 'प्रेम एवं भक्ति', pb: 'ਪ੍ਰੇਮ ਅਤੇ ਭਗਤੀ', en: '11. Pure Devotion (Bhakti)' },
    meaning: { hi: 'सतगुरु व सत्यनाम के प्रति निष्काम, अटूट अनुराग।', pb: 'ਸਤਗੁਰੂ ਅਤੇ ਸਤਯਨਾਮ ਪ੍ਰਤੀ ਨਿਸ਼ਕਾਮ, ਅਟੁੱਟ ਪ੍ਰੇਮ।', en: 'Selfless, wholehearted love for Satguru and Satyanaam.' },
  },
  {
    num: 12,
    name: { hi: 'सुमिरन व धैर्य', pb: 'ਸਿਮਰਨ ਅਤੇ ਧੀਰਜ', en: '12. Sumiran & Patience' },
    meaning: { hi: 'हर श्वास में अखंड नाम-सुमिरन और अडिग साधना-धैर्य।', pb: 'ਹਰ ਸੁਆਸ ਵਿੱਚ ਅਖੰਡ ਨਾਮ-ਸਿਮਰਨ ਅਤੇ ਅਡਿੱਗ ਧੀਰਜ।', en: 'Ceaseless remembrance of Satyanaam anchored in steadfast patience.' },
  },
];

export const TWENTYFIVE_PRAKRITIS_GROUPS: Array<{
  elementNum: number;
  elementName: TrilingualText;
  items: TrilingualText[];
}> = [
  {
    elementNum: 1,
    elementName: { hi: 'आकाश तत्व की ५ प्रकृतियाँ', pb: 'ਆਕਾਸ਼ ਤੱਤ ਦੀਆਂ ੫ ਪ੍ਰਕਿਰਤੀਆਂ', en: '1. Ether / Space (Akash — 5)' },
    items: [
      { hi: '१. काम (वासना)', pb: '੧. ਕਾਮ', en: '1. Desire (Kaam)' },
      { hi: '२. क्रोध (रोष)', pb: '੨. ਕ੍ਰੋਧ', en: '2. Anger (Krodh)' },
      { hi: '३. लोभ (तृष्णा)', pb: '੩. ਲੋਭ', en: '3. Greed (Lobh)' },
      { hi: '४. मोह (आसक्ति)', pb: '੪. ਮੋਹ', en: '4. Attachment (Moh)' },
      { hi: '५. अहंकार / शब्द', pb: '੫. ਅਹੰਕਾਰ / ਸ਼ਬਦ', en: '5. Ego / Sound (Ahankar)' },
    ],
  },
  {
    elementNum: 2,
    elementName: { hi: 'वायु तत्व की ५ प्रकृतियाँ', pb: 'ਵਾਯੂ ਤੱਤ ਦੀਆਂ ੫ ਪ੍ਰਕਿਰਤੀਆਂ', en: '2. Air / Wind (Vayu — 5)' },
    items: [
      { hi: '६. चलन (गति)', pb: '੬. ਚਲਨ (ਗਤੀ)', en: '6. Motion (Chalan)' },
      { hi: '७. बलन (धारण/बल)', pb: '੭. ਬਲਨ (ਬਲ)', en: '7. Force / Support (Balan)' },
      { hi: '८. संकोच (सिकुड़न)', pb: '੮. ਸੰਕੋਚ', en: '8. Contraction (Sankoch)' },
      { hi: '९. प्रसरण (फैलाव)', pb: '੯. ਪ੍ਰਸਰਣ', en: '9. Expansion (Prasaran)' },
      { hi: '१०. स्पर्श (त्वचा-बोध)', pb: '੧੦. ਸਪਰਸ਼', en: '10. Touch (Sparsh)' },
    ],
  },
  {
    elementNum: 3,
    elementName: { hi: 'अग्नि तत्व की ५ प्रकृतियाँ', pb: 'ਅਗਨੀ ਤੱਤ ਦੀਆਂ ੫ ਪ੍ਰਕਿਰਤੀਆਂ', en: '3. Fire (Agni — 5)' },
    items: [
      { hi: '११. क्षुधा (भूख)', pb: '੧੧. ਖੁਧਿਆ (ਭੁੱਖ)', en: '11. Hunger (Kshudha)' },
      { hi: '१२. तृषा (प्यास)', pb: '੧੨. ਤ੍ਰਿਸ਼ਾ (ਪਿਆਸ)', en: '12. Thirst (Trisha)' },
      { hi: '१३. निद्रा (नींद)', pb: '੧੩. ਨਿੰਦਰਾ', en: '13. Sleep (Nidra)' },
      { hi: '१४. आलस्य (प्रमाद)', pb: '੧੪. ਆਲਸ', en: '14. Sloth (Aalasya)' },
      { hi: '१५. कांति / रूप', pb: '੧੫. ਕਾਂਤੀ / ਰੂਪ', en: '15. Radiance / Form (Kanti)' },
    ],
  },
  {
    elementNum: 4,
    elementName: { hi: 'जल तत्व की ५ प्रकृतियाँ', pb: 'ਜਲ ਤੱਤ ਦੀਆਂ ੫ ਪ੍ਰਕਿਰਤੀਆਂ', en: '4. Water (Jal — 5)' },
    items: [
      { hi: '१६. रस (स्वाद-प्रवाह)', pb: '੧੬. ਰਸ', en: '16. Taste / Essence (Ras)' },
      { hi: '१७. रक्त (लहू)', pb: '੧੭. ਰਕਤ (ਲਹੂ)', en: '17. Blood (Rakta)' },
      { hi: '१८. मेद (चिकनाई/वसा)', pb: '੧੮. ਮੇਦ', en: '18. Adipose / Fluidity (Med)' },
      { hi: '१९. मूत्र (विरेचन जल)', pb: '੧੯. ਮੂਤਰ', en: '19. Water Elimination (Mutra)' },
      { hi: '२०. श्लेष्म / ओज (स्नेह)', pb: '੨੦. ਸ਼ਲੇਸ਼ਮ / ਓਜ', en: '20. Vital Moisture (Ojas)' },
    ],
  },
  {
    elementNum: 5,
    elementName: { hi: 'पृथ्वी तत्व की ५ प्रकृतियाँ', pb: 'ਧਰਤੀ ਤੱਤ ਦੀਆਂ ੫ ਪ੍ਰਕਿਰਤੀਆਂ', en: '5. Earth (Prithvi — 5)' },
    items: [
      { hi: '२१. अस्थि (हड्डी)', pb: '੨੧. ਅਸਥੀ (ਹੱਡੀ)', en: '21. Bone Structure (Asthi)' },
      { hi: '२२. चर्म (त्वचा)', pb: '੨੨. ਚਰਮ (ਚਮੜੀ)', en: '22. Skin Tissue (Charma)' },
      { hi: '२३. मांस (मांसपेशी)', pb: '੨੩. ਮਾਸ', en: '23. Muscle / Flesh (Maans)' },
      { hi: '२४. नाड़ी (शिराएँ)', pb: '੨੪. ਨਾੜੀ', en: '24. Channels / Nerves (Nadi)' },
      { hi: '२५. रोम / गंध', pb: '੨੫. ਰੋਮ / ਗੰਧ', en: '25. Hair & Earth-Scent (Rom)' },
    ],
  },
];

interface BrahmandDarshanChartProps {
  language: Language;
  searchQuery?: string;
}

export const BrahmandDarshanChart: React.FC<BrahmandDarshanChartProps> = ({
  language,
  searchQuery = '',
}) => {
  const { theme, isDarkMode: isDark } = useAppTheme();
  const [selectedLokaId, setSelectedLokaId] = useState<number>(1);
  const [lokaRegionFilter, setLokaRegionFilter] = useState<'all' | ThreeLokaId>('all');
  const [activeGuideTab, setActiveGuideTab] = useState<GuideTabId>('lokas-dehas');

  const selectedLoka = useMemo(
    () => FOURTEEN_LOKAS_AND_DEHAS.find((l) => l.id === selectedLokaId) || FOURTEEN_LOKAS_AND_DEHAS[0],
    [selectedLokaId]
  );

  const normalizedSearch = searchQuery.trim().toLowerCase();

  const filteredFourteenLokas = useMemo(() => {
    return FOURTEEN_LOKAS_AND_DEHAS.filter((item) => {
      if (lokaRegionFilter !== 'all' && item.realmGroup !== lokaRegionFilter) return false;
      if (!normalizedSearch) return true;
      return (
        item.lokaName[language].toLowerCase().includes(normalizedSearch) ||
        item.dehaName[language].toLowerCase().includes(normalizedSearch) ||
        item.essence[language].toLowerCase().includes(normalizedSearch) ||
        item.guidance[language].toLowerCase().includes(normalizedSearch)
      );
    });
  }, [language, lokaRegionFilter, normalizedSearch]);

  const cardSurface = isDark ? '#1A130D' : '#FFFDF7';
  const cardParchmentAlt = isDark ? '#241A12' : '#FAF0D8';
  const goldBorder = isDark ? 'rgba(212,163,89,0.45)' : '#C28A2B';
  const primaryInk = isDark ? '#F5E6C8' : '#1C130C';
  const mutedInk = isDark ? '#D1BE9B' : '#5E4632';

  const centralSutra: TrilingualText = {
    hi: 'परम पुरुष → सत्य → शब्द → सुरत → चेतना → सृष्टि',
    pb: 'ਪਰਮ ਪੁਰਸ਼ → ਸਤਯ → ਸ਼ਬਦ → ਸੁਰਤਿ → ਚੇਤਨਾ → ਸ੍ਰਿਸ਼ਟੀ',
    en: 'Param Purush → Satya → Shabad → Surat → Chetna → Srishti',
  };

  const coupletText: TrilingualText = {
    hi: 'सत्यनाम है सार, बूझो संत विवेक करि । उतरो भवजल पार, सतगुरु का उपदेश यह ॥',
    pb: 'ਸਤਯਨਾਮ ਹੈ ਸਾਰ, ਬੂਝੋ ਸੰਤ ਵਿਵੇਕ ਕਰਿ । ਉਤਰੋ ਭਵਜਲ ਪਾਰ, ਸਤਗੁਰੂ ਕਾ ਉਪਦੇਸ਼ ਯਹ ॥',
    en: 'Satyanaam is the supreme essence — realize it with awakened discernment, O Saint; cross safely over the ocean of existence — this is the sacred teaching of Satguru.',
  };

  const coupletBhavarth: TrilingualText = {
    hi: 'भावार्थ: समस्त सृष्टि, चौदह लोक, छः देह और पच्चीस प्रकृतियों का मूल आधार एक अविनाशी सत्यनाम है। विवेकवान संत सतगुरु के इस उपदेश को हृदय में धारण कर भवसागर से सहज पार उतर जाते हैं।',
    pb: 'ਭਾਵਾਰਥ: ਸਾਰੀ ਸ੍ਰਿਸ਼ਟੀ, ਚੌਦਾਂ ਲੋਕ, ਛੇ ਦੇਹਾਂ ਅਤੇ ਪੱਚੀ ਪ੍ਰਕਿਰਤੀਆਂ ਦਾ ਮੂਲ ਆਧਾਰ ਇੱਕ ਅਵਿਨਾਸ਼ੀ ਸਤਯਨਾਮ ਹੈ। ਵਿਵੇਕਵਾਨ ਸੰਤ ਸਤਗੁਰੂ ਦੇ ਇਸ ਉਪਦੇਸ਼ ਨੂੰ ਹਿਰਦੇ ਵਿੱਚ ਧਾਰਨ ਕਰਕੇ ਭਵਸਾਗਰ ਤੋਂ ਸਹਿਜ ਪਾਰ ਉਤਰ ਜਾਂਦੇ ਹਨ।',
    en: 'Meaning: One eternal Satyanaam underlies all 14 Lokas, 6 Bodies, and 25 Prakritis. Embracing this teaching of Satguru with awakened discernment, the soul crosses safely beyond worldly bondage.',
  };

  const realmBadgeLabel = (group: ThreeLokaId): string => {
    if (group === 'urdhva') return language === 'pb' ? 'ਊਰਧਵ ਲੋਕ' : language === 'en' ? 'Urdhva Loka' : 'ऊर्ध्व लोक';
    if (group === 'madhya') return language === 'pb' ? 'ਮੱਧ ਲੋਕ' : language === 'en' ? 'Madhya Loka' : 'मध्य लोक';
    return language === 'pb' ? 'ਅਧੋ ਲੋਕ' : language === 'en' ? 'Adho Loka' : 'अधो लोक';
  };

  const stepSelection = (delta: -1 | 1) => {
    sacredHaptics.lightTap();
    const next = Math.min(14, Math.max(1, selectedLokaId + delta));
    setSelectedLokaId(next);
  };

  return (
    <div className="space-y-6 pointer-events-auto">
      {/* 1. Centered Sacred Invocation + Central Sutra + Sacred Couplet Card */}
      <section
        style={{
          backgroundColor: cardSurface,
          borderColor: goldBorder,
          color: primaryInk,
        }}
        className="relative rounded-2xl border-2 p-4 sm:p-6 shadow-md overflow-hidden"
      >
        {/* Subtle Sandalwood Corner Flourishes */}
        <span aria-hidden="true" className="pointer-events-none absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2 border-amber-600/50 rounded-tl-sm" />
        <span aria-hidden="true" className="pointer-events-none absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2 border-amber-600/50 rounded-tr-sm" />
        <span aria-hidden="true" className="pointer-events-none absolute bottom-2 left-2 w-4 h-4 border-b-2 border-l-2 border-amber-600/50 rounded-bl-sm" />
        <span aria-hidden="true" className="pointer-events-none absolute bottom-2 right-2 w-4 h-4 border-b-2 border-r-2 border-amber-600/50 rounded-br-sm" />

        <div className="text-center space-y-3 max-w-3xl mx-auto">
          <div
            style={{ color: theme.sacredMaroon }}
            className="text-sm sm:text-base font-black font-serif tracking-wide leading-[1.7] py-0.5"
          >
            {language === 'pb' ? '॥ ਸਤਯਨਾਮ ॥' : language === 'en' ? '॥ Satyanaam ॥' : '॥ सत्यनाम ॥'}
          </div>

          <h2
            style={{ color: primaryInk }}
            className="text-base sm:text-xl font-black font-serif leading-[1.7] py-0.5"
          >
            {language === 'pb'
              ? 'ਸ੍ਰਿਸ਼ਟੀ ਤੇ ੧੪ ਲੋਕ ਦਰਸ਼ਨ — ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਗਿਆਨ'
              : language === 'en'
              ? 'Cosmic Architecture & 14 Lokas — Satguru Kabir Saheb Philosophy'
              : 'सृष्टि व १४ लोक रचना — सतगुरु कबीर साहेब ज्ञान दर्शन'}
          </h2>

          {/* Central Sutra Flow */}
          <div
            style={{
              backgroundColor: cardParchmentAlt,
              borderColor: goldBorder,
            }}
            className="rounded-xl border px-3 sm:px-5 py-3 space-y-1"
          >
            <div className="text-[11px] font-bold uppercase tracking-wider font-serif" style={{ color: mutedInk }}>
              {language === 'pb' ? 'ਕੇਂਦਰੀ ਸੂਤਰ' : language === 'en' ? 'Central Creation Sutra' : 'केन्द्रीय सृष्टि सूत्र'}
            </div>
            <p
              style={{ color: theme.sacredMaroon }}
              className="text-sm sm:text-lg font-black font-serif leading-[1.75] py-0.5"
            >
              {centralSutra[language]}
            </p>
          </div>

          {/* Sacred Couplet */}
          <div
            style={{
              backgroundColor: isDark ? 'rgba(180, 123, 27, 0.12)' : 'rgba(180, 123, 27, 0.08)',
              borderColor: goldBorder,
            }}
            className="rounded-xl border px-4 py-3.5 space-y-2 text-center"
          >
            <p
              style={{ color: primaryInk }}
              className="text-sm sm:text-base font-black font-serif leading-[1.8] py-0.5"
            >
              “{coupletText[language]}”
            </p>
            <p
              style={{ color: mutedInk }}
              className="text-xs sm:text-sm font-serif leading-[1.75]"
            >
              {coupletBhavarth[language]}
            </p>
          </div>
        </div>
      </section>

      {/* 2. Two-Zone Interactive Custom Offline SVG Diagram + Live Loka & Deha Inspector */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-start">
        {/* Left/Main Zone (7 cols): Pure Offline Custom Interactive SVG Cosmology Chart */}
        <div
          style={{
            backgroundColor: cardSurface,
            borderColor: goldBorder,
          }}
          className="lg:col-span-7 rounded-2xl border-2 p-3 sm:p-5 shadow-md space-y-3"
        >
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div>
              <h3
                style={{ color: primaryInk }}
                className="text-sm sm:text-base font-black font-serif leading-[1.65]"
              >
                {language === 'pb'
                  ? '੧੪ ਲੋਕ ਅਤੇ ੧੪ ਦੇਹ ਪਾਵਨ ਚਿੱਤਰ (ਕਲਿੱਕ ਕਰੋ)'
                  : language === 'en'
                  ? 'Interactive 14 Lokas & 14 Dehas Sacred Diagram'
                  : '१४ लोक एवं १४ देह पावन मानचित्र (चयन हेतु स्पर्श करें)'}
              </h3>
              <p style={{ color: mutedInk }} className="text-xs font-serif leading-[1.6]">
                {language === 'pb'
                  ? 'ਸਤਲੋਕ ਤੋਂ ਪਾਤਾਲ ਲੋਕ ਤੱਕ — ਕਿਸੇ ਵੀ ਮੰਡਲ ਤੇ ਟੈਪ ਕਰੋ'
                  : language === 'en'
                  ? 'From Satlok down to Patal Lok — tap any cosmic tier to inspect'
                  : 'सतलोक से पाताल लोक तक — विवरण देखने हेतु किसी भी लोक पर स्पर्श करें'}
              </p>
            </div>

            {/* Region Filter Controls */}
            <div
              style={{ backgroundColor: cardParchmentAlt, borderColor: goldBorder }}
              className="inline-flex items-center gap-1 p-1 rounded-xl border"
            >
              {(['all', 'urdhva', 'madhya', 'adho'] as const).map((regionKey) => {
                const active = lokaRegionFilter === regionKey;
                const label =
                  regionKey === 'all'
                    ? language === 'pb' ? 'ਸਾਰੇ (੧–੧੪)' : language === 'en' ? 'All (1–14)' : 'सभी (१–१४)'
                    : realmBadgeLabel(regionKey);
                return (
                  <button
                    key={regionKey}
                    type="button"
                    onClick={() => {
                      sacredHaptics.lightTap();
                      setLokaRegionFilter(regionKey);
                      if (regionKey === 'urdhva' && selectedLokaId > 6) setSelectedLokaId(1);
                      if (regionKey === 'madhya') setSelectedLokaId(7);
                      if (regionKey === 'adho' && selectedLokaId < 8) setSelectedLokaId(8);
                    }}
                    style={{
                      backgroundColor: active ? theme.buttonPrimaryBg : 'transparent',
                      color: active ? theme.buttonPrimaryText : primaryInk,
                    }}
                    className="px-2.5 py-1 rounded-lg text-[11px] font-bold font-serif transition-colors cursor-pointer whitespace-nowrap leading-[1.5]"
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Pure Offline SVG Diagram (Zero external images, Zero forbidden symbols) */}
          <div className="w-full overflow-x-auto">
            <svg
              viewBox="0 0 840 1050"
              role="img"
              aria-label={
                language === 'en'
                  ? 'Sacred Kabirpanthi cosmic diagram showing Satyanaam lotus light at the apex, Central Sutra, 3 Lokas, and 14 Lokas with 14 Dehas from Satlok to Patal Lok'
                  : 'सतगुरु कबीर साहेब सृष्टि एवं १४ लोक व १४ देह पावन मानचित्र'
              }
              className="w-full min-w-[330px] h-auto select-none"
            >
              <defs>
                <radialGradient id="satyanaamApexGlow" cx="50%" cy="15%" r="55%">
                  <stop offset="0%" stopColor="#FDE68A" stopOpacity="0.92" />
                  <stop offset="45%" stopColor="#D97706" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="#D97706" stopOpacity="0" />
                </radialGradient>
                <linearGradient id="sutraAxisGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#F59E0B" />
                  <stop offset="50%" stopColor="#B45309" />
                  <stop offset="100%" stopColor="#5D4037" />
                </linearGradient>
                <linearGradient id="sandalwoodCanvas" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={isDark ? '#24180E' : '#FFFDF6'} />
                  <stop offset="55%" stopColor={isDark ? '#1B130C' : '#FBF2DC'} />
                  <stop offset="100%" stopColor={isDark ? '#140E09' : '#F2E2C4'} />
                </linearGradient>
              </defs>

              {/* Parchment Backdrop */}
              <rect
                x="6"
                y="6"
                width="828"
                height="1038"
                rx="22"
                fill="url(#sandalwoodCanvas)"
                stroke="#C28A2B"
                strokeWidth="2.5"
              />
              <rect
                x="15"
                y="15"
                width="810"
                height="1020"
                rx="16"
                fill="none"
                stroke="#D4A359"
                strokeOpacity="0.45"
                strokeWidth="1"
              />

              {/* Radial Golden Light Behind Lotus Apex */}
              <ellipse cx="445" cy="96" rx="280" ry="96" fill="url(#satyanaamApexGlow)" />

              {/* Clean Geometric 8-Petal Lotus Emblem (Pure geometry, ZERO religious symbols) */}
              <g transform="translate(445, 72)">
                {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
                  <path
                    key={deg}
                    d="M0,-8 C10,-24 10,-42 0,-54 C-10,-42 -10,-24 0,-8 Z"
                    fill="#F59E0B"
                    fillOpacity="0.22"
                    stroke="#B47B1B"
                    strokeWidth="1.2"
                    transform={`rotate(${deg})`}
                  />
                ))}
                <circle cx="0" cy="0" r="24" fill={isDark ? '#3B230A' : '#FFFBEB'} stroke="#B47B1B" strokeWidth="1.8" />
                <circle cx="0" cy="0" r="18" fill="none" stroke="#D97706" strokeWidth="0.9" strokeDasharray="3 3" />
              </g>

              {/* Centered Satyanaam Invocation Above Axis */}
              <text
                x="445"
                y="77"
                textAnchor="middle"
                fill={isDark ? '#FDE68A' : '#8B2500'}
                fontSize="12.5"
                fontWeight="800"
                fontFamily="serif"
              >
                {language === 'pb' ? '॥ ਸਤਯਨਾਮ ॥' : language === 'en' ? '॥ Satyanaam ॥' : '॥ सत्यनाम ॥'}
              </text>

              {/* Central Creation Sutra Ribbon inside SVG */}
              <rect
                x="148"
                y="136"
                width="596"
                height="34"
                rx="10"
                fill={isDark ? '#35220F' : '#FEF3C7'}
                stroke="#C28A2B"
                strokeWidth="1.2"
              />
              <text
                x="446"
                y="158"
                textAnchor="middle"
                fill={isDark ? '#FCD34D' : '#7C2D12'}
                fontSize="13.5"
                fontWeight="800"
                fontFamily="serif"
              >
                {centralSutra[language]}
              </text>

              {/* Column Headers for 3 Lokas | 14 Lokas | 14 Dehas */}
              <text
                x="72"
                y="196"
                textAnchor="middle"
                fill={isDark ? '#E5C687' : '#78350F'}
                fontSize="12"
                fontWeight="800"
                fontFamily="serif"
              >
                {language === 'pb' ? '੩ ਲੋਕ' : language === 'en' ? '3 Lokas' : '३ लोक'}
              </text>
              <text
                x="315"
                y="196"
                textAnchor="middle"
                fill={isDark ? '#E5C687' : '#78350F'}
                fontSize="12"
                fontWeight="800"
                fontFamily="serif"
              >
                {language === 'pb' ? '੧੪ ਲੋਕ (ਸਤਲੋਕ → ਪਾਤਾਲ)' : language === 'en' ? '14 Lokas (Satlok → Patal)' : '१४ लोक (सतलोक → पाताल)'}
              </text>
              <text
                x="640"
                y="196"
                textAnchor="middle"
                fill={isDark ? '#E5C687' : '#78350F'}
                fontSize="12"
                fontWeight="800"
                fontFamily="serif"
              >
                {language === 'pb' ? '੧੪ ਦੇਹ (ਸਤਯ → ਸਥੂਲ ਅਧੋ)' : language === 'en' ? '14 Dehas (Satya → Sthool Adho)' : '१४ देह (सत्य → स्थूल अधो)'}
              </text>

              {/* Vertical Creation Sutra Axis Line Connecting Center */}
              <line
                x1="470"
                y1="170"
                x2="470"
                y2="1012"
                stroke="url(#sutraAxisGrad)"
                strokeWidth="3"
                strokeDasharray="5 4"
                strokeOpacity="0.65"
              />

              {/* Left Margin: 3 Lokas Vertical Region Brackets */}
              {/* 1. Urdhva Lok Bracket (Rows 1-6: y=210 to y=546) */}
              <g
                onClick={() => {
                  sacredHaptics.lightTap();
                  setLokaRegionFilter((prev) => (prev === 'urdhva' ? 'all' : 'urdhva'));
                }}
                style={{ cursor: 'pointer' }}
              >
                <rect
                  x="22"
                  y="212"
                  width="102"
                  height="332"
                  rx="12"
                  fill={isDark ? '#3B2810' : '#FEF3C7'}
                  fillOpacity={lokaRegionFilter === 'urdhva' ? 0.92 : 0.45}
                  stroke="#B47B1B"
                  strokeWidth={lokaRegionFilter === 'urdhva' ? 2.2 : 1.2}
                />
                <text
                  x="73"
                  y="366"
                  textAnchor="middle"
                  fill={isDark ? '#FDE68A' : '#78350F'}
                  fontSize="13"
                  fontWeight="800"
                  fontFamily="serif"
                >
                  {language === 'pb' ? 'ਊਰਧਵ ਲੋਕ' : language === 'en' ? 'Urdhva Loka' : 'ऊर्ध्व लोक'}
                </text>
                <text
                  x="73"
                  y="388"
                  textAnchor="middle"
                  fill={isDark ? '#D6B87A' : '#92400E'}
                  fontSize="10.5"
                  fontFamily="serif"
                >
                  {language === 'pb' ? '(ਲੋਕ ੧–੬)' : language === 'en' ? '(Lokas 1–6)' : '(लोक १–६)'}
                </text>
              </g>

              {/* 2. Madhya Lok Bracket (Row 7: y=552 to y=602) */}
              <g
                onClick={() => {
                  sacredHaptics.lightTap();
                  setLokaRegionFilter((prev) => (prev === 'madhya' ? 'all' : 'madhya'));
                  setSelectedLokaId(7);
                }}
                style={{ cursor: 'pointer' }}
              >
                <rect
                  x="22"
                  y="550"
                  width="102"
                  height="52"
                  rx="12"
                  fill={isDark ? '#4B1B0E' : '#FDE8D7'}
                  fillOpacity={lokaRegionFilter === 'madhya' ? 0.95 : 0.65}
                  stroke="#8B2500"
                  strokeWidth={lokaRegionFilter === 'madhya' ? 2.2 : 1.4}
                />
                <text
                  x="73"
                  y="573"
                  textAnchor="middle"
                  fill={isDark ? '#FECACA' : '#8B2500'}
                  fontSize="12.5"
                  fontWeight="800"
                  fontFamily="serif"
                >
                  {language === 'pb' ? 'ਮੱਧ ਲੋਕ' : language === 'en' ? 'Madhya Loka' : 'मध्य लोक'}
                </text>
                <text
                  x="73"
                  y="591"
                  textAnchor="middle"
                  fill={isDark ? '#FCA5A5' : '#7C2D12'}
                  fontSize="10"
                  fontFamily="serif"
                >
                  {language === 'pb' ? '(ਲੋਕ ੭)' : language === 'en' ? '(Loka 7)' : '(लोक ७)'}
                </text>
              </g>

              {/* 3. Adho Lok Bracket (Rows 8-14: y=608 to y=998) */}
              <g
                onClick={() => {
                  sacredHaptics.lightTap();
                  setLokaRegionFilter((prev) => (prev === 'adho' ? 'all' : 'adho'));
                }}
                style={{ cursor: 'pointer' }}
              >
                <rect
                  x="22"
                  y="608"
                  width="102"
                  height="388"
                  rx="12"
                  fill={isDark ? '#261812' : '#EFE0D1'}
                  fillOpacity={lokaRegionFilter === 'adho' ? 0.92 : 0.55}
                  stroke="#6D4C41"
                  strokeWidth={lokaRegionFilter === 'adho' ? 2.2 : 1.2}
                />
                <text
                  x="73"
                  y="792"
                  textAnchor="middle"
                  fill={isDark ? '#E7D5C4' : '#4E2B1A'}
                  fontSize="13"
                  fontWeight="800"
                  fontFamily="serif"
                >
                  {language === 'pb' ? 'ਅਧੋ ਲੋਕ' : language === 'en' ? 'Adho Loka' : 'अधो लोक'}
                </text>
                <text
                  x="73"
                  y="814"
                  textAnchor="middle"
                  fill={isDark ? '#C5AD99' : '#6D4C41'}
                  fontSize="10.5"
                  fontFamily="serif"
                >
                  {language === 'pb' ? '(ਲੋਕ ੮–੧੪)' : language === 'en' ? '(Lokas 8–14)' : '(लोक ८–१४)'}
                </text>
              </g>

              {/* 14 Interactive Horizontal Loka + Deha Bands */}
              {FOURTEEN_LOKAS_AND_DEHAS.map((item, idx) => {
                const yTop = 212 + idx * 56.5;
                const isSelected = selectedLokaId === item.id;
                const isDimmed = lokaRegionFilter !== 'all' && item.realmGroup !== lokaRegionFilter;
                const rowBg = isDark ? item.bandDarkHex : item.bandLightHex;

                return (
                  <g
                    key={item.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => {
                      sacredHaptics.lightTap();
                      setSelectedLokaId(item.id);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        sacredHaptics.lightTap();
                        setSelectedLokaId(item.id);
                      }
                    }}
                    style={{ cursor: 'pointer', opacity: isDimmed ? 0.35 : 1 }}
                  >
                    {/* Band Surface */}
                    <rect
                      x="136"
                      y={yTop}
                      width="676"
                      height="49"
                      rx="11"
                      fill={rowBg}
                      stroke={isSelected ? '#8B2500' : item.accentHex}
                      strokeWidth={isSelected ? 2.6 : 1.1}
                    />

                    {/* Central Axis Node */}
                    <circle
                      cx="470"
                      cy={yTop + 24.5}
                      r={isSelected ? 9 : 6.5}
                      fill={isSelected ? '#8B2500' : item.accentHex}
                      stroke="#FFFDF7"
                      strokeWidth="1.6"
                    />

                    {/* Loka Label (Left Half) */}
                    <text
                      x="152"
                      y={yTop + 29.5}
                      fill={isDark ? '#FEF3C7' : '#1C130C'}
                      fontSize={item.id === 1 || item.id === 7 || item.id === 14 ? '14' : '13'}
                      fontWeight={isSelected || item.id === 1 || item.id === 7 || item.id === 14 ? '800' : '700'}
                      fontFamily="serif"
                    >
                      {item.lokaName[language]}
                    </text>

                    {/* Deha Label (Right Half) */}
                    <text
                      x="796"
                      y={yTop + 29.5}
                      textAnchor="end"
                      fill={isDark ? '#FDE68A' : '#4E2B1A'}
                      fontSize="12.5"
                      fontWeight={isSelected ? '800' : '700'}
                      fontFamily="serif"
                    >
                      {item.dehaName[language]}
                    </text>
                  </g>
                );
              })}

              {/* Footer Couplet Line inside SVG */}
              <text
                x="420"
                y="1024"
                textAnchor="middle"
                fill={isDark ? '#FDE68A' : '#8B2500'}
                fontSize="11.5"
                fontWeight="700"
                fontFamily="serif"
              >
                {coupletText[language]}
              </text>
            </svg>
          </div>
        </div>

        {/* Right Zone (5 cols): Live Synchronized Inspector + Compact Foundations Summary */}
        <div className="lg:col-span-5 lg:sticky lg:top-20 space-y-4">
          <div
            style={{
              backgroundColor: cardSurface,
              borderColor: selectedLoka.id === 1 ? '#B45309' : goldBorder,
              color: primaryInk,
            }}
            className="rounded-2xl border-2 p-4 sm:p-5 shadow-md space-y-4"
          >
            {/* Step Controls Header */}
            <div className="flex items-center justify-between gap-2 pb-3 border-b" style={{ borderColor: goldBorder }}>
              <div className="text-xs font-bold font-serif leading-[1.6]" style={{ color: mutedInk }}>
                <span>{realmBadgeLabel(selectedLoka.realmGroup)}</span>
                <span className="mx-1.5" aria-hidden="true">·</span>
                <span>
                  {language === 'pb'
                    ? `ਲੋਕ ${selectedLoka.id} / ੧੪`
                    : language === 'en'
                    ? `Loka ${selectedLoka.id} of 14`
                    : `लोक ${selectedLoka.id} / १४`}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => stepSelection(-1)}
                  disabled={selectedLokaId <= 1}
                  style={{ borderColor: goldBorder, color: primaryInk }}
                  className="p-1.5 rounded-lg border disabled:opacity-35 cursor-pointer hover:bg-amber-500/10"
                  aria-label="Previous Higher Loka"
                >
                  <ArrowUp className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => stepSelection(1)}
                  disabled={selectedLokaId >= 14}
                  style={{ borderColor: goldBorder, color: primaryInk }}
                  className="p-1.5 rounded-lg border disabled:opacity-35 cursor-pointer hover:bg-amber-500/10"
                  aria-label="Next Lower Loka"
                >
                  <ArrowDown className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <h4
                style={{ color: theme.sacredMaroon }}
                className="text-lg sm:text-xl font-black font-serif leading-[1.65]"
              >
                {selectedLoka.lokaName[language]}
              </h4>
              <p className="text-xs sm:text-sm font-bold font-serif leading-[1.65]" style={{ color: primaryInk }}>
                {language === 'pb' ? 'ਸਬੰਧਤ ਦੇਹ: ' : language === 'en' ? 'Paired Deha: ' : 'संबद्ध देह: '}
                <span style={{ color: theme.accentGold }}>{selectedLoka.dehaName[language]}</span>
              </p>
            </div>

            <div
              style={{ backgroundColor: cardParchmentAlt, borderColor: goldBorder }}
              className="rounded-xl border p-3.5 space-y-1"
            >
              <div className="text-[11px] font-bold uppercase tracking-wider font-serif" style={{ color: mutedInk }}>
                {language === 'pb' ? 'ਲੋਕ ਸਰੂਪ' : language === 'en' ? 'Nature of this Loka' : 'लोक का स्वरूप'}
              </div>
              <p className="text-xs sm:text-sm font-serif leading-[1.75]" style={{ color: primaryInk }}>
                {selectedLoka.essence[language]}
              </p>
            </div>

            <div
              style={{
                backgroundColor: isDark ? 'rgba(139,37,0,0.18)' : 'rgba(139,37,0,0.06)',
                borderColor: goldBorder,
              }}
              className="rounded-xl border p-3.5 space-y-1"
            >
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider font-serif" style={{ color: theme.sacredMaroon }}>
                <Feather className="w-3.5 h-3.5 shrink-0" />
                <span>{language === 'pb' ? 'ਸਤਗੁਰੂ ਉਪਦੇਸ਼ ਸੰਕੇਤ' : language === 'en' ? 'Satguru Kabir Saheb Insight' : 'सतगुरु उपदेश मर्म'}</span>
              </div>
              <p className="text-xs sm:text-sm font-serif leading-[1.75]" style={{ color: primaryInk }}>
                {selectedLoka.guidance[language]}
              </p>
            </div>

            {/* Compact Cosmic Pill Matrix for Quick Jump */}
            <div className="space-y-1.5 pt-1">
              <div className="text-[11px] font-bold font-serif" style={{ color: mutedInk }}>
                {language === 'pb' ? 'ਤੁਰੰਤ ਚੋਣ (੧ ਤੋਂ ੧੪):' : language === 'en' ? 'Quick Select (1 to 14):' : 'त्वरित लोक चयन (१ से १४):'}
              </div>
              <div className="grid grid-cols-7 gap-1.5">
                {FOURTEEN_LOKAS_AND_DEHAS.map((item) => {
                  const active = item.id === selectedLokaId;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        sacredHaptics.lightTap();
                        setSelectedLokaId(item.id);
                      }}
                      style={{
                        backgroundColor: active ? theme.buttonPrimaryBg : cardParchmentAlt,
                        color: active ? theme.buttonPrimaryText : primaryInk,
                        borderColor: active ? theme.buttonPrimaryBg : goldBorder,
                      }}
                      className="py-1.5 rounded-lg border text-xs font-black font-serif tabular-nums cursor-pointer transition-colors"
                    >
                      {item.id}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Sacred Numeric Pillars Overview Card */}
          <div
            style={{
              backgroundColor: cardParchmentAlt,
              borderColor: goldBorder,
              color: primaryInk,
            }}
            className="rounded-2xl border p-4 space-y-2"
          >
            <div className="text-xs font-black font-serif leading-[1.65]" style={{ color: theme.sacredMaroon }}>
              {language === 'pb'
                ? 'ਸ੍ਰਿਸ਼ਟੀ ਦੇ ਮੂਲ ਅੰਗ'
                : language === 'en'
                ? 'Core Pillars of Cosmic Knowledge'
                : 'सृष्टि-ज्ञान के प्रमुख स्तंभ'}
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs font-serif leading-[1.65]">
              <button
                type="button"
                onClick={() => setActiveGuideTab('lokas-dehas')}
                style={{ backgroundColor: cardSurface, borderColor: goldBorder }}
                className="p-2.5 rounded-xl border text-left hover:opacity-90 cursor-pointer flex items-center justify-between"
              >
                <span className="font-bold">
                  {language === 'pb' ? '੧੪ ਲੋਕ • ੧੪ ਦੇਹ' : language === 'en' ? '14 Lokas · 14 Dehas' : '१४ लोक · १४ देह'}
                </span>
                <ChevronRight className="w-3.5 h-3.5 opacity-60 shrink-0" />
              </button>
              <button
                type="button"
                onClick={() => setActiveGuideTab('three-lokas')}
                style={{ backgroundColor: cardSurface, borderColor: goldBorder }}
                className="p-2.5 rounded-xl border text-left hover:opacity-90 cursor-pointer flex items-center justify-between"
              >
                <span className="font-bold">
                  {language === 'pb' ? '੩ ਲੋਕ ਵਿਸਤਾਰ' : language === 'en' ? '3 Lokas Structure' : '३ लोक (ऊर्ध्व-मध्य-अधो)'}
                </span>
                <ChevronRight className="w-3.5 h-3.5 opacity-60 shrink-0" />
              </button>
              <button
                type="button"
                onClick={() => setActiveGuideTab('six-bodies')}
                style={{ backgroundColor: cardSurface, borderColor: goldBorder }}
                className="p-2.5 rounded-xl border text-left hover:opacity-90 cursor-pointer flex items-center justify-between"
              >
                <span className="font-bold">
                  {language === 'pb' ? '੬ ਸਰੀਰ (षट् देह)' : language === 'en' ? '6 Bodies' : '६ देह (षट् देह)'}
                </span>
                <ChevronRight className="w-3.5 h-3.5 opacity-60 shrink-0" />
              </button>
              <button
                type="button"
                onClick={() => setActiveGuideTab('twelve-virtues')}
                style={{ backgroundColor: cardSurface, borderColor: goldBorder }}
                className="p-2.5 rounded-xl border text-left hover:opacity-90 cursor-pointer flex items-center justify-between"
              >
                <span className="font-bold">
                  {language === 'pb' ? '੧੨ ਸਦਗੁਣ' : language === 'en' ? '12 Virtues' : '१२ सद्गुण'}
                </span>
                <ChevronRight className="w-3.5 h-3.5 opacity-60 shrink-0" />
              </button>
              <button
                type="button"
                onClick={() => setActiveGuideTab('twentyfive-prakritis')}
                style={{ backgroundColor: cardSurface, borderColor: goldBorder }}
                className="col-span-2 p-2.5 rounded-xl border text-left hover:opacity-90 cursor-pointer flex items-center justify-between"
              >
                <span className="font-bold">
                  {language === 'pb'
                    ? '੨੫ ਪ੍ਰਕਿਰਤੀਆਂ (੫ ਤੱਤ × ੫ ਗੁਣ ਵਿਸਤਾਰ)'
                    : language === 'en'
                    ? '25 Prakritis (5 Elements × 5 Expressions)'
                    : '२५ प्रकृतियाँ (पंच महाभूत × ५ विस्तार)'}
                </span>
                <ChevronRight className="w-3.5 h-3.5 opacity-60 shrink-0" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Structured Trilingual Study Guide (Tabs for all 5 Knowledge Modules) */}
      <section
        style={{
          backgroundColor: cardSurface,
          borderColor: goldBorder,
          color: primaryInk,
        }}
        className="rounded-2xl border-2 p-4 sm:p-6 shadow-md space-y-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b pb-3" style={{ borderColor: goldBorder }}>
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 shrink-0" style={{ color: theme.sacredMaroon }} />
            <h3 className="text-base sm:text-lg font-black font-serif leading-[1.65]">
              {language === 'pb'
                ? 'ਸੰਪੂਰਨ ਤ੍ਰਿਭਾਸ਼ੀ ਬ੍ਰਹਿਮੰਡ-ਗਿਆਨ ਸਾਰਣੀ'
                : language === 'en'
                ? 'Structured Trilingual Cosmology & Virtues Guide'
                : 'सुव्यवस्थित त्रिभाषी सृष्टि, देह व गुण परिचय'}
            </h3>
          </div>

          <div
            style={{ backgroundColor: cardParchmentAlt, borderColor: goldBorder }}
            className="flex items-center gap-1 p-1 rounded-xl border overflow-x-auto max-w-full"
          >
            {(
              [
                {
                  id: 'lokas-dehas',
                  label: { hi: '१४ लोक व देह', pb: '੧੪ ਲੋਕ ਤੇ ਦੇਹ', en: '14 Lokas & Dehas' },
                },
                {
                  id: 'three-lokas',
                  label: { hi: '३ लोक', pb: '੩ ਲੋਕ', en: '3 Lokas' },
                },
                {
                  id: 'six-bodies',
                  label: { hi: '६ देह', pb: '੬ ਦੇਹਾਂ', en: '6 Bodies' },
                },
                {
                  id: 'twelve-virtues',
                  label: { hi: '१२ गुण', pb: '੧੨ ਗੁਣ', en: '12 Virtues' },
                },
                {
                  id: 'twentyfive-prakritis',
                  label: { hi: '२५ प्रकृतियाँ', pb: '੨੫ ਪ੍ਰਕਿਰਤੀਆਂ', en: '25 Prakritis' },
                },
              ] as Array<{ id: GuideTabId; label: TrilingualText }>
            ).map((tab) => {
              const active = activeGuideTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    sacredHaptics.lightTap();
                    setActiveGuideTab(tab.id);
                  }}
                  style={{
                    backgroundColor: active ? theme.buttonPrimaryBg : 'transparent',
                    color: active ? theme.buttonPrimaryText : primaryInk,
                  }}
                  className="px-3 py-1.5 rounded-lg text-xs font-bold font-serif whitespace-nowrap shrink-0 cursor-pointer transition-colors leading-[1.6]"
                >
                  {tab.label[language]}
                </button>
              );
            })}
          </div>
        </div>

        {/* Guide Panel A: 14 Lokas & 14 Dehas */}
        {activeGuideTab === 'lokas-dehas' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filteredFourteenLokas.map((item) => {
              const active = item.id === selectedLokaId;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    sacredHaptics.lightTap();
                    setSelectedLokaId(item.id);
                  }}
                  style={{
                    backgroundColor: active ? cardParchmentAlt : cardSurface,
                    borderColor: active ? theme.sacredMaroon : goldBorder,
                  }}
                  className="text-left p-3.5 rounded-xl border transition-all cursor-pointer space-y-1.5 hover:shadow-sm"
                >
                  <div className="flex items-center justify-between gap-2 text-xs font-serif">
                    <span className="font-black text-sm leading-[1.65]" style={{ color: theme.sacredMaroon }}>
                      {item.lokaName[language]}
                    </span>
                    <span className="text-[11px] font-bold" style={{ color: mutedInk }}>
                      {realmBadgeLabel(item.realmGroup)}
                    </span>
                  </div>
                  <div className="text-xs font-bold font-serif leading-[1.65]" style={{ color: theme.accentGold }}>
                    {item.dehaName[language]}
                  </div>
                  <p className="text-xs font-serif leading-[1.7]" style={{ color: mutedInk }}>
                    {item.essence[language]}
                  </p>
                </button>
              );
            })}
          </div>
        )}

        {/* Guide Panel B: 3 Lokas (Urdhva, Madhya, Adho) */}
        {activeGuideTab === 'three-lokas' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {THREE_LOKAS_GUIDE.map((loka) => (
              <div
                key={loka.id}
                style={{
                  backgroundColor: cardParchmentAlt,
                  borderColor: goldBorder,
                }}
                className="rounded-xl border p-4 space-y-2.5"
              >
                <div className="flex items-center gap-2">
                  <Compass className="w-4 h-4 shrink-0" style={{ color: loka.accentHex }} />
                  <span className="text-xs font-bold font-serif" style={{ color: mutedInk }}>
                    {loka.span[language]}
                  </span>
                </div>
                <h4 className="text-sm sm:text-base font-black font-serif leading-[1.65]" style={{ color: theme.sacredMaroon }}>
                  {loka.title[language]}
                </h4>
                <p className="text-xs sm:text-sm font-serif leading-[1.75]" style={{ color: primaryInk }}>
                  {loka.nature[language]}
                </p>
                <div
                  style={{ backgroundColor: cardSurface, borderColor: goldBorder }}
                  className="p-2.5 rounded-lg border text-xs font-serif leading-[1.7]"
                >
                  {loka.satguruInsight[language]}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Guide Panel C: 6 Bodies */}
        {activeGuideTab === 'six-bodies' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {SIX_BODIES_GUIDE.map((body) => (
              <div
                key={body.num}
                style={{ backgroundColor: cardParchmentAlt, borderColor: goldBorder }}
                className="rounded-xl border p-4 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-sm sm:text-base font-black font-serif leading-[1.65]" style={{ color: theme.sacredMaroon }}>
                    {body.title[language]}
                  </h4>
                  <Layers className="w-4 h-4 shrink-0 opacity-70" style={{ color: theme.accentGold }} />
                </div>
                <div className="text-xs font-bold font-serif leading-[1.6]" style={{ color: theme.accentGold }}>
                  {body.role[language]}
                </div>
                <p className="text-xs sm:text-sm font-serif leading-[1.75]" style={{ color: primaryInk }}>
                  {body.desc[language]}
                </p>
              </div>
            ))}
          </div>
        )}

        {/* Guide Panel D: 12 Virtues */}
        {activeGuideTab === 'twelve-virtues' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {TWELVE_VIRTUES_GUIDE.map((virtue) => (
              <div
                key={virtue.num}
                style={{ backgroundColor: cardParchmentAlt, borderColor: goldBorder }}
                className="rounded-xl border p-3.5 space-y-1.5"
              >
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 shrink-0" style={{ color: theme.sacredMaroon }} />
                  <h4 className="text-sm font-black font-serif leading-[1.65]" style={{ color: theme.sacredMaroon }}>
                    {virtue.name[language]}
                  </h4>
                </div>
                <p className="text-xs sm:text-sm font-serif leading-[1.7]" style={{ color: primaryInk }}>
                  {virtue.meaning[language]}
                </p>
              </div>
            ))}
          </div>
        )}

        {/* Guide Panel E: 25 Prakritis (5 Great Elements × 5 Expressions) */}
        {activeGuideTab === 'twentyfive-prakritis' && (
          <div className="space-y-4">
            <p className="text-xs sm:text-sm font-serif leading-[1.75]" style={{ color: mutedInk }}>
              {language === 'pb'
                ? 'ਪੰਜ ਮਹਾਂਭੂਤਾਂ (ਆਕਾਸ਼, ਵਾਯੂ, ਅਗਨੀ, ਜਲ, ਧਰਤੀ) ਦੇ ਪੰਜ-ਪੰਜ ਵਿਸਤਾਰ ਮਿਲ ਕੇ ੨੫ ਪ੍ਰਕਿਰਤੀਆਂ ਬਣਦੇ ਹਨ। ਸਤਯਨਾਮ ਦਾ ਸਿਮਰਨ ਜੀਵ ਨੂੰ ਇਨ੍ਹਾਂ ੨੫ ਪ੍ਰਕਿਰਤੀਆਂ ਦੇ ਬੰਧਨ ਤੋਂ ਉੱਪਰ ਉਠਾਉਂਦਾ ਹੈ।'
                : language === 'en'
                ? 'The five great elements (Ether, Air, Fire, Water, Earth) each unfold into five faculties, forming the 25 Prakritis. Satyanaam lifts the awakened soul beyond their binding sway.'
                : 'पाँच महाभूतों (आकाश, वायु, अग्नि, जल, पृथ्वी) के पाँच-पाँच गुण मिलकर २५ प्रकृतियाँ कहलाते हैं। सत्यनाम का सुमिरन सुरत को इन २५ प्रकृतियों के बंधन से ऊपर उठाता है।'}
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {TWENTYFIVE_PRAKRITIS_GROUPS.map((group) => (
                <div
                  key={group.elementNum}
                  style={{ backgroundColor: cardParchmentAlt, borderColor: goldBorder }}
                  className="rounded-xl border p-4 space-y-2.5"
                >
                  <h4
                    style={{ color: theme.sacredMaroon }}
                    className="text-sm sm:text-base font-black font-serif leading-[1.65] border-b pb-2"
                  >
                    {group.elementName[language]}
                  </h4>
                  <ul className="space-y-1.5 text-xs sm:text-sm font-serif leading-[1.65]" style={{ color: primaryInk }}>
                    {group.items.map((item, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span style={{ color: theme.accentGold }} className="font-bold">•</span>
                        <span>{item[language]}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
