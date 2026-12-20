import React, { useState, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'motion/react';
import {
  Tv,
  Bookmark,
  BookmarkCheck,
  X,
  Share2,
  Search,
  Video,
  Check,
  Plus,
  Upload,
  Trash2,
  Link2,
  ShieldCheck,
  Maximize2,
} from 'lucide-react';
import { Language } from '../types';
import { useAppTheme } from '../theme/ThemeContext';
import { sacredHaptics } from '../services/haptics';
import { isAdminAuthenticated } from '../services/adminAuth';
import {
  subscribeToSacredMedia,
  publishAdminSacredMedia,
  deleteAdminSacredMedia,
  SacredMediaItem,
} from '../services/sacredMediaService';
import {
  ADMIN_SLOTS_UPDATED_EVENT,
  SAHEB_DATA_UPDATED_EVENT,
  getSlotRawJson,
} from '../services/adminSlotInjectorStore';
import {
  SAHEB_SLOT_UPDATED_EVENT,
  SAHEB_LOCAL_STORAGE_KEY,
  getSlotDeletedIds,
  getSlotItems,
  purifyCommentaryText,
} from '../utils/sahebDataStore';
import { isValidVideoMediaUrl } from '../utils/sharedMediaPool';
import { useOfflineMediaUrl } from '../services/offlineMediaStore';
import {
  autoCorrectSacredText,
  sanitizePunjabiSacredText,
  sanitizeEnglishSacredText,
  stripSmartPasteTags,
} from '../utils/textSanitizer';

interface SatsangVideoLibraryProps {
  language: Language;
  onClose?: () => void;
}

export interface SatsangVideo {
  id: string;
  mediaUrl: string;
  title: Record<Language, string>;
  category: 'bijak' | 'anurag' | 'leela' | 'amritvani' | 'yoga';
  speaker: string;
  duration: string;
  description: Record<Language, string>;
  source?: 'studio' | 'slot32';
}

const OfflineVideoPlayer: React.FC<{
  src: string;
  className?: string;
  onClick?: (e: React.MouseEvent<HTMLVideoElement>) => void;
}> = ({ src, className, onClick }) => {
  const resolvedSrc = useOfflineMediaUrl(src, '');
  if (!resolvedSrc) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-black text-amber-200/80 text-xs font-serif">
        लोड हो रहा है...
      </div>
    );
  }
  return (
    <video
      src={resolvedSrc}
      controls
      preload="metadata"
      playsInline
      onClick={onClick}
      className={className}
    />
  );
};

function mapCategoryToken(raw?: unknown): SatsangVideo['category'] {
  const s = String(raw || '').toLowerCase();
  if (s.includes('bijak') || s.includes('बीजक') || s.includes('ਬੀਜਕ')) return 'bijak';
  if (s.includes('amrit') || s.includes('अमृत') || s.includes('ਅੰਮ੍ਰਿਤ')) return 'amritvani';
  if (s.includes('yoga') || s.includes('surat') || s.includes('सूरत') || s.includes('योग') || s.includes('ਸੁਰਤ')) return 'yoga';
  if (s.includes('leela') || s.includes('लीला') || s.includes('ਲੀਲਾ') || s.includes('जीवन')) return 'leela';
  return 'anurag';
}

function localizeInjectedField(val: unknown, fallback = ''): Record<Language, string> {
  if (typeof val === 'string') {
    const cleanHi = purifyCommentaryText(autoCorrectSacredText(stripSmartPasteTags(val)), 'hi');
    return {
      hi: cleanHi,
      pb: purifyCommentaryText(sanitizePunjabiSacredText(cleanHi), 'pb'),
      en: purifyCommentaryText(sanitizeEnglishSacredText(cleanHi), 'en'),
    };
  }
  if (val && typeof val === 'object') {
    const obj = val as Record<string, unknown>;
    const hiRaw = stripSmartPasteTags(String(obj.hi ?? obj.hindi ?? obj.pb ?? obj.pa ?? obj.en ?? fallback));
    const pbRaw = stripSmartPasteTags(String(obj.pb ?? obj.pa ?? obj.punjabi ?? hiRaw));
    const enRaw = stripSmartPasteTags(String(obj.en ?? obj.english ?? hiRaw));
    return {
      hi: purifyCommentaryText(autoCorrectSacredText(hiRaw), 'hi'),
      pb: purifyCommentaryText(sanitizePunjabiSacredText(pbRaw), 'pb'),
      en: purifyCommentaryText(sanitizeEnglishSacredText(enRaw), 'en'),
    };
  }
  return {
    hi: purifyCommentaryText(fallback, 'hi'),
    pb: purifyCommentaryText(fallback, 'pb'),
    en: purifyCommentaryText(fallback, 'en'),
  };
}

