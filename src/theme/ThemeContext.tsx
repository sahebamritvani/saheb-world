import React, { createContext, useContext, useEffect, useState, useMemo } from 'react';
import styled, { ThemeProvider, createGlobalStyle } from 'styled-components';
import { AppView, ThemeMode } from '../types';

export const SAHAJ_CORE_VIEWS: AppView[] = [
 'daily',
 'nitnem-gutka',
 'grantha',
 'akhand-path',
 'aarti-sanctuary',
 'mantra-tracker',
 'meditation-timer',
];

export type LineHeightOption =
  | 'small'
  | 'medium'
  | 'large'
  | '1x'
  | '1.25x'
  | '1.5x'
  | '1.75x'
  | '2x';

export const LINE_HEIGHT_PRESETS: Array<{ id: '1x' | '1.25x' | '1.5x' | '1.75x' | '2x'; label: string }> = [
  { id: '1x', label: '1x' },
  { id: '1.25x', label: '1.25x' },
  { id: '1.5x', label: '1.5x' },
  { id: '1.75x', label: '1.75x' },
  { id: '2x', label: '2x' },
];

export function resolveLineHeightNumeric(lh?: LineHeightOption | string | null): number {
  switch (lh) {
    case '1x':
      return 1.25;
    case '1.25x':
      return 1.5;
    case 'small':
      return 1.6;
    case '1.5x':
    case 'medium':
      return 1.85;
    case '1.75x':
      return 2.2;
    case '2x':
    case 'large':
      return 2.6;
    default:
      return 1.85;
  }
}

export function resolveLineHeightClass(lh?: LineHeightOption | string | null): string {
  switch (lh) {
    case '1x':
      return 'leading-[1.25]';
    case '1.25x':
      return 'leading-[1.5]';
    case 'small':
      return 'leading-[1.6]';
    case '1.5x':
    case 'medium':
      return 'leading-[1.85]';
    case '1.75x':
      return 'leading-[2.2]';
    case '2x':
    case 'large':
      return 'leading-[2.6]';
    default:
      return 'leading-[1.85]';
  }
}
// Curated Sacred Gradient Backgrounds (ready for offline local wallpapers)
const whiteLotusArchesGradient = 'linear-gradient(135deg, #06283D 0%, #1363DF 50%, #DFF6FF 100%)';
const magharDhamGradient = 'linear-gradient(135deg, #2D1405 0%, #92400E 55%, #FDE68A 100%)';
const kabirChauraKashiGradient = 'linear-gradient(135deg, #1E0D05 0%, #7C2D12 55%, #F59E0B 100%)';
const sahebEmblemGradient = 'linear-gradient(135deg, #3B0712 0%, #881337 55%, #D97706 100%)';
const mountainAshramGradient = 'linear-gradient(135deg, #041E15 0%, #0F5132 55%, #6EE7B7 100%)';
const satyalokDhamGradient = 'linear-gradient(135deg, #2B1704 0%, #B45309 55%, #FEF08A 100%)';
const samadhiSanctumGradient = 'linear-gradient(135deg, #231007 0%, #78350F 55%, #F59E0B 100%)';
const parijatFloralGradient = 'linear-gradient(135deg, #2A0812 0%, #881337 55%, #FDA4AF 100%)';
const goldenForestWaterfallGradient = 'linear-gradient(135deg, #241103 0%, #92400E 55%, #FACC15 100%)';
const emeraldWaterfallGradient = 'linear-gradient(135deg, #041724 0%, #0E7490 55%, #7DD3FC 100%)';
const goldenKamalDawnGradient = 'linear-gradient(135deg, #062216 0%, #15803D 55%, #FACC15 100%)';
const reflectionLotusLakeGradient = 'linear-gradient(135deg, #052E16 0%, #166534 55%, #86EFAC 100%)';
const radiantWhiteLotusGradient = 'linear-gradient(135deg, #022C22 0%, #059669 55%, #D1FAE5 100%)';
const mistyWaterfallLakeGradient = 'linear-gradient(135deg, #042F2E 0%, #0F766E 55%, #5EEAD4 100%)';
const goldenFramedLotusGradient = 'linear-gradient(135deg, #422006 0%, #CA8A04 55%, #FEF9C3 100%)';
const roseArchGardenGradient = 'linear-gradient(135deg, #3B071E 0%, #BE185D 55%, #FBCFE8 100%)';
const satyanaamPalaceGradient = 'linear-gradient(135deg, #2B1A06 0%, #A16207 55%, #FDE68A 100%)';
const satyanaamRainbowTemplesGradient = 'linear-gradient(135deg, #0F172A 0%, #0284C7 55%, #BAE6FD 100%)';
const satyanaamCosmicMandirGradient = 'linear-gradient(135deg, #2D1804 0%, #B45309 55%, #FEF08A 100%)';
const magharAuthenticGradient = magharDhamGradient;

export type FontStyleId = 'granth' | 'saral' | 'pothi' | 'kalam' | 'spasht' | 'rajasi' | 'bhakti';

export interface FontStyleOption {
  id: FontStyleId;
  family: 'serif' | 'sans';
  icon: string;
  previewClass: string;
  label: { hi: string; pb: string; en: string };
  sub: { hi: string; pb: string; en: string };
  stack: string;
  sample: { hi: string; pb: string; en: string };
}

export const FONT_STYLE_OPTIONS: FontStyleOption[] = [
  {
    id: 'granth',
    family: 'serif',
    icon: '📜',
    previewClass: 'font-opt-granth',
    label: { hi: 'पारंपरिक ग्रंथ (Serif)', pb: 'ਪਾਰੰਪਰਿਕ ਗ੍ਰੰਥ (Serif)', en: 'Granth Classic (Serif)' },
    sub: { hi: 'नोटो सेरिफ़ देवनागरी / गुरुमुखी', pb: 'ਨੋਟੋ ਸੇਰਿਫ਼ ਗੁਰਮੁਖੀ', en: 'Traditional Sacred Serif' },
    stack: '"Noto Serif Devanagari", "Noto Serif Gurmukhi", Georgia, Cambria, serif',
    sample: { hi: 'सत्यनाम साहेब बंदगी', pb: 'ਸਤਯਨਾਮ ਸਾਹੇਬ ਬੰਦਗੀ', en: 'Satyanaam Saheb' },
  },
  {
    id: 'saral',
    family: 'sans',
    icon: '🔤',
    previewClass: 'font-opt-saral',
    label: { hi: 'सुगम सरल (Clean Sans)', pb: 'ਸੁਗਮ ਸਰਲ (Sans)', en: 'Saral Modern (Sans)' },
    sub: { hi: 'मुक्ता एवं नोटो सैन्स आधुनिक लिपि', pb: 'ਮੁਕਤਾ ਤੇ ਨੋਟੋ ਸਾਂਸ', en: 'Modern Clean Sans' },
    stack: '"Mukta", "Noto Sans Devanagari", "Noto Sans Gurmukhi", ui-sans-serif, system-ui, sans-serif',
    sample: { hi: 'सत्यनाम साहेब बंदगी', pb: 'ਸਤਯਨਾਮ ਸਾਹੇਬ ਬੰਦਗੀ', en: 'Satyanaam Saheb' },
  },
  {
    id: 'pothi',
    family: 'serif',
    icon: '📖',
    previewClass: 'font-opt-pothi',
    label: { hi: 'प्राचीन पोथी (Tiro)', pb: 'ਪ੍ਰਾਚੀਨ ਪੋਥੀ (Tiro)', en: 'Ancient Pothi (Tiro)' },
    sub: { hi: 'टायरो देवनागरी शास्त्रीय मुद्रण', pb: 'ਟਾਇਰੋ ਕਲਾਸਿਕ ਛਪਾਈ', en: 'Classical Pothi Typeset' },
    stack: '"Tiro Devanagari Hindi", "Noto Serif Devanagari", "Noto Serif Gurmukhi", Georgia, serif',
    sample: { hi: 'सत्यनाम साहेब बंदगी', pb: 'ਸਤਯਨਾਮ ਸਾਹੇਬ ਬੰਦਗੀ', en: 'Satyanaam Saheb' },
  },
  {
    id: 'kalam',
    family: 'sans',
    icon: '✒️',
    previewClass: 'font-opt-kalam',
    label: { hi: 'हस्तलिखित कलम (Kalam)', pb: 'ਹਸਤਲਿਖਤ ਕਲਮ (Kalam)', en: 'Handwritten Kalam' },
    sub: { hi: 'कलम / लंगर हस्तलेख शैली', pb: 'ਲੰਗਰ / ਕਲਮ ਹਸਤਲੇਖ', en: 'Handwritten Bhakti Script' },
    stack: '"Kalam", "Langar", "Noto Sans Devanagari", "Noto Sans Gurmukhi", cursive, sans-serif',
    sample: { hi: 'सत्यनाम साहेब बंदगी', pb: 'ਸਤਯਨਾਮ ਸਾਹੇਬ ਬੰਦਗੀ', en: 'Satyanaam Saheb' },
  },
  {
    id: 'spasht',
    family: 'sans',
    icon: '👁️',
    previewClass: 'font-opt-spasht',
    label: { hi: 'अति-स्पष्ट पठन (Hind)', pb: 'ਅਤਿ-ਸਪੱਸ਼ਟ (Baloo)', en: 'Ultra-Clear Read (Hind)' },
    sub: { hi: 'वरिष्ठ पाठकों हेतु स्पष्ट अक्षर', pb: 'ਵੱਡੇ ਤੇ ਸਪੱਸ਼ਟ ਅੱਖਰ', en: 'High-Legibility Wide Font' },
    stack: '"Hind", "Baloo Paaji 2", "Noto Sans Devanagari", "Noto Sans Gurmukhi", sans-serif',
    sample: { hi: 'सत्यनाम साहेब बंदगी', pb: 'ਸਤਯਨਾਮ ਸਾਹੇਬ ਬੰਦਗੀ', en: 'Satyanaam Saheb' },
  },
  {
    id: 'rajasi',
    family: 'serif',
    icon: '👑',
    previewClass: 'font-opt-rajasi',
    label: { hi: 'राजसी साखी (Yatra)', pb: 'ਰਾਜਸੀ ਸਾਖੀ (Yatra)', en: 'Royal Heritage (Yatra)' },
    sub: { hi: 'यात्रा वन / रोज़ा भव्य शिल्प', pb: 'ਸ਼ਾਨਦਾਰ ਵਿਰਾਸਤੀ ਅੱਖਰ', en: 'Expressive Heritage Display' },
    stack: '"Yatra One", "Rozha One", "Noto Serif Devanagari", "Noto Serif Gurmukhi", serif',
    sample: { hi: 'सत्यनाम साहेब बंदगी', pb: 'ਸਤਯਨਾਮ ਸਾਹੇਬ ਬੰਦਗੀ', en: 'Satyanaam Saheb' },
  },
  {
    id: 'bhakti',
    family: 'serif',
    icon: '✦',
    previewClass: 'font-opt-bhakti',
    label: { hi: 'भक्ति ललित (Amita)', pb: 'ਭਗਤੀ ਲਲਿਤ (Amita)', en: 'Devotional Lyrical (Amita)' },
    sub: { hi: 'अमिता / मारटेल सुलेख लिपि', pb: 'ਅਮਿਤਾ ਸੁੰਦਰ ਸੁਲੇਖ', en: 'Warm Calligraphic Script' },
    stack: '"Amita", "Martel", "Noto Serif Devanagari", "Noto Serif Gurmukhi", serif',
    sample: { hi: 'सत्यनाम साहेब बंदगी', pb: 'ਸਤਯਨਾਮ ਸਾਹੇਬ ਬੰਦਗੀ', en: 'Satyanaam Saheb' },
  },
];

