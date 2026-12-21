import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy,
  limit,
  serverTimestamp,
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, auth, storage, handleFirestoreError, OperationType } from '../lib/firebase';
import { isAdminAuthenticated, isAuthorizedAdminEmail } from './adminAuth';
import { compressDarshanImage } from './customPortraitStore';
import { sanitizeSacredText } from '../utils/textSanitizer';
import { purifyCommentaryText } from '../utils/sahebDataStore';
import { mapCloudinaryToLocalAsset, saveOfflineMediaFile } from './offlineMediaStore';
import { pinAudioBlobForOffline, pinAudioForOffline } from './offlineAudioCache';

function normalizeMediaCommentary(text: string, lang: 'hi' | 'pb' | 'en' = 'hi'): string {
  const purified = purifyCommentaryText(text, lang);
  return lang === 'hi' ? sanitizeSacredText(purified) : purified.trim();
}

export type SacredMediaType = 'audio' | 'video' | 'image';

export interface SacredMediaItem {
  id: string;
  mediaType: SacredMediaType;
  title: string;
  titlePb?: string;
  titleEn?: string;
  description?: string;
  descriptionPb?: string;
  descriptionEn?: string;
  category?: string;
  tags?: string[];
  speakerOrArtist?: string;
  duration?: string;
  mediaUrl: string;
  youtubeId?: string;
  createdAt: string;
  updatedAt: string;
  updatedBy: string;
}