export const SatsangVideoLibrary: React.FC<SatsangVideoLibraryProps> = ({ language }) => {
  const { theme } = useAppTheme();
  const isHi = language === 'hi';
  const isPb = language === 'pb';

  const [isAdmin, setIsAdmin] = useState<boolean>(() => isAdminAuthenticated());
  const [cloudItems, setCloudItems] = useState<SacredMediaItem[]>([]);
  const [slotTick, setSlotTick] = useState(0);

  // Admin Video Publish Form state
  const [showAddForm, setShowAddForm] = useState(false);
  const [videoTitle, setVideoTitle] = useState('');
  const [videoCategory, setVideoCategory] = useState<'anurag' | 'bijak' | 'amritvani' | 'yoga' | 'leela'>('anurag');
  const [videoSpeaker, setVideoSpeaker] = useState('सतगुरु कबीर साहेब आश्रम');
  const [videoDuration, setVideoDuration] = useState('12:00');
  const [videoUrlOrYt, setVideoUrlOrYt] = useState('');
  const [videoDescription, setVideoDescription] = useState('');
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [isPublishing, setIsPublishing] = useState(false);
  const [adminStatusMsg, setAdminStatusMsg] = useState<string | null>(null);

  useEffect(() => {
    const handleAuth = () => setIsAdmin(isAdminAuthenticated());
    const handleSlotUpdate = () => setSlotTick((v) => v + 1);
    const handleStorage = (e: StorageEvent) => {
      handleAuth();
      if (!e.key || e.key === SAHEB_LOCAL_STORAGE_KEY || e.key.startsWith('sahebworld_admin_slot_')) {
        handleSlotUpdate();
      }
    };
    window.addEventListener('sahebworld:admin-auth-change', handleAuth);
    window.addEventListener(SAHEB_SLOT_UPDATED_EVENT, handleSlotUpdate);
    window.addEventListener(SAHEB_DATA_UPDATED_EVENT, handleSlotUpdate);
    window.addEventListener(ADMIN_SLOTS_UPDATED_EVENT, handleSlotUpdate);
    window.addEventListener('storage', handleStorage);
    const unsubMedia = subscribeToSacredMedia((items) => {
      setCloudItems(
        items.filter((it) => it.mediaType === 'video' && isValidVideoMediaUrl(it.mediaUrl))
      );
    });
    return () => {
      window.removeEventListener('sahebworld:admin-auth-change', handleAuth);
      window.removeEventListener(SAHEB_SLOT_UPDATED_EVENT, handleSlotUpdate);
      window.removeEventListener(SAHEB_DATA_UPDATED_EVENT, handleSlotUpdate);
      window.removeEventListener(ADMIN_SLOTS_UPDATED_EVENT, handleSlotUpdate);
      window.removeEventListener('storage', handleStorage);
      unsubMedia();
    };
  }, []);

  // Parse Slot #32 strictly for MEDIA_TYPE: video with offline/local/MP4 URLs
  const slot32Items: SatsangVideo[] = useMemo(() => {
    void slotTick;
    const results: SatsangVideo[] = [];
    const seenUrls = new Set<string>();
    const deletedSet = new Set(getSlotDeletedIds(32));

    const pushCandidate = (
      id: string,
      mediaTypeRaw: unknown,
      rawUrlCandidate: unknown,
      titleSource: unknown,
      descSource: unknown,
      categorySource: unknown,
      speakerSource: unknown,
      durationSource: unknown
    ) => {
      if (!id || deletedSet.has(id)) return;
      const mediaTypeStr = String(mediaTypeRaw || 'video').trim().toLowerCase();
      if (mediaTypeStr && mediaTypeStr !== 'video') return;
      const rawUrl = String(rawUrlCandidate || '').trim();
      if (!isValidVideoMediaUrl(rawUrl)) return;
      if (seenUrls.has(rawUrl)) return;
      seenUrls.add(rawUrl);

      const titleRec = localizeInjectedField(titleSource, `पावन सत्संग वीडियो ${results.length + 1}`);
      const descRec = descSource
        ? localizeInjectedField(descSource)
        : localizeInjectedField('सतगुरु कबीर साहेब पावन सत्संग वीडियो दर्शन।');

      results.push({
        id,
        mediaUrl: rawUrl,
        title: titleRec,
        category: mapCategoryToken(categorySource || titleRec.hi),
        speaker: purifyCommentaryText(
          autoCorrectSacredText(String(speakerSource || 'सतगुरु कबीर साहेब आश्रम')),
          'hi'
        ),
        duration: String(durationSource || 'MP4 सत्संग'),
        description: descRec,
        source: 'slot32',
      });
    };

    try {
      // 1. Unified Slot #32 items
      getSlotItems(32).forEach((it, idx) => {
        const raw = it.raw || {};
        pushCandidate(
          it.id || `32_media_0_${idx + 1}`,
          it.mediaType || raw.mediaType || 'video',
          raw.mediaUrl || raw.videoUrl || raw.url,
          it.title,
          it.subtitle || it.bhavarth || it.context || raw.description,
          it.category || raw.category || it.title.hi,
          raw.speaker || raw.speakerOrArtist,
          raw.duration
        );
      });

      // 2. Direct Slot #32 rawJson scan (in case nested wrapper arrays exist)
      const rawJson = getSlotRawJson('slot-32-satsang-video');
      if (rawJson && rawJson.trim()) {
        const parsed = JSON.parse(rawJson);
        const list: unknown[] = Array.isArray(parsed)
          ? parsed
          : parsed && typeof parsed === 'object'
          ? (Array.isArray((parsed as Record<string, unknown>).videos)
              ? ((parsed as Record<string, unknown>).videos as unknown[])
              : Array.isArray((parsed as Record<string, unknown>).items)
              ? ((parsed as Record<string, unknown>).items as unknown[])
              : Array.isArray((parsed as Record<string, unknown>).chapters)
              ? ((parsed as Record<string, unknown>).chapters as unknown[])
              : [])
          : [];

        list.forEach((entry, idx) => {
          if (!entry || typeof entry !== 'object') return;
          const obj = entry as Record<string, unknown>;
          pushCandidate(
            String(obj.id || `32_media_0_${idx + 1}`),
            obj.mediaType || 'video',
            obj.mediaUrl ?? obj.videoUrl ?? obj.url,
            obj.title || obj.heading,
            obj.description ?? obj.subtitle ?? obj.caption ?? obj.bhavarth ?? obj.context,
            obj.category,
            obj.speaker || obj.speakerOrArtist,
            obj.duration
          );
        });
      }
    } catch {
      // Safe fallback
    }

    return results;
  }, [slotTick]);

  // Combine Settings -> Media Studio & Slot #32 offline/MP4 videos (strictly deduplicated by mediaUrl)
  const videosList: SatsangVideo[] = useMemo(() => {
    const merged: SatsangVideo[] = [];
    const seenUrls = new Set<string>();

    slot32Items.forEach((v) => {
      if (!seenUrls.has(v.mediaUrl)) {
        seenUrls.add(v.mediaUrl);
        merged.push(v);
      }
    });

    cloudItems.forEach((it) => {
      if (!isValidVideoMediaUrl(it.mediaUrl)) return;
      if (seenUrls.has(it.mediaUrl)) return;
      seenUrls.add(it.mediaUrl);
      merged.push({
        id: it.id,
        mediaUrl: it.mediaUrl,
        title: {
          hi: purifyCommentaryText(autoCorrectSacredText(it.title), 'hi'),
          pb: purifyCommentaryText(sanitizePunjabiSacredText(it.title), 'pb'),
          en: purifyCommentaryText(sanitizeEnglishSacredText(it.title), 'en'),
        },
        category: mapCategoryToken(it.category),
        speaker: purifyCommentaryText(
          autoCorrectSacredText(it.speakerOrArtist || 'सतगुरु कबीर साहेब आश्रम'),
          'hi'
        ),
        duration: it.duration || 'MP4 सत्संग',
        description: {
          hi: purifyCommentaryText(
            autoCorrectSacredText(it.description || 'सतगुरु कबीर साहेब पावन सत्संग वीडियो दर्शन।'),
            'hi'
          ),
          pb: purifyCommentaryText(
            sanitizePunjabiSacredText(it.description || 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਪਾਵਨ ਸਤਿਸੰਗ ਵੀਡੀਓ ਦਰਸ਼ਨ।'),
            'pb'
          ),
          en: purifyCommentaryText(
            sanitizeEnglishSacredText(it.description || 'Sacred Satsang video discourse of Satguru Kabir Saheb.'),
            'en'
          ),
        },
        source: 'studio',
      });
    });

    return merged;
  }, [cloudItems, slot32Items]);

  const [activeVideo, setActiveVideo] = useState<SatsangVideo | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<
    'all' | 'bijak' | 'anurag' | 'amritvani' | 'yoga' | 'leela' | 'bookmarks'
  >('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [bookmarkedVideoIds, setBookmarkedVideoIds] = useState<string[]>(() => {
    try {
      if (typeof window !== 'undefined') {
        const saved = localStorage.getItem('sahebworld_video_bookmarks');
        return saved ? JSON.parse(saved) : [];
      }
    } catch {}
    return [];
  });

  const toggleBookmark = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    sacredHaptics.lightTap();
    setBookmarkedVideoIds((prev) => {
      const next = prev.includes(id) ? prev.filter((v) => v !== id) : [...prev, id];
      try {
        localStorage.setItem('sahebworld_video_bookmarks', JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const handleCopyShare = (video: SatsangVideo, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const text = `🌹 ।। सत्यनाम ।। 🌹\n\nपावन सत्संग वीडियो: ${video.title[language] || video.title.hi}\n${video.mediaUrl}\n\n।। साहेब बंदगी साहेब ।। 🙏`;
    navigator.clipboard.writeText(text);
    setCopiedId(video.id);
    setTimeout(() => setCopiedId(null), 2500);
  };

  const handleAdminPublishVideo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) return;
    if (!videoFile && !isValidVideoMediaUrl(videoUrlOrYt)) {
      setAdminStatusMsg('✗ कृपया मान्य MP4/WebM वीडियो फ़ाइल चुनें या ऑफ़लाइन वीडियो लिंक दर्ज करें।');
      return;
    }
    setIsPublishing(true);
    setAdminStatusMsg(null);
    const res = await publishAdminSacredMedia({
      mediaType: 'video',
      title: videoTitle,
      category: videoCategory,
      speakerOrArtist: videoSpeaker,
      duration: videoDuration,
      description: videoDescription,
      mediaUrl: videoUrlOrYt.trim(),
      file: videoFile,
    });
    setIsPublishing(false);
    if (res.success) {
      setAdminStatusMsg('✓ पावन सत्संग वीडियो सफलतापूर्वक प्रकाशित हो गया!');
      setVideoTitle('');
      setVideoUrlOrYt('');
      setVideoDescription('');
      setVideoFile(null);
      setShowAddForm(false);
      setTimeout(() => setAdminStatusMsg(null), 4000);
    } else {
      setAdminStatusMsg(`✗ ${res.error}`);
    }
  };

  const handleAdminDeleteVideo = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (!isAdmin) return;
    const res = await deleteAdminSacredMedia(id);
    if (res.success) {
      if (activeVideo?.id === id) setActiveVideo(null);
      setAdminStatusMsg('✓ वीडियो हटाया गया।');
      setTimeout(() => setAdminStatusMsg(null), 3000);
    } else {
      setAdminStatusMsg(`✗ ${res.error}`);
    }
  };

  const filteredVideos = videosList.filter((v) => {
    if (selectedCategory === 'bookmarks') {
      if (!bookmarkedVideoIds.includes(v.id)) return false;
    } else if (selectedCategory !== 'all' && v.category !== selectedCategory) {
      return false;
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const title = (v.title[language] || v.title.hi).toLowerCase();
      const desc = (v.description[language] || v.description.hi).toLowerCase();
      const speaker = v.speaker.toLowerCase();
      return title.includes(q) || desc.includes(q) || speaker.includes(q);
    }
    return true;
  });

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-20 px-1 sm:px-0">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-black font-serif flex items-center gap-2" style={{ color: theme.sacredMaroon }}>
            <Tv className="w-6 h-6 text-amber-600 shrink-0" />
            <span>
              {isHi
                ? 'पावन सत्संग वीडियो संग्रह'
                : isPb
                ? 'ਪਾਵਨ ਸਤਿਸੰਗ ਵੀਡੀਓ ਸੰਗ੍ਰਹਿ'
                : 'Satsang Video Discourses'}
            </span>
          </h2>
          <p className="text-xs opacity-75" style={{ color: theme.textSecondary }}>
            {isHi
              ? 'सतगुरु कबीर साहेब के प्रामाणिक सत्संग MP4 वीडियो संग्रह (अनुराग सागर, बीजक, अमृतवाणी एवं सूरत-शब्द योग)'
              : isPb
              ? 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦੇ ਪਾਵਨ ਸਤਿਸੰਗ MP4 ਵੀਡੀਓ ਸੰਗ੍ਰਹਿ (ਅਨੁਰਾਗ ਸਾਗਰ, ਬੀਜਕ, ਅੰਮ੍ਰਿਤਬਾਣੀ ਤੇ ਸੁਰਤ-ਸ਼ਬਦ ਯੋਗ)'
              : 'Authentic Offline MP4 Satsang video discourses on Satguru Kabir Saheb’s teachings'}
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {isAdmin && (
            <button
              type="button"
              onClick={() => setShowAddForm((p) => !p)}
              className="min-h-[40px] px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm cursor-pointer transition"
            >
              <Plus className="w-4 h-4" />
              <span>{isHi ? 'नया वीडियो जोड़ें (Admin)' : isPb ? 'ਨਵਾਂ ਵੀਡੀਓ ਜੋੜੋ' : 'Add Video'}</span>
            </button>
          )}
        </div>
      </div>

      {adminStatusMsg && (
        <div
          className="p-3 rounded-2xl border border-amber-500/40 bg-amber-500/10 text-xs font-bold text-center"
          style={{ color: theme.textPrimary }}
        >
          {adminStatusMsg}
        </div>
      )}

      {/* Admin-Only Video Upload Drawer */}
      {isAdmin && showAddForm && (
        <form
          onSubmit={handleAdminPublishVideo}
          className="p-5 rounded-3xl border-2 border-emerald-500/40 space-y-3.5 shadow-lg"
          style={{ backgroundColor: theme.cardBg }}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <h3 className="text-sm font-black font-serif" style={{ color: theme.sacredMaroon }}>
                नया सत्संग वीडियो जोड़ें / अपलोड करें (Admin Only)
              </h3>
            </div>
            <button type="button" onClick={() => setShowAddForm(false)} className="p-1.5 rounded-lg hover:bg-black/10 cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              required
              value={videoTitle}
              onChange={(e) => setVideoTitle(e.target.value)}
              placeholder="सत्संग वीडियो का शीर्षक"
              className="w-full px-3 py-2 rounded-xl border text-xs font-bold outline-none"
              style={{ backgroundColor: theme.bgSecondary, borderColor: theme.cardBorder, color: theme.textPrimary }}
            />
            <select
              value={videoCategory}
              onChange={(e) => setVideoCategory(e.target.value as SatsangVideo['category'])}
              className="w-full px-3 py-2 rounded-xl border text-xs font-bold outline-none"
              style={{ backgroundColor: theme.bgSecondary, borderColor: theme.cardBorder, color: theme.textPrimary }}
            >
              <option value="anurag">अनुराग सागर (Anurag Sagar)</option>
              <option value="bijak">बीजक विचार (Bijak)</option>
              <option value="amritvani">अमृतवाणी (Amritvani)</option>
              <option value="yoga">सूरत-शब्द योग (Surat Shabad)</option>
              <option value="leela">जीवन लीला (Divine Leela)</option>
            </select>
            <input
              type="text"
              value={videoSpeaker}
              onChange={(e) => setVideoSpeaker(e.target.value)}
              placeholder="वक्ता / आश्रम नाम"
              className="w-full px-3 py-2 rounded-xl border text-xs outline-none"
              style={{ backgroundColor: theme.bgSecondary, borderColor: theme.cardBorder, color: theme.textPrimary }}
            />
            <input
              type="text"
              value={videoDuration}
              onChange={(e) => setVideoDuration(e.target.value)}
              placeholder="अवधि (जैसे 15:20)"
              className="w-full px-3 py-2 rounded-xl border text-xs font-mono outline-none"
              style={{ backgroundColor: theme.bgSecondary, borderColor: theme.cardBorder, color: theme.textPrimary }}
            />
          </div>

          <textarea
            rows={2}
            value={videoDescription}
            onChange={(e) => setVideoDescription(e.target.value)}
            placeholder="सत्संग का संक्षिप्त विवरण (वैकल्पिक)"
            className="w-full px-3 py-2 rounded-xl border text-xs outline-none"
            style={{ backgroundColor: theme.bgSecondary, borderColor: theme.cardBorder, color: theme.textPrimary }}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
            <div className="flex items-center gap-2">
              <Link2 className="w-4 h-4 text-amber-600 shrink-0" />
              <input
                type="text"
                value={videoUrlOrYt}
                onChange={(e) => setVideoUrlOrYt(e.target.value)}
                placeholder="ऑफ़लाइन / स्थानीय MP4 वीडियो पथ (जैसे /videos/satsang.mp4)"
                className="w-full px-3 py-2 rounded-xl border text-xs outline-none"
                style={{ backgroundColor: theme.bgSecondary, borderColor: theme.cardBorder, color: theme.textPrimary }}
              />
            </div>

            <label className="flex items-center gap-2 px-3 py-2 rounded-xl border border-dashed border-amber-500/50 cursor-pointer text-xs font-bold hover:bg-amber-500/10">
              <Upload className="w-4 h-4 text-amber-600 shrink-0" />
              <span className="truncate">{videoFile ? videoFile.name : 'या MP4/WebM वीडियो फ़ाइल चुनें'}</span>
              <input
                type="file"
                accept="video/mp4,video/webm,video/*"
                className="hidden"
                onChange={(e) => setVideoFile(e.target.files?.[0] || null)}
              />
            </label>
          </div>

          <button
            type="submit"
            disabled={isPublishing || (!videoFile && !videoUrlOrYt.trim())}
            className="w-full min-h-[44px] py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md disabled:opacity-50 cursor-pointer transition"
          >
            {isPublishing ? 'अपलोड हो रहा है...' : '☁️ सभी भक्तों के लिए वीडियो प्रकाशित करें'}
          </button>
        </form>
      )}

      {/* Search & Categories */}
      <div className="space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 opacity-50" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              isHi
                ? 'सत्संग खोजें (उदा. अनुराग सागर, बीजक, अमृतवाणी)...'
                : isPb
                ? 'ਸਤਿਸੰਗ ਖੋਜੋ...'
                : 'Search satsang videos...'
            }
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm outline-none shadow-xs"
            style={{ backgroundColor: theme.cardBg, borderColor: theme.cardBorder, color: theme.textPrimary }}
          />
        </div>

        {/* Category Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          {[
            { id: 'all', label: isHi ? 'सभी सत्संग' : isPb ? 'ਸਾਰੇ ਸਤਿਸੰਗ' : 'All Discourses' },
            {
              id: 'bookmarks',
              label: `⭐ ${isHi ? 'बुकमार्क' : isPb ? 'ਬੁੱਕਮਾਰਕ' : 'Bookmarks'} (${bookmarkedVideoIds.length})`,
            },
            { id: 'anurag', label: isHi ? 'अनुराग सागर' : isPb ? 'ਅਨੁਰਾਗ ਸਾਗਰ' : 'Anurag Sagar' },
            { id: 'bijak', label: isHi ? 'बीजक विचार' : isPb ? 'ਬੀਜਕ ਵਿਚਾਰ' : 'Bijak' },
            { id: 'amritvani', label: isHi ? 'अमृतवाणी' : isPb ? 'ਅੰਮ੍ਰਿਤਬਾਣੀ' : 'Amritvani' },
            { id: 'yoga', label: isHi ? 'सूरत-शब्द योग' : isPb ? 'ਸੁਰਤ-ਸ਼ਬਦ ਯੋਗ' : 'Surat Shabad' },
            { id: 'leela', label: isHi ? 'जीवन लीला' : isPb ? 'ਜੀਵਨ ਲੀਲਾ' : 'Divine Leelas' },
          ].map((cat) => {
            const isSelected = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id as typeof selectedCategory)}
                style={{
                  backgroundColor: isSelected ? theme.buttonPrimaryBg : theme.cardBg,
                  color: isSelected ? theme.buttonPrimaryText : theme.textPrimary,
                  borderColor: isSelected ? theme.buttonPrimaryBg : theme.cardBorder,
                }}
                className="px-3.5 py-1.5 rounded-full border text-xs font-bold whitespace-nowrap cursor-pointer transition shadow-2xs backdrop-blur-md"
              >
                {cat.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Embedded Theater Player OR Written Satsang Pravachan Reader Modal */}
      {activeVideo && typeof document !== 'undefined' && createPortal(
        <div
          className="saheb-modal-backdrop z-[120] bg-black/85 backdrop-blur-sm"
          onClick={() => setActiveVideo(null)}
        >
          <div
            className="saheb-modal-dialog border shadow-2xl backdrop-blur-xl"
            style={{ backgroundColor: theme.cardBg, borderColor: theme.accentGold }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 py-3 border-b shrink-0" style={{ borderColor: theme.cardBorder }}>
              <div className="flex items-center gap-2 truncate pr-2">
                <Video className="w-5 h-5 text-amber-600 shrink-0" />
                <h4 className="font-bold text-sm sm:text-base font-serif truncate" style={{ color: theme.textPrimary }}>
                  {activeVideo.title[language] || activeVideo.title.hi}
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setActiveVideo(null)}
                className="p-1.5 rounded-full border border-black/10 hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="saheb-modal-body !p-0">
              <div className="relative aspect-video w-full bg-black">
                <OfflineVideoPlayer
                  src={activeVideo.mediaUrl}
                  className="w-full h-full object-contain bg-black"
                />
              </div>

              <div className="p-4 space-y-2">
                <span className="font-mono text-xs text-amber-700 dark:text-amber-300 font-bold block">
                  {activeVideo.duration} • {activeVideo.speaker}
                </span>
                <p className="text-xs leading-relaxed opacity-85 font-serif" style={{ color: theme.textSecondary }}>
                  {activeVideo.description[language] || activeVideo.description.hi}
                </p>
              </div>
            </div>

            <div className="px-4 py-3 border-t flex items-center justify-between gap-2 shrink-0" style={{ borderColor: theme.cardBorder }}>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleBookmark(activeVideo.id)}
                  className="px-3 py-2 rounded-xl border flex items-center gap-1.5 cursor-pointer hover:bg-amber-500/10 text-xs font-bold"
                  style={{ borderColor: theme.cardBorder }}
                >
                  {bookmarkedVideoIds.includes(activeVideo.id) ? (
                    <BookmarkCheck className="w-4 h-4 text-amber-600" />
                  ) : (
                    <Bookmark className="w-4 h-4 opacity-50" />
                  )}
                  <span>
                    {bookmarkedVideoIds.includes(activeVideo.id)
                      ? isHi
                        ? 'सहेजा गया'
                        : isPb
                        ? 'ਸੰਭਾਲਿਆ'
                        : 'Saved'
                      : isHi
                      ? 'बुकमार्क'
                      : isPb
                      ? 'ਬੁੱਕਮਾਰਕ'
                      : 'Bookmark'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => handleCopyShare(activeVideo)}
                  className="px-3 py-2 rounded-xl border flex items-center gap-1.5 cursor-pointer hover:bg-amber-500/10 text-xs font-bold"
                  style={{ borderColor: theme.cardBorder }}
                >
                  {copiedId === activeVideo.id ? <Check className="w-4 h-4 text-green-600" /> : <Share2 className="w-4 h-4 opacity-50" />}
                  <span>
                    {copiedId === activeVideo.id
                      ? isHi
                        ? 'कॉपी हुआ'
                        : isPb
                        ? 'ਕਾਪੀ ਹੋਇਆ'
                        : 'Copied'
                      : isHi
                      ? 'साझा करें'
                      : isPb
                      ? 'ਸਾਂਝਾ ਕਰੋ'
                      : 'Share'}
                  </span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => setActiveVideo(null)}
                className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition cursor-pointer"
              >
                {isHi ? 'बंद करें' : isPb ? 'ਬੰਦ ਕਰੋ' : 'Close'}
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* Videos & Summaries Grid / Clean Offline Empty State */}
      {filteredVideos.length === 0 ? (
        <div
          style={{ backgroundColor: theme.cardBg, borderColor: theme.cardBorder }}
          className="p-8 sm:p-12 text-center rounded-3xl border-2 space-y-3 shadow-xs"
        >
          <div className="w-16 h-16 mx-auto rounded-full bg-amber-500/10 flex items-center justify-center text-amber-600">
            <Tv className="w-8 h-8 opacity-50" />
          </div>
          <h3 className="font-serif font-bold text-base sm:text-lg" style={{ color: theme.sacredMaroon }}>
            {isHi ? 'पावन सत्संग वीडियो संग्रह' : isPb ? 'ਪਾਵਨ ਸਤਿਸੰਗ ਵੀਡੀਓ ਸੰਗ੍ਰਹਿ' : 'Satsang Video Discourses'}
          </h3>
          <p className="text-xs sm:text-sm max-w-md mx-auto leading-relaxed font-serif" style={{ color: theme.textSecondary }}>
            {selectedCategory === 'bookmarks'
              ? isHi
                ? 'अभी कोई सत्संग बुकमार्क नहीं किया गया है। किसी भी सत्संग कार्ड पर ⭐ बुकमार्क बटन दबाकर उसे यहाँ सहेजें।'
                : isPb
                ? 'ਹਾਲੇ ਕੋਈ ਸਤਿਸੰਗ ਬੁੱਕਮਾਰਕ ਨਹੀਂ ਕੀਤਾ ਗਿਆ ਹੈ।'
                : 'No Satsang discourses have been bookmarked yet.'
              : isHi
              ? '🪷 अभी कोई सत्संग वीडियो लोड नहीं है। एडमिन पैनल (Slot #32 या Media Studio) से डिवाइस वीडियो फ़ाइल अपलोड करते ही वे यहाँ ऑफ़लाइन उपलब्ध होंगे।'
              : isPb
              ? '🪷 ਹਾਲੇ ਕੋਈ ਸਤਿਸੰਗ ਵੀਡੀਓ ਲੋਡ ਨਹੀਂ ਹੈ। ਐਡਮਿਨ ਪੈਨਲ (Slot #32 ਜਾਂ Media Studio) ਤੋਂ ਵੀਡੀਓ ਫ਼ਾਈਲ ਅਪਲੋਡ ਕਰਦਿਆਂ ਹੀ ਉਹ ਇੱਥੇ ਉਪਲਬਧ ਹੋਣਗੇ।'
              : '🪷 No Satsang videos are loaded yet. Upload MP4/WebM video files via Admin Panel (Slot #32 or Media Studio) to play them offline here.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {filteredVideos.map((video) => {
            const isBookmarked = bookmarkedVideoIds.includes(video.id);
            return (
              <motion.div
                key={video.id}
                whileHover={{ scale: 1.01 }}
                className="p-4 rounded-3xl border space-y-3 transition shadow-sm hover:shadow-md flex flex-col justify-between"
                style={{ backgroundColor: theme.cardBg, borderColor: theme.cardBorder }}
              >
                <div className="space-y-2.5">
                  {/* Clean HTML5 <video controls preload="metadata"> resolving offline-media:// blobs */}
                  <div className="aspect-video w-full rounded-2xl bg-black relative overflow-hidden shadow-inner">
                    <OfflineVideoPlayer
                      src={video.mediaUrl}
                      onClick={(e) => e.stopPropagation()}
                      className="w-full h-full object-contain bg-black"
                    />
                    <button
                      type="button"
                      onClick={() => setActiveVideo(video)}
                      aria-label={isHi ? 'बड़ा दृश्य खोलें' : isPb ? 'ਵੱਡਾ ਦ੍ਰਿਸ਼ ਖੋਲ੍ਹੋ' : 'Open Theater View'}
                      title={isHi ? 'बड़ा दृश्य खोलें' : isPb ? 'ਵੱਡਾ ਦ੍ਰਿਸ਼ ਖੋਲ੍ਹੋ' : 'Open Theater View'}
                      className="absolute top-2 right-2 p-1.5 rounded-lg bg-black/65 hover:bg-black/85 text-white transition cursor-pointer"
                    >
                      <Maximize2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div onClick={() => setActiveVideo(video)} className="cursor-pointer">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="px-2 py-0.5 rounded-md bg-amber-600/15 text-amber-800 dark:text-amber-300 text-[10px] font-mono font-bold">
                        {video.duration}
                      </span>
                    </div>
                    <h3 className="font-bold text-sm sm:text-base font-serif line-clamp-2 leading-snug" style={{ color: theme.textPrimary }}>
                      {video.title[language] || video.title.hi}
                    </h3>
                    <p className="text-xs opacity-75 line-clamp-2 mt-1" style={{ color: theme.textSecondary }}>
                      {video.description[language] || video.description.hi}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t text-[11px]" style={{ borderColor: theme.cardBorder }}>
                  <span className="opacity-60 font-medium truncate pr-2">{video.speaker}</span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={(e) => toggleBookmark(video.id, e)}
                      className="p-1.5 rounded-lg border border-black/5 hover:bg-black/5 cursor-pointer"
                      title={isBookmarked ? 'बुकमार्क हटाएँ' : 'बुकमार्क करें'}
                    >
                      {isBookmarked ? <BookmarkCheck className="w-3.5 h-3.5 text-amber-600" /> : <Bookmark className="w-3.5 h-3.5 opacity-50" />}
                    </button>
                    <button
                      type="button"
                      onClick={(e) => handleCopyShare(video, e)}
                      className="p-1.5 rounded-lg border border-black/5 hover:bg-black/5 cursor-pointer"
                      title="Share"
                    >
                      <Share2 className="w-3.5 h-3.5 opacity-50" />
                    </button>
                    {isAdmin && video.source === 'studio' && (
                      <button
                        type="button"
                        onClick={(e) => handleAdminDeleteVideo(e, video.id)}
                        className="p-1.5 rounded-lg border border-red-500/20 text-red-600 hover:bg-red-500/10 cursor-pointer"
                        title="एडमिन: वीडियो हटाएँ"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
};