export const getFontStyleOption = (styleId?: string | null): FontStyleOption => {
  return FONT_STYLE_OPTIONS.find((opt) => opt.id === styleId) || FONT_STYLE_OPTIONS[0];
};

export interface GlobalNaturePreset {
  id:
    | 'royal_bhojpatra'
    | 'maghar_dham'
    | 'kabir_chaura_kashi'
    | 'lahartara_pond'
    | 'bandhavgarh_forest'
    | 'jagannath_puri_math'
    | 'damakheda_darshan'
    | 'banyan_ghat'
    | 'saheb_icon_emblem'
    | 'maghar_authentic'
    | 'light_floral_geometric'
    | 'light_lotus'
    | 'dawn_mountain'
    | 'emerald_forest'
    | 'sunset_sky'
    | 'sacred_river'
    | 'golden_autumn'
    | string;
  name: { hi: string; pb: string; en: string };
  sub: { hi: string; pb: string; en: string };
  category?: 'dhams' | 'gardens' | 'nature' | 'geometry';
  accent: string;
  previewBg: string;
}

export const GLOBAL_NATURE_PRESETS: GlobalNaturePreset[] = [
  // 🏛️ श्रेणी १: पावन धाम एवं तीर्थ स्थल (Sacred Kabir Dhams & Sthals)
  {
    id: 'lahartara_pond',
    category: 'dhams',
    name: { hi: 'श्वेत कमल व सत्यलोक मेहराब', pb: 'ਸ਼ਵੇਤ ਕਮਲ ਤੇ ਸਤਿਲੋਕ ਮਹਿਰਾਬ', en: 'White Lotus & Satyalok Arches' },
    sub: { hi: 'प्राकट्य नीर, पावन श्वेत मेहराब एवं कमल', pb: 'ਨਿਰਮਲ ਜਲ, ਸ਼ਵੇਤ ਮਹਿਰਾਬ ਤੇ ਕਮਲ', en: 'Sacred Lotus Waters & White Arches' },
    accent: '#38BDF8',
    previewBg: whiteLotusArchesGradient,
  },
  {
    id: 'maghar_dham',
    category: 'dhams',
    name: { hi: 'सतगुरु कबीर साहेब — पावन ध्यान स्वरूप', pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ — ਪਾਵਨ ਧਿਆਨ ਸਰੂਪ', en: 'Satguru Kabir Saheb — Sacred Meditation Swaroop' },
    sub: { hi: 'पावन ध्यान स्वरूप व स्वर्ण फ्रेम', pb: 'ਪਾਵਨ ਧਿਆਨ ਸਰੂਪ ਤੇ ਸੁਨਹਿਰੀ ਬਾਰਡਰ', en: 'Sacred Meditation Swaroop & Golden Lattice' },
    accent: '#F59E0B',
    previewBg: magharDhamGradient,
  },
  {
    id: 'kabir_chaura_kashi',
    category: 'dhams',
    name: { hi: 'कबीर चौरा मठ मूलगादी', pb: 'ਕਬੀਰ ਚੌਰਾ ਮਠ ਮੂਲਗੱਦੀ', en: 'Kabir Chaura Math, Kashi' },
    sub: { hi: 'पावन वट छाया, श्वेत मंदिर व स्वर्ण फ्रेम', pb: 'ਪਾਵਨ ਬਰਗਦ ਛਾਂ ਤੇ ਸ਼ਵੇਤ ਮੰਦਿਰ', en: 'Banyan Canopy & White Marble Shrine' },
    accent: '#FBBF24',
    previewBg: kabirChauraKashiGradient,
  },
  {
    id: 'saheb_app_icon',
    category: 'dhams',
    name: { hi: 'Saheb World स्वर्ण प्रतीक', pb: 'Saheb World ਸੁਨਹਿਰੀ ਪ੍ਰਤੀਕ', en: 'Saheb World Golden Emblem' },
    sub: { hi: '।। सत्यनाम ।। स्वर्ण-कमल त्रिभाषी प्रतीक', pb: '।। ਸਤਯਨਾਮ ।। ਸੁਨਹਿਰੀ-ਕਮਲ ਪ੍ਰਤੀਕ', en: 'Official Golden Medallion on Lotus Lake' },
    accent: '#FACC15',
    previewBg: sahebEmblemGradient,
  },
  {
    id: 'bandhavgarh_forest',
    category: 'dhams',
    name: { hi: 'पावन पर्वत कबीर आश्रम', pb: 'ਪਾਵਨ ਪਰਬਤ ਕਬੀਰ ਆਸ਼ਰਮ', en: 'Sacred Mountain Kabir Ashram' },
    sub: { hi: 'धुंध-छादित पर्वत व प्रभात कबीर आश्रम', pb: 'ਪਰਬਤ ਵਾਦੀ ਤੇ ਪ੍ਰਭਾਤ ਕਬੀਰ ਆਸ਼ਰਮ', en: 'Misty Hills Dawn Kabir Ashram' },
    accent: '#34D399',
    previewBg: mountainAshramGradient,
  },
  {
    id: 'satlok_divya_dham',
    category: 'dhams',
    name: { hi: 'सत्यलोक दिव्य धाम', pb: 'ਸਤਿਲੋਕ ਦਿਵਯ ਧਾਮ', en: 'Satyalok Divya Dham' },
    sub: { hi: 'स्वर्णिम प्रकाश महल व अनंत दिव्य सोपान', pb: 'ਸੁਨਹਿਰੀ ਪ੍ਰਕਾਸ਼ ਮਹਿਲ ਤੇ ਦਿਵਯ ਆਭਾ', en: 'Golden Celestial Palace & Radiant Steps' },
    accent: '#F59E0B',
    previewBg: satyalokDhamGradient,
  },
  {
    id: 'satyanaam_celestial_palace',
    category: 'dhams',
    name: { hi: 'सत्यनाम — स्वर्णिम सत्यलोक महल', pb: 'ਸਤਯਨਾਮ — ਸੁਨਹਿਰੀ ਸਤਿਲੋਕ ਮਹਿਲ', en: 'Satyanaam — Golden Satyalok Palace' },
    sub: { hi: 'स्वर्ण सूर्य आभा, निर्झर व कमल सोपान', pb: 'ਸੁਨਹਿਰੀ ਸੂਰਜ ਮੰਡਲ, ਝਰਨੇ ਤੇ ਕਮਲ ਮਾਰਗ', en: 'Golden Sun Halo & Celestial Palace' },
    accent: '#FACC15',
    previewBg: satyanaamPalaceGradient,
  },
  {
    id: 'satyanaam_rainbow_temples',
    category: 'dhams',
    name: { hi: 'सत्यनाम — इंद्रधनुषी श्वेत धाम', pb: 'ਸਤਯਨਾਮ — ਸਤਰੰਗੀ ਸ਼ਵੇਤ ਧਾਮ', en: 'Satyanaam — Celestial Rainbow Dham' },
    sub: { hi: 'श्वेत मंदिर शिखर, इंद्रधनुषी आभा व कमल सरोवर', pb: 'ਸ਼ਵੇਤ ਮੰਦਿਰ, ਸਤਰੰਗੀ ਕਿਰਨਾਂ ਤੇ ਕਮਲ ਝਰਨੇ', en: 'White Marble Sanctuaries & Rainbow Skies' },
    accent: '#38BDF8',
    previewBg: satyanaamRainbowTemplesGradient,
  },
  {
    id: 'satyanaam_cosmic_mandir',
    category: 'dhams',
    name: { hi: 'सत्यनाम — दिव्य प्रकाश मंदिर', pb: 'ਸਤਯਨਾਮ — ਦਿਵਯ ਪ੍ਰਕਾਸ਼ ਮੰਦਿਰ', en: 'Satyanaam — Cosmic Golden Mandir' },
    sub: { hi: 'अनंत दिव्य प्रकाश, स्वर्ण मंदिर व कमल सरिता', pb: 'ਬ੍ਰਹਮੰਡੀ ਪ੍ਰਕਾਸ਼, ਸੁਨਹਿਰੀ ਕਲਸ਼ ਤੇ ਧਿਆਨ ਮਾਰਗ', en: 'Radiant Cosmic Temple & Golden Lotus River' },
    accent: '#F59E0B',
    previewBg: satyanaamCosmicMandirGradient,
  },

  // ✦ श्रेणी २: पुष्प उद्यान एवं कमल (Flowers & Sacred Gardens)
  {
    id: 'white_lotus_sanctuary',
    category: 'gardens',
    name: { hi: 'श्वेत कमल सरोवर', pb: 'ਸ਼ਵੇਤ ਕਮਲ ਸਰੋਵਰ', en: 'White Lotus Sanctuary' },
    sub: { hi: 'निर्मल सरोवर व सत्यलोक मेहराब दर्शन', pb: 'ਨਿਰਮਲ ਜਲ ਤੇ ਖਿੜੇ ਸ਼ਵੇਤ ਕਮਲ', en: 'Pure Blooming Lotuses on Tranquil Water' },
    accent: '#34D399',
    previewBg: whiteLotusArchesGradient,
  },
  {
    id: 'parijat_rose_garden',
    category: 'gardens',
    name: { hi: 'पारिजात व गुलाब उद्यान', pb: 'ਪਾਰਿਜਾਤ ਤੇ ਗੁਲਾਬ ਬਗ਼ੀਚਾ', en: 'Parijat & Rose Garden' },
    sub: { hi: 'ताज़े पारिजात, गुलाब व प्रभात किरणें', pb: 'ਤਾਜ਼ੇ ਗੁਲਾਬ ਤੇ ਪਾਰਿਜਾਤ ਫੁੱਲਾਂ ਦੀ ਆਭਾ', en: 'Sunlit Parijat Jasmine & Pink Roses' },
    accent: '#E11D48',
    previewBg: parijatFloralGradient,
  },
  {
    id: 'rose_arch_garden',
    category: 'gardens',
    name: { hi: 'गुलाब पुष्प मेहराब उद्यान', pb: 'ਗੁਲਾਬ ਪੁਸ਼ਪ ਮਹਿਰਾਬ ਬਗ਼ੀਚਾ', en: 'Sunlit Rose Archway Garden' },
    sub: { hi: 'सतरंगी गुलाब कुंज, पावन पथ व सुनहरी किरणें', pb: 'ਰੰਗ-ਬਿਰੰਗੇ ਗੁਲਾਬ ਤੇ ਸਵੇਰ ਦੀ ਧੁੱਪ', en: 'Blooming Rose Trellis Path & Sunlight' },
    accent: '#FB7185',
    previewBg: roseArchGardenGradient,
  },
  {
    id: 'golden_kamal_sarovar_dawn',
    category: 'gardens',
    name: { hi: 'स्वर्ण प्रभात कमल सरोवर', pb: 'ਸੁਨਹਿਰੀ ਪ੍ਰਭਾਤ ਕਮਲ ਸਰੋਵਰ', en: 'Golden Sunlight Lotus Pond' },
    sub: { hi: 'प्रभात स्वर्ण किरणों में खिले पावन श्वेत कमल', pb: 'ਸਵੇਰ ਦੀ ਸੁਨਹਿਰੀ ਧੁੱਪ ਵਿੱਚ ਖਿੜੇ ਸ਼ਵੇਤ ਕਮਲ', en: 'Morning Sunbeams over White Lotus Pond' },
    accent: '#FACC15',
    previewBg: goldenKamalDawnGradient,
  },
  {
    id: 'reflection_lotus_lake',
    category: 'gardens',
    name: { hi: 'पावन प्रतिबिंब श्वेत कमल झील', pb: 'ਪਾਵਨ ਪ੍ਰਤਿਬਿੰਬ ਸ਼ਵੇਤ ਕਮਲ ਝੀਲ', en: 'Mirror Reflection Lotus Lake' },
    sub: { hi: 'निर्मल सरोवर जल पर श्वेत कमल प्रतिबिंब', pb: 'ਸ਼ਾਂਤ ਜਲ ਪ੍ਰਤਿਬਿੰਬ ਤੇ ਹਰੀਆਂ ਟਾਹਣੀਆਂ', en: 'White Lotuses Reflected in Still Water' },
    accent: '#34D399',
    previewBg: reflectionLotusLakeGradient,
  },
  {
    id: 'radiant_white_lotus_bloom',
    category: 'gardens',
    name: { hi: 'प्रफुल्लित श्वेत कमल दर्शन', pb: 'ਖਿੜਿਆ ਹੋਇਆ ਸ਼ਵੇਤ ਕਮਲ ਦਰਸ਼ਨ', en: 'Radiant Blooming White Lotus' },
    sub: { hi: 'हरित पत्तों पर दैदीप्यमान शुद्ध श्वेत कमल', pb: 'ਸ਼ੁੱਧ ਸ਼ਵੇਤ ਕਮਲ ਦਲ ਤੇ ਹਰਿਆਲੀ', en: 'Pure Luminous White Lotus on Emerald Leaves' },
    accent: '#34D399',
    previewBg: radiantWhiteLotusGradient,
  },

  // 🌿 श्रेणी ३: शांत प्रकृति (Serene Nature)
  {
    id: 'brahma_muhurta_dawn',
    category: 'nature',
    name: { hi: 'ब्रह्म मुहूर्त वन प्रपात', pb: 'ਬ੍ਰਹਮ ਮੁਹੂਰਤ ਜੰਗਲ ਝਰਨਾ', en: 'Sunlit Forest Cascade' },
    sub: { hi: 'स्वर्ण किरणें, श्वेत पुष्प व शांत निर्झर', pb: 'ਸੁਨਹਿਰੀ ਕਿਰਨਾਂ, ਫੁੱਲ ਤੇ ਝਰਨਾ', en: 'Golden Sunbeams & Emerald Waterfall' },
    accent: '#FAD074',
    previewBg: goldenForestWaterfallGradient,
  },
  {
    id: 'moonlit_serenity',
    category: 'nature',
    name: { hi: 'हरित पर्वत झरना', pb: 'ਹਰਾ ਪਰਬਤ ਝਰਨਾ', en: 'Emerald Mountain Waterfall' },
    sub: { hi: 'हरित पहाड़ियां व निर्मल पावन जलप्रपात', pb: 'ਹਰੀਆਂ ਪਹਾੜੀਆਂ ਤੇ ਨਿਰਮਲ ਝਰਨਾ', en: 'Lush Green Hills & Flowing Cascade' },
    accent: '#7DD3FC',
    previewBg: emeraldWaterfallGradient,
  },
  {
    id: 'misty_emerald_waterfall_lake',
    category: 'nature',
    name: { hi: 'नील-हरित वादी झरना व सरोवर', pb: 'ਨੀਲ-ਹਰੀ ਵਾਦੀ ਝਰਨਾ ਤੇ ਸਰੋਵਰ', en: 'Misty Emerald Waterfall & Lake' },
    sub: { hi: 'धुंध से ढकी हरित वादियाँ, प्रपात व शांत जल', pb: 'ਧੁੰਦ ਵਾਲੀਆਂ ਪਹਾੜੀਆਂ, ਝਰਨਾ ਤੇ ਸ਼ਾਂਤ ਝੀਲ', en: 'Misty Green Valley Cascade & Lake' },
    accent: '#38BDF8',
    previewBg: mistyWaterfallLakeGradient,
  },

  // 💠 श्रेणी ४: दिव्य ज्यामितीय पैटर्न (Sacred Geometric Patterns)
  {
    id: 'ashtakamal_mandala',
    category: 'geometry',
    name: { hi: 'पावन समाधि एवं अंतःकक्ष', pb: 'ਪਾਵਨ ਸਮਾਧੀ ਤੇ ਅੰਦਰੂਨੀ ਦਰਸ਼ਨ', en: 'Sacred Samadhi Sanctum' },
    sub: { hi: 'पुष्प अर्पण, अखंड दीप व स्वर्ण मेहराब', pb: 'ਪੁਸ਼ਪ ਅਰਪਨ, ਅਖੰਡ ਦੀਪ ਤੇ ਮਹਿਰਾਬ', en: 'Floral Samadhi Darshan & Golden Arch' },
    accent: '#FACC15',
    previewBg: samadhiSanctumGradient,
  },
  {
    id: 'royal_arch_lattice',
    category: 'geometry',
    name: { hi: 'स्वर्ण जाल व पारंपरिक मेहराब', pb: 'ਸੁਨਹਿਰੀ ਜਾਲ ਤੇ ਮਹਿਰਾਬ', en: 'Royal Arch & Geometric Lattice' },
    sub: { hi: 'सत्यलोक स्वर्ण प्रकाश व पावन मेहराब', pb: 'ਸਤਿਲੋਕ ਸੁਨਹਿਰੀ ਪ੍ਰਕਾਸ਼ ਤੇ ਮਹਿਰਾਬ', en: 'Celestial Gold Architecture & Light' },
    accent: '#F59E0B',
    previewBg: satyalokDhamGradient,
  },
  {
    id: 'sacred_framed_white_lotus',
    category: 'geometry',
    name: { hi: 'स्वर्ण फ्रेम — दिव्य श्वेत कमल', pb: 'ਸੁਨਹਿਰੀ ਫ੍ਰੇਮ — ਦਿਵਯ ਸ਼ਵੇਤ ਕਮਲ', en: 'Golden Framed Luminous Lotus' },
    sub: { hi: 'पारंपरिक स्वर्ण बॉर्डर व दैदीप्यमान श्वेत कमल', pb: 'ਸੁਨਹਿਰੀ ਬਾਰਡਰ ਤੇ ਨਿਰਮਲ ਜਲ ਤੇ ਦਿਵਯ ਕਮਲ', en: 'Delicate Golden Border & Glowing Lotus' },
    accent: '#FACC15',
    previewBg: goldenFramedLotusGradient,
  },

  // Backward-compatible preserved presets
  {
    id: 'royal_bhojpatra',
    category: 'geometry',
    name: { hi: 'शाही भोजपत्र क्रीम', pb: 'ਸ਼ਾਹੀ ਭੋਜਪੱਤਰ ਕਰੀਮ', en: 'Royal Bhojpatra Cream' },
    sub: { hi: 'स्वर्ण एवं प्राचीन भोजपत्र', pb: 'ਸੁਨਹਿਰੀ ਤੇ ਪ੍ਰਾਚੀਨ ਭੋਜਪੱਤਰ', en: 'Royal Cream & Gold' },
    accent: '#D97706',
    previewBg: 'linear-gradient(135deg, #FFFDF7 0%, #FDF6E2 50%, #F5E8C7 100%)',
  },
  {
    id: 'jagannath_puri_math',
    category: 'dhams',
    name: { hi: 'जगन्नाथ पुरी कबीर मठ', pb: 'ਜਗਨਨਾਥ ਪੁਰੀ ਕਬੀਰ ਮਠ', en: 'Jagannath Puri Kabir Math' },
    sub: { hi: 'स्वर्ण फ्रेम पावन आश्रम दर्शन', pb: 'ਸੁਨਹਿਰੀ ਫ੍ਰੇਮ ਪਾਵਨ ਆਸ਼ਰਮ', en: 'Golden Framed Kabir Ashram' },
    accent: '#FACC15',
    previewBg: mountainAshramGradient,
  },
  {
    id: 'banyan_ghat',
    category: 'nature',
    name: { hi: 'पावन बरगद घाट', pb: 'ਪਾਵਨ ਬਰਗਦ ਘਾਟ', en: 'Sacred Banyan Ghat' },
    sub: { hi: 'स्वर्ण किरणें व निर्मल प्रपात', pb: 'ਸੁਨਹਿਰੀ ਕਿਰਨਾਂ ਤੇ ਨਿਰਮਲ ਝਰਨਾ', en: 'Golden rays & tranquil cascade' },
    accent: '#FACC15',
    previewBg: goldenForestWaterfallGradient,
  },
];

export interface SpiritualTheme {
  mode: ThemeMode;
  bg: string;
  bgSecondary: string;
  cardBg: string;
  cardBorder: string;
  cardShadow: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  accentGold: string;
  accentGoldLight: string;
  sacredMaroon: string;
  buttonPrimaryBg: string;
  buttonPrimaryText: string;
  stepActiveBg: string;
  fontDisplay: string;
  fontBody: string;
  borderOrnament: string;
  isNatureWallpaper?: boolean;
}

export const themes: Record<ThemeMode, SpiritualTheme> = {
  bhojpatra: {
    mode: 'bhojpatra',
    bg: '#F7F1E3', // Authentic Warm Parchment
    bgSecondary: '#F4ECD8',
    cardBg: '#FFFDF9',
    cardBorder: 'rgba(217, 193, 158, 0.5)',
    cardShadow: '0 4px 20px -2px rgba(90, 60, 20, 0.1)',
    textPrimary: '#1A1A1A', // Deep Sepia/Charcoal Black
    textSecondary: '#5D4037',
    textMuted: '#6B5038',
    accentGold: '#B45309', // High-Contrast Spiritual Saffron
    accentGoldLight: '#FBE8C8',
    sacredMaroon: '#8B0000', // Deep Maroon
    buttonPrimaryBg: '#8B0000',
    buttonPrimaryText: '#FFFFFF',
    stepActiveBg: '#F5E4C4',
    fontDisplay: "'Rozha One', 'Cinzel', serif",
    fontBody: "'Mukta', 'Noto Serif Devanagari', sans-serif",
    borderOrnament: 'rgba(217, 193, 158, 0.5)',
  },
  amrit_neel: {
    mode: 'amrit_neel',
    bg: '#121212', // Jet Black
    bgSecondary: '#1A1A1A', // Deep Charcoal
    cardBg: '#1A1A1A',
    cardBorder: 'rgba(255, 255, 255, 0.14)',
    cardShadow: '0 6px 30px -4px rgba(0, 0, 0, 0.9)',
    textPrimary: '#F5F5F5', // Creamy White
    textSecondary: '#D4D4D8', // Crisp Light Gray
    textMuted: '#A1A1AA',
    accentGold: '#FFD700', // Bright Gold
    accentGoldLight: '#262626',
    sacredMaroon: '#FFD700',
    buttonPrimaryBg: '#FFD700',
    buttonPrimaryText: '#121212',
    stepActiveBg: '#333333',
    fontDisplay: "'Rozha One', 'Cinzel', serif",
    fontBody: "'Mukta', 'Noto Serif Devanagari', sans-serif",
    borderOrnament: 'rgba(255, 255, 255, 0.18)',
  },
  mystic_dark: {
    mode: 'mystic_dark',
    bg: '#121212',
    bgSecondary: '#1A1A1A',
    cardBg: '#1A1A1A',
    cardBorder: 'rgba(255, 255, 255, 0.14)',
    cardShadow: '0 6px 30px -4px rgba(0, 0, 0, 0.9)',
    textPrimary: '#F5F5F5',
    textSecondary: '#D4D4D8',
    textMuted: '#A1A1AA',
    accentGold: '#FFD700',
    accentGoldLight: '#262626',
    sacredMaroon: '#FFD700',
    buttonPrimaryBg: '#FFD700',
    buttonPrimaryText: '#121212',
    stepActiveBg: '#333333',
    fontDisplay: "'Rozha One', 'Cinzel', serif",
    fontBody: "'Mukta', 'Noto Serif Devanagari', sans-serif",
    borderOrnament: 'rgba(255, 255, 255, 0.18)',
  },
  high_readability_light: {
    mode: 'high_readability_light',
    bg: '#F8F9FA',
    bgSecondary: '#E9ECEF',
    cardBg: '#FFFFFF',
    cardBorder: 'rgba(0, 0, 0, 0.18)',
    cardShadow: '0 2px 10px rgba(0, 0, 0, 0.1)',
    textPrimary: '#000000',
    textSecondary: '#343A40',
    textMuted: '#495057',
    accentGold: '#8C2818',
    accentGoldLight: '#F8D7DA',
    sacredMaroon: '#8C2818',
    buttonPrimaryBg: '#1A1A1A',
    buttonPrimaryText: '#FFFFFF',
    stepActiveBg: '#E9ECEF',
    fontDisplay: "'Rozha One', 'Cinzel', serif",
    fontBody: "system-ui, -apple-system, sans-serif",
    borderOrnament: 'rgba(0, 0, 0, 0.14)',
  },
  flow_state: {
    mode: 'flow_state',
    bg: '#080E1E',
    bgSecondary: '#0F172A',
    cardBg: '#131E36',
    cardBorder: 'rgba(251, 191, 36, 0.34)',
    cardShadow: '0 8px 32px -4px rgba(8, 14, 30, 0.9)',
    textPrimary: '#FFFFFF', // White text
    textSecondary: '#FDE047', // Crisp High-Contrast Gold
    textMuted: '#CBD5E1',
    accentGold: '#FBBF24',
    accentGoldLight: '#1E293B',
    sacredMaroon: '#FFD700',
    buttonPrimaryBg: '#F59E0B',
    buttonPrimaryText: '#080E1E',
    stepActiveBg: '#1C2B4E',
    fontDisplay: "'Rozha One', 'Cinzel', serif",
    fontBody: "'Mukta', 'Noto Serif Devanagari', sans-serif",
    borderOrnament: 'rgba(251, 191, 36, 0.35)',
  },
};

const GlobalSpiritualStyles = createGlobalStyle<{ theme: SpiritualTheme; $hasWallpaper?: boolean }>`
  :root {
    --bg-primary: ${({ theme }) => theme.bg};
    --card-bg: ${({ theme }) => theme.cardBg};
    --card-border: ${({ theme }) => theme.cardBorder};
    --text-primary: ${({ theme }) => theme.textPrimary};
    --text-secondary: ${({ theme }) => theme.textSecondary};
    --accent-gold: ${({ theme }) => theme.accentGold};
    --sacred-maroon: ${({ theme }) => theme.sacredMaroon};
    --step-active-bg: ${({ theme }) => theme.stepActiveBg};
  }

  *, *::before, *::after {
    transition: background-color 0.3s cubic-bezier(0.4, 0, 0.2, 1),
                border-color 0.3s cubic-bezier(0.4, 0, 0.2, 1),
                color 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  }

  html {
    background-color: ${({ theme, $hasWallpaper }) => ($hasWallpaper ? 'transparent' : theme.bg)};
    /* Global Font Scaling - Affects everything using rem */
    &.font-size-small { font-size: 14px; }
    &.font-size-normal { font-size: 16px; }
    &.font-size-medium { font-size: 17px; }
    &.font-size-large { font-size: 18px; }
    &.font-size-xlarge { font-size: 20px; }
    &.font-size-xl { font-size: 22px; }
    &.font-size-elderly { font-size: 24px; }
  }

  body {
    background-color: ${({ theme, $hasWallpaper }) => ($hasWallpaper ? 'transparent' : theme.bg)} !important;
    color: ${({ theme }) => theme.textPrimary};
    font-family: ${({ theme }) => theme.fontBody};
    transition: background-color 0.35s ease, color 0.35s ease;
    margin: 0;
    padding: 0;
    -webkit-font-smoothing: antialiased;
    
    /* Specific Reader Scaling */
    &.font-size-small { --reader-font-size: 14px; }
    &.font-size-normal { --reader-font-size: 16px; }
    &.font-size-medium { --reader-font-size: 18px; }
    &.font-size-large { --reader-font-size: 22px; }
    &.font-size-xlarge { --reader-font-size: 28px; }
    &.font-size-xl { --reader-font-size: 32px; }
    &.font-size-elderly { 
      --reader-font-size: 28px;
      font-weight: 700;
    }
  }

  /* Smooth scrollbars */
  ::-webkit-scrollbar {
    width: 6px;
    height: 6px;
  }
  ::-webkit-scrollbar-track {
    background: ${({ theme }) => theme.bgSecondary};
  }
  ::-webkit-scrollbar-thumb {
    background: ${({ theme }) => theme.borderOrnament};
    border-radius: 9999px;
  }
`;

export const StyledAppContainer = styled.div<{ theme: SpiritualTheme; $wallpaper?: any; $transparentBg?: boolean }>`
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background-color: ${({ theme, $transparentBg }) => ($transparentBg ? 'transparent' : theme.bg)};
  color: ${({ theme }) => theme.textPrimary};
  transition: background-color 0.35s ease-in-out, color 0.35s ease-in-out;
  position: relative;
  z-index: 1;
  overflow-x: clip;

  ${({ $wallpaper, $transparentBg }) => $wallpaper && !$transparentBg && `
    background-image: ${$wallpaper.backgroundImage};
    background-size: cover;
    background-position: center;
    background-repeat: no-repeat;

    &::before {
      content: '';
      position: absolute;
      inset: 0;
      background: ${$wallpaper.overlay};
      z-index: 0;
      pointer-events: none;
    }

    & > * {
      position: relative;
      z-index: 1;
    }
 `}
`;

export const SacredHeaderContainer = styled.header<{ theme: SpiritualTheme; $translucent?: boolean }>`
  background-color: ${({ theme, $translucent }) =>
    $translucent
      ? theme.mode === 'flow_state'
        ? 'rgba(15, 23, 42, 0.80)'
        : theme.mode === 'amrit_neel' || theme.mode === 'mystic_dark'
        ? 'rgba(18, 16, 14, 0.78)'
        : theme.mode === 'high_readability_light'
        ? 'rgba(255, 255, 255, 0.86)'
        : 'rgba(255, 250, 240, 0.84)'
      : theme.cardBg};
  backdrop-filter: ${({ $translucent }) => ($translucent ? 'blur(14px)' : 'none')};
  -webkit-backdrop-filter: ${({ $translucent }) => ($translucent ? 'blur(14px)' : 'none')};
  border-bottom: 1.5px solid ${({ theme }) => theme.cardBorder};
  box-shadow: ${({ theme }) => theme.cardShadow};
  position: sticky;
  top: 36px;
  z-index: 40;
  transition: background-color 0.3s ease, border-color 0.3s ease, box-shadow 0.3s ease;
`;

export const SacredFooterContainer = styled.footer<{ theme: SpiritualTheme }>`
  background-color: ${({ theme }) => theme.cardBg};
  backdrop-filter: ${({ theme }) => (theme.isNatureWallpaper ? 'blur(14px)' : 'none')};
  -webkit-backdrop-filter: ${({ theme }) => (theme.isNatureWallpaper ? 'blur(14px)' : 'none')};
  border-top: 1.5px solid ${({ theme }) => theme.cardBorder};
  transition: all 0.3s ease;
  margin-top: auto;
`;

export const StyledCard = styled.div<{ theme: SpiritualTheme; $highlight?: boolean }>`
  background-color: ${({ theme }) => theme.cardBg};
  backdrop-filter: ${({ theme }) => (theme.isNatureWallpaper ? 'blur(12px)' : 'none')};
  -webkit-backdrop-filter: ${({ theme }) => (theme.isNatureWallpaper ? 'blur(12px)' : 'none')};
  border: 1px solid ${({ theme, $highlight }) => ($highlight ? theme.accentGold : theme.cardBorder)};
  border-radius: 16px;
  box-shadow: ${({ theme }) => theme.cardShadow};
  padding: 1.25rem;
  transition: transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;
  
  @media (min-width: 640px) {
    padding: 1.75rem;
  }
`;

export const AUTO_SCROLL_SPEED_PRESETS = [0.2, 0.5, 1, 1.5, 2, 2.5, 3, 5] as const;
export type AutoScrollSpeedPreset = (typeof AUTO_SCROLL_SPEED_PRESETS)[number];
export type ReadingModeId =
  | 'scroll'
  | 'parallel'
  | 'flip'
  | 'zen'
  | 'larivaar'
  | 'visraam'
  | 'autoplay'
  | 'swadhyay'
  | 'akhand-path';

export interface ChapterNavigatorHandle {
  id?: string;
  hasNextChapter: () => boolean;
  goToNextChapter: () => void;
  nextChapterLabel?: string;
  isPageFlipActive?: () => boolean;
  onPageFlipNext?: () => void;
  isContentLoading?: () => boolean;
  isScrollYielded?: () => boolean;
  preferredContainerRef?: React.RefObject<HTMLDivElement | null>;
}

interface ThemeContextType {
  theme: SpiritualTheme;
  themeMode: ThemeMode;
  setThemeMode: (mode: ThemeMode) => void;
  isDarkMode: boolean;
  toggleDarkMode: () => void;
  fontSize: 'small' | 'normal' | 'medium' | 'large' | 'xlarge' | 'xl' | 'elderly';
  setFontSize: (size: 'small' | 'normal' | 'medium' | 'large' | 'xlarge' | 'xl' | 'elderly') => void;
  lineHeight: LineHeightOption;
  setLineHeight: (height: LineHeightOption) => void;
  widthMode: 'narrow' | 'medium' | 'wide';
  setWidthMode: (mode: 'narrow' | 'medium' | 'wide') => void;
  fontFamily: 'serif' | 'sans';
  setFontFamily: (font: 'serif' | 'sans') => void;
  fontStyle: FontStyleId;
  setFontStyle: (style: FontStyleId) => void;
  isSahajMode: boolean;
  setIsSahajMode: (enabled: boolean) => void;
  isAutoNightMode: boolean;
  setIsAutoNightMode: (enabled: boolean) => void;
  isMuted: boolean;
  setIsMuted: (enabled: boolean) => void;
  speechRate: number;
  setSpeechRate: (rate: number) => void;
  readingFramework: 'scroll' | 'parallel' | 'flip';
  setReadingFramework: (framework: 'scroll' | 'parallel' | 'flip') => void;
  activeReadingMode: ReadingModeId;
  autoScrollActive: boolean;
  setAutoScrollActive: (active: boolean) => void;
  isAutoScrolling: boolean;
  setIsAutoScrolling: (scrolling: boolean) => void;
  autoScrollSpeed: number;
  setAutoScrollSpeed: (speed: number) => void;
  isBreathingActive: boolean;
  setIsBreathingActive: (active: boolean) => void;
  toggleBreathingActive: () => void;
  keepScreenAwake: boolean;
  setKeepScreenAwake: (awake: boolean) => void;
  isWakeLockHeldByMode7: boolean;
  startMode7AutoScroll: (speed?: number) => void;
  pauseMode7AutoScroll: () => void;
  resumeMode7AutoScroll: () => void;
  toggleMode7PlayPause: () => void;
  stopMode7AutoScroll: (returnToMode1?: boolean) => void;
  chapterNavigatorRef: React.MutableRefObject<ChapterNavigatorHandle | null>;
  registerChapterNavigator: (nav: ChapterNavigatorHandle | null) => () => void;
  chapterNavigatorVersion: number;
  zenModeActive: boolean;
  setZenModeActive: (active: boolean) => void;
  larivaarModeActive: boolean;
  setLarivaarModeActive: (active: boolean) => void;
  visraamModeActive: boolean;
  setVisraamModeActive: (active: boolean) => void;
  globalWallpaper: string | null;
  setGlobalWallpaper: (wallpaperId: string | null) => void;
  getWallpaperCss: (wallpaperId: string | null) => any;
}

import { analytics } from '../services/analytics';

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const isNightTimeSolar = (date = new Date()): boolean => {
  const hours = date.getHours() + date.getMinutes() / 60;
  // Local solar twilight & sunset: ~18:30 (6:30 PM) to ~06:00 (6:00 AM)
  return hours >= 18.5 || hours < 6.0;
};

const safeStorageGet = (key: string): string | null => {
  try {
    return typeof window !== 'undefined' ? window.localStorage.getItem(key) : null;
  } catch {
    return null;
  }
};

const safeStorageSet = (key: string, value: string): void => {
  try {
    if (typeof window !== 'undefined') window.localStorage.setItem(key, value);
  } catch {}
};

const safeStorageRemove = (key: string): void => {
  try {
    if (typeof window !== 'undefined') window.localStorage.removeItem(key);
  } catch {}
};

export const SpiritualThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isSahajMode, setIsSahajModeState] = useState<boolean>(() => {
    return safeStorageGet('sahebworld_sahaj_mode') === 'true';
  });

  const [isAutoNightMode, setIsAutoNightModeState] = useState<boolean>(() => {
    return safeStorageGet('sahebworld_auto_night_mode') === 'true';
  });

  const [isMuted, setIsMutedState] = useState<boolean>(() => {
    return safeStorageGet('sahebworld_is_muted') === 'true';
  });

  const [speechRate, setSpeechRateState] = useState<number>(() => {
    const saved = safeStorageGet('sahebworld_speech_rate');
    const parsed = saved ? parseFloat(saved) : 1.0;
    return Number.isFinite(parsed) ? parsed : 1.0;
  });

  const [readingFramework, setReadingFrameworkState] = useState<'scroll' | 'parallel' | 'flip'>(() => {
    return (safeStorageGet('sahebworld_reading_framework') as any) || 'scroll';
  });

  const [autoScrollActive, setAutoScrollActiveState] = useState<boolean>(false);
  const [isAutoScrolling, setIsAutoScrollingState] = useState<boolean>(false);

  const [autoScrollSpeed, setAutoScrollSpeedState] = useState<number>(() => {
    const saved = safeStorageGet('sahebworld_autoscroll_speed');
    const parsed = saved ? parseFloat(saved) : 1.0;
    if (Number.isFinite(parsed) && parsed >= 0.2 && parsed <= 5) {
      return parsed;
    }
    return 1.0;
  });

  const [isBreathingActive, setIsBreathingActiveState] = useState<boolean>(() => {
    return safeStorageGet('sahebworld_breathing_active') === 'true';
  });

  const [keepScreenAwake, setKeepScreenAwakeState] = useState<boolean>(() => {
    const saved = safeStorageGet('sahebworld_nitnem_wakelock');
    return saved === null ? true : saved === 'true';
  });

  const preMode7WakeLockRef = React.useRef<boolean | null>(null);
  const wakeLockSentinelRef = React.useRef<any>(null);
  const chapterNavigatorRef = React.useRef<ChapterNavigatorHandle | null>(null);
  const [chapterNavigatorVersion, setChapterNavigatorVersion] = useState<number>(0);

  const [zenModeActive, setZenModeActiveState] = useState<boolean>(() => {
    return safeStorageGet('sahebworld_zen_mode_active') === 'true';
  });

  const [larivaarModeActive, setLarivaarModeActiveState] = useState<boolean>(() => {
    return safeStorageGet('sahebworld_larivaar_mode_active') === 'true';
  });

  const [visraamModeActive, setVisraamModeActiveState] = useState<boolean>(() => {
    return safeStorageGet('sahebworld_visraam_mode_active') === 'true';
  });
  const [themeMode, setThemeModeState] = useState<ThemeMode>(() => {
    const saved = safeStorageGet('sahebworld_theme_mode');
    if (saved && ['bhojpatra', 'amrit_neel', 'mystic_dark', 'flow_state', 'high_readability_light'].includes(saved)) {
      return saved as ThemeMode;
    }
    return 'bhojpatra';
  });

  const [globalWallpaper, setGlobalWallpaperState] = useState<string | null>(() => {
    return safeStorageGet('sahebworld_global_wallpaper');
  });

  const [fontSize, setFontSizeState] = useState<'small' | 'normal' | 'medium' | 'large' | 'xlarge' | 'xl' | 'elderly'>(() => {
    const saved = safeStorageGet('sahebworld_fontsize');
    if (saved && ['small', 'normal', 'medium', 'large', 'xlarge', 'xl', 'elderly'].includes(saved)) {
      return saved as any;
    }
    return 'normal';
  });

  const [lineHeight, setLineHeightState] = useState<LineHeightOption>(() => {
    const saved = safeStorageGet('sahebworld_lineheight');
    if (saved && ['small', 'medium', 'large', '1x', '1.25x', '1.5x', '1.75x', '2x'].includes(saved)) {
      return saved as LineHeightOption;
    }
    return '1.5x';
  });

  const [widthMode, setWidthModeState] = useState<'narrow' | 'medium' | 'wide'>(() => {
    const saved = safeStorageGet('sahebworld_widthmode');
    if (saved && ['narrow', 'medium', 'wide'].includes(saved)) {
      return saved as 'narrow' | 'medium' | 'wide';
    }
    return 'wide';
  });

  const [fontStyle, setFontStyleState] = useState<FontStyleId>(() => {
    const savedStyle = safeStorageGet('sahebworld_font_style') as FontStyleId | null;
    if (savedStyle && FONT_STYLE_OPTIONS.some((o) => o.id === savedStyle)) {
      return savedStyle;
    }
    const legacyFamily = safeStorageGet('sahebworld_fontfamily');
    if (legacyFamily === 'sans') return 'saral';
    return 'granth';
  });

  const [fontFamily, setFontFamilyState] = useState<'serif' | 'sans'>(() => {
    const savedStyle = safeStorageGet('sahebworld_font_style') as FontStyleId | null;
    if (savedStyle && FONT_STYLE_OPTIONS.some((o) => o.id === savedStyle)) {
      return getFontStyleOption(savedStyle).family;
    }
    const saved = safeStorageGet('sahebworld_fontfamily');
    if (saved && ['serif', 'sans'].includes(saved)) {
      return saved as 'serif' | 'sans';
    }
    return 'serif';
  });

  const setThemeMode = (mode: ThemeMode) => {
    const oldMode = themeMode;
    setThemeModeState(mode);
    if (typeof window !== 'undefined') {
      safeStorageSet('sahebworld_theme_mode', mode);
      // Telemetry
      if (oldMode !== mode) {
        analytics.logEvent({
          name: 'theme_change',
          params: { from: oldMode, to: mode }
        });
      }
    }
  };

  const setFontSize = (size: 'small' | 'normal' | 'medium' | 'large' | 'xlarge' | 'xl' | 'elderly') => {
    setFontSizeState(size);
    safeStorageSet('sahebworld_fontsize', size);
  };

  const setLineHeight = (height: LineHeightOption) => {
    setLineHeightState(height);
    safeStorageSet('sahebworld_lineheight', height);
  };

  const setWidthMode = (mode: 'narrow' | 'medium' | 'wide') => {
    setWidthModeState(mode);
    safeStorageSet('sahebworld_widthmode', mode);
  };

  const setFontStyle = (style: FontStyleId) => {
    const opt = getFontStyleOption(style);
    setFontStyleState(opt.id);
    setFontFamilyState(opt.family);
    if (typeof window !== 'undefined') {
      safeStorageSet('sahebworld_font_style', opt.id);
      safeStorageSet('sahebworld_fontfamily', opt.family);
      window.dispatchEvent(new CustomEvent('sahebworld_fontstyle_changed', { detail: opt.id }));
      window.dispatchEvent(new CustomEvent('sahebworld_fontfamily_changed', { detail: opt.family }));
    }
  };

  const setFontFamily = (font: 'serif' | 'sans') => {
    setFontFamilyState(font);
    const currentOpt = getFontStyleOption(fontStyle);
    const nextStyle: FontStyleId = currentOpt.family === font ? currentOpt.id : (font === 'sans' ? 'saral' : 'granth');
    setFontStyleState(nextStyle);
    if (typeof window !== 'undefined') {
      safeStorageSet('sahebworld_fontfamily', font);
      safeStorageSet('sahebworld_font_style', nextStyle);
      window.dispatchEvent(new CustomEvent('sahebworld_fontfamily_changed', { detail: font }));
      window.dispatchEvent(new CustomEvent('sahebworld_fontstyle_changed', { detail: nextStyle }));
    }
  };

  const setIsSahajMode = (enabled: boolean) => {
    setIsSahajModeState(enabled);
    safeStorageSet('sahebworld_sahaj_mode', String(enabled));
  };

  const setGlobalWallpaper = (wallpaperId: string | null) => {
    setGlobalWallpaperState(wallpaperId);
    if (typeof window !== 'undefined') {
      if (wallpaperId) {
        safeStorageSet('sahebworld_global_wallpaper', wallpaperId);
      } else {
        safeStorageRemove('sahebworld_global_wallpaper');
      }
      window.dispatchEvent(new CustomEvent('sahebworld_wallpaper_changed', { detail: wallpaperId }));
    }
  };

  const setIsAutoNightMode = (enabled: boolean) => {
    setIsAutoNightModeState(enabled);
    safeStorageSet('sahebworld_auto_night_mode', String(enabled));
    if (enabled) {
      const isNight = isNightTimeSolar();
      setThemeMode(isNight ? 'mystic_dark' : 'bhojpatra');
    }
  };

  const setSpeechRate = (rate: number) => {
    setSpeechRateState(rate);
    if (typeof window !== 'undefined') {
      safeStorageSet('sahebworld_speech_rate', String(rate));
      window.dispatchEvent(new CustomEvent('sahebworld_tts_settings_changed', { detail: { rate } }));
    }
  };

  const setReadingFramework = (framework: 'scroll' | 'parallel' | 'flip') => {
    setReadingFrameworkState(framework);
    safeStorageSet('sahebworld_reading_framework', framework);
  };

  const setAutoScrollActive = (active: boolean) => {
    setAutoScrollActiveState(active);
    setIsAutoScrollingState(active);
    safeStorageSet('sahebworld_autoscroll_active', String(active));
  };

  const setIsAutoScrolling = (scrolling: boolean) => {
    setIsAutoScrollingState(scrolling);
  };

  const setAutoScrollSpeed = (speed: number) => {
    const clamped = Number.isFinite(speed) ? Math.min(5, Math.max(0.2, speed)) : 1;
    setAutoScrollSpeedState(clamped);
    if (typeof window !== 'undefined') {
      safeStorageSet('sahebworld_autoscroll_speed', String(clamped));
      window.dispatchEvent(new CustomEvent('sahebworld_autoscroll_speed_changed', { detail: { speed: clamped, fromContext: true } }));
    }
  };

  const setIsBreathingActive = (active: boolean) => {
    setIsBreathingActiveState(active);
    if (typeof window !== 'undefined') {
      safeStorageSet('sahebworld_breathing_active', String(active));
      window.dispatchEvent(new CustomEvent('sahebworld_breathing_changed', { detail: { active } }));
    }
  };

  const toggleBreathingActive = () => {
    setIsBreathingActive(!isBreathingActive);
  };

  const setKeepScreenAwake = (awake: boolean) => {
    setKeepScreenAwakeState(awake);
    if (preMode7WakeLockRef.current !== null) {
      preMode7WakeLockRef.current = awake;
    }
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('sahebworld_nitnem_wakelock', String(awake));
        window.dispatchEvent(new CustomEvent('sahebworld_wakelock_changed', { detail: { keepAwake: awake, enabled: awake } }));
      } catch {}
    }
  };

  const startMode7AutoScroll = (speed?: number) => {
    const resolvedSpeed = typeof speed === 'number' && Number.isFinite(speed)
      ? Math.min(5, Math.max(0.2, speed))
      : autoScrollSpeed;
    setZenModeActive(false);
    setLarivaarModeActive(false);
    setVisraamModeActive(false);
    setReadingFramework('scroll');
    if (typeof speed === 'number' && Number.isFinite(speed)) {
      setAutoScrollSpeed(resolvedSpeed);
    }
    setAutoScrollActiveState(true);
    setIsAutoScrollingState(true);
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('sahebworld_autoscroll_active', 'true');
        window.dispatchEvent(
          new CustomEvent('sahebworld_autoscroll_toggled', {
            detail: { active: true, scrolling: true, speed: resolvedSpeed },
          })
        );
      } catch {}
    }
  };

  const pauseMode7AutoScroll = () => {
    setIsAutoScrollingState(false);
  };

  const resumeMode7AutoScroll = () => {
    if (!autoScrollActive) {
      setAutoScrollActiveState(true);
    }
    setIsAutoScrollingState(true);
  };

  const toggleMode7PlayPause = () => {
    if (!autoScrollActive) {
      startMode7AutoScroll();
      return;
    }
    setIsAutoScrollingState((prev) => !prev);
  };

  const stopMode7AutoScroll = (returnToMode1 = true) => {
    setAutoScrollActiveState(false);
    setIsAutoScrollingState(false);
    setIsBreathingActive(false);
    if (returnToMode1) {
      setReadingFramework('scroll');
    }
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('sahebworld_autoscroll_active', 'false');
        if (returnToMode1) {
          localStorage.setItem('sahebworld_reading_framework', 'scroll');
          window.dispatchEvent(new CustomEvent('sahebworld_framework_changed', { detail: { framework: 'scroll' } }));
        }
        window.dispatchEvent(
          new CustomEvent('sahebworld_autoscroll_toggled', {
            detail: { active: false, scrolling: false, speed: autoScrollSpeed },
          })
        );
      } catch {}
    }
  };

  const registerChapterNavigator = React.useCallback((nav: ChapterNavigatorHandle | null) => {
    chapterNavigatorRef.current = nav;
    setChapterNavigatorVersion((v) => v + 1);
    return () => {
      if (chapterNavigatorRef.current === nav) {
        chapterNavigatorRef.current = null;
        setChapterNavigatorVersion((v) => v + 1);
      }
    };
  }, []);

  // Automatically enable Screen Wake Lock while Mode #7 is actively scrolling,
  // and restore user's previous preference when Mode #7 pauses or stops.
  useEffect(() => {
    const mode7ActivelyScrolling = autoScrollActive && isAutoScrolling;
    if (mode7ActivelyScrolling) {
      if (preMode7WakeLockRef.current === null) {
        let userPref = keepScreenAwake;
        if (typeof window !== 'undefined') {
          try {
            const saved = localStorage.getItem('sahebworld_nitnem_wakelock');
            userPref = saved === null ? true : saved === 'true';
          } catch {}
        }
        preMode7WakeLockRef.current = userPref;
      }
      if (!keepScreenAwake) {
        setKeepScreenAwakeState(true);
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent('sahebworld_wakelock_changed', { detail: { keepAwake: true, enabled: true } }));
        }
      }
    } else if (preMode7WakeLockRef.current !== null) {
      const prevPref = preMode7WakeLockRef.current;
      preMode7WakeLockRef.current = null;
      setKeepScreenAwakeState(prevPref);
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('sahebworld_wakelock_changed', { detail: { keepAwake: prevPref, enabled: prevPref } }));
      }
    }
  }, [autoScrollActive, isAutoScrolling]);

  const effectiveWakeLockActive = keepScreenAwake || (autoScrollActive && isAutoScrolling);

  // Unified global Screen Wake Lock holder (preserves user preference across tab switches)
  useEffect(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;
    let disposed = false;

    const acquireWakeLock = async () => {
      if (!effectiveWakeLockActive || disposed || document.visibilityState !== 'visible') return;
      if (!('wakeLock' in navigator)) return;
      try {
        if (wakeLockSentinelRef.current && !wakeLockSentinelRef.current.released) return;
        const sentinel = await (navigator as any).wakeLock.request('screen');
        if (disposed) {
          sentinel.release?.().catch(() => {});
          return;
        }
        wakeLockSentinelRef.current = sentinel;
        sentinel.addEventListener?.('release', () => {
          if (wakeLockSentinelRef.current === sentinel) {
            wakeLockSentinelRef.current = null;
          }
        });
      } catch {}
    };

    const releaseWakeLock = async () => {
      const sentinel = wakeLockSentinelRef.current;
      wakeLockSentinelRef.current = null;
      if (sentinel) {
        try {
          await sentinel.release();
        } catch {}
      }
    };

    const handleVisibility = () => {
      if (document.visibilityState === 'visible' && effectiveWakeLockActive) {
        acquireWakeLock();
      }
    };

    if (effectiveWakeLockActive) {
      acquireWakeLock();
      document.addEventListener('visibilitychange', handleVisibility);
    } else {
      releaseWakeLock();
    }

    return () => {
      disposed = true;
      document.removeEventListener('visibilitychange', handleVisibility);
      releaseWakeLock();
    };
  }, [effectiveWakeLockActive]);

  const activeReadingMode: ReadingModeId = useMemo(() => {
    if (autoScrollActive) return 'autoplay';
    if (zenModeActive) return 'zen';
    if (larivaarModeActive) return 'larivaar';
    if (visraamModeActive) return 'visraam';
    if (readingFramework === 'flip') return 'flip';
    if (readingFramework === 'parallel') return 'parallel';
    return 'scroll';
  }, [autoScrollActive, zenModeActive, larivaarModeActive, visraamModeActive, readingFramework]);

  const setZenModeActive = (active: boolean) => {
    setZenModeActiveState(active);
    if (typeof window !== 'undefined') {
      safeStorageSet('sahebworld_zen_mode_active', String(active));
      window.dispatchEvent(new CustomEvent('sahebworld_zen_mode_active', { detail: active }));
    }
  };

  const setLarivaarModeActive = (active: boolean) => {
    setLarivaarModeActiveState(active);
    if (typeof window !== 'undefined') {
      safeStorageSet('sahebworld_larivaar_mode_active', String(active));
      window.dispatchEvent(new CustomEvent('sahebworld_larivaar_mode_active', { detail: active }));
    }
  };

  const setVisraamModeActive = (active: boolean) => {
    setVisraamModeActiveState(active);
    if (typeof window !== 'undefined') {
      safeStorageSet('sahebworld_visraam_mode_active', String(active));
      window.dispatchEvent(new CustomEvent('sahebworld_visraam_mode_active', { detail: active }));
    }
  };

  const getWallpaperCss = (wallpaperId: string | null) => {
    if (!wallpaperId) return null;

    const overlays = {
      dark: 'linear-gradient(rgba(0, 0, 0, 0.75), rgba(0, 0, 0, 0.75))',
      medium: 'linear-gradient(rgba(0, 0, 0, 0.55), rgba(0, 0, 0, 0.55))',
      light: 'linear-gradient(rgba(0, 0, 0, 0.35), rgba(0, 0, 0, 0.35))',
    };

    // Custom Photo Upload (data URL, blob URL, or HTTPS URL)
    if (
      wallpaperId.startsWith('data:') ||
      wallpaperId.startsWith('blob:') ||
      wallpaperId.startsWith('http://') ||
      wallpaperId.startsWith('https://')
    ) {
      return {
        backgroundImage: `url("${wallpaperId}")`,
        overlay: overlays.medium,
      };
    }

    const wallpapers: Record<string, { backgroundImage: string; overlay: string }> = {
      lahartara_pond: { backgroundImage: whiteLotusArchesGradient, overlay: overlays.medium },
      maghar_dham: { backgroundImage: magharDhamGradient, overlay: overlays.medium },
      kabir_chaura_kashi: { backgroundImage: kabirChauraKashiGradient, overlay: overlays.medium },
      saheb_app_icon: { backgroundImage: sahebEmblemGradient, overlay: overlays.medium },
      satlok_divya_dham: { backgroundImage: satyalokDhamGradient, overlay: overlays.medium },
      satyanaam_celestial_palace: { backgroundImage: satyanaamPalaceGradient, overlay: overlays.medium },
      satyanaam_rainbow_temples: { backgroundImage: satyanaamRainbowTemplesGradient, overlay: overlays.medium },
      satyanaam_cosmic_mandir: { backgroundImage: satyanaamCosmicMandirGradient, overlay: overlays.medium },
      damakheda_bandhavgarh: { backgroundImage: mountainAshramGradient, overlay: overlays.medium },

      white_lotus_sanctuary: { backgroundImage: whiteLotusArchesGradient, overlay: overlays.light },
      parijat_rose_garden: { backgroundImage: parijatFloralGradient, overlay: overlays.light },
      rose_arch_garden: { backgroundImage: roseArchGardenGradient, overlay: overlays.light },
      golden_kamal_sarovar_dawn: { backgroundImage: goldenKamalDawnGradient, overlay: overlays.medium },
      reflection_lotus_lake: { backgroundImage: reflectionLotusLakeGradient, overlay: overlays.light },
      radiant_white_lotus_bloom: { backgroundImage: radiantWhiteLotusGradient, overlay: overlays.medium },

      brahma_muhurta_dawn: { backgroundImage: goldenForestWaterfallGradient, overlay: overlays.medium },
      moonlit_serenity: { backgroundImage: emeraldWaterfallGradient, overlay: overlays.medium },
      tapovan_golden_sunrise_banyan: { backgroundImage: goldenForestWaterfallGradient, overlay: overlays.medium },
      divine_banyan_portal_light: { backgroundImage: kabirChauraKashiGradient, overlay: overlays.medium },
      sacred_hillside_nature_grove: { backgroundImage: emeraldWaterfallGradient, overlay: overlays.medium },
      misty_emerald_waterfall_lake: { backgroundImage: mistyWaterfallLakeGradient, overlay: overlays.medium },

      ashtakamal_mandala: { backgroundImage: samadhiSanctumGradient, overlay: overlays.medium },
      royal_arch_lattice: { backgroundImage: satyalokDhamGradient, overlay: overlays.medium },
      sacred_framed_white_lotus: { backgroundImage: goldenFramedLotusGradient, overlay: overlays.light },

      royal_bhojpatra: {
        backgroundImage: 'linear-gradient(135deg, #FAF3E0 0%, #F5E6C4 50%, #EBD5A0 100%)',
        overlay: 'linear-gradient(rgba(253, 248, 238, 0.40), rgba(253, 248, 238, 0.60))',
      },
      bandhavgarh_forest: { backgroundImage: mountainAshramGradient, overlay: overlays.medium },
      jagannath_puri_math: { backgroundImage: mountainAshramGradient, overlay: overlays.medium },
      damakheda_darshan: { backgroundImage: samadhiSanctumGradient, overlay: overlays.medium },
      banyan_ghat: { backgroundImage: goldenForestWaterfallGradient, overlay: overlays.medium },
      maghar_authentic: { backgroundImage: magharAuthenticGradient, overlay: overlays.medium },
      light_floral_geometric: { backgroundImage: parijatFloralGradient, overlay: overlays.light },
      light_lotus: { backgroundImage: whiteLotusArchesGradient, overlay: overlays.light },
      saheb_icon_emblem: { backgroundImage: sahebEmblemGradient, overlay: overlays.medium },
      neeru_teela_entrance: { backgroundImage: mountainAshramGradient, overlay: overlays.medium },
      kabirchaura_charan_paduka: { backgroundImage: samadhiSanctumGradient, overlay: overlays.medium },
      maghar_sunset_samadhi: { backgroundImage: magharDhamGradient, overlay: overlays.medium },
      kabirchaura_campus_shikhara: { backgroundImage: kabirChauraKashiGradient, overlay: overlays.medium },
      kabir_mandir_satsang_garbhagriha: { backgroundImage: samadhiSanctumGradient, overlay: overlays.medium },
      kabir_samadhi_shrine_floral: { backgroundImage: samadhiSanctumGradient, overlay: overlays.medium },
      kabir_inner_sanctum_door: { backgroundImage: samadhiSanctumGradient, overlay: overlays.medium },
      dawn_mountain: { backgroundImage: goldenForestWaterfallGradient, overlay: overlays.medium },
      emerald_forest: { backgroundImage: emeraldWaterfallGradient, overlay: overlays.medium },
      sunset_sky: { backgroundImage: satyalokDhamGradient, overlay: overlays.medium },
      sacred_river: { backgroundImage: emeraldWaterfallGradient, overlay: overlays.medium },
      golden_autumn: { backgroundImage: parijatFloralGradient, overlay: overlays.medium },
    };

    return wallpapers[wallpaperId] || null;
  };

  const setIsMuted = (enabled: boolean) => {
    setIsMutedState(enabled);
    if (typeof window !== 'undefined') {
      safeStorageSet('sahebworld_is_muted', String(enabled));
      window.dispatchEvent(new CustomEvent('sahebworld_mute_changed', { detail: enabled }));
    }
  };

  // Sun-Aware Auto-Night Mode background checker
  useEffect(() => {
    if (!isAutoNightMode) return;

    const checkSolarTheme = () => {
      const isNight = isNightTimeSolar();
      const targetMode: ThemeMode = isNight ? 'amrit_neel' : 'bhojpatra';
      if (themeMode !== targetMode) {
        setThemeMode(targetMode);
      }
    };

    checkSolarTheme();
    const interval = setInterval(checkSolarTheme, 60000); // Verify every 60s
    return () => clearInterval(interval);
  }, [isAutoNightMode, themeMode]);

  const activeWallpaperCss = useMemo(() => getWallpaperCss(globalWallpaper), [globalWallpaper]);
  const isDarkMode = themeMode === 'amrit_neel' || themeMode === 'mystic_dark' || themeMode === 'flow_state';

  const activeTheme = useMemo<SpiritualTheme>(() => {
    const base = themes[themeMode] || themes.bhojpatra;
    if (!activeWallpaperCss) return base;

    if (themeMode === 'high_readability_light') {
      return {
        ...base,
        cardBg: 'rgba(255, 255, 255, 0.84)',
        bgSecondary: 'rgba(241, 245, 249, 0.76)',
        stepActiveBg: 'rgba(229, 233, 238, 0.82)',
        accentGoldLight: 'rgba(248, 215, 218, 0.82)',
        cardBorder: 'rgba(15, 23, 42, 0.22)',
        borderOrnament: 'rgba(15, 23, 42, 0.18)',
        textPrimary: '#000000',
        textSecondary: '#1E293B',
        textMuted: '#334155',
        isNatureWallpaper: true,
      };
    }

    if (themeMode === 'flow_state') {
      return {
        ...base,
        cardBg: 'rgba(15, 23, 42, 0.78)',
        bgSecondary: 'rgba(20, 32, 60, 0.70)',
        stepActiveBg: 'rgba(28, 43, 78, 0.80)',
        accentGoldLight: 'rgba(30, 41, 59, 0.80)',
        cardBorder: 'rgba(251, 191, 36, 0.36)',
        borderOrnament: 'rgba(251, 191, 36, 0.34)',
        textPrimary: '#FFFFFF',
        textSecondary: '#FDE047',
        textMuted: '#CBD5E1',
        isNatureWallpaper: true,
      };
    }

    if (themeMode === 'amrit_neel' || themeMode === 'mystic_dark') {
      return {
        ...base,
        cardBg: 'rgba(18, 18, 22, 0.76)',
        bgSecondary: 'rgba(28, 28, 34, 0.68)',
        stepActiveBg: 'rgba(42, 34, 24, 0.78)',
        accentGoldLight: 'rgba(48, 38, 24, 0.80)',
        cardBorder: 'rgba(251, 191, 36, 0.26)',
        borderOrnament: 'rgba(251, 191, 36, 0.28)',
        textPrimary: '#F8FAFC',
        textSecondary: '#E2E8F0',
        textMuted: '#CBD5E1',
        isNatureWallpaper: true,
      };
    }

    // bhojpatra default light frosted parchment glass
    return {
      ...base,
      cardBg: 'rgba(255, 253, 249, 0.80)',
      bgSecondary: 'rgba(244, 236, 216, 0.72)',
      stepActiveBg: 'rgba(245, 228, 196, 0.78)',
      accentGoldLight: 'rgba(251, 232, 200, 0.82)',
      cardBorder: 'rgba(180, 128, 65, 0.42)',
      borderOrnament: 'rgba(180, 128, 65, 0.36)',
      textPrimary: '#1A1410',
      textSecondary: '#432E23',
      textMuted: '#5C4332',
      sacredMaroon: '#7F0000',
      accentGold: '#9A3412',
      isNatureWallpaper: true,
    };
  }, [themeMode, activeWallpaperCss]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const isDark = themeMode === 'amrit_neel' || themeMode === 'mystic_dark' || themeMode === 'flow_state';
      const root = document.documentElement;
      
      if (isDark) {
        root.classList.add('dark');
        document.body.classList.add('dark');
      } else {
        root.classList.remove('dark');
        document.body.classList.remove('dark');
      }

      root.setAttribute('data-theme', themeMode);
      root.setAttribute('data-has-wallpaper', activeWallpaperCss ? 'true' : 'false');

      // Strictly enforce CSS custom properties on :root for instant reactivity
      root.style.setProperty('--bg-primary', activeTheme.bg);
      root.style.setProperty('--bg-secondary', activeTheme.bgSecondary);
      root.style.setProperty('--card-bg', activeTheme.cardBg);
      root.style.setProperty('--card-border', activeTheme.cardBorder);
      root.style.setProperty('--text-primary', activeTheme.textPrimary);
      root.style.setProperty('--text-secondary', activeTheme.textSecondary);
      root.style.setProperty('--text-muted', activeTheme.textMuted);
      root.style.setProperty('--accent-gold', activeTheme.accentGold);
      root.style.setProperty('--sacred-maroon', activeTheme.sacredMaroon);
      root.style.setProperty('--step-active-bg', activeTheme.stepActiveBg);

      // Font size class update
      const fontSizeClasses = ['font-size-small', 'font-size-normal', 'font-size-medium', 'font-size-large', 'font-size-xlarge', 'font-size-xl', 'font-size-elderly'];
      fontSizeClasses.forEach(c => {
        root.classList.remove(c);
        document.body.classList.remove(c);
      });
      root.classList.add(`font-size-${fontSize}`);
      document.body.classList.add(`font-size-${fontSize}`);

      // Font family & style class update (7 Font Styles)
      const activeFontOpt = getFontStyleOption(fontStyle);
      root.classList.remove('font-granth', 'font-saral');
      document.body.classList.remove('font-granth', 'font-saral');
      FONT_STYLE_OPTIONS.forEach((opt) => {
        root.classList.remove(`font-style-${opt.id}`);
        document.body.classList.remove(`font-style-${opt.id}`);
      });
      const fontClass = fontFamily === 'sans' ? 'font-saral' : 'font-granth';
      root.classList.add(fontClass, `font-style-${activeFontOpt.id}`);
      document.body.classList.add(fontClass, `font-style-${activeFontOpt.id}`);
      root.style.setProperty('--saheb-reading-font', activeFontOpt.stack);
      root.style.setProperty('--saheb-line-height', String(resolveLineHeightNumeric(lineHeight)));
      root.setAttribute('data-font-family', fontFamily);
      root.setAttribute('data-font-style', activeFontOpt.id);
      root.setAttribute('data-line-height', lineHeight);

      window.dispatchEvent(new CustomEvent('sahebworld_theme_changed', { detail: themeMode }));
    }
  }, [themeMode, activeTheme, fontSize, lineHeight, fontFamily, fontStyle, activeWallpaperCss]);

  // Cross-component theme sync listener
  useEffect(() => {
    const handleThemeChange = (e: Event) => {
      const customEvent = e as CustomEvent;
      if (customEvent.detail && customEvent.detail !== themeMode) {
        setThemeModeState(customEvent.detail);
      }
    };

    const handleStorage = (e: StorageEvent) => {
      if (e.key === 'sahebworld_theme_mode' && e.newValue && e.newValue !== themeMode) {
        setThemeModeState(e.newValue as ThemeMode);
      }
    };

    window.addEventListener('sahebworld_set_theme_mode', handleThemeChange as EventListener);
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener('sahebworld_set_theme_mode', handleThemeChange as EventListener);
      window.removeEventListener('storage', handleStorage);
    };
  }, [themeMode]);

  // Cross-component font family & style sync listener
  useEffect(() => {
    const handleFontChange = (e: Event) => {
      const customEvent = e as CustomEvent;
      if (customEvent.detail && (customEvent.detail === 'serif' || customEvent.detail === 'sans') && customEvent.detail !== fontFamily) {
        setFontFamilyState(customEvent.detail);
      }
    };

    const handleFontStyleChange = (e: Event) => {
      const customEvent = e as CustomEvent;
      if (customEvent.detail && FONT_STYLE_OPTIONS.some((o) => o.id === customEvent.detail) && customEvent.detail !== fontStyle) {
        const opt = getFontStyleOption(customEvent.detail);
        setFontStyleState(opt.id);
        setFontFamilyState(opt.family);
      }
    };

    const handleStorage = (e: StorageEvent) => {
      if (e.key === 'sahebworld_fontfamily' && e.newValue && (e.newValue === 'serif' || e.newValue === 'sans') && e.newValue !== fontFamily) {
        setFontFamilyState(e.newValue as 'serif' | 'sans');
      }
      if (e.key === 'sahebworld_font_style' && e.newValue && FONT_STYLE_OPTIONS.some((o) => o.id === e.newValue) && e.newValue !== fontStyle) {
        const opt = getFontStyleOption(e.newValue);
        setFontStyleState(opt.id);
        setFontFamilyState(opt.family);
      }
    };

    window.addEventListener('sahebworld_fontfamily_changed', handleFontChange as EventListener);
    window.addEventListener('sahebworld_fontstyle_changed', handleFontStyleChange as EventListener);
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener('sahebworld_fontfamily_changed', handleFontChange as EventListener);
      window.removeEventListener('sahebworld_fontstyle_changed', handleFontStyleChange as EventListener);
      window.removeEventListener('storage', handleStorage);
    };
  }, [fontFamily, fontStyle]);

  const toggleDarkMode = () => {
    const nextMode: ThemeMode = (themeMode === 'amrit_neel' || themeMode === 'mystic_dark') ? 'bhojpatra' : 'amrit_neel';
    setThemeMode(nextMode);
  };

  const isWakeLockHeldByMode7 = autoScrollActive && isAutoScrolling;

  const contextValue = useMemo(() => ({
    theme: activeTheme, 
    themeMode,
    setThemeMode,
    isDarkMode,
    toggleDarkMode,
    fontSize, 
    setFontSize, 
    lineHeight, 
    setLineHeight, 
    widthMode, 
    setWidthMode,
    fontFamily,
    setFontFamily,
    fontStyle,
    setFontStyle,
    isSahajMode,
    setIsSahajMode,
    isAutoNightMode,
    setIsAutoNightMode,
    isMuted,
    setIsMuted,
    speechRate,
    setSpeechRate,
    readingFramework,
    setReadingFramework,
    activeReadingMode,
    autoScrollActive,
    setAutoScrollActive,
    isAutoScrolling,
    setIsAutoScrolling,
    autoScrollSpeed,
    setAutoScrollSpeed,
    isBreathingActive,
    setIsBreathingActive,
    toggleBreathingActive,
    keepScreenAwake,
    setKeepScreenAwake,
    isWakeLockHeldByMode7,
    startMode7AutoScroll,
    pauseMode7AutoScroll,
    resumeMode7AutoScroll,
    toggleMode7PlayPause,
    stopMode7AutoScroll,
    chapterNavigatorRef,
    registerChapterNavigator,
    chapterNavigatorVersion,
    zenModeActive,
    setZenModeActive,
    larivaarModeActive,
    setLarivaarModeActive,
    visraamModeActive,
    setVisraamModeActive,
    globalWallpaper,
    setGlobalWallpaper,
    getWallpaperCss
  }), [
    activeTheme,
    themeMode,
    isDarkMode,
    fontSize,
    lineHeight,
    widthMode,
    fontFamily,
    fontStyle,
    isSahajMode,
    isAutoNightMode,
    isMuted,
    speechRate,
    readingFramework,
    activeReadingMode,
    autoScrollActive,
    isAutoScrolling,
    autoScrollSpeed,
    isBreathingActive,
    keepScreenAwake,
    isWakeLockHeldByMode7,
    chapterNavigatorVersion,
    zenModeActive,
    larivaarModeActive,
    visraamModeActive,
    globalWallpaper
  ]);

  return (
 <ThemeContext.Provider value={contextValue}>
 <ThemeProvider theme={activeTheme}>
 <GlobalSpiritualStyles theme={activeTheme} $hasWallpaper={!!activeWallpaperCss} />
        {activeWallpaperCss && (
 <div
            id="sahebworld-global-nature-backdrop"
            aria-hidden="true"
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 0,
              pointerEvents: 'none',
              backgroundImage: activeWallpaperCss.backgroundImage,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              backgroundRepeat: 'no-repeat',
            }}
          >
 <div
              style={{
                position: 'absolute',
                inset: 0,
                background: activeWallpaperCss.overlay,
              }}
            />
            {/* Low-opacity (0.12) Satguru Kabir Saheb Background Watermark so it never collides with top ॥ सत्यनाम ॥ header */}
 <div
              style={{
                position: 'absolute',
                inset: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                opacity: 0.12,
                pointerEvents: 'none',
                overflow: 'hidden',
              }}
            >
 <img
                src="/Saheb_World_icon.jpg"
                alt=""
                style={{
                  width: '380px',
                  height: '380px',
                  borderRadius: '50%',
                  objectFit: 'contain',
                  filter: 'contrast(115%)',
                }}
              />
 </div>
 </div>
        )}
 <StyledAppContainer theme={activeTheme} $transparentBg={!!activeWallpaperCss}>
          {children}
 </StyledAppContainer>
 </ThemeProvider>
 </ThemeContext.Provider>
  );
};