export function isObsoleteMediaUrl(url?: string): boolean {
  return Boolean(
    url &&
      /Satguru(?:_ji)?[_\s-]*0?1(?=[._/?#-]|$)|Satguru%20_?0?1|satguru[-_\s]+01/i.test(url)
  );
}

export function isObsoleteSacredMediaItem(it?: Partial<SacredMediaItem> | null): boolean {
  if (!it) return true;
  if (it.id && /^(sm_)?satguru[-_]?(ji[-_]?)?0?1$/i.test(it.id.trim())) return true;
  if (isObsoleteMediaUrl(it.mediaUrl)) return true;
  const url = String(it.mediaUrl || '');
  const isCharoyug = /Charoyug_01/i.test(url);
  if (!isCharoyug && it.title) {
    const t = it.title.trim();
    if (
      /^satguru[\s_-]*0?1$/i.test(t) ||
      /^सतगुरु\s*कबीर\s*साहेब\s*पावन\s*दर्शन\s*१$/i.test(t) ||
      /^Satguru\s+Kabir\s+Saheb\s+Sacred\s+Darshan\s+1$/i.test(t)
    ) {
      return true;
    }
  }
  return false;
}

const SACRED_MEDIA_COLLECTION = 'sacred_media';
const LOCAL_CACHE_KEY = 'sahebworld_sacred_media_cache_v1';
const MAX_DIRECT_DATA_URL_LENGTH = 700_000;

type MediaListener = (items: SacredMediaItem[]) => void;
const listeners = new Set<MediaListener>();

export const CANONICAL_CLOUD_IMAGES: SacredMediaItem[] = [
  {
    id: 'sm_charoyug_01',
    mediaType: 'image',
    title: 'चारों युगों में सतगुरु कबीर साहेब दिव्य प्रकटन',
    titlePb: 'ਚਹੁੰ ਯੁਗਾਂ ਵਿੱਚ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦਿਵਯ ਪ੍ਰਗਟਨ',
    titleEn: 'Divine Manifestation of Satguru Kabir Saheb Across Four Yugas',
    description: 'सतयुग में सत्यसुकृत, त्रेता में मुनिन्द्र, द्वापर में करुणामय और कलियुग में सतगुरु कबीर साहेब — चारों युगों में सत्यनाम की अखंड अमर ज्योति।',
    descriptionPb: 'ਸਤਯੁਗ ਵਿੱਚ ਸਤਯਸੁਕ੍ਰਿਤ, ਤ੍ਰੇਤਾ ਵਿੱਚ ਮੁਨਿੰਦਰ, ਦੁਆਪਰ ਵਿੱਚ ਕਰੁਣਾਮਯ ਤੇ ਕਲਯੁਗ ਵਿੱਚ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ — ਚਹੁੰ ਯੁਗਾਂ ਵਿੱਚ ਸਤਯਨਾਮ ਦੀ ਅਖੰਡ ਅਮਰ ਜੋਤੀ।',
    descriptionEn: 'Satyasukrit in Satyuga, Munindra in Tretayuga, Karunamaya in Dwaparayuga, and Satguru Kabir Saheb in Kaliyuga — the eternal unbroken flame of Satyanaam across all four ages.',
    category: 'दिव्य दर्शन',
    tags: ['darshan', 'charoyug', 'teerth', 'wallpaper'],
    speakerOrArtist: 'सतगुरु कबीर साहेब',
    duration: '',
    mediaUrl: '/images/Charoyug_01.webp',
    createdAt: new Date('2026-12-15T12:00:00Z').toISOString(),
    updatedAt: new Date('2026-12-15T12:00:00Z').toISOString(),
    updatedBy: 'smongia76@gmail.com',
  },
  {
    id: 'sm_charo_yug_sahebji_01',
    mediaType: 'image',
    title: 'चारों युगों में साहेब जी के पावन दर्शन',
    titlePb: 'ਚਹੁੰ ਯੁਗਾਂ ਵਿੱਚ ਸਾਹੇਬ ਜੀ ਦੇ ਪਾਵਨ ਦਰਸ਼ਨ',
    titleEn: 'Sacred Darshan of Saheb Ji Across All Four Yugas',
    description: 'सतयुग, त्रेता, द्वापर और कलियुग — चारों युगों में व्याप्त सतगुरु कबीर साहेब जी की अखंड महिमा, सत्यनाम उपदेश और शाश्वत मार्गदर्शन का दिव्य चित्रण।',
    descriptionPb: 'ਸਤਯੁਗ, ਤ੍ਰੇਤਾ, ਦੁਆਪਰ ਅਤੇ ਕਲਯੁਗ — ਚਹੁੰ ਯੁਗਾਂ ਵਿੱਚ ਵਿਆਪਕ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਜੀ ਦੀ ਅਖੰਡ ਮਹਿਮਾ, ਸਤਯਨਾਮ ਉਪਦੇਸ਼ ਅਤੇ ਅਟੱਲ ਮਾਰਗਦਰਸ਼ਨ ਦਾ ਪਾਵਨ ਚਿੱਤਰਣ।',
    descriptionEn: 'A divine portrayal of Satguru Kabir Saheb Ji’s eternal glory, Satyanaam grace, and timeless spiritual guidance spanning across Satyuga, Tretayuga, Dwaparayuga, and Kaliyuga.',
    category: 'दिव्य दर्शन',
    tags: ['darshan', 'charo-yug', 'teerth', 'wallpaper'],
    speakerOrArtist: 'सतगुरु कबीर साहेब',
    duration: '',
    mediaUrl: '/images/charo_yug_sahebji_01.webp',
    createdAt: new Date('2026-12-15T11:30:00Z').toISOString(),
    updatedAt: new Date('2026-12-15T11:30:00Z').toISOString(),
    updatedBy: 'smongia76@gmail.com',
  },
  {
    id: 'sm_satguru_02',
    mediaType: 'image',
    title: 'सतगुरु कबीर साहेब पावन दर्शन २ — करुणा एवं भक्ति स्वरूप',
    titlePb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਪਾਵਨ ਦਰਸ਼ਨ ੨ — ਕਰੁਣਾ ਤੇ ਭਗਤੀ ਸਰੂਪ',
    titleEn: 'Satguru Kabir Saheb Sacred Darshan 2 — Grace & Devotion',
    description: 'दया, क्षमा, शील और सत्यनाम सुमिरन की प्रेरणा देते हुए सतगुरु कबीर साहेब जी का शांत, करुणामय एवं पावन स्वरूप।',
    descriptionPb: 'ਦਇਆ, ਖਿਮਾ, ਸ਼ੀਲ ਅਤੇ ਸਤਯਨਾਮ ਸਿਮਰਨ ਦੀ ਪ੍ਰੇਰਨਾ ਦਿੰਦੇ ਹੋਏ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਜੀ ਦਾ ਸ਼ਾਂਤ, ਕਰੁਣਾਮਯ ਅਤੇ ਪਾਵਨ ਸਰੂਪ।',
    descriptionEn: 'A serene and compassionate portrayal of Satguru Kabir Saheb inspiring mercy, forgiveness, humility, and steady Satyanaam remembrance.',
    category: 'दिव्य दर्शन',
    tags: ['darshan', 'wallpaper', 'teerth'],
    speakerOrArtist: 'सतगुरु कबीर साहेब',
    duration: '',
    mediaUrl: '/images/Satguru_ji_02.webp',
    createdAt: new Date('2026-12-15T11:00:00Z').toISOString(),
    updatedAt: new Date('2026-12-15T11:00:00Z').toISOString(),
    updatedBy: 'smongia76@gmail.com',
  },
  {
    id: 'sm_satguru_03',
    mediaType: 'image',
    title: 'सतगुरु कबीर साहेब पावन दर्शन ३ — परम पावन स्वरूप झांकी',
    titlePb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਪਾਵਨ ਦਰਸ਼ਨ ੩ — ਪਰਮ ਪਾਵਨ ਸਰੂਪ ਝਾਕੀ',
    titleEn: 'Satguru Kabir Saheb Sacred Darshan 3 — Pawan Swaroop',
    description: 'अमरलोक के दाता बंदीछोड़ सतगुरु कबीर साहेब जी का तेजस्वी एवं कल्याणकारी स्वरूप, जो साधक के अंतर्मन में शांति और निर्भयता का संचार करता है।',
    descriptionPb: 'ਅਮਰਲੋਕ ਦੇ ਦਾਤਾ ਬੰਦੀਛੋੜ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਜੀ ਦਾ ਤੇਜੱਸਵੀ ਅਤੇ ਕਲਿਆਣਕਾਰੀ ਸਰੂਪ, ਜੋ ਸਾਧਕ ਦੇ ਹਿਰਦੇ ਵਿੱਚ ਸ਼ਾਂਤੀ ਤੇ ਨਿਰਭੈਤਾ ਭਰਦਾ ਹੈ।',
    descriptionEn: 'A radiant darshan of Bandichhod Satguru Kabir Saheb, Bestower of Amarlok, awakening inner stillness and fearless devotion within the seeker.',
    category: 'दिव्य दर्शन',
    tags: ['darshan', 'wallpaper', 'teerth'],
    speakerOrArtist: 'सतगुरु कबीर साहेब',
    duration: '',
    mediaUrl: '/images/Satguru_ji_03.webp',
    createdAt: new Date('2026-12-15T10:00:00Z').toISOString(),
    updatedAt: new Date('2026-12-15T10:00:00Z').toISOString(),
    updatedBy: 'smongia76@gmail.com',
  },
  {
    id: 'sm_satguru_04',
    mediaType: 'image',
    title: 'सतगुरु कबीर साहेब पावन दर्शन ४ — अनंत ज्ञान एवं ध्यान स्वरूप',
    titlePb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਪਾਵਨ ਦਰਸ਼ਨ ੪ — ਅਨੰਤ ਗਿਆਨ ਤੇ ਧਿਆਨ ਸਰੂਪ',
    titleEn: 'Satguru Kabir Saheb Sacred Darshan 4 — Eternal Wisdom & Meditation',
    description: 'सत्यनाम सारशब्द के प्रकाश और अंतर्मुखी सुरति-ध्यान की साधना को समर्पित सतगुरु कबीर साहेब जी का दिव्य दर्शन वॉलपेपर।',
    descriptionPb: 'ਸਤਯਨਾਮ ਸਾਰਸ਼ਬਦ ਦੇ ਪ੍ਰਕਾਸ਼ ਅਤੇ ਅੰਤਰਮੁਖੀ ਸੁਰਤਿ-ਧਿਆਨ ਦੀ ਸਾਧਨਾ ਨੂੰ ਸਮਰਪਿਤ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਜੀ ਦਾ ਦਿਵਯ ਦਰਸ਼ਨ ਵਾਲਪੇਪਰ।',
    descriptionEn: 'A luminous meditation wallpaper of Satguru Kabir Saheb dedicated to inner Surat-Shabd awareness and the radiant truth of Satyanaam.',
    category: 'दिव्य दर्शन',
    tags: ['darshan', 'wallpaper', 'teerth'],
    speakerOrArtist: 'सतगुरु कबीर साहेब',
    duration: '',
    mediaUrl: '/images/Satguruji_04.webp',
    createdAt: new Date('2026-12-15T09:00:00Z').toISOString(),
    updatedAt: new Date('2026-12-15T09:00:00Z').toISOString(),
    updatedBy: 'smongia76@gmail.com',
  },
  {
    id: 'sm_satguru_05',
    mediaType: 'image',
    title: 'सतगुरु कबीर साहेब पावन दर्शन ५ — पावन साधना कक्ष झांकी',
    titlePb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਪਾਵਨ ਦਰਸ਼ਨ ੫ — ਪਾਵਨ ਸਾਧਨਾ ਕਕਸ਼ ਝਾਕੀ',
    titleEn: 'Satguru Kabir Saheb Sacred Darshan 5 — Sacred Shrine Darshan',
    description: 'प्रातः-संध्या नितनेम, चौका आरती और शांत सत्यनाम ध्यान कक्ष के लिए सतगुरु कबीर साहेब जी की पावन भक्तिमयी झांकी।',
    descriptionPb: 'ਪ੍ਰਭਾਤ-ਸੰਧਿਆ ਨਿਤਨੇਮ, ਚੌਕਾ ਆਰਤੀ ਅਤੇ ਸ਼ਾਂਤ ਸਤਯਨਾਮ ਧਿਆਨ ਕਕਸ਼ ਲਈ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਜੀ ਦੀ ਪਾਵਨ ਭਗਤੀਮਈ ਝਾਕੀ।',
    descriptionEn: 'A devotional sanctuary wallpaper of Satguru Kabir Saheb ideal for daily Nitnem, Chouka Aarti, and peaceful Satyanaam contemplation.',
    category: 'दिव्य दर्शन',
    tags: ['darshan', 'wallpaper', 'teerth'],
    speakerOrArtist: 'सतगुरु कबीर साहेब',
    duration: '',
    mediaUrl: '/images/Satguru_ji_05.webp',
    createdAt: new Date('2026-12-15T08:00:00Z').toISOString(),
    updatedAt: new Date('2026-12-15T08:00:00Z').toISOString(),
    updatedBy: 'smongia76@gmail.com',
  },
  {
    id: 'sm_sahebji_20',
    mediaType: 'image',
    title: 'सतगुरु कबीर साहेब एवं पावन आचार्य परंपरा दर्शन',
    titlePb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਅਤੇ ਪਾਵਨ ਆਚਾਰਯ ਪਰੰਪਰਾ ਦਰਸ਼ਨ',
    titleEn: 'Satguru Kabir Saheb & Sacred Acharya Parampara Darshan',
    description: 'सतगुरु कबीर साहेब, धनी धर्मदास साहेब एवं पावन वंश बयालीस आचार्य परंपरा की दिव्य आध्यात्मिक झांकी जो सत्यनाम मार्ग का मार्गदर्शन करती है।',
    descriptionPb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ, ਧਨੀ ਧਰਮਦਾਸ ਸਾਹੇਬ ਅਤੇ ਪਾਵਨ ਵੰਸ਼ ਬਿਆਲੀਸ ਆਚਾਰਯ ਪਰੰਪਰਾ ਦੀ ਦਿਵਯ ਝਾਕੀ ਜੋ ਸਤਯਨਾਮ ਮਾਰਗ ਦਾ ਮਾਰਗਦਰਸ਼ਨ ਕਰਦੀ ਹੈ।',
    descriptionEn: 'A reverent spiritual portrayal honoring Satguru Kabir Saheb, Dhani Dharmadas Saheb, and the sacred Acharya lineage illuminating the path of Satyanaam.',
    category: 'आचार्य परंपरा',
    tags: ['darshan', 'acharya-parampara', 'teerth', 'wallpaper'],
    speakerOrArtist: 'सतगुरु कबीर साहेब',
    duration: '',
    mediaUrl: '/images/Sahebji_20.webp',
    createdAt: new Date('2026-12-15T07:30:00Z').toISOString(),
    updatedAt: new Date('2026-12-15T07:30:00Z').toISOString(),
    updatedBy: 'smongia76@gmail.com',
  },
  {
    id: 'sm_ulta_variksh',
    mediaType: 'image',
    title: 'उल्टा वृक्ष — सतगुरु कबीर साहेब मूल सिद्धांत चित्रण',
    titlePb: 'ਉਲਟਾ ਰੁੱਖ — ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਮੂਲ ਸਿਧਾਂਤ ਚਿੱਤਰਣ',
    titleEn: 'Ulta Variksh (Inverted Tree) — Fundamental Spiritual Diagram',
    description: 'अमरलोक के सत्यनाम रूपी परम मूल से उत्पन्न सृष्टि और सुरति-पंथ के गहन अध्यात्म को दर्शाने वाला पारंपरिक उल्टा वृक्ष तत्व-ज्ञान चित्र।',
    descriptionPb: 'ਅਮਰਲੋਕ ਦੇ ਸਤਯਨਾਮ ਰੂਪੀ ਪਰਮ ਮੂਲ ਤੋਂ ਉਤਪੰਨ ਸ੍ਰਿਸ਼ਟੀ ਅਤੇ ਸੁਰਤਿ-ਮਾਰਗ ਦੇ ਗਹਿਰੇ ਅਧਿਆਤਮ ਨੂੰ ਦਰਸਾਉਂਦਾ ਪਰੰਪਰਾਗਤ ਉਲਟਾ ਰੁੱਖ ਤੱਤ-ਗਿਆਨ ਚਿੱਤਰ।',
    descriptionEn: 'The traditional Kabir Panth metaphysical illustration of the Inverted Tree, depicting creation rooted above in Amarlok and the ascent of consciousness through Satyanaam.',
    category: 'मूल सिद्धांत',
    tags: ['darshan', 'teerth', 'wallpaper', 'siddhant'],
    speakerOrArtist: 'सतगुरु कबीर साहेब',
    duration: '',
    mediaUrl: '/images/Ulta_variksh.webp',
    createdAt: new Date('2026-12-15T07:00:00Z').toISOString(),
    updatedAt: new Date('2026-12-15T07:00:00Z').toISOString(),
    updatedBy: 'smongia76@gmail.com',
  },
  {
    id: 'sm_logo_main',
    mediaType: 'image',
    title: 'साहेब वर्ल्ड — मुख्य पावन प्रतीक चिन्ह',
    titlePb: 'ਸਾਹੇਬ ਵਰਲਡ — ਮੁੱਖ ਪਾਵਨ ਪ੍ਰਤੀਕ ਚਿੰਨ੍ਹ',
    titleEn: 'Saheb World — Official Sacred Emblem',
    description: 'सत्यनाम, सतगुरु कबीर साहेब एवं अमरलोक की पावन स्मृति को समर्पित साहेब वर्ल्ड का आधिकारिक दिव्य प्रतीक चिन्ह।',
    descriptionPb: 'ਸਤਯਨਾਮ, ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਅਤੇ ਅਮਰਲੋਕ ਦੀ ਪਾਵਨ ਯਾਦ ਨੂੰ ਸਮਰਪਿਤ ਸਾਹੇਬ ਵਰਲਡ ਦਾ ਅਧਿਕਾਰਤ ਦਿਵਯ ਪ੍ਰਤੀਕ ਚਿੰਨ੍ਹ।',
    descriptionEn: 'The official sacred emblem of Saheb World dedicated to Satyanaam, Satguru Kabir Saheb, and the eternal teachings of Amarlok.',
    category: 'प्रतीक चिन्ह',
    tags: ['darshan', 'emblem'],
    speakerOrArtist: 'साहेब वर्ल्ड',
    duration: '',
    mediaUrl: '/images/images/saheb_world_logo_main.webp',
    createdAt: new Date('2026-12-15T06:30:00Z').toISOString(),
    updatedAt: new Date('2026-12-15T06:30:00Z').toISOString(),
    updatedBy: 'smongia76@gmail.com',
  },
  {
    id: 'sm_seal_01',
    mediaType: 'image',
    title: 'साहेब वर्ल्ड पावन राजमुद्रा (पंजाबी संस्करण)',
    titlePb: 'ਸਾਹੇਬ ਵਰਲਡ ਪਾਵਨ ਰਾਜਮੁਦਰਾ (ਪੰਜਾਬੀ ਸੰਸਕਰਣ)',
    titleEn: 'Saheb World Sacred Seal (Punjabi Edition)',
    description: 'पंजाबी (गुरुमुखी) साधना प्रमाणपत्रों और पावन समर्पण पत्रों पर अंकित होने वाली सत्यनाम एवं साहेब बंदगी की आधिकारिक राजमुद्रा।',
    descriptionPb: 'ਪੰਜਾਬੀ (ਗੁਰਮੁਖੀ) ਸਾਧਨਾ ਸਰਟੀਫਿਕੇਟਾਂ ਅਤੇ ਪਾਵਨ ਸਮਰਪਣ ਪੱਤਰਾਂ ਉੱਤੇ ਅੰਕਿਤ ਹੋਣ ਵਾਲੀ ਸਤਯਨਾਮ ਤੇ ਸਾਹੇਬ ਬੰਦਗੀ ਦੀ ਅਧਿਕਾਰਤ ਰਾਜਮੁਦਰਾ।',
    descriptionEn: 'The official Gurmukhi ceremonial seal of Satyanaam and Saheb Bandagi imprinted upon Punjabi Swadhyay certificates and dedication cards.',
    category: 'प्रमाणपत्र मुहर',
    tags: ['darshan', 'emblem', 'seal'],
    speakerOrArtist: 'साहेब वर्ल्ड',
    duration: '',
    mediaUrl: '/images/seal_01.webp',
    createdAt: new Date('2026-12-15T06:20:00Z').toISOString(),
    updatedAt: new Date('2026-12-15T06:20:00Z').toISOString(),
    updatedBy: 'smongia76@gmail.com',
  },
  {
    id: 'sm_seal_02',
    mediaType: 'image',
    title: 'साहेब वर्ल्ड पावन राजमुद्रा (हिन्दी संस्करण)',
    titlePb: 'ਸਾਹੇਬ ਵਰਲਡ ਪਾਵਨ ਰਾਜਮੁਦਰਾ (ਹਿੰਦੀ ਸੰਸਕਰਣ)',
    titleEn: 'Saheb World Sacred Seal (Hindi Edition)',
    description: 'हिन्दी स्वाध्याय प्रमाणपत्रों, साखी कार्ड्स और पावन आध्यात्मिक सम्मान पत्रों की प्रामाणिक सतगुरु कबीर साहेब राजमुद्रा।',
    descriptionPb: 'ਹਿੰਦੀ ਸਵਾਧਿਆਏ ਸਰਟੀਫਿਕੇਟਾਂ, ਸਾਖੀ ਕਾਰਡਾਂ ਅਤੇ ਪਾਵਨ ਅਧਿਆਤਮਕ ਸਨਮਾਨ ਪੱਤਰਾਂ ਦੀ ਪ੍ਰਮਾਣਿਕ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਰਾਜਮੁਦਰਾ।',
    descriptionEn: 'The authentic Devanagari ceremonial seal of Satguru Kabir Saheb gracing Hindi Swadhyay certificates and sacred scripture keepsakes.',
    category: 'प्रमाणपत्र मुहर',
    tags: ['darshan', 'emblem', 'seal'],
    speakerOrArtist: 'साहेब वर्ल्ड',
    duration: '',
    mediaUrl: '/images/seal_02.webp',
    createdAt: new Date('2026-12-15T06:10:00Z').toISOString(),
    updatedAt: new Date('2026-12-15T06:10:00Z').toISOString(),
    updatedBy: 'smongia76@gmail.com',
  },
  {
    id: 'sm_seal_03',
    mediaType: 'image',
    title: 'साहेब वर्ल्ड पावन राजमुद्रा (अंग्रेज़ी संस्करण)',
    titlePb: 'ਸਾਹੇਬ ਵਰਲਡ ਪਾਵਨ ਰਾਜਮੁਦਰਾ (ਅੰਗਰੇਜ਼ੀ ਸੰਸਕਰਣ)',
    titleEn: 'Saheb World Sacred Seal (English Edition)',
    description: 'अंग्रेज़ी स्वाध्याय प्रमाणपत्रों और वैश्विक साधक समुदाय के पावन दस्तावेजों के लिए सत्यनाम व साहेब बंदगी की आधिकारिक राजमुद्रा।',
    descriptionPb: 'ਅੰਗਰੇਜ਼ੀ ਸਵਾਧਿਆਏ ਸਰਟੀਫਿਕੇਟਾਂ ਅਤੇ ਵਿਸ਼ਵ-ਵਿਆਪੀ ਸਾਧਕ ਭਾਈਚਾਰੇ ਦੇ ਪਾਵਨ ਦਸਤਾਵੇਜ਼ਾਂ ਲਈ ਸਤਯਨਾਮ ਤੇ ਸਾਹੇਬ ਬੰਦਗੀ ਦੀ ਅਧਿਕਾਰਤ ਰਾਜਮੁਦਰਾ।',
    descriptionEn: 'The official English ceremonial seal of Satyanaam and Saheb Bandagi used across global Swadhyay certificates and devotional publications.',
    category: 'प्रमाणपत्र मुहर',
    tags: ['darshan', 'emblem', 'seal'],
    speakerOrArtist: 'साहेब वर्ल्ड',
    duration: '',
    mediaUrl: '/images/seal_03.webp',
    createdAt: new Date('2026-12-15T06:00:00Z').toISOString(),
    updatedAt: new Date('2026-12-15T06:00:00Z').toISOString(),
    updatedBy: 'smongia76@gmail.com',
  },
];

let cachedItems: SacredMediaItem[] = readLocalCache();
let cloudListenerInitialized = false;

function readLocalCache(): SacredMediaItem[] {
  if (typeof window === 'undefined') return CANONICAL_CLOUD_IMAGES;
  try {
    const raw = localStorage.getItem(LOCAL_CACHE_KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    if (Array.isArray(parsed) && parsed.length > 0) {
      const canonicalById = new Map(CANONICAL_CLOUD_IMAGES.map((c) => [c.id, c]));
      const cleaned = parsed
        .filter((it: SacredMediaItem) => !isObsoleteSacredMediaItem(it))
        .map((it: SacredMediaItem) => canonicalById.get(it.id) || it);
      const existingIds = new Set(cleaned.map((it: SacredMediaItem) => it.id));
      const missingCanonical = CANONICAL_CLOUD_IMAGES.filter((c) => !existingIds.has(c.id));
      const merged = [...missingCanonical, ...cleaned];
      return merged.length > 0 ? merged : CANONICAL_CLOUD_IMAGES;
    }
    return CANONICAL_CLOUD_IMAGES;
  } catch {
    return CANONICAL_CLOUD_IMAGES;
  }
}

function writeLocalCache(items: SacredMediaItem[]): void {
  if (typeof window === 'undefined') return;
  try {
    // Only cache metadata + compact URLs (avoid blowing 5MB localStorage quota with giant base64 audio)
    const compact = items.slice(0, 60);
    localStorage.setItem(LOCAL_CACHE_KEY, JSON.stringify(compact));
  } catch {
    // Graceful noop if storage quota tight
  }
}

function notifyAll(next: SacredMediaItem[]): void {
  cachedItems = next;
  writeLocalCache(next);
  listeners.forEach((l) => l(next));
}

function parseTimestamp(val: unknown): string {
  if (typeof val === 'string') return val;
  if (val && typeof (val as { toDate?: () => Date }).toDate === 'function') {
    return (val as { toDate: () => Date }).toDate().toISOString();
  }
  return new Date().toISOString();
}

export async function syncAllGalleryImagesToFirestore(): Promise<boolean> {
  if (!isFirebaseAdminReady()) return false;
  const adminEmail = auth.currentUser!.email!.slice(0, 128);
  try {
    // Clean up obsolete satguru-01 records if present in Firestore
    ['sm_satguru_01', 'satguru-ji-01', 'satguru_01', 'sm_satguru_ji_01'].forEach((obsoleteId) => {
      deleteDoc(doc(db, SACRED_MEDIA_COLLECTION, obsoleteId)).catch(() => {});
    });

    for (const img of CANONICAL_CLOUD_IMAGES) {
      const docRef = doc(db, SACRED_MEDIA_COLLECTION, img.id);
      const snap = await getDoc(docRef);
      const cleanTags = (img.tags || ['darshan']).slice(0, 12);

      if (!snap.exists()) {
        await setDoc(docRef, {
          mediaType: 'image',
          title: img.title.slice(0, 200),
          ...(img.titlePb ? { titlePb: img.titlePb.slice(0, 200) } : {}),
          ...(img.titleEn ? { titleEn: img.titleEn.slice(0, 200) } : {}),
          ...(img.description ? { description: img.description.slice(0, 2000) } : {}),
          ...(img.descriptionPb ? { descriptionPb: img.descriptionPb.slice(0, 2000) } : {}),
          ...(img.descriptionEn ? { descriptionEn: img.descriptionEn.slice(0, 2000) } : {}),
          category: (img.category || 'दिव्य दर्शन').slice(0, 100),
          tags: cleanTags,
          ...(img.speakerOrArtist ? { speakerOrArtist: img.speakerOrArtist.slice(0, 120) } : {}),
          mediaUrl: img.mediaUrl,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
          updatedBy: adminEmail,
        });
      } else {
        const existing = snap.data() as Record<string, unknown>;
        if (
          existing.mediaUrl !== img.mediaUrl ||
          existing.title !== img.title ||
          existing.titlePb !== img.titlePb ||
          existing.titleEn !== img.titleEn
        ) {
          await updateDoc(docRef, {
            title: img.title.slice(0, 200),
            ...(img.titlePb ? { titlePb: img.titlePb.slice(0, 200) } : {}),
            ...(img.titleEn ? { titleEn: img.titleEn.slice(0, 200) } : {}),
            ...(img.description ? { description: img.description.slice(0, 2000) } : {}),
            ...(img.descriptionPb ? { descriptionPb: img.descriptionPb.slice(0, 2000) } : {}),
            ...(img.descriptionEn ? { descriptionEn: img.descriptionEn.slice(0, 2000) } : {}),
            category: (img.category || 'दिव्य दर्शन').slice(0, 100),
            tags: cleanTags,
            mediaUrl: img.mediaUrl,
            updatedAt: serverTimestamp(),
            updatedBy: adminEmail,
          });
        }
      }
    }
    return true;
  } catch {
    return false;
  }
}

function initCloudSubscription(): void {
  if (cloudListenerInitialized || typeof window === 'undefined') return;
  cloudListenerInitialized = true;

  // Automatically sync canonical images whenever authorized Google Admin session is active
  if (isFirebaseAdminReady()) {
    syncAllGalleryImagesToFirestore().catch(() => {});
  }
  auth?.onAuthStateChanged((user) => {
    if (user?.email && user.emailVerified && isAuthorizedAdminEmail(user.email)) {
      syncAllGalleryImagesToFirestore().catch(() => {});
    }
  });

  try {
    const q = query(collection(db, SACRED_MEDIA_COLLECTION), orderBy('createdAt', 'desc'), limit(100));
    onSnapshot(
      q,
      (snapshot) => {
        const rawMapped: SacredMediaItem[] = snapshot.docs.map((d) => {
          const data = d.data() as Record<string, unknown>;
          const tags = Array.isArray(data.tags)
            ? data.tags.map((t) => String(t).trim().toLowerCase()).filter(Boolean)
            : undefined;
          return {
            id: d.id,
            mediaType: (data.mediaType as SacredMediaType) || 'audio',
            title: String(data.title || 'पावन सामग्री'),
            titlePb: data.titlePb ? String(data.titlePb) : undefined,
            titleEn: data.titleEn ? String(data.titleEn) : undefined,
            description: data.description ? String(data.description) : '',
            descriptionPb: data.descriptionPb ? String(data.descriptionPb) : undefined,
            descriptionEn: data.descriptionEn ? String(data.descriptionEn) : undefined,
            category: data.category ? String(data.category) : '',
            ...(tags && tags.length > 0 ? { tags } : {}),
            speakerOrArtist: data.speakerOrArtist ? String(data.speakerOrArtist) : '',
            duration: data.duration ? String(data.duration) : '',
            mediaUrl: String(data.mediaUrl || ''),
            youtubeId: data.youtubeId ? String(data.youtubeId) : '',
            createdAt: parseTimestamp(data.createdAt),
            updatedAt: parseTimestamp(data.updatedAt),
            updatedBy: String(data.updatedBy || ''),
          };
        });

        if (isFirebaseAdminReady()) {
          rawMapped.forEach((it) => {
            if (isObsoleteSacredMediaItem(it) && /^[a-zA-Z0-9_-]{1,128}$/.test(it.id)) {
              deleteDoc(doc(db, SACRED_MEDIA_COLLECTION, it.id)).catch(() => {});
            }
          });
        }

        const items = rawMapped.filter((it) => !isObsoleteSacredMediaItem(it));

        // Ensure Charoyug 01 is always placed cleanly on top if not yet synced to snapshot
        const hasCharoyug = items.some(
          (it) => it.id === 'sm_charoyug_01' || it.mediaUrl?.includes('Charoyug_01')
        );
        if (!hasCharoyug) {
          notifyAll([CANONICAL_CLOUD_IMAGES[0], ...items]);
        } else {
          notifyAll(items);
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, SACRED_MEDIA_COLLECTION);
      }
    );
  } catch {
    // Non-fatal fallback to local cache
  }
}

export function getSacredMediaCache(): SacredMediaItem[] {
  return cachedItems;
}

export async function refreshLiveSacredMediaFromFirestore(): Promise<SacredMediaItem[]> {
  try {
    const q = query(collection(db, SACRED_MEDIA_COLLECTION), orderBy('createdAt', 'desc'), limit(250));
    const snapshot = await getDocs(q);
    const liveItems: SacredMediaItem[] = snapshot.docs
      .map((d) => {
        const data = d.data() as Record<string, unknown>;
        const tags = Array.isArray(data.tags)
          ? data.tags.map((t) => String(t).trim().toLowerCase()).filter(Boolean)
          : undefined;
        return {
          id: d.id,
          mediaType: (data.mediaType as SacredMediaType) || 'audio',
          title: String(data.title || 'पावन सामग्री'),
          titlePb: data.titlePb ? String(data.titlePb) : undefined,
          titleEn: data.titleEn ? String(data.titleEn) : undefined,
          description: data.description ? String(data.description) : '',
          descriptionPb: data.descriptionPb ? String(data.descriptionPb) : undefined,
          descriptionEn: data.descriptionEn ? String(data.descriptionEn) : undefined,
          category: data.category ? String(data.category) : '',
          ...(tags && tags.length > 0 ? { tags } : {}),
          speakerOrArtist: data.speakerOrArtist ? String(data.speakerOrArtist) : '',
          duration: data.duration ? String(data.duration) : '',
          mediaUrl: String(data.mediaUrl || ''),
          youtubeId: data.youtubeId ? String(data.youtubeId) : '',
          createdAt: parseTimestamp(data.createdAt),
          updatedAt: parseTimestamp(data.updatedAt),
          updatedBy: String(data.updatedBy || ''),
        };
      })
      .filter((it) => !isObsoleteSacredMediaItem(it));

    const mergedById = new Map<string, SacredMediaItem>();
    for (const item of [...liveItems, ...cachedItems]) {
      if (item?.id && !isObsoleteSacredMediaItem(item) && !mergedById.has(item.id)) {
        mergedById.set(item.id, item);
      }
    }
    const merged = Array.from(mergedById.values());
    if (merged.length > 0) {
      notifyAll(merged);
    }
    return merged;
  } catch {
    return cachedItems;
  }
}

export function subscribeToSacredMedia(listener: MediaListener): () => void {
  initCloudSubscription();
  listeners.add(listener);
  listener(cachedItems);
  return () => {
    listeners.delete(listener);
  };
}

export function restoreSacredMediaCacheFromBackup(items: SacredMediaItem[]): number {
  if (!Array.isArray(items) || items.length === 0) return 0;
  const byId = new Map<string, SacredMediaItem>();
  for (const existing of cachedItems) {
    if (existing && existing.id) {
      byId.set(existing.id, existing);
    }
  }
  let addedOrUpdated = 0;
  for (const item of items) {
    if (!item || typeof item !== 'object' || !item.id || !item.mediaUrl) continue;
    byId.set(item.id, item);
    addedOrUpdated++;
  }
  if (addedOrUpdated > 0) {
    notifyAll(Array.from(byId.values()));
  }
  return addedOrUpdated;
}

export function extractYouTubeId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
  try {
    const url = new URL(trimmed);
    if (url.hostname.includes('youtu.be')) {
      const id = url.pathname.replace('/', '').split('/')[0];
      return /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
    }
    const vParam = url.searchParams.get('v');
    if (vParam && /^[a-zA-Z0-9_-]{11}$/.test(vParam)) return vParam;
    const parts = url.pathname.split('/');
    const embedIdx = parts.findIndex((p) => p === 'embed' || p === 'shorts' || p === 'live');
    if (embedIdx >= 0 && parts[embedIdx + 1] && /^[a-zA-Z0-9_-]{11}$/.test(parts[embedIdx + 1])) {
      return parts[embedIdx + 1];
    }
  } catch {
    return null;
  }
  return null;
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(reader.error || new Error('File read failed'));
    reader.readAsDataURL(file);
  });
}

