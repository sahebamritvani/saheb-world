import React, { useState, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import {
  Maximize2,
  Minimize2,
  X,
  Download,
  Share2,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { Language } from '../types';
import { useAppTheme } from '../theme/ThemeContext';
import { sacredHaptics } from '../services/haptics';
import { OfflineMediaImage } from './OfflineMediaImage';
import { mapCloudinaryToLocalAsset, resolveOfflineMediaUrl } from '../services/offlineMediaStore';
import { subscribeToSacredMedia, SacredMediaItem } from '../services/sacredMediaService';
import { ADMIN_SLOTS_UPDATED_EVENT, SAHEB_DATA_UPDATED_EVENT } from '../services/adminSlotInjectorStore';
import {
  SAHEB_LOCAL_STORAGE_KEY,
  SAHEB_SLOT_UPDATED_EVENT,
  ensureSlotBuiltinsLoaded,
} from '../utils/sahebDataStore';
import {
  getSlot60WallpapersFromPool,
  getWallpaperCategory,
  WallpaperCategoryKey,
} from '../utils/sharedMediaPool';

interface TeerthGalleryViewProps {
  language: Language;
  onClose?: () => void;
  onOpenSettings?: () => void;
  onSelectLanguage?: (lang: Language) => void;
}

export interface TeerthItem {
  id: string;
  title: { hi: string; pb: string; en: string };
  subtitle: { hi: string; pb: string; en: string };
  imageUrl: string;
  order: number;
}

/**
 * Normalizes wallpaper URLs to offline local `/images/...`, `offline-media://`, or valid paths.
 */
export function normalizeOfflineWallpaperUrl(rawUrl: string): string {
  const trimmed = String(rawUrl || '').trim();
  if (!trimmed) return '';
  if (/^data:/i.test(trimmed) || (trimmed.startsWith('/assets/') && !trimmed.startsWith('/assets/aistudio/'))) return '';
  return mapCloudinaryToLocalAsset(trimmed);
}

/**
 * Permanent app-wide 100% offline local wallpaper list visible identically to every user.
 */
export const SACRED_OFFLINE_WALLPAPERS: TeerthItem[] = [
  {
    id: 'charoyug-01',
    title: {
      hi: 'चारों युगों में सतगुरु कबीर साहेब दिव्य प्रकटन',
      pb: 'ਚਹੁੰ ਯੁਗਾਂ ਵਿੱਚ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦਿਵਯ ਪ੍ਰਗਟਨ',
      en: 'Divine Manifestation of Satguru Kabir Saheb Across Four Yugas',
    },
    subtitle: {
      hi: 'सतयुग में सतसुकृत साहेब, त्रेतायुग में मुनीन्द्र नाम साहेब, द्वापरयुग में करुणामय नाम साहेब और कलियुग में कबीर साहेब — चारों युगों में सत्यनाम की अखंड अमर ज्योति।',
      pb: 'ਸਤਯੁਗ ਵਿੱਚ ਸਤਸੁਕ੍ਰਿਤ ਸਾਹੇਬ, ਤ੍ਰੇਤਾਯੁਗ ਵਿੱਚ ਮੁਨਿੰਦਰ ਨਾਮ ਸਾਹੇਬ, ਦੁਆਪਰਯੁਗ ਵਿੱਚ ਕਰੁਣਾਮਯ ਨਾਮ ਸਾਹੇਬ ਤੇ ਕਲਯੁਗ ਵਿੱਚ ਕਬੀਰ ਸਾਹੇਬ — ਚਹੁੰ ਯੁਗਾਂ ਵਿੱਚ ਸਤਯਨਾਮ ਦੀ ਅਖੰਡ ਅਮਰ ਜੋਤੀ।',
      en: 'Satsukrit Saheb in Satyuga, Munindra Naam Saheb in Tretayuga, Karunamaya Naam Saheb in Dwaparayuga, and Satguru Kabir Saheb in Kaliyuga — the eternal unbroken flame of Satyanaam across all four ages.',
    },
    imageUrl: '/assets/aistudio/Charoyug_05_13924185.jpg',
    order: 0,
  },
  {
    id: 'charo_yug_sahebji_01',
    title: {
      hi: 'चारों युगों में साहेब जी के पावन दर्शन',
      pb: 'ਚਹੁੰ ਯੁਗਾਂ ਵਿੱਚ ਸਾਹੇਬ ਜੀ ਦੇ ਪਾਵਨ ਦਰਸ਼ਨ',
      en: 'Sacred Darshan of Saheb Ji Across All Four Yugas',
    },
    subtitle: {
      hi: 'सतयुग, त्रेता, द्वापर और कलियुग — चारों युगों में व्याप्त सतगुरु कबीर साहेब जी की अखंड महिमा, सत्यनाम उपदेश और शाश्वत मार्गदर्शन का दिव्य चित्रण।',
      pb: 'ਸਤਯੁਗ, ਤ੍ਰੇਤਾ, ਦੁਆਪਰ ਅਤੇ ਕਲਯੁਗ — ਚਹੁੰ ਯੁਗਾਂ ਵਿੱਚ ਵਿਆਪਕ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਜੀ ਦੀ ਅਖੰਡ ਮਹਿਮਾ, ਸਤਯਨਾਮ ਉਪਦੇਸ਼ ਅਤੇ ਅਟੱਲ ਮਾਰਗਦਰਸ਼ਨ ਦਾ ਪਾਵਨ ਚਿੱਤਰਣ।',
      en: 'A divine portrayal of Satguru Kabir Saheb Ji’s eternal glory, Satyanaam grace, and timeless spiritual guidance spanning across Satyuga, Tretayuga, Dwaparayuga, and Kaliyuga.',
    },
    imageUrl: '/images/charo_yug_sahebji_01.webp',
    order: 1,
  },
  {
    id: 'satguru-ji-02',
    title: {
      hi: 'सतगुरु कबीर साहेब पावन दर्शन २ — करुणा एवं भक्ति स्वरूप',
      pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਪਾਵਨ ਦਰਸ਼ਨ ੨ — ਕਰੁਣਾ ਤੇ ਭਗਤੀ ਸਰੂਪ',
      en: 'Satguru Kabir Saheb Sacred Darshan 2 — Grace & Devotion',
    },
    subtitle: {
      hi: 'दया, क्षमा, शील और सत्यनाम सुमिरन की प्रेरणा देते हुए सतगुरु कबीर साहेब जी का शांत, करुणामय एवं पावन स्वरूप।',
      pb: 'ਦਇਆ, ਖਿਮਾ, ਸ਼ੀਲ ਅਤੇ ਸਤਯਨਾਮ ਸਿਮਰਨ ਦੀ ਪ੍ਰੇਰਨਾ ਦਿੰਦੇ ਹੋਏ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਜੀ ਦਾ ਸ਼ਾਂਤ, ਕਰੁਣਾਮਯ ਅਤੇ ਪਾਵਨ ਸਰੂਪ।',
      en: 'A serene and compassionate portrayal of Satguru Kabir Saheb inspiring mercy, forgiveness, humility, and steady Satyanaam remembrance.',
    },
    imageUrl: '/images/Satguru_ji_02.webp',
    order: 2,
  },
  {
    id: 'satguru-ji-03',
    title: {
      hi: 'सतगुरु कबीर साहेब पावन दर्शन ३ — परम पावन स्वरूप झांकी',
      pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਪਾਵਨ ਦਰਸ਼ਨ ੩ — ਪਰਮ ਪਾਵਨ ਸਰੂਪ ਝਾਕੀ',
      en: 'Satguru Kabir Saheb Sacred Darshan 3 — Pawan Swaroop',
    },
    subtitle: {
      hi: 'अमरलोक के दाता बंदीछोड़ सतगुरु कबीर साहेब जी का तेजस्वी एवं कल्याणकारी स्वरूप, जो साधक के अंतर्मन में शांति और निर्भयता का संचार करता है।',
      pb: 'ਅਮਰਲੋਕ ਦੇ ਦਾਤਾ ਬੰਦੀਛੋੜ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਜੀ ਦਾ ਤੇਜੱਸਵੀ ਅਤੇ ਕਲਿਆਣਕਾਰੀ ਸਰੂਪ, ਜੋ ਸਾਧਕ ਦੇ ਹਿਰਦੇ ਵਿੱਚ ਸ਼ਾਂਤੀ ਤੇ ਨਿਰਭੈਤਾ ਭਰਦਾ ਹੈ।',
      en: 'A radiant darshan of Bandichhod Satguru Kabir Saheb, Bestower of Amarlok, awakening inner stillness and fearless devotion within the seeker.',
    },
    imageUrl: '/images/Satguru_ji_03.webp',
    order: 3,
  },
  {
    id: 'satguru-ji-04',
    title: {
      hi: 'सतगुरु कबीर साहेब पावन दर्शन ४ — अनंत ज्ञान एवं ध्यान स्वरूप',
      pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਪਾਵਨ ਦਰਸ਼ਨ ੪ — ਅਨੰਤ ਗਿਆਨ ਤੇ ਧਿਆਨ ਸਰੂਪ',
      en: 'Satguru Kabir Saheb Sacred Darshan 4 — Eternal Wisdom & Meditation',
    },
    subtitle: {
      hi: 'सत्यनाम सारशब्द के प्रकाश और अंतर्मुखी सुरति-ध्यान की साधना को समर्पित सतगुरु कबीर साहेब जी का दिव्य दर्शन वॉलपेपर।',
      pb: 'ਸਤਯਨਾਮ ਸਾਰਸ਼ਬਦ ਦੇ ਪ੍ਰਕਾਸ਼ ਅਤੇ ਅੰਤਰਮੁਖੀ ਸੁਰਤਿ-ਧਿਆਨ ਦੀ ਸਾਧਨਾ ਨੂੰ ਸਮਰਪਿਤ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਜੀ ਦਾ ਦਿਵਯ ਦਰਸ਼ਨ ਵਾਲਪੇਪਰ।',
      en: 'A luminous meditation wallpaper of Satguru Kabir Saheb dedicated to inner Surat-Shabd awareness and the radiant truth of Satyanaam.',
    },
    imageUrl: '/images/Satguruji_04.webp',
    order: 4,
  },
  {
    id: 'satguru-ji-05',
    title: {
      hi: 'सतगुरु कबीर साहेब पावन दर्शन ५ — पावन साधना कक्ष झांकी',
      pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਪਾਵਨ ਦਰਸ਼ਨ ੫ — ਪਾਵਨ ਸਾਧਨਾ ਕਕਸ਼ ਝਾਕੀ',
      en: 'Satguru Kabir Saheb Sacred Darshan 5 — Sacred Shrine Darshan',
    },
    subtitle: {
      hi: 'प्रातः-संध्या नितनेम, चौका आरती और शांत सत्यनाम ध्यान कक्ष के लिए सतगुरु कबीर साहेब जी की पावन भक्तिमयी झांकी।',
      pb: 'ਪ੍ਰਭਾਤ-ਸੰਧਿਆ ਨਿਤਨੇਮ, ਚੌਕਾ ਆਰਤੀ ਅਤੇ ਸ਼ਾਂਤ ਸਤਯਨਾਮ ਧਿਆਨ ਕਕਸ਼ ਲਈ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਜੀ ਦੀ ਪਾਵਨ ਭਗਤੀਮਈ ਝਾਕੀ।',
      en: 'A devotional sanctuary wallpaper of Satguru Kabir Saheb ideal for daily Nitnem, Chouka Aarti, and peaceful Satyanaam contemplation.',
    },
    imageUrl: '/images/Satguru_ji_05.webp',
    order: 5,
  },
  {
    id: 'sahebji-20',
    title: {
      hi: 'चारों युग, सतगुरु कबीर साहेब, धनी धर्मदास साहेब एवं १६ वंशगुरु दर्शन',
      pb: 'ਚਹੁੰ ਯੁਗ, ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ, ਧਨੀ ਧਰਮਦਾਸ ਸਾਹੇਬ ਤੇ ੧੬ ਵੰਸ਼ਗੁਰੂ ਦਰਸ਼ਨ',
      en: 'Four Yugas, Satguru Kabir Saheb, Dhani Dharamdas Saheb & 16 Vansh Gurus',
    },
    subtitle: {
      hi: 'शीर्ष पर चारों युगों के दिव्य स्वरूप, मध्य में सतगुरु कबीर साहेब एवं धनी धर्मदास साहेब तथा नीचे कबीर पंथ के १६ पावन वंशगुरुओं की अखंड परंपरा झांकी।',
      pb: 'ਸਿਖਰ ਉੱਤੇ ਚਹੁੰ ਯੁਗਾਂ ਦੇ ਦਿਵਯ ਸਰੂਪ, ਵਿਚਕਾਰ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਤੇ ਧਨੀ ਧਰਮਦਾਸ ਸਾਹੇਬ ਅਤੇ ਹੇਠਾਂ ਕਬੀਰ ਪੰਥ ਦੇ ੧੬ ਪਾਵਨ ਵੰਸ਼ਗੁਰੂਆਂ ਦੀ ਅਖੰਡ ਪਰੰਪਰਾ ਝਾਕੀ।',
      en: 'A sacred lineage chart depicting the Four Yugas above, Satguru Kabir Saheb blessing Dhani Dharamdas Saheb at the center, and the 16 Vansh Gurus of Kabir Panth below.',
    },
    imageUrl: '/assets/aistudio/Sahebji_21_5abd1af6.jpg',
    order: 6,
  },
  {
    id: 'sahebji-22-vansh-gurus',
    title: {
      hi: 'कबीर पंथ — १६ वंशगुरु पावन दर्शन',
      pb: 'ਕਬੀਰ ਪੰਥ — ੧੬ ਵੰਸ਼ਗੁਰੂ ਪਾਵਨ ਦਰਸ਼ਨ',
      en: 'Kabir Panth — 16 Vansh Gurus Sacred Darshan',
    },
    subtitle: {
      hi: 'चूरामणि नाम साहेब जी से लेकर उदितमुनि नाम साहेब जी तक कबीर पंथ के समस्त १६ पावन वंशगुरुओं का सुसज्जित चित्र संग्रह।',
      pb: 'ਚੂੜਾਮਣੀ ਨਾਮ ਸਾਹੇਬ ਜੀ ਤੋਂ ਲੈ ਕੇ ਉਦਿਤਮੁਨੀ ਨਾਮ ਸਾਹੇਬ ਜੀ ਤੱਕ ਕਬੀਰ ਪੰਥ ਦੇ ਸਮੁੱਚੇ ੧੬ ਪਾਵਨ ਵੰਸ਼ਗੁਰੂਆਂ ਦਾ ਸਜਾਵਟੀ ਚਿੱਤਰ ਸੰਗ੍ਰਹਿ।',
      en: 'A complete ornate 16-portrait gallery honoring the sacred Vansh Gurus of Kabir Panth, from Chudamani Naam Saheb Ji through Uditmuni Naam Saheb Ji.',
    },
    imageUrl: '/assets/aistudio/Sahebji_22_a4cbc2c0.jpg',
    order: 6.2,
  },
  {
    id: 'sahebji-33-kamal-hans',
    title: {
      hi: 'सतगुरु कबीर साहेब — श्वेत कमल एवं हंस सरोवर पावन स्वरूप',
      pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ — ਸ਼ਵੇਤ ਕਮਲ ਅਤੇ ਹੰਸ ਸਰੋਵਰ ਪਾਵਨ ਸਰੂਪ',
      en: 'Satguru Kabir Saheb — White Lotus & Swans Sacred Swaroop',
    },
    subtitle: {
      hi: 'प्रभात सूर्योदय, शांत सरोवर, श्वेत हंसों और खिले हुए श्वेत कमल पर विराजमान सतगुरु कबीर साहेब जी का दिव्य आशीर्वाद स्वरूप।',
      pb: 'ਪ੍ਰਭਾਤ ਸੂਰਜ ਚੜ੍ਹਨ, ਸ਼ਾਂਤ ਸਰੋਵਰ, ਚਿੱਟੇ ਹੰਸਾਂ ਅਤੇ ਖਿੜੇ ਹੋਏ ਸ਼ਵੇਤ ਕਮਲ ਉੱਤੇ ਬਿਰਾਜਮਾਨ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਜੀ ਦਾ ਦਿਵਯ ਆਸ਼ੀਰਵਾਦ ਸਰੂਪ।',
      en: 'A serene dawn darshan of Satguru Kabir Saheb seated in blessing upon a blooming white lotus amidst tranquil waters and white swans.',
    },
    imageUrl: '/assets/aistudio/Sahebji_33_74c519ea.jpg',
    order: 6.4,
  },
  {
    id: 'sahebji-vat-vriksh',
    title: {
      hi: 'सतगुरु कबीर साहेब — पावन वटवृक्ष एवं प्रभात सरिता ध्यान स्वरूप',
      pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ — ਪਾਵਨ ਵਟਵ੍ਰਿਕਸ਼ ਅਤੇ ਪ੍ਰਭਾਤ ਨਦੀ ਧਿਆਨ ਸਰੂਪ',
      en: 'Satguru Kabir Saheb — Sacred Banyan Tree & Dawn River Darshan',
    },
    subtitle: {
      hi: 'पावन वटवृक्ष की छाया, प्रभात सरिता, प्रज्वलित दीपक और करघों के शांत वातावरण में सत्यनाम ध्यान एवं उपदेश देते सतगुरु कबीर साहेब जी का दिव्य स्वरूप।',
      pb: 'ਪਾਵਨ ਵਟਵ੍ਰਿਕਸ਼ ਦੀ ਛਾਂ, ਪ੍ਰਭਾਤ ਨਦੀ, ਜਗਦੇ ਦੀਵੇ ਅਤੇ ਖੱਡੀਆਂ ਦੇ ਸ਼ਾਂਤ ਵਾਤਾਵਰਣ ਵਿੱਚ ਸਤਯਨਾਮ ਧਿਆਨ ਤੇ ਉਪਦੇਸ਼ ਦਿੰਦੇ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਜੀ ਦਾ ਦਿਵਯ ਸਰੂਪ।',
      en: 'A radiant sunrise darshan of Satguru Kabir Saheb seated in quiet grace beneath a sacred banyan tree beside weaving looms, lotus river, and a glowing diya.',
    },
    imageUrl: '/assets/aistudio/Sahebji_abed2609.jpg',
    order: 6.6,
  },
  {
    id: 'dharamdas-aaminmata-samadhi',
    title: {
      hi: 'धनी धर्मदास साहेब एवं माता आमिनी देवी पावन समाधि स्थल',
      pb: 'ਧਨੀ ਧਰਮਦਾਸ ਸਾਹੇਬ ਅਤੇ ਮਾਤਾ ਆਮਿਨੀ ਦੇਵੀ ਪਾਵਨ ਸਮਾਧੀ ਸਥਲ',
      en: 'Dhani Dharamdas Saheb & Mata Amini Devi Sacred Samadhi Shrine',
    },
    subtitle: {
      hi: 'सतगुरु कबीर साहेब के परम शिष्य धनी धर्मदास साहेब एवं माता आमिनी देवी जी के पावन युगल समाधि मंदिर का शांत प्रभात दर्शन।',
      pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦੇ ਪਰਮ ਸ਼ਿਸ਼ ਧਨੀ ਧਰਮਦਾਸ ਸਾਹੇਬ ਅਤੇ ਮਾਤਾ ਆਮਿਨੀ ਦੇਵੀ ਜੀ ਦੇ ਪਾਵਨ ਜੋੜੇ ਸਮਾਧੀ ਮੰਦਰ ਦਾ ਸ਼ਾਂਤ ਪ੍ਰਭਾਤ ਦਰਸ਼ਨ।',
      en: 'A peaceful morning view of the twin white-domed Samadhi shrines dedicated to Dhani Dharamdas Saheb and Mata Amini Devi.',
    },
    imageUrl: '/assets/aistudio/Dharamdas_aaminmata_smadhi_2d1b68f2.jpg',
    order: 6.7,
  },
  {
    id: 'maghar-samadhi-aerial',
    title: {
      hi: 'मगहर पावन समाधि स्थल — प्रभात विहंगम दर्शन',
      pb: 'ਮਗਹਰ ਪਾਵਨ ਸਮਾਧੀ ਸਥਲ — ਪ੍ਰਭਾਤ ਵਿਹੰਗਮ ਦਰਸ਼ਨ',
      en: 'Maghar Sacred Samadhi Sthal — Morning Aerial Darshan',
    },
    subtitle: {
      hi: 'संत कबीर नगर (मगहर) स्थित सतगुरु कबीर साहेब जी की पावन निर्वाण स्थली और सद्भाव के प्रतीक दोनों श्वेत गुंबद स्मारकों का स्वच्छ प्रभात विहंगम दर्शन।',
      pb: 'ਸੰਤ ਕਬੀਰ ਨਗਰ (ਮਗਹਰ) ਸਥਿਤ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਜੀ ਦੀ ਪਾਵਨ ਨਿਰਵਾਣ ਸਥਲੀ ਅਤੇ ਸਾਂਝੀਵਾਲਤਾ ਦੇ ਪ੍ਰਤੀਕ ਦੋਵਾਂ ਸ਼ਵੇਤ ਗੁੰਬਦ ਸਮਾਰਕਾਂ ਦਾ ਸਾਫ਼ ਪ੍ਰਭਾਤ ਦਰਸ਼ਨ।',
      en: 'A clear misty morning aerial view of both white-domed shrines at Maghar Samadhi Sthal (Sant Kabir Nirvana Sthali), standing side by side as timeless symbols of unity.',
    },
    imageUrl: '/assets/aistudio/Maghar_smadhi_sthal_03_8cdf008f.jpg',
    order: 6.75,
  },
  {
    id: 'maghar-samadhi-gold-arch',
    title: {
      hi: 'मगहर पावन समाधि स्थल — स्वर्णिम मेहराब दर्शन',
      pb: 'ਮਗਹਰ ਪਾਵਨ ਸਮਾਧੀ ਸਥਲ — ਸੁਨਹਿਰੀ ਮੇਹਰਾਬ ਦਰਸ਼ਨ',
      en: 'Maghar Sacred Samadhi Sthal — Golden Arch Framed Darshan',
    },
    subtitle: {
      hi: 'सुसज्जित स्वर्णिम जालीदार मेहराब में सजे मगहर पावन समाधि स्थल (निर्वाण स्थली) के दिव्य प्रभात स्मारक दर्शन।',
      pb: 'ਸਜਾਵਟੀ ਸੁਨਹਿਰੀ ਜਾਲੀਦਾਰ ਮੇਹਰਾਬ ਵਿੱਚ ਸਜੇ ਮਗਹਰ ਪਾਵਨ ਸਮਾਧੀ ਸਥਲ (ਨਿਰਵਾਣ ਸਥਲੀ) ਦੇ ਦਿਵਯ ਪ੍ਰਭਾਤ ਸਮਾਰਕ ਦਰਸ਼ਨ।',
      en: 'An ornate golden-arch framed morning view of the historic twin white-domed shrines at Maghar Samadhi Sthal.',
    },
    imageUrl: '/assets/aistudio/Magarh_samadhi_sthal_01_9844512f.jpg',
    order: 6.8,
  },
  {
    id: 'jagannath-puri-math-exterior',
    title: {
      hi: 'कबीर चौरा मठ, जगन्नाथ पुरी — पावन बाह्य दर्शन',
      pb: 'ਕਬੀਰ ਚੌਰਾ ਮੱਠ, ਜਗਨਨਾਥ ਪੁਰੀ — ਪਾਵਨ ਬਾਹਰੀ ਦਰਸ਼ਨ',
      en: 'Kabir Chaura Math, Jagannath Puri — Sacred Exterior Darshan',
    },
    subtitle: {
      hi: 'ओडिशा स्थित ऐतिहासिक कबीर चौरा मठ, जगन्नाथ पुरी का स्वर्ण कलश युक्त पावन श्वेत मंदिर एवं बाहर विराजमान सतगुरु कबीर साहेब जी के चित्र दर्शन।',
      pb: 'ਉੜੀਸਾ ਸਥਿਤ ਇਤਿਹਾਸਕ ਕਬੀਰ ਚੌਰਾ ਮੱਠ, ਜਗਨਨਾਥ ਪੁਰੀ ਦਾ ਸੁਨਹਿਰੀ ਕਲਸ਼ ਵਾਲਾ ਪਾਵਨ ਸ਼ਵੇਤ ਮੰਦਰ ਅਤੇ ਬਾਹਰ ਸਜੇ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਜੀ ਦੇ ਚਿੱਤਰ ਦਰਸ਼ਨ।',
      en: 'Exterior view of the historic white-domed Kabir Chaura Math in Jagannath Puri, Odisha, crowned with a golden kalash and inscribed plaque.',
    },
    imageUrl: '/assets/aistudio/Jagannath_puri_math_04_2065dee0.jpg',
    order: 6.85,
  },
  {
    id: 'jagannath-puri-math-sanctum',
    title: {
      hi: 'कबीर चौरा मठ, जगन्नाथ पुरी — पावन गर्भगृह एवं गद्दी दर्शन',
      pb: 'ਕਬੀਰ ਚੌਰਾ ਮੱਠ, ਜਗਨਨਾਥ ਪੁਰੀ — ਪਾਵਨ ਗਰਭਗ੍ਰਹਿ ਤੇ ਗੱਦੀ ਦਰਸ਼ਨ',
      en: 'Kabir Chaura Math, Jagannath Puri — Inner Sanctum & Gaddi Darshan',
    },
    subtitle: {
      hi: 'श्वेत वस्त्र, गेंदा पुष्प माला, प्रज्वलित दीपक, कलश एवं सतगुरु कबीर साहेब जी के पावन स्वरूपों से सुसज्जित जगन्नाथ पुरी मठ की पवित्र गद्दी के आंतरिक दर्शन।',
      pb: 'ਚਿੱਟੇ ਵਸਤਰ, ਗੇਂਦੇ ਦੇ ਫੁੱਲਾਂ ਦੀਆਂ ਮਾਲਾਵਾਂ, ਜਗਦੇ ਦੀਵੇ, ਕਲਸ਼ ਅਤੇ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਜੀ ਦੇ ਪਾਵਨ ਸਰੂਪਾਂ ਨਾਲ ਸਜੀ ਜਗਨਨਾਥ ਪੁਰੀ ਮੱਠ ਦੀ ਪਵਿੱਤਰ ਗੱਦੀ ਦੇ ਅੰਦਰੂਨੀ ਦਰਸ਼ਨ।',
      en: 'Inner sanctum darshan of the sacred Gaddi at Kabir Chaura Math, Jagannath Puri, adorned with white satin, marigold garlands, brass lota, glowing diya, and portraits of Satguru Kabir Saheb.',
    },
    imageUrl: '/assets/aistudio/Jagannath_puri_math_02_314a7044.jpg',
    order: 6.9,
  },
  {
    id: 'ulta-variksh',
    title: {
      hi: 'उल्टा वृक्ष — सतगुरु कबीर साहेब मूल सिद्धांत चित्रण',
      pb: 'ਉਲਟਾ ਰੁੱਖ — ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਮੂਲ ਸਿਧਾਂਤ ਚਿੱਤਰਣ',
      en: 'Ulta Variksh (Inverted Tree) — Fundamental Spiritual Diagram',
    },
    subtitle: {
      hi: 'अमरलोक के सत्यनाम रूपी परम मूल से उत्पन्न सृष्टि और सुरति-पंथ के गहन अध्यात्म को दर्शाने वाला पारंपरिक उल्टा वृक्ष तत्व-ज्ञान चित्र।',
      pb: 'ਅਮਰਲੋਕ ਦੇ ਸਤਯਨਾਮ ਰੂਪੀ ਪਰਮ ਮੂਲ ਤੋਂ ਉਤਪੰਨ ਸ੍ਰਿਸ਼ਟੀ ਅਤੇ ਸੁਰਤਿ-ਮਾਰਗ ਦੇ ਗਹਿਰੇ ਅਧਿਆਤਮ ਨੂੰ ਦਰਸਾਉਂਦਾ ਪਰੰਪਰਾਗਤ ਉਲਟਾ ਰੁੱਖ ਤੱਤ-ਗਿਆਨ ਚਿੱਤਰ।',
      en: 'The traditional Kabir Panth metaphysical illustration of the Inverted Tree, depicting creation rooted above in Amarlok and the ascent of consciousness through Satyanaam.',
    },
    imageUrl: '/images/Ulta_variksh.webp',
    order: 7,
  },
  {
    id: 'sahebji-26',
    title: {
      hi: 'सतगुरु कबीर साहेब पावन दिव्य स्वरूप',
      pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਪਾਵਨ ਦਿਵਯ ਸਰੂਪ',
      en: 'Satguru Kabir Saheb Sacred Swaroop Darshan',
    },
    subtitle: {
      hi: 'सत्यनाम सार उपदेश दाता सतगुरु कबीर साहेब जी का पावन दिव्य स्वरूप दर्शन।',
      pb: 'ਸਤਯਨਾਮ ਸਾਰ ਉਪਦੇਸ਼ ਦਾਤਾ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਜੀ ਦਾ ਪਾਵਨ ਦਿਵਯ ਸਰੂਪ ਦਰਸ਼ਨ।',
      en: 'A divine sacred wallpaper of Satguru Kabir Saheb, bestower of the eternal truth of Satyanaam.',
    },
    imageUrl: '/images/Sahebji_26.webp',
    order: 8,
  },
  {
    id: 'mansarovar-white-swan',
    title: {
      hi: 'मानसरोवर एवं श्वेत हंस — सुरति तत्व चित्रण',
      pb: 'ਮਾਨਸਰੋਵਰ ਤੇ ਚਿੱਟਾ ਹੰਸ — ਸੁਰਤਿ ਤੱਤ ਚਿੱਤਰਣ',
      en: 'Mansarovar & White Swan — Sacred Spiritual Theme',
    },
    subtitle: {
      hi: 'निर्मल सुरति रूपी हंस और सत्यनाम के मानसरोवर में मुक्ता फल चुगने का पावन आध्यात्मिक प्रतीक।',
      pb: 'ਨਿਰਮਲ ਸੁਰਤਿ ਰੂਪੀ ਹੰਸ ਅਤੇ ਸਤਯਨਾਮ ਦੇ ਮਾਨਸਰੋਵਰ ਵਿੱਚ ਮੋਤੀ ਚੁਗਣ ਦਾ ਪਾਵਨ ਅਧਿਆਤਮਕ ਪ੍ਰਤੀਕ।',
      en: 'The spiritual allegory of the pure soul as a white swan diving in the sacred lake of Mansarovar and partaking of pearls of truth.',
    },
    imageUrl: '/images/Mansarovar_White_Swan.webp',
    order: 9,
  },
  {
    id: 'beautiful-nature-scene',
    title: {
      hi: 'कुदरत का पावन सौंदर्य — शांत प्रकृति दृश्य',
      pb: 'ਕੁਦਰਤ ਦਾ ਪਾਵਨ ਸੁਹੱਪਣ — ਸ਼ਾਂਤ ਕੁਦਰਤ ਦ੍ਰਿਸ਼',
      en: 'Sacred Nature & Serene Landscape',
    },
    subtitle: {
      hi: 'साहिब की अनुपम कुदरत का दिव्य शांत दृश्य, जो अंतर्मन में शांति और सहज ध्यान जगाता है।',
      pb: 'ਸਾਹਿਬ ਦੀ ਬੇਮਿਸਾਲ ਕੁਦਰਤ ਦਾ ਦਿਵਯ ਸ਼ਾਂਤ ਦ੍ਰਿਸ਼, ਜੋ ਅੰਤਰਮਨ ਵਿੱਚ ਸ਼ਾਂਤੀ ਤੇ ਸਹਿਜ ਧਿਆਨ ਜਗਾਉਂਦਾ ਹੈ।',
      en: 'A serene spiritual landscape celebrating the timeless harmony and quietude of nature.',
    },
    imageUrl: '/images/Beautiful_scene.webp',
    order: 10,
  },
  {
    id: 'beautiful-nature-scene-01',
    title: {
      hi: 'पावन प्राकृतिक छटा — विविध वॉलपेपर',
      pb: 'ਪਾਵਨ ਕੁਦਰਤੀ ਛਟਾ — ਵਿਵਿਧ ਵਾਲਪੇਪਰ',
      en: 'Pawan Prakriti — Miscellaneous Wallpaper',
    },
    subtitle: {
      hi: 'सत्यनाम ध्यान, मोबाइल होम स्क्रीन और शांत वातावरण हेतु पावन प्राकृतिक छटा।',
      pb: 'ਸਤਯਨਾਮ ਧਿਆਨ, ਮੋਬਾਈਲ ਹੋਮ ਸਕ੍ਰੀਨ ਤੇ ਸ਼ਾਂਤ ਵਾਤਾਵਰਣ ਲਈ ਪਾਵਨ ਕੁਦਰਤੀ ਛਟਾ।',
      en: 'A contemplative natural wallpaper for peaceful daily remembrance and meditation.',
    },
    imageUrl: '/images/Beautiful_nature_scene_01.webp',
    order: 11,
  },
  {
    id: 'nishan-saheb-01',
    title: {
      hi: 'पावन निशान साहेब — सत्यनाम ध्वज',
      pb: 'ਪਾਵਨ ਨਿਸ਼ਾਨ ਸਾਹੇਬ — ਸਤਯਨਾਮ ਧਵਜ',
      en: 'Sacred Nishan Saheb — Divine Flag',
    },
    subtitle: {
      hi: 'सत्य, अहिंसा, दया और सत्यनाम की अखंड विजय का पावन प्रतीक निशान साहेब।',
      pb: 'ਸੱਚ, ਅਹਿੰਸਾ, ਦਇਆ ਅਤੇ ਸਤਯਨਾਮ ਦੀ ਅਖੰਡ ਜਿੱਤ ਦਾ ਪਾਵਨ ਪ੍ਰਤੀਕ ਨਿਸ਼ਾਨ ਸਾਹੇਬ।',
      en: 'The sacred Nishan Saheb flag symbolizing the triumph of truth, compassion, and eternal Satyanaam.',
    },
    imageUrl: '/images/Nishan_Saheb_01.webp',
    order: 12,
  },
];

export const DivyaDarshanTeerthGalleryView: React.FC<TeerthGalleryViewProps> = ({
  language,
}) => {
  const { theme, isDarkMode } = useAppTheme();
  const [lightboxItem, setLightboxItem] = useState<TeerthItem | null>(null);
  const [isGoldBorderOn, setIsGoldBorderOn] = useState(false);
  const [imageFitMode, setImageFitMode] = useState<'contain' | 'cover'>('contain');
  const [cloudMedia, setCloudMedia] = useState<SacredMediaItem[]>([]);
  const [syncTick, setSyncTick] = useState(0);
  const [statusMsg, setStatusMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const notifyStatus = (type: 'ok' | 'err', text: string) => {
    setStatusMsg({ type, text });
    window.setTimeout(() => {
      setStatusMsg((prev) => (prev?.text === text ? null : prev));
    }, 4500);
  };

  const getAttachmentUrl = async (rawUrl: string): Promise<string> => {
    const resolved = await resolveOfflineMediaUrl(rawUrl);
    return resolved || mapCloudinaryToLocalAsset(rawUrl);
  };

  useEffect(() => {
    Promise.all([ensureSlotBuiltinsLoaded(21), ensureSlotBuiltinsLoaded(60)])
      .then(() => setSyncTick((v) => v + 1))
      .catch(() => {});

    const unsub = subscribeToSacredMedia((items) => {
      setCloudMedia(items.filter((it) => it.mediaType === 'image'));
    });
    const refresh = () => setSyncTick((v) => v + 1);
    const onSlotUpdated = (e: Event) => {
      const sn = (e as CustomEvent<{ slotNumber?: number | 'all' }>).detail?.slotNumber;
      if (!sn || sn === 'all' || sn === 21 || sn === 60) refresh();
    };
    const onStorage = (e: StorageEvent) => {
      if (
        !e.key ||
        e.key === SAHEB_LOCAL_STORAGE_KEY ||
        e.key.includes('saheb_world_injected_data') ||
        e.key.includes('sahebworld_admin_slot')
      ) {
        refresh();
      }
    };

    window.addEventListener(SAHEB_SLOT_UPDATED_EVENT, onSlotUpdated);
    window.addEventListener(SAHEB_DATA_UPDATED_EVENT, refresh);
    window.addEventListener(ADMIN_SLOTS_UPDATED_EVENT, refresh);
    window.addEventListener('storage', onStorage);
    return () => {
      unsub();
      window.removeEventListener(SAHEB_SLOT_UPDATED_EVENT, onSlotUpdated);
      window.removeEventListener(SAHEB_DATA_UPDATED_EVENT, refresh);
      window.removeEventListener(ADMIN_SLOTS_UPDATED_EVENT, refresh);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  const wallpapers: TeerthItem[] = useMemo(() => {
    void syncTick;
    return getSlot60WallpapersFromPool(cloudMedia)
      .filter((entry) => Boolean(entry.imageUrl))
      .map((entry, idx) => ({
        id: entry.id,
        title: entry.title,
        subtitle: entry.subtitle,
        imageUrl: entry.imageUrl || '',
        order: entry.order || idx + 1,
      }));
  }, [cloudMedia, syncTick]);

  const [selectedCategory, setSelectedCategory] = useState<WallpaperCategoryKey>('all');

  const categoryCounts = useMemo(() => {
    const counts: Record<WallpaperCategoryKey, number> = {
      all: wallpapers.length,
      sacred: 0,
      styles_themes: 0,
      miscellaneous: 0,
    };
    for (const w of wallpapers) {
      const cat = getWallpaperCategory(w);
      counts[cat] = (counts[cat] || 0) + 1;
    }
    return counts;
  }, [wallpapers]);

  const filteredWallpapers: TeerthItem[] = useMemo(() => {
    if (selectedCategory === 'all') return wallpapers;
    return wallpapers.filter((w) => getWallpaperCategory(w) === selectedCategory);
  }, [wallpapers, selectedCategory]);

  const lightboxIndex = lightboxItem
    ? filteredWallpapers.findIndex((w) => w.id === lightboxItem.id)
    : -1;

  const handleNavigateLightbox = (direction: -1 | 1) => {
    if (lightboxIndex === -1 || filteredWallpapers.length === 0) return;
    sacredHaptics.lightTap();
    const nextIdx =
      (lightboxIndex + direction + filteredWallpapers.length) % filteredWallpapers.length;
    setLightboxItem(filteredWallpapers[nextIdx]);
  };

  useEffect(() => {
    if (!lightboxItem) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopImmediatePropagation();
        e.preventDefault();
        setLightboxItem(null);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handleNavigateLightbox(-1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNavigateLightbox(1);
      }
    };

    window.addEventListener('keydown', onKeyDown, true);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown, true);
    };
  }, [lightboxItem, lightboxIndex, wallpapers]);

  const handleDownloadImage = async (item: TeerthItem) => {
    sacredHaptics.mediumTap();
    const safeUrl = (await resolveOfflineMediaUrl(item.imageUrl)) || normalizeOfflineWallpaperUrl(item.imageUrl);
    if (!safeUrl) {
      notifyStatus('err', language === 'pb' ? 'ਲਿੰਕ ਉਪਲਬਧ ਨਹੀਂ ਹੈ।' : language === 'en' ? 'Image link unavailable.' : 'चित्र लिंक उपलब्ध नहीं है।');
      return;
    }
    try {
      if (!isGoldBorderOn) {
        const resp = await fetch(safeUrl, { mode: 'cors' });
        if (!resp.ok) throw new Error('Fetch failed');
        const blob = await resp.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `saheb-world-${item.id}.webp`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 1500);
        notifyStatus(
          'ok',
          language === 'pb'
            ? 'ਵਾਲਪੇਪਰ ਡਾਊਨਲੋਡ ਹੋ ਗਿਆ!'
            : language === 'en'
            ? 'Wallpaper downloaded!'
            : 'वॉलपेपर सफलतापूर्वक डाउनलोड हो गया!'
        );
        return;
      }

      const img = new Image();
      img.crossOrigin = 'anonymous';
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error('Image load error'));
        img.src = safeUrl;
      });

      const pad = Math.round(Math.max(img.width, img.height) * 0.055);
      const canvas = document.createElement('canvas');
      canvas.width = img.width + pad * 2;
      canvas.height = img.height + pad * 2;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('No canvas');

      ctx.fillStyle = '#FDF6E3';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.strokeStyle = '#D97706';
      ctx.lineWidth = Math.max(6, Math.round(pad * 0.22));
      ctx.strokeRect(pad * 0.35, pad * 0.35, canvas.width - pad * 0.7, canvas.height - pad * 0.7);

      ctx.strokeStyle = '#F59E0B';
      ctx.lineWidth = Math.max(2, Math.round(pad * 0.07));
      ctx.strokeRect(pad * 0.65, pad * 0.65, canvas.width - pad * 1.3, canvas.height - pad * 1.3);

      ctx.drawImage(img, pad, pad, img.width, img.height);

      ctx.fillStyle = '#B45309';
      ctx.font = `bold ${Math.max(18, Math.round(pad * 0.45))}px serif`;
      ctx.fillText('❖', pad * 0.18, pad * 0.52);
      ctx.fillText('❖', canvas.width - pad * 0.62, pad * 0.52);
      ctx.fillText('❖', pad * 0.18, canvas.height - pad * 0.22);
      ctx.fillText('❖', canvas.width - pad * 0.62, canvas.height - pad * 0.22);

      canvas.toBlob((blob) => {
        if (!blob) return;
        const dlUrl = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = dlUrl;
        a.download = `saheb-world-${item.id}-gold-frame.png`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(dlUrl), 1500);
        notifyStatus(
          'ok',
          language === 'pb'
            ? 'ਸੁਨਹਿਰੀ ਬਾਰਡਰ ਵਾਲਪੇਪਰ ਡਾਊਨਲੋਡ ਹੋ ਗਿਆ!'
            : language === 'en'
            ? 'Gold-framed wallpaper downloaded!'
            : 'सुनहरे बॉर्डर सहित वॉलपेपर डाउनलोड हो गया!'
        );
      }, 'image/png');
    } catch {
      try {
        const a = document.createElement('a');
        a.href = await getAttachmentUrl(safeUrl);
        a.download = `saheb-world-${item.id}.webp`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        notifyStatus(
          'ok',
          language === 'pb'
            ? 'ਵਾਲਪੇਪਰ ਡਾਊਨਲੋਡ ਹੋ ਰਿਹਾ ਹੈ...'
            : language === 'en'
            ? 'Downloading wallpaper...'
            : 'वॉलपेपर डाउनलोड हो रहा है...'
        );
      } catch {
        notifyStatus(
          'err',
          language === 'pb'
            ? 'ਡਾਊਨਲੋਡ ਵਿੱਚ ਅਸਮਰੱਥ।'
            : language === 'en'
            ? 'Unable to download wallpaper on this device.'
            : 'इस डिवाइस पर डाउनलोड में समस्या आई।'
        );
      }
    }
  };

  const handleShareImage = async (item: TeerthItem) => {
    sacredHaptics.lightTap();
    const title = item.title[language] || item.title.hi;
    const sub = item.subtitle[language] || item.subtitle.hi;
    const resolvedShareUrl = await resolveOfflineMediaUrl(item.imageUrl);
    const shareUrl = resolvedShareUrl && /^https?:\/\//i.test(resolvedShareUrl) ? resolvedShareUrl : window.location.href;
    const txt = `${title} — ${sub}\n${shareUrl}\n।। साहेब बंदगी साहेब ।। (Saheb World)`;
    if (navigator.share) {
      try {
        await navigator.share({
          title,
          text: txt,
          url: shareUrl,
        });
        return;
      } catch (err) {
        if ((err as Error)?.name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(txt);
      notifyStatus(
        'ok',
        language === 'pb'
          ? 'ਵੇਰਵਾ ਅਤੇ ਲਿੰਕ ਕਲਿੱਪਬੋਰਡ ਵਿੱਚ ਕਾਪੀ ਹੋ ਗਿਆ!'
          : language === 'en'
          ? 'Wallpaper details & link copied!'
          : 'शीर्षक और लिंक क्लिपबोर्ड में कॉपी हो गया!'
      );
    } catch {
      notifyStatus(
        'err',
        language === 'pb'
          ? 'ਕਾਪੀ ਕਰਨ ਵਿੱਚ ਅਸਮਰੱਥ।'
          : language === 'en'
          ? 'Unable to copy right now.'
          : 'कॉपी करने में समस्या आई।'
      );
    }
  };

  return (
    <div className="w-full space-y-4 pb-8">
      {/* Compact Top Strip — keeps wallpapers visible immediately on open */}
      <div
        style={{
          backgroundColor: isDarkMode ? '#1E150F' : '#FFFDF9',
          borderColor: 'rgba(217, 119, 6, 0.38)',
        }}
        className="rounded-2xl border px-3.5 py-2.5 sm:px-4 sm:py-3 shadow-sm flex flex-wrap items-center justify-between gap-3"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-full p-0.5 border border-amber-500/60 overflow-hidden bg-amber-500/15 shrink-0">
            <OfflineMediaImage
              src={wallpapers[0]?.imageUrl || SACRED_OFFLINE_WALLPAPERS[0]?.imageUrl}
              fallbackSrc="/images/saheb_world_logo_main.webp"
              alt="Satguru Kabir Saheb Swaroop"
              className="w-full h-full object-cover rounded-full"
            />
          </div>

          <div className="min-w-0">
            <h2
              style={{ color: theme.sacredMaroon }}
              className="text-sm sm:text-base font-serif font-black leading-snug"
            >
              {language === 'pb'
                ? 'ਸਤਗੁਰੂ ਪਾਵਨ ਦਰਸ਼ਨ'
                : language === 'en'
                ? 'Satguru Pawan Darshan'
                : 'सतगुरु पावन दर्शन'}
            </h2>
            <p className="text-[11px] sm:text-xs font-serif opacity-80 leading-snug">
              {language === 'pb'
                ? 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦੇ ਪਾਵਨ HD ਦਰਸ਼ਨ ਤੇ ਵਾਲਪੇਪਰ'
                : language === 'en'
                ? 'Sacred HD wallpapers of Satguru Kabir Saheb'
                : 'सतगुरु कबीर साहेब के पावन HD दर्शन एवं वॉलपेपर'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 ml-auto shrink-0">
          <button
            type="button"
            onClick={() => {
              sacredHaptics.lightTap();
              setImageFitMode((prev) => (prev === 'contain' ? 'cover' : 'contain'));
            }}
            style={{
              backgroundColor: imageFitMode === 'cover' ? '#7F1D1D' : theme.bgSecondary,
              color: imageFitMode === 'cover' ? '#FDE68A' : theme.textPrimary,
              borderColor: theme.accentGold,
            }}
            className="px-3 py-1.5 rounded-xl border font-serif font-bold text-xs flex items-center gap-1.5 transition cursor-pointer shadow-2xs hover:opacity-90 whitespace-nowrap"
          >
            {imageFitMode === 'cover' ? (
              <Minimize2 className="w-3.5 h-3.5 text-amber-300 shrink-0" />
            ) : (
              <Maximize2 className="w-3.5 h-3.5 text-amber-600 shrink-0" />
            )}
            <span>
              {imageFitMode === 'cover'
                ? language === 'pb'
                  ? 'ਪੂਰਾ ਫ੍ਰੇਮ (Cover)'
                  : language === 'en'
                  ? 'Fill Frame: Cover'
                  : 'पूरा फ्रेम भरें (Cover)'
                : language === 'pb'
                ? 'ਪੂਰਾ ਚਿੱਤਰ (Contain)'
                : language === 'en'
                ? 'Full Image: Contain'
                : 'पूरा चित्र (Contain)'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              sacredHaptics.lightTap();
              setIsGoldBorderOn((prev) => !prev);
            }}
            style={{
              backgroundColor: isGoldBorderOn ? '#D97706' : theme.bgSecondary,
              color: isGoldBorderOn ? '#FFFFFF' : theme.textPrimary,
              borderColor: theme.accentGold,
            }}
            className="px-3 py-1.5 rounded-xl border font-serif font-bold text-xs flex items-center gap-1.5 transition cursor-pointer shadow-2xs hover:opacity-90 whitespace-nowrap"
          >
            <span>🖼️</span>
            <span>
              {language === 'pb'
                ? `ਸੁਨਹਿਰੀ ਬਾਰਡਰ: ${isGoldBorderOn ? 'ਚਾਲੂ' : 'ਬੰਦ'}`
                : language === 'en'
                ? `Gold Border: ${isGoldBorderOn ? 'ON' : 'OFF'}`
                : `सुनहरा बॉर्डर: ${isGoldBorderOn ? 'चालू' : 'बंद'}`}
            </span>
          </button>
        </div>
      </div>

      {/* 3 Dedicated Categories: Sacred Wallpapers, Style & Themes, Miscellaneous Wallpapers */}
      <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 p-1.5 rounded-2xl border border-amber-500/35 bg-white/70 dark:bg-stone-900/70 shadow-2xs">
        {(
          [
            {
              key: 'all' as WallpaperCategoryKey,
              label: { hi: 'सभी वॉलपेपर', pb: 'ਸਾਰੇ ਵਾਲਪੇਪਰ', en: 'All' },
              icon: '❖',
            },
            {
              key: 'sacred' as WallpaperCategoryKey,
              label: { hi: 'पावन दर्शन वॉलपेपर', pb: 'ਪਾਵਨ ਦਰਸ਼ਨ ਵਾਲਪੇਪਰ', en: 'Sacred Wallpapers' },
              icon: '🪷',
            },
            {
              key: 'styles_themes' as WallpaperCategoryKey,
              label: { hi: 'स्टाइल एवं थीम्स', pb: 'ਸਟਾਈਲ ਅਤੇ ਥੀਮਜ਼', en: 'Style & Themes' },
              icon: '🎨',
            },
            {
              key: 'miscellaneous' as WallpaperCategoryKey,
              label: { hi: 'विविध वॉलपेपर', pb: 'ਵਿਵਿਧ ਵਾਲਪੇਪਰ', en: 'Miscellaneous' },
              icon: '✨',
            },
          ] as const
        ).map((cat) => {
          const isSelected = selectedCategory === cat.key;
          const count = categoryCounts[cat.key] || 0;
          return (
            <button
              key={cat.key}
              type="button"
              onClick={() => {
                sacredHaptics.lightTap();
                setSelectedCategory(cat.key);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-serif font-bold transition flex items-center gap-1.5 cursor-pointer ${
                isSelected
                  ? 'bg-[#7F1D1D] text-amber-200 shadow-xs ring-1 ring-amber-400/50'
                  : 'bg-transparent text-amber-950 dark:text-amber-200 hover:bg-amber-500/15'
              }`}
            >
              <span>{cat.icon}</span>
              <span>{cat.label[language]}</span>
              <span
                className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono tabular-nums ${
                  isSelected
                    ? 'bg-amber-400/25 text-amber-100 font-bold'
                    : 'bg-black/5 dark:bg-white/10 opacity-75'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {statusMsg && (
        <div
          className={`p-3 rounded-xl border text-xs sm:text-sm font-bold font-serif flex items-center gap-2 ${
            statusMsg.type === 'ok'
              ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-900 dark:text-emerald-200'
              : 'border-red-500/40 bg-red-500/10 text-red-900 dark:text-red-200'
          }`}
        >
          {statusMsg.type === 'ok' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertTriangle className="w-4 h-4 shrink-0" />
          )}
          <span>{statusMsg.text}</span>
        </div>
      )}

      {/* Responsive 1-2 Column Gallery Grid — spacious for both Landscape & Portrait images with contain/cover toggle */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filteredWallpapers.map((item) => (
          <div
            key={item.id}
            style={{
              backgroundColor: theme.cardBg,
              borderColor: theme.accentGold,
              color: theme.textPrimary,
            }}
            className="rounded-2xl border-2 shadow-md flex flex-col justify-between group overflow-hidden"
          >
            {/* Image Container: object-contain (default) or object-cover */}
            <div
              onClick={() => {
                sacredHaptics.lightTap();
                setLightboxItem(item);
              }}
              style={{
                background: isDarkMode ? '#120D0A' : '#F9F5EB',
              }}
              className="relative cursor-pointer p-3 sm:p-4 flex items-center justify-center min-h-[160px]"
            >
              <div
                className={`relative w-full flex items-center justify-center transition-all duration-300 ${
                  isGoldBorderOn
                    ? 'border-[3px] border-amber-500 shadow-[0_0_20px_rgba(217,119,6,0.3)] rounded-xl p-4 sm:p-5 bg-amber-50/50 dark:bg-stone-900/80 ring-2 ring-amber-300/60'
                    : 'border-0 p-1 bg-transparent'
                }`}
              >
                {isGoldBorderOn && (
                  <>
                    <div className="absolute top-1 left-1.5 text-[10px] text-amber-600 dark:text-amber-400 font-serif select-none pointer-events-none">╔═❖</div>
                    <div className="absolute top-1 right-1.5 text-[10px] text-amber-600 dark:text-amber-400 font-serif select-none pointer-events-none">❖═╗</div>
                    <div className="absolute bottom-1 left-1.5 text-[10px] text-amber-600 dark:text-amber-400 font-serif select-none pointer-events-none">╚═❖</div>
                    <div className="absolute bottom-1 right-1.5 text-[10px] text-amber-600 dark:text-amber-400 font-serif select-none pointer-events-none">❖═╝</div>
                  </>
                )}
                <div
                  className={
                    imageFitMode === 'cover'
                      ? 'w-full aspect-[4/3] overflow-hidden rounded-lg'
                      : 'w-full flex items-center justify-center'
                  }
                >
                  <OfflineMediaImage
                    src={item.imageUrl}
                    fallbackSrc="/images/saheb_world_logo_main.webp"
                    alt={item.title[language] || item.title.hi}
                    loading="lazy"
                    className={
                      imageFitMode === 'cover'
                        ? 'w-full h-full object-cover block rounded-lg'
                        : 'w-full h-auto max-h-[380px] sm:max-h-[430px] object-contain block mx-auto rounded-lg'
                    }
                  />
                </div>
              </div>

              <button
                type="button"
                aria-label="Full View"
                onClick={(e) => {
                  e.stopPropagation();
                  sacredHaptics.lightTap();
                  setLightboxItem(item);
                }}
                className="absolute top-3 right-3 bg-black/55 text-white p-2 rounded-xl backdrop-blur-xs opacity-80 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity cursor-pointer"
              >
                <Maximize2 className="w-4 h-4" />
              </button>
            </div>

            {/* Card Content & Action Bar */}
            <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
              <div className="space-y-1">
                <h3
                  style={{ color: theme.sacredMaroon }}
                  className="font-serif font-black text-base sm:text-lg leading-snug break-words"
                >
                  {item.title[language] || item.title.hi}
                </h3>
                <p className="text-xs font-serif opacity-80 leading-relaxed break-words">
                  {item.subtitle[language] || item.subtitle.hi}
                </p>
              </div>

              <div className="flex items-center justify-between gap-2 pt-3 border-t border-amber-500/20">
                <button
                  type="button"
                  onClick={() => handleDownloadImage(item)}
                  style={{
                    backgroundColor: '#7F1D1D',
                    color: '#FDE68A',
                    borderColor: '#D97706',
                  }}
                  className="flex-1 py-2.5 px-4 rounded-xl border font-serif font-bold text-xs inline-flex items-center justify-center gap-1.5 shadow-sm hover:opacity-90 active:scale-95 transition cursor-pointer whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                  <span>
                    {language === 'pb'
                      ? 'ਵਾਲਪੇਪਰ ਡਾਊਨਲੋਡ'
                      : language === 'en'
                      ? 'Download Wallpaper'
                      : 'वॉलपेपर डाउनलोड करें'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => handleShareImage(item)}
                  style={{
                    backgroundColor: theme.bgSecondary,
                    borderColor: theme.cardBorder,
                    color: theme.textPrimary,
                  }}
                  className="py-2.5 px-3.5 rounded-xl border font-serif font-bold text-xs inline-flex items-center justify-center gap-1.5 shadow-2xs hover:opacity-90 active:scale-95 transition cursor-pointer shrink-0"
                  title="Share"
                  aria-label="Share"
                >
                  <Share2 className="w-3.5 h-3.5 text-amber-600" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Responsive Portal Lightbox Modal (never clipped by parent transforms) */}
      {lightboxItem &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={lightboxItem.title[language] || lightboxItem.title.hi}
            onClick={() => setLightboxItem(null)}
            className="saheb-modal-backdrop saheb-modal-top bg-black/90 backdrop-blur-md animate-fadeIn"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-5xl max-h-[94dvh] rounded-2xl border border-amber-500/45 bg-[#140E0A] text-white shadow-2xl flex flex-col overflow-hidden"
            >
              {/* Sticky Popup Header Bar */}
              <div className="shrink-0 flex items-center justify-between gap-3 px-4 py-3 border-b border-amber-500/25 bg-black/60">
                <div className="min-w-0 flex items-center gap-2.5">
                  {filteredWallpapers.length > 1 && lightboxIndex >= 0 && (
                    <span className="px-2 py-0.5 rounded-md bg-amber-500/20 border border-amber-400/35 text-amber-200 font-mono text-xs tabular-nums shrink-0">
                      {lightboxIndex + 1} / {filteredWallpapers.length}
                    </span>
                  )}
                  <h3 className="font-serif font-bold text-sm sm:text-base text-amber-50 truncate">
                    {lightboxItem.title[language] || lightboxItem.title.hi}
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    sacredHaptics.lightTap();
                    setLightboxItem(null);
                  }}
                  aria-label="Close"
                  className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/15 hover:bg-red-600/85 border border-white/25 text-white flex items-center justify-center transition cursor-pointer shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Flexible Image Canvas Viewport — contain (default) or cover */}
              <div className="relative flex-1 min-h-0 flex items-center justify-center p-2.5 sm:p-4 bg-black/50 overflow-hidden">
                {filteredWallpapers.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleNavigateLightbox(-1)}
                    aria-label="Previous wallpaper"
                    className="absolute left-2 sm:left-3 z-20 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-black/70 hover:bg-amber-600/90 border border-amber-400/45 text-white flex items-center justify-center transition cursor-pointer shadow-lg"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                )}

                <div
                  className={`relative flex items-center justify-center transition-all duration-300 ${
                    imageFitMode === 'cover' ? 'w-full h-[56dvh] sm:h-[64dvh]' : 'max-w-full max-h-full'
                  } ${
                    isGoldBorderOn
                      ? 'border-[3px] border-amber-400 shadow-[0_0_28px_rgba(217,119,6,0.45)] rounded-2xl p-3 sm:p-4 bg-stone-900/95 ring-2 ring-amber-300/60'
                      : 'border-0 p-1 bg-transparent'
                  }`}
                >
                  {isGoldBorderOn && (
                    <>
                      <div className="absolute top-1 left-2 text-[11px] text-amber-400 font-serif select-none pointer-events-none">╔═❖</div>
                      <div className="absolute top-1 right-2 text-[11px] text-amber-400 font-serif select-none pointer-events-none">❖═╗</div>
                      <div className="absolute bottom-1 left-2 text-[11px] text-amber-400 font-serif select-none pointer-events-none">╚═❖</div>
                      <div className="absolute bottom-1 right-2 text-[11px] text-amber-400 font-serif select-none pointer-events-none">❖═╝</div>
                    </>
                  )}
                  <OfflineMediaImage
                    src={lightboxItem.imageUrl}
                    fallbackSrc="/images/saheb_world_logo_main.webp"
                    alt={lightboxItem.title[language] || lightboxItem.title.hi}
                    className={
                      imageFitMode === 'cover'
                        ? 'w-full h-full object-cover block rounded-lg'
                        : 'max-w-full max-h-[calc(94dvh-195px)] w-auto h-auto object-contain block rounded-lg mx-auto'
                    }
                  />
                </div>

                {filteredWallpapers.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleNavigateLightbox(1)}
                    aria-label="Next wallpaper"
                    className="absolute right-2 sm:right-3 z-20 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-black/70 hover:bg-amber-600/90 border border-amber-400/45 text-white flex items-center justify-center transition cursor-pointer shadow-lg"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                )}
              </div>

              {/* Sticky Popup Footer Bar */}
              <div className="shrink-0 px-3.5 sm:px-4 py-3 border-t border-amber-500/25 bg-black/65 space-y-2.5">
                <p className="max-h-20 overflow-y-auto text-xs sm:text-sm font-serif text-amber-200/90 text-center break-words px-1">
                  {lightboxItem.subtitle[language] || lightboxItem.subtitle.hi}
                </p>

                <div className="flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      sacredHaptics.lightTap();
                      setImageFitMode((prev) => (prev === 'contain' ? 'cover' : 'contain'));
                    }}
                    className={`px-3 py-2 rounded-xl border text-xs font-serif font-bold inline-flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap ${
                      imageFitMode === 'cover'
                        ? 'bg-amber-700 border-amber-400 text-white'
                        : 'bg-white/10 border-amber-400/35 text-amber-100 hover:bg-white/15'
                    }`}
                  >
                    {imageFitMode === 'cover' ? (
                      <Minimize2 className="w-3.5 h-3.5 text-amber-200 shrink-0" />
                    ) : (
                      <Maximize2 className="w-3.5 h-3.5 text-amber-200 shrink-0" />
                    )}
                    <span>
                      {imageFitMode === 'cover'
                        ? language === 'pb'
                          ? 'ਪੂਰਾ ਫ੍ਰੇਮ (Cover)'
                          : language === 'en'
                          ? 'Fill Frame: Cover'
                          : 'पूरा फ्रेम भरें (Cover)'
                        : language === 'pb'
                        ? 'ਪੂਰਾ ਚਿੱਤਰ (Contain)'
                        : language === 'en'
                        ? 'Full Image: Contain'
                        : 'पूरा चित्र (Contain)'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      sacredHaptics.lightTap();
                      setIsGoldBorderOn((prev) => !prev);
                    }}
                    className={`px-3 py-2 rounded-xl border text-xs font-serif font-bold inline-flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap ${
                      isGoldBorderOn
                        ? 'bg-amber-600 border-amber-400 text-white'
                        : 'bg-white/10 border-amber-400/35 text-amber-100 hover:bg-white/15'
                    }`}
                  >
                    <span>🖼️</span>
                    <span>
                      {language === 'pb'
                        ? `ਸੁਨਹਿਰੀ ਬਾਰਡਰ: ${isGoldBorderOn ? 'ਚਾਲੂ' : 'ਬੰਦ'}`
                        : language === 'en'
                        ? `Gold Border: ${isGoldBorderOn ? 'ON' : 'OFF'}`
                        : `सुनहरा बॉर्डर: ${isGoldBorderOn ? 'चालू' : 'बंद'}`}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDownloadImage(lightboxItem)}
                    className="px-4 py-2 rounded-xl border border-amber-500 bg-[#7F1D1D] hover:bg-[#991B1B] text-amber-100 text-xs font-serif font-bold inline-flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap"
                  >
                    <Download className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                    <span>
                      {language === 'pb'
                        ? 'ਵਾਲਪੇਪਰ ਡਾਊਨਲੋਡ'
                        : language === 'en'
                        ? 'Download Wallpaper'
                        : 'वॉलपेपर डाउनलोड करें'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleShareImage(lightboxItem)}
                    className="px-3.5 py-2 rounded-xl border border-amber-400/35 bg-white/10 hover:bg-white/15 text-amber-100 text-xs font-serif font-bold inline-flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap"
                  >
                    <Share2 className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                    <span>{language === 'pb' ? 'ਸਾਂਝਾ ਕਰੋ' : language === 'en' ? 'Share' : 'शेयर करें'}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};
