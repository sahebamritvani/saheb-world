import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  ImagePlus,
  Link2,
  Maximize2,
  Minimize2,
  Share2,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { Language } from '../types';
import { useAppTheme } from '../theme/ThemeContext';
import { sacredHaptics } from '../services/haptics';
import { getRawCloudinaryUrl, optimizeCloudinaryImageUrl } from '../utils/cloudinaryOptimizer';
import { SacredMediaItem, subscribeToSacredMedia } from '../services/sacredMediaService';
import { ADMIN_SLOTS_UPDATED_EVENT, SAHEB_DATA_UPDATED_EVENT } from '../services/adminSlotInjectorStore';
import {
  SAHEB_LOCAL_STORAGE_KEY,
  SAHEB_SLOT_UPDATED_EVENT,
  ensureSlotBuiltinsLoaded,
} from '../utils/sahebDataStore';
import {
  LocalGalleryEntryInput,
  SharedPoolImageItem,
  getSharedImagePool,
} from '../utils/sharedMediaPool';

interface DivyaDarshanGalleryViewProps {
  language: Language;
  onClose?: () => void;
}

export const GALLERY_FILTER_STORAGE_KEY = 'sahebworld_gallery_filter';
export const GALLERY_FILTER_EVENT = 'sahebworld-gallery-filter';

const GALLERY_IDB_NAME = 'sahebworld_divya_gallery_db';
const GALLERY_IDB_VERSION = 1;
const GALLERY_IDB_STORE = 'photos';