const FALLBACK_THEME_CONTEXT: ThemeContextType = {
  theme: themes.bhojpatra,
  themeMode: 'bhojpatra',
  setThemeMode: () => {},
  isDarkMode: false,
  toggleDarkMode: () => {},
  fontSize: 'normal',
  setFontSize: () => {},
  lineHeight: 'medium',
  setLineHeight: () => {},
  widthMode: 'medium',
  setWidthMode: () => {},
  fontFamily: 'serif',
  setFontFamily: () => {},
  fontStyle: 'bhakti',
  setFontStyle: () => {},
  isSahajMode: false,
  setIsSahajMode: () => {},
  isAutoNightMode: false,
  setIsAutoNightMode: () => {},
  isMuted: false,
  setIsMuted: () => {},
  speechRate: 1.0,
  setSpeechRate: () => {},
  readingFramework: 'scroll',
  setReadingFramework: () => {},
  activeReadingMode: 'scroll',
  autoScrollActive: false,
  setAutoScrollActive: () => {},
  isAutoScrolling: false,
  setIsAutoScrolling: () => {},
  autoScrollSpeed: 1.0,
  setAutoScrollSpeed: () => {},
  isBreathingActive: false,
  setIsBreathingActive: () => {},
  toggleBreathingActive: () => {},
  keepScreenAwake: true,
  setKeepScreenAwake: () => {},
  isWakeLockHeldByMode7: false,
  startMode7AutoScroll: () => {},
  pauseMode7AutoScroll: () => {},
  resumeMode7AutoScroll: () => {},
  toggleMode7PlayPause: () => {},
  stopMode7AutoScroll: () => {},
  chapterNavigatorRef: { current: null },
  registerChapterNavigator: () => () => {},
  chapterNavigatorVersion: 0,
  zenModeActive: false,
  setZenModeActive: () => {},
  larivaarModeActive: false,
  setLarivaarModeActive: () => {},
  visraamModeActive: false,
  setVisraamModeActive: () => {},
  globalWallpaper: null,
  setGlobalWallpaper: () => {},
  getWallpaperCss: () => null,
};

export function useAppTheme(): ThemeContextType {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    return FALLBACK_THEME_CONTEXT;
  }
  return ctx;
}

// Export ThemeManager hook alias for universal compatibility
export const useThemeManager = useAppTheme;

