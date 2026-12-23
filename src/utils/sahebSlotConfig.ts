/**
 * Lightweight, dependency-free slot category & core card configuration.
 * Kept separate from `sahebDataStore.ts` so initial UI views (dashboard cards)
 * never pull Firebase or full scripture backup JSONs into the boot bundle.
 */

export type SlotCategoryKey =
  | 'library'
  | 'sadhana'
  | 'knowledge'
  | 'explore'
  | 'policies'
  | 'studio';

export const SLOT_CATEGORY_SLOTS: Record<SlotCategoryKey, number[]> = {
  library: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 17, 18, 19, 20, 29, 36, 58],
  sadhana: [16, 22, 24, 25, 26, 27, 28, 31, 32, 59],
  knowledge: [23, 33, 37, 38, 39, 40, 41, 42, 57, 60],
  explore: [30, 43, 44, 45, 46, 47, 49, 50],
  policies: [51, 52, 53, 54],
  studio: [21, 34, 35, 48, 55, 56],
};

export function getSlotCategory(slotNumber: number): SlotCategoryKey {
  for (const [cat, slots] of Object.entries(SLOT_CATEGORY_SLOTS) as Array<[SlotCategoryKey, number[]]>) {
    if (slots.includes(slotNumber)) return cat;
  }
  return 'library';
}

export const PINNED_CORE_CONFIG = {
  key: 'pinnedCore' as const,
  id: 'pinned-mool-siddhant',
  view: 'mool-siddhant' as const,
  isOutsideSlots: true,
  label: {
    hi: 'केन्द्रीय मूल सिद्धांत',
    pb: 'ਕੇਂਦਰੀ ਮੂਲ ਸਿਧਾਂਤ',
    en: 'Central Core Principle',
  },
  title: {
    hi: 'मूल सिद्धांत: एक सत्यनाम से सब सधै',
    pb: 'ਮੂਲ ਸਿਧਾਂਤ: ਇੱਕ ਸਤਯਨਾਮ ਤੋਂ ਸਭ ਸਧੈ',
    en: 'Core Principle: Master the One Satyanaam',
  },
  doha: {
    hi: 'सत्यनाम को साध ले, सब कुछ सधता जाय।\nकहैं कबीर इस मूल बिन, सारा जीवन जाय॥',
    pb: 'ਸਤਯਨਾਮ ਨੂੰ ਸਾਧ ਲੈ, ਸਭ ਕੁਝ ਸਧਦਾ ਜਾਇ।\nਕਹੈਂ ਕਬੀਰ ਇਸ ਮੂਲ ਬਿਨ, ਸਾਰਾ ਜੀਵਨ ਜਾਇ॥',
    en: 'Master the One Satyanaam, and everything in life falls into place;\nKabir says, without this One Root, the entire life goes in vain.',
  },
};