function isFirebaseAdminReady(): boolean {
  const user = auth?.currentUser;
  return !!(user?.email && user.emailVerified && isAuthorizedAdminEmail(user.email));
}

export interface MediaPublishInput {
  mediaType: SacredMediaType;
  title: string;
  titlePb?: string;
  titleEn?: string;
  description?: string;
  descriptionPb?: string;
  descriptionEn?: string;
  category?: string;
  tags?: string[];
  speakerOrArtist?: string;
  duration?: string;
  mediaUrl?: string;
  file?: File | null;
}

export interface MediaPublishResult {
  success: boolean;
  item?: SacredMediaItem;
  error?: string;
}

export async function publishAdminSacredMedia(input: MediaPublishInput): Promise<MediaPublishResult> {
  if (!isAdminAuthenticated()) {
    return {
      success: false,
      error: 'केवल अधिकृत एडमिन ही ऑडियो, वीडियो या चित्र अपलोड कर सकते हैं।',
    };
  }

  const cleanTitle = normalizeMediaCommentary(input.title.trim(), 'hi').slice(0, 200);
  if (!cleanTitle) {
    return { success: false, error: 'कृपया शीर्षक (Title) अवश्य दर्ज करें।' };
  }

  const cleanTitlePb = input.titlePb?.trim() ? normalizeMediaCommentary(input.titlePb.trim(), 'pb').slice(0, 200) : '';
  const cleanTitleEn = input.titleEn?.trim() ? normalizeMediaCommentary(input.titleEn.trim(), 'en').slice(0, 200) : '';
  const cleanDescription = input.description?.trim() ? normalizeMediaCommentary(input.description.trim(), 'hi').slice(0, 2000) : '';
  const cleanDescriptionPb = input.descriptionPb?.trim() ? normalizeMediaCommentary(input.descriptionPb.trim(), 'pb').slice(0, 2000) : '';
  const cleanDescriptionEn = input.descriptionEn?.trim() ? normalizeMediaCommentary(input.descriptionEn.trim(), 'en').slice(0, 2000) : '';
  const cleanArtist = input.speakerOrArtist?.trim() ? normalizeMediaCommentary(input.speakerOrArtist.trim(), 'hi').slice(0, 120) : '';

  let finalUrl = (input.mediaUrl || '').trim();
  if (input.mediaType === 'image' && finalUrl && !finalUrl.startsWith('data:')) {
    finalUrl = mapCloudinaryToLocalAsset(finalUrl);
  }
  let youtubeId = '';
  const mediaId = `sm_${input.mediaType}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

  if (input.mediaType === 'video' && finalUrl && !input.file) {
    const yt = extractYouTubeId(finalUrl);
    if (yt) {
      youtubeId = yt;
      finalUrl = `https://www.youtube.com/watch?v=${yt}`;
    }
  }

  if (input.file) {
    const file = input.file;
    try {
      const savedOffline = await saveOfflineMediaFile(file, input.mediaType);
      finalUrl = savedOffline.mediaUrl;
      if (input.mediaType === 'audio') {
        await pinAudioBlobForOffline(
          {
            id: mediaId,
            title: cleanTitle,
            artist: cleanArtist || 'सतगुरु कबीर साहेब आश्रम',
            category: input.category || 'satsang',
            duration: input.duration || '05:00',
            mediaUrl: finalUrl,
          },
          file
        ).catch(() => {});
      }
    } catch (err: any) {
      return { success: false, error: err?.message || 'फ़ाइल प्रोसेस करने में त्रुटि हुई।' };
    }
  }

  const isLocalOfflineBlob =
    finalUrl.startsWith('offline-blob://') ||
    finalUrl.startsWith('offline-media://') ||
    finalUrl.startsWith('/');
  if (
    !finalUrl ||
    (!isLocalOfflineBlob && !/^(https:\/\/|data:(image|audio|video)\/)/.test(finalUrl)) ||
    finalUrl.length > 750_000
  ) {
    return {
      success: false,
      error: 'कृपया फ़ोन/डिवाइस से फ़ाइल चुनें या मान्य स्थानीय/ऑफ़लाइन लिंक प्रदान करें।',
    };
  }

  // Always pre-pin audio file/dataUrl for instant offline playback
  if (input.mediaType === 'audio' && input.file && !isLocalOfflineBlob) {
    pinAudioBlobForOffline(
      {
        id: mediaId,
        title: cleanTitle,
        artist: cleanArtist || 'सतगुरु कबीर साहेब आश्रम',
        category: input.category || 'satsang',
        duration: input.duration || '05:00',
        mediaUrl: finalUrl,
      },
      input.file
    ).catch(() => {});
  } else if (input.mediaType === 'audio' && finalUrl.startsWith('https://')) {
    pinAudioForOffline({
      id: mediaId,
      title: cleanTitle,
      artist: cleanArtist || 'सतगुरु कबीर साहेब आश्रम',
      category: input.category || 'satsang',
      duration: input.duration || '05:00',
      mediaUrl: finalUrl,
    }).catch(() => {});
  }

  const cleanTags = Array.isArray(input.tags)
    ? input.tags.map((t) => String(t).trim().toLowerCase()).filter(Boolean)
    : input.mediaType === 'image'
    ? ['darshan']
    : [];

  const adminEmail = auth?.currentUser?.email || 'admin@sahebworld.local';
  const nowIso = new Date().toISOString();
  const createdItem: SacredMediaItem = {
    id: mediaId,
    mediaType: input.mediaType,
    title: cleanTitle,
    ...(cleanTitlePb ? { titlePb: cleanTitlePb } : {}),
    ...(cleanTitleEn ? { titleEn: cleanTitleEn } : {}),
    description: cleanDescription,
    ...(cleanDescriptionPb ? { descriptionPb: cleanDescriptionPb } : {}),
    ...(cleanDescriptionEn ? { descriptionEn: cleanDescriptionEn } : {}),
    category: input.category?.trim() || '',
    ...(cleanTags.length > 0 ? { tags: cleanTags } : {}),
    speakerOrArtist: cleanArtist,
    duration: input.duration?.trim() || '',
    mediaUrl: finalUrl,
    youtubeId,
    createdAt: nowIso,
    updatedAt: nowIso,
    updatedBy: adminEmail,
  };

  // Update local cache immediately so Settings Media Studio & Gallery reflect it at once
  notifyAll([createdItem, ...cachedItems.filter((it) => it.id !== mediaId)]);

  if (!isLocalOfflineBlob && isFirebaseAdminReady()) {
    const payload: Record<string, unknown> = {
      mediaType: input.mediaType,
      title: cleanTitle,
      mediaUrl: finalUrl,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      updatedBy: adminEmail.slice(0, 128),
    };

    if (cleanTitlePb) payload.titlePb = cleanTitlePb;
    if (cleanTitleEn) payload.titleEn = cleanTitleEn;
    if (cleanDescription) payload.description = cleanDescription;
    if (cleanDescriptionPb) payload.descriptionPb = cleanDescriptionPb;
    if (cleanDescriptionEn) payload.descriptionEn = cleanDescriptionEn;
    if (input.category?.trim()) payload.category = input.category.trim().slice(0, 100);
    if (cleanTags.length > 0) payload.tags = cleanTags.slice(0, 12);
    if (cleanArtist) payload.speakerOrArtist = cleanArtist;
    if (input.duration?.trim()) payload.duration = input.duration.trim().slice(0, 32);
    if (youtubeId) payload.youtubeId = youtubeId.slice(0, 32);

    try {
      await setDoc(doc(db, SACRED_MEDIA_COLLECTION, mediaId), payload);
    } catch (error: any) {
      handleFirestoreError(error, OperationType.CREATE, `${SACRED_MEDIA_COLLECTION}/${mediaId}`);
    }
  }

  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('saheb-data-updated', { detail: { slotId: 'sacred_media' } }));
  }

  return { success: true, item: createdItem };
}

