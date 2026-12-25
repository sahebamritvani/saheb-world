import React, { useMemo, useState } from 'react';
import { Check, Eye, Image as ImageIcon, Layers, ShieldCheck, SlidersHorizontal, Sparkles, X } from 'lucide-react';
import { Language } from '../types';
import {
  EIGHT_SACRED_CATEGORIES,
  FolderWallpaperItem,
  SacredFolderCategory,
  getDiscoveredFolderWallpapers,
} from '../utils/folderWallpapers';
import { useAppTheme } from '../theme/ThemeContext';
import { sacredHaptics } from '../services/haptics';

interface SacredEightFolderGalleryProps {
  language: Language;
  mode: 'gallery' | 'studio';
  embedded?: boolean;
  selectedImgSrc?: string;
  onSelectItem?: (item: FolderWallpaperItem) => void;
  defaultCategory?: SacredFolderCategory;
  /** Optional sample Vani / Bhavarth displayed inside the soft silk-sandalwood parchment card (for protected images) or central safe inner box (for styles/). */
  sampleVani?: string;
  sampleBhavarth?: string;
  watermarkText?: string;
}

export const SacredEightFolderGallery: React.FC<SacredEightFolderGalleryProps> = ({
  language,
  mode,
  embedded = false,
  selectedImgSrc,
  onSelectItem,
  defaultCategory = 'anami_brahmand',
  sampleVani,
  sampleBhavarth,
  watermarkText,
}) => {
  const { theme, isDarkMode } = useAppTheme();
  const [activeCat, setActiveCat] = useState<SacredFolderCategory>(defaultCategory);
  const [visibleLimit, setVisibleLimit] = useState<number>(12);
  const [previewItem, setPreviewItem] = useState<FolderWallpaperItem | null>(null);
  const [safeBoxScale, setSafeBoxScale] = useState<number>(100);
  const [safeBoxPadding, setSafeBoxPadding] = useState<number>(16);

  const allItems = useMemo(() => getDiscoveredFolderWallpapers(), []);

  const getItemTitle = (item: FolderWallpaperItem): string =>
    item.localizedTitles?.[language] || item.localizedTitles?.hi || item.title;

  const resolvedWatermark =
    watermarkText ||
    (language === 'pb' ? 'ਸਾਹੇਬ ਵਰਲਡ' : language === 'en' ? 'Saheb World' : 'साहेब वर्ल्ड');

  const categoryCounts = useMemo(() => {
    const counts: Record<SacredFolderCategory, number> = {
      anami_brahmand: 0,
      satguru: 0,
      styles: 0,
      nature: 0,
      mandala: 0,
      geometric: 0,
      garden: 0,
      lok: 0,
    };
    for (const item of allItems) {
      counts[item.category] = (counts[item.category] || 0) + 1;
    }
    return counts;
  }, [allItems]);

  const visibleItems = useMemo(
    () => allItems.filter((item) => item.category === activeCat),
    [allItems, activeCat]
  );
  const displayedItems = useMemo(
    () => visibleItems.slice(0, visibleLimit),
    [visibleItems, visibleLimit]
  );
  const remainingCount = Math.max(0, visibleItems.length - displayedItems.length);

  const activeCategoryMeta = EIGHT_SACRED_CATEGORIES.find((c) => c.id === activeCat);

  const defaultVani =
    sampleVani ||
    (language === 'pb'
      ? 'ਸਤਿਗੁਰੂ ਸਮਾਨ ਕੋ ਦਾਤਾ ਨਹੀਂ, ਸਭ ਵਿਧੀ ਸਹਾਈ ਹੋਇ।'
      : language === 'en'
      ? 'None is a giver like Satguru, who sustains the soul in every way.'
      : 'सतगुरु समान को दाता नहीं, सब विधि सहाई होय।');

  const defaultBhavarth =
    sampleBhavarth ||
    (language === 'pb'
      ? 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦੇ ਸਤਯਨਾਮ ਦਾ ਸਿਮਰਨ ਕਰਨ ਨਾਲ ਜੀਵਨ ਵਿੱਚ ਪਰਮ ਸ਼ਾਂਤੀ ਤੇ ਨਿਰਭੈਤਾ ਆਉਂਦੀ ਹੈ।'
      : language === 'en'
      ? 'Remembrance of Satyanaam granted by Satguru Kabir Saheb brings supreme peace and fearlessness.'
      : 'सतगुरु कबीर साहेब द्वारा प्रदत्त सत्यनाम के सुमिरन से जीवन में परम शांति और निर्भयता प्राप्त होती है।');

  const computeFontSizeRem = (text: string, base: number, min: number, scalePct: number) => {
    const len = (text || '').length;
    const autoFactor = len > 120 ? 0.72 : len > 80 ? 0.84 : len > 50 ? 0.92 : 1;
    return Math.max(min, base * autoFactor * (scalePct / 100));
  };

  const renderComposedPreview = (item: FolderWallpaperItem) => {
    const isProtected = item.protectSwaroop;
    const isStyleFrame = item.category === 'styles';
    const itemTitle = getItemTitle(item);

    if (isProtected) {
      // Sacred Swaroop / Anami Brahmand / Lok: ZERO text over the sacred image!
      // Smooth silk-sandalwood fade into warm parchment Vani + Bhavarth inside double-gold border.
      return (
        <div
          className="rounded-3xl overflow-hidden shadow-xl max-w-md mx-auto w-full"
          style={{
            border: '3px double #C59B27',
            backgroundColor: '#FAF1DC',
            boxShadow: '0 12px 32px rgba(92, 58, 22, 0.22), inset 0 0 0 1px rgba(197, 155, 39, 0.4)',
          }}
        >
          {/* Upper Sacred Image — 100% Unobstructed, ZERO overlaid text */}
          <div className="relative bg-[#F5E8C7] overflow-hidden">
            <img
              src={item.imgSrc}
              alt={itemTitle}
              loading="lazy"
              className="w-full max-h-[340px] object-contain mx-auto block"
            />
            {/* Soft silk-sandalwood lower-edge fade ONLY at the bottom seam */}
            <div
              aria-hidden="true"
              className="pointer-events-none h-12 w-full absolute bottom-0 inset-x-0"
              style={{
                background:
                  'linear-gradient(to bottom, rgba(250, 241, 220, 0) 0%, rgba(250, 241, 220, 0.78) 65%, #FAF1DC 100%)',
              }}
            />
          </div>

          {/* Lower Warm Parchment Vani + Bhavarth Section */}
          <div className="px-5 pt-2 pb-5 text-center space-y-2.5 bg-[#FAF1DC] text-[#4A2611]">
            <p className="text-xs font-serif font-black tracking-wide text-[#7C1D00] leading-[1.6]">
              {language === 'pb' ? '॥ ਸਤਯਨਾਮ ॥' : language === 'en' ? '॥ Satyanaam ॥' : '॥ सत्यनाम ॥'}
            </p>
            <p
              className="font-serif font-black leading-[1.75]"
              style={{
                color: '#3A1A0A',
                fontSize: `${computeFontSizeRem(defaultVani, 1.05, 0.78, safeBoxScale)}rem`,
              }}
            >
              {defaultVani}
            </p>
            <div className="h-[1px] w-20 mx-auto bg-gradient-to-r from-transparent via-[#C59B27] to-transparent" />
            <p
              className="font-serif leading-[1.7] text-[#5C3A21]"
              style={{
                fontSize: `${computeFontSizeRem(defaultBhavarth, 0.82, 0.68, safeBoxScale)}rem`,
              }}
            >
              {defaultBhavarth}
            </p>
            <p className="text-[11px] font-serif font-black text-[#7C1D00] pt-1 leading-[1.5]">
              {language === 'pb'
                ? '॥ ਸਾਹੇਬ ਬੰਦਗੀ ਸਾਹੇਬ ॥'
                : language === 'en'
                ? '॥ Saheb Bandagi Saheb ॥'
                : '॥ साहेब बंदगी साहेब ॥'}
            </p>
            <span className="inline-block text-[10px] font-serif tracking-widest text-[#8A6524] opacity-80">
              {resolvedWatermark}
            </span>
          </div>
        </div>
      );
    }

    if (isStyleFrame) {
      // Decorative frame in styles/: fit strictly inside the central safe inner box with auto-scaling font & sliders
      return (
        <div
          className="relative rounded-3xl overflow-hidden shadow-xl max-w-md mx-auto w-full aspect-[4/5] flex items-center justify-center"
          style={{
            border: '3px double #C59B27',
            backgroundImage: `url("${item.imgSrc}")`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        >
          {/* Central Safe Inner Box */}
          <div
            className="flex flex-col items-center justify-center text-center rounded-2xl border border-[#C59B27]/55 shadow-lg overflow-hidden"
            style={{
              width: `${Math.min(82, Math.max(54, safeBoxPadding + 56))}%`,
              maxHeight: '72%',
              padding: `${Math.max(10, safeBoxPadding)}px`,
              backgroundColor: 'rgba(253, 248, 236, 0.88)',
              backdropFilter: 'blur(4px)',
              color: '#3A1A0A',
            }}
          >
            <p className="text-[11px] sm:text-xs font-serif font-black text-[#7C1D00] mb-1.5 leading-[1.5]">
              {language === 'pb' ? '॥ ਸਤਯਨਾਮ ॥' : language === 'en' ? '॥ Satyanaam ॥' : '॥ सत्यनाम ॥'}
            </p>
            <p
              className="font-serif font-black leading-[1.65] mb-1.5"
              style={{
                fontSize: `${computeFontSizeRem(defaultVani, 0.98, 0.72, safeBoxScale)}rem`,
              }}
            >
              {defaultVani}
            </p>
            <div className="h-[1px] w-16 mx-auto bg-gradient-to-r from-transparent via-[#C59B27] to-transparent my-1" />
            <p
              className="font-serif leading-[1.6] text-[#5C3A21] mb-2"
              style={{
                fontSize: `${computeFontSizeRem(defaultBhavarth, 0.76, 0.62, safeBoxScale)}rem`,
              }}
            >
              {defaultBhavarth}
            </p>
            <p className="text-[10px] font-serif font-black text-[#7C1D00] leading-[1.5]">
              {language === 'pb'
                ? '॥ ਸਾਹੇਬ ਬੰਦਗੀ ਸਾਹੇਬ ॥'
                : language === 'en'
                ? '॥ Saheb Bandagi Saheb ॥'
                : '॥ साहेब बंदगी साहेब ॥'}
            </p>
            <span className="text-[9px] font-serif tracking-widest text-[#8A6524] opacity-80 mt-0.5">
              {resolvedWatermark}
            </span>
          </div>
        </div>
      );
    }

    // Standard nature / mandala / geometric / garden preview
    return (
      <div
        className="rounded-3xl overflow-hidden shadow-xl max-w-md mx-auto w-full"
        style={{ border: '2px solid #C59B27', backgroundColor: isDarkMode ? '#1C130D' : '#FFFDF6' }}
      >
        <img src={item.imgSrc} alt={itemTitle} loading="lazy" className="w-full max-h-[380px] object-contain mx-auto block" />
        <div className="p-3 text-center">
          <p className="text-xs font-serif font-bold" style={{ color: theme.sacredMaroon }}>
            {itemTitle}
          </p>
        </div>
      </div>
    );
  };

  return (
    <section
      id={`eight-sacred-folders-${mode}`}
      style={
        embedded
          ? undefined
          : {
              backgroundColor: isDarkMode ? 'rgba(28, 19, 13, 0.92)' : '#FFFDF7',
              borderColor: isDarkMode ? '#C59B27' : '#B47B1B',
            }
      }
      className={embedded ? 'space-y-3' : 'rounded-3xl border-2 p-4 sm:p-5 shadow-md space-y-4'}
    >
      {/* Header (shown in full gallery/standalone card mode) */}
      {!embedded && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3" style={{ borderColor: theme.cardBorder }}>
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              style={{ backgroundColor: theme.stepActiveBg, borderColor: theme.accentGold }}
              className="w-9 h-9 rounded-xl border flex items-center justify-center shrink-0"
            >
              <Layers className="w-4 h-4 text-amber-700 dark:text-amber-300" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-serif font-black leading-[1.6]" style={{ color: theme.sacredMaroon }}>
                {language === 'pb'
                  ? '੮ ਪਾਵਨ ਸ਼੍ਰੇਣੀਆਂ ਅਤੇ ਚਿੱਤਰ ਸੰਗ੍ਰਹਿ'
                  : language === 'en'
                  ? '8 Sacred Categories & Folder Collection'
                  : '८ पावन श्रेणियाँ एवं चित्र संग्रह'}
              </h3>
              <p className="text-[11px] font-serif leading-[1.5]" style={{ color: theme.textSecondary }}>
                {language === 'pb'
                  ? `ਕੁੱਲ ${allItems.length} ਪਾਵਨ ਚਿੱਤਰ • ੮ ਫੋਲਡਰ`
                  : language === 'en'
                  ? `${allItems.length} verified sacred images across 8 folders`
                  : `कुल ${allItems.length} प्रमाणित पावन चित्र • ८ फ़ोल्डर`}
              </p>
            </div>
          </div>
          {activeCategoryMeta && (
            <span className="text-[11px] font-serif font-bold px-2.5 py-1 rounded-full border border-amber-600/35 bg-amber-500/10 text-amber-900 dark:text-amber-200">
              {activeCategoryMeta.title[language] || activeCategoryMeta.title.hi} ({categoryCounts[activeCat]})
            </span>
          )}
        </div>
      )}

      {/* 8 Trilingual Category Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
        {EIGHT_SACRED_CATEGORIES.map((cat) => {
          const isActive = activeCat === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                sacredHaptics.lightTap();
                setActiveCat(cat.id);
                setVisibleLimit(12);
              }}
              style={{
                backgroundColor: isActive ? theme.buttonPrimaryBg : theme.bgSecondary,
                color: isActive ? theme.buttonPrimaryText : theme.textPrimary,
                borderColor: isActive ? theme.accentGold : theme.cardBorder,
              }}
              className="px-3 py-1.5 rounded-xl border text-xs font-serif font-bold leading-[1.6] flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition hover:scale-[1.02]"
            >
              <span>{cat.title[language] || cat.title.hi}</span>
              <span className="text-[10px] font-mono opacity-80">({categoryCounts[cat.id] || 0})</span>
            </button>
          );
        })}
      </div>

      {/* Protected / Safe-Box Note */}
      {(activeCat === 'satguru' || activeCat === 'anami_brahmand' || activeCat === 'lok') && (
        <div
          className="rounded-xl border px-3 py-2 flex items-center gap-2 text-xs font-serif"
          style={{
            backgroundColor: isDarkMode ? 'rgba(197,155,39,0.12)' : '#FAF1DC',
            borderColor: 'rgba(197,155,39,0.45)',
            color: isDarkMode ? '#FDE68A' : '#5C3A21',
          }}
        >
          <ShieldCheck className="w-4 h-4 text-amber-700 dark:text-amber-300 shrink-0" />
          <span>
            {language === 'pb'
              ? 'ਸੁਰੱਖਿਅਤ ਪਾਵਨ ਦਰਸ਼ਨ: ਚਿੱਤਰ ਉੱਤੇ ਕੋਈ ਅੱਖਰ ਨਹੀਂ ਆਵੇਗਾ; ਹੇਠਾਂ ਨਰਮ ਰੇਸ਼ਮੀ-ਚੰਦਨ ਫੇਡ ਨਾਲ ਵਾਣੀ ਅਤੇ ਭਾਵਾਰਥ ਸਜੇਗਾ।'
              : language === 'en'
              ? 'Protected Sacred Darshan: ZERO text overlaps the sacred image; lower edge blends smoothly into a warm parchment Vani & Bhavarth frame.'
              : 'सुरक्षित पावन दर्शन: चित्र पर कोई भी अक्षर ओवरले नहीं होगा; निचला किनारा कोमल रेशमी-चंदन फेड के साथ नीचे वाणी एवं भावार्थ में विलीन होगा।'}
          </span>
        </div>
      )}

      {activeCat === 'styles' && (
        <div
          className="rounded-xl border p-3 space-y-2"
          style={{
            backgroundColor: isDarkMode ? 'rgba(197,155,39,0.1)' : '#FAF1DC',
            borderColor: 'rgba(197,155,39,0.45)',
          }}
        >
          <div className="flex items-center gap-2 text-xs font-serif font-bold" style={{ color: theme.sacredMaroon }}>
            <SlidersHorizontal className="w-3.5 h-3.5 text-amber-700 dark:text-amber-300" />
            <span>
              {language === 'pb'
                ? 'ਸਜਾਵਟੀ ਫ੍ਰੇਮ ਸੁਰੱਖਿਅਤ ਬਾਕਸ ਕੰਟਰੋਲ'
                : language === 'en'
                ? 'Central Safe Inner Box Controls'
                : 'सजावटी फ्रेम सुरक्षित बॉक्स नियंत्रण'}
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[11px] font-serif">
            <label className="flex items-center justify-between gap-2" style={{ color: theme.textSecondary }}>
              <span>{language === 'pb' ? 'ਫੌਂਟ ਸਕੇਲ' : language === 'en' ? 'Font Scale' : 'फ़ॉन्ट आकार'}: {safeBoxScale}%</span>
              <input
                type="range"
                min={70}
                max={125}
                value={safeBoxScale}
                onChange={(e) => setSafeBoxScale(Number(e.target.value))}
                className="w-32 accent-amber-700"
              />
            </label>
            <label className="flex items-center justify-between gap-2" style={{ color: theme.textSecondary }}>
              <span>{language === 'pb' ? 'ਬਾਕਸ ਪੈਡਿੰਗ' : language === 'en' ? 'Box Padding' : 'बॉक्स दूरी'}: {safeBoxPadding}</span>
              <input
                type="range"
                min={10}
                max={26}
                value={safeBoxPadding}
                onChange={(e) => setSafeBoxPadding(Number(e.target.value))}
                className="w-32 accent-amber-700"
              />
            </label>
          </div>
        </div>
      )}

      {/* Lazy-Loaded Image Grid */}
      {visibleItems.length === 0 ? (
        <div className="p-6 text-center rounded-2xl border" style={{ borderColor: theme.cardBorder, color: theme.textSecondary }}>
          <ImageIcon className="w-6 h-6 mx-auto mb-2 opacity-60" />
          <p className="text-xs font-serif">
            {language === 'pb' ? 'ਇਸ ਸ਼੍ਰੇਣੀ ਵਿੱਚ ਕੋਈ ਚਿੱਤਰ ਨਹੀਂ ਮਿਲਿਆ।' : language === 'en' ? 'No images found in this folder.' : 'इस श्रेणी में कोई चित्र उपलब्ध नहीं है।'}
          </p>
        </div>
      ) : (
        <>
          <div
            className={
              embedded
                ? 'grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-[380px] overflow-y-auto pr-1'
                : 'grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2.5 sm:gap-3'
            }
          >
            {displayedItems.map((item) => {
              const isSelected = selectedImgSrc === item.imgSrc;
              const itemTitle = getItemTitle(item);
              return (
                <div
                  key={item.id}
                  onClick={() => {
                    sacredHaptics.lightTap();
                    if (mode === 'studio' && onSelectItem) {
                      onSelectItem(item);
                    } else {
                      setPreviewItem(item);
                    }
                  }}
                  style={{
                    borderColor: isSelected ? '#D97706' : isDarkMode ? 'rgba(197,155,39,0.45)' : 'rgba(180,123,27,0.4)',
                    backgroundColor: isDarkMode ? '#211710' : '#FAF3E2',
                  }}
                  className={`rounded-2xl border-2 overflow-hidden flex flex-col cursor-pointer transition-all hover:scale-[1.02] hover:shadow-md ${
                    isSelected ? 'ring-2 ring-amber-500' : ''
                  }`}
                >
                  {/* Clean Unobstructed Thumbnail — ZERO overlaid text on image */}
                  <div className="aspect-[4/3] bg-[#F4E8CA] dark:bg-[#160F0A] overflow-hidden flex items-center justify-center">
                    <img
                      src={item.imgSrc}
                      alt={itemTitle}
                      loading="lazy"
                      decoding="async"
                      fetchPriority="low"
                      className="w-full h-full object-contain"
                    />
                  </div>
                  {/* Localized Caption strictly BELOW image */}
                  <div className="p-2 flex items-center justify-between gap-1 border-t border-amber-600/20 min-h-[42px]">
                    <span
                      className="text-[11px] font-serif font-bold line-clamp-2 leading-[1.35]"
                      style={{ color: theme.sacredMaroon }}
                      title={itemTitle}
                    >
                      {itemTitle}
                    </span>
                    <div className="flex items-center gap-0.5 shrink-0">
                      {isSelected && <Check className="w-3.5 h-3.5 text-emerald-600" />}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          sacredHaptics.lightTap();
                          setPreviewItem(item);
                        }}
                        className="p-1 rounded-md hover:bg-amber-500/20 cursor-pointer"
                        aria-label={`Preview ${itemTitle}`}
                        title={language === 'pb' ? 'ਝਲਕ' : language === 'en' ? 'Preview' : 'पूर्वावलोकन'}
                      >
                        <Eye className="w-3 h-3 text-amber-700 dark:text-amber-300" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          {remainingCount > 0 && (
            <div className="flex justify-center pt-1">
              <button
                type="button"
                onClick={() => {
                  sacredHaptics.lightTap();
                  setVisibleLimit((prev) => prev + 12);
                }}
                style={{
                  borderColor: 'rgba(197, 155, 39, 0.55)',
                  color: theme.sacredMaroon,
                  backgroundColor: isDarkMode ? 'rgba(255,255,255,0.04)' : '#FFF9EC',
                }}
                className="px-4 py-2 rounded-xl border text-xs font-serif font-black cursor-pointer hover:bg-amber-500/15 transition-colors"
              >
                {language === 'pb'
                  ? `ਹੋਰ ਚਿੱਤਰ ਵੇਖੋ (${remainingCount} ਬਾਕੀ)`
                  : language === 'en'
                  ? `Show More Images (${remainingCount} remaining)`
                  : `और पावन चित्र देखें (${remainingCount} शेष)`}
              </button>
            </div>
          )}
        </>
      )}

      {/* Preview Modal (Soft Silk-Sandalwood Fade for Protected OR Safe Inner Box for styles/) */}
      {previewItem && (
        <div
          className="fixed inset-0 z-[260] bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
          onClick={() => setPreviewItem(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              backgroundColor: isDarkMode ? '#1A130D' : '#FFFDF7',
              borderColor: '#C59B27',
            }}
            className="w-full max-w-lg rounded-3xl border-2 p-4 sm:p-5 shadow-2xl space-y-4 my-auto"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <Sparkles className="w-4 h-4 text-amber-600 shrink-0" />
                <h4 className="text-sm font-serif font-black truncate" style={{ color: theme.sacredMaroon }}>
                  {getItemTitle(previewItem)}
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                className="p-1.5 rounded-full hover:bg-amber-500/20 cursor-pointer"
                aria-label="Close preview"
              >
                <X className="w-4 h-4" style={{ color: theme.textPrimary }} />
              </button>
            </div>

            {renderComposedPreview(previewItem)}

            {onSelectItem && (
              <button
                type="button"
                onClick={() => {
                  onSelectItem(previewItem);
                  setPreviewItem(null);
                }}
                style={{ backgroundColor: theme.buttonPrimaryBg, color: theme.buttonPrimaryText }}
                className="w-full py-2.5 rounded-xl font-serif font-black text-xs cursor-pointer hover:opacity-95 transition"
              >
                {language === 'pb' ? 'ਇਹ ਚਿੱਤਰ ਚੁਣੋ' : language === 'en' ? 'Use This Sacred Image' : 'यह पावन चित्र चुनें'}
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
