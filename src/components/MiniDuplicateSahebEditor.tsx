import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Check,
  CheckCircle2,
  Copy,
  Download,
  Eye,
  EyeOff,
  Feather,
  FileJson,
  FolderOpen,
  Image as ImageIcon,
  Loader2,
  Moon,
  Palette,
  PenSquare,
  Plus,
  RotateCcw,
  Save,
  Scroll,
  ScrollText,
  Search,
  Settings,
  Sparkles,
  Sun,
  Trash2,
  Upload,
  Volume2,
  VolumeX,
  Wand2,
  X,
} from 'lucide-react';
import { useAppTheme } from '../theme/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { Language } from '../types';
import {
  ADMIN_GRANTH_SLOTS,
  ADMIN_SLOT_CATEGORIES,
  AdminGranthSlotDefinition,
  AdminGranthSlotId,
  AdminSlotCategoryId,
  injectSlotJson,
  NITNEM_SCOPE_META,
  getScopeFromCategoryId,
} from '../services/adminSlotInjectorStore';
import {
  ensureSlotBuiltinsLoaded,
  exportAllAdminOverridesJsonString,
  getSlotBuiltinOverrides,
  getSlotItems,
  getSlotMediaImages,
  purifyCommentaryText,
  restoreBuiltinItem,
  SahebSlotItem,
  saveSlotMediaImages,
  SlotMediaImageItem,
  updateOrDeleteAnyItem,
} from '../utils/sahebDataStore';
import {
  downloadFullSahebWorldBackup,
  restoreFullSahebWorldBackup,
} from '../services/fullBackupRestore';
import { satyanaamAudio, DHUN_STATE_EVENT } from '../services/audioDhun';
import { sacredHaptics } from '../services/haptics';
import { SatyanaamBanner, SahebBandagiFooter } from './SacredIcons';
import { KabirVaniCardMaker } from './KabirVaniCardMaker';
import { NatureWallpaperEngine } from './NatureWallpaperEngine';
import { AdminSakhiCardGenerator } from './AdminSakhiCardGenerator';
import { SacredEightFolderGallery } from './SacredEightFolderGallery';
import {
  EIGHT_SACRED_CATEGORIES,
  FolderWallpaperItem,
  SacredFolderCategory,
  getDiscoveredFolderWallpapers,
} from '../utils/folderWallpapers';
import {
  DarshanPortraitState,
  getCustomDarshanState,
  publishAdminDarshanPortrait,
  resetAdminDarshanPortrait,
  subscribeToCustomPortraitState,
} from '../services/customPortraitStore';
import {
  deleteAdminSacredMedia,
  SacredMediaItem,
  subscribeToSacredMedia,
} from '../services/sacredMediaService';
import { addDeletedMediaId } from '../utils/deletedMediaIds';
import { OfflineMediaImage } from './OfflineMediaImage';

interface MiniDuplicateSahebEditorProps {
  language: Language;
  initialSlotId?: AdminGranthSlotId;
  onSlotChanged?: (slotId: AdminGranthSlotId) => void;
  onNotify?: (message: string, isError?: boolean) => void;
}

type MiniWorkspaceTab = 'slots' | 'card_studio' | 'wallpaper_engine' | 'sakhi_publisher' | 'darshan_media';

interface EditorDraft {
  id: string;
  isNew: boolean;
  source: 'builtin' | 'edited' | 'injected';
  order: number;
  sectionId: string;
  titleHi: string;
  titlePb: string;
  titleEn: string;
  linesHi: string;
  linesPb: string;
  linesEn: string;
  bhavarthHi: string;
  bhavarthPb: string;
  bhavarthEn: string;
  imageUrl: string;
  tags: string;
  raw?: Record<string, unknown>;
}

const PREWARM_SLOT_NUMBERS = [
  1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 19, 21, 22, 23, 29, 40, 43, 48, 55, 58, 60,
];

function createDraftFromItem(item: SahebSlotItem): EditorDraft {
  return {
    id: item.id,
    isNew: false,
    source: item.source,
    order: item.order,
    sectionId: item.sectionId || item.category || '',
    titleHi: item.title.hi || '',
    titlePb: item.title.pb || '',
    titleEn: item.title.en || '',
    linesHi: (item.lines.hi || []).join('\n'),
    linesPb: (item.lines.pb || []).join('\n'),
    linesEn: (item.lines.en || []).join('\n'),
    bhavarthHi: item.bhavarth?.hi || item.subtitle?.hi || '',
    bhavarthPb: item.bhavarth?.pb || item.subtitle?.pb || '',
    bhavarthEn: item.bhavarth?.en || item.subtitle?.en || item.englishTranslation || '',
    imageUrl: item.imageUrl || '',
    tags: (item.tags || []).join(', '),
    raw: item.raw,
  };
}

function createEmptyDraft(slotNumber: number, nextOrder: number, sectionId = ''): EditorDraft {
  return {
    id: `custom-slot-${slotNumber}-${Date.now()}`,
    isNew: true,
    source: 'injected',
    order: nextOrder,
    sectionId,
    titleHi: '',
    titlePb: '',
    titleEn: '',
    linesHi: '',
    linesPb: '',
    linesEn: '',
    bhavarthHi: '',
    bhavarthPb: '',
    bhavarthEn: '',
    imageUrl: '',
    tags: '',
  };
}

function serializeSlotItemsForExport(items: SahebSlotItem[]) {
  return items.map((item) => ({
    id: item.id,
    order: item.order,
    ...(item.sectionId ? { sectionId: item.sectionId } : {}),
    ...(item.category ? { category: item.category } : {}),
    title: {
      hi: item.title.hi,
      pb: item.title.pb,
      en: item.title.en,
    },
    lines: {
      hi: item.lines.hi,
      pb: item.lines.pb,
      en: item.lines.en,
    },
    ...(item.bhavarth
      ? {
          bhavarth: {
            hi: item.bhavarth.hi,
            pb: item.bhavarth.pb,
            en: item.bhavarth.en,
          },
        }
      : {}),
    ...(item.englishTranslation ? { englishTranslation: item.englishTranslation } : {}),
    ...(item.imageUrl ? { imageUrl: item.imageUrl, mediaType: item.mediaType || 'image' } : {}),
    ...(item.tags && item.tags.length > 0 ? { tags: item.tags } : {}),
  }));
}