export async function deleteAdminSacredMedia(mediaId: string): Promise<{ success: boolean; error?: string }> {
  if (!isAdminAuthenticated() || !isFirebaseAdminReady()) {
    return {
      success: false,
      error: 'केवल अधिकृत एडमिन ही सामग्री हटा सकते हैं।',
    };
  }
  if (!/^[a-zA-Z0-9_-]{1,128}$/.test(mediaId)) {
    return { success: false, error: 'Invalid media ID.' };
  }
  try {
    await deleteDoc(doc(db, SACRED_MEDIA_COLLECTION, mediaId));
    notifyAll(cachedItems.filter((it) => it.id !== mediaId));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('saheb-data-updated', { detail: { slotId: 'sacred_media' } }));
    }
    return { success: true };
  } catch (error: any) {
    handleFirestoreError(error, OperationType.DELETE, `${SACRED_MEDIA_COLLECTION}/${mediaId}`);
    return { success: false, error: error?.message || 'हटाने में त्रुटि हुई।' };
  }
}

export interface BulkGalleryImageInput {
  url: string;
  titleHi: string;
  titlePb?: string;
  titleEn?: string;
  descriptionHi: string;
  descriptionPb?: string;
  descriptionEn?: string;
  category: string;
  tags?: string[];
}

export interface BulkPublishResult {
  success: boolean;
  totalProvided: number;
  addedCount: number;
  skippedDuplicateCount: number;
  cloudSynced: boolean;
  items: SacredMediaItem[];
  error?: string;
}

