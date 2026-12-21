/**
 * Saheb World - 100% Offline Media Store & Asset Resolver
 * - Stores Admin-uploaded Images (auto-compressed WebP/JPEG max 1600px), Audio, and Video
 *   inside IndexedDB (`sahebworld_offline_media_db`), issuing `offline-media://<id>` URLs.
 * - Resolves `offline-media://`, `offline-blob://`, and bundled `/images/...` local assets
 *   zero-network for Web PWA & Android APK.
 * - Runs a one-time startup migration cleanup to purge any cached external Cloudinary URLs
 *   saved in localStorage or IndexedDB across all 60 slots.
 */

import { useEffect, useState } from 'react';
import { getOfflinePlayableUrl } from './offlineAudioCache';

export const OFFLINE_MEDIA_DB_NAME = 'sahebworld_offline_media_db';
export const OFFLINE_MEDIA_DB_VERSION = 1;
export const OFFLINE_MEDIA_STORE_NAME = 'media_files';
export const CLOUDINARY_MIGRATION_FLAG_KEY = 'sahebworld_cloudinary_migration_v1';

export type OfflineMediaKind = 'image' | 'audio' | 'video';

export interface OfflineMediaRecord {
  id: string;
  kind: OfflineMediaKind;
  mimeType: string;
  fileName: string;
  sizeBytes: number;
  createdAt: number;
  blob: Blob;
}

export interface OfflineMediaSaveResult {
  id: string;
  mediaUrl: string;
  objectUrl: string;
  kind: OfflineMediaKind;
  mimeType: string;
  fileName: string;
  sizeBytes: number;
}

export interface BundledLocalImageMeta {
  id: string;
  url: string;
  title: { hi: string; pb: string; en: string };
  description: { hi: string; pb: string; en: string };
  category: string;
}

export const PRIMARY_APP_LOGO_PATH = '/images/saheb_world_logo_main.webp';

export const BUNDLED_LOCAL_IMAGES: readonly BundledLocalImageMeta[] = [
  {
    id: 'local-charoyug-01',
    url: '/images/Charoyug_01.webp',
    title: {
      hi: 'चारों युगों में सतगुरु कबीर साहेब दिव्य प्रकटन',
      pb: 'ਚਹੁੰ ਯੁਗਾਂ ਵਿੱਚ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦਿਵਯ ਪ੍ਰਗਟਨ',
      en: 'Divine Manifestation of Satguru Kabir Saheb Across Four Yugas',
    },
    description: {
      hi: 'सतयुग में सत्यसुकृत, त्रेता में मुनिन्द्र, द्वापर में करुणामय और कलियुग में सतगुरु कबीर साहेब — चारों युगों में सत्यनाम की अखंड अमर ज्योति।',
      pb: 'ਸਤਯੁਗ ਵਿੱਚ ਸਤਯਸੁਕ੍ਰਿਤ, ਤ੍ਰੇਤਾ ਵਿੱਚ ਮੁਨਿੰਦਰ, ਦੁਆਪਰ ਵਿੱਚ ਕਰੁਣਾਮਯ ਤੇ ਕਲਯੁਗ ਵਿੱਚ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ — ਚਹੁੰ ਯੁਗਾਂ ਵਿੱਚ ਸਤਯਨਾਮ ਦੀ ਅਖੰਡ ਅਮਰ ਜੋਤੀ।',
      en: 'Satyasukrit in Satyuga, Munindra in Tretayuga, Karunamaya in Dwaparayuga, and Satguru Kabir Saheb in Kaliyuga — the eternal unbroken flame of Satyanaam across all four ages.',
    },
    category: 'चारों युग / मुख्य दर्शन',
  },
  {
    id: 'charo_yug_sahebji_01',
    url: '/images/charo_yug_sahebji_01.webp',
    title: {
      hi: 'चारों युगों में साहेब जी के पावन दर्शन',
      pb: 'ਚਹੁੰ ਯੁਗਾਂ ਵਿੱਚ ਸਾਹੇਬ ਜੀ ਦੇ ਪਾਵਨ ਦਰਸ਼ਨ',
      en: 'Sacred Darshan of Saheb Ji Across All Four Yugas',
    },
    description: {
      hi: 'सतयुग, त्रेता, द्वापर और कलियुग — चारों युगों में व्याप्त सतगुरु कबीर साहेब जी की अखंड महिमा, सत्यनाम उपदेश और शाश्वत मार्गदर्शन का दिव्य चित्रण।',
      pb: 'ਸਤਯੁਗ, ਤ੍ਰੇਤਾ, ਦੁਆਪਰ ਅਤੇ ਕਲਯੁਗ — ਚਹੁੰ ਯੁਗਾਂ ਵਿੱਚ ਵਿਆਪਕ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਜੀ ਦੀ ਅਖੰਡ ਮਹਿਮਾ, ਸਤਯਨਾਮ ਉਪਦੇਸ਼ ਅਤੇ ਅਟੱਲ ਮਾਰਗਦਰਸ਼ਨ ਦਾ ਪਾਵਨ ਚਿੱਤਰਣ।',
      en: 'A divine portrayal of Satguru Kabir Saheb Ji’s eternal glory, Satyanaam grace, and timeless spiritual guidance spanning across Satyuga, Tretayuga, Dwaparayuga, and Kaliyuga.',
    },
    category: 'चारों युग / मुख्य दर्शन',
  },
  {
    id: 'local-satguru-02',
    url: '/images/Satguru_ji_02.webp',
    title: {
      hi: 'सतगुरु कबीर साहेब पावन दर्शन २ — करुणा एवं भक्ति स्वरूप',
      pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਪਾਵਨ ਦਰਸ਼ਨ ੨ — ਕਰੁਣਾ ਤੇ ਭਗਤੀ ਸਰੂਪ',
      en: 'Satguru Kabir Saheb Sacred Darshan 2 — Grace & Devotion',
    },
    description: {
      hi: 'दया, क्षमा, शील और सत्यनाम सुमिरन की प्रेरणा देते हुए सतगुरु कबीर साहेब जी का शांत, करुणामय एवं पावन स्वरूप।',
      pb: 'ਦਇਆ, ਖਿਮਾ, ਸ਼ੀਲ ਅਤੇ ਸਤਯਨਾਮ ਸਿਮਰਨ ਦੀ ਪ੍ਰੇਰਨਾ ਦਿੰਦੇ ਹੋਏ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਜੀ ਦਾ ਸ਼ਾਂਤ, ਕਰੁਣਾਮਯ ਅਤੇ ਪਾਵਨ ਸਰੂਪ।',
      en: 'A serene and compassionate portrayal of Satguru Kabir Saheb inspiring mercy, forgiveness, humility, and steady Satyanaam remembrance.',
    },
    category: 'दिव्य दर्शन',
  },
  {
    id: 'local-satguru-03',
    url: '/images/Satguru_ji_03.webp',
    title: {
      hi: 'सतगुरु कबीर साहेब पावन दर्शन ३ — परम पावन स्वरूप झांकी',
      pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਪਾਵਨ ਦਰਸ਼ਨ ੩ — ਪਰਮ ਪਾਵਨ ਸਰੂਪ ਝਾਕੀ',
      en: 'Satguru Kabir Saheb Sacred Darshan 3 — Pawan Swaroop',
    },
    description: {
      hi: 'अमरलोक के दाता बंदीछोड़ सतगुरु कबीर साहेब जी का तेजस्वी एवं कल्याणकारी स्वरूप, जो साधक के अंतर्मन में शांति और निर्भयता का संचार करता है।',
      pb: 'ਅਮਰਲੋਕ ਦੇ ਦਾਤਾ ਬੰਦੀਛੋੜ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਜੀ ਦਾ ਤੇਜੱਸਵੀ ਅਤੇ ਕਲਿਆਣਕਾਰੀ ਸਰੂਪ, ਜੋ ਸਾਧਕ ਦੇ ਹਿਰਦੇ ਵਿੱਚ ਸ਼ਾਂਤੀ ਤੇ ਨਿਰਭੈਤਾ ਭਰਦਾ ਹੈ।',
      en: 'A radiant darshan of Bandichhod Satguru Kabir Saheb, Bestower of Amarlok, awakening inner stillness and fearless devotion within the seeker.',
    },
    category: 'दिव्य दर्शन',
  },
  {
    id: 'local-satguru-04',
    url: '/images/Satguruji_04.webp',
    title: {
      hi: 'सतगुरु कबीर साहेब पावन दर्शन ४ — अनंत ज्ञान एवं ध्यान स्वरूप',
      pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਪਾਵਨ ਦਰਸ਼ਨ ੪ — ਅਨੰਤ ਗਿਆਨ ਤੇ ਧਿਆਨ ਸਰੂਪ',
      en: 'Satguru Kabir Saheb Sacred Darshan 4 — Eternal Wisdom & Meditation',
    },
    description: {
      hi: 'सत्यनाम सारशब्द के प्रकाश और अंतर्मुखी सुरति-ध्यान की साधना को समर्पित सतगुरु कबीर साहेब जी का दिव्य दर्शन वॉलपेपर।',
      pb: 'ਸਤਯਨਾਮ ਸਾਰਸ਼ਬਦ ਦੇ ਪ੍ਰਕਾਸ਼ ਅਤੇ ਅੰਤਰਮੁਖੀ ਸੁਰਤਿ-ਧਿਆਨ ਦੀ ਸਾਧਨਾ ਨੂੰ ਸਮਰਪਿਤ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਜੀ ਦਾ ਦਿਵਯ ਦਰਸ਼ਨ ਵਾਲਪੇਪਰ।',
      en: 'A luminous meditation wallpaper of Satguru Kabir Saheb dedicated to inner Surat-Shabd awareness and the radiant truth of Satyanaam.',
    },
    category: 'दिव्य दर्शन',
  },
  {
    id: 'local-satguru-05',
    url: '/images/Satguru_ji_05.webp',
    title: {
      hi: 'सतगुरु कबीर साहेब पावन दर्शन ५ — पावन साधना कक्ष झांकी',
      pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਪਾਵਨ ਦਰਸ਼ਨ ੫ — ਪਾਵਨ ਸਾਧਨਾ ਕਕਸ਼ ਝਾਕੀ',
      en: 'Satguru Kabir Saheb Sacred Darshan 5 — Sacred Shrine Darshan',
    },
    description: {
      hi: 'प्रातः-संध्या नितनेम, चौका आरती और शांत सत्यनाम ध्यान कक्ष के लिए सतगुरु कबीर साहेब जी की पावन भक्तिमयी झांकी।',
      pb: 'ਪ੍ਰਭਾਤ-ਸੰਧਿਆ ਨਿਤਨੇਮ, ਚੌਕਾ ਆਰਤੀ ਅਤੇ ਸ਼ਾਂਤ ਸਤਯਨਾਮ ਧਿਆਨ ਕਕਸ਼ ਲਈ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਜੀ ਦੀ ਪਾਵਨ ਭਗਤੀਮਈ ਝਾਕੀ।',
      en: 'A devotional sanctuary wallpaper of Satguru Kabir Saheb ideal for daily Nitnem, Chouka Aarti, and peaceful Satyanaam contemplation.',
    },
    category: 'दिव्य दर्शन',
  },
  {
    id: 'local-sahebji-20',
    url: '/images/Sahebji_20.webp',
    title: {
      hi: 'सतगुरु कबीर साहेब एवं पावन आचार्य परंपरा दर्शन',
      pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਅਤੇ ਪਾਵਨ ਆਚਾਰਯ ਪਰੰਪਰਾ ਦਰਸ਼ਨ',
      en: 'Satguru Kabir Saheb & Sacred Acharya Parampara Darshan',
    },
    description: {
      hi: 'सतगुरु कबीर साहेब, धनी धर्मदास साहेब एवं पावन वंश बयालीस आचार्य परंपरा की दिव्य आध्यात्मिक झांकी जो सत्यनाम मार्ग का मार्गदर्शन करती है।',
      pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ, ਧਨੀ ਧਰਮਦਾਸ ਸਾਹੇਬ ਅਤੇ ਪਾਵਨ ਵੰਸ਼ ਬਿਆਲੀਸ ਆਚਾਰਯ ਪਰੰਪਰਾ ਦੀ ਦਿਵਯ ਝਾਕੀ ਜੋ ਸਤਯਨਾਮ ਮਾਰਗ ਦਾ ਮਾਰਗਦਰਸ਼ਨ ਕਰਦੀ ਹੈ।',
      en: 'A reverent spiritual portrayal honoring Satguru Kabir Saheb, Dhani Dharmadas Saheb, and the sacred Acharya lineage illuminating the path of Satyanaam.',
    },
    category: 'आचार्य परंपरा',
  },
  {
    id: 'local-ulta-variksh',
    url: '/images/Ulta_variksh.webp',
    title: {
      hi: 'उल्टा वृक्ष — सतगुरु कबीर साहेब मूल सिद्धांत चित्रण',
      pb: 'ਉਲਟਾ ਰੁੱਖ — ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਮੂਲ ਸਿਧਾਂਤ ਚਿੱਤਰਣ',
      en: 'Ulta Variksh (Inverted Tree) — Fundamental Spiritual Diagram',
    },
    description: {
      hi: 'अमरलोक के सत्यनाम रूपी परम मूल से उत्पन्न सृष्टि और सुरति-पंथ के गहन अध्यात्म को दर्शाने वाला पारंपरिक उल्टा वृक्ष तत्व-ज्ञान चित्र।',
      pb: 'ਅਮਰਲੋਕ ਦੇ ਸਤਯਨਾਮ ਰੂਪੀ ਪਰਮ ਮੂਲ ਤੋਂ ਉਤਪੰਨ ਸ੍ਰਿਸ਼ਟੀ ਅਤੇ ਸੁਰਤਿ-ਮਾਰਗ ਦੇ ਗਹਿਰੇ ਅਧਿਆਤਮ ਨੂੰ ਦਰਸਾਉਂਦਾ ਪਰੰਪਰਾਗਤ ਉਲਟਾ ਰੁੱਖ ਤੱਤ-ਗਿਆਨ ਚਿੱਤਰ।',
      en: 'The traditional Kabir Panth metaphysical illustration of the Inverted Tree, depicting creation rooted above in Amarlok and the ascent of consciousness through Satyanaam.',
    },
    category: 'मूल सिद्धांत',
  },
  {
    id: 'local-logo-main',
    url: '/images/saheb_world_logo_main.webp',
    title: {
      hi: 'साहेब वर्ल्ड — मुख्य पावन प्रतीक चिन्ह',
      pb: 'ਸਾਹੇਬ ਵਰਲਡ — ਮੁੱਖ ਪਾਵਨ ਪ੍ਰਤੀਕ ਚਿੰਨ੍ਹ',
      en: 'Saheb World — Official Sacred Emblem',
    },
    description: {
      hi: 'सत्यनाम, सतगुरु कबीर साहेब एवं अमरलोक की पावन स्मृति को समर्पित साहेब वर्ल्ड का आधिकारिक दिव्य प्रतीक चिन्ह।',
      pb: 'ਸਤਯਨਾਮ, ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਅਤੇ ਅਮਰਲੋਕ ਦੀ ਪਾਵਨ ਯਾਦ ਨੂੰ ਸਮਰਪਿਤ ਸਾਹੇਬ ਵਰਲਡ ਦਾ ਅਧਿਕਾਰਤ ਦਿਵਯ ਪ੍ਰਤੀਕ ਚਿੰਨ੍ਹ।',
      en: 'The official sacred emblem of Saheb World dedicated to Satyanaam, Satguru Kabir Saheb, and the eternal teachings of Amarlok.',
    },
    category: 'प्रतीक चिन्ह',
  },
  {
    id: 'local-seal-pb',
    url: '/images/seal_01.webp',
    title: {
      hi: 'साहेब वर्ल्ड पावन राजमुद्रा (पंजाबी संस्करण)',
      pb: 'ਸਾਹੇਬ ਵਰਲਡ ਪਾਵਨ ਰਾਜਮੁਦਰਾ (ਪੰਜਾਬੀ ਸੰਸਕਰਣ)',
      en: 'Saheb World Sacred Seal (Punjabi Edition)',
    },
    description: {
      hi: 'पंजाबी (गुरुमुखी) साधना प्रमाणपत्रों और पावन समर्पण पत्रों पर अंकित होने वाली सत्यनाम एवं साहेब बंदगी की आधिकारिक राजमुद्रा।',
      pb: 'ਪੰਜਾਬੀ (ਗੁਰਮੁਖੀ) ਸਾਧਨਾ ਸਰਟੀਫਿਕੇਟਾਂ ਅਤੇ ਪਾਵਨ ਸਮਰਪਣ ਪੱਤਰਾਂ ਉੱਤੇ ਅੰਕਿਤ ਹੋਣ ਵਾਲੀ ਸਤਯਨਾਮ ਤੇ ਸਾਹੇਬ ਬੰਦਗੀ ਦੀ ਅਧਿਕਾਰਤ ਰਾਜਮੁਦਰਾ।',
      en: 'The official Gurmukhi ceremonial seal of Satyanaam and Saheb Bandagi imprinted upon Punjabi Swadhyay certificates and dedication cards.',
    },
    category: 'प्रमाणपत्र मुहर',
  },
  {
    id: 'local-seal-hi',
    url: '/images/seal_02.webp',
    title: {
      hi: 'साहेब वर्ल्ड पावन राजमुद्रा (हिन्दी संस्करण)',
      pb: 'ਸਾਹੇਬ ਵਰਲਡ ਪਾਵਨ ਰਾਜਮੁਦਰਾ (ਹਿੰਦੀ ਸੰਸਕਰਣ)',
      en: 'Saheb World Sacred Seal (Hindi Edition)',
    },
    description: {
      hi: 'हिन्दी स्वाध्याय प्रमाणपत्रों, साखी कार्ड्स और पावन आध्यात्मिक सम्मान पत्रों की प्रामाणिक सतगुरु कबीर साहेब राजमुद्रा।',
      pb: 'ਹਿੰਦੀ ਸਵਾਧਿਆਏ ਸਰਟੀਫਿਕੇਟਾਂ, ਸਾਖੀ ਕਾਰਡਾਂ ਅਤੇ ਪਾਵਨ ਅਧਿਆਤਮਕ ਸਨਮਾਨ ਪੱਤਰਾਂ ਦੀ ਪ੍ਰਮਾਣਿਕ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਰਾਜਮੁਦਰਾ।',
      en: 'The authentic Devanagari ceremonial seal of Satguru Kabir Saheb gracing Hindi Swadhyay certificates and sacred scripture keepsakes.',
    },
    category: 'प्रमाणपत्र मुहर',
  },
  {
    id: 'local-seal-en',
    url: '/images/seal_03.webp',
    title: {
      hi: 'साहेब वर्ल्ड पावन राजमुद्रा (अंग्रेज़ी संस्करण)',
      pb: 'ਸਾਹੇਬ ਵਰਲਡ ਪਾਵਨ ਰਾਜਮੁਦਰਾ (ਅੰਗਰੇਜ਼ੀ ਸੰਸਕਰਣ)',
      en: 'Saheb World Sacred Seal (English Edition)',
    },
    description: {
      hi: 'अंग्रेज़ी स्वाध्याय प्रमाणपत्रों और वैश्विक साधक समुदाय के पावन दस्तावेजों के लिए सत्यनाम व साहेब बंदगी की आधिकारिक राजमुद्रा।',
      pb: 'ਅੰਗਰੇਜ਼ੀ ਸਵਾਧਿਆਏ ਸਰਟੀਫਿਕੇਟਾਂ ਅਤੇ ਵਿਸ਼ਵ-ਵਿਆਪੀ ਸਾਧਕ ਭਾਈਚਾਰੇ ਦੇ ਪਾਵਨ ਦਸਤਾਵੇਜ਼ਾਂ ਲਈ ਸਤਯਨਾਮ ਤੇ ਸਾਹੇਬ ਬੰਦਗੀ ਦੀ ਅਧਿਕਾਰਤ ਰਾਜਮੁਦਰਾ।',
      en: 'The official English ceremonial seal of Satyanaam and Saheb Bandagi used across global Swadhyay certificates and devotional publications.',
    },
    category: 'प्रमाणपत्र मुहर',
  },
  {
    id: 'local-sahebji-26',
    url: '/images/Sahebji_26.webp',
    title: {
      hi: 'सतगुरु कबीर साहेब पावन दिव्य स्वरूप',
      pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਪਾਵਨ ਦਿਵਯ ਸਰੂਪ',
      en: 'Satguru Kabir Saheb Sacred Swaroop Darshan',
    },
    description: {
      hi: 'सत्यनाम सार उपदेश दाता सतगुरु कबीर साहेब जी का पावन दिव्य स्वरूप दर्शन।',
      pb: 'ਸਤਯਨਾਮ ਸਾਰ ਉਪਦੇਸ਼ ਦਾਤਾ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਜੀ ਦਾ ਪਾਵਨ ਦਿਵਯ ਸਰੂਪ ਦਰਸ਼ਨ।',
      en: 'A divine sacred wallpaper of Satguru Kabir Saheb, bestower of the eternal truth of Satyanaam.',
    },
    category: 'दिव्य दर्शन',
  },
  {
    id: 'local-mansarovar-white-swan',
    url: '/images/Mansarovar_White_Swan.webp',
    title: {
      hi: 'मानसरोवर एवं श्वेत हंस — सुरति तत्व चित्रण',
      pb: 'ਮਾਨਸਰੋਵਰ ਤੇ ਚਿੱਟਾ ਹੰਸ — ਸੁਰਤਿ ਤੱਤ ਚਿੱਤਰਣ',
      en: 'Mansarovar & White Swan — Sacred Spiritual Theme',
    },
    description: {
      hi: 'निर्मल सुरति रूपी हंस और सत्यनाम के मानसरोवर में मुक्ता फल चुगने का पावन आध्यात्मिक प्रतीक।',
      pb: 'ਨਿਰਮਲ ਸੁਰਤਿ ਰੂਪੀ ਹੰਸ ਅਤੇ ਸਤਯਨਾਮ ਦੇ ਮਾਨਸਰੋਵਰ ਵਿੱਚ ਮੋਤੀ ਚੁਗਣ ਦਾ ਪਾਵਨ ਅਧਿਆਤਮਕ ਪ੍ਰਤੀਕ।',
      en: 'The spiritual allegory of the pure soul as a white swan diving in the sacred lake of Mansarovar and partaking of pearls of truth.',
    },
    category: 'स्टाइल एवं थीम्स',
  },
  {
    id: 'local-beautiful-scene',
    url: '/images/Beautiful_scene.webp',
    title: {
      hi: 'कुदरत का पावन सौंदर्य — शांत प्रकृति दृश्य',
      pb: 'ਕੁਦਰਤ ਦਾ ਪਾਵਨ ਸੁਹੱਪਣ — ਸ਼ਾਂਤ ਕੁਦਰਤ ਦ੍ਰਿਸ਼',
      en: 'Sacred Nature & Serene Landscape',
    },
    description: {
      hi: 'साहिब की अनुपम कुदरत का दिव्य शांत दृश्य, जो अंतर्मन में शांति और सहज ध्यान जगाता है।',
      pb: 'ਸਾਹਿਬ ਦੀ ਬੇਮਿਸਾਲ ਕੁਦਰਤ ਦਾ ਦਿਵਯ ਸ਼ਾਂਤ ਦ੍ਰਿਸ਼, ਜੋ ਅੰਤਰਮਨ ਵਿੱਚ ਸ਼ਾਂਤੀ ਤੇ ਸਹਿਜ ਧਿਆਨ ਜਗਾਉਂਦਾ ਹੈ।',
      en: 'A serene spiritual landscape celebrating the timeless harmony and quietude of nature.',
    },
    category: 'स्टाइल एवं थीम्स',
  },
  {
    id: 'local-beautiful-nature-scene-01',
    url: '/images/Beautiful_nature_scene_01.webp',
    title: {
      hi: 'पावन प्राकृतिक छटा — विविध वॉलपेपर',
      pb: 'ਪਾਵਨ ਕੁਦਰਤੀ ਛਟਾ — ਵਿਵਿਧ ਵਾਲਪੇਪਰ',
      en: 'Pawan Prakriti — Miscellaneous Wallpaper',
    },
    description: {
      hi: 'सत्यनाम ध्यान, मोबाइल होम स्क्रीन और शांत वातावरण हेतु पावन प्राकृतिक छटा।',
      pb: 'ਸਤਯਨਾਮ ਧਿਆਨ, ਮੋਬਾਈਲ ਹੋਮ ਸਕ੍ਰੀਨ ਤੇ ਸ਼ਾਂਤ ਵਾਤਾਵਰਣ ਲਈ ਪਾਵਨ ਕੁਦਰਤੀ ਛਟਾ।',
      en: 'A contemplative natural wallpaper for peaceful daily remembrance and meditation.',
    },
    category: 'विविध वॉलपेपर',
  },
  {
    id: 'local-nishan-saheb-01',
    url: '/images/Nishan_Saheb_01.webp',
    title: {
      hi: 'पावन निशान साहेब — सत्यनाम ध्वज',
      pb: 'ਪਾਵਨ ਨਿਸ਼ਾਨ ਸਾਹੇਬ — ਸਤਯਨਾਮ ਧਵਜ',
      en: 'Sacred Nishan Saheb — Divine Flag',
    },
    description: {
      hi: 'सत्य, अहिंसा, दया और सत्यनाम की अखंड विजय का पावन प्रतीक निशान साहेब।',
      pb: 'ਸੱਚ, ਅਹਿੰਸਾ, ਦਇਆ ਅਤੇ ਸਤਯਨਾਮ ਦੀ ਅਖੰਡ ਜਿੱਤ ਦਾ ਪਾਵਨ ਪ੍ਰਤੀਕ ਨਿਸ਼ਾਨ ਸਾਹੇਬ।',
      en: 'The sacred Nishan Saheb flag symbolizing the triumph of truth, compassion, and eternal Satyanaam.',
    },
    category: 'विविध वॉलपेपर',
  },
] as const;