function triggerJsonDownload(filename: string, jsonText: string): void {
  const blob = new Blob([jsonText], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export const MiniDuplicateSahebEditor: React.FC<MiniDuplicateSahebEditorProps> = ({
  language,
  initialSlotId = 'slot-1-nitnem',
  onSlotChanged,
  onNotify,
}) => {
  const { theme, isDarkMode, toggleDarkMode, fontSize, setFontSize } = useAppTheme();
  const { setLanguage } = useLanguage();
  const importFileInputRef = useRef<HTMLInputElement | null>(null);
  const darshanUploadRef = useRef<HTMLInputElement | null>(null);

  const [workspaceTab, setWorkspaceTab] = useState<MiniWorkspaceTab>('slots');
  const [isDhunPlaying, setIsDhunPlaying] = useState<boolean>(() => satyanaamAudio.getIsPlaying());
  const [showBhavarthGlobal, setShowBhavarthGlobal] = useState<boolean>(() => {
    try {
      return localStorage.getItem('sahebworld_show_bhavarth') !== 'false';
    } catch {
      return true;
    }
  });

  const [activeSlotId, setActiveSlotId] = useState<AdminGranthSlotId>(initialSlotId);
  const [slotLayoutMode, setSlotLayoutMode] = useState<'order' | 'categories'>('order');
  const [slotCategoryFilter, setSlotCategoryFilter] = useState<'all' | AdminSlotCategoryId>('all');
  const [slotSearch, setSlotSearch] = useState('');
  const [slotCounts, setSlotCounts] = useState<Record<number, number>>({});
  const [slotOverrideCounts, setSlotOverrideCounts] = useState<Record<number, number>>({});

  const [items, setItems] = useState<SahebSlotItem[]>([]);
  const [isLoadingSlot, setIsLoadingSlot] = useState(false);
  const [sectionFilter, setSectionFilter] = useState<string>('all');
  const [itemSearch, setItemSearch] = useState('');
  const [visibleItemLimit, setVisibleItemLimit] = useState(80);

  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [draft, setDraft] = useState<EditorDraft | null>(null);
  const [editorViewMode, setEditorViewMode] = useState<'edit' | 'split' | 'preview'>('split');
  const [langFocus, setLangFocus] = useState<'all' | 'hi' | 'pb' | 'en'>('all');
  const [isSaving, setIsSaving] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [showPasteImport, setShowPasteImport] = useState(false);
  const [pasteImportText, setPasteImportText] = useState('');
  const [localBanner, setLocalBanner] = useState<{ text: string; isError?: boolean } | null>(null);

  // Mirrored Media & Slot #14 Darshan Management State
  const [showDraftFolderPicker, setShowDraftFolderPicker] = useState(false);
  const [draftFolderCat, setDraftFolderCat] = useState<SacredFolderCategory>('satguru');
  const discoveredWallpapers = useMemo(() => getDiscoveredFolderWallpapers(), []);
  const [darshanState, setDarshanState] = useState<DarshanPortraitState>(() => getCustomDarshanState());
  const [slot14MediaList, setSlot14MediaList] = useState<SlotMediaImageItem[]>(() => getSlotMediaImages(14));
  const [cloudMediaItems, setCloudMediaItems] = useState<SacredMediaItem[]>([]);
  const [isDarshanBusy, setIsDarshanBusy] = useState(false);

  const emitBanner = useCallback(
    (text: string, isError = false) => {
      setLocalBanner({ text, isError });
      onNotify?.(text, isError);
      window.setTimeout(() => {
        setLocalBanner((prev) => (prev?.text === text ? null : prev));
      }, 4200);
    },
    [onNotify]
  );

  useEffect(() => {
    const syncDhun = (e: Event) => {
      const detail = (e as CustomEvent<{ isPlaying?: boolean }>).detail;
      setIsDhunPlaying(typeof detail?.isPlaying === 'boolean' ? detail.isPlaying : satyanaamAudio.getIsPlaying());
    };
    window.addEventListener(DHUN_STATE_EVENT, syncDhun as EventListener);
    return () => window.removeEventListener(DHUN_STATE_EVENT, syncDhun as EventListener);
  }, []);

  useEffect(() => {
    const unsubPortrait = subscribeToCustomPortraitState(setDarshanState);
    const unsubMedia = subscribeToSacredMedia(setCloudMediaItems);
    const syncSlot14 = () => setSlot14MediaList(getSlotMediaImages(14));
    window.addEventListener('sahebworld-slot-updated', syncSlot14);
    window.addEventListener('saheb_admin_slots_updated', syncSlot14);
    return () => {
      unsubPortrait();
      unsubMedia();
      window.removeEventListener('sahebworld-slot-updated', syncSlot14);
      window.removeEventListener('saheb_admin_slots_updated', syncSlot14);
    };
  }, []);

  const FONT_SCALE_ORDER: Array<'small' | 'normal' | 'medium' | 'large' | 'xlarge' | 'xl' | 'elderly'> = [
    'small', 'normal', 'medium', 'large', 'xlarge', 'xl', 'elderly',
  ];

  const adjustMiniFontSize = (delta: -1 | 1) => {
    sacredHaptics.lightTap();
    const curIdx = Math.max(0, FONT_SCALE_ORDER.indexOf(fontSize));
    const nextIdx = Math.max(0, Math.min(FONT_SCALE_ORDER.length - 1, curIdx + delta));
    setFontSize(FONT_SCALE_ORDER[nextIdx]);
  };

  const toggleMiniBhavarth = () => {
    sacredHaptics.lightTap();
    setShowBhavarthGlobal((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('sahebworld_show_bhavarth', String(next));
        window.dispatchEvent(
          new CustomEvent('sahebworld_bhavarth_changed', { detail: { show: next, showBhavarth: next } })
        );
      } catch {}
      return next;
    });
  };

  const handleMiniDarshanUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setIsDarshanBusy(true);
    try {
      const res = await publishAdminDarshanPortrait(file, 'contain');
      if (res.savedLocally) {
        emitBanner(
          language === 'pb'
            ? '✓ ਸਲੋਟ #14 ਦਰਸ਼ਨ ਚਿੱਤਰ ਅੱਪਲੋਡ ਹੋ ਗਿਆ!'
            : language === 'en'
            ? '✓ Slot #14 Darshan portrait uploaded!'
            : '✓ स्लॉट #14 दर्शन चित्र सफलतापूर्वक अपलोड हो गया!'
        );
      } else {
        emitBanner(res.error || 'Upload failed', true);
      }
    } finally {
      setIsDarshanBusy(false);
    }
  };

  const handleMiniPermanentResetDarshan = async () => {
    setIsDarshanBusy(true);
    try {
      await resetAdminDarshanPortrait();
      emitBanner(
        language === 'pb'
          ? '✓ ਸਲੋਟ #14 ਕਸਟਮ ਦਰਸ਼ਨ ਚਿੱਤਰ ਹਟਾ ਦਿੱਤਾ ਗਿਆ।'
          : language === 'en'
          ? '✓ Slot #14 custom portrait permanently removed.'
          : '✓ स्लॉट #14 कस्टम दर्शन चित्र स्थायी रूप से हटा दिया गया।'
      );
    } finally {
      setIsDarshanBusy(false);
    }
  };

  const handleMiniDeleteSlot14Item = async (item: SlotMediaImageItem) => {
    setIsDarshanBusy(true);
    try {
      addDeletedMediaId(item.id);
      if (item.imageUrl) addDeletedMediaId(item.imageUrl);
      const next = slot14MediaList.filter((x) => x.id !== item.id);
      await saveSlotMediaImages(14, next);
      setSlot14MediaList(next);
      emitBanner(
        language === 'pb'
          ? '✓ ਦਰਸ਼ਨ ਸਲਾਈਡ ਸਥਾਈ ਤੌਰ ਤੇ ਹਟਾਈ ਗਈ।'
          : language === 'en'
          ? '✓ Darshan item permanently deleted.'
          : '✓ दर्शन स्लाइड स्थायी रूप से हटाई गई।'
      );
    } finally {
      setIsDarshanBusy(false);
    }
  };

  const handleMiniDeleteCloudMedia = async (item: SacredMediaItem) => {
    setIsDarshanBusy(true);
    try {
      addDeletedMediaId(item.id);
      if (item.mediaUrl) addDeletedMediaId(item.mediaUrl);
      const res = await deleteAdminSacredMedia(item.id);
      if (res.success) {
        emitBanner(
          language === 'pb'
            ? '✓ ਮੀਡੀਆ ਆਈਟਮ ਸਥਾਈ ਤੌਰ ਤੇ ਹਟਾਈ ਗਈ।'
            : language === 'en'
            ? '✓ Cloud media item permanently removed.'
            : '✓ मीडिया आइटम स्थायी रूप से हटाया गया।'
        );
      } else {
        emitBanner(res.error || 'Delete failed', true);
      }
    } finally {
      setIsDarshanBusy(false);
    }
  };

  const activeSlotMeta: AdminGranthSlotDefinition = useMemo(
    () => ADMIN_GRANTH_SLOTS.find((s) => s.id === activeSlotId) || ADMIN_GRANTH_SLOTS[0],
    [activeSlotId]
  );

  const refreshCounts = useCallback(() => {
    const counts: Record<number, number> = {};
    const ovCounts: Record<number, number> = {};
    for (const s of ADMIN_GRANTH_SLOTS) {
      counts[s.slotNumber] = getSlotItems(s.slotNumber).length;
      ovCounts[s.slotNumber] = Object.keys(getSlotBuiltinOverrides(s.slotNumber)).length;
    }
    setSlotCounts(counts);
    setSlotOverrideCounts(ovCounts);
  }, []);

  const loadSlotData = useCallback(
    async (slotMeta: AdminGranthSlotDefinition, keepSelectionId?: string | null) => {
      setIsLoadingSlot(true);
      try {
        await ensureSlotBuiltinsLoaded(slotMeta.slotNumber);
        const loadedItems = getSlotItems(slotMeta.slotNumber);
        setItems(loadedItems);
        refreshCounts();

        if (loadedItems.length > 0) {
          const target =
            (keepSelectionId ? loadedItems.find((it) => it.id === keepSelectionId) : undefined) ||
            loadedItems[0];
          setSelectedItemId(target.id);
          setDraft(createDraftFromItem(target));
        } else {
          setSelectedItemId(null);
          setDraft(null);
        }
      } catch (err) {
        emitBanner(
          err instanceof Error ? err.message : 'स्लॉट डेटा लोड करने में त्रुटि हुई।',
          true
        );
      } finally {
        setIsLoadingSlot(false);
      }
    },
    [emitBanner, refreshCounts]
  );

  // Sync external initialSlotId change
  useEffect(() => {
    if (initialSlotId && ADMIN_GRANTH_SLOTS.some((s) => s.id === initialSlotId)) {
      setActiveSlotId(initialSlotId);
    }
  }, [initialSlotId]);

  // Pre-load active slot immediately
  useEffect(() => {
    setSectionFilter('all');
    setItemSearch('');
    setVisibleItemLimit(activeSlotMeta.slotNumber === 1 ? 150 : 80);
    setConfirmDeleteId(null);
    loadSlotData(activeSlotMeta, null);
    onSlotChanged?.(activeSlotMeta.id);
  }, [activeSlotMeta, loadSlotData, onSlotChanged]);

  // Quietly pre-warm all core built-in slots so slot count badges populate automatically
  useEffect(() => {
    let cancelled = false;
    const prewarm = async () => {
      for (const slotNum of PREWARM_SLOT_NUMBERS) {
        if (cancelled) break;
        await ensureSlotBuiltinsLoaded(slotNum).catch(() => {});
        if (!cancelled) {
          setSlotCounts((prev) => ({ ...prev, [slotNum]: getSlotItems(slotNum).length }));
          setSlotOverrideCounts((prev) => ({
            ...prev,
            [slotNum]: Object.keys(getSlotBuiltinOverrides(slotNum)).length,
          }));
        }
      }
    };
    prewarm();
    return () => {
      cancelled = true;
    };
  }, []);

  const filteredSlots = useMemo(() => {
    const q = slotSearch.trim().toLowerCase();
    return ADMIN_GRANTH_SLOTS.filter((slot) => {
      if (slotCategoryFilter !== 'all' && slot.category !== slotCategoryFilter) return false;
      if (!q) return true;
      return (
        slot.label.toLowerCase().includes(q) ||
        slot.title.hi.toLowerCase().includes(q) ||
        slot.title.en.toLowerCase().includes(q) ||
        slot.title.pb.toLowerCase().includes(q) ||
        String(slot.slotNumber) === q
      );
    });
  }, [slotCategoryFilter, slotSearch]);

  const availableSections = useMemo(() => {
    if (activeSlotMeta.slotNumber === 1) {
      return NITNEM_SCOPE_META.map((m) => ({
        id: m.scope,
        label: m.title[language] || m.title.hi,
      }));
    }
    const secSet = new Map<string, string>();
    for (const item of items) {
      const sec = (item.sectionId || item.category || '').trim();
      if (sec && !secSet.has(sec)) {
        secSet.set(sec, sec);
      }
    }
    return Array.from(secSet.entries()).map(([id, label]) => ({ id, label }));
  }, [activeSlotMeta.slotNumber, items, language]);

  const filteredItems = useMemo(() => {
    const q = itemSearch.trim().toLowerCase();
    return items.filter((item) => {
      if (sectionFilter !== 'all') {
        if (activeSlotMeta.slotNumber === 1) {
          const scope = getScopeFromCategoryId(item.sectionId || item.category);
          if (scope !== sectionFilter) return false;
        } else {
          const sec = (item.sectionId || item.category || '').trim();
          if (sec !== sectionFilter) return false;
        }
      }
      if (!q) return true;
      const haystack = [
        item.id,
        item.title.hi,
        item.title.pb,
        item.title.en,
        ...(item.lines.hi || []),
        ...(item.lines.pb || []),
        ...(item.lines.en || []),
        item.bhavarth?.hi || '',
        item.bhavarth?.pb || '',
        item.bhavarth?.en || '',
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [activeSlotMeta.slotNumber, itemSearch, items, sectionFilter]);

  const handleSelectItem = (item: SahebSlotItem) => {
    setSelectedItemId(item.id);
    setDraft(createDraftFromItem(item));
    setConfirmDeleteId(null);
  };

  const handleCreateNew = () => {
    const maxOrder = items.reduce((acc, it) => Math.max(acc, it.order || 0), 0);
    const defaultSection = sectionFilter !== 'all' ? sectionFilter : '';
    const nextDraft = createEmptyDraft(activeSlotMeta.slotNumber, maxOrder + 1, defaultSection);
    setSelectedItemId(null);
    setDraft(nextDraft);
    setEditorViewMode('split');
    setConfirmDeleteId(null);
  };

  const handlePurifyDraftSpelling = () => {
    if (!draft) return;
    setDraft({
      ...draft,
      titleHi: purifyCommentaryText(draft.titleHi, 'hi'),
      titlePb: purifyCommentaryText(draft.titlePb, 'pb'),
      titleEn: purifyCommentaryText(draft.titleEn, 'en'),
      linesHi: purifyCommentaryText(draft.linesHi, 'hi'),
      linesPb: purifyCommentaryText(draft.linesPb, 'pb'),
      linesEn: purifyCommentaryText(draft.linesEn, 'en'),
      bhavarthHi: purifyCommentaryText(draft.bhavarthHi, 'hi'),
      bhavarthPb: purifyCommentaryText(draft.bhavarthPb, 'pb'),
      bhavarthEn: purifyCommentaryText(draft.bhavarthEn, 'en'),
    });
    emitBanner(
      language === 'pb'
        ? '✓ ਪਾਵਨ ਸ਼ਬਦ-ਜੋੜ (ਸਤਗੁਰੂ, ਸਤਯਨਾਮ, ਸਾਹੇਬ) ਸ਼ੁੱਧ ਕੀਤੇ ਗਏ!'
        : language === 'en'
        ? '✓ Sacred spellings verified (Satguru, Satyanaam, Saheb)!'
        : '✓ पावन वर्तनी शुद्ध की गई (सतगुरु, सत्यनाम, साहेब)!'
    );
  };

  const handleSaveDraft = async () => {
    if (!draft) return;
    const cleanTitleHi = purifyCommentaryText(draft.titleHi.trim(), 'hi');
    const cleanTitlePb = purifyCommentaryText(draft.titlePb.trim() || cleanTitleHi, 'pb');
    const cleanTitleEn = purifyCommentaryText(draft.titleEn.trim() || cleanTitleHi, 'en');

    if (!cleanTitleHi) {
      emitBanner(
        language === 'pb'
          ? 'ਕਿਰਪਾ ਕਰਕੇ ਸਿਰਲੇਖ ਦਰਜ ਕਰੋ।'
          : language === 'en'
          ? 'Please enter at least a title before saving.'
          : 'कृपया सहेजने से पहले शीर्षक दर्ज करें।',
        true
      );
      return;
    }

    const splitLines = (text: string, lang: 'hi' | 'pb' | 'en') =>
      text
        .split('\n')
        .map((l) => purifyCommentaryText(l.trim(), lang))
        .filter(Boolean);

    const parsedLinesHi = splitLines(draft.linesHi, 'hi');
    const parsedLinesPb = splitLines(draft.linesPb, 'pb');
    const parsedLinesEn = splitLines(draft.linesEn, 'en');

    const payloadRecord: Record<string, unknown> = {
      ...(draft.raw || {}),
      id: draft.id,
      order: Number.isFinite(Number(draft.order)) ? Number(draft.order) : 1,
      ...(draft.sectionId.trim() ? { sectionId: draft.sectionId.trim() } : {}),
      title: {
        hi: cleanTitleHi,
        pb: cleanTitlePb,
        en: cleanTitleEn,
      },
      lines: {
        hi: parsedLinesHi.length > 0 ? parsedLinesHi : [cleanTitleHi],
        pb: parsedLinesPb.length > 0 ? parsedLinesPb : parsedLinesHi.length > 0 ? parsedLinesHi : [cleanTitlePb],
        en: parsedLinesEn.length > 0 ? parsedLinesEn : parsedLinesHi.length > 0 ? parsedLinesHi : [cleanTitleEn],
      },
      bhavarth: {
        hi: purifyCommentaryText(draft.bhavarthHi.trim(), 'hi'),
        pb: purifyCommentaryText(draft.bhavarthPb.trim(), 'pb'),
        en: purifyCommentaryText(draft.bhavarthEn.trim(), 'en'),
      },
      ...(draft.bhavarthEn.trim()
        ? { englishTranslation: purifyCommentaryText(draft.bhavarthEn.trim(), 'en') }
        : {}),
      ...(draft.imageUrl.trim()
        ? { imageUrl: draft.imageUrl.trim(), mediaType: 'image' }
        : {}),
      ...(draft.tags.trim()
        ? {
            tags: draft.tags
              .split(',')
              .map((t) => t.trim())
              .filter(Boolean),
          }
        : {}),
    };

    setIsSaving(true);
    try {
      if (draft.isNew) {
        const nextExport = [
          ...serializeSlotItemsForExport(items),
          payloadRecord,
        ];
        const res = await injectSlotJson(
          activeSlotMeta.id,
          JSON.stringify(nextExport, null, 2)
        );
        if (!res.ok) {
          emitBanner(res.errorHi || 'सहेजने में त्रुटि हुई।', true);
          return;
        }
      } else {
        const res = await updateOrDeleteAnyItem(
          activeSlotMeta.slotNumber,
          draft.id,
          payloadRecord
        );
        if (!res.ok) {
          emitBanner(res.errorHi || 'अपडेट करने में त्रुटि हुई।', true);
          return;
        }
      }

      await loadSlotData(activeSlotMeta, draft.id);
      emitBanner(
        language === 'pb'
          ? `✓ "${cleanTitlePb}" ਲਾਈਵ ਸੇਵ ਹੋ ਗਿਆ!`
          : language === 'en'
          ? `✓ "${cleanTitleEn}" saved live & ready to export!`
          : `✓ "${cleanTitleHi}" लाइव सेव हो गया! अब 1-Click Export JSON से स्थायी करें।`
      );
    } catch (err) {
      emitBanner(err instanceof Error ? err.message : 'Save failed.', true);
    } finally {
      setIsSaving(false);
    }
  };

  const handleRestoreOriginal = async () => {
    if (!draft || draft.isNew) return;
    setIsSaving(true);
    try {
      const res = await restoreBuiltinItem(activeSlotMeta.slotNumber, draft.id);
      if (!res.ok) {
        emitBanner(res.errorHi || 'बहाल करने में त्रुटि हुई।', true);
        return;
      }
      await loadSlotData(activeSlotMeta, draft.id);
      emitBanner(
        language === 'pb'
          ? '↺ ਮੂਲ ਪਾਠ ਸਫਲਤਾਪੂਰਵਕ ਬਹਾਲ ਹੋ ਗਿਆ।'
          : language === 'en'
          ? '↺ Original built-in entry restored.'
          : '↺ मूल पाठ सफलतापूर्वक बहाल हो गया।'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmDelete = async (itemId: string) => {
    setIsSaving(true);
    try {
      const res = await updateOrDeleteAnyItem(activeSlotMeta.slotNumber, itemId, null);
      if (!res.ok) {
        emitBanner(res.errorHi || 'हटाने में त्रुटि हुई।', true);
        return;
      }
      setConfirmDeleteId(null);
      await loadSlotData(activeSlotMeta, null);
      emitBanner(
        language === 'pb'
          ? '✓ ਆਈਟਮ ਹਟਾ ਦਿੱਤਾ ਗਿਆ।'
          : language === 'en'
          ? '✓ Entry removed from slot.'
          : '✓ प्रविष्टि सफलतापूर्वक हटाई गई।'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const copyTextWithFeedback = async (key: string, text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      emitBanner(`✓ ${label}`);
      window.setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 2000);
    } catch {
      emitBanner('क्लिपबोर्ड कॉपी अनुपलब्ध — कृपया Download JSON उपयोग करें।', true);
    }
  };

  const handleCopySlotJson = () => {
    const json = JSON.stringify(serializeSlotItemsForExport(items), null, 2);
    copyTextWithFeedback(
 'copy-slot',
      json,
 `Slot #${activeSlotMeta.slotNumber} JSON copied (${items.length} items)!`
    );
  };

  const handleDownloadSlotJson = () => {
    const json = JSON.stringify(serializeSlotItemsForExport(items), null, 2);
    const filename = `saheb-${activeSlotMeta.id}.json`;
    triggerJsonDownload(filename, json);
    emitBanner(`✓ Downloaded ${filename} (${items.length} items)`);
  };

  const handleCopyOverridesJson = () => {
    const json = exportAllAdminOverridesJsonString();
    copyTextWithFeedback(
 'copy-overrides',
      json,
 'Updated overrides JSON copied — commit to src/data/saheb-world-backup.json!'
    );
  };

  const handleDownloadFullBackup = async () => {
    if (isExporting) return;
    setIsExporting(true);
    try {
      const stats = await downloadFullSahebWorldBackup();
      emitBanner(
 `✓ saheb-world-backup.json downloaded (${stats.slotsCount} slots, ${stats.nitnemChaptersCount} Nitnem chapters, ${stats.imagesCount} images)`
      );
    } catch {
      emitBanner('फुल बैकअप JSON डाउनलोड करने में त्रुटि हुई।', true);
    } finally {
      setIsExporting(false);
    }
  };

  const applyImportedJsonText = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed) {
      emitBanner('कृपया मान्य JSON पेस्ट या अपलोड करें।', true);
      return;
    }
    try {
      const parsed = JSON.parse(trimmed) as Record<string, unknown> | unknown[];
      if (parsed && !Array.isArray(parsed) && typeof parsed === 'object' && parsed.slots) {
        const result = await restoreFullSahebWorldBackup(trimmed, activeSlotMeta.id);
        if (!result.ok) {
          emitBanner(result.errorHi || 'Backup import failed.', true);
          return;
        }
        await loadSlotData(activeSlotMeta, selectedItemId);
        emitBanner('✓ Full backup JSON imported & applied live!');
      } else {
        const res = await injectSlotJson(activeSlotMeta.id, trimmed);
        if (!res.ok) {
          emitBanner(res.errorHi || 'Slot JSON import failed.', true);
          return;
        }
        await loadSlotData(activeSlotMeta, null);
        emitBanner(`✓ Slot #${activeSlotMeta.slotNumber} JSON imported live (${res.itemCount || 0} items)!`);
      }
      setShowPasteImport(false);
      setPasteImportText('');
    } catch {
      emitBanner('अमान्य JSON फ़ॉर्मेट — कृपया सही JSON जाँचें।', true);
    }
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => applyImportedJsonText(String(reader.result || ''));
    reader.readAsText(file);
  };

  const isMediaSlot =
    activeSlotMeta.slotNumber === 21 ||
    activeSlotMeta.slotNumber === 60 ||
    Boolean(draft?.imageUrl);

  const previewLinesHi = draft?.linesHi.split('\n').filter((l) => l.trim()) || [];
  const previewLinesPb = draft?.linesPb.split('\n').filter((l) => l.trim()) || [];
  const previewLinesEn = draft?.linesEn.split('\n').filter((l) => l.trim()) || [];

  const renderMiniSlotIcon = (slotNumber: number) => {
    const mod = slotNumber % 4;
    if (mod === 1) return BookOpen;
    if (mod === 2) return Scroll;
    if (mod === 3) return ScrollText;
    return Feather;
  };

  const renderSlotCardButton = (slot: AdminGranthSlotDefinition) => {
    const isSelected = slot.id === activeSlotId;
    const count = slotCounts[slot.slotNumber] ?? 0;
    const ovCount = slotOverrideCounts[slot.slotNumber] ?? 0;
    const Icon = renderMiniSlotIcon(slot.slotNumber);
    return (
      <button
        key={slot.id}
        type="button"
        onClick={() => setActiveSlotId(slot.id)}
        className={`relative px-3 py-2.5 rounded-2xl border-[1.5px] text-left cursor-pointer transition overflow-hidden ${
          isSelected ? 'shadow-md ring-2 ring-amber-400/70' : 'hover:brightness-[0.98] shadow-2xs'
        }`}
        style={
          isSelected
            ? {
                background: isDarkMode
                  ? 'linear-gradient(135deg, #6B1D1D 0%, #8B2500 100%)'
                  : 'linear-gradient(135deg, #7C1D00 0%, #9A3412 100%)',
                borderColor: '#F59E0B',
                color: '#FFFBEB',
              }
            : {
                background: isDarkMode
                  ? 'linear-gradient(160deg, #271B12 0%, #1E140D 100%)'
                  : 'linear-gradient(160deg, #FFFDF6 0%, #FAF0D7 100%)',
                borderColor: isDarkMode ? 'rgba(194, 138, 43, 0.35)' : 'rgba(180, 123, 27, 0.35)',
                color: theme.textPrimary,
              }
        }
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <div
              className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 border ${
                isSelected
                  ? 'bg-amber-300/20 border-amber-300/50 text-amber-100'
                  : 'bg-amber-500/12 border-amber-600/25 text-amber-800 dark:text-amber-300'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
            </div>
            <div className="min-w-0">
              <span
                className={`text-[10px] font-mono font-bold block leading-[1.4] ${
                  isSelected ? 'text-amber-200' : 'text-amber-800 dark:text-amber-300'
                }`}
              >
                Slot #{slot.slotNumber}
              </span>
              <span className="text-xs font-bold font-serif leading-[1.65] py-0.5 block truncate">
                {language === 'pb' ? slot.title.pb : language === 'en' ? slot.title.en : slot.title.hi}
              </span>
            </div>
          </div>
          <span
            className={`px-1.5 py-0.5 rounded-full text-[9px] font-bold shrink-0 leading-[1.5] ${
              isSelected
                ? 'bg-white/20 text-white'
                : count > 0
                ? 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-200'
                : 'bg-stone-500/15 text-stone-600 dark:text-stone-300'
            }`}
          >
            {count}
          </span>
        </div>
        {ovCount > 0 && (
          <p className={`text-[10px] mt-1 font-serif leading-[1.5] ${isSelected ? 'text-amber-200' : 'text-amber-800 dark:text-amber-300'}`}>
            {ovCount} edited
          </p>
        )}
      </button>
    );
  };

  return (
    <div className="space-y-3 relative">
      {/* Mirrored Sticky Top Bar (Slot # Badge + Single Centered Satyanaam + Global User Settings/A-A+/Theme/Language) */}
      <div
        id="mini-saheb-sticky-top-bar"
        style={{
          backgroundColor: isDarkMode ? 'rgba(28, 20, 15, 0.98)' : 'rgba(253, 248, 238, 0.98)',
          borderColor: 'rgba(217, 119, 6, 0.5)',
        }}
        className="sticky top-0 z-30 rounded-2xl border px-3 py-2 shadow-md backdrop-blur-md space-y-1.5"
      >
        <div className="grid grid-cols-[auto_1fr_auto] items-center gap-2 border-b border-amber-500/20 pb-1.5">
          <button
            type="button"
            onClick={() => {
              sacredHaptics.lightTap();
              setWorkspaceTab('slots');
            }}
            className="min-h-[30px] px-2.5 py-0.5 rounded-lg border border-amber-500/40 bg-amber-500/10 text-[11px] font-black font-serif cursor-pointer whitespace-nowrap"
            style={{ color: isDarkMode ? '#FDE68A' : '#6B1D1D' }}
          >
            {language === 'pb' ? '੧–੬੦ ਸਲੋਟ' : language === 'en' ? 'Slots 1–60' : '१–६० स्लॉट'}
          </button>

          <div className="flex items-center justify-center min-w-0">
            <SatyanaamBanner
              language={language}
              size="xs"
              color={isDarkMode ? '#FDE68A' : '#6B1D1D'}
            />
          </div>

          <span className="text-[10px] font-black font-serif px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-900 dark:text-amber-200 border border-amber-500/35 whitespace-nowrap">
            {workspaceTab === 'slots'
              ? `Slot #${activeSlotMeta.slotNumber}`
              : workspaceTab === 'card_studio'
              ? 'Slot #48'
              : workspaceTab === 'wallpaper_engine'
              ? 'Slot #55'
              : workspaceTab === 'darshan_media'
              ? 'Slot #14'
              : 'Studio'}
          </span>
        </div>

        {/* Mirrored Horizontally Scrollable User Settings | Bhavarth | A- A+ | Theme | Language */}
        <div className="overflow-x-auto whitespace-nowrap no-scrollbar flex items-center justify-start md:justify-center gap-1.5 py-0.5">
          <button
            type="button"
            onClick={() => {
              sacredHaptics.lightTap();
              window.dispatchEvent(new CustomEvent('sahebworld_open_settings', { detail: { tab: 'reading' } }));
            }}
            style={{
              backgroundColor: isDarkMode ? '#3A281A' : '#FFF7E6',
              borderColor: 'rgba(217, 119, 6, 0.55)',
              color: isDarkMode ? '#FDE68A' : '#6B1D1D',
            }}
            className="min-h-[28px] px-2 py-0.5 rounded-lg border flex items-center gap-1 text-[10px] font-serif font-black cursor-pointer shrink-0"
          >
            <Settings className="w-3 h-3 shrink-0" />
            <span>{language === 'pb' ? 'ਯੂਜ਼ਰ ਸੈਟਿੰਗਜ਼' : language === 'en' ? 'User Settings' : 'यूज़र सेटिंग्स'}</span>
          </button>

          <button
            type="button"
            onClick={toggleMiniBhavarth}
            style={{
              backgroundColor: showBhavarthGlobal
                ? (isDarkMode ? '#B45309' : '#8B2500')
                : (isDarkMode ? '#2C1E16' : '#FFFDF9'),
              borderColor: showBhavarthGlobal ? '#D97706' : 'rgba(217, 119, 6, 0.45)',
              color: showBhavarthGlobal ? '#FFFFFF' : (isDarkMode ? '#FDE68A' : '#6B1D1D'),
            }}
            className="min-h-[28px] px-2 py-0.5 rounded-lg border flex items-center gap-1 text-[10px] font-serif font-black cursor-pointer shrink-0"
          >
            {showBhavarthGlobal ? <Eye className="w-3 h-3 shrink-0" /> : <EyeOff className="w-3 h-3 shrink-0" />}
            <span>{language === 'pb' ? 'ਭਾਵਾਰਥ' : language === 'en' ? 'Meaning' : 'भावार्थ'}</span>
          </button>

          <div
            style={{
              backgroundColor: isDarkMode ? '#241A14' : '#FDF3E0',
              borderColor: 'rgba(217, 119, 6, 0.4)',
            }}
            className="flex items-center border rounded-lg p-0.5 shrink-0"
          >
            <button
              type="button"
              onClick={() => adjustMiniFontSize(-1)}
              disabled={fontSize === 'small'}
              style={{ color: isDarkMode ? '#FDE68A' : '#6B1D1D' }}
              className="px-1.5 py-0.5 rounded text-[10px] font-black font-serif disabled:opacity-35 cursor-pointer"
            >
              A−
            </button>
            <span className="w-[1px] h-3 bg-amber-500/30" />
            <button
              type="button"
              onClick={() => adjustMiniFontSize(1)}
              disabled={fontSize === 'elderly'}
              style={{ color: isDarkMode ? '#FDE68A' : '#6B1D1D' }}
              className="px-1.5 py-0.5 rounded text-[10px] font-black font-serif disabled:opacity-35 cursor-pointer"
            >
              A+
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              sacredHaptics.lightTap();
              toggleDarkMode();
            }}
            style={{
              backgroundColor: isDarkMode ? '#2C1E16' : '#FFFDF9',
              borderColor: 'rgba(217, 119, 6, 0.45)',
              color: isDarkMode ? '#FDE68A' : '#6B1D1D',
            }}
            className="min-h-[28px] px-2 py-0.5 rounded-lg border flex items-center justify-center cursor-pointer shrink-0"
            aria-label="Toggle theme"
          >
            {isDarkMode ? <Sun className="w-3.5 h-3.5 text-amber-300" /> : <Moon className="w-3.5 h-3.5 text-amber-700" />}
          </button>

          <div
            style={{
              backgroundColor: isDarkMode ? '#241A14' : '#FDF3E0',
              borderColor: 'rgba(217, 119, 6, 0.4)',
            }}
            className="flex items-center border rounded-lg p-0.5 shrink-0"
          >
            {(['hi', 'pb', 'en'] as Language[]).map((lng) => {
              const isSelected = language === lng;
              const lbl = lng === 'hi' ? 'हिंदी' : lng === 'pb' ? 'ਪੰਜਾਬੀ' : 'EN';
              return (
                <button
                  key={lng}
                  type="button"
                  onClick={() => {
                    sacredHaptics.lightTap();
                    setLanguage(lng);
                  }}
                  style={{
                    backgroundColor: isSelected ? (isDarkMode ? '#D97706' : '#6B1D1D') : 'transparent',
                    color: isSelected ? '#FFFFFF' : (isDarkMode ? '#F5F5F5' : '#451A03'),
                  }}
                  className="px-2 py-0.5 rounded text-[10px] font-serif font-black cursor-pointer"
                >
                  {lbl}
                </button>
              );
            })}
          </div>
        </div>

        {/* Workspace Studio Mode Switcher matching Main App Capabilities */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-0.5">
          {([
            {
              id: 'slots',
              Icon: BookOpen,
              label: language === 'pb' ? 'ਸਲੋਟ ਸੰਪਾਦਕ (੧–੬੦)' : language === 'en' ? 'Slot Editor (1–60)' : 'स्लॉट संपादक (१–६०)',
            },
            {
              id: 'card_studio',
              Icon: Palette,
              label: language === 'pb' ? 'ਕਾਰਡ ਸਟੂਡੀਓ (#48)' : language === 'en' ? 'Card Studio (#48)' : 'कार्ड स्टूडियो (#48)',
            },
            {
              id: 'wallpaper_engine',
              Icon: Sparkles,
              label: language === 'pb' ? 'ਵਾਲਪੇਪਰ ਇੰਜਣ (#55)' : language === 'en' ? 'Wallpaper Engine (#55)' : 'वॉलपेपर इंजन (#55)',
            },
            {
              id: 'sakhi_publisher',
              Icon: Wand2,
              label: language === 'pb' ? 'ਸਾਖੀ ਕਾਰਡ ਪਬਲਿਸ਼ਰ' : language === 'en' ? 'Sakhi Publisher' : 'साखी कार्ड पब्लिशर',
            },
            {
              id: 'darshan_media',
              Icon: ImageIcon,
              label: language === 'pb' ? 'ਦਿਵਯ ਦਰਸ਼ਨ (#14) ਤੇ ਮੀਡੀਆ' : language === 'en' ? 'Darshan (#14) & Media' : 'दिव्य दर्शन (#14) एवं मीडिया',
            },
          ] as const).map(({ id, Icon, label }) => {
            const active = workspaceTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  sacredHaptics.lightTap();
                  setWorkspaceTab(id);
                }}
                className={`min-h-[30px] px-2.5 py-1 rounded-xl border text-[11px] font-black font-serif flex items-center gap-1.5 shrink-0 cursor-pointer transition ${
                  active
                    ? 'bg-[#8B2500] text-white border-[#D97706] shadow-xs'
                    : 'bg-amber-500/10 border-amber-500/35 text-amber-950 dark:text-amber-200 hover:bg-amber-500/20'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Embedded Main-App Studios inside Mini Saheb World */}
      {workspaceTab === 'card_studio' && (
        <div className="rounded-2xl border border-amber-500/40 p-2 sm:p-3 bg-white/70 dark:bg-zinc-950/60">
          <KabirVaniCardMaker
            language={language}
            onSelectLanguage={setLanguage}
            onNavigateView={(view) => {
              if (view === 'nature-wallpaper') setWorkspaceTab('wallpaper_engine');
              else setWorkspaceTab('slots');
            }}
            onClose={() => setWorkspaceTab('slots')}
          />
        </div>
      )}

      {workspaceTab === 'wallpaper_engine' && (
        <div className="rounded-2xl border border-amber-500/40 p-2 sm:p-3 bg-white/70 dark:bg-zinc-950/60">
          <NatureWallpaperEngine
            language={language}
            onLanguageChange={setLanguage}
            onClose={() => setWorkspaceTab('slots')}
          />
        </div>
      )}

      {workspaceTab === 'sakhi_publisher' && (
        <AdminSakhiCardGenerator
          language={language}
          onLanguageChange={setLanguage}
          onPublished={() =>
            emitBanner(
              language === 'pb'
                ? '✓ ਸਾਖੀ ਕਾਰਡ ਗੈਲਰੀ ਵਿੱਚ ਪ੍ਰਕਾਸ਼ਿਤ ਹੋ ਗਿਆ!'
                : language === 'en'
                ? '✓ Sakhi Card published to Sacred Gallery!'
                : '✓ साखी कार्ड पावन गैलरी में प्रकाशित हो गया!'
            )
          }
        />
      )}

      {workspaceTab === 'darshan_media' && (
        <div className="space-y-4">
          {/* Slot #14 Darshan Portrait Management */}
          <div
            style={{ backgroundColor: theme.cardBg, borderColor: theme.accentGold }}
            className="rounded-2xl border-2 p-4 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-black font-serif" style={{ color: theme.sacredMaroon }}>
                {language === 'pb'
                  ? 'ਸਲੋਟ #14 • ਦਿਵਯ ਦਰਸ਼ਨ ਸਰੂਪ ਪ੍ਰਬੰਧਨ'
                  : language === 'en'
                  ? 'Slot #14 • Divine Darshan Portrait Controls'
                  : 'स्लॉट #14 • दिव्य दर्शन स्वरूप प्रबंधन'}
              </h3>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  ref={darshanUploadRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/*"
                  onChange={handleMiniDarshanUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={isDarshanBusy}
                  onClick={() => darshanUploadRef.current?.click()}
                  className="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold font-serif flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>{language === 'pb' ? 'ਨਵਾਂ ਚਿੱਤਰ' : language === 'en' ? 'Upload Portrait' : 'नया चित्र अपलोड करें'}</span>
                </button>
                {darshanState.imageData && (
                  <button
                    type="button"
                    disabled={isDarshanBusy}
                    onClick={handleMiniPermanentResetDarshan}
                    className="px-3 py-1.5 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-xs font-bold font-serif flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{language === 'pb' ? 'ਸਥਾਈ ਤੌਰ ਤੇ ਹਟਾਓ' : language === 'en' ? 'Permanent Delete' : 'स्थायी रूप से हटाएं'}</span>
                  </button>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <div className="w-28 h-28 rounded-2xl overflow-hidden border-2 border-amber-500/60 bg-stone-900/10 shrink-0">
                <img
                  src={darshanState.imageData || '/images/satguru/Charoyug_01.webp'}
                  alt="Slot 14 Darshan"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="text-xs font-serif space-y-1 flex-1 min-w-[200px]">
                <p className="font-bold">
                  {darshanState.imageData
                    ? (language === 'pb' ? 'ਕਸਟਮ ਦਰਸ਼ਨ ਸਰੂਪ ਸਰਗਰਮ' : language === 'en' ? 'Custom Darshan Portrait Active' : 'कस्टम दर्शन स्वरूप सक्रिय')
                    : (language === 'pb' ? 'ਮੂਲ ਸਾਫ਼ ਚਾਰ-ਜੁੱਗ ਸਰੂਪ ਸਰਗਰਮ' : language === 'en' ? 'Default Clean Charo-Yug Portrait Active' : 'डिफ़ॉल्ट पावन चारो युग स्वरूप सक्रिय')}
                </p>
                <p className="opacity-75">
                  {language === 'pb'
                    ? `ਸਲੋਟ #14 ਸਲਾਈਡਾਂ: ${slot14MediaList.length} • ਕਲਾਉਡ ਮੀਡੀਆ: ${cloudMediaItems.length}`
                    : language === 'en'
                    ? `Slot #14 Slides: ${slot14MediaList.length} • Cloud Media: ${cloudMediaItems.length}`
                    : `स्लॉट #14 स्लाइड्स: ${slot14MediaList.length} • क्लाउड मीडिया: ${cloudMediaItems.length}`}
                </p>
              </div>
            </div>

            {slot14MediaList.length > 0 && (
              <div className="space-y-2 pt-2 border-t border-amber-500/25">
                <p className="text-xs font-black font-serif" style={{ color: theme.sacredMaroon }}>
                  {language === 'pb' ? 'ਸਲੋਟ #14 ਸਲਾਈਡ ਗੈਲਰੀ' : language === 'en' ? 'Slot #14 Media Slides' : 'स्लॉट #14 मीडिया स्लाइड गैलरी'}
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {slot14MediaList.map((m) => (
                    <div key={m.id} className="rounded-xl border border-amber-500/35 overflow-hidden bg-white/80 dark:bg-zinc-900/80 flex flex-col">
                      <div className="aspect-video bg-stone-900/10 overflow-hidden">
                        <OfflineMediaImage src={m.imageUrl} alt={m.title?.hi || m.id} className="w-full h-full object-cover" />
                      </div>
                      <div className="p-2 flex items-center justify-between gap-1">
                        <span className="text-[10px] font-bold font-serif truncate">
                          {m.title?.[language] || m.title?.hi || m.id}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleMiniDeleteSlot14Item(m)}
                          className="p-1 rounded-lg bg-rose-700 hover:bg-rose-800 text-white cursor-pointer shrink-0"
                          title={language === 'pb' ? 'ਹਟਾਓ' : language === 'en' ? 'Delete' : 'हटाएं'}
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {cloudMediaItems.length > 0 && (
              <div className="space-y-2 pt-2 border-t border-amber-500/25">
                <p className="text-xs font-black font-serif" style={{ color: theme.sacredMaroon }}>
                  {language === 'pb' ? 'ਕਲਾਉਡ ਪਾਵਨ ਗੈਲਰੀ' : language === 'en' ? 'Cloud Sacred Gallery' : 'क्लाउड पावन गैलरी'}
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {cloudMediaItems.slice(0, 16).map((c) => (
                    <div key={c.id} className="rounded-xl border border-amber-500/35 overflow-hidden bg-white/80 dark:bg-zinc-900/80 flex flex-col">
                      <div className="aspect-video bg-stone-900/10 overflow-hidden">
                        <OfflineMediaImage src={c.mediaUrl} alt={c.title} className="w-full h-full object-cover" />
                      </div>
                      <div className="p-2 flex items-center justify-between gap-1">
                        <span className="text-[10px] font-bold font-serif truncate">
                          {c.titleEn && language === 'en' ? c.titleEn : c.titlePb && language === 'pb' ? c.titlePb : c.title}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleMiniDeleteCloudMedia(c)}
                          className="p-1 rounded-lg bg-rose-700 hover:bg-rose-800 text-white cursor-pointer shrink-0"
                          title={language === 'pb' ? 'ਹਟਾਓ' : language === 'en' ? 'Delete' : 'हटाएं'}
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* 8 Auto-Discovered Sacred Folders (132 Images) Gallery */}
          <SacredEightFolderGallery
            language={language}
            mode="gallery"
            embedded
          />
        </div>
      )}

      {workspaceTab === 'slots' && (
      <>
      {/* Mini Saheb World Decorated Sanctuary Header & 1-Click JSON Toolbar */}
      <div
        style={{
          background: isDarkMode
            ? 'linear-gradient(155deg, #271A11 0%, #1C130C 52%, #24180F 100%)'
            : 'linear-gradient(155deg, #FFFDF7 0%, #FAF0D8 55%, #F6E6BF 100%)',
          borderColor: isDarkMode ? '#C28A2B' : '#B47B1B',
        }}
        className="relative rounded-3xl border-[1.5px] p-4 sm:p-5 space-y-3.5 shadow-md overflow-hidden"
      >
        {/* 4 Royal Gold Corner Flourishes */}
        <span aria-hidden="true" className="pointer-events-none absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2 border-amber-500/75 rounded-tl-md" />
        <span aria-hidden="true" className="pointer-events-none absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2 border-amber-500/75 rounded-tr-md" />
        <span aria-hidden="true" className="pointer-events-none absolute bottom-2 left-2 w-4 h-4 border-b-2 border-l-2 border-amber-500/75 rounded-bl-md" />
        <span aria-hidden="true" className="pointer-events-none absolute bottom-2 right-2 w-4 h-4 border-b-2 border-r-2 border-amber-500/75 rounded-br-md" />

        {/* Sanctuary Identity: Title cleanly ABOVE /Saheb_World_icon.jpg with ZERO text overlap */}
        <div className="flex flex-col items-center text-center gap-2.5">
          <p
            style={{ color: theme.sacredMaroon }}
            className="text-xs sm:text-sm font-black font-serif tracking-wide leading-[1.7] py-0.5"
          >
            {language === 'pb'
              ? 'ਸਾਹੇਬ ਵਰਲਡ (ਮੁੱਖ ਧਾਮ) • ਸਾਤਵਿਕ ਸਵਾਧਿਆਏ'
              : language === 'en'
              ? 'Saheb World (Main Sanctuary) • Pure Swadhyay'
              : 'साहेब वर्ल्ड (मुख्य धाम) • सात्विक स्वाध्याय'}
          </p>
          <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden border-2 border-amber-500/70 shadow-md bg-[#FAF0D7] shrink-0">
            <img
              src="/Saheb_World_icon.jpg"
              alt="Saheb World"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t" style={{ borderColor: 'rgba(180, 123, 27, 0.25)' }}>
          <div className="min-w-0">
            <h3
              style={{ color: theme.sacredMaroon }}
              className="text-sm sm:text-base font-black font-serif flex items-center gap-2 leading-[1.7] py-0.5"
            >
              <BookOpen className="w-4 h-4 text-amber-700 dark:text-amber-300 shrink-0" />
              <span>
                {language === 'pb'
                  ? 'ਮਿੰਨੀ ਸਾਹੇਬ ਵਰਲਡ • ਐਡਮਿਨ ਡਾਟਾ ਇੰਜੈਕਟਰ (੧–੬੦)'
                  : language === 'en'
                  ? 'Mini Saheb World • Admin Data Injector (Slots 1–60)'
                  : 'मिनी साहेब वर्ल्ड • एडमिन डेटा इंजेक्टर (क्रम १–६०)'}
              </span>
            </h3>
            <p className="text-[11px] font-serif opacity-85 leading-[1.65] py-0.5">
              {language === 'pb'
                ? 'ਸਾਰੇ ੬੦ ਸਲੋਟ, ਨਿਤਨੇਮ ਗੁਟਕਾ (ਸਲੋਟ ੧), ਸਾਖੀਆਂ ਤੇ ਬਾਣੀ ਸਿੱਧੇ ਸੰਪਾਦਿਤ ਕਰੋ ਅਤੇ JSON ਐਕਸਪੋਰਟ ਕਰੋ।'
                : language === 'en'
                ? 'Pre-loads Slots 1–60 including Nitnem Gutka, SGGS Vani, Sakhis & Granths for live editing and 1-click JSON export.'
                : 'सभी ६० स्लॉट, संपूर्ण नितनेम गुटका (स्लॉट १), सद्ग्रंथ व साखियाँ सीधे संपादित करें और 1-Click JSON Export से सहेजें।'}
            </p>
          </div>
          <span className="px-2.5 py-1 rounded-xl text-[11px] font-bold bg-amber-600/15 text-amber-900 dark:text-amber-200 border border-amber-600/35 shrink-0 leading-[1.6]">
            {items.length} items pre-loaded
          </span>
        </div>

        {/* 1-Click JSON Export / Import Bar */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={handleCopySlotJson}
            className="min-h-[34px] px-2.5 py-1 rounded-xl bg-amber-700 hover:bg-amber-800 text-white text-[11px] font-bold font-serif leading-[1.65] flex items-center gap-1 cursor-pointer transition"
          >
            {copiedKey === 'copy-slot' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>Copy Slot #{activeSlotMeta.slotNumber} JSON</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadSlotJson}
            className="min-h-[34px] px-2.5 py-1 rounded-xl bg-[#8B2500] hover:opacity-90 text-white text-[11px] font-bold font-serif leading-[1.65] flex items-center gap-1 cursor-pointer transition"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Updated JSON</span>
          </button>

          <button
            type="button"
            onClick={handleCopyOverridesJson}
            className="min-h-[34px] px-2.5 py-1 rounded-xl border border-amber-600/40 bg-amber-500/10 hover:bg-amber-500/20 text-[11px] font-bold font-serif leading-[1.65] flex items-center gap-1 cursor-pointer transition"
            style={{ color: theme.textPrimary }}
          >
            {copiedKey === 'copy-overrides' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <FileJson className="w-3.5 h-3.5 text-amber-600" />}
            <span>Copy Overrides JSON</span>
          </button>

          <button
            type="button"
            disabled={isExporting}
            onClick={handleDownloadFullBackup}
            className="min-h-[34px] px-2.5 py-1 rounded-xl border border-emerald-600/40 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-900 dark:text-emerald-200 text-[11px] font-bold font-serif leading-[1.65] flex items-center gap-1 cursor-pointer transition disabled:opacity-60"
          >
            {isExporting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
            <span>Full Backup .json</span>
          </button>

          <button
            type="button"
            onClick={() => importFileInputRef.current?.click()}
            className="min-h-[34px] px-2.5 py-1 rounded-xl border border-sky-600/40 bg-sky-500/10 hover:bg-sky-500/20 text-sky-900 dark:text-sky-200 text-[11px] font-bold font-serif leading-[1.65] flex items-center gap-1 cursor-pointer transition"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Import .json</span>
          </button>

          <button
            type="button"
            onClick={() => setShowPasteImport((v) => !v)}
            className="min-h-[34px] px-2.5 py-1 rounded-xl border text-[11px] font-bold font-serif leading-[1.65] flex items-center gap-1 cursor-pointer transition"
            style={{ borderColor: theme.cardBorder, color: theme.textPrimary, backgroundColor: theme.cardBg }}
          >
            <FileJson className="w-3.5 h-3.5" />
            <span>Paste JSON</span>
          </button>

          <input
            ref={importFileInputRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={handleImportFile}
          />
        </div>

        {showPasteImport && (
          <div className="space-y-2 pt-2 border-t" style={{ borderColor: theme.cardBorder }}>
            <textarea
              value={pasteImportText}
              onChange={(e) => setPasteImportText(e.target.value)}
              rows={4}
              placeholder="Paste a slot JSON array [...] or full saheb-world-backup.json object { version, slots }..."
              style={{
                backgroundColor: isDarkMode ? '#14110E' : '#FFFFFF',
                borderColor: theme.cardBorder,
                color: theme.textPrimary,
              }}
              className="w-full p-2.5 rounded-xl border text-xs font-mono outline-none"
            />
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setShowPasteImport(false);
                  setPasteImportText('');
                }}
                className="min-h-[34px] px-3 py-1 rounded-xl border text-xs font-serif cursor-pointer"
                style={{ borderColor: theme.cardBorder, color: theme.textPrimary }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => applyImportedJsonText(pasteImportText)}
                className="min-h-[34px] px-3 py-1 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold font-serif cursor-pointer"
              >
                Apply JSON Live
              </button>
            </div>
          </div>
        )}

        {localBanner && (
          <div
            className={`px-3 py-2 rounded-xl border text-xs font-bold font-serif leading-[1.65] flex items-center gap-2 ${
              localBanner.isError
                ? 'bg-red-500/12 border-red-500/40 text-red-800 dark:text-red-200'
                : 'bg-emerald-500/12 border-emerald-500/40 text-emerald-900 dark:text-emerald-200'
            }`}
          >
            {localBanner.isError ? <X className="w-4 h-4 shrink-0" /> : <CheckCircle2 className="w-4 h-4 shrink-0" />}
            <span>{localBanner.text}</span>
          </div>
        )}
      </div>

      {/* Mirrored Pinned Core Principle Card ("केन्द्रीय मूल सिद्धांत — मूल सिद्धांत: एक सत्यनाम से सब सधै") */}
      <button
        type="button"
        onClick={() => setActiveSlotId('slot-11-satyanaam-sutra')}
        style={{
          background:
            activeSlotId === 'slot-11-satyanaam-sutra'
              ? isDarkMode
                ? 'linear-gradient(135deg, #6B1D1D 0%, #8B2500 100%)'
                : 'linear-gradient(135deg, #7C1D00 0%, #9A3412 100%)'
              : isDarkMode
              ? 'linear-gradient(155deg, #271B12 0%, #1C130C 100%)'
              : 'linear-gradient(155deg, #FFFDF6 0%, #F7E8C3 100%)',
          borderColor: activeSlotId === 'slot-11-satyanaam-sutra' ? '#F59E0B' : isDarkMode ? '#C28A2B' : '#B47B1B',
          color: activeSlotId === 'slot-11-satyanaam-sutra' ? '#FFFBEB' : theme.sacredMaroon,
        }}
        className="relative w-full text-left rounded-2xl border-[1.5px] p-3.5 sm:p-4 shadow-sm hover:brightness-[0.99] transition cursor-pointer overflow-hidden"
      >
        <span aria-hidden="true" className="pointer-events-none absolute top-1.5 left-1.5 w-3 h-3 border-t border-l border-amber-500/70 rounded-tl-sm" />
        <span aria-hidden="true" className="pointer-events-none absolute top-1.5 right-1.5 w-3 h-3 border-t border-r border-amber-500/70 rounded-tr-sm" />
        <span aria-hidden="true" className="pointer-events-none absolute bottom-1.5 left-1.5 w-3 h-3 border-b border-l border-amber-500/70 rounded-bl-sm" />
        <span aria-hidden="true" className="pointer-events-none absolute bottom-1.5 right-1.5 w-3 h-3 border-b border-r border-amber-500/70 rounded-br-sm" />

        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border ${
                activeSlotId === 'slot-11-satyanaam-sutra'
                  ? 'bg-amber-300/20 border-amber-300/50 text-amber-100'
                  : 'bg-amber-500/15 border-amber-600/35 text-amber-800 dark:text-amber-300'
              }`}
            >
              <ScrollText className="w-4 h-4 shrink-0" />
            </div>
            <div className="min-w-0">
              <p className="text-xs sm:text-sm font-black font-serif leading-[1.7] py-0.5 truncate">
                {language === 'pb'
                  ? 'ਕੇਂਦਰੀ ਮੂਲ ਸਿਧਾਂਤ — ਮੂਲ ਸਿਧਾਂਤ: ਏਕ ਸਤਯਨਾਮ ਸੇ ਸਬ ਸਧੈ'
                  : language === 'en'
                  ? 'Central Core Principle — One Satyanaam Sustains All'
                  : 'केन्द्रीय मूल सिद्धांत — मूल सिद्धांत: एक सत्यनाम से सब सधै'}
              </p>
              <p
                className={`text-[11px] font-serif leading-[1.6] ${
                  activeSlotId === 'slot-11-satyanaam-sutra' ? 'text-amber-100/90' : 'opacity-80'
                }`}
              >
                {language === 'pb'
                  ? 'ਸਲੋਟ #11 (ਸਤਯਨਾਮ ਅਤੇ ਸਾਰਸ਼ਬਦ) ਖੋਲ੍ਹ ਕੇ ਸੰਪਾਦਿਤ ਕਰੋ'
                  : language === 'en'
                  ? 'Tap to open & edit Slot #11 (Satyanaam & Saarshabd)'
                  : 'स्लॉट #11 (सत्यनाम एवं सारशब्द) संपादित करने हेतु टैप करें'}
              </p>
            </div>
          </div>
          <span
            className={`px-2 py-0.5 rounded-lg text-[10px] font-mono font-bold border shrink-0 ${
              activeSlotId === 'slot-11-satyanaam-sutra'
                ? 'bg-white/15 border-amber-300/40 text-amber-100'
                : 'bg-amber-500/12 border-amber-600/30 text-amber-900 dark:text-amber-200'
            }`}
          >
            Slot #11
          </span>
        </div>
      </button>

      {/* Mirrored Slots 1–60 Directory ("क्रम १–६० • ६ श्रेणियाँ") */}
      <div
        style={{
          background: isDarkMode
            ? 'linear-gradient(160deg, #21160F 0%, #19110B 100%)'
            : 'linear-gradient(160deg, #FFFDF7 0%, #FBF3DF 100%)',
          borderColor: isDarkMode ? '#C28A2B' : '#B47B1B',
        }}
        className="rounded-2xl border-[1.5px] p-3.5 space-y-3 shadow-xs"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 opacity-50" />
            <input
              type="text"
              value={slotSearch}
              onChange={(e) => setSlotSearch(e.target.value)}
              placeholder="Search any Granth slot (#1 Nitnem, #2 Sakhi, #60 Themes...)"
              style={{
                backgroundColor: isDarkMode ? '#14110E' : '#FFFFFF',
                borderColor: theme.cardBorder,
                color: theme.textPrimary,
              }}
              className="w-full min-h-[36px] pl-8 pr-3 py-1.5 rounded-xl border text-xs font-serif outline-none"
            />
          </div>

          {/* Mirrored Order 1-60 / 6 Categories View Toggle */}
          <div
            className="flex items-center gap-1 p-0.5 rounded-xl border shrink-0"
            style={{
              backgroundColor: isDarkMode ? '#17110C' : '#F6E8C6',
              borderColor: isDarkMode ? 'rgba(194,138,43,0.4)' : 'rgba(180,123,27,0.35)',
            }}
          >
            <button
              type="button"
              onClick={() => setSlotLayoutMode('order')}
              className={`min-h-[32px] px-2.5 py-1 rounded-lg text-[11px] font-bold font-serif leading-[1.65] cursor-pointer transition ${
                slotLayoutMode === 'order' ? 'bg-[#8B2500] text-white shadow-xs' : 'hover:opacity-85'
              }`}
              style={slotLayoutMode === 'order' ? undefined : { color: theme.sacredMaroon }}
            >
              {language === 'pb' ? 'ਕ੍ਰਮ ੧–੬੦' : language === 'en' ? 'Order 1–60' : 'क्रम १–६०'}
            </button>
            <button
              type="button"
              onClick={() => setSlotLayoutMode('categories')}
              className={`min-h-[32px] px-2.5 py-1 rounded-lg text-[11px] font-bold font-serif leading-[1.65] cursor-pointer transition ${
                slotLayoutMode === 'categories' ? 'bg-[#8B2500] text-white shadow-xs' : 'hover:opacity-85'
              }`}
              style={slotLayoutMode === 'categories' ? undefined : { color: theme.sacredMaroon }}
            >
              {language === 'pb' ? '੬ ਸ਼੍ਰੇਣੀਆਂ' : language === 'en' ? '6 Categories' : '६ श्रेणियाँ'}
            </button>
          </div>
        </div>

        {/* Category Filter Chips */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSlotCategoryFilter('all')}
            className={`min-h-[32px] px-2.5 py-1 rounded-xl text-[11px] font-bold font-serif leading-[1.65] cursor-pointer border ${
              slotCategoryFilter === 'all' ? 'bg-amber-700 text-white border-amber-700' : ''
            }`}
            style={slotCategoryFilter === 'all' ? undefined : { borderColor: theme.cardBorder, color: theme.textPrimary, backgroundColor: isDarkMode ? '#181410' : '#FFFFFF' }}
          >
            All ({ADMIN_GRANTH_SLOTS.length})
          </button>
          {ADMIN_SLOT_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSlotCategoryFilter(cat.id)}
              className={`min-h-[32px] px-2.5 py-1 rounded-xl text-[11px] font-bold font-serif leading-[1.65] cursor-pointer border ${
                slotCategoryFilter === cat.id ? 'bg-amber-700 text-white border-amber-700' : ''
              }`}
              style={slotCategoryFilter === cat.id ? undefined : { borderColor: theme.cardBorder, color: theme.textPrimary, backgroundColor: isDarkMode ? '#181410' : '#FFFFFF' }}
            >
              {language === 'pb'
                ? cat.shortTitle.pb
                : language === 'en'
                ? cat.shortTitle.en
                : cat.shortTitle.hi}
            </button>
          ))}
        </div>

        {/* Slots Grid (Order 1–60 OR Grouped by 6 Categories) */}
        <div className="max-h-[250px] overflow-y-auto pr-1 custom-scrollbar space-y-3">
          {slotLayoutMode === 'order' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {filteredSlots.map((slot) => renderSlotCardButton(slot))}
            </div>
          ) : (
            ADMIN_SLOT_CATEGORIES.map((cat) => {
              const catSlots = filteredSlots.filter((s) => s.category === cat.id);
              if (catSlots.length === 0) return null;
              return (
                <div key={cat.id} className="space-y-1.5">
                  <h4
                    style={{ color: theme.sacredMaroon }}
                    className="text-xs font-black font-serif leading-[1.65] py-0.5 px-1 border-b border-amber-500/25"
                  >
                    {language === 'pb' ? cat.title.pb : language === 'en' ? cat.title.en : cat.title.hi}
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                    {catSlots.map((slot) => renderSlotCardButton(slot))}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Main Split Editor: Left Entry List + Right Trilingual Live Editor & Preview */}
 <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-start">
        {/* Entry Browser */}
 <div
          style={{ backgroundColor: theme.cardBg, borderColor: theme.cardBorder }}
          className="lg:col-span-4 rounded-2xl border p-3 space-y-2.5"
        >
 <div className="flex items-center justify-between gap-2">
 <h4 className="text-xs font-black font-serif truncate" style={{ color: theme.sacredMaroon }}>
              #{activeSlotMeta.slotNumber} · {filteredItems.length} Entries
 </h4>
 <button
              type="button"
              onClick={handleCreateNew}
              className="px-2 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold font-serif flex items-center gap-1 cursor-pointer shrink-0"
            >
 <Plus className="w-3.5 h-3.5" />
 <span>Add New</span>
 </button>
 </div>

 <div className="relative">
 <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 opacity-50" />
 <input
              type="text"
              value={itemSearch}
              onChange={(e) => setItemSearch(e.target.value)}
              placeholder="Search title, Mul Vani, Bhavarth..."
              style={{
                backgroundColor: isDarkMode ? '#14110E' : '#FBF8F1',
                borderColor: theme.cardBorder,
                color: theme.textPrimary,
              }}
              className="w-full pl-8 pr-3 py-1.5 rounded-xl border text-xs font-serif outline-none"
            />
 </div>

          {availableSections.length > 1 && (
 <div className="flex flex-wrap gap-1 max-h-24 overflow-y-auto custom-scrollbar">
 <button
                type="button"
                onClick={() => setSectionFilter('all')}
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold font-serif border cursor-pointer ${
                  sectionFilter === 'all' ? 'bg-amber-600 text-white border-amber-600' : ''
                }`}
                style={sectionFilter === 'all' ? undefined : { borderColor: theme.cardBorder, color: theme.textPrimary }}
              >
                All ({items.length})
 </button>
              {availableSections.map((sec) => (
 <button
                  key={sec.id}
                  type="button"
                  onClick={() => setSectionFilter(sec.id)}
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold font-serif border cursor-pointer truncate max-w-[180px] ${
                    sectionFilter === sec.id ? 'bg-amber-600 text-white border-amber-600' : ''
                  }`}
                  style={sectionFilter === sec.id ? undefined : { borderColor: theme.cardBorder, color: theme.textPrimary }}
                >
                  {sec.label}
 </button>
              ))}
 </div>
          )}

          {isLoadingSlot ? (
 <div className="py-10 flex flex-col items-center justify-center gap-2 text-xs font-serif opacity-75">
 <Loader2 className="w-5 h-5 animate-spin text-amber-600" />
 <span>Pre-loading built-in slot data...</span>
 </div>
          ) : filteredItems.length === 0 ? (
 <div className="py-8 text-center space-y-2 text-xs font-serif opacity-75">
 <p>No built-in entries match this slot/filter yet.</p>
 <button
                type="button"
                onClick={handleCreateNew}
                className="px-3 py-1.5 rounded-lg bg-amber-600 text-white text-xs font-bold font-serif cursor-pointer"
              >
                + Add First Entry
 </button>
 </div>
          ) : (
 <div className="space-y-1.5 max-h-[520px] overflow-y-auto pr-1 custom-scrollbar">
              {filteredItems.slice(0, visibleItemLimit).map((item) => {
                const isSelected = selectedItemId === item.id;
                const displayTitle =
                  language === 'pb'
                    ? item.title.pb || item.title.hi
                    : language === 'en'
                    ? item.title.en || item.title.hi
                    : item.title.hi;
                const previewLine =
                  language === 'pb'
                    ? item.lines.pb?.[0] || item.lines.hi?.[0] || ''
                    : language === 'en'
                    ? item.lines.en?.[0] || item.lines.hi?.[0] || ''
                    : item.lines.hi?.[0] || '';
                return (
 <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectItem(item)}
                    className={`w-full text-left p-2.5 rounded-xl border transition cursor-pointer space-y-0.5 ${
                      isSelected ? 'ring-2 ring-amber-500/70' : 'hover:bg-amber-500/8'
                    }`}
                    style={{
                      backgroundColor: isSelected
                        ? isDarkMode
                          ? '#2A1F14'
                          : '#FFFBEB'
                        : isDarkMode
                        ? '#181410'
                        : '#FFFFFF',
                      borderColor: isSelected ? theme.accentGold : theme.cardBorder,
                    }}
                  >
 <div className="flex items-center justify-between gap-1.5">
 <span className="text-[10px] font-mono opacity-60">#{item.order}</span>
 <span
                        className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                          item.source === 'edited'
                            ? 'bg-blue-500/15 text-blue-700 dark:text-blue-300'
                            : item.source === 'injected'
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                            : 'bg-amber-500/12 text-amber-800 dark:text-amber-200'
                        }`}
                      >
                        {item.source === 'edited' ? 'Edited' : item.source === 'injected' ? 'Custom' : 'Built-in'}
 </span>
 </div>
 <p className="text-xs font-bold font-serif truncate">{displayTitle}</p>
                    {previewLine && (
 <p className="text-[11px] font-serif opacity-70 truncate">{previewLine}</p>
                    )}
 </button>
                );
              })}
              {filteredItems.length > visibleItemLimit && (
 <button
                  type="button"
                  onClick={() => setVisibleItemLimit((n) => n + 100)}
                  className="w-full py-2 rounded-xl border text-xs font-bold font-serif hover:bg-amber-500/10 cursor-pointer"
                  style={{ borderColor: theme.cardBorder, color: theme.sacredMaroon }}
                >
                  Load more ({filteredItems.length - visibleItemLimit} remaining)
 </button>
              )}
 </div>
          )}
 </div>

        {/* Trilingual Editor & Live Reader Preview */}
 <div
          style={{ backgroundColor: theme.cardBg, borderColor: theme.cardBorder }}
          className="lg:col-span-8 rounded-2xl border p-3 sm:p-4 space-y-3"
        >
          {!draft ? (
 <div className="py-16 text-center space-y-3">
 <BookOpen className="w-8 h-8 mx-auto text-amber-600/60" />
 <p className="text-sm font-serif opacity-75">
                Select any entry on the left or click &ldquo;+ Add New&rdquo; to begin editing.
 </p>
 </div>
          ) : (
 <>
              {/* Editor Toolbar */}
 <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b" style={{ borderColor: theme.cardBorder }}>
 <div className="flex items-center gap-1 rounded-xl border p-0.5" style={{ borderColor: theme.cardBorder }}>
                  {([
                    { id: 'edit', label: 'Edit', Icon: PenSquare },
                    { id: 'split', label: 'Split', Icon: BookOpen },
                    { id: 'preview', label: 'Preview', Icon: Eye },
                  ] as const).map(({ id, label, Icon }) => (
 <button
                      key={id}
                      type="button"
                      onClick={() => setEditorViewMode(id)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold font-serif flex items-center gap-1 cursor-pointer ${
                        editorViewMode === id ? 'bg-[#8B2500] text-white' : ''
                      }`}
                      style={editorViewMode === id ? undefined : { color: theme.textPrimary }}
                    >
 <Icon className="w-3 h-3" />
 <span>{label}</span>
 </button>
                  ))}
 </div>

 <div className="flex items-center gap-1">
                  {(['all', 'hi', 'pb', 'en'] as const).map((lf) => (
 <button
                      key={lf}
                      type="button"
                      onClick={() => setLangFocus(lf)}
                      className={`px-2 py-1 rounded-lg text-[10px] font-black font-serif border cursor-pointer ${
                        langFocus === lf ? 'bg-amber-600 text-white border-amber-600' : ''
                      }`}
                      style={langFocus === lf ? undefined : { borderColor: theme.cardBorder, color: theme.textPrimary }}
                    >
                      {lf === 'all' ? 'HI+PB+EN' : lf === 'pb' ? 'ਪੰ' : lf.toUpperCase()}
 </button>
                  ))}
 </div>

 <div className="flex flex-wrap items-center gap-1.5">
 <button
                    type="button"
                    onClick={handlePurifyDraftSpelling}
                    className="min-h-[34px] px-2.5 py-1 rounded-xl border border-amber-600/40 bg-amber-500/10 hover:bg-amber-500/20 text-[11px] font-bold font-serif leading-[1.65] flex items-center gap-1 cursor-pointer"
                    style={{ color: theme.textPrimary }}
                    title="Verify Satguru, Satyanaam, Saheb sacred spellings"
                  >
 <Feather className="w-3 h-3 text-amber-700 dark:text-amber-300" />
 <span>Sacred Spelling</span>
 </button>

                  {draft.source === 'edited' && !draft.isNew && (
 <button
                      type="button"
                      onClick={handleRestoreOriginal}
                      disabled={isSaving}
                      className="px-2.5 py-1 rounded-lg border border-stone-500/35 text-[11px] font-bold font-serif flex items-center gap-1 cursor-pointer hover:bg-stone-500/10"
                      style={{ color: theme.textPrimary }}
                    >
 <RotateCcw className="w-3 h-3" />
 <span>Restore Original</span>
 </button>
                  )}

                  {!draft.isNew && (
                    confirmDeleteId === draft.id ? (
 <div className="flex items-center gap-1">
 <button
                          type="button"
                          onClick={() => handleConfirmDelete(draft.id)}
                          disabled={isSaving}
                          className="px-2 py-1 rounded-lg bg-red-600 text-white text-[11px] font-bold font-serif cursor-pointer"
                        >
                          Confirm Delete
 </button>
 <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2 py-1 rounded-lg border text-[11px] font-serif cursor-pointer"
                          style={{ borderColor: theme.cardBorder }}
                        >
                          Cancel
 </button>
 </div>
                    ) : (
 <button
                        type="button"
                        onClick={() => setConfirmDeleteId(draft.id)}
                        className="px-2 py-1 rounded-lg bg-red-500/10 hover:bg-red-500/20 border border-red-500/35 text-red-700 dark:text-red-300 text-[11px] font-bold font-serif flex items-center gap-1 cursor-pointer"
                      >
 <Trash2 className="w-3 h-3" />
 <span>Delete</span>
 </button>
                    )
                  )}

 <button
                    type="button"
                    onClick={handleSaveDraft}
                    disabled={isSaving}
                    className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold font-serif flex items-center gap-1.5 cursor-pointer shadow-xs disabled:opacity-60"
                  >
                    {isSaving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
 <span>Save Live</span>
 </button>
 </div>
 </div>

 <div className={`grid gap-3 ${editorViewMode === 'split' ? 'grid-cols-1 xl:grid-cols-2' : 'grid-cols-1'}`}>
                {/* Edit Form Column */}
                {editorViewMode !== 'preview' && (
 <div className="space-y-2.5">
 <div className="grid grid-cols-3 gap-2">
 <div className="col-span-2">
 <label className="block text-[10px] font-bold font-serif opacity-75 mb-0.5">
                          Section / Chapter ID
 </label>
 <input
                          type="text"
                          value={draft.sectionId}
                          onChange={(e) => setDraft({ ...draft, sectionId: e.target.value })}
                          style={{
                            backgroundColor: isDarkMode ? '#14110E' : '#FBF8F1',
                            borderColor: theme.cardBorder,
                            color: theme.textPrimary,
                          }}
                          className="w-full px-2.5 py-1.5 rounded-lg border text-xs font-mono outline-none"
                        />
 </div>
 <div>
 <label className="block text-[10px] font-bold font-serif opacity-75 mb-0.5">
                          Order #
 </label>
 <input
                          type="number"
                          value={draft.order}
                          onChange={(e) => setDraft({ ...draft, order: Number(e.target.value) })}
                          style={{
                            backgroundColor: isDarkMode ? '#14110E' : '#FBF8F1',
                            borderColor: theme.cardBorder,
                            color: theme.textPrimary,
                          }}
                          className="w-full px-2.5 py-1.5 rounded-lg border text-xs font-mono outline-none"
                        />
 </div>
 </div>

                    {/* Titles */}
 <div className="space-y-1.5">
                      {(langFocus === 'all' || langFocus === 'hi') && (
 <div>
 <label className="block text-[10px] font-bold font-serif opacity-75">Title (हिन्दी)</label>
 <input
                            type="text"
                            value={draft.titleHi}
                            onChange={(e) => setDraft({ ...draft, titleHi: e.target.value })}
                            style={{ backgroundColor: isDarkMode ? '#14110E' : '#FFFFFF', borderColor: theme.cardBorder, color: theme.textPrimary }}
                            className="w-full px-2.5 py-1.5 rounded-lg border text-xs font-serif font-bold outline-none"
                          />
 </div>
                      )}
                      {(langFocus === 'all' || langFocus === 'pb') && (
 <div>
 <label className="block text-[10px] font-bold font-serif opacity-75">Title (ਪੰਜਾਬੀ)</label>
 <input
                            type="text"
                            value={draft.titlePb}
                            onChange={(e) => setDraft({ ...draft, titlePb: e.target.value })}
                            style={{ backgroundColor: isDarkMode ? '#14110E' : '#FFFFFF', borderColor: theme.cardBorder, color: theme.textPrimary }}
                            className="w-full px-2.5 py-1.5 rounded-lg border text-xs font-serif font-bold outline-none"
                          />
 </div>
                      )}
                      {(langFocus === 'all' || langFocus === 'en') && (
 <div>
 <label className="block text-[10px] font-bold font-serif opacity-75">Title (English)</label>
 <input
                            type="text"
                            value={draft.titleEn}
                            onChange={(e) => setDraft({ ...draft, titleEn: e.target.value })}
                            style={{ backgroundColor: isDarkMode ? '#14110E' : '#FFFFFF', borderColor: theme.cardBorder, color: theme.textPrimary }}
                            className="w-full px-2.5 py-1.5 rounded-lg border text-xs font-serif font-bold outline-none"
                          />
 </div>
                      )}
 </div>

                    {/* Mul Vani Lines */}
 <div className="space-y-1.5">
                      {(langFocus === 'all' || langFocus === 'hi') && (
 <div>
 <label className="block text-[10px] font-bold font-serif opacity-75">Mul Vani / Lines (हिन्दी)</label>
 <textarea
                            rows={4}
                            value={draft.linesHi}
                            onChange={(e) => setDraft({ ...draft, linesHi: e.target.value })}
                            style={{ backgroundColor: isDarkMode ? '#14110E' : '#FFFFFF', borderColor: theme.cardBorder, color: theme.textPrimary }}
                            className="w-full p-2.5 rounded-lg border text-xs font-serif leading-relaxed outline-none"
                          />
 </div>
                      )}
                      {(langFocus === 'all' || langFocus === 'pb') && (
 <div>
 <label className="block text-[10px] font-bold font-serif opacity-75">Mul Vani / Lines (ਪੰਜਾਬੀ)</label>
 <textarea
                            rows={4}
                            value={draft.linesPb}
                            onChange={(e) => setDraft({ ...draft, linesPb: e.target.value })}
                            style={{ backgroundColor: isDarkMode ? '#14110E' : '#FFFFFF', borderColor: theme.cardBorder, color: theme.textPrimary }}
                            className="w-full p-2.5 rounded-lg border text-xs font-serif leading-relaxed outline-none"
                          />
 </div>
                      )}
                      {(langFocus === 'all' || langFocus === 'en') && (
 <div>
 <label className="block text-[10px] font-bold font-serif opacity-75">Mul Vani / Lines (English)</label>
 <textarea
                            rows={3}
                            value={draft.linesEn}
                            onChange={(e) => setDraft({ ...draft, linesEn: e.target.value })}
                            style={{ backgroundColor: isDarkMode ? '#14110E' : '#FFFFFF', borderColor: theme.cardBorder, color: theme.textPrimary }}
                            className="w-full p-2.5 rounded-lg border text-xs font-serif leading-relaxed outline-none"
                          />
 </div>
                      )}
 </div>

                    {/* Bhavarth */}
 <div className="space-y-1.5">
                      {(langFocus === 'all' || langFocus === 'hi') && (
 <div>
 <label className="block text-[10px] font-bold font-serif opacity-75">Bhavarth / Meaning (हिन्दी)</label>
 <textarea
                            rows={3}
                            value={draft.bhavarthHi}
                            onChange={(e) => setDraft({ ...draft, bhavarthHi: e.target.value })}
                            style={{ backgroundColor: isDarkMode ? '#14110E' : '#FFFFFF', borderColor: theme.cardBorder, color: theme.textPrimary }}
                            className="w-full p-2.5 rounded-lg border text-xs font-serif leading-relaxed outline-none"
                          />
 </div>
                      )}
                      {(langFocus === 'all' || langFocus === 'pb') && (
 <div>
 <label className="block text-[10px] font-bold font-serif opacity-75">Bhavarth / Meaning (ਪੰਜਾਬੀ)</label>
 <textarea
                            rows={3}
                            value={draft.bhavarthPb}
                            onChange={(e) => setDraft({ ...draft, bhavarthPb: e.target.value })}
                            style={{ backgroundColor: isDarkMode ? '#14110E' : '#FFFFFF', borderColor: theme.cardBorder, color: theme.textPrimary }}
                            className="w-full p-2.5 rounded-lg border text-xs font-serif leading-relaxed outline-none"
                          />
 </div>
                      )}
                      {(langFocus === 'all' || langFocus === 'en') && (
 <div>
 <label className="block text-[10px] font-bold font-serif opacity-75">Bhavarth / Meaning (English)</label>
 <textarea
                            rows={3}
                            value={draft.bhavarthEn}
                            onChange={(e) => setDraft({ ...draft, bhavarthEn: e.target.value })}
                            style={{ backgroundColor: isDarkMode ? '#14110E' : '#FFFFFF', borderColor: theme.cardBorder, color: theme.textPrimary }}
                            className="w-full p-2.5 rounded-lg border text-xs font-serif leading-relaxed outline-none"
                          />
 </div>
                      )}
 </div>

                    {/* Media / Wallpaper Fields + 8-Folder 132-Image Quick Picker */}
                    {isMediaSlot && (
                      <div className="space-y-2 pt-1">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <div>
                            <div className="flex items-center justify-between mb-0.5">
                              <label className="block text-[10px] font-bold font-serif opacity-75">Image Path / URL</label>
                              <button
                                type="button"
                                onClick={() => setShowDraftFolderPicker((v) => !v)}
                                className="text-[10px] font-bold font-serif text-[#8B2500] dark:text-amber-300 flex items-center gap-1 hover:underline cursor-pointer"
                              >
                                <FolderOpen className="w-3 h-3" />
                                <span>{language === 'pb' ? '੮ ਫੋਲਡਰ ਚੁਣੋ' : language === 'en' ? '8 Folders' : '८ फ़ोल्डर से चुनें'}</span>
                              </button>
                            </div>
                            <input
                              type="text"
                              value={draft.imageUrl}
                              onChange={(e) => setDraft({ ...draft, imageUrl: e.target.value })}
                              style={{ backgroundColor: isDarkMode ? '#14110E' : '#FFFFFF', borderColor: theme.cardBorder, color: theme.textPrimary }}
                              className="w-full px-2.5 py-1.5 rounded-lg border text-xs font-mono outline-none"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold font-serif opacity-75">Tags (comma separated)</label>
                            <input
                              type="text"
                              value={draft.tags}
                              onChange={(e) => setDraft({ ...draft, tags: e.target.value })}
                              style={{ backgroundColor: isDarkMode ? '#14110E' : '#FFFFFF', borderColor: theme.cardBorder, color: theme.textPrimary }}
                              className="w-full px-2.5 py-1.5 rounded-lg border text-xs font-mono outline-none"
                            />
                          </div>
                        </div>

                        {showDraftFolderPicker && (
                          <div className="p-2.5 rounded-xl border border-amber-500/40 bg-amber-500/5 space-y-2">
                            <div className="flex flex-wrap gap-1">
                              {EIGHT_SACRED_CATEGORIES.map((cat) => (
                                <button
                                  key={cat.id}
                                  type="button"
                                  onClick={() => setDraftFolderCat(cat.id)}
                                  className={`px-2 py-0.5 rounded text-[10px] font-bold font-serif border cursor-pointer ${
                                    draftFolderCat === cat.id
                                      ? 'bg-[#8B2500] text-white border-[#8B2500]'
                                      : 'border-amber-500/35 text-amber-950 dark:text-amber-200'
                                  }`}
                                >
                                  {cat.icon} {cat.title[language]}
                                </button>
                              ))}
                            </div>
                            <div className="grid grid-cols-4 sm:grid-cols-6 gap-1.5 max-h-40 overflow-y-auto custom-scrollbar">
                              {discoveredWallpapers
                                .filter((w: FolderWallpaperItem) => w.category === draftFolderCat)
                                .slice(0, 18)
                                .map((w: FolderWallpaperItem) => (
                                  <button
                                    key={w.id}
                                    type="button"
                                    onClick={() => {
                                      setDraft({ ...draft, imageUrl: w.imgSrc });
                                      setShowDraftFolderPicker(false);
                                    }}
                                    className="rounded-lg overflow-hidden border border-amber-500/35 hover:ring-2 hover:ring-amber-400 cursor-pointer"
                                    title={w.localizedTitles?.[language] || w.title}
                                  >
                                    <img src={w.imgSrc} alt={w.title} className="w-full aspect-square object-cover" />
                                  </button>
                                ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
 </div>
                )}

                {/* Instant Live Reader Preview Column */}
                {editorViewMode !== 'edit' && (
 <div
                    style={{
                      backgroundColor: isDarkMode ? '#16110D' : '#FFFDF6',
                      borderColor: theme.accentGold,
                    }}
                    className="rounded-2xl border-2 p-4 space-y-3 shadow-inner"
                  >
 <div className="flex items-center justify-between gap-2 pb-1.5 border-b" style={{ borderColor: 'rgba(217,119,6,0.28)' }}>
 <span className="text-[10px] font-black uppercase tracking-wider text-amber-700 dark:text-amber-300">
                        Live Reader Preview
 </span>
 <span className="text-[10px] font-mono opacity-60">{draft.id}</span>
 </div>

 <div className="text-center space-y-1">
 <p className="text-[11px] font-bold tracking-widest text-amber-700 dark:text-amber-300">
                        ॥ सत्यनाम ॥
 </p>
 <h4 className="text-sm sm:text-base font-black font-serif" style={{ color: theme.sacredMaroon }}>
                        {draft.titleHi || 'शीर्षक'}
 </h4>
                      {draft.titlePb && (
 <p className="text-xs font-bold font-serif opacity-85">{draft.titlePb}</p>
                      )}
                      {draft.titleEn && (
 <p className="text-[11px] font-serif italic opacity-75">{draft.titleEn}</p>
                      )}
 </div>

                    {draft.imageUrl && (
 <div className="rounded-xl overflow-hidden border border-amber-500/30 bg-black/5">
 <img
                          src={draft.imageUrl}
                          alt={draft.titleEn || draft.titleHi}
                          className="w-full max-h-56 object-contain mx-auto"
                        />
 </div>
                    )}

                    {(langFocus === 'all' || langFocus === 'hi') && previewLinesHi.length > 0 && (
 <div className="p-3 rounded-xl border border-amber-500/25 bg-amber-500/6 space-y-1 text-center">
                        {previewLinesHi.slice(0, 12).map((line, i) => (
 <p key={i} className="text-xs sm:text-sm font-serif font-bold leading-relaxed">
                            {line}
 </p>
                        ))}
                        {previewLinesHi.length > 12 && (
 <p className="text-[10px] opacity-60 italic">+{previewLinesHi.length - 12} more lines...</p>
                        )}
 </div>
                    )}

                    {(langFocus === 'all' || langFocus === 'pb') && previewLinesPb.length > 0 && (
 <div className="p-2.5 rounded-xl border border-amber-500/20 space-y-0.5 text-center">
 <p className="text-[9px] font-bold uppercase opacity-60">ਪੰਜਾਬੀ</p>
                        {previewLinesPb.slice(0, 6).map((line, i) => (
 <p key={i} className="text-xs font-serif leading-relaxed">{line}</p>
                        ))}
 </div>
                    )}

                    {(langFocus === 'all' || langFocus === 'en') && previewLinesEn.length > 0 && (
 <div className="p-2.5 rounded-xl border border-amber-500/20 space-y-0.5 text-center">
 <p className="text-[9px] font-bold uppercase opacity-60">English</p>
                        {previewLinesEn.slice(0, 6).map((line, i) => (
 <p key={i} className="text-xs font-serif italic leading-relaxed">{line}</p>
                        ))}
 </div>
                    )}

                    {(draft.bhavarthHi || draft.bhavarthPb || draft.bhavarthEn) && (
 <div className="p-3 rounded-xl border border-emerald-600/25 bg-emerald-500/6 space-y-1.5 text-xs font-serif leading-relaxed">
 <p className="text-[10px] font-black text-emerald-800 dark:text-emerald-300">
                          भावार्थ / Meaning
 </p>
                        {draft.bhavarthHi && (langFocus === 'all' || langFocus === 'hi') && (
 <p className="whitespace-pre-line">{draft.bhavarthHi.slice(0, 600)}</p>
                        )}
                        {draft.bhavarthPb && (langFocus === 'all' || langFocus === 'pb') && (
 <p className="whitespace-pre-line opacity-90">{draft.bhavarthPb.slice(0, 400)}</p>
                        )}
                        {draft.bhavarthEn && (langFocus === 'all' || langFocus === 'en') && (
 <p className="whitespace-pre-line italic opacity-85">{draft.bhavarthEn.slice(0, 400)}</p>
                        )}
 </div>
                    )}

 <p className="text-center text-[10px] font-bold tracking-widest opacity-60 pt-1">
                      ॥ साहेब बंदगी साहेब ॥
 </p>
 </div>
                )}
 </div>
 </>
          )}
 </div>
 </div>
      </>
      )}

      {/* Mirrored Sticky Foot Bar matching Main App Foot Bar (v1.0.0 + Dhun | ॥ साहेब बंदगी साहेब ॥ | User Settings) */}
      <footer
        id="mini-saheb-sticky-foot-bar"
        style={{
          backgroundColor: isDarkMode ? 'rgba(20, 14, 10, 0.96)' : 'rgba(255, 251, 242, 0.96)',
          borderColor: 'rgba(217, 119, 6, 0.48)',
        }}
        className="sticky bottom-0 z-30 h-[40px] rounded-2xl border grid grid-cols-[auto_1fr_auto] items-center gap-2 px-3 shadow-md backdrop-blur-md"
      >
        {/* Left: Version + Dhun */}
        <div className="flex items-center gap-1.5 shrink-0">
          <span
            className="text-[10px] font-mono font-bold opacity-80"
            style={{ color: isDarkMode ? '#FDE68A' : '#6B1D1D' }}
          >
            v1.0.0
          </span>
          <button
            type="button"
            onClick={() => {
              sacredHaptics.lightTap();
              satyanaamAudio.toggleDhun();
            }}
            style={{
              backgroundColor: isDhunPlaying
                ? (isDarkMode ? '#B45309' : '#8B2500')
                : (isDarkMode ? '#2C1E16' : '#FFF7E6'),
              borderColor: 'rgba(217, 119, 6, 0.5)',
              color: isDhunPlaying ? '#FFFFFF' : (isDarkMode ? '#FDE68A' : '#6B1D1D'),
            }}
            className="h-[26px] px-2 rounded-lg border flex items-center gap-1 text-[10px] font-serif font-bold cursor-pointer shrink-0"
            aria-label={language === 'pb' ? 'ਧੁਨ' : language === 'en' ? 'Dhun' : 'धुन'}
          >
            {isDhunPlaying ? <Volume2 className="w-3 h-3 shrink-0" /> : <VolumeX className="w-3 h-3 shrink-0" />}
            <span>{language === 'pb' ? 'ਧੁਨ' : language === 'en' ? 'Dhun' : 'धुन'}</span>
          </button>
        </div>

        {/* Center: Pure Sacred Salutation */}
        <div className="flex items-center justify-center min-w-0">
          <SahebBandagiFooter
            language={language}
            color={isDarkMode ? '#FDE68A' : '#6B1D1D'}
          />
        </div>

        {/* Right: Quick User Settings */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => {
              sacredHaptics.lightTap();
              window.dispatchEvent(new CustomEvent('sahebworld_open_settings', { detail: { tab: 'reading' } }));
            }}
            style={{
              backgroundColor: isDarkMode ? '#2C1E16' : '#FFF7E6',
              borderColor: 'rgba(217, 119, 6, 0.5)',
              color: isDarkMode ? '#FDE68A' : '#6B1D1D',
            }}
            className="h-[26px] px-2 rounded-lg border flex items-center gap-1 text-[10px] font-serif font-bold cursor-pointer shrink-0"
          >
            <Settings className="w-3 h-3 shrink-0" />
            <span>{language === 'pb' ? 'ਸੈਟਿੰਗਜ਼' : language === 'en' ? 'Settings' : 'सेटिंग्स'}</span>
          </button>
        </div>
      </footer>
 </div>
  );
};