export function normalizeMediaUrlForDedup(rawUrl: string): string {
  try {
    const mapped = mapCloudinaryToLocalAsset(rawUrl);
    return mapped.trim().split('?')[0].split('#')[0].toLowerCase();
  } catch {
    return rawUrl.trim().toLowerCase();
  }
}

export async function bulkPublishOfflineGalleryImages(
  entries: BulkGalleryImageInput[]
): Promise<BulkPublishResult> {
  if (!Array.isArray(entries) || entries.length === 0) {
    return {
      success: false,
      totalProvided: 0,
      addedCount: 0,
      skippedDuplicateCount: 0,
      cloudSynced: false,
      items: [],
      error: 'कृपया कम से कम एक छवि विवरण प्रदान करें।',
    };
  }

  // Read local cache and index existing URLs for duplicate prevention
  const existingItems = getSacredMediaCache();
  const seenUrls = new Set<string>();

  existingItems.forEach((it) => {
    if (it.mediaUrl) {
      seenUrls.add(normalizeMediaUrlForDedup(it.mediaUrl));
    }
  });

  const canSyncToFirestore = isFirebaseAdminReady();
  const adminEmail = canSyncToFirestore
    ? auth.currentUser!.email!.slice(0, 128)
    : 'admin@sahebworld.local';
  const newItems: SacredMediaItem[] = [];
  let skippedDuplicates = 0;
  let cloudSyncedCount = 0;

  for (let idx = 0; idx < entries.length; idx++) {
    const entry = entries[idx];
    const rawUrl = (entry.url || '').trim();
    if (!rawUrl) continue;

    const mappedUrl = mapCloudinaryToLocalAsset(rawUrl);
    if (!mappedUrl) continue;

    const dedupKey = normalizeMediaUrlForDedup(mappedUrl);
    if (seenUrls.has(dedupKey)) {
      skippedDuplicates++;
      continue;
    }
    seenUrls.add(dedupKey);

    const optimizedUrl = mappedUrl;
    const isOfflineMediaOnly = mappedUrl.startsWith('offline-media://') || mappedUrl.startsWith('offline-blob://');
    const mediaId = `sm_img_${Date.now()}_${idx}_${Math.random().toString(36).slice(2, 7)}`;
    const cleanTitle = normalizeMediaCommentary(entry.titleHi || 'सतगुरु कबीर साहेब पावन दर्शन').slice(0, 200);
    const cleanTitlePb = entry.titlePb ? normalizeMediaCommentary(entry.titlePb).slice(0, 200) : undefined;
    const cleanTitleEn = entry.titleEn ? normalizeMediaCommentary(entry.titleEn).slice(0, 200) : undefined;
    const cleanDesc = entry.descriptionHi ? normalizeMediaCommentary(entry.descriptionHi).slice(0, 1000) : '';
    const cleanDescPb = entry.descriptionPb ? normalizeMediaCommentary(entry.descriptionPb).slice(0, 1000) : undefined;
    const cleanDescEn = entry.descriptionEn ? normalizeMediaCommentary(entry.descriptionEn).slice(0, 1000) : undefined;
    const cleanCat = (entry.category?.trim() || 'दिव्य दर्शन').slice(0, 100);
    const cleanTags = (
      Array.isArray(entry.tags) && entry.tags.length > 0
        ? entry.tags.map((t) => String(t).trim().toLowerCase().slice(0, 64)).filter(Boolean)
        : cleanCat === 'साखी बैकग्राउंड'
        ? ['wallpaper']
        : cleanCat === 'मूल ज्ञान'
        ? ['teerth', 'gyan']
        : ['darshan']
    ).slice(0, 12);

    const nowIso = new Date(Date.now() + (entries.length - idx) * 1000).toISOString();

    const createdItem: SacredMediaItem = {
      id: mediaId,
      mediaType: 'image',
      title: cleanTitle,
      ...(cleanTitlePb ? { titlePb: cleanTitlePb } : {}),
      ...(cleanTitleEn ? { titleEn: cleanTitleEn } : {}),
      description: cleanDesc,
      ...(cleanDescPb ? { descriptionPb: cleanDescPb } : {}),
      ...(cleanDescEn ? { descriptionEn: cleanDescEn } : {}),
      category: cleanCat,
      tags: cleanTags,
      speakerOrArtist: 'सतगुरु कबीर साहेब',
      duration: '',
      mediaUrl: optimizedUrl,
      createdAt: nowIso,
      updatedAt: nowIso,
      updatedBy: adminEmail,
    };

    newItems.push(createdItem);

    // Save directly to Firestore when verified Google Admin session is active and asset is non-device-local
    if (canSyncToFirestore && !isOfflineMediaOnly) {
      try {
        const payload: Record<string, unknown> = {
          mediaType: 'image',
          title: cleanTitle,
          mediaUrl: optimizedUrl,
          category: cleanCat,
          tags: cleanTags,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
          updatedBy: adminEmail,
        };
        if (cleanDesc) payload.description = cleanDesc;
        if (cleanTitlePb) payload.titlePb = cleanTitlePb;
        if (cleanTitleEn) payload.titleEn = cleanTitleEn;
        if (cleanDescPb) payload.descriptionPb = cleanDescPb;
        if (cleanDescEn) payload.descriptionEn = cleanDescEn;

        await setDoc(doc(db, SACRED_MEDIA_COLLECTION, mediaId), payload);
        cloudSyncedCount++;
      } catch (fsErr) {
        handleFirestoreError(fsErr, OperationType.CREATE, `${SACRED_MEDIA_COLLECTION}/${mediaId}`);
      }
    }
  }

  if (newItems.length > 0) {
    // Notify all listeners and update local cache with new items on top
    notifyAll([...newItems, ...cachedItems]);

    // Dispatch global refresh events so all open gallery views instantly reflect new media
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('saheb:slot-updated', { detail: { slotNumber: 'all' } }));
      window.dispatchEvent(new CustomEvent('saheb-data-updated'));
      window.dispatchEvent(new CustomEvent('sahebworld:admin-slots-updated'));
    }
  }

  return {
    success: true,
    totalProvided: entries.length,
    addedCount: newItems.length,
    skippedDuplicateCount: skippedDuplicates,
    cloudSynced: canSyncToFirestore && (newItems.length === 0 || cloudSyncedCount > 0),
    items: newItems,
  };
}
