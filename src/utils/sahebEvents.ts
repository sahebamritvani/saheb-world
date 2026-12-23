/**
 * Lightweight shared event names, storage keys, and pure commentary sanitizer.
 * Zero heavy data dependencies so components can subscribe to updates
 * without pulling sahebDataStore or adminSlotInjectorStore into the initial boot bundle.
 */

export const SAHEB_LOCAL_STORAGE_KEY = 'saheb_world_injected_data_v1';
export const CONSOLIDATED_INJECTED_STORAGE_KEY = SAHEB_LOCAL_STORAGE_KEY;
export const SAHEB_SLOT_UPDATED_EVENT = 'saheb-slot-updated';
export const SAHEB_DATA_UPDATED_EVENT = 'saheb-data-updated';
export const ADMIN_SLOTS_UPDATED_EVENT = 'sahebworld:admin-slots-updated';
export const OPEN_ADMIN_INJECTOR_EVENT = 'sahebworld:open-admin-injector';
export const OPEN_ADMIN_LOGIN_EVENT = 'sahebworld:open-admin-login';

export const GALLERY_FILTER_STORAGE_KEY = 'sahebworld_gallery_filter';
export const GALLERY_FILTER_EVENT = 'sahebworld-gallery-filter';

export function purifyCommentaryText(text: string, lang: 'hi' | 'pb' | 'en' = 'hi'): string {
  if (!text || typeof text !== 'string') return '';

  // Protect authentic Sikh scripture titles before normalizing commentary terms
  const protectedTokens: string[] = [];
  let s = text.replace(
    /(?:श्री|ਸ੍ਰੀ|Sri)?\s*(?:गुरु|ਗੁਰੂ|Guru)\s*(?:ग्रंथ|ਗ੍ਰੰਥ|Granth)\s*(?:साहिब|ਸਾਹਿਬ|Sahib)(?:\s*(?:जी|ਜੀ|Ji))?/gi,
    (match) => {
      const token = `__SC_TITLE_${protectedTokens.length}__`;
      protectedTokens.push(match);
      return token;
    }
  );

  if (lang === 'hi') {
    s = s
      .replace(/सद्गुरु/g, 'सतगुरु')
      .replace(/सतगुरू/g, 'सतगुरु')
      .replace(/सतनाम|सत्नाम|सत्य\s*नाम/g, 'सत्यनाम')
      .replace(/साहिब|साहब/g, 'साहेब');
  } else if (lang === 'pb') {
    s = s
      .replace(/ਸਤਿਗੁਰੂ|ਸਤਿਗੁਰ/g, 'ਸਤਗੁਰੂ')
      .replace(/ਸਤਿਨਾਮ(?!ੁ)|ਸਤਨਾਮ|ਸਤ੍ਯਨਾਮ/g, 'ਸਤਯਨਾਮ')
      .replace(/ਸਾਹਿਬ|ਸਾਹਬ/g, 'ਸਾਹੇਬ');
  } else if (lang === 'en') {
    s = s
      .replace(/\bSadguru\b/gi, 'Satguru')
      .replace(/\bSatnam\b/gi, 'Satyanaam')
      .replace(/\bSatya[\s-]*nam\b/gi, 'Satyanaam')
      .replace(/\bSatya[\s-]+naam\b/gi, 'Satyanaam')
      .replace(/\bSahib\b/gi, 'Saheb');
  }

  protectedTokens.forEach((orig, idx) => {
    s = s.replace(`__SC_TITLE_${idx}__`, orig);
  });

  return s;
}