const objectUrlCache = new Map<string, string>();
const inFlightResolutions = new Map<string, Promise<string>>();

function openMediaDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !window.indexedDB) {
      return reject(new Error('IndexedDB unavailable'));
    }
    const req = indexedDB.open(OFFLINE_MEDIA_DB_NAME, OFFLINE_MEDIA_DB_VERSION);
    req.onupgradeneeded = (ev) => {
      const db = (ev.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(OFFLINE_MEDIA_STORE_NAME)) {
        db.createObjectStore(OFFLINE_MEDIA_STORE_NAME, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('Failed to open offline media DB'));
  });
}

async function putMediaRecord(record: OfflineMediaRecord): Promise<void> {
  const db = await openMediaDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(OFFLINE_MEDIA_STORE_NAME, 'readwrite');
    tx.objectStore(OFFLINE_MEDIA_STORE_NAME).put(record);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error || new Error('Failed to store offline media file'));
  });
}

async function getMediaRecord(id: string): Promise<OfflineMediaRecord | null> {
  try {
    const db = await openMediaDB();
    return new Promise((resolve) => {
      const tx = db.transaction(OFFLINE_MEDIA_STORE_NAME, 'readonly');
      const req = tx.objectStore(OFFLINE_MEDIA_STORE_NAME).get(id);
      req.onsuccess = () => resolve((req.result as OfflineMediaRecord) || null);
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

export const getOfflineMediaRecord = getMediaRecord;

export async function deleteOfflineMedia(urlOrId: string): Promise<void> {
  const id = String(urlOrId || '').replace(/^offline-media:\/\//i, '').trim();
  if (!id) return;
  const cached = objectUrlCache.get(id);
  if (cached) {
    try {
      URL.revokeObjectURL(cached);
    } catch {}
    objectUrlCache.delete(id);
  }
  try {
    const db = await openMediaDB();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(OFFLINE_MEDIA_STORE_NAME, 'readwrite');
      tx.objectStore(OFFLINE_MEDIA_STORE_NAME).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {}
}

export async function listOfflineMediaEntries(): Promise<Array<Omit<OfflineMediaRecord, 'blob'>>> {
  try {
    const db = await openMediaDB();
    return new Promise((resolve) => {
      const tx = db.transaction(OFFLINE_MEDIA_STORE_NAME, 'readonly');
      const req = tx.objectStore(OFFLINE_MEDIA_STORE_NAME).getAll();
      req.onsuccess = () => {
        const rows = Array.isArray(req.result) ? (req.result as OfflineMediaRecord[]) : [];
        resolve(
          rows
            .map(({ blob: _b, ...meta }) => meta)
            .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
        );
      };
      req.onerror = () => resolve([]);
    });
  } catch {
    return [];
  }
}

/**
 * Compresses any uploaded image cleanly to WebP (or JPEG fallback) with max dimension 1600px.
 */
export async function compressOfflineImageBlob(
  file: File,
  maxDimension = 1600,
  quality = 0.85
): Promise<{ blob: Blob; mimeType: string }> {
  if (file.type === 'image/svg+xml') {
    return { blob: file, mimeType: 'image/svg+xml' };
  }

  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        let targetW = img.naturalWidth || img.width || maxDimension;
        let targetH = img.naturalHeight || img.height || maxDimension;
        if (targetW > maxDimension || targetH > maxDimension) {
          const ratio = Math.min(maxDimension / targetW, maxDimension / targetH);
          targetW = Math.max(1, Math.round(targetW * ratio));
          targetH = Math.max(1, Math.round(targetH * ratio));
        }

        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          URL.revokeObjectURL(objectUrl);
          return resolve({ blob: file, mimeType: file.type || 'image/jpeg' });
        }
        ctx.drawImage(img, 0, 0, targetW, targetH);

        const tryEncode = (mime: 'image/webp' | 'image/jpeg') => {
          canvas.toBlob(
            (encodedBlob) => {
              if (!encodedBlob || (mime === 'image/webp' && encodedBlob.type !== 'image/webp')) {
                if (mime === 'image/webp') {
                  tryEncode('image/jpeg');
                } else {
                  URL.revokeObjectURL(objectUrl);
                  resolve({ blob: file, mimeType: file.type || 'image/jpeg' });
                }
                return;
              }
              URL.revokeObjectURL(objectUrl);
              resolve({ blob: encodedBlob, mimeType: mime });
            },
            mime,
            quality
          );
        };

        tryEncode('image/webp');
      } catch (err) {
        URL.revokeObjectURL(objectUrl);
        reject(err);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve({ blob: file, mimeType: file.type || 'image/jpeg' });
    };
    img.src = objectUrl;
  });
}

export function detectOfflineMediaKind(file: File, forcedKind?: OfflineMediaKind): OfflineMediaKind {
  if (forcedKind) return forcedKind;
  const t = (file.type || '').toLowerCase();
  const n = (file.name || '').toLowerCase();
  if (t.startsWith('audio/') || /\.(mp3|wav|m4a|aac|ogg|flac|opus)$/i.test(n)) return 'audio';
  if (t.startsWith('video/') || /\.(mp4|webm|mov|m4v|mkv)$/i.test(n)) return 'video';
  return 'image';
}

/**
 * Saves an Image (auto-compressed WebP/JPEG max 1600px), Audio, or Video directly into IndexedDB
 * (`sahebworld_offline_media_db`) and returns an `offline-media://<id>` URI + active Blob URL.
 */
export async function saveOfflineMediaFile(
  file: File,
  forcedKind?: OfflineMediaKind
): Promise<OfflineMediaSaveResult> {
  const kind = detectOfflineMediaKind(file, forcedKind);
  let blobToStore: Blob = file;
  let mimeType = file.type || (kind === 'audio' ? 'audio/mpeg' : kind === 'video' ? 'video/mp4' : 'image/jpeg');

  if (kind === 'image') {
    const compressed = await compressOfflineImageBlob(file, 1600, 0.85);
    blobToStore = compressed.blob;
    mimeType = compressed.mimeType;
  }

  const rand = Math.random().toString(36).slice(2, 8);
  const id = `${kind}_${Date.now()}_${rand}`;
  const record: OfflineMediaRecord = {
    id,
    kind,
    mimeType,
    fileName: file.name || `${kind}_${id}`,
    sizeBytes: blobToStore.size,
    createdAt: Date.now(),
    blob: blobToStore,
  };

  await putMediaRecord(record);
  const objectUrl = URL.createObjectURL(blobToStore);
  objectUrlCache.set(id, objectUrl);

  return {
    id,
    mediaUrl: `offline-media://${id}`,
    objectUrl,
    kind,
    mimeType,
    fileName: record.fileName,
    sizeBytes: record.sizeBytes,
  };
}

/**
 * Maps any known or leftover Cloudinary URL to its bundled `/images/...` offline asset.
 * Non-Cloudinary URLs (`offline-media://`, `offline-blob://`, `/images/...`, `data:`, etc.) pass through unchanged.
 */
export function mapCloudinaryToLocalAsset(
  rawUrl: string | undefined | null,
  fallbackLocalPath = '/images/Charoyug_01.webp'
): string {
  if (!rawUrl || typeof rawUrl !== 'string') return '';
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';

  // Explicitly rewrite broken 404 Satguru_ji_01 reference everywhere
  if (/Satguru(?:_ji)?[_\s-]*0?1(?=[._/?#-]|$)/i.test(trimmed)) {
    return '/images/Charoyug_01.webp';
  }
  if (/Satguru_ji_04/i.test(trimmed)) {
    return '/images/Satguruji_04.webp';
  }

  if (!/cloudinary\.com/i.test(trimmed)) {
    return trimmed;
  }

  const lower = trimmed.toLowerCase();
  if (lower.includes('saheb_world_logo_main')) return '/images/saheb_world_logo_main.webp';
  if (lower.includes('seal_01')) return '/images/seal_01.webp';
  if (lower.includes('seal_02')) return '/images/seal_02.webp';
  if (lower.includes('seal_03')) return '/images/seal_03.webp';
  if (lower.includes('charo_yug_sahebji_01')) return '/images/charo_yug_sahebji_01.webp';
  if (lower.includes('charoyug_01')) return '/images/Charoyug_01.webp';
  if (lower.includes('satguru_ji_02')) return '/images/Satguru_ji_02.webp';
  if (lower.includes('satguru_ji_03')) return '/images/Satguru_ji_03.webp';
  if (lower.includes('satguruji_04') || lower.includes('satguru_ji_04')) return '/images/Satguruji_04.webp';
  if (lower.includes('satguru_ji_05')) return '/images/Satguru_ji_05.webp';
  if (lower.includes('sahebji_20')) return '/images/Sahebji_20.webp';
  if (lower.includes('ulta_variksh')) return '/images/Ulta_variksh.webp';

  // Placeholder / audio / video Cloudinary links have no offline image equivalent
  if (
    lower.includes('your-cloud') ||
    lower.includes('/video/upload/') ||
    /\.(mp4|webm|mov|mp3|wav|m4a|aac|ogg)(?:[?#]|$)/i.test(lower)
  ) {
    return '';
  }

  return fallbackLocalPath;
}

export function normalizeOfflineImageUrl(rawUrl: string | undefined | null): string {
  return mapCloudinaryToLocalAsset(rawUrl);
}

/**
 * Strips/replaces all embedded `res.cloudinary.com` or `*.cloudinary.com` URLs inside serialized JSON or strings.
 */
export function sanitizeSerializedCloudinaryStrings(text: string): string {
  if (!text || !/cloudinary\.com|cloudinary_image/i.test(text)) return text;
  const replacedUrls = text.replace(
    /https?:\/\/(?:[a-z0-9-]+\.)*cloudinary\.com\/[^\s"'<>\\)]+/gi,
    (matchedUrl) => mapCloudinaryToLocalAsset(matchedUrl)
  );
  return replacedUrls.replace(/"type"\s*:\s*"cloudinary_image"/gi, '"type": "local_image"');
}

export function getSyncOfflineMediaUrl(rawUrl: string | undefined | null): string {
  const mapped = mapCloudinaryToLocalAsset(rawUrl);
  if (!mapped) return '';
  if (mapped.startsWith('offline-media://')) {
    const id = mapped.slice('offline-media://'.length).trim();
    return objectUrlCache.get(id) || '';
  }
  return mapped;
}

export async function resolveOfflineMediaUrl(rawUrl: string | undefined | null): Promise<string> {
  const mapped = mapCloudinaryToLocalAsset(rawUrl);
  if (!mapped) return '';

  if (mapped.startsWith('offline-blob://')) {
    return (await getOfflinePlayableUrl(mapped)) || '';
  }

  if (!mapped.startsWith('offline-media://')) {
    return mapped;
  }

  const id = mapped.slice('offline-media://'.length).trim();
  if (!id) return '';

  const cached = objectUrlCache.get(id);
  if (cached) return cached;

  const existingPromise = inFlightResolutions.get(id);
  if (existingPromise) return existingPromise;

  const p = (async () => {
    try {
      const rec = await getMediaRecord(id);
      if (rec?.blob) {
        const objUrl = URL.createObjectURL(rec.blob);
        objectUrlCache.set(id, objUrl);
        return objUrl;
      }
      return '';
    } finally {
      inFlightResolutions.delete(id);
    }
  })();

  inFlightResolutions.set(id, p);
  return p;
}

/**
 * React hook resolving `offline-media://`, `offline-blob://`, local `/images/...`, and fallback URLs
 * seamlessly for offline <img>, <audio>, and <video> tags.
 */
export function useOfflineMediaUrl(
  rawUrl: string | undefined | null,
  fallbackUrl = '/images/Charoyug_01.webp'
): string {
  const [resolved, setResolved] = useState<string>(() => {
    const sync = getSyncOfflineMediaUrl(rawUrl);
    if (sync) return sync;
    if (rawUrl && /^offline-(?:media|blob):\/\//i.test(rawUrl.trim())) return '';
    return fallbackUrl;
  });

  useEffect(() => {
    let active = true;
    const mapped = mapCloudinaryToLocalAsset(rawUrl);
    if (!mapped) {
      setResolved(fallbackUrl);
      return;
    }

    if (!/^offline-(?:media|blob):\/\//i.test(mapped)) {
      setResolved(mapped);
      return;
    }

    const sync = getSyncOfflineMediaUrl(mapped);
    if (sync) {
      setResolved(sync);
      return;
    }

    resolveOfflineMediaUrl(mapped)
      .then((blobUrl) => {
        if (!active) return;
        setResolved(blobUrl || fallbackUrl);
      })
      .catch(() => {
        if (active) setResolved(fallbackUrl);
      });

    return () => {
      active = false;
    };
  }, [rawUrl, fallbackUrl]);

  return resolved;
}

export function isValidOfflineAudioUrl(url: string | undefined | null): boolean {
  const s = String(url || '').trim();
  if (!s || /cloudinary\.com/i.test(s)) return false;
  return (
    s.startsWith('offline-media://') ||
    s.startsWith('offline-blob://') ||
    s.startsWith('data:audio/') ||
    s.startsWith('/') ||
    /^https?:\/\//i.test(s)
  );
}

export function isValidVideoMediaUrl(url: string | undefined | null): boolean {
  const s = String(url || '').trim();
  if (!s || /cloudinary\.com/i.test(s)) return false;
  if (s.startsWith('offline-media://') || s.startsWith('offline-blob://') || s.startsWith('data:video/')) {
    return true;
  }
  if (s.startsWith('/')) {
    return /\.(mp4|webm|mov|m4v)(?:[?#]|$)/i.test(s);
  }
  const cleanPath = s.split('?')[0].split('#')[0].toLowerCase();
  return /\.(mp4|webm|mov|m4v)$/i.test(cleanPath);
}

function sanitizeUnknownObjectDeep(value: unknown): { changed: boolean; next: unknown } {
  if (typeof value === 'string') {
    if (/cloudinary\.com|cloudinary_image/i.test(value)) {
      const nextStr = sanitizeSerializedCloudinaryStrings(value);
      return { changed: nextStr !== value, next: nextStr };
    }
    return { changed: false, next: value };
  }
  if (Array.isArray(value)) {
    let changed = false;
    const nextArr = value.map((item) => {
      const res = sanitizeUnknownObjectDeep(item);
      if (res.changed) changed = true;
      return res.next;
    });
    return { changed, next: changed ? nextArr : value };
  }
  if (value && typeof value === 'object') {
    let changed = false;
    const nextObj: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (k === 'type' && v === 'cloudinary_image') {
        changed = true;
        nextObj[k] = 'local_image';
        continue;
      }
      const res = sanitizeUnknownObjectDeep(v);
      if (res.changed) changed = true;
      nextObj[k] = res.next;
    }
    return { changed, next: changed ? nextObj : value };
  }
  return { changed: false, next: value };
}

async function scrubIndexedDBStore(dbName: string, storeName: string): Promise<void> {
  if (typeof window === 'undefined' || !window.indexedDB) return;
  try {
    if (typeof indexedDB.databases === 'function') {
      const dbs = await indexedDB.databases();
      if (!dbs.some((d) => d.name === dbName)) return;
    }
    const db = await new Promise<IDBDatabase | null>((resolve) => {
      const req = indexedDB.open(dbName);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
      req.onupgradeneeded = () => {
        // Do not create empty DBs on migration pass
        try {
          req.transaction?.abort();
        } catch {}
        resolve(null);
      };
    });
    if (!db) return;
    if (!db.objectStoreNames.contains(storeName)) {
      db.close();
      return;
    }
    await new Promise<void>((resolve) => {
      try {
        const tx = db.transaction(storeName, 'readwrite');
        const store = tx.objectStore(storeName);
        const getAllReq = store.getAll();
        getAllReq.onsuccess = () => {
          const rows = Array.isArray(getAllReq.result) ? getAllReq.result : [];
          for (const row of rows) {
            const res = sanitizeUnknownObjectDeep(row);
            if (res.changed) {
              try {
                store.put(res.next);
              } catch {}
            }
          }
        };
        tx.oncomplete = () => {
          db.close();
          resolve();
        };
        tx.onerror = () => {
          db.close();
          resolve();
        };
      } catch {
        db.close();
        resolve();
      }
    });
  } catch {}
}

/**
 * Automatic one-time migration cleanup on startup:
 * Strips/replaces any leftover `cloudinary.com` URLs stored inside localStorage or IndexedDB
 * admin slots and cached media galleries with their clean local `/images/` equivalents.
 */
export async function runOneTimeCloudinaryMigrationCleanup(): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  try {
    if (localStorage.getItem(CLOUDINARY_MIGRATION_FLAG_KEY) === 'done') {
      return false;
    }

    let cleanedAny = false;
    const keys: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key) keys.push(key);
    }

    for (const key of keys) {
      try {
        const raw = localStorage.getItem(key);
        if (!raw || !/cloudinary\.com|cloudinary_image/i.test(raw)) continue;
        const sanitized = sanitizeSerializedCloudinaryStrings(raw);
        if (sanitized !== raw) {
          localStorage.setItem(key, sanitized);
          cleanedAny = true;
        }
      } catch {}
    }

    await Promise.all([
      scrubIndexedDBStore('SahebWorldMasterDB', 'slots'),
      scrubIndexedDBStore('sahebworld_admin_injector_db', 'slots'),
      scrubIndexedDBStore('sahebworld_sacred_media', 'portraits'),
    ]);

    localStorage.setItem(CLOUDINARY_MIGRATION_FLAG_KEY, 'done');
    return cleanedAny;
  } catch {
    return false;
  }
}

export function formatOfflineMediaSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB';
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