function openGalleryDb(): Promise<IDBDatabase | null> {
  return new Promise((resolve) => {
    if (typeof indexedDB === 'undefined') {
      resolve(null);
      return;
    }
    try {
      const req = indexedDB.open(GALLERY_IDB_NAME, GALLERY_IDB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(GALLERY_IDB_STORE)) {
          db.createObjectStore(GALLERY_IDB_STORE, { keyPath: 'id' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function idbLoadLocalPhotos(): Promise<LocalGalleryEntryInput[]> {
  const db = await openGalleryDb();
  if (!db) return [];
  try {
    return await new Promise((resolve) => {
      const tx = db.transaction(GALLERY_IDB_STORE, 'readonly');
      const store = tx.objectStore(GALLERY_IDB_STORE);
      const req = store.getAll();
      req.onsuccess = () => {
        const list = Array.isArray(req.result) ? (req.result as LocalGalleryEntryInput[]) : [];
        resolve(list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)));
      };
      req.onerror = () => resolve([]);
    });
  } catch {
    return [];
  } finally {
    db.close();
  }
}

async function idbSaveLocalPhoto(entry: LocalGalleryEntryInput): Promise<boolean> {
  const db = await openGalleryDb();
  if (!db) return false;
  try {
    return await new Promise((resolve) => {
      const tx = db.transaction(GALLERY_IDB_STORE, 'readwrite');
      const store = tx.objectStore(GALLERY_IDB_STORE);
      store.put(entry);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    });
  } catch {
    return false;
  } finally {
    db.close();
  }
}

async function idbDeleteLocalPhoto(id: string): Promise<boolean> {
  const db = await openGalleryDb();
  if (!db) return false;
  try {
    return await new Promise((resolve) => {
      const tx = db.transaction(GALLERY_IDB_STORE, 'readwrite');
      const store = tx.objectStore(GALLERY_IDB_STORE);
      store.delete(id);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    });
  } catch {
    return false;
  } finally {
    db.close();
  }
}

const SacredEmblemArtwork: React.FC<{
  type: NonNullable<SharedPoolImageItem['sacredSvgType']>;
  className?: string;
}> = ({ type, className = 'w-44 h-44' }) => {
  if (type === 'jyoti') {
    return (
      <svg viewBox="0 0 180 180" className={className} aria-hidden="true">
        <defs>
          <radialGradient id="jyotiGlow" cx="50%" cy="48%" r="50%">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="55%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#7F1D1D" stopOpacity="0.15" />
          </radialGradient>
        </defs>
        <circle cx="90" cy="90" r="82" fill="url(#jyotiGlow)" stroke="#D97706" strokeWidth="2.5" />
        <path d="M90 28 C112 62, 114 96, 90 116 C66 96, 68 62, 90 28 Z" fill="#F59E0B" stroke="#92400E" strokeWidth="2" />
        <path d="M90 48 C102 68, 102 88, 90 102 C78 88, 78 68, 90 48 Z" fill="#FEF9C3" />
        <ellipse cx="90" cy="126" rx="44" ry="14" fill="#92400E" stroke="#F59E0B" strokeWidth="2" />
        <path d="M52 126 Q90 156 128 126" fill="#78350F" />
      </svg>
    );
  }
  if (type === 'satyalok') {
    return (
      <svg viewBox="0 0 180 180" className={className} aria-hidden="true">
        <circle cx="90" cy="90" r="82" fill="#FFFBEB" stroke="#D97706" strokeWidth="3" />
        <circle cx="90" cy="90" r="64" fill="none" stroke="#B45309" strokeWidth="1.5" strokeDasharray="4 4" />
        <circle cx="90" cy="90" r="44" fill="#FEF3C7" stroke="#D97706" strokeWidth="2" />
        <circle cx="90" cy="90" r="22" fill="#F59E0B" />
        <text x="90" y="96" textAnchor="middle" fill="#6B1D1D" fontSize="14" fontWeight="bold" fontFamily="serif">
          सत्यनाम
        </text>
      </svg>
    );
  }
  if (type === 'chouka') {
    return (
      <svg viewBox="0 0 180 180" className={className} aria-hidden="true">
        <rect x="14" y="14" width="152" height="152" rx="20" fill="#FFFDF7" stroke="#B45309" strokeWidth="3" />
        <rect x="28" y="28" width="124" height="124" rx="12" fill="none" stroke="#D97706" strokeWidth="2" />
        <polygon points="90,34 146,90 90,146 34,90" fill="#FEF3C7" stroke="#6B1D1D" strokeWidth="2" />
        <circle cx="90" cy="90" r="22" fill="#6B1D1D" stroke="#F59E0B" strokeWidth="2" />
        <circle cx="90" cy="90" r="8" fill="#FDE68A" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 180 180" className={className} aria-hidden="true">
      <circle cx="90" cy="90" r="82" fill="#FFFBEB" stroke="#D97706" strokeWidth="3" />
      <path d="M90 36 C106 60, 108 88, 90 108 C72 88, 74 60, 90 36 Z" fill="#F59E0B" stroke="#92400E" strokeWidth="1.5" />
      <path d="M90 108 C114 96, 134 74, 136 52 C116 56, 98 76, 90 108 Z" fill="#FBBF24" stroke="#92400E" strokeWidth="1.5" />
      <path d="M90 108 C66 96, 46 74, 44 52 C64 56, 82 76, 90 108 Z" fill="#FBBF24" stroke="#92400E" strokeWidth="1.5" />
      <path d="M40 124 Q90 144 140 124" fill="none" stroke="#0E7490" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
};

export const DivyaDarshanGalleryView: React.FC<DivyaDarshanGalleryViewProps> = ({
  language,
  onClose,
}) => {
  const { theme, isDarkMode } = useAppTheme();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [activeFilter, setActiveFilter] = useState<'all' | 'darshan' | 'teerth'>(() => {
    if (typeof window !== 'undefined') {
      try {
        const pending = window.sessionStorage.getItem(GALLERY_FILTER_STORAGE_KEY);
        if (pending === 'teerth' || pending === 'darshan' || pending === 'all') {
          window.sessionStorage.removeItem(GALLERY_FILTER_STORAGE_KEY);
          return pending;
        }
      } catch {}
    }
    return 'all';
  });

  const [isGoldBorderOn, setIsGoldBorderOn] = useState(false);
  const [imageFitMode, setImageFitMode] = useState<'contain' | 'cover'>('contain');
  const [cloudMedia, setCloudMedia] = useState<SacredMediaItem[]>([]);
  const [localItems, setLocalItems] = useState<LocalGalleryEntryInput[]>([]);
  const [syncTick, setSyncTick] = useState(0);
  const [lightboxItem, setLightboxItem] = useState<SharedPoolImageItem | null>(null);
  const [showAddUrlBox, setShowAddUrlBox] = useState(false);
  const [urlInput, setUrlInput] = useState('');
  const [titleInput, setTitleInput] = useState('');
  const [statusMsg, setStatusMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const notifyStatus = (type: 'ok' | 'err', text: string) => {
    setStatusMsg({ type, text });
    window.setTimeout(() => {
      setStatusMsg((prev) => (prev?.text === text ? null : prev));
    }, 4500);
  };

  const getAttachmentUrl = (rawUrl: string): string => {
    if (rawUrl.includes('res.cloudinary.com') && rawUrl.includes('/upload/')) {
      return rawUrl.replace('/upload/', '/upload/fl_attachment/');
    }
    return rawUrl;
  };

  useEffect(() => {
    idbLoadLocalPhotos().then(setLocalItems).catch(() => {});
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
    const onFilterSignal = (e: Event) => {
      const targetFilter = (e as CustomEvent<'all' | 'darshan' | 'teerth'>).detail;
      if (targetFilter === 'all' || targetFilter === 'darshan' || targetFilter === 'teerth') {
        setActiveFilter(targetFilter);
      }
    };

    window.addEventListener(SAHEB_SLOT_UPDATED_EVENT, onSlotUpdated);
    window.addEventListener(SAHEB_DATA_UPDATED_EVENT, refresh);
    window.addEventListener(ADMIN_SLOTS_UPDATED_EVENT, refresh);
    window.addEventListener('storage', onStorage);
    window.addEventListener(GALLERY_FILTER_EVENT, onFilterSignal);

    return () => {
      unsub();
      window.removeEventListener(SAHEB_SLOT_UPDATED_EVENT, onSlotUpdated);
      window.removeEventListener(SAHEB_DATA_UPDATED_EVENT, refresh);
      window.removeEventListener(ADMIN_SLOTS_UPDATED_EVENT, refresh);
      window.removeEventListener('storage', onStorage);
      window.removeEventListener(GALLERY_FILTER_EVENT, onFilterSignal);
    };
  }, []);

  const galleryList: SharedPoolImageItem[] = useMemo(() => {
    void syncTick;
    return getSharedImagePool({ cloudMedia, localItems });
  }, [cloudMedia, localItems, syncTick]);

  const teerthWallpaperCount = useMemo(
    () =>
      galleryList.filter((item) =>
        item.tags.some((t) => t === 'teerth' || t === 'wallpaper')
      ).length,
    [galleryList]
  );

  const darshanCount = useMemo(
    () =>
      galleryList.filter(
        (item) => item.tags.includes('darshan') || !item.tags.some((t) => t === 'teerth' || t === 'wallpaper')
      ).length,
    [galleryList]
  );

  const filteredGalleryList = useMemo(() => {
    if (activeFilter === 'all') return galleryList;
    if (activeFilter === 'teerth') {
      return galleryList.filter((item) =>
        item.tags.some((t) => t === 'teerth' || t === 'wallpaper')
      );
    }
    return galleryList.filter(
      (item) => item.tags.includes('darshan') || !item.tags.some((t) => t === 'teerth' || t === 'wallpaper')
    );
  }, [activeFilter, galleryList]);

  const lightboxIndex = lightboxItem
    ? filteredGalleryList.findIndex((w) => w.id === lightboxItem.id)
    : -1;

  const handleNavigateLightbox = (direction: -1 | 1) => {
    if (lightboxIndex === -1 || filteredGalleryList.length === 0) return;
    sacredHaptics.lightTap();
    const nextIdx =
      (lightboxIndex + direction + filteredGalleryList.length) % filteredGalleryList.length;
    setLightboxItem(filteredGalleryList[nextIdx]);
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
  }, [lightboxItem, lightboxIndex, filteredGalleryList]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      notifyStatus(
        'err',
        language === 'pb'
          ? 'ਕਿਰਪਾ ਕਰਕੇ ਸਿਰਫ਼ ਚਿੱਤਰ ਫ਼ਾਈਲ ਚੁਣੋ।'
          : language === 'en'
          ? 'Please select a valid image file.'
          : 'कृपया केवल मान्य चित्र फ़ाइल चुनें।'
      );
      return;
    }

    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl) return;
      const baseTitle = file.name.replace(/\.[^.]+$/, '') || 'पावन दर्शन चित्र';
      const entry: LocalGalleryEntryInput = {
        id: `local-darshan-${Date.now()}`,
        title: baseTitle,
        subtitle:
          activeFilter === 'teerth'
            ? 'निजी डिवाइस पावन तीर्थ वॉलपेपर'
            : 'निजी डिवाइस पावन दर्शन संग्रह',
        imageUrl: dataUrl,
        tags: activeFilter === 'teerth' ? ['darshan', 'teerth', 'wallpaper'] : ['darshan'],
        createdAt: Date.now(),
      };
      const saved = await idbSaveLocalPhoto(entry);
      if (saved) {
        setLocalItems((prev) => [entry, ...prev]);
        sacredHaptics.mediumTap();
        notifyStatus(
          'ok',
          language === 'pb'
            ? 'ਚਿੱਤਰ ਸਫਲਤਾਪੂਰਵਕ ਗੈਲਰੀ ਵਿੱਚ ਸ਼ਾਮਲ ਕੀਤਾ ਗਿਆ।'
            : language === 'en'
            ? 'Image added to your local gallery!'
            : 'चित्र सफलतापूर्वक दीर्घा में जोड़ा गया!'
        );
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAddUrlPhoto = async (e: React.FormEvent) => {
    e.preventDefault();
    const raw = urlInput.trim();
    if (!/^https?:\/\//i.test(raw)) {
      notifyStatus(
        'err',
        language === 'pb'
          ? 'ਕਿਰਪਾ ਕਰਕੇ ਸਹੀ HTTPS ਚਿੱਤਰ ਲਿੰਕ ਦਰਜ ਕਰੋ।'
          : language === 'en'
          ? 'Please enter a valid HTTPS image URL.'
          : 'कृपया सही HTTPS चित्र लिंक दर्ज करें।'
      );
      return;
    }
    const cleanUrl = optimizeCloudinaryImageUrl(raw);
    const entry: LocalGalleryEntryInput = {
      id: `local-url-${Date.now()}`,
      title: titleInput.trim() || 'सतगुरु कबीर साहेब पावन दर्शन',
      subtitle:
        activeFilter === 'teerth'
          ? 'पावन तीर्थ एवं दर्शन वॉलपेपर'
          : 'पावन चित्र दीर्घा संग्रह',
      imageUrl: cleanUrl,
      tags: activeFilter === 'teerth' ? ['darshan', 'teerth', 'wallpaper'] : ['darshan'],
      createdAt: Date.now(),
    };
    const saved = await idbSaveLocalPhoto(entry);
    if (saved) {
      setLocalItems((prev) => [entry, ...prev]);
      setUrlInput('');
      setTitleInput('');
      setShowAddUrlBox(false);
      sacredHaptics.mediumTap();
      notifyStatus(
        'ok',
        language === 'pb'
          ? 'ਪਾਵਨ ਚਿੱਤਰ ਸਫਲਤਾਪੂਰਵਕ ਜੋੜਿਆ ਗਿਆ!'
          : language === 'en'
          ? 'Sacred image added successfully!'
          : 'पावन चित्र सफलतापूर्वक जोड़ा गया!'
      );
    }
  };

  const handleDeleteLocal = async (id: string) => {
    sacredHaptics.lightTap();
    const ok = await idbDeleteLocalPhoto(id);
    if (ok) {
      setLocalItems((prev) => prev.filter((item) => item.id !== id));
      if (lightboxItem?.id === id) setLightboxItem(null);
      notifyStatus(
        'ok',
        language === 'pb'
          ? 'ਚਿੱਤਰ ਗੈਲਰੀ ਤੋਂ ਹਟਾਇਆ ਗਿਆ।'
          : language === 'en'
          ? 'Image removed from local gallery.'
          : 'चित्र दीर्घा से हटाया गया।'
      );
    }
  };

  const handleDownloadImage = async (item: SharedPoolImageItem) => {
    sacredHaptics.mediumTap();
    if (!item.imageUrl) {
      // Export SVG sacred emblem cleanly as PNG
      try {
        const canvas = document.createElement('canvas');
        canvas.width = 720;
        canvas.height = 720;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.fillStyle = '#FFFDF7';
          ctx.fillRect(0, 0, 720, 720);
          ctx.strokeStyle = '#D97706';
          ctx.lineWidth = 14;
          ctx.strokeRect(20, 20, 680, 680);
          ctx.fillStyle = '#7F1D1D';
          ctx.textAlign = 'center';
          ctx.font = 'bold 46px serif';
          ctx.fillText('सत्यनाम साहेब', 360, 290);
          ctx.font = 'bold 30px serif';
          ctx.fillStyle = '#B45309';
          ctx.fillText(item.title[language] || item.title.hi, 360, 380);
          ctx.font = '24px serif';
          ctx.fillStyle = '#57534E';
          ctx.fillText('।। साहेब बंदगी साहेब ।।', 360, 460);
          canvas.toBlob((blob) => {
            if (!blob) return;
            const dlUrl = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = dlUrl;
            a.download = `saheb-world-${item.id}.png`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            setTimeout(() => URL.revokeObjectURL(dlUrl), 1500);
            notifyStatus(
              'ok',
              language === 'pb'
                ? 'ਚਿੱਤਰ ਡਾਊਨਲੋਡ ਹੋ ਗਿਆ!'
                : language === 'en'
                ? 'Sacred emblem downloaded!'
                : 'पावन प्रतीक डाउनलोड हो गया!'
            );
          }, 'image/png');
          return;
        }
      } catch {}
      notifyStatus(
        'err',
        language === 'pb'
          ? 'ਇਹ ਪ੍ਰਤੀਕ ਡਾਊਨਲੋਡ ਲਈ ਉਪਲਬਧ ਨਹੀਂ ਹੈ।'
          : language === 'en'
          ? 'Unable to export emblem.'
          : 'यह प्रतीक डाउनलोड नहीं हो सका।'
      );
      return;
    }

    const safeUrl = optimizeCloudinaryImageUrl(item.imageUrl);
    try {
      if (!isGoldBorderOn) {
        if (/^data:/i.test(safeUrl)) {
          const a = document.createElement('a');
          a.href = safeUrl;
          a.download = `saheb-world-${item.id}.png`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          notifyStatus(
            'ok',
            language === 'pb'
              ? 'ਚਿੱਤਰ ਡਾਊਨਲੋਡ ਹੋ ਗਿਆ!'
              : language === 'en'
              ? 'Image downloaded!'
              : 'चित्र सफलतापूर्वक डाउनलोड हो गया!'
          );
          return;
        }
        const resp = await fetch(safeUrl, { mode: 'cors' });
        if (!resp.ok) throw new Error('Fetch failed');
        const blob = await resp.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `saheb-world-${item.id}.jpg`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 1500);
        notifyStatus(
          'ok',
          language === 'pb'
            ? 'ਚਿੱਤਰ ਡਾਊਨਲੋਡ ਹੋ ਗਿਆ!'
            : language === 'en'
            ? 'Image downloaded!'
            : 'चित्र सफलतापूर्वक डाउनलोड हो गया!'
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
      if (!ctx) throw new Error('Canvas unavailable');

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
            ? 'ਸੁਨਹਿਰੀ ਬਾਰਡਰ ਵਾਲਾ ਚਿੱਤਰ ਡਾਊਨਲੋਡ ਹੋ ਗਿਆ!'
            : language === 'en'
            ? 'Gold-framed image downloaded!'
            : 'सुनहरे बॉर्डर सहित चित्र डाउनलोड हो गया!'
        );
      }, 'image/png');
    } catch {
      try {
        const a = document.createElement('a');
        a.href = getAttachmentUrl(safeUrl);
        a.download = `saheb-world-${item.id}.jpg`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        notifyStatus(
          'ok',
          language === 'pb'
            ? 'ਚਿੱਤਰ ਡਾਊਨਲੋਡ ਹੋ ਰਿਹਾ ਹੈ...'
            : language === 'en'
            ? 'Image downloading...'
            : 'चित्र डाउनलोड हो रहा है...'
        );
      } catch {
        notifyStatus(
          'err',
          language === 'pb'
            ? 'ਡਾਊਨਲੋਡ ਵਿੱਚ ਅਸਮਰੱਥ। ਕਿਰਪਾ ਕਰਕੇ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।'
            : language === 'en'
            ? 'Unable to download image directly on this device.'
            : 'इस डिवाइस पर सीधे डाउनलोड में समस्या आई।'
        );
      }
    }
  };

  const handleShareImage = async (item: SharedPoolImageItem) => {
    sacredHaptics.lightTap();
    const title = item.title[language] || item.title.hi;
    const sub = item.subtitle[language] || item.subtitle.hi;
    const shareUrl = item.imageUrl && /^https?:\/\//i.test(item.imageUrl)
      ? optimizeCloudinaryImageUrl(item.imageUrl)
      : window.location.href;
    const txt = `${title}${sub ? ` — ${sub}` : ''}\n${shareUrl}\n।। साहेब बंदगी साहेब ।। 🙏 (Saheb World)`;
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
          ? 'Title & link copied to clipboard!'
          : 'शीर्षक और लिंक क्लिपबोर्ड में कॉपी हो गया!'
      );
    } catch {
      notifyStatus(
        'err',
        language === 'pb'
          ? 'ਸਾਂਝਾ ਕਰਨ ਵਿੱਚ ਅਸਮਰੱਥ।'
          : language === 'en'
          ? 'Unable to share or copy right now.'
          : 'शेयर या कॉपी करने में समस्या आई।'
      );
    }
  };

  return (
    <div className="w-full space-y-5 pb-8 animate-fadeIn">
      {/* Top Action & Upload Strip */}
      <div
        style={{
          backgroundColor: isDarkMode ? '#1E150F' : '#FFFDF9',
          borderColor: 'rgba(217, 119, 6, 0.38)',
        }}
        className="rounded-2xl border p-3.5 sm:p-4 shadow-sm space-y-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <h2
              style={{ color: theme.sacredMaroon }}
              className="text-sm sm:text-base font-serif font-black leading-snug"
            >
              {language === 'pb'
                ? 'ਸਤਗੁਰੂ ਕਬੀਰ ਦਿਵਯ ਦਰਸ਼ਨ, ਤੀਰਥ ਵਾਲਪੇਪਰ ਤੇ ਚਿੱਤਰ ਗੈਲਰੀ'
                : language === 'en'
                ? 'Satguru Kabir Divya Darshan & Teerth Wallpaper Gallery'
                : 'सतगुरु कबीर दिव्य दर्शन, तीर्थ वॉलपेपर एवं चित्र दीर्घा'}
            </h2>
            <p className="text-[11px] sm:text-xs font-serif opacity-80 leading-snug">
              {language === 'pb'
                ? 'ਬਿਨਾਂ ਕ੍ਰੌਪ ਕੀਤੇ ਸੁਰੱਖਿਅਤ ਫ੍ਰੇਮ ਵਿੱਚ ਪਾਵਨ ਦਰਸ਼ਨ, ਤੀਰਥ ਵਾਲਪੇਪਰ ਤੇ ਨਿੱਜੀ ਅੱਪਲੋਡ'
                : language === 'en'
                ? 'Uncropped HD sacred darshan, migrated Teerth wallpapers, and local gallery uploads'
                : 'बिना क्रॉप किए सुरक्षित फ्रेम में पावन दर्शन, तीर्थ वॉलपेपर एवं निजी अपलोड'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 ml-auto">
            {onClose && (
              <button
                type="button"
                onClick={() => {
                  sacredHaptics.lightTap();
                  onClose();
                }}
                style={{
                  backgroundColor: isDarkMode ? '#2C1E16' : '#FFFDF9',
                  borderColor: 'rgba(217, 119, 6, 0.45)',
                  color: isDarkMode ? '#FDE68A' : '#6B1D1D',
                }}
                className="px-3 py-1.5 rounded-xl border font-serif font-black text-xs flex items-center gap-1.5 cursor-pointer shadow-xs hover:opacity-95 active:scale-95 transition"
                title={language === 'pb' ? 'ਵਾਪਸ' : language === 'en' ? 'Back' : 'वापस जाएँ'}
              >
                <X className="w-3.5 h-3.5 shrink-0 text-amber-700 dark:text-amber-400" />
                <span>{language === 'pb' ? 'ਵਾਪਸ' : language === 'en' ? 'Back' : 'वापस जाएँ'}</span>
              </button>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileUpload}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              style={{
                backgroundColor: theme.buttonPrimaryBg,
                color: theme.buttonPrimaryText,
                borderColor: theme.accentGold,
              }}
              className="px-3 py-1.5 rounded-xl border font-serif font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-xs hover:opacity-95"
            >
              <Upload className="w-3.5 h-3.5 shrink-0" />
              <span>
                {language === 'pb'
                  ? 'ਚਿੱਤਰ ਅੱਪਲੋਡ'
                  : language === 'en'
                  ? 'Upload Photo'
                  : 'चित्र अपलोड करें'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                sacredHaptics.lightTap();
                setShowAddUrlBox((p) => !p);
              }}
              style={{
                backgroundColor: theme.bgSecondary,
                color: theme.textPrimary,
                borderColor: theme.cardBorder,
              }}
              className="px-3 py-1.5 rounded-xl border font-serif font-bold text-xs flex items-center gap-1.5 cursor-pointer hover:opacity-90"
            >
              <Link2 className="w-3.5 h-3.5 text-amber-600 shrink-0" />
              <span>
                {language === 'pb' ? 'URL ਜੋੜੋ' : language === 'en' ? 'Add URL' : 'लिंक जोड़ें'}
              </span>
            </button>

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
              title={
                language === 'pb'
                  ? 'ਪੂਰਾ ਚਿੱਤਰ (Contain) ਜਾਂ ਪੂਰਾ ਫ੍ਰੇਮ (Cover)'
                  : language === 'en'
                  ? 'Toggle Full Image (Contain) vs Full Frame Fill (Cover)'
                  : 'पूरा चित्र (Contain) या पूरा फ्रेम भरें (Cover) चुनें'
              }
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

        {showAddUrlBox && (
          <form
            onSubmit={handleAddUrlPhoto}
            className="pt-2.5 border-t border-amber-500/20 grid grid-cols-1 sm:grid-cols-12 gap-2"
          >
            <input
              type="text"
              value={titleInput}
              onChange={(e) => setTitleInput(e.target.value)}
              placeholder={
                language === 'pb'
                  ? 'ਚਿੱਤਰ ਸਿਰਲੇਖ (ਵਿਕਲਪਿਕ)'
                  : language === 'en'
                  ? 'Image title (optional)'
                  : 'चित्र का शीर्षक (वैकल्पिक)'
              }
              style={{
                backgroundColor: isDarkMode ? '#14110E' : '#FFFFFF',
                borderColor: theme.cardBorder,
                color: theme.textPrimary,
              }}
              className="sm:col-span-4 px-3 py-2 rounded-xl border text-xs font-serif outline-none"
            />
            <input
              type="url"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="https://res.cloudinary.com/.../image.jpg"
              style={{
                backgroundColor: isDarkMode ? '#14110E' : '#FFFFFF',
                borderColor: theme.cardBorder,
                color: theme.textPrimary,
              }}
              className="sm:col-span-6 px-3 py-2 rounded-xl border text-xs font-mono outline-none"
            />
            <button
              type="submit"
              className="sm:col-span-2 px-3 py-2 rounded-xl bg-[#8B2500] text-white text-xs font-serif font-bold flex items-center justify-center gap-1 cursor-pointer"
            >
              <ImagePlus className="w-3.5 h-3.5" />
              <span>{language === 'pb' ? 'ਜੋੜੋ' : language === 'en' ? 'Add' : 'जोड़ें'}</span>
            </button>
          </form>
        )}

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
      </div>

      {/* Filter Tabs: सभी चित्र | दिव्य दर्शन | तीर्थ वॉलपेपर */}
      <div className="flex items-center justify-center gap-2 flex-wrap">
        <button
          type="button"
          onClick={() => {
            sacredHaptics.lightTap();
            setActiveFilter('all');
          }}
          style={{
            backgroundColor: activeFilter === 'all' ? theme.buttonPrimaryBg : theme.cardBg,
            color: activeFilter === 'all' ? theme.buttonPrimaryText : theme.textPrimary,
            borderColor: theme.accentGold,
          }}
          className="px-4 py-2 rounded-xl border text-xs sm:text-sm font-bold font-serif transition cursor-pointer"
        >
          {language === 'pb'
            ? `ਸਾਰੇ ਚਿੱਤਰ (${galleryList.length})`
            : language === 'en'
            ? `All Images (${galleryList.length})`
            : `सभी चित्र (${galleryList.length})`}
        </button>

        <button
          type="button"
          onClick={() => {
            sacredHaptics.lightTap();
            setActiveFilter('darshan');
          }}
          style={{
            backgroundColor: activeFilter === 'darshan' ? theme.buttonPrimaryBg : theme.cardBg,
            color: activeFilter === 'darshan' ? theme.buttonPrimaryText : theme.textPrimary,
            borderColor: theme.accentGold,
          }}
          className="px-4 py-2 rounded-xl border text-xs sm:text-sm font-bold font-serif transition cursor-pointer"
        >
          {language === 'pb'
            ? `ਦਿਵਯ ਦਰਸ਼ਨ (${darshanCount})`
            : language === 'en'
            ? `Divine Darshan (${darshanCount})`
            : `दिव्य दर्शन (${darshanCount})`}
        </button>

        <button
          type="button"
          onClick={() => {
            sacredHaptics.lightTap();
            setActiveFilter('teerth');
          }}
          style={{
            backgroundColor: activeFilter === 'teerth' ? theme.buttonPrimaryBg : theme.cardBg,
            color: activeFilter === 'teerth' ? theme.buttonPrimaryText : theme.textPrimary,
            borderColor: theme.accentGold,
          }}
          className="px-4 py-2 rounded-xl border text-xs sm:text-sm font-bold font-serif transition cursor-pointer"
        >
          {language === 'pb'
            ? `ਤੀਰਥ ਵਾਲਪੇਪਰ (${teerthWallpaperCount})`
            : language === 'en'
            ? `Teerth Wallpapers (${teerthWallpaperCount})`
            : `तीर्थ वॉलपेपर (${teerthWallpaperCount})`}
        </button>
      </div>

      {/* Gallery Grid — Strictly Uncropped object-contain Safe Frames */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredGalleryList.map((item) => (
          <div
            key={item.id}
            style={{
              backgroundColor: theme.cardBg,
              borderColor: theme.accentGold,
              color: theme.textPrimary,
            }}
            className="rounded-2xl border-2 shadow-md flex flex-col justify-between group overflow-hidden"
          >
            <div
              onClick={() => {
                sacredHaptics.lightTap();
                setLightboxItem(item);
              }}
              style={{
                background: isDarkMode ? '#120D0A' : '#F9F5EB',
              }}
              className="relative cursor-pointer p-3 sm:p-4 flex items-center justify-center min-h-[190px]"
            >
              <div
                className={`relative w-full flex items-center justify-center transition-all duration-300 ${
                  isGoldBorderOn
                    ? 'border-[3px] border-amber-500 shadow-[0_0_20px_rgba(217,119,6,0.3)] rounded-xl p-4 bg-amber-50/50 dark:bg-stone-900/80 ring-2 ring-amber-300/60'
                    : 'border-0 p-1 bg-transparent'
                }`}
              >
                {isGoldBorderOn && (
                  <>
                    <div className="absolute top-1 left-1.5 text-[10px] text-amber-600 dark:text-amber-400 font-serif select-none pointer-events-none">
                      ╔═❖
                    </div>
                    <div className="absolute top-1 right-1.5 text-[10px] text-amber-600 dark:text-amber-400 font-serif select-none pointer-events-none">
                      ❖═╗
                    </div>
                    <div className="absolute bottom-1 left-1.5 text-[10px] text-amber-600 dark:text-amber-400 font-serif select-none pointer-events-none">
                      ╚═❖
                    </div>
                    <div className="absolute bottom-1 right-1.5 text-[10px] text-amber-600 dark:text-amber-400 font-serif select-none pointer-events-none">
                      ❖═╝
                    </div>
                  </>
                )}

                {item.imageUrl ? (
                  <div
                    className={
                      imageFitMode === 'cover'
                        ? 'w-full aspect-[4/3] overflow-hidden rounded-lg'
                        : 'w-full flex items-center justify-center'
                    }
                  >
                    <img
                      src={optimizeCloudinaryImageUrl(item.imageUrl)}
                      alt={item.title[language] || item.title.hi}
                      loading="lazy"
                      crossOrigin="anonymous"
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        const imgEl = e.currentTarget as HTMLImageElement;
                        const rawUrl = getRawCloudinaryUrl(item.imageUrl || '');
                        if (rawUrl && !imgEl.dataset.rawFallbackApplied && imgEl.src !== rawUrl) {
                          imgEl.dataset.rawFallbackApplied = '1';
                          imgEl.src = rawUrl;
                          return;
                        }
                        if (!imgEl.dataset.fallbackApplied) {
                          imgEl.dataset.fallbackApplied = '1';
                          imgEl.src = '/saheb_world_logo_main.jpg';
                        }
                      }}
                      className={
                        imageFitMode === 'cover'
                          ? 'w-full h-full object-cover block rounded-lg'
                          : 'w-full h-auto max-h-[520px] object-contain block mx-auto rounded-lg'
                      }
                    />
                  </div>
                ) : item.sacredSvgType ? (
                  <SacredEmblemArtwork type={item.sacredSvgType} />
                ) : null}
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

            <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
              <div className="space-y-1">
                <div className="flex items-center gap-1.5 flex-wrap">
                  {item.tags.some((t) => t === 'teerth' || t === 'wallpaper') && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold font-serif bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/30">
                      {language === 'pb' ? 'ਤੀਰਥ ਵਾਲਪੇਪਰ' : language === 'en' ? 'Teerth Wallpaper' : 'तीर्थ वॉलपेपर'}
                    </span>
                  )}
                </div>
                <h3
                  style={{ color: theme.sacredMaroon }}
                  className="font-serif font-black text-base leading-snug break-words"
                >
                  {item.title[language] || item.title.hi}
                </h3>
                {(item.subtitle[language] || item.subtitle.hi) && (
                  <p className="text-xs font-serif opacity-80 leading-relaxed break-words">
                    {item.subtitle[language] || item.subtitle.hi}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between gap-2 pt-3 border-t border-amber-500/20">
                {item.imageUrl ? (
                  <button
                    type="button"
                    onClick={() => handleDownloadImage(item)}
                    style={{
                      backgroundColor: '#7F1D1D',
                      color: '#FDE68A',
                      borderColor: '#D97706',
                    }}
                    className="flex-1 py-2 px-3 rounded-xl border font-serif font-bold text-xs inline-flex items-center justify-center gap-1.5 shadow-sm hover:opacity-90 active:scale-95 transition cursor-pointer whitespace-nowrap"
                  >
                    <Download className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                    <span>
                      {language === 'pb'
                        ? 'ਡਾਊਨਲੋਡ'
                        : language === 'en'
                        ? 'Download'
                        : 'डाउनलोड करें'}
                    </span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setLightboxItem(item)}
                    style={{
                      backgroundColor: theme.buttonPrimaryBg,
                      color: theme.buttonPrimaryText,
                      borderColor: theme.accentGold,
                    }}
                    className="flex-1 py-2 px-3 rounded-xl border font-serif font-bold text-xs inline-flex items-center justify-center gap-1.5 shadow-sm hover:opacity-90 transition cursor-pointer whitespace-nowrap"
                  >
                    <Maximize2 className="w-3.5 h-3.5 shrink-0" />
                    <span>{language === 'pb' ? 'ਦਰਸ਼ਨ ਕਰੋ' : language === 'en' ? 'View' : 'दर्शन करें'}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => handleShareImage(item)}
                  style={{
                    backgroundColor: theme.bgSecondary,
                    borderColor: theme.cardBorder,
                    color: theme.textPrimary,
                  }}
                  className="py-2 px-3 rounded-xl border font-serif font-bold text-xs inline-flex items-center justify-center shadow-2xs hover:opacity-90 active:scale-95 transition cursor-pointer shrink-0"
                  title="Share"
                  aria-label="Share"
                >
                  <Share2 className="w-3.5 h-3.5 text-amber-600" />
                </button>

                {item.source === 'local' && (
                  <button
                    type="button"
                    onClick={() => handleDeleteLocal(item.id)}
                    className="py-2 px-3 rounded-xl border border-red-500/35 bg-red-500/10 text-red-700 dark:text-red-300 font-serif font-bold text-xs inline-flex items-center justify-center hover:bg-red-500/20 transition cursor-pointer shrink-0"
                    title="Delete"
                    aria-label="Delete"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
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
            className="fixed inset-0 z-[9999] flex items-center justify-center p-2 sm:p-5 bg-black/90 backdrop-blur-md animate-fadeIn"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-5xl max-h-[94dvh] rounded-2xl border border-amber-500/45 bg-[#140E0A] text-white shadow-2xl flex flex-col overflow-hidden"
            >
              {/* Sticky Header */}
              <div className="shrink-0 flex items-center justify-between gap-3 px-4 py-3 border-b border-amber-500/25 bg-black/60">
                <div className="min-w-0 flex items-center gap-2.5">
                  {filteredGalleryList.length > 1 && lightboxIndex >= 0 && (
                    <span className="px-2 py-0.5 rounded-md bg-amber-500/20 border border-amber-400/35 text-amber-200 font-mono text-xs tabular-nums shrink-0">
                      {lightboxIndex + 1} / {filteredGalleryList.length}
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

              {/* Main Image Viewport */}
              <div className="relative flex-1 min-h-0 flex items-center justify-center p-2.5 sm:p-4 bg-black/50 overflow-hidden">
                {filteredGalleryList.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleNavigateLightbox(-1)}
                    aria-label="Previous image"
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
                  {lightboxItem.imageUrl ? (
                    <img
                      src={optimizeCloudinaryImageUrl(lightboxItem.imageUrl)}
                      alt={lightboxItem.title[language] || lightboxItem.title.hi}
                      crossOrigin="anonymous"
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        const imgEl = e.currentTarget as HTMLImageElement;
                        const rawUrl = getRawCloudinaryUrl(lightboxItem.imageUrl || '');
                        if (rawUrl && !imgEl.dataset.rawFallbackApplied && imgEl.src !== rawUrl) {
                          imgEl.dataset.rawFallbackApplied = '1';
                          imgEl.src = rawUrl;
                          return;
                        }
                        if (!imgEl.dataset.fallbackApplied) {
                          imgEl.dataset.fallbackApplied = '1';
                          imgEl.src = '/saheb_world_logo_main.jpg';
                        }
                      }}
                      className={
                        imageFitMode === 'cover'
                          ? 'w-full h-full object-cover block rounded-lg'
                          : 'max-w-full max-h-[calc(94dvh-195px)] w-auto h-auto object-contain block rounded-lg mx-auto'
                      }
                    />
                  ) : lightboxItem.sacredSvgType ? (
                    <SacredEmblemArtwork type={lightboxItem.sacredSvgType} className="w-64 h-64 sm:w-72 sm:h-72" />
                  ) : null}
                </div>

                {filteredGalleryList.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleNavigateLightbox(1)}
                    aria-label="Next image"
                    className="absolute right-2 sm:right-3 z-20 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-black/70 hover:bg-amber-600/90 border border-amber-400/45 text-white flex items-center justify-center transition cursor-pointer shadow-lg"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                )}
              </div>

              {/* Sticky Footer Controls */}
              <div className="shrink-0 px-3.5 sm:px-4 py-3 border-t border-amber-500/25 bg-black/65 space-y-2.5">
                {(lightboxItem.subtitle[language] || lightboxItem.subtitle.hi) && (
                  <p className="max-h-20 overflow-y-auto text-xs sm:text-sm font-serif text-amber-200/90 text-center break-words px-1">
                    {lightboxItem.subtitle[language] || lightboxItem.subtitle.hi}
                  </p>
                )}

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
                        ? 'ਡਾਊਨਲੋਡ'
                        : language === 'en'
                        ? 'Download'
                        : 'डाउनलोड करें'}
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