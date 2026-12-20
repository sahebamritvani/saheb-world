import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { 
  X, 
  Moon, 
  Sun, 
  Palette, 
  Volume2, 
  VolumeX, 
  Bell, 
  Languages, 
  Type, 
  Check, 
  Sliders, 
  Sparkles,
  Info,
  ArrowLeft,
  Scroll,
  Clock,
  Zap,
  ShieldCheck,
  Mic,
  Volume2 as SpeechVolumeIcon,
  RotateCcw,
  Trash2,
  RefreshCw,
  Pin,
  Activity,
  SpellCheck,
  History,
  BookOpen,
  Highlighter,
  Target,
  Play,
  Square,
  Camera,
  Copy,
  Music,
  Maximize2,
  Timer,
} from 'lucide-react';
import { NityaVaniSettings } from './NityaVaniSettings';
import { Language, ThemeMode, SACRED_BRANDING, ReaderCustomTheme, ReaderTarget, AppView } from '../types';
import { translations } from '../data/translations';
import { useAppTheme, GLOBAL_NATURE_PRESETS, FONT_STYLE_OPTIONS, getFontStyleOption, LINE_HEIGHT_PRESETS, resolveLineHeightNumeric, AUTO_SCROLL_SPEED_PRESETS } from '../theme/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { satyanaamAudio, speechReciter } from '../services/audioDhun';
import { sacredHaptics } from '../services/haptics';
import {
  userHighlightService,
  UserVerseHighlight,
  HIGHLIGHTS_UPDATED_EVENT,
} from '../services/sandhukkariGlossary';
import {
  getReadingHistory,
  clearReadingHistory,
  ReadingHistoryItem,
} from '../services/readingHistoryStore';
import {
  subscribeToPinnedAudio,
  getTotalPinnedAudioStats,
  clearAllPinnedAudio,
  formatAudioSize,
} from '../services/offlineAudioCache';
import { manualCheckAndReloadUpdates } from '../utils/appUpdateManager';

export type SettingsTabId = 'general' | 'accessibility' | 'reading';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
  onSelectLanguage: (lang: Language) => void;
  isDhunPlaying: boolean;
  onToggleDhun: () => void;
  onPreviewSplash?: () => void;
  initialTab?: SettingsTabId;
  onNavigateView?: (view: AppView) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  language,
  onSelectLanguage,
  isDhunPlaying,
  onToggleDhun,
  onPreviewSplash,
  initialTab = 'general',
  onNavigateView,
}) => {
  const { 
    theme, 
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
    isDarkMode,
    toggleDarkMode,
    themeMode,
    setThemeMode,
    isAutoNightMode,
    setIsAutoNightMode,
    isMuted,
    setIsMuted,
    speechRate,
    setSpeechRate,
    zenModeActive,
    setZenModeActive,
    larivaarModeActive,
    setLarivaarModeActive,
    visraamModeActive,
    setVisraamModeActive,
    autoScrollActive,
    setAutoScrollActive,
    autoScrollSpeed,
    setAutoScrollSpeed,
    activeReadingMode,
    keepScreenAwake,
    setKeepScreenAwake,
    isWakeLockHeldByMode7,
    startMode7AutoScroll,
    stopMode7AutoScroll,
    readingFramework,
    setReadingFramework,
    globalWallpaper,
    setGlobalWallpaper
  } = useAppTheme();
  const { language: contextLang, setLanguage: setContextLang, t: contextT } = useLanguage();
  const activeLang = language || contextLang;
  const t = translations[activeLang] || contextT;

  const [activeTab, setActiveTab] = useState<SettingsTabId>(initialTab);
  const [suiteSubTab, setSuiteSubTab] = useState<'controls' | 'history' | 'highlights'>('controls');
  const [historyItems, setHistoryItems] = useState<ReadingHistoryItem[]>([]);
  const [savedHighlights, setSavedHighlights] = useState<UserVerseHighlight[]>(() =>
    userHighlightService.getUnifiedHighlights()
  );
  const [activeReaderTheme, setActiveReaderTheme] = useState<ReaderCustomTheme>(() => {
    try {
      return (localStorage.getItem('sahebworld_reader_theme') as ReaderCustomTheme) || 'mool';
    } catch {
      return 'mool';
    }
  });
  const [activeHighlighter, setActiveHighlighter] = useState<'saffron' | 'green' | 'yellow' | 'none'>(() => {
    try {
      return (localStorage.getItem('sahebworld_active_highlighter') as any) || 'saffron';
    } catch {
      return 'saffron';
    }
  });
  const [targetPace, setTargetPace] = useState<ReaderTarget>(() => {
    try {
      const saved = localStorage.getItem('sahebworld_target_pace');
      return saved ? (parseInt(saved, 10) as ReaderTarget) : 21;
    } catch {
      return 21;
    }
  });
  const [suiteToast, setSuiteToast] = useState<string | null>(null);
  const [currentReadingText, setCurrentReadingText] = useState<string>('');
  const [currentReadingTitle, setCurrentReadingTitle] = useState<string>('');
  const [currentReadingProgress, setCurrentReadingProgress] = useState<number>(0);
  const [readingWpm, setReadingWpm] = useState<number>(140);

  const [dhunVolume, setDhunVolume] = useState<number>(() => satyanaamAudio.getVolume());
  const [vocalChantEnabled, setVocalChantEnabled] = useState<boolean>(() => satyanaamAudio.getVocalChantEnabled());
  const [speechPitch, setSpeechPitch] = useState<number>(() => speechReciter.getPitch());
  const [isVoiceTesting, setIsVoiceTesting] = useState<boolean>(false);

  // Persistent Splash-on-Launch preference (default ON)
  const [splashOnLaunch, setSplashOnLaunch] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    try {
      return localStorage.getItem('sahebworld_splash_on_launch') !== 'false';
    } catch {
      return true;
    }
  });

  const [flipSoundEnabled, setFlipSoundEnabled] = useState<boolean>(() => {
    try {
      return localStorage.getItem('sahebworld_flip_sound_enabled') !== 'false';
    } catch {
      return true;
    }
  });

  const [fullscreenTarget, setFullscreenTarget] = useState<Element | null>(() =>
    typeof document !== 'undefined' ? document.fullscreenElement : null
  );

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const syncFullscreenTarget = () => {
      setFullscreenTarget(document.fullscreenElement || null);
    };
    document.addEventListener('fullscreenchange', syncFullscreenTarget);
    document.addEventListener('webkitfullscreenchange', syncFullscreenTarget);
    return () => {
      document.removeEventListener('fullscreenchange', syncFullscreenTarget);
      document.removeEventListener('webkitfullscreenchange', syncFullscreenTarget);
    };
  }, []);

  const handleToggleFlipSound = () => {
    sacredHaptics.lightTap();
    const next = !flipSoundEnabled;
    setFlipSoundEnabled(next);
    try {
      localStorage.setItem('sahebworld_flip_sound_enabled', next ? 'true' : 'false');
      window.dispatchEvent(new CustomEvent('sahebworld_flip_sound_changed', { detail: { enabled: next } }));
    } catch {}
    showSuiteNotice(
      next
        ? isHi ? '३D पन्ना पलटने की ध्वनि चालू!' : isPb ? '੩D ਪੰਨਾ ਪਲਟਣ ਦੀ ਆਵਾਜ਼ ਚਾਲੂ!' : '3D Page-Flip Sound On'
        : isHi ? '३D पन्ना पलटने की ध्वनि बंद!' : isPb ? '੩D ਪੰਨਾ ਪਲਟਣ ਦੀ ਆਵਾਜ਼ ਬੰਦ!' : '3D Page-Flip Sound Off'
    );
  };

  // Nature Themes & Custom Gallery Wallpaper State
  const [natureCategoryTab, setNatureCategoryTab] = useState<'dhams' | 'gardens' | 'nature' | 'geometry'>('dhams');
  const naturePhotoInputRef = useRef<HTMLInputElement>(null);
  const [customWallpaperSrc, setCustomWallpaperSrc] = useState<string | null>(() => {
    try {
      return localStorage.getItem('sahebworld_custom_wallpaper_photo');
    } catch {
      return null;
    }
  });

  const handleNaturePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const rawData = event.target?.result as string;
      if (!rawData) return;
      const img = new Image();
      img.onload = () => {
        const maxDim = 1280;
        let w = img.width;
        let h = img.height;
        if (w > maxDim || h > maxDim) {
          if (w > h) {
            h = Math.round((h * maxDim) / w);
            w = maxDim;
          } else {
            w = Math.round((w * maxDim) / h);
            h = maxDim;
          }
        }
        const offscreen = document.createElement('canvas');
        offscreen.width = w;
        offscreen.height = h;
        const ctx = offscreen.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, w, h);
          const dataUrl = offscreen.toDataURL('image/jpeg', 0.88);
          try {
            localStorage.setItem('sahebworld_custom_wallpaper_photo', dataUrl);
          } catch {}
          setCustomWallpaperSrc(dataUrl);
          setGlobalWallpaper(dataUrl);
          sacredHaptics.lightTap();
        }
      };
      img.src = rawData;
    };
    reader.readAsDataURL(file);
  };
  const [showBhavarthSetting, setShowBhavarthSetting] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('sahebworld_show_bhavarth');
      return saved === null ? true : saved === 'true';
    } catch {
      return true;
    }
  });
  const [showMoolvaniSetting, setShowMoolvaniSetting] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('sahebworld_show_moolvani');
      return saved === null ? true : saved === 'true';
    } catch {
      return true;
    }
  });
  const [swadhyayGoalMins, setSwadhyayGoalMins] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('sahebworld_daily_goal_mins');
      return saved ? parseInt(saved, 10) || 0 : 0;
    } catch {
      return 0;
    }
  });
  const handleChangeSwadhyayGoalMins = (mins: number) => {
    sacredHaptics.lightTap();
    setSwadhyayGoalMins(mins);
    try {
      localStorage.setItem('sahebworld_daily_goal_mins', String(mins));
      window.dispatchEvent(new CustomEvent('sahebworld_swadhyay_goal_mins', { detail: { mins } }));
    } catch {}
  };
  const [bellEnabledSetting, setBellEnabledSetting] = useState<boolean>(() => {
    try {
      return localStorage.getItem('sahebworld_bell_enabled') !== 'false';
    } catch {
      return true;
    }
  });
  const [focusRulerSetting, setFocusRulerSetting] = useState<boolean>(() => {
    try {
      return localStorage.getItem('sahebworld_focus_ruler') === 'true';
    } catch {
      return false;
    }
  });
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  useEffect(() => {
    const syncBhavarthFromOutside = (e: Event) => {
      const detail = (e as CustomEvent<{ show?: boolean; showBhavarth?: boolean }>).detail;
      if (typeof detail?.show === 'boolean') {
        setShowBhavarthSetting(detail.show);
      } else if (typeof detail?.showBhavarth === 'boolean') {
        setShowBhavarthSetting(detail.showBhavarth);
      } else {
        try {
          setShowBhavarthSetting(localStorage.getItem('sahebworld_show_bhavarth') !== 'false');
        } catch {}
      }
    };
    window.addEventListener('sahebworld_bhavarth_changed', syncBhavarthFromOutside as EventListener);
    return () => {
      window.removeEventListener('sahebworld_bhavarth_changed', syncBhavarthFromOutside as EventListener);
    };
  }, []);

  const toggleShowBhavarthSetting = () => {
    sacredHaptics.lightTap();
    setShowBhavarthSetting((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('sahebworld_show_bhavarth', String(next));
        window.dispatchEvent(new CustomEvent('sahebworld_bhavarth_changed', { detail: { show: next, showBhavarth: next } }));
      } catch {}
      return next;
    });
  };

  const toggleShowMoolvaniSetting = () => {
    sacredHaptics.lightTap();
    setShowMoolvaniSetting((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('sahebworld_show_moolvani', String(next));
        window.dispatchEvent(new CustomEvent('sahebworld_moolvani_changed', { detail: { showMoolvani: next } }));
      } catch {}
      return next;
    });
  };

  const toggleBellEnabledSetting = () => {
    sacredHaptics.lightTap();
    setBellEnabledSetting((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('sahebworld_bell_enabled', String(next));
        window.dispatchEvent(new CustomEvent('sahebworld_bell_changed', { detail: { bellEnabled: next } }));
      } catch {}
      if (next) {
        try { satyanaamAudio.ringSacredBell(); } catch {}
      }
      return next;
    });
  };

  const toggleFocusRulerSetting = () => {
    sacredHaptics.lightTap();
    setFocusRulerSetting((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('sahebworld_focus_ruler', String(next));
        window.dispatchEvent(new CustomEvent('sahebworld_focus_ruler_changed', { detail: { focusRuler: next } }));
      } catch {}
      return next;
    });
  };

  const handleResetToDefault = () => {
    sacredHaptics.lightTap();
    stopMode7AutoScroll(true);
    setThemeMode('bhojpatra');
    setIsAutoNightMode(false);
    setGlobalWallpaper('royal_bhojpatra');
    setFontSize('normal');
    setLineHeight('1.5x');
    setWidthMode('wide');
    setFontStyle('granth');
    setIsSahajMode(false);
    setIsMuted(false);
    setZenModeActive(false);
    setLarivaarModeActive(false);
    setVisraamModeActive(false);
    setReadingFramework('scroll');
    setKeepScreenAwake(false);
    try {
      localStorage.setItem('sahebworld_reading_framework', 'scroll');
      localStorage.setItem('sahebworld_zen_mode', 'false');
      localStorage.setItem('sahebworld_larivaar_mode', 'false');
      localStorage.setItem('sahebworld_visraam_mode', 'false');
      window.dispatchEvent(new CustomEvent('sahebworld_framework_changed', { detail: { framework: 'scroll' } }));
    } catch {}
    setShowResetConfirm(false);
    showSuiteNotice(
      isPb
        ? '✓ ਡਿਫਾਲਟ ਸੈਟਿੰਗਜ਼ (ਭੋਜਪੱਤਰ ਤੇ ਸਟੈਂਡਰਡ ਫੋਂਟ) ਲਾਗੂ ਹੋ ਗਈਆਂ!'
        : isHi
        ? '✓ डिफ़ॉल्ट सेटिंग्स (Classic Bhojpatra व Standard फोंट) लागू हो गईं!'
        : '✓ Default settings restored!'
    );
  };

  // Offline Pinned Audio stats & Check for Updates state
  const [pinnedStats, setPinnedStats] = useState<{ count: number; totalBytes: number }>(() =>
    getTotalPinnedAudioStats()
  );
  const [isReloadingApp, setIsReloadingApp] = useState<boolean>(false);
  const [updateCheckNotice, setUpdateCheckNotice] = useState<string | null>(null);

  const handleToggleSplashOnLaunch = () => {
    const next = !splashOnLaunch;
    setSplashOnLaunch(next);
    try {
      localStorage.setItem('sahebworld_splash_on_launch', next ? 'true' : 'false');
    } catch {}
  };

  const handleCheckForUpdates = async () => {
    setIsReloadingApp(true);
    setUpdateCheckNotice(null);
    const result = await manualCheckAndReloadUpdates();
    if (result === 'offline') {
      setIsReloadingApp(false);
      setUpdateCheckNotice(
        language === 'pb'
          ? 'ਇੰਟਰਨੈੱਟ ਉਪਲਬਧ ਨਹੀਂ ਹੈ — ਤੁਹਾਡਾ ਆਫਲਾਈਨ ਸਵਾਧਿਆਇ ਅਤੇ ਹਾਜ਼ਰੀ ਡੇਟਾ ਸੁਰੱਖਿਅਤ ਹੈ।'
          : language === 'en'
          ? 'You are offline — cached scriptures, diary & Haziri records remain safely preserved.'
          : 'इंटरनेट उपलब्ध नहीं है — आपका ऑफलाइन स्वाध्याय, डायरी व हाज़िरी डेटा सुरक्षित है।'
      );
      window.setTimeout(() => setUpdateCheckNotice(null), 4500);
    }
  };

  useEffect(() => {
    const unsubPinned = subscribeToPinnedAudio(() => {
      setPinnedStats(getTotalPinnedAudioStats());
    });
    const syncHighlights = () => setSavedHighlights(userHighlightService.getUnifiedHighlights());
    syncHighlights();
    window.addEventListener(HIGHLIGHTS_UPDATED_EVENT, syncHighlights);
    return () => {
      window.removeEventListener(HIGHLIGHTS_UPDATED_EVENT, syncHighlights);
      unsubPinned();
    };
  }, []);

  useEffect(() => {
    const handleSettingsChanged = (e: any) => {
      if (e.detail) {
        if (typeof e.detail.rate === 'number') setSpeechRate(e.detail.rate);
        if (typeof e.detail.pitch === 'number') setSpeechPitch(e.detail.pitch);
      }
    };
    window.addEventListener('sahebworld_tts_settings_changed', handleSettingsChanged);
    return () => window.removeEventListener('sahebworld_tts_settings_changed', handleSettingsChanged);
  }, []);


  const modalRef = React.useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab || 'general');
    }
  }, [isOpen, initialTab]);

  useEffect(() => {
    if (!isOpen) return;
    setHistoryItems(getReadingHistory());
    const handleHistoryUpdate = () => setHistoryItems(getReadingHistory());
    const handleReadingUpdate = () => {
      try {
        setCurrentReadingText(localStorage.getItem('sahebworld_current_reading_text') || '');
        setCurrentReadingTitle(localStorage.getItem('sahebworld_current_reading_title') || '');
        const savedProgress = localStorage.getItem('sahebworld_current_reading_progress');
        const parsedProgress = savedProgress ? parseInt(savedProgress, 10) : 0;
        setCurrentReadingProgress(
          Math.min(100, Math.max(0, Number.isFinite(parsedProgress) ? parsedProgress : 0))
        );
        const savedWpm = localStorage.getItem('sahebworld_reading_wpm');
        if (savedWpm) setReadingWpm(parseInt(savedWpm, 10));
      } catch {}
    };
    handleReadingUpdate();
    window.addEventListener('sahebworld_reading_history_updated', handleHistoryUpdate);
    window.addEventListener('sahebworld_current_reading_updated', handleReadingUpdate);
    return () => {
      window.removeEventListener('sahebworld_reading_history_updated', handleHistoryUpdate);
      window.removeEventListener('sahebworld_current_reading_updated', handleReadingUpdate);
    };
  }, [isOpen]);

  useEffect(() => {
    const handleZenToggle = () => setZenModeActive(!zenModeActive);
    const handleLarivaarToggle = () => setLarivaarModeActive(!larivaarModeActive);
    const handleVisraamToggle = () => setVisraamModeActive(!visraamModeActive);
    window.addEventListener('sahebworld_toggle_zen_mode', handleZenToggle);
    window.addEventListener('sahebworld_toggle_larivaar_mode', handleLarivaarToggle);
    window.addEventListener('sahebworld_toggle_visraam_mode', handleVisraamToggle);
    return () => {
      window.removeEventListener('sahebworld_toggle_zen_mode', handleZenToggle);
      window.removeEventListener('sahebworld_toggle_larivaar_mode', handleLarivaarToggle);
      window.removeEventListener('sahebworld_toggle_visraam_mode', handleVisraamToggle);
    };
  }, [zenModeActive, larivaarModeActive, visraamModeActive, setZenModeActive, setLarivaarModeActive, setVisraamModeActive]);

  const calculatedRemainingMins = React.useMemo(() => {
    if (!currentReadingText) return 2;
    const wordCount = currentReadingText.trim().split(/\s+/).filter(Boolean).length;
    const totalWordsEstimate = Math.max(wordCount, 15);
    const remainingFraction = 1 - currentReadingProgress / 100;
    const remainingWords = Math.round(totalWordsEstimate * Math.max(0.1, remainingFraction));
    return Math.max(1, Math.ceil(remainingWords / readingWpm));
  }, [currentReadingText, currentReadingProgress, readingWpm]);

  const handleCloseModal = React.useCallback(() => {
    speechReciter.stop();
    setIsVoiceTesting(false);
    onClose();
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleCloseModal();
      }
    };
    const handleClickOutside = (e: MouseEvent | TouchEvent) => {
      if (modalRef.current && !modalRef.current.contains(e.target as Node)) {
        handleCloseModal();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, [isOpen, handleCloseModal]);

  if (!isOpen) return null;

  const isHi = activeLang === 'hi';
  const isPb = activeLang === 'pb';
  const isEn = activeLang === 'en';

  const showSuiteNotice = (msg: string) => {
    setSuiteToast(msg);
    window.setTimeout(() => setSuiteToast(null), 2400);
  };

  const handleSelectReadingMode = (modeId: string) => {
    sacredHaptics.lightTap();
    if (modeId !== 'autoplay') {
      stopMode7AutoScroll(modeId === 'scroll');
    }
    setZenModeActive(false);
    setLarivaarModeActive(false);
    setVisraamModeActive(false);
    setReadingFramework('scroll');

    switch (modeId) {
      case 'scroll':
        setReadingFramework('scroll');
        try {
          localStorage.setItem('sahebworld_reading_framework', 'scroll');
          window.dispatchEvent(new CustomEvent('sahebworld_framework_changed', { detail: { framework: 'scroll' } }));
        } catch {}
        showSuiteNotice(isHi ? 'निरंतर स्क्रॉल मोड सक्रिय!' : isPb ? 'ਨਿਰੰਤਰ ਸਕ੍ਰੋਲ ਮੋਡ ਚਾਲੂ!' : 'Continuous Scroll Mode Active!');
        handleCloseModal();
        break;
      case 'flip':
        setReadingFramework('flip');
        try {
          localStorage.setItem('sahebworld_reading_framework', 'flip');
          window.dispatchEvent(new CustomEvent('sahebworld_framework_changed', { detail: { framework: 'flip' } }));
        } catch {}
        showSuiteNotice(isHi ? '३D पोथी पन्ना मोड सक्रिय!' : isPb ? '੩D ਪੋਥੀ ਪੰਨਾ ਮੋਡ ਚਾਲੂ!' : '3D Pothi Flip Mode Active!');
        handleCloseModal();
        break;
      case 'parallel':
        setReadingFramework('parallel');
        try {
          localStorage.setItem('sahebworld_reading_framework', 'parallel');
          window.dispatchEvent(new CustomEvent('sahebworld_framework_changed', { detail: { framework: 'parallel' } }));
        } catch {}
        showSuiteNotice(isHi ? 'समानांतर तुलना मोड सक्रिय!' : isPb ? 'ਸਮਾਨਾਂਤਰ ਤੁਲਨਾ ਮੋਡ ਚਾਲੂ!' : 'Parallel Translation Mode Active!');
        handleCloseModal();
        break;
      case 'zen':
        setZenModeActive(true);
        try {
          localStorage.setItem('sahebworld_zen_mode', 'true');
          window.dispatchEvent(new CustomEvent('sahebworld_toggle_zen_mode', { detail: { active: true } }));
        } catch {}
        showSuiteNotice(isHi ? 'ज़ेन एकाग्रता मोड सक्रिय!' : isPb ? 'ਜੇਨ ਇਕਾਗਰਤਾ ਮੋਡ ਚਾਲੂ!' : 'Zen Focus Mode Active!');
        handleCloseModal();
        break;
      case 'larivaar':
        setLarivaarModeActive(true);
        try {
          localStorage.setItem('sahebworld_larivaar_mode', 'true');
          window.dispatchEvent(new CustomEvent('sahebworld_toggle_larivaar_mode', { detail: { active: true } }));
        } catch {}
        showSuiteNotice(isHi ? 'लारीवार अखंड पाठ मोड सक्रिय!' : isPb ? 'ਲਾਰੀਵਾਰ ਅਖੰਡ ਪਾਠ ਮੋਡ ਚਾਲੂ!' : 'Larivaar Mode Active!');
        handleCloseModal();
        break;
      case 'visraam':
        setVisraamModeActive(true);
        try {
          localStorage.setItem('sahebworld_visraam_mode', 'true');
          window.dispatchEvent(new CustomEvent('sahebworld_toggle_visraam_mode', { detail: { active: true } }));
        } catch {}
        showSuiteNotice(isHi ? 'विश्राम हाइलाइट मोड सक्रिय!' : isPb ? 'ਵਿਸ਼ਰਾਮ ਹਾਈਲਾਈਟ ਮੋਡ ਚਾਲੂ!' : 'Visraam Highlight Mode Active!');
        handleCloseModal();
        break;
      case 'autoplay':
        startMode7AutoScroll();
        showSuiteNotice(isHi ? 'स्वतः स्क्रॉल एवं श्वास मोड सक्रिय!' : isPb ? 'ਸਵੈ-ਸਕ੍ਰੋਲ ਤੇ ਸੁਆਸ ਮੋਡ ਚਾਲੂ!' : 'Auto-Scroll & Breath Mode Active!');
        handleCloseModal();
        break;
      case 'swadhyay':
        handleCloseModal();
        if (onNavigateView) onNavigateView('swadhyay');
        else window.dispatchEvent(new CustomEvent('sahebworld:navigate', { detail: 'swadhyay' }));
        break;
      case 'akhand-path':
        handleCloseModal();
        if (onNavigateView) onNavigateView('akhand-path');
        else window.dispatchEvent(new CustomEvent('sahebworld:navigate', { detail: 'akhand-path' }));
        break;
    }
  };

  const handleSpeedChange = (speed: number) => {
    sacredHaptics.lightTap();
    setAutoScrollSpeed(speed);
    try {
      localStorage.setItem('sahebworld_autoscroll_speed', String(speed));
      window.dispatchEvent(new CustomEvent('sahebworld_autoscroll_speed_changed', { detail: { speed } }));
    } catch {}
    showSuiteNotice(`${isHi ? 'स्क्रॉल गति' : isPb ? 'ਸਕ੍ਰੋਲ ਗਤੀ' : 'Scroll Speed'} ${speed}x`);
  };

  const handleReaderPaletteChange = (thm: ReaderCustomTheme) => {
    sacredHaptics.lightTap();
    setActiveReaderTheme(thm);
    try {
      localStorage.setItem('sahebworld_reader_theme', thm);
      window.dispatchEvent(new CustomEvent('sahebworld_reader_theme_changed', { detail: { theme: thm } }));
      const thmStr = thm as string;
      if (thmStr === 'deep_sepia' || thmStr === 'black' || thmStr === 'midnight' || thmStr === 'oled' || thmStr === 'dark') {
        setThemeMode('mystic_dark');
      } else {
        setThemeMode('bhojpatra');
      }
    } catch {}
    showSuiteNotice(isHi ? 'पठन थीम लागू हुई!' : isPb ? 'ਥੀਮ ਲਾਗੂ ਹੋਈ!' : 'Reader Theme Applied!');
  };

  const handleHighlighterChange = (hl: 'saffron' | 'green' | 'yellow' | 'none') => {
    sacredHaptics.lightTap();
    setActiveHighlighter(hl);
    try {
      localStorage.setItem('sahebworld_active_highlighter', hl);
      window.dispatchEvent(new CustomEvent('sahebworld_highlighter_changed', { detail: { color: hl } }));
    } catch {}
    showSuiteNotice(isHi ? 'हाइलाइटर अद्यतित!' : isPb ? 'ਹਾਈਲਾਈਟਰ ਅੱਪਡੇਟ ਹੋਇਆ!' : 'Highlighter Color Set!');
  };

  const handleTargetChange = (tgt: ReaderTarget) => {
    sacredHaptics.lightTap();
    setTargetPace(tgt);
    try {
      localStorage.setItem('sahebworld_target_pace', String(tgt));
      window.dispatchEvent(new CustomEvent('sahebworld_target_pace_changed', { detail: { target: tgt } }));
    } catch {}
    showSuiteNotice(`${isHi ? 'दैनिक लक्ष्य' : isPb ? 'ਦੈਨਿਕ ਟੀਚਾ' : 'Daily Goal'}: ${tgt} ${isHi ? 'पद्य' : isPb ? 'ਪਦ' : 'Verses'}`);
  };

  const handleClearHistory = () => {
    sacredHaptics.lightTap();
    clearReadingHistory();
    setHistoryItems([]);
    showSuiteNotice(isHi ? 'पठन इतिहास साफ़ कर दिया गया!' : isPb ? 'ਪਠਨ ਇਤਿਹਾਸ ਸਾਫ਼ ਹੋ ਗਿਆ!' : 'Reading history cleared!');
  };

  const handleResumeHistoryItem = (item: ReadingHistoryItem) => {
    sacredHaptics.lightTap();
    handleCloseModal();
    const targetView: AppView =
      item.type === 'nitnem'
        ? 'nitnem-gutka'
        : item.type === 'granth'
        ? 'grantha'
        : item.type === 'ulatvasi'
        ? 'ulatvasi-library'
        : item.type === 'aarti'
        ? 'aarti-sanctuary'
        : item.type === 'chintan'
        ? 'dainik-chintan'
        : 'swadhyay';
    if (onNavigateView) onNavigateView(targetView);
    else window.dispatchEvent(new CustomEvent('sahebworld:navigate', { detail: targetView }));
  };

  const formatTimeAgo = (isoDate: string) => {
    try {
      const d = new Date(isoDate);
      const diffMs = Date.now() - d.getTime();
      const diffMins = Math.floor(diffMs / (1000 * 60));
      if (diffMins < 1) return isHi ? 'अभी-अभी' : isPb ? 'ਹੁਣੇ-ਹੁਣੇ' : 'Just now';
      if (diffMins < 60) return `${diffMins} ${isHi ? 'मिनट पहले' : isPb ? 'ਮਿੰਟ ਪਹਿਲਾਂ' : 'mins ago'}`;
      const diffHours = Math.floor(diffMins / 60);
      if (diffHours < 24) return `${diffHours} ${isHi ? 'घंटे पहले' : isPb ? 'ਘੰਟੇ ਪਹਿਲਾਂ' : 'hours ago'}`;
      const diffDays = Math.floor(diffHours / 24);
      return `${diffDays} ${isHi ? 'दिन पहले' : isPb ? 'ਦਿਨ ਪਹਿਲਾਂ' : 'days ago'}`;
    } catch {
      return '';
    }
  };

  const handleSpeechRateChange = (newRate: number) => {
    setSpeechRate(newRate);
    speechReciter.setRate(newRate);
  };

  const handleSpeechPitchChange = (newPitch: number) => {
    setSpeechPitch(newPitch);
    speechReciter.setPitch(newPitch);
  };

  const handleTestVoiceRecitation = () => {
    if (isVoiceTesting) {
      speechReciter.stop();
      setIsVoiceTesting(false);
      return;
    }
    setIsVoiceTesting(true);
    speechReciter.setRate(speechRate);
    speechReciter.setPitch(speechPitch);
    const testSampleText =
      activeLang === 'pb'
        ? 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦੀ ਜੈ। ਸਤਯਨਾਮ ਹੀ ਸਾਰ ਸ਼ਬਦ ਹੈ।'
        : activeLang === 'en'
        ? 'Hail Satguru Kabir Saheb. Satyanaam is the supreme essence of truth.'
        : 'सतगुरु कबीर साहेब की जय। सत्यनाम ही सार शब्द है।';
    speechReciter.speak(
      testSampleText,
      activeLang,
      () => setIsVoiceTesting(false),
      () => setIsVoiceTesting(false)
    );
  };

  const handleVolumeChange = (newVal: number) => {
    setDhunVolume(newVal);
    satyanaamAudio.setVolume(newVal);
  };

  const handleToggleVocalChant = () => {
    const newVal = satyanaamAudio.toggleVocalChant();
    setVocalChantEnabled(newVal);
  };

  const handleRingTripleChime = () => {
    try {
      satyanaamAudio.ringSatyanaamTripleChime();
    } catch {
      // ignore
    }
  };

  const handleRingBell = () => {
    try {
      satyanaamAudio.ringSacredBell();
    } catch {
      // ignore
    }
  };


  const exactTop = SACRED_BRANDING.header[language];
  const exactBottom = SACRED_BRANDING.footer[language];

  const FONT_SIZE_PRESETS: Array<{ id: 'small' | 'normal' | 'medium' | 'large' | 'xlarge' | 'xl' | 'elderly'; label: string; sub: string }> = [
    { id: 'small', label: 'A-', sub: t.fontSmall },
    { id: 'normal', label: 'A', sub: isPb ? 'ਸਾਧਾਰਣ' : isHi ? 'सामान्य' : 'Normal' },
    { id: 'medium', label: 'A+', sub: t.fontMedium },
    { id: 'large', label: 'A++', sub: t.fontLarge },
    { id: 'xlarge', label: 'A+++', sub: 'XL' },
    { id: 'xl', label: '7XL', sub: isPb ? 'ਵਿਸ਼ਾਲ' : isHi ? 'बृहत्' : 'Huge' },
    { id: 'elderly', label: '👵 Elderly', sub: isPb ? 'ਬਜ਼ੁਰਗ' : isHi ? 'वरिष्ठ' : 'Senior' },
  ];
  const currentFontIndex = Math.max(0, FONT_SIZE_PRESETS.findIndex((f) => f.id === fontSize));

  const modalContent = (
    <div
      id="settings-modal-overlay"
      onClick={(e) => {
        if ((e.target as HTMLElement).id === 'settings-modal-overlay') {
          handleCloseModal();
        }
      }}
      className="saheb-modal-backdrop transition-opacity"
    >
      <div
        id="settings-drawer-card"
        ref={modalRef}
        style={{
          backgroundColor: theme.cardBg,
          borderColor: theme.accentGold,
          color: theme.textPrimary,
        }}
        className="saheb-modal-dialog sm:max-w-2xl relative z-20 border-2 shadow-2xl transition-all"
      >
        {/* Strict Top Center Sacred Branding */}
        <div
          style={{ backgroundColor: theme.stepActiveBg, borderColor: theme.cardBorder }}
          className="border-b py-2 px-3 sm:px-4 text-center select-none flex items-center justify-between gap-2 shrink-0"
        >
          <div className="hidden sm:block w-8 shrink-0" />
          <div className="min-w-0 flex-1 text-left sm:text-center">
            <span
              style={{ color: theme.sacredMaroon }}
              className="text-sm sm:text-base font-bold tracking-wider font-serif drop-shadow-xs block truncate"
            >
              {exactTop}
            </span>
            <span
              style={{ color: theme.textSecondary }}
              className="text-[11px] font-serif font-semibold block truncate opacity-85"
            >
              {isPb ? 'ਏਕੀਕ੍ਰਿਤ ਪਾਠ ਤੇ ਐਪ ਸੈਟਿੰਗਜ਼' : isHi ? 'एकीकृत पठन एवं ऐप सेटिंग्स' : 'Unified Reading & App Settings'}
            </span>
          </div>
          <button
            id="close-settings-modal-back"
            onClick={handleCloseModal}
            className="px-2.5 sm:px-3 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-900 dark:text-amber-200 font-bold text-xs flex items-center gap-1.5 transition cursor-pointer shrink-0 whitespace-nowrap"
            title={activeLang === 'pb' ? 'ਵਾਪਸ ਜਾਓ' : activeLang === 'en' ? 'Go Back' : 'वापस जाएं'}
          >
            <ArrowLeft size={16} className="shrink-0" />
            <span>{activeLang === 'pb' ? 'ਵਾਪਸ ਜਾਓ' : activeLang === 'en' ? 'Back' : 'वापस जाएं'}</span>
          </button>
        </div>

        {/* Unified 3-Tab Navigation Bar */}
        <div
          role="tablist"
          aria-label="Unified Settings Tabs"
          style={{ backgroundColor: theme.bgSecondary, borderColor: theme.cardBorder }}
          className="grid grid-cols-3 gap-1 p-1 sm:p-1.5 border-b shrink-0"
        >
          {[
            {
              id: 'general' as SettingsTabId,
              icon: <Sliders className="w-3.5 h-3.5 shrink-0" />,
              label: isPb ? 'ਸੈਟਿੰਗਜ਼' : isHi ? 'सामान्य व थीम' : 'General',
            },
            {
              id: 'accessibility' as SettingsTabId,
              icon: <Volume2 className="w-3.5 h-3.5 shrink-0" />,
              label: isPb ? 'ਸੁਗਮਤਾ ਤੇ ਬਾਣੀ' : isHi ? 'सुगमता व वाणी' : 'Access & Vani',
            },
            {
              id: 'reading' as SettingsTabId,
              icon: <BookOpen className="w-3.5 h-3.5 shrink-0" />,
              label: isPb ? 'ਉੱਨਤ ਪਠਨ' : isHi ? 'उन्नत पाठ साधन' : 'Reading Suite',
            },
          ].map((tab) => {
            const isTabActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                id={`settings-tab-${tab.id}`}
                aria-selected={isTabActive}
                onClick={() => {
                  sacredHaptics.lightTap();
                  setActiveTab(tab.id);
                }}
                style={{
                  backgroundColor: isTabActive ? theme.buttonPrimaryBg : 'transparent',
                  color: isTabActive ? theme.buttonPrimaryText : theme.sacredMaroon,
                  borderColor: isTabActive ? theme.accentGold : 'transparent',
                }}
                className={`py-2 px-1 sm:px-2 rounded-xl border text-[10.5px] sm:text-xs font-serif font-bold flex items-center justify-center gap-1 transition cursor-pointer min-w-0 ${
                  isTabActive ? 'shadow-sm' : 'hover:bg-black/5 dark:hover:bg-white/5 opacity-85'
                }`}
              >
                {tab.icon}
                <span className="whitespace-nowrap leading-none text-center">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Success Toast Notice */}
        {suiteToast && (
          <div className="bg-[#8B2500] text-white px-3 py-1.5 text-xs font-bold font-serif text-center flex items-center justify-center gap-1.5 animate-fadeIn shrink-0">
            <Check className="w-3.5 h-3.5" />
            <span>{suiteToast}</span>
          </div>
        )}

        {/* Vertically Scrollable Content */}
        <div className="saheb-modal-body overflow-x-hidden sm:px-6 sm:py-5 space-y-5 sm:space-y-6 overscroll-contain custom-scrollbar">
          {activeTab === 'general' && (
            <>

          {/* Section 1: Multi-Language Selector */}
          <div className="space-y-3">
            <h3 style={{ color: theme.accentGold }} className="text-xs font-bold uppercase tracking-wider flex items-center gap-2">
              <Languages className="w-4 h-4" />
              <span>{t.chooseLanguageTitle}</span>
            </h3>

            <div className="grid grid-cols-3 gap-2">
              {[
                { code: 'hi' as Language, label: 'हिन्दी', sub: 'Hindi' },
                { code: 'pb' as Language, label: 'ਪੰਜਾਬੀ', sub: 'Gurmukhi' },
                { code: 'en' as Language, label: 'English', sub: 'Global' },
              ].map((lang) => {
                const isSelected = language === lang.code;
                return (
                  <button
                    key={lang.code}
                    id={`select-lang-${lang.code}`}
                    onClick={() => {
                      onSelectLanguage(lang.code);
                      setContextLang(lang.code);
                    }}
                    style={{
                      backgroundColor: isSelected ? theme.accentGoldLight : theme.bgSecondary,
                      borderColor: isSelected ? theme.accentGold : theme.cardBorder,
                      color: isSelected ? theme.sacredMaroon : theme.textPrimary,
                    }}
                    className={`p-3 rounded-xl border text-center transition flex flex-col items-center justify-center cursor-pointer ${
                      isSelected ? 'font-bold shadow-sm ring-1 ring-amber-400' : 'hover:opacity-90'
                    }`}
                  >
                    <span className="text-sm font-semibold">{lang.label}</span>
                    <span style={{ color: theme.textMuted }} className="text-[10px]">
                      {lang.sub}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Section: Visual Themes & Reading Palettes (Including Flow State) */}
          <div className="space-y-3">
            <h3 style={{ color: theme.accentGold }} className="text-xs font-bold uppercase tracking-wider flex items-center gap-2">
              <Sparkles className="w-4 h-4" />
              <span>{language === 'pb' ? 'ਦ੍ਰਿਸ਼ਟੀਗਤ ਥੀਮ ਅਤੇ ਰੰਗ-ਯੋਜਨਾ' : language === 'en' ? 'Visual Themes & Reading Palettes' : 'दृश्य थीम एवं पठन रंग-योजना'}</span>
            </h3>

            <div className="grid grid-cols-2 gap-2.5">
              {[
                {
                  id: 'flow_state' as ThemeMode,
                  name: { hi: 'प्रवाह ध्यान (Flow State)', pb: 'ਪ੍ਰਵਾਹ ਧਿਆਨ (Flow State)', en: 'Flow State Indigo' },
                  desc: { hi: 'नेत्र-सुखद शांत इंडिगो व मृदु स्वर्णिम', pb: 'ਅੱਖਾਂ ਨੂੰ ਸਕੂਨ ਦੇਣ ਵਾਲਾ ਇੰਡੀਗੋ ਤੇ ਸੁਨਹਿਰੀ', en: 'Calming indigo & soft gold (Zero eye-strain)' },
                  previewBg: '#0F172A',
                  previewCard: '#1E2238',
                  previewText: '#FEF3C7',
                  previewAccent: '#FBBF24',
                  badge: '🌿 Flow'
                },
                {
                  id: 'mystic_dark' as ThemeMode,
                  name: { hi: 'गूढ़ रात्रि (Mystic Dark)', pb: 'ਗੂੜ੍ਹ ਰਾਤਰੀ (Mystic Dark)', en: 'Mystic Dark' },
                  desc: { hi: 'गहरा काला व स्वर्णिम प्रकाश', pb: 'ਡੂੰਘਾ ਕਾਲਾ ਤੇ ਸੁਨਹਿਰੀ ਚਮਕ', en: 'Pitch black with glowing amber' },
                  previewBg: '#0A0806',
                  previewCard: '#18130E',
                  previewText: '#FFFDF7',
                  previewAccent: '#F59E0B',
                  badge: '🌙 Night'
                },
                {
                  id: 'bhojpatra' as ThemeMode,
                  name: { hi: 'भोजपत्र (Bhojpatra)', pb: 'ਭੋਜਪੱਤਰ (Bhojpatra)', en: 'Bhojpatra Heritage' },
                  desc: { hi: 'पारंपरिक भोजपत्र व रक्त-मरून', pb: 'ਰਵਾਇਤੀ ਭੋਜਪੱਤਰ ਤੇ ਮਰੂਨ', en: 'Classic parchment cream & maroon' },
                  previewBg: '#FDF7EB',
                  previewCard: '#FFFDF9',
                  previewText: '#2D1B0F',
                  previewAccent: '#9E6A2A',
                  badge: '📜 Classic'
                },
                {
                  id: 'high_readability_light' as ThemeMode,
                  name: { hi: 'सहज श्वेत (Clean Light)', pb: 'ਸਹਿਜ ਚਿੱਟਾ (Clean Light)', en: 'Clean Light' },
                  desc: { hi: 'स्पष्ट श्वेत धरातल व काला टेक्स्ट', pb: 'ਸਾਫ਼ ਚਿੱਟਾ ਪਿਛੋਕੜ', en: 'High-contrast clean daylight' },
                  previewBg: '#F8F9FA',
                  previewCard: '#FFFFFF',
                  previewText: '#1A1A1A',
                  previewAccent: '#8C2818',
                  badge: '☀️ Light'
                }
              ].map((thm) => {
                const isSelected = themeMode === thm.id;
                return (
                  <button
                    key={thm.id}
                    type="button"
                    aria-label={`Select ${thm.badge} theme`}
                    onClick={() => {
                      setThemeMode(thm.id);
                    }}
                    style={{
                      backgroundColor: thm.previewCard,
                      borderColor: isSelected ? theme.accentGold : 'rgba(150, 150, 150, 0.2)',
                      color: thm.previewText,
                    }}
                    className={`p-3 rounded-2xl border-2 text-left transition-all duration-200 cursor-pointer relative overflow-hidden shadow-xs hover:scale-[1.02] active:scale-[0.98] flex flex-col justify-between h-24 ${
                      isSelected ? 'ring-2 ring-amber-400 shadow-md' : 'opacity-85 hover:opacity-100'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-md font-bold" style={{ backgroundColor: `${thm.previewAccent}25`, color: thm.previewAccent }}>
                        {thm.badge}
                      </span>
                      {isSelected && (
                        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                      )}
                    </div>
                    <div>
                      <div className="text-xs font-bold font-serif line-clamp-1">{thm.name[language] || thm.name.hi}</div>
                      <div className="text-[10px] opacity-75 line-clamp-1 font-sans mt-0.5">{thm.desc[language] || thm.desc.hi}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Section: Global Nature Background Theme (कुदरती थीम) */}
          <div
            id="global-nature-theme-setting-card"
            style={{
              backgroundColor: globalWallpaper
                ? (isDarkMode ? 'rgba(6, 78, 59, 0.25)' : 'rgba(16, 185, 129, 0.1)')
                : theme.bgSecondary,
              borderColor: globalWallpaper ? '#10B981' : theme.borderOrnament,
            }}
            className="p-4 sm:p-5 rounded-2xl border-2 transition-all duration-300 space-y-3.5 relative shadow-xs"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1 text-left font-serif min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 style={{ color: isDarkMode ? '#6EE7B7' : '#065F46' }} className="text-sm sm:text-base font-bold">
                    {language === 'pb'
                      ? 'ਕੁਦਰਤੀ ਥੀਮ (Global Nature)'
                      : language === 'en'
                      ? 'Global Nature Theme'
                      : 'कुदरती थीम (Global Nature)'}
                  </h3>
                  {globalWallpaper && (
                    <span className="px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-black uppercase tracking-wider">
                      {language === 'pb' ? '✓ ਚਾਲੂ' : language === 'en' ? '✓ Active' : '✓ सक्रिय'}
                    </span>
                  )}
                </div>
                <p style={{ color: theme.textSecondary }} className="text-xs leading-relaxed font-sans">
                  {language === 'pb'
                    ? 'ਇਸ ਨੂੰ ਚਾਲੂ ਕਰਨ ‘ਤੇ ਪੂਰੇ ਐਪ ਵਿੱਚ ਕੁਦਰਤੀ ਬੈਕਗ੍ਰਾਊਂਡ ਲਾਗੂ ਹੋ ਜਾਵੇਗਾ।'
                    : language === 'en'
                    ? 'Applies a scenic nature background across the entire application.'
                    : 'इसे चालू करने पर पूरे ऐप में कुदरती बैकग्राउंड लागू हो जाएगा।'}
                </p>
              </div>

              <button
                type="button"
                id="settings-toggle-global-nature-switch"
                role="switch"
                aria-checked={!!globalWallpaper}
                aria-label="Toggle Global Nature Theme"
                onClick={() => setGlobalWallpaper(globalWallpaper ? null : 'lahartara_pond')}
                style={{
                  backgroundColor: globalWallpaper ? '#059669' : '#D1D5DB',
                }}
                className="relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-emerald-500 mt-0.5"
              >
                <span
                  aria-hidden="true"
                  className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                    globalWallpaper ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* Hidden Photo Upload Input */}
            <input
              ref={naturePhotoInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleNaturePhotoUpload}
            />

            {/* Gallery Upload & Custom Photo Pill */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => naturePhotoInputRef.current?.click()}
                style={{ borderColor: theme.borderOrnament }}
                className="flex-1 py-2 px-3 rounded-xl border border-dashed border-emerald-600/50 hover:border-emerald-600 bg-emerald-500/10 hover:bg-emerald-500/20 text-xs font-bold flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <Camera className="w-4 h-4 text-emerald-600 shrink-0" />
                <span className="truncate" style={{ color: theme.textPrimary }}>
                  {language === 'pb'
                    ? '📸 ਆਪਣੀ ਗੈਲਰੀ ਚੋਂ ਧਾਮ/ਚਿੱਤਰ ਚੁਣੋ'
                    : language === 'en'
                    ? '📸 Upload Dham/Photo from Gallery'
                    : '📸 अपनी गैलरी से धाम/चित्र अपलोड करें'}
                </span>
              </button>

              {customWallpaperSrc && (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setGlobalWallpaper(globalWallpaper === customWallpaperSrc ? null : customWallpaperSrc);
                      sacredHaptics.lightTap();
                    }}
                    className={`py-1.5 px-2.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${
                      globalWallpaper === customWallpaperSrc
                        ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                        : 'border-emerald-500/40 text-emerald-800 dark:text-emerald-200 hover:bg-emerald-500/10'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>{language === 'pb' ? 'ਮੇਰੀ ਫੋਟੋ' : language === 'en' ? 'My Photo' : 'कस्टम चित्र'}</span>
                  </button>
                  <button
                    type="button"
                    title="कस्टम फ़ोटो हटाएं"
                    onClick={() => {
                      try {
                        localStorage.removeItem('sahebworld_custom_wallpaper_photo');
                      } catch {}
                      if (globalWallpaper === customWallpaperSrc) {
                        setGlobalWallpaper(null);
                      }
                      setCustomWallpaperSrc(null);
                      sacredHaptics.lightTap();
                    }}
                    className="p-1.5 rounded-xl border border-red-500/30 text-red-500 hover:bg-red-500/10 transition cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>

            {/* 4 Category Filter Pills */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 pt-1">
              {[
                { id: 'dhams', icon: '🏛️', hi: 'पावन धाम', pb: 'ਪਾਵਨ ਧਾਮ', en: 'Dhams' },
                { id: 'gardens', icon: '🌸', hi: 'पुष्प उद्यान', pb: 'ਫੁੱਲ ਬਗ਼ੀਚਾ', en: 'Gardens' },
                { id: 'nature', icon: '🌿', hi: 'शांत प्रकृति', pb: 'ਸ਼ਾਂਤ ਕੁਦਰਤ', en: 'Nature' },
                { id: 'geometry', icon: '💠', hi: 'दिव्य ज्यामिति', pb: 'ਦਿਵਯ ਜਿਆਮਿਤੀ', en: 'Geometry' },
              ].map((cat) => {
                const isCatActive = natureCategoryTab === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      setNatureCategoryTab(cat.id as any);
                      sacredHaptics.lightTap();
                    }}
                    className={`py-1.5 px-2 rounded-xl text-[11px] font-bold border transition text-center flex items-center justify-center gap-1 cursor-pointer ${
                      isCatActive
                        ? 'bg-emerald-700 text-white border-emerald-700 shadow-xs'
                        : 'border-black/10 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/5 opacity-80'
                    }`}
                  >
                    <span>{cat.icon}</span>
                    <span className="truncate">{cat[language as 'hi' | 'pb' | 'en'] || cat.hi}</span>
                  </button>
                );
              })}
            </div>

            {/* Curated Presets Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-2 gap-2 pt-1">
              {GLOBAL_NATURE_PRESETS
                .filter((p) => p.category === natureCategoryTab)
                .map((preset) => {
                  const isSelected = globalWallpaper === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        setGlobalWallpaper(isSelected ? null : preset.id);
                        sacredHaptics.lightTap();
                      }}
                      style={{
                        borderColor: isSelected ? '#10B981' : theme.cardBorder,
                        backgroundColor: isSelected
                          ? (isDarkMode ? 'rgba(16, 185, 129, 0.22)' : 'rgba(16, 185, 129, 0.14)')
                          : theme.cardBg,
                      }}
                      className={`p-2 rounded-xl border text-left transition cursor-pointer flex items-center gap-2 relative overflow-hidden ${
                        isSelected ? 'ring-2 ring-emerald-500 shadow-sm font-bold' : 'hover:opacity-95'
                      }`}
                    >
                      <span
                        className="w-10 h-10 rounded-lg shrink-0 border border-white/40 shadow-xs"
                        style={{
                          backgroundImage: preset.previewBg,
                          backgroundSize: 'cover',
                          backgroundPosition: 'center',
                        }}
                      />
                      <span className="min-w-0 flex-1 pr-4">
                        <span
                          className="block text-[11px] font-serif font-bold truncate"
                          style={{ color: theme.textPrimary }}
                        >
                          {preset.name[language] || preset.name.hi}
                        </span>
                        <span
                          className="block text-[9px] truncate opacity-75 leading-tight"
                          style={{ color: theme.textSecondary }}
                        >
                          {preset.sub[language] || preset.sub.hi}
                        </span>
                      </span>
                      {isSelected && (
                        <span className="absolute top-1.5 right-1.5 p-0.5 rounded-full bg-emerald-600 text-white">
                          <Check className="w-2.5 h-2.5" />
                        </span>
                      )}
                    </button>
                  );
                })}
            </div>
          </div>

          {/* Quick Reading Suite & Accessibility Moved Cleanly Into Dedicated Tabs */}

          {/* Section: Global High-Contrast Night Mode Toggle */}
          <div
            id="global-night-mode-setting-card"
            style={{
              backgroundColor: isDarkMode ? theme.accentGoldLight : theme.bgSecondary,
              borderColor: isDarkMode ? theme.accentGold : theme.borderOrnament,
            }}
            className="p-4 sm:p-5 rounded-2xl border-2 transition-all duration-300 space-y-3 relative shadow-xs"
          >
            <div className="flex items-start justify-between gap-2.5 sm:gap-3">
              <div className="flex items-start gap-2.5 sm:gap-3 text-left font-serif min-w-0 flex-1">
                <div 
                  style={{
                    backgroundColor: isDarkMode ? theme.buttonPrimaryBg : theme.cardBg,
                    color: isDarkMode ? theme.buttonPrimaryText : theme.accentGold,
                    borderColor: theme.accentGold,
                  }}
                  className="w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 shadow-xs transition-colors"
                >
                  {isDarkMode ? <Moon className="w-5 h-5 animate-pulse" /> : <Sun className="w-5 h-5" />}
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 
                      style={{ color: theme.sacredMaroon }} 
                      className="text-sm sm:text-base font-bold"
                    >
                      {language === 'pb' ? 'ਉੱਚ-ਵਿਰੋਧ ਰਾਤਰੀ ਪਠਨ ਮੋਡ' : language === 'en' ? 'High-Contrast Night Mode' : 'उच्च-विपर्यास रात्रि मोड (Night Mode)'}
                    </h3>
                    {isDarkMode && (
                      <span 
                        style={{ backgroundColor: theme.buttonPrimaryBg, color: theme.buttonPrimaryText }}
                        className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full tracking-wider animate-pulse"
                      >
                        {language === 'pb' ? 'ਚਾਲੂ' : language === 'en' ? 'Active' : 'सक्रिय'}
                      </span>
                    )}
                  </div>
                  <p style={{ color: theme.textSecondary }} className="text-xs leading-relaxed font-sans">
                    {language === 'pb' 
                      ? 'ਸਾਰੇ ਅੰਗਾਂ ਵਿੱਚ ਉੱਚ-ਵਿਰੋਧੀ ਕਾਲਾ ਪਿਛੋਕੜ ਅਤੇ ਸੁਨਹਿਰੀ ਅੱਖਰ ਲਾਗੂ ਕਰੋ।' 
                      : language === 'en' 
                      ? 'Apply a pitch-black background with glowing warm gold text across all components.' 
                      : 'समस्त घटकों में गहरा काला धरातल व सुहावने स्वर्णिम अक्षरों का विन्यास लागू करें।'}
                  </p>
                </div>
              </div>

              {/* Toggle Switch */}
              <button
                type="button"
                id="toggle-global-night-mode-switch"
                onClick={toggleDarkMode}
                style={{
                  backgroundColor: isDarkMode ? theme.buttonPrimaryBg : '#D1D5DB',
                }}
                className="relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-amber-500 focus:ring-offset-2 mt-0.5"
                role="switch"
                aria-checked={isDarkMode}
                title={isDarkMode ? 'रात्रि मोड बंद करें' : 'रात्रि मोड चालू करें'}
              >
                <span
                  aria-hidden="true"
                  className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                    isDarkMode ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Section: Sun-Aware Auto-Night Mode (सूर्यास्त/सूर्योदय स्वतः रात्रि मोड) */}
          <div
            id="sun-aware-auto-night-mode-card"
            style={{
              backgroundColor: isAutoNightMode ? (isDarkMode ? '#2A2016' : theme.accentGoldLight) : theme.bgSecondary,
              borderColor: isAutoNightMode ? '#F59E0B' : theme.borderOrnament,
            }}
            className="p-4 sm:p-5 rounded-2xl border-2 transition-all duration-300 space-y-3 relative shadow-xs"
          >
            <div className="flex items-start justify-between gap-2.5 sm:gap-3">
              <div className="flex items-start gap-2.5 sm:gap-3 text-left font-serif min-w-0 flex-1">
                <div 
                  style={{
                    backgroundColor: isAutoNightMode ? theme.buttonPrimaryBg : theme.cardBg,
                    color: isAutoNightMode ? theme.buttonPrimaryText : theme.accentGold,
                    borderColor: theme.accentGold,
                  }}
                  className="w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 shadow-xs transition-colors"
                >
                  <Sun className="w-5 h-5 animate-spin-slow" />
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 
                      style={{ color: theme.sacredMaroon }} 
                      className="text-sm sm:text-base font-bold"
                    >
                      {language === 'pb' ? 'ਸੂਰਜ-ਅਧਾਰਿਤ ਆਟੋ ਰਾਤਰੀ ਮੋਡ (Sun-Aware)' : language === 'en' ? 'Sun-Aware Auto-Night Mode' : 'सूर्य-अनुसार स्वतः रात्रि मोड (Auto-Night Mode)'}
                    </h3>
                    {isAutoNightMode && (
                      <span 
                        style={{ backgroundColor: theme.buttonPrimaryBg, color: theme.buttonPrimaryText }}
                        className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full tracking-wider animate-pulse"
                      >
                        {language === 'pb' ? 'ਸੂਰਜ ਸਿੰਕ' : language === 'en' ? 'Sun-Sync Active' : 'सूर्य-सिंक सक्रिय'}
                      </span>
                    )}
                  </div>
                  <p style={{ color: theme.textSecondary }} className="text-xs leading-relaxed font-sans">
                    {language === 'pb' 
                      ? 'ਸਥਾਨਕ ਸੂਰਜ ਛਿਪਣ (~੬:੩੦ ਸ਼ਾਮ) ਅਤੇ ਸੂਰਜ ਚੜ੍ਹਨ (~੬:੦੦ ਸਵੇਰ) ਅਨੁਸਾਰ ਡੇਅ ਅਤੇ ਨਾਈਟ ਮੋਡ ਆਪੇ ਬਦਲੋ।' 
                      : language === 'en' 
                      ? 'Automatically activates Mystic Dark at local sunset (~6:30 PM) and restores Bhojpatra at sunrise (~6:00 AM).' 
                      : 'स्थानीय सूर्यास्त (~६:३० सायं) पर स्वतः रात्रि मोड तथा सूर्योदय (~६:०० प्रातः) पर भोजपत्र मोड सक्रिय करता है।'}
                  </p>
                </div>
              </div>

              {/* Toggle Switch */}
              <button
                type="button"
                id="toggle-sun-aware-night-mode-switch"
                onClick={() => setIsAutoNightMode(!isAutoNightMode)}
                style={{
                  backgroundColor: isAutoNightMode ? theme.buttonPrimaryBg : '#D1D5DB',
                }}
                className="relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-amber-500 focus:ring-offset-2 mt-0.5"
                role="switch"
                aria-checked={isAutoNightMode}
                title={isAutoNightMode ? 'स्वतः सूर्य सिंक बंद करें' : 'स्वतः सूर्य सिंक चालू करें'}
              >
                <span
                  aria-hidden="true"
                  className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                    isAutoNightMode ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Section: Sahaj Mode (सहज मोड / Tranquil Simplicity Mode) */}
          <div
            id="sahaj-mode-setting-card"
            style={{
              backgroundColor: isSahajMode ? theme.accentGoldLight : theme.bgSecondary,
              borderColor: isSahajMode ? theme.accentGold : theme.borderOrnament,
            }}
            className="p-4 sm:p-5 rounded-2xl border-2 transition-all duration-300 space-y-3 relative shadow-xs"
          >
            <div className="flex items-start justify-between gap-2.5 sm:gap-3">
              <div className="flex items-start gap-2.5 sm:gap-3 min-w-0 flex-1">
                <div 
                  style={{
                    backgroundColor: isSahajMode ? theme.buttonPrimaryBg : theme.cardBg,
                    color: isSahajMode ? theme.buttonPrimaryText : theme.accentGold,
                    borderColor: theme.accentGold,
                  }}
                  className="w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 shadow-xs transition-colors"
                >
                  <Sparkles className={`w-5 h-5 ${isSahajMode ? 'animate-pulse' : ''}`} />
                </div>
                <div className="space-y-1 text-left">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 
                      style={{ color: theme.sacredMaroon }} 
                      className="text-sm sm:text-base font-bold font-serif"
                    >
                      {t.sahajModeTitle}
                    </h3>
                    {isSahajMode && (
                      <span 
                        style={{ backgroundColor: theme.buttonPrimaryBg, color: theme.buttonPrimaryText }}
                        className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full tracking-wider animate-pulse"
                      >
                        {t.sahajModeActive}
                      </span>
                    )}
                  </div>
                  <p style={{ color: theme.textSecondary }} className="text-xs leading-relaxed">
                    {isSahajMode ? t.sahajModeEnabledDesc : t.sahajModeDisabledDesc}
                  </p>
                </div>
              </div>

              {/* Toggle Switch */}
              <button
                type="button"
                id="toggle-sahaj-mode-switch"
                onClick={() => setIsSahajMode(!isSahajMode)}
                style={{
                  backgroundColor: isSahajMode ? theme.buttonPrimaryBg : '#D1D5DB',
                }}
                className="relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-amber-500 focus:ring-offset-2 mt-0.5"
                role="switch"
                aria-checked={isSahajMode}
                title={isSahajMode ? 'सहज मोड बंद करें' : 'सहज मोड चालू करें'}
              >
                <span
                  aria-hidden="true"
                  className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                    isSahajMode ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* Visual Notice when Sahaj Mode is Active */}
            {isSahajMode && (
              <div 
                style={{ backgroundColor: theme.cardBg, borderColor: theme.accentGold }}
                className="p-3 rounded-xl border flex items-center justify-between text-xs font-serif"
              >
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                  <span style={{ color: theme.textPrimary }} className="font-bold text-[11px] sm:text-xs">
                    {t.sahajModeFocusNotice}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Typography (Font Size, Line Spacing, Width) & Speech moved to Tab 2 (Accessibility & Vani) */}

          {/* Section 4: Satyanaam Dhun Audio Synthesizer */}
          <div
            style={{ backgroundColor: theme.bgSecondary, borderColor: theme.borderOrnament }}
            className="p-4 rounded-xl border space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 style={{ color: theme.sacredMaroon }} className="text-xs font-bold uppercase tracking-wider flex items-center gap-2 min-w-0">
                <Volume2 className="w-4 h-4 shrink-0" />
                <span>{t.dhunPlayerTitle}</span>
              </h3>

              <button
                id="modal-toggle-dhun-btn"
                onClick={onToggleDhun}
                style={{
                  backgroundColor: isDhunPlaying ? theme.accentGold : theme.buttonPrimaryBg,
                  color: theme.buttonPrimaryText,
                }}
                className="px-3 py-1.5 rounded-lg text-xs font-bold transition shadow-sm flex items-center gap-1.5 cursor-pointer"
              >
                {isDhunPlaying ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                <span>{isDhunPlaying ? t.dhunPause : t.dhunPlay}</span>
              </button>
            </div>

            <p style={{ color: theme.textSecondary }} className="text-xs">
              {t.dhunDescription}
            </p>

            <div className="flex items-center gap-3">
              <span style={{ color: theme.textMuted }} className="text-xs">{t.lowLabel}</span>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={dhunVolume}
                onChange={(e) => handleVolumeChange(parseFloat(e.target.value))}
                className="w-full accent-amber-600 cursor-pointer"
              />
              <span style={{ color: theme.textMuted }} className="text-xs">{t.highLabel}</span>
            </div>

            {/* Vocal Simran Toggle */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-amber-900/10 dark:border-amber-100/10">
              <div className="min-w-0 flex-1">
                <p style={{ color: theme.textPrimary }} className="text-xs font-bold">
                  {t.vocalChantTitle}
                </p>
                <p style={{ color: theme.textMuted }} className="text-[11px]">
                  {t.vocalChantDesc}
                </p>
              </div>
              <button
                type="button"
                onClick={handleToggleVocalChant}
                style={{
                  backgroundColor: vocalChantEnabled ? theme.buttonPrimaryBg : theme.bg,
                  borderColor: vocalChantEnabled ? theme.buttonPrimaryBg : theme.borderOrnament,
                  color: vocalChantEnabled ? theme.buttonPrimaryText : theme.textMuted,
                }}
                className="px-2.5 py-1 rounded-md text-xs font-semibold border transition cursor-pointer shrink-0"
              >
                {vocalChantEnabled ? t.onStatus : t.offStatus}
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2 sm:gap-3 pt-1">
              <button
                onClick={handleRingTripleChime}
                style={{ color: theme.accentGold }}
                className="text-xs font-semibold hover:underline flex items-center gap-1 cursor-pointer"
              >
                {t.tripleChimeLabel}
              </button>
              <span style={{ color: theme.textMuted }}>•</span>
              <button
                onClick={handleRingBell}
                style={{ color: theme.accentGold }}
                className="text-xs font-semibold hover:underline flex items-center gap-1 cursor-pointer"
              >
                {t.sacredBellLabel}
              </button>
            </div>
          </div>

          {/* Voice Recitation Speed & Pitch consolidated into Tab 2 (Accessibility & Vani) */}

          {/* Section: Smart Offline Library Availability Status Indicator */}
          <div 
            style={{ backgroundColor: theme.bgSecondary, borderColor: theme.borderOrnament }}
            className="p-4 rounded-2xl border space-y-2.5 shadow-xs"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 style={{ color: theme.sacredMaroon }} className="text-xs font-bold uppercase tracking-wider flex items-center gap-2 min-w-0">
                <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{language === 'pb' ? 'ਔਫਲਾਈਨ ਲਾਇਬ੍ਰੇਰੀ ਉਪਲਬਧਤਾ' : language === 'en' ? 'Offline Library Status' : 'ऑफ़लाइन ग्रंथालय उपलब्धता (Offline Ready)'}</span>
              </h3>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 flex items-center gap-1 shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                {navigator.onLine
                  ? language === 'pb'
                    ? 'ਔਫਲਾਈਨ ਲਈ ਤਿਆਰ (100% Caching Active)'
                    : language === 'en'
                    ? 'Fully Cached & Ready'
                    : 'पूर्णतः कैश्ड व तैयार'
                  : language === 'pb'
                  ? 'ਔਫਲਾਈਨ ਮੋਡ ਸਰਗਰਮ'
                  : language === 'en'
                  ? 'Offline Mode Active'
                  : 'ऑफ़लाइन मोड सक्रिय'}
              </span>
            </div>

            <p style={{ color: theme.textSecondary }} className="text-xs leading-snug">
              {language === 'pb' 
                ? 'ਸਾਰੀਆਂ ਸਾਖੀਆਂ, ਨਿਤਨੇਮ ਗੁਟਕਾ, ਅਖੰਡ ਪਾਠ ਅਤੇ ਗ੍ਰੰਥ ਆਪ ਜੀ ਦੇ ਫ਼ੋਨ ਵਿੱਚ ਸੁਰੱਖਿਅਤ ਹਨ। ਬਿਨਾਂ ਇੰਟਰਨੈੱਟ ਦੇ ਪੜ੍ਹੋ।'
                : language === 'en'
                ? 'All Sakhis, Nitnem Gutka, Akhand Path and Granths are precached and fully available offline.'
                : 'समस्त साखियाँ, नितनेम गुटका, अखंड पाठ एवं पावन ग्रंथ आपके डिवाइस में कैश्ड हैं। बिना इंटरनेट के भी निर्बाध पठन संभव है।'}
            </p>

            <div className="pt-1 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono opacity-80" style={{ color: theme.textMuted }}>
              <span>ServiceWorker: Active</span>
              <span>Cache: 100% Synced</span>
            </div>

            {/* Pinned Offline Audio Summary */}
            <div className="pt-2 border-t border-dashed flex flex-wrap items-center justify-between gap-2 text-xs" style={{ borderColor: theme.cardBorder }}>
              <div className="flex items-center gap-1.5 font-bold min-w-0" style={{ color: theme.textPrimary }}>
                <Pin className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>
                  {language === 'pb'
                    ? `ਆਫ਼ਲਾਈਨ ਸੇਵ ਭਜਨ/ਧੁਨ: ${pinnedStats.count}`
                    : language === 'en'
                    ? `Pinned Offline Audio: ${pinnedStats.count} track(s)`
                    : `ऑफ़लाइन पिन किए गए भजन/धुन: ${pinnedStats.count}`}
                  {pinnedStats.count > 0 && ` (${formatAudioSize(pinnedStats.totalBytes)})`}
                </span>
              </div>
              {pinnedStats.count > 0 && (
                <button
                  type="button"
                  onClick={() => clearAllPinnedAudio()}
                  className="px-2.5 py-1 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-600 text-[11px] font-bold transition cursor-pointer shrink-0"
                >
                  {language === 'pb' ? 'ਸਾਫ਼ ਕਰੋ' : language === 'en' ? 'Clear' : 'साफ़ करें'}
                </button>
              )}
            </div>
          </div>

          {/* Section 5: Daily Nitya Vani Notification */}
          <div className="space-y-4">
            <h3 style={{ color: theme.accentGold }} className="text-xs font-bold uppercase tracking-wider flex items-center gap-2">
              <Bell className="w-4 h-4" />
              <span>{t.notificationReminderTitle}</span>
            </h3>
            <NityaVaniSettings language={language} />
          </div>

          {/* Section 6: Updates & Splash Preview */}
          <div className="p-3.5 rounded-xl border border-dashed text-center space-y-2.5" style={{ borderColor: theme.borderOrnament }}>
            <div className="flex flex-wrap items-center justify-center gap-2">
              {onPreviewSplash && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onPreviewSplash();
                  }}
                  className="min-h-[44px] py-1.5 px-3 rounded-xl border border-amber-500/40 bg-amber-500/10 hover:bg-amber-500/20 text-amber-800 dark:text-amber-200 text-xs font-bold font-serif transition flex items-center justify-center gap-1.5 cursor-pointer whitespace-normal text-center"
                >
                  <span className="w-4 h-4 rounded-full bg-[#8B2500] text-white font-serif font-black text-[9px] flex items-center justify-center shrink-0">स</span>
                  <span>{language === 'pb' ? 'ਪਾਵਨ ਪ੍ਰਤੀਕ ਤੇ ਸਪਲੈਸ਼ ਦਰਸ਼ਨ' : language === 'en' ? 'Preview Emblem & Splash' : 'दिव्य प्रतीक व स्प्लैश दर्शन'}</span>
                </button>
              )}

              <button
                type="button"
                id="settings-check-for-updates-btn"
                disabled={isReloadingApp}
                onClick={handleCheckForUpdates}
                className="min-h-[44px] py-1.5 px-3 rounded-xl border border-emerald-600/40 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-900 dark:text-emerald-200 text-xs font-bold font-serif transition flex items-center justify-center gap-1.5 cursor-pointer whitespace-normal text-center disabled:opacity-60"
              >
                <RefreshCw className={`w-3.5 h-3.5 shrink-0 ${isReloadingApp ? 'animate-spin' : ''}`} />
                <span>
                  {isReloadingApp
                    ? language === 'pb'
                      ? 'ਅੱਪਡੇਟ ਜਾਂਚਿਆ ਜਾ ਰਿਹਾ ਹੈ...'
                      : language === 'en'
                      ? 'Updating...'
                      : 'नवीनतम वाणी लोड हो रही है...'
                    : language === 'pb'
                    ? 'ਨਵਾਂ ਗਿਆਨ ਅਪਡੇਟ ਜਾਂਚੋ'
                    : language === 'en'
                    ? 'Check for Updates'
                    : 'नया ज्ञान अपडेट जांचें'}
                </span>
              </button>
            </div>

            {updateCheckNotice && (
              <p className="text-[11px] font-serif text-amber-800 dark:text-amber-300 bg-amber-500/10 border border-amber-500/30 rounded-lg px-2.5 py-1.5">
                {updateCheckNotice}
              </p>
            )}

            {/* Persistent Auto Splash Screen Toggle on App Open */}
            <div className="pt-2 border-t border-dashed flex items-center justify-between gap-2.5 sm:gap-3 text-left" style={{ borderColor: theme.borderOrnament }}>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-bold font-serif" style={{ color: theme.textPrimary }}>
                  {language === 'pb'
                    ? 'ਐਪ ਖੋਲ੍ਹਣ ਤੇ ਦਿਵਯ ਸਪਲੈਸ਼ ਸਕ੍ਰੀਨ ਦਿਖਾਓ'
                    : language === 'en'
                    ? 'Show Sacred Splash Screen on App Launch'
                    : 'ऐप खोलने पर दिव्य स्प्लैश स्क्रीन दिखाएँ'}
                </div>
                <div className="text-[10px]" style={{ color: theme.textMuted }}>
                  {language === 'pb'
                    ? 'ਹਰ ਵਾਰ ਐਪ ਖੁੱਲ੍ਹਣ ਤੇ ਸਤਯਨਾਮ ਚੱਕਰ ਅਤੇ ਪਾਵਨ ਪ੍ਰਤੀਕ ਦਰਸ਼ਨ ਆਪਣੇ ਆਪ ਸ਼ੁਰੂ ਹੋਵੇਗਾ'
                    : language === 'en'
                    ? 'Auto-display Satyanaam emblem splash when launching the app'
                    : 'हर बार ऐप खुलने पर सत्यनाम चक्र व पावन प्रतीक दर्शन स्वतः प्रारंभ होगा'}
                </div>
              </div>
              <button
                type="button"
                onClick={handleToggleSplashOnLaunch}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer shrink-0 ${
                  splashOnLaunch
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-stone-300 dark:bg-stone-700 text-stone-700 dark:text-stone-300'
                }`}
              >
                {splashOnLaunch
                  ? language === 'pb'
                    ? 'ਚਾਲੂ (ON)'
                    : language === 'en'
                    ? 'ON'
                    : 'चालू (ON)'
                  : language === 'pb'
                  ? 'ਬੰਦ (OFF)'
                  : language === 'en'
                  ? 'OFF'
                  : 'बंद (OFF)'}
              </button>
            </div>
          </div>

          {/* Section: Advanced & Swadhyay Tools */}
          <div className="space-y-3 pt-4 border-t border-amber-500/20">
            <h3 style={{ color: theme.accentGold }} className="text-xs font-bold uppercase tracking-wider flex items-center gap-2">
              <ShieldCheck className="w-4 h-4" />
              <span>
                {language === 'pb' ? 'ਉੱਨਤ ਤੇ ਸਵਾਧਿਆਏ ਟੂਲਸ' : language === 'en' ? 'Advanced & Swadhyay Tools' : 'उन्नत एवं स्वाध्याय टूल्स'}
              </span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  handleCloseModal();
                  if (onNavigateView) onNavigateView('health-diagnostic');
                  else window.dispatchEvent(new CustomEvent('sahebworld:navigate', { detail: 'health-diagnostic' }));
                }}
                className="py-2.5 px-3 rounded-xl border border-amber-500/30 bg-amber-500/10 hover:bg-amber-500/20 text-amber-900 dark:text-amber-200 text-xs font-bold font-serif transition flex items-center gap-2 cursor-pointer"
              >
                <Activity className="w-4 h-4 text-amber-600 shrink-0" />
                <span>{language === 'pb' ? 'ਐਪ ਸਿਹਤ ਤੇ ਡਾਇਗਨੋਸਟਿਕ' : language === 'en' ? 'App Health Diagnostic' : 'ऐप सेहत एवं डायग्नोस्टिक'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  handleCloseModal();
                  if (onNavigateView) onNavigateView('auto-correct');
                  else window.dispatchEvent(new CustomEvent('sahebworld:navigate', { detail: 'auto-correct' }));
                }}
                className="py-2.5 px-3 rounded-xl border border-amber-500/30 bg-amber-500/10 hover:bg-amber-500/20 text-amber-900 dark:text-amber-200 text-xs font-bold font-serif transition flex items-center gap-2 cursor-pointer"
              >
                <SpellCheck className="w-4 h-4 text-amber-600 shrink-0" />
                <span>{language === 'pb' ? 'ਬਾਣੀ ਸੋਧ ਤੇ ਮਾਨਕੀਕਰਨ' : language === 'en' ? 'Vani Auto-Correct & Harmonization' : 'वाणी वर्तनी शोधन एवं मानकीकरण'}</span>
              </button>
            </div>
          </div>

          {/* Quick Close Settings Button */}
          <button
            onClick={handleCloseModal}
            style={{
              backgroundColor: theme.buttonPrimaryBg,
              color: theme.buttonPrimaryText
            }}
            className="w-full py-2.5 rounded-xl font-bold font-serif text-sm shadow-md hover:opacity-90 transition active:scale-98 cursor-pointer flex items-center justify-center gap-1.5"
          >
            <span>{language === 'pb' ? 'ਬੰਦ ਕਰੋ (Close)' : language === 'en' ? 'Close Settings' : 'सेटिंग्स बंद करें (Close)'}</span>
          </button>
            </>
          )}

          {/* TAB 2: ACCESSIBILITY & VANI (सुगमता एवं वाणी) */}
          {activeTab === 'accessibility' && (
            <div className="space-y-5">
              {/* Keep Screen Awake Toggle */}
              <div
                style={{ backgroundColor: theme.bgSecondary, borderColor: theme.borderOrnament }}
                className="p-4 rounded-2xl border flex items-center justify-between gap-3 shadow-xs"
              >
                <div>
                  <h3 style={{ color: theme.sacredMaroon }} className="text-xs font-bold uppercase tracking-wider flex items-center gap-2">
                    <span>🔆</span>
                    <span>{isPb ? 'ਪਾਠ ਸਮੇਂ ਸਕ੍ਰੀਨ ਚਾਲੂ ਰੱਖੋ (Keep Awake)' : isHi ? 'पाठ के समय स्क्रीन चालू रखें (Keep Awake)' : 'Keep Screen Awake During Path'}</span>
                  </h3>
                  <p className="text-[11px] opacity-80 mt-0.5" style={{ color: theme.textSecondary }}>
                    {isWakeLockHeldByMode7
                      ? (isPb
                          ? 'ਮੋਡ ੭ (ਸਵੈ-ਸਕ੍ਰੋਲ) ਸਰਗਰਮ ਹੋਣ ਕਰਕੇ ਸਕ੍ਰੀਨ ਆਪਣੇ-ਆਪ ਚਾਲੂ ਰੱਖੀ ਗਈ ਹੈ।'
                          : isHi
                          ? 'मोड ७ (स्वतः स्क्रॉल) सक्रिय होने के कारण स्क्रीन स्वतः चालू रखी गई है।'
                          : 'Automatically kept awake while Mode 7 auto-scroll is active.')
                      : (isPb
                          ? 'ਨਿਤਨੇਮ ਜਾਂ ਅਖੰਡ ਪਾਠ ਪੜ੍ਹਦੇ ਸਮੇਂ ਮੋਬਾਈਲ ਦੀ ਸਕ੍ਰੀਨ ਬੰਦ ਨਹੀਂ ਹੋਵੇਗੀ।'
                          : isHi
                          ? 'नितनेम या अखंड पाठ पढ़ते समय मोबाइल की स्क्रीन अपने आप स्लीप मोड में नहीं जाएगी।'
                          : 'Prevents the phone screen from sleeping while reading sacred Nitnem or Akhand Path.')}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    sacredHaptics.lightTap();
                    setKeepScreenAwake(!keepScreenAwake);
                  }}
                  className={`px-4 py-2 rounded-xl text-xs font-bold font-serif transition shadow-xs cursor-pointer shrink-0 ${
                    keepScreenAwake ? 'bg-emerald-600 text-white' : 'bg-stone-300 dark:bg-stone-700 text-stone-700 dark:text-stone-300'
                  }`}
                >
                  {keepScreenAwake ? (isPb ? '✓ ਚਾਲੂ' : isHi ? '✓ चालू (ON)' : '✓ ON') : (isPb ? '✕ ਬੰਦ' : isHi ? '✕ बंद (OFF)' : '✕ OFF')}
                </button>
              </div>

              {/* Show / Hide Bhavarth Meaning, Moolvani, Temple Bell & Focus Line Guide */}
              <div
                style={{ backgroundColor: theme.bgSecondary, borderColor: theme.borderOrnament }}
                className="p-4 rounded-2xl border space-y-3 shadow-xs"
              >
                <h3 style={{ color: theme.sacredMaroon }} className="text-xs font-bold uppercase tracking-wider flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>{isPb ? 'ਪਾਠ ਸਹਾਇਤਾ ਤੇ ਭਗਤੀ ਵਿਕਲਪ' : isHi ? 'पाठ दृश्यता एवं भक्ति विकल्प (Reader Toggles)' : 'Scripture Visibility & Reader Toggles'}</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={toggleShowBhavarthSetting}
                    style={{
                      backgroundColor: showBhavarthSetting ? theme.buttonPrimaryBg : theme.cardBg,
                      borderColor: showBhavarthSetting ? theme.accentGold : theme.cardBorder,
                      color: showBhavarthSetting ? theme.buttonPrimaryText : theme.textPrimary,
                    }}
                    className="p-3 rounded-xl border text-left transition cursor-pointer flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold font-serif truncate">
                        {isPb ? '📖 ਅਰਥ ਦਿਖਾਓ / ਛੁਪਾਓ' : isHi ? '📖 अर्थ दिखाएं / छुपाएं (भावार्थ)' : '📖 Show / Hide Bhavarth Meaning'}
                      </div>
                      <div className="text-[10px] opacity-75 truncate">
                        {showBhavarthSetting ? (isPb ? 'ਅਰਥ ਚਾਲੂ ਹਨ' : isHi ? 'अर्थ व व्याख्या दृश्य' : 'Meaning visible') : (isPb ? 'ਕੇਵਲ ਮੂਲ ਬਾਣੀ' : isHi ? 'अर्थ छुपे हैं (केवल वाणी)' : 'Meaning hidden')}
                      </div>
                    </div>
                    <span className="text-[11px] font-black shrink-0">{showBhavarthSetting ? 'ON' : 'OFF'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={toggleShowMoolvaniSetting}
                    style={{
                      backgroundColor: showMoolvaniSetting ? theme.buttonPrimaryBg : theme.cardBg,
                      borderColor: showMoolvaniSetting ? theme.accentGold : theme.cardBorder,
                      color: showMoolvaniSetting ? theme.buttonPrimaryText : theme.textPrimary,
                    }}
                    className="p-3 rounded-xl border text-left transition cursor-pointer flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold font-serif truncate">
                        {isPb ? '📜 ਮੂਲ ਬਾਣੀ ਦਿਖਾਓ' : isHi ? '📜 मूलवाणी दिखाएं / छुपाएं' : '📜 Show / Hide Moolvani'}
                      </div>
                      <div className="text-[10px] opacity-75 truncate">
                        {showMoolvaniSetting ? (isPb ? 'ਮੂਲ ਦੋਹਾ ਚਾਲੂ' : isHi ? 'स्वाध्याय में मूल दोहा दृश्य' : 'Original verse visible') : (isPb ? 'ਮੂਲ ਬਾਣੀ ਛੁਪੀ' : isHi ? 'मूल दोहा छुपा' : 'Original verse hidden')}
                      </div>
                    </div>
                    <span className="text-[11px] font-black shrink-0">{showMoolvaniSetting ? 'ON' : 'OFF'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={toggleBellEnabledSetting}
                    style={{
                      backgroundColor: bellEnabledSetting ? theme.buttonPrimaryBg : theme.cardBg,
                      borderColor: bellEnabledSetting ? theme.accentGold : theme.cardBorder,
                      color: bellEnabledSetting ? theme.buttonPrimaryText : theme.textPrimary,
                    }}
                    className="p-3 rounded-xl border text-left transition cursor-pointer flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold font-serif truncate">
                        {isPb ? '🔔 ਮੰਦਿਰ ਘੰਟੀ ਨਾਦ' : isHi ? '🔔 मंदिर घंटी ध्वनि' : '🔔 Sacred Temple Bell'}
                      </div>
                      <div className="text-[10px] opacity-75 truncate">
                        {bellEnabledSetting ? (isPb ? 'ਚਰਨ ਪੂਰੇ ਤੇ ਘੰਟੀ' : isHi ? 'चरण पूर्ण होने पर घंटी' : 'Chimes on completion') : (isPb ? 'ਘੰਟੀ ਬੰਦ' : isHi ? 'घंटी मौन' : 'Bell muted')}
                      </div>
                    </div>
                    <span className="text-[11px] font-black shrink-0">{bellEnabledSetting ? 'ON' : 'OFF'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={toggleFocusRulerSetting}
                    style={{
                      backgroundColor: focusRulerSetting ? theme.buttonPrimaryBg : theme.cardBg,
                      borderColor: focusRulerSetting ? theme.accentGold : theme.cardBorder,
                      color: focusRulerSetting ? theme.buttonPrimaryText : theme.textPrimary,
                    }}
                    className="p-3 rounded-xl border text-left transition cursor-pointer flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold font-serif truncate">
                        {isPb ? '🎯 ਪੰਕਤੀ ਗਾਈਡ' : isHi ? '🎯 पठन पंक्ति गाइड' : '🎯 Focus Reading Line Guide'}
                      </div>
                      <div className="text-[10px] opacity-75 truncate">
                        {focusRulerSetting ? (isPb ? 'ਪੰਕਤੀ ਹਾਈਲਾਈਟ ਚਾਲੂ' : isHi ? 'सक्रिय पंक्ति मार्गदर्शक चालू' : 'Line guide active') : (isPb ? 'ਪੰਕਤੀ ਗਾਈਡ ਬੰਦ' : isHi ? 'मार्गदर्शक बंद' : 'Line guide off')}
                      </div>
                    </div>
                    <span className="text-[11px] font-black shrink-0">{focusRulerSetting ? 'ON' : 'OFF'}</span>
                  </button>
                </div>

                {/* Quick Reader & Swadhyay Actions moved cleanly out of scrollable pages */}
                <div className="pt-3 border-t border-amber-500/20 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5" style={{ color: theme.sacredMaroon }}>
                      <Timer className="w-3.5 h-3.5 text-amber-600" />
                      <span>{isPb ? 'ਸਵਾਧਿਆਏ ਸਮਾਂ ਟੀਚਾ' : isHi ? 'स्वाध्याय समय लक्ष्य (Timer)' : 'Swadhyay Study Timer'}</span>
                    </span>
                    <div className="flex flex-wrap items-center gap-1">
                      {[0, 1, 5, 15, 30].map((mins) => (
                        <button
                          key={mins}
                          type="button"
                          onClick={() => handleChangeSwadhyayGoalMins(mins)}
                          style={{
                            backgroundColor: swadhyayGoalMins === mins ? theme.buttonPrimaryBg : theme.cardBg,
                            borderColor: swadhyayGoalMins === mins ? theme.accentGold : theme.cardBorder,
                            color: swadhyayGoalMins === mins ? theme.buttonPrimaryText : theme.textPrimary,
                          }}
                          className="px-2.5 py-1 rounded-lg border text-[11px] font-bold transition cursor-pointer"
                        >
                          {mins === 0 ? (isPb ? 'ਬੰਦ' : isHi ? 'बंद' : 'Off') : `${mins} ${isPb ? 'ਮਿੰ' : isHi ? 'मि.' : 'm'}`}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        sacredHaptics.lightTap();
                        window.dispatchEvent(new CustomEvent('sahebworld_open_glossary_tool'));
                        handleCloseModal();
                      }}
                      style={{ backgroundColor: theme.cardBg, borderColor: theme.cardBorder, color: theme.textPrimary }}
                      className="p-2.5 rounded-xl border text-xs font-bold font-serif flex items-center gap-2 hover:border-amber-500 transition cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                      <span className="truncate">{isPb ? 'ਸ਼ਬਦਾਰਥ' : isHi ? 'शब्दावली' : 'Glossary'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        sacredHaptics.lightTap();
                        window.dispatchEvent(new CustomEvent('sahebworld_copy_current_sakhi'));
                        handleCloseModal();
                      }}
                      style={{ backgroundColor: theme.cardBg, borderColor: theme.cardBorder, color: theme.textPrimary }}
                      className="p-2.5 rounded-xl border text-xs font-bold font-serif flex items-center gap-2 hover:border-amber-500 transition cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                      <span className="truncate">{isPb ? 'ਕਾਪੀ ਪਾਠ' : isHi ? 'कॉपी पाठ/साखी' : 'Copy Verse'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        sacredHaptics.lightTap();
                        window.dispatchEvent(new CustomEvent('sahebworld_reset_today_sakhi'));
                        handleCloseModal();
                      }}
                      style={{ backgroundColor: theme.cardBg, borderColor: theme.cardBorder, color: theme.textPrimary }}
                      className="p-2.5 rounded-xl border text-xs font-bold font-serif flex items-center gap-2 hover:border-amber-500 transition cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                      <span className="truncate">{isPb ? 'ਅੱਜ ਦੀ ਸਾਖੀ' : isHi ? 'आज की साखी' : "Today's Sakhi"}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        sacredHaptics.lightTap();
                        onToggleDhun();
                        window.dispatchEvent(new CustomEvent('sahebworld_toggle_ambient_dhun'));
                      }}
                      style={{
                        backgroundColor: isDhunPlaying ? theme.buttonPrimaryBg : theme.cardBg,
                        borderColor: isDhunPlaying ? theme.accentGold : theme.cardBorder,
                        color: isDhunPlaying ? theme.buttonPrimaryText : theme.textPrimary,
                      }}
                      className="p-2.5 rounded-xl border text-xs font-bold font-serif flex items-center gap-2 hover:border-amber-500 transition cursor-pointer"
                    >
                      <Music className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                      <span className="truncate">{isPb ? 'ਪਿਛੋਕੜ ਧੁਨ' : isHi ? 'पृष्ठभूमि धुन' : 'Ambient Dhun'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        sacredHaptics.lightTap();
                        setZenModeActive(true);
                        try {
                          localStorage.setItem('sahebworld_zen_mode', 'true');
                          window.dispatchEvent(new CustomEvent('sahebworld_toggle_zen_mode', { detail: { active: true } }));
                        } catch {}
                        handleCloseModal();
                      }}
                      style={{ backgroundColor: theme.cardBg, borderColor: theme.cardBorder, color: theme.textPrimary }}
                      className="p-2.5 rounded-xl border text-xs font-bold font-serif flex items-center gap-2 hover:border-amber-500 transition cursor-pointer col-span-2 sm:col-span-2"
                    >
                      <Maximize2 className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                      <span className="truncate">{isPb ? 'ਜ਼ੇਨ ਇਕਾਗਰਤਾ ਮੋਡ' : isHi ? 'ज़ेन एकाग्रता (Zen Focus)' : 'Zen Focus Mode'}</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Unified Font Size & Elderly Support */}
              <div
                style={{ backgroundColor: theme.bgSecondary, borderColor: theme.borderOrnament }}
                className="p-4 rounded-2xl border space-y-3.5 shadow-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 style={{ color: theme.sacredMaroon }} className="text-xs font-bold uppercase tracking-wider flex items-center gap-2">
                    <Type className="w-4 h-4 text-amber-600 shrink-0" />
                    <span>{t.fontSizeTitle || 'अक्षर आकार (Font Size)'}</span>
                  </h3>
                  <span
                    style={{ backgroundColor: theme.buttonPrimaryBg, color: theme.buttonPrimaryText }}
                    className="text-[11px] font-black px-2.5 py-0.5 rounded-full"
                  >
                    {FONT_SIZE_PRESETS[currentFontIndex]?.label || 'A+'} ({FONT_SIZE_PRESETS[currentFontIndex]?.sub})
                  </span>
                </div>

                <input
                  type="range"
                  min={0}
                  max={FONT_SIZE_PRESETS.length - 1}
                  step={1}
                  value={currentFontIndex}
                  onChange={(e) => {
                    const idx = parseInt(e.target.value, 10);
                    const preset = FONT_SIZE_PRESETS[idx];
                    if (preset) setFontSize(preset.id);
                  }}
                  className="w-full accent-amber-600 cursor-pointer h-2 bg-amber-200/40 dark:bg-amber-900/40 rounded-lg"
                />

                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                  {FONT_SIZE_PRESETS.map((fObj) => {
                    const isSelected = fontSize === fObj.id;
                    return (
                      <button
                        key={fObj.id}
                        type="button"
                        onClick={() => {
                          sacredHaptics.lightTap();
                          setFontSize(fObj.id);
                        }}
                        style={{
                          backgroundColor: isSelected ? theme.buttonPrimaryBg : theme.cardBg,
                          borderColor: isSelected ? theme.accentGold : theme.cardBorder,
                          color: isSelected ? theme.buttonPrimaryText : theme.textPrimary,
                        }}
                        className={`py-2 px-2 rounded-xl border text-xs font-bold transition cursor-pointer flex flex-col items-center justify-center ${
                          isSelected ? 'shadow-md ring-1 ring-amber-400' : 'hover:opacity-90'
                        }`}
                      >
                        <span>{fObj.label}</span>
                        <span className="text-[9px] opacity-75 font-normal">{fObj.sub}</span>
                      </button>
                    );
                  })}
                </div>

                <p className="text-[11px] text-center opacity-75 italic" style={{ color: theme.textSecondary }}>
                  {isPb
                    ? 'ਇਹ ਸੈਟਿੰਗ ਸਾਰੇ ਸਵਾਧਿਆਏ, ਗੁਟਕਾ ਅਤੇ ਗ੍ਰੰਥ ਪਾਠਾਂ ‘ਤੇ ਲਾਗੂ ਹੋਵੇਗੀ।'
                    : isHi
                    ? 'यह सेटिंग समस्त स्वाध्याय, गुटका एवं ग्रंथ पाठों पर समान रूप से लागू होगी।'
                    : 'Applies consistently across all Swadhyay, Nitnem Gutka, and Granth readers.'}
                </p>
              </div>

              {/* Sacred Font Style Selector: 7 Traditional & Modern Script Styles */}
              <div
                style={{ backgroundColor: theme.bgSecondary, borderColor: theme.borderOrnament }}
                className="p-4 rounded-2xl border space-y-3.5 shadow-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 style={{ color: theme.sacredMaroon }} className="text-xs font-bold uppercase tracking-wider flex items-center gap-2">
                    <Type className="w-4 h-4 text-amber-600 shrink-0" />
                    <span>{isPb ? 'ਲਿਪੀ ਤੇ ਫੌਂਟ ਸ਼ੈਲੀ (7 Font Styles)' : isHi ? 'लिपि एवं फॉन्ट शैली (7 Font Styles)' : 'Script & Font Style (7 Options)'}</span>
                  </h3>
                  <span
                    style={{ backgroundColor: theme.buttonPrimaryBg, color: theme.buttonPrimaryText }}
                    className="text-[11px] font-black px-2.5 py-0.5 rounded-full"
                  >
                    {getFontStyleOption(fontStyle).icon} {getFontStyleOption(fontStyle).label[isPb ? 'pb' : isHi ? 'hi' : 'en']}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {FONT_STYLE_OPTIONS.map((f) => {
                    const isSelected = fontStyle === f.id;
                    const langKey = isPb ? 'pb' : isHi ? 'hi' : 'en';
                    return (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => {
                          sacredHaptics.lightTap();
                          setFontStyle(f.id);
                        }}
                        style={{
                          backgroundColor: isSelected ? theme.buttonPrimaryBg : theme.cardBg,
                          borderColor: isSelected ? theme.accentGold : theme.cardBorder,
                          color: isSelected ? theme.buttonPrimaryText : theme.textPrimary,
                        }}
                        className={`p-3 rounded-xl border text-left transition cursor-pointer flex flex-col justify-between gap-1 ${
                          isSelected ? 'shadow-md ring-2 ring-amber-400' : 'hover:opacity-90'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1.5">
                          <span className="font-bold text-xs flex items-center gap-1">
                            <span>{f.icon}</span>
                            <span>{f.label[langKey]}</span>
                          </span>
                          {isSelected && <span className="text-[10px] font-black">✓</span>}
                        </div>
                        <span className="text-[10px] opacity-75">{f.sub[langKey]}</span>
                        <span className={`text-sm mt-1 font-bold ${f.previewClass}`}>{f.sample[langKey]}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Line Spacing (1x to 2x) */}
              <div className="space-y-2.5">
                <h3 style={{ color: theme.accentGold }} className="text-xs font-bold uppercase tracking-wider flex items-center gap-2">
                  <Sliders className="w-4 h-4" />
                  <span>{t.lineSpacingTitle || 'Line Spacing'}</span>
                </h3>
                <ul className="list-none m-0 p-0 grid grid-cols-5 gap-1.5">
                  {LINE_HEIGHT_PRESETS.map((preset) => {
                    const isSelected =
                      lineHeight === preset.id ||
                      (preset.id === '1x' && lineHeight === 'small') ||
                      (preset.id === '1.5x' && lineHeight === 'medium') ||
                      (preset.id === '2x' && lineHeight === 'large');
                    return (
                      <li key={preset.id} className="list-none">
                        <button
                          type="button"
                          onClick={() => setLineHeight(preset.id)}
                          style={{
                            backgroundColor: isSelected ? theme.accentGoldLight : theme.bgSecondary,
                            borderColor: isSelected ? theme.accentGold : theme.cardBorder,
                            color: isSelected ? theme.sacredMaroon : theme.textPrimary,
                          }}
                          className="w-full py-2.5 px-1.5 rounded-xl border text-xs font-mono font-bold transition text-center cursor-pointer"
                        >
                          {preset.label}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>

              {/* Content Width */}
              <div className="space-y-2.5">
                <h3 style={{ color: theme.accentGold }} className="text-xs font-bold uppercase tracking-wider flex items-center gap-2">
                  <Sliders className="w-4 h-4" />
                  <span>{t.widthModeTitle || 'Content Width'}</span>
                </h3>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { mode: 'narrow' as const, label: t.widthNarrow || 'Narrow' },
                    { mode: 'medium' as const, label: t.widthMedium || 'Medium' },
                    { mode: 'wide' as const, label: t.widthWide || 'Wide' },
                  ].map((m) => (
                    <button
                      key={m.mode}
                      type="button"
                      onClick={() => setWidthMode(m.mode)}
                      style={{
                        backgroundColor: widthMode === m.mode ? theme.accentGoldLight : theme.bgSecondary,
                        borderColor: widthMode === m.mode ? theme.accentGold : theme.cardBorder,
                        color: widthMode === m.mode ? theme.sacredMaroon : theme.textPrimary,
                      }}
                      className="py-2.5 px-3 rounded-xl border text-xs font-semibold transition text-center cursor-pointer"
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Voice Recitation Speed & Pitch Settings */}
              <div
                style={{ backgroundColor: theme.bgSecondary, borderColor: theme.borderOrnament }}
                className="p-4 rounded-2xl border space-y-4 shadow-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 style={{ color: theme.sacredMaroon }} className="text-xs font-bold uppercase tracking-wider flex items-center gap-2 min-w-0 flex-1">
                    <SpeechVolumeIcon className="w-4 h-4 text-amber-600 shrink-0" />
                    <span>
                      {isPb
                        ? 'ਵਾਕ ਪਾਠ ਆਵਾਜ਼ ਸੈਟਿੰਗਾਂ (Speech Vani)'
                        : isHi
                        ? 'वाणी वाचन स्वर सेटिंग्स (Speech & Vani)'
                        : 'Voice Recitation Settings (Speed & Pitch)'}
                    </span>
                  </h3>

                  <button
                    type="button"
                    onClick={handleTestVoiceRecitation}
                    style={{
                      backgroundColor: isVoiceTesting ? theme.sacredMaroon : theme.buttonPrimaryBg,
                      color: theme.buttonPrimaryText,
                    }}
                    className="px-3 py-1.5 rounded-lg text-xs font-bold transition shadow-xs flex items-center gap-1.5 cursor-pointer hover:opacity-90 active:scale-95 shrink-0"
                  >
                    {isVoiceTesting ? <Square className="w-3.5 h-3.5 animate-pulse" /> : <Play className="w-3.5 h-3.5" />}
                    <span>
                      {isVoiceTesting
                        ? (isPb ? 'ਵਾਣੀ ਰੋਕੋ' : isHi ? 'रोकें' : 'Stop')
                        : (isPb ? 'ਬਾਣੀ ਟੈਸਟ ਸੁਣੋ' : isHi ? 'वाणी परीक्षण सुनें' : 'Test Voice')}
                    </span>
                  </button>
                </div>

                {/* Quick Rate Chips */}
                <div className="grid grid-cols-4 gap-2">
                  {[0.75, 1.0, 1.25, 1.5].map((rate) => {
                    const isSelected = Math.abs(speechRate - rate) < 0.03;
                    return (
                      <button
                        key={rate}
                        type="button"
                        onClick={() => handleSpeechRateChange(rate)}
                        style={{
                          backgroundColor: isSelected ? theme.buttonPrimaryBg : theme.cardBg,
                          borderColor: isSelected ? theme.accentGold : theme.cardBorder,
                          color: isSelected ? theme.buttonPrimaryText : theme.textPrimary,
                        }}
                        className="py-1.5 rounded-xl border text-xs font-mono font-bold transition cursor-pointer"
                      >
                        {rate}x
                      </button>
                    );
                  })}
                </div>

                {/* Voice Speed (Rate) Fine Slider */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span style={{ color: theme.textPrimary }} className="flex items-center gap-1">
                      <span>{isPb ? 'ਗਤੀ (Speed / Rate):' : isHi ? 'वाणी गति (Rate):' : 'Voice Speed:'}</span>
                      <span className="font-mono text-amber-600 dark:text-amber-400">{speechRate.toFixed(2)}x</span>
                    </span>
                    <span className="text-[10px] opacity-70 font-mono" style={{ color: theme.textSecondary }}>
                      {speechRate <= 0.8
                        ? (isPb ? 'ਸ਼ਾਂਤ (ਧੀਮੀ)' : isHi ? 'शांत / धीमी' : 'Slow')
                        : speechRate >= 1.2
                        ? (isPb ? 'ਤੇਜ਼' : isHi ? 'शीघ्र' : 'Fast')
                        : (isPb ? 'ਸਾਧਾਰਣ' : isHi ? 'सामान्य' : 'Normal')}
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0.6"
                    max="1.5"
                    step="0.05"
                    value={speechRate}
                    onChange={(e) => handleSpeechRateChange(parseFloat(e.target.value))}
                    className="w-full accent-amber-600 cursor-pointer h-2 bg-amber-200/40 dark:bg-amber-900/40 rounded-lg"
                  />
                </div>

                {/* Voice Pitch Control */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span style={{ color: theme.textPrimary }} className="flex items-center gap-1">
                      <span>{isPb ? 'ਸੁਰ (Pitch):' : isHi ? 'वाणी स्वर (Pitch):' : 'Voice Pitch:'}</span>
                      <span className="font-mono text-amber-600 dark:text-amber-400">{speechPitch.toFixed(2)}</span>
                    </span>
                    <span className="text-[10px] opacity-70 font-mono" style={{ color: theme.textSecondary }}>
                      {speechPitch <= 0.8
                        ? (isPb ? 'ਗੰਭੀਰ' : isHi ? 'गंभीर' : 'Deep')
                        : speechPitch >= 1.2
                        ? (isPb ? 'ਸੁਕੋਮਲ' : isHi ? 'सुकोमल' : 'High')
                        : (isPb ? 'ਸੁਭਾਵਿਕ' : isHi ? 'स्वाभाविक' : 'Natural')}
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0.5"
                    max="1.5"
                    step="0.05"
                    value={speechPitch}
                    onChange={(e) => handleSpeechPitchChange(parseFloat(e.target.value))}
                    className="w-full accent-amber-600 cursor-pointer h-2 bg-amber-200/40 dark:bg-amber-900/40 rounded-lg"
                  />
                </div>

                {/* Global Audio Mute Toggle */}
                <div className="pt-2 border-t flex items-center justify-between gap-2" style={{ borderColor: theme.cardBorder }}>
                  <span style={{ color: theme.textPrimary }} className="text-xs font-bold flex items-center gap-1.5">
                    {isMuted ? <VolumeX className="w-4 h-4 text-red-500" /> : <Volume2 className="w-4 h-4 text-amber-600" />}
                    <span>{isPb ? 'ਸਮੁੱਚੀ ਆਵਾਜ਼ ਮਿਊਟ ਕਰੋ' : isHi ? 'समस्त पठन ध्वनि म्यूट करें' : 'Mute Global Audio'}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      sacredHaptics.lightTap();
                      setIsMuted(!isMuted);
                    }}
                    className={`px-3 py-1 rounded-xl text-xs font-bold border transition cursor-pointer ${
                      isMuted
                        ? 'bg-red-600 text-white border-red-600'
                        : 'bg-black/5 dark:bg-white/10 border-amber-500/30'
                    }`}
                  >
                    {isMuted ? (isPb ? 'ਮਿਊਟ (ON)' : isHi ? 'म्यूट (ON)' : 'Muted') : (isPb ? 'ਚਾਲੂ (Sound)' : isHi ? 'ध्वनि सक्रिय' : 'Active')}
                  </button>
                </div>
              </div>

              {/* Reset to Default Settings Button & Confirmation */}
              <div className="pt-2">
                {!showResetConfirm ? (
                  <button
                    type="button"
                    onClick={() => setShowResetConfirm(true)}
                    className="w-full min-h-[40px] py-2 px-3 rounded-xl border border-red-500/40 bg-red-500/10 hover:bg-red-500/20 text-red-900 dark:text-red-200 text-xs font-bold font-serif transition cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-red-600" />
                    <span>{isPb ? 'ਡਿਫਾਲਟ ਸੈਟਿੰਗਜ਼ ਤੇ ਰੀਸੈਟ ਕਰੋ' : isHi ? 'डिफ़ॉल्ट सेटिंग्स पर रीसेट करें (Reset to Default)' : 'Reset to Default Settings'}</span>
                  </button>
                ) : (
                  <div className="p-3 rounded-2xl border border-red-500/60 bg-red-500/15 space-y-2 text-center">
                    <p className="text-xs font-serif font-bold text-red-900 dark:text-red-200">
                      {isPb ? 'ਕੀ ਤੁਸੀਂ ਸੈਟਿੰਗਜ਼ ਡਿਫਾਲਟ (ਭੋਜਪੱਤਰ ਤੇ ਸਟੈਂਡਰਡ ਫੋਂট) ਤੇ ਰੀਸੈਟ ਕਰਨਾ ਚਾਹੁੰਦੇ ਹੋ?' : isHi ? 'क्या आप डिफ़ॉल्ट सेटिंग्स (Classic Bhojpatra थीम व Standard A+ फोंट) पर रीसेट करना चाहते हैं?' : 'Reset to default settings (keeps your saved scripture data)?'}
                    </p>
                    <div className="flex items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={handleResetToDefault}
                        className="px-3 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold font-serif cursor-pointer"
                      >
                        {isPb ? 'ਹਾਂ, ਰੀਸੈਟ ਕਰੋ' : isHi ? 'हाँ, रीसेट करें' : 'Yes, Reset'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowResetConfirm(false)}
                        className="px-3 py-1.5 rounded-xl border border-stone-400/50 text-xs font-bold font-serif cursor-pointer"
                      >
                        {isPb ? 'ਰੱਦ ਕਰੋ' : isHi ? 'रद्द करें' : 'Cancel'}
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={handleCloseModal}
                style={{ backgroundColor: theme.buttonPrimaryBg, color: theme.buttonPrimaryText }}
                className="w-full py-2.5 rounded-xl font-bold font-serif text-sm shadow-md hover:opacity-90 transition cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Check className="w-4 h-4" />
                <span>{isPb ? 'ਸੈਟਿੰਗਜ਼ ਸੁਰੱਖਿਅਤ ਕਰੋ' : isHi ? 'सेटिंग्स सहेजें एवं बंद करें' : 'Save & Close'}</span>
              </button>
            </div>
          )}

          {/* TAB 3: ADVANCED READING SUITE & HISTORY (उन्नत पाठ साधन व इतिहास) */}
          {activeTab === 'reading' && (
            <div className="space-y-5">
              {/* Sub-tab Switcher: Controls vs Reading History vs Highlights */}
              <div
                className="flex items-center p-1 rounded-2xl border gap-1"
                style={{ backgroundColor: theme.bgSecondary, borderColor: theme.cardBorder }}
              >
                <button
                  type="button"
                  onClick={() => {
                    sacredHaptics.lightTap();
                    setSuiteSubTab('controls');
                  }}
                  style={{
                    backgroundColor: suiteSubTab === 'controls' ? theme.cardBg : 'transparent',
                    borderColor: suiteSubTab === 'controls' ? theme.accentGold : 'transparent',
                    color: suiteSubTab === 'controls' ? theme.sacredMaroon : theme.textMuted,
                  }}
                  className="flex-1 py-1.5 px-2 rounded-xl border font-serif font-bold text-xs transition flex items-center justify-center gap-1 cursor-pointer shadow-2xs min-w-0"
                >
                  <Sliders className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{isHi ? 'पठन साधन' : isPb ? 'ਪਠਨ ਸਾਧਨ' : 'Controls'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    sacredHaptics.lightTap();
                    setSuiteSubTab('history');
                  }}
                  style={{
                    backgroundColor: suiteSubTab === 'history' ? theme.cardBg : 'transparent',
                    borderColor: suiteSubTab === 'history' ? theme.accentGold : 'transparent',
                    color: suiteSubTab === 'history' ? theme.sacredMaroon : theme.textMuted,
                  }}
                  className="flex-1 py-1.5 px-2 rounded-xl border font-serif font-bold text-xs transition flex items-center justify-center gap-1 cursor-pointer shadow-2xs min-w-0"
                >
                  <History className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{isHi ? 'इतिहास' : isPb ? 'ਇਤਿਹਾਸ' : 'History'}</span>
                  {historyItems.length > 0 && (
                    <span className="w-4 h-4 rounded-full bg-[#8B2500] text-white text-[9px] font-mono flex items-center justify-center font-bold shrink-0">
                      {historyItems.length}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    sacredHaptics.lightTap();
                    setSavedHighlights(userHighlightService.getUnifiedHighlights());
                    setSuiteSubTab('highlights');
                  }}
                  style={{
                    backgroundColor: suiteSubTab === 'highlights' ? theme.cardBg : 'transparent',
                    borderColor: suiteSubTab === 'highlights' ? theme.accentGold : 'transparent',
                    color: suiteSubTab === 'highlights' ? theme.sacredMaroon : theme.textMuted,
                  }}
                  className="flex-1 py-1.5 px-2 rounded-xl border font-serif font-bold text-xs transition flex items-center justify-center gap-1 cursor-pointer shadow-2xs min-w-0"
                >
                  <Highlighter className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{isHi ? 'हाइलाइट्स' : isPb ? 'ਹਾਈਲਾਈਟਸ' : 'Highlights'}</span>
                  {savedHighlights.length > 0 && (
                    <span className="w-4 h-4 rounded-full bg-amber-600 text-white text-[9px] font-mono flex items-center justify-center font-bold shrink-0">
                      {savedHighlights.length}
                    </span>
                  )}
                </button>
              </div>

              {suiteSubTab === 'controls' ? (
                <div className="space-y-5">
                  {currentReadingTitle && (
                    <div
                      style={{ backgroundColor: theme.accentGoldLight, borderColor: theme.accentGold }}
                      className="p-3 rounded-2xl border flex items-center justify-between gap-2 text-xs font-serif"
                    >
                      <div className="min-w-0">
                        <span style={{ color: theme.sacredMaroon }} className="font-bold block truncate">
                          📖 {currentReadingTitle}
                        </span>
                        <span style={{ color: theme.textSecondary }} className="text-[11px]">
                          {currentReadingProgress}% • ~{calculatedRemainingMins} {isHi ? 'मिनट शेष' : isPb ? 'ਮਿੰਟ ਬਾਕੀ' : 'min left'} ({readingWpm} WPM)
                        </span>
                      </div>
                    </div>
                  )}

                  {/* 9 Sacred Reading Modes */}
                  <div className="p-3.5 rounded-2xl bg-amber-500/10 dark:bg-amber-950/30 border-2 border-amber-500/30 space-y-3">
                    <div className="flex items-center justify-between border-b border-amber-500/20 pb-2 gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-base shrink-0">🔱</span>
                        <h4 className="font-serif font-black text-xs sm:text-sm text-amber-950 dark:text-amber-200 truncate">
                          {isPb ? '੯ ਪਾਵਨ ਪਾਠ ਮੋਡ' : isHi ? '९ प्रकार के पावन पाठ मोड' : '9 Sacred Reading Modes'}
                        </h4>
                      </div>
                      <span className="px-2 py-0.5 rounded-full bg-[#8B2500] text-white text-[10px] font-bold font-mono shrink-0">
                        9 MODES
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {[
                        {
                          id: 'scroll',
                          icon: '📜',
                          titleHi: '१. निरंतर स्क्रॉल मोड',
                          titlePb: '੧. ਨਿਰੰਤਰ ਸਕ੍ਰੋਲ ਮੋਡ',
                          titleEn: '1. Continuous Scroll',
                          descHi: 'अखंड ऊर्ध्वाधर स्क्रॉल प्रवाह',
                          descPb: 'ਅਖੰਡ ਸਕ੍ਰੋਲ ਪ੍ਰਵਾਹ',
                          descEn: 'Smooth vertical flow',
                          active: activeReadingMode === 'scroll',
                          action: () => handleSelectReadingMode('scroll'),
                        },
                        {
                          id: 'flip',
                          icon: '📖',
                          titleHi: '२. ३D पोथी पन्ना मोड',
                          titlePb: '੨. ੩D ਪੋਥੀ ਪੰਨਾ ਮੋਡ',
                          titleEn: '2. 3D Pothi Page Flip',
                          descHi: 'हस्तलिखित पोथी पन्ना पलटने का अनुभव',
                          descPb: 'ਹਸਤਲਿਖਤ ਪੋਥੀ ਪੰਨਾ ਪਲਟਣ ਦਾ ਅਨੁਭਵ',
                          descEn: 'Traditional page-turn view',
                          active: readingFramework === 'flip',
                          action: () => handleSelectReadingMode('flip'),
                        },
                        {
                          id: 'parallel',
                          icon: '📊',
                          titleHi: '३. समानांतर तुलना मोड',
                          titlePb: '੩. ਸਮਾਨਾਂਤਰ ਤੁਲਨਾ ਮੋਡ',
                          titleEn: '3. Parallel Bilingual',
                          descHi: 'मूल वाणी व भावार्थ साथ-साथ',
                          descPb: 'ਮੂਲ ਬਾਣੀ ਤੇ ਅਰਥ ਨਾਲ-ਨਾਲ',
                          descEn: 'Original & meaning side-by-side',
                          active: readingFramework === 'parallel',
                          action: () => handleSelectReadingMode('parallel'),
                        },
                        {
                          id: 'zen',
                          icon: '🧘',
                          titleHi: '४. ज़ेन एकाग्रता मोड',
                          titlePb: '੪. ਜੇਨ ਇਕਾਗਰਤਾ ਮੋਡ',
                          titleEn: '4. Zen Focus Mode',
                          descHi: 'बिना रुकावट केवल वाणी पर ध्यान',
                          descPb: 'ਬਿਨਾ ਰੁਕਾਵਟ ਕੇਵਲ ਬਾਣੀ ਉੱਤੇ ਧਿਆਨ',
                          descEn: 'Distraction-free reading',
                          active: zenModeActive,
                          action: () => handleSelectReadingMode('zen'),
                        },
                        {
                          id: 'larivaar',
                          icon: '🪷',
                          titleHi: '५. लारीवार अखंड पाठ',
                          titlePb: '੫. ਲਾਰੀਵਾਰ ਅਖੰਡ ਮੋਡ',
                          titleEn: '5. Larivaar Akhand',
                          descHi: 'पारंपरिक निरंतर अखंड पाठ',
                          descPb: 'ਰਵਾਇਤੀ ਅਖੰਡ ਪਾਠ',
                          descEn: 'Traditional continuous script',
                          active: larivaarModeActive,
                          action: () => handleSelectReadingMode('larivaar'),
                        },
                        {
                          id: 'visraam',
                          icon: '🎯',
                          titleHi: '६. विश्राम हाइलाइट',
                          titlePb: '੬. ਵਿਸ਼ਰਾਮ ਹਾਈਲਾਈਟ',
                          titleEn: '6. Visraam Highlight',
                          descHi: 'शुद्ध उच्चारण हेतु विश्राम चिह्न',
                          descPb: 'ਸ਼ੁੱਧ ਉੱਚਾਰਣ ਹੇਤੂ ਵਿਸ਼ਰਾਮ',
                          descEn: 'Pronunciation pause cues',
                          active: visraamModeActive,
                          action: () => handleSelectReadingMode('visraam'),
                        },
                        {
                          id: 'autoplay',
                          icon: '⚡',
                          titleHi: '७. स्वतः स्क्रॉल व श्वास',
                          titlePb: '੭. ਸਵੈ-ਸਕ੍ਰੋਲ ਤੇ ਸੁਆਸ',
                          titleEn: '7. Auto-Scroll & Breath',
                          descHi: '0.2x–5x स्क्रॉल व श्वास चक्र',
                          descPb: '0.2x–5x ਸਕ੍ਰੋਲ ਤੇ ਸੁਆਸ ਚੱਕਰ',
                          descEn: '0.2x–5x scroll & breath',
                          active: activeReadingMode === 'autoplay',
                          action: () => handleSelectReadingMode('autoplay'),
                        },
                        {
                          id: 'swadhyay',
                          icon: '📚',
                          titleHi: '८. ११-चरणीय स्वाध्याय',
                          titlePb: '੮. ੧੧-ਚਰਣ ਸਵਾਧਿਆਇ',
                          titleEn: '8. 11-Step Swadhyay',
                          descHi: '११ चरणों में क्रमबद्ध चिंतन',
                          descPb: '੧੧ ਚਰਣਾਂ ਵਿਚ ਗੂੜ੍ਹ ਅਧਿਐਨ',
                          descEn: '11-stage deep structured study',
                          active: false,
                          action: () => handleSelectReadingMode('swadhyay'),
                        },
                        {
                          id: 'akhand-path',
                          icon: '🔱',
                          titleHi: '९. अखंड पाठ मोड',
                          titlePb: '੯. ਅਖੰਡ ਪਾਠ ਮੋਡ',
                          titleEn: '9. Akhand Sakhi Path',
                          descHi: 'अविराम साखी पाठ',
                          descPb: 'ਨਿਰੰਤਰ ਸਾਖੀ ਪਾਠ',
                          descEn: 'Unbroken Sakhi recitation',
                          active: false,
                          action: () => handleSelectReadingMode('akhand-path'),
                        },
                      ].map((mode) => (
                        <button
                          key={mode.id}
                          type="button"
                          onClick={mode.action}
                          className={`p-2.5 rounded-2xl border text-left transition-all cursor-pointer flex items-start gap-2 ${
                            mode.active
                              ? 'bg-[#8B2500] text-white border-amber-600 shadow-md ring-1 ring-amber-400/50'
                              : 'bg-white dark:bg-zinc-800 border-gray-200 dark:border-zinc-700 text-gray-800 dark:text-gray-200 hover:border-amber-400'
                          }`}
                        >
                          <span className="text-xl shrink-0 leading-none pt-0.5">{mode.icon}</span>
                          <div className="min-w-0 flex-1">
                            <span className="font-serif font-black text-xs block leading-snug">
                              {isPb ? mode.titlePb : isHi ? mode.titleHi : mode.titleEn}
                            </span>
                            <span className={`text-[10px] font-serif block mt-0.5 truncate ${mode.active ? 'text-amber-100' : 'text-gray-500 dark:text-gray-400'}`}>
                              {isPb ? mode.descPb : isHi ? mode.descHi : mode.descEn}
                            </span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Unified 3D Page-Flip Mode, Flip Sound & Quick Typography */}
                  <div
                    className="p-3.5 rounded-2xl border space-y-3"
                    style={{ backgroundColor: theme.bgSecondary, borderColor: theme.borderOrnament }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h4 style={{ color: theme.sacredMaroon }} className="font-serif font-bold text-xs uppercase tracking-wider flex items-center gap-1.5">
                        <BookOpen className="w-4 h-4 text-amber-600 shrink-0" />
                        <span>{isPb ? '੩D ਪੰਨਾ ਪਲਟਣ ਤੇ ਫੌਂਟ ਕੰਟਰੋਲ' : isHi ? '३D पन्ना पलट, ध्वनि एवं अक्षर नियंत्रण' : '3D Page-Flip, Sound & Typography'}</span>
                      </h4>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => handleSelectReadingMode(readingFramework === 'flip' ? 'scroll' : 'flip')}
                        className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs font-serif font-bold flex items-center justify-between gap-2 transition cursor-pointer ${
                          readingFramework === 'flip'
                            ? 'bg-[#8B2500] text-white border-amber-600 shadow-sm'
                            : 'bg-white dark:bg-zinc-800 text-stone-800 dark:text-stone-200 border-stone-200 dark:border-zinc-700'
                        }`}
                      >
                        <span className="truncate">
                          {isPb ? '📖 ੩D ਪੋਥੀ ਪੰਨਾ ਮੋਡ' : isHi ? '📖 ३D पोथी पन्ना मोड' : '📖 3D Page-Flip Mode'}
                        </span>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-black/15">
                          {readingFramework === 'flip' ? (isHi ? 'चालू' : isPb ? 'ਚਾਲੂ' : 'ON') : (isHi ? 'बंद' : isPb ? 'ਬੰਦ' : 'OFF')}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={handleToggleFlipSound}
                        className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs font-serif font-bold flex items-center justify-between gap-2 transition cursor-pointer ${
                          flipSoundEnabled
                            ? 'bg-emerald-700 text-white border-emerald-600 shadow-sm'
                            : 'bg-white dark:bg-zinc-800 text-stone-800 dark:text-stone-200 border-stone-200 dark:border-zinc-700'
                        }`}
                      >
                        <span className="truncate">
                          {isPb ? '🔊 ਪੰਨਾ ਪਲਟਣ ਦੀ ਆਵਾਜ਼' : isHi ? '🔊 पन्ना पलटने की ध्वनि' : '🔊 Page-Flip Sound'}
                        </span>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-black/15">
                          {flipSoundEnabled ? (isHi ? 'चालू' : isPb ? 'ਚਾਲੂ' : 'ON') : (isHi ? 'बंद' : isPb ? 'ਬੰਦ' : 'OFF')}
                        </span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                      <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-white/70 dark:bg-zinc-900/60 border border-amber-500/20">
                        <span className="text-[11px] font-serif font-bold truncate" style={{ color: theme.textPrimary }}>
                          {isPb ? 'ਅੱਖਰ ਆਕਾਰ' : isHi ? 'अक्षर आकार' : 'Font Size'}
                        </span>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              const nextIdx = Math.max(0, currentFontIndex - 1);
                              const preset = FONT_SIZE_PRESETS[nextIdx];
                              if (preset) setFontSize(preset.id);
                            }}
                            className="min-w-[36px] min-h-[36px] rounded-lg border border-amber-500/30 bg-amber-500/10 font-black text-xs cursor-pointer"
                            aria-label="Decrease font size"
                          >
                            A-
                          </button>
                          <span className="text-[11px] font-mono font-bold px-1.5 min-w-[42px] text-center">
                            {FONT_SIZE_PRESETS[currentFontIndex]?.label || 'A'}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              const nextIdx = Math.min(FONT_SIZE_PRESETS.length - 1, currentFontIndex + 1);
                              const preset = FONT_SIZE_PRESETS[nextIdx];
                              if (preset) setFontSize(preset.id);
                            }}
                            className="min-w-[36px] min-h-[36px] rounded-lg border border-amber-500/30 bg-amber-500/10 font-black text-xs cursor-pointer"
                            aria-label="Increase font size"
                          >
                            A+
                          </button>
                        </div>
                      </div>

                      <div className="sm:col-span-2 flex flex-col gap-2 p-2.5 rounded-xl bg-white/70 dark:bg-zinc-900/60 border border-amber-500/20">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-serif font-bold truncate" style={{ color: theme.textPrimary }}>
                            {isPb ? 'ਲਾਈਨ ਦੂਰੀ (पंक्ति दूरी)' : isHi ? 'पंक्ति दूरी (Line Spacing)' : 'Line Spacing'}
                          </span>
                          <span className="text-[11px] font-mono font-black text-[#8B2500] dark:text-amber-300 px-1.5 py-0.5 rounded bg-amber-500/15">
                            {lineHeight === 'small' ? '1x' : lineHeight === 'medium' ? '1.5x' : lineHeight === 'large' ? '2x' : lineHeight}
                          </span>
                        </div>
                        <ul className="list-none m-0 p-0 grid grid-cols-5 gap-1.5">
                          {LINE_HEIGHT_PRESETS.map((preset) => {
                            const isSelected =
                              lineHeight === preset.id ||
                              (preset.id === '1x' && lineHeight === 'small') ||
                              (preset.id === '1.5x' && lineHeight === 'medium') ||
                              (preset.id === '2x' && lineHeight === 'large');
                            return (
                              <li key={preset.id} className="list-none">
                                <button
                                  type="button"
                                  onClick={() => {
                                    sacredHaptics.lightTap();
                                    setLineHeight(preset.id);
                                  }}
                                  className={`w-full min-h-[36px] px-1 rounded-lg text-[11px] font-mono font-black border transition cursor-pointer ${
                                    isSelected
                                      ? 'bg-[#8B2500] text-white border-[#8B2500] shadow-xs'
                                      : 'bg-white dark:bg-zinc-800 text-stone-800 dark:text-stone-200 border-amber-500/25 hover:border-amber-500/60'
                                  }`}
                                >
                                  {preset.label}
                                </button>
                              </li>
                            );
                          })}
                        </ul>
                        <p
                          style={{
                            color: theme.textSecondary,
                            lineHeight: resolveLineHeightNumeric(lineHeight),
                          }}
                          className="text-xs font-serif pt-1 border-t border-amber-500/15 text-center whitespace-pre-line transition-all"
                        >
                          {isPb
                            ? 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਸੁਖਦਾਈ।\nਸਤਯਨਾਮ ਸਿਮਰੋ ਮਨ ਲਾਈ॥'
                            : isHi
                            ? 'सतगुरु कबीर साहेब सुखदाई।\nसत्यनाम सुमिरो मन लाई॥'
                            : 'Satguru Kabir Saheb Sukhdayi.\nSatyanaam Simaro Man Layi.'}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Auto-Scroll Speed Selector */}
                  <div className="p-3.5 rounded-2xl border space-y-2.5" style={{ backgroundColor: theme.bgSecondary, borderColor: theme.borderOrnament }}>
                    <div className="flex items-center justify-between gap-2">
                      <h4 style={{ color: theme.sacredMaroon }} className="font-serif font-bold text-xs uppercase tracking-wider flex items-center gap-1.5">
                        <Zap className="w-4 h-4 text-amber-600 shrink-0" />
                        <span>{isHi ? 'स्वतः स्क्रॉल गति (0.2x - 5x)' : isPb ? 'ਸਵੈ-ਸਕ੍ਰੋਲ ਗਤੀ (0.2x - 5x)' : 'Auto-Scroll Speed'}</span>
                      </h4>
                      <span className="text-xs font-mono font-black text-amber-700 dark:text-amber-300">{autoScrollSpeed}x</span>
                    </div>
                    <div className="grid grid-cols-4 gap-2">
                      {AUTO_SCROLL_SPEED_PRESETS.map((spd) => (
                        <button
                          key={spd}
                          type="button"
                          onClick={() => handleSpeedChange(spd)}
                          className={`py-1.5 rounded-xl text-xs font-mono font-black border transition-all cursor-pointer ${
                            autoScrollSpeed === spd
                              ? 'bg-[#8B2500] text-white border-[#7C1D00] shadow-sm'
                              : 'bg-white dark:bg-zinc-800 text-stone-700 dark:text-stone-300 border-stone-200 dark:border-zinc-700 hover:border-amber-400'
                          }`}
                        >
                          {spd}x
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Daily Reading Goal */}
                  <div className="p-3.5 rounded-2xl border space-y-2.5" style={{ backgroundColor: theme.bgSecondary, borderColor: theme.borderOrnament }}>
                    <h4 style={{ color: theme.sacredMaroon }} className="font-serif font-bold text-xs uppercase tracking-wider flex items-center gap-1.5">
                      <Target className="w-4 h-4 text-amber-600 shrink-0" />
                      <span>{isHi ? 'दैनिक पठन लक्ष्य (Daily Verses Goal)' : isPb ? 'ਦੈਨਿਕ ਪਠਨ ਟੀਚਾ' : 'Daily Reading Goal'}</span>
                    </h4>
                    <div className="grid grid-cols-4 gap-2">
                      {([11, 21, 51, 108] as ReaderTarget[]).map((tgt) => (
                        <button
                          key={tgt}
                          type="button"
                          onClick={() => handleTargetChange(tgt)}
                          className={`py-1.5 rounded-xl text-xs font-mono font-black border transition cursor-pointer ${
                            targetPace === tgt
                              ? 'bg-[#8B2500] text-white border-[#7C1D00] shadow-sm'
                              : 'bg-white dark:bg-zinc-800 text-stone-700 dark:text-stone-300 border-stone-200 dark:border-zinc-700'
                          }`}
                        >
                          {tgt}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Reader Palettes & Highlighter Colors */}
                  <div className="p-3.5 rounded-2xl border space-y-3" style={{ backgroundColor: theme.bgSecondary, borderColor: theme.borderOrnament }}>
                    <h4 style={{ color: theme.sacredMaroon }} className="font-serif font-bold text-xs uppercase tracking-wider flex items-center gap-1.5">
                      <Palette className="w-4 h-4 text-amber-600 shrink-0" />
                      <span>{isHi ? 'ग्रन्थ पठन रंग एवं हाइलाइटर' : isPb ? 'ਪਾਠ ਰੰਗ ਤੇ ਹਾਈਲਾਈਟਰ' : 'Reader Palettes & Highlighter'}</span>
                    </h4>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {[
                        { id: 'mool', labelHi: '📜 मूल भोजपत्र', labelPb: '📜 ਮੂਲ ਭੋਜਪੱਤਰ', labelEn: '📜 Mool' },
                        { id: 'comfort', labelHi: '🍃 सुखद पठन', labelPb: '🍃 ਸੁਖਦ ਪਠਨ', labelEn: '🍃 Comfort' },
                        { id: 'pothi', labelHi: '📜 प्राचीन पोथी', labelPb: '📜 ਪ੍ਰਾਚੀਨ ਪੋਥੀ', labelEn: '📜 Pothi' },
                        { id: 'deep_sepia', labelHi: '🤎 गहरा सेपिया', labelPb: '🤎 ਗਹਿਰਾ ਸੇਪੀਆ', labelEn: '🤎 Sepia' },
                        { id: 'black', labelHi: '🖤 ब्लैक नाइट', labelPb: '🖤 ਬਲੈਕ ਨਾਈਟ', labelEn: '🖤 Black' },
                      ].map((nt) => (
                        <button
                          key={nt.id}
                          type="button"
                          onClick={() => handleReaderPaletteChange(nt.id as ReaderCustomTheme)}
                          className={`px-2.5 py-2 rounded-xl text-[11px] font-serif font-bold transition cursor-pointer border ${
                            activeReaderTheme === nt.id
                              ? 'bg-[#8B2500] text-white border-[#7C1D00] shadow-xs'
                              : 'bg-white/60 dark:bg-zinc-800/60 border-transparent hover:border-amber-400'
                          }`}
                        >
                          {isPb ? nt.labelPb : isHi ? nt.labelHi : nt.labelEn}
                        </button>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-1 border-t" style={{ borderColor: theme.cardBorder }}>
                      <Highlighter className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                      {[
                        { id: 'saffron', color: '#F59E0B', labelHi: 'केसरिया', labelPb: 'ਕੇਸਰੀ', labelEn: 'Saffron' },
                        { id: 'green', color: '#10B981', labelHi: 'हरा', labelPb: 'ਹਰਾ', labelEn: 'Green' },
                        { id: 'yellow', color: '#FDE047', labelHi: 'पीला', labelPb: 'ਪੀਲਾ', labelEn: 'Yellow' },
                        { id: 'none', color: '#9CA3AF', labelHi: 'बंद', labelPb: 'ਬੰਦ', labelEn: 'Off' },
                      ].map((hl) => (
                        <button
                          key={hl.id}
                          type="button"
                          onClick={() => handleHighlighterChange(hl.id as any)}
                          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[11px] font-bold border transition cursor-pointer ${
                            activeHighlighter === hl.id ? 'border-amber-600 bg-amber-600/15' : 'border-transparent bg-black/5 dark:bg-white/5'
                          }`}
                        >
                          <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: hl.color }} />
                          <span>{isPb ? hl.labelPb : isHi ? hl.labelHi : hl.labelEn}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : suiteSubTab === 'history' ? (
                /* Reading History Sub-view */
                <div className="space-y-3.5 pb-24">
                  <div className="flex items-center justify-between border-b pb-2.5" style={{ borderColor: theme.borderOrnament }}>
                    <h4 style={{ color: theme.sacredMaroon }} className="font-serif font-bold text-xs uppercase tracking-wider flex items-center gap-1.5">
                      <History className="w-4 h-4 text-amber-600" />
                      <span>{isHi ? 'अन्तिम १० पठन इतिहास' : isPb ? 'ਅਖੀਰੀ ੧੦ ਪਠਨ ਇਤਿਹਾਸ' : 'Last 10 Recently Read'}</span>
                    </h4>
                    {historyItems.length > 0 && (
                      <button
                        type="button"
                        onClick={handleClearHistory}
                        className="px-2.5 py-1 rounded-lg bg-red-500/15 hover:bg-red-500/25 text-red-700 dark:text-red-300 border border-red-500/30 text-[11px] font-serif font-bold flex items-center gap-1 transition cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>{isHi ? 'साफ़ करें' : isPb ? 'ਸਾਫ਼ ਕਰੋ' : 'Clear All'}</span>
                      </button>
                    )}
                  </div>

                  {historyItems.length === 0 ? (
                    <div className="p-6 text-center space-y-2 border-2 border-dashed rounded-2xl" style={{ borderColor: theme.borderOrnament }}>
                      <Clock className="w-7 h-7 mx-auto text-amber-500/50" />
                      <p className="font-serif text-xs opacity-75">
                        {isHi
                          ? 'कोई हालिया पठन इतिहास उपलब्ध नहीं है। जब आप साखियों या ग्रंथों का स्वाध्याय करते हैं, तो वे यहाँ स्वतः सुरक्षित हो जाएंगे।'
                          : isPb
                          ? 'ਕੋਈ ਪਠਨ ਇਤਿਹਾਸ ਉਪਲਬਧ ਨਹੀਂ ਹੈ।'
                          : 'No recent reading history. Your last 10 read items will appear here.'}
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {historyItems.map((item, idx) => (
                        <div
                          key={item.id}
                          onClick={() => handleResumeHistoryItem(item)}
                          className="p-3 rounded-2xl border transition-all cursor-pointer hover:scale-[1.01] flex items-center justify-between gap-2.5 shadow-xs"
                          style={{ backgroundColor: theme.bgSecondary, borderColor: theme.borderOrnament }}
                        >
                          <div className="space-y-0.5 flex-1 min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="w-5 h-5 rounded-full bg-amber-500/20 text-amber-800 dark:text-amber-200 text-[10px] font-mono font-bold flex items-center justify-center shrink-0">
                                #{idx + 1}
                              </span>
                              <span className="text-[10px] font-serif opacity-65 flex items-center gap-1 ml-auto shrink-0">
                                <Clock className="w-3 h-3 text-amber-600" />
                                <span>{formatTimeAgo(item.timestamp)}</span>
                              </span>
                            </div>
                            <h5 className="font-serif font-black text-xs text-amber-900 dark:text-amber-200 truncate">
                              {item.title}
                            </h5>
                            {item.snippet && (
                              <p className="text-[11px] font-serif opacity-80 truncate italic">{item.snippet}</p>
                            )}
                          </div>
                          <span className="px-2.5 py-1 rounded-xl bg-[#8B2500] text-white font-serif font-bold text-[11px] flex items-center gap-1 shrink-0">
                            <RotateCcw className="w-3 h-3" />
                            <span>{isHi ? 'पुनः पढ़ें' : isPb ? 'ਪੜ੍ਹੋ' : 'Resume'}</span>
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                /* My Sacred Highlights Sub-view */
                <div className="space-y-3.5 pb-24">
                  <div className="flex items-center justify-between border-b pb-2.5" style={{ borderColor: theme.borderOrnament }}>
                    <h4 style={{ color: theme.sacredMaroon }} className="font-serif font-bold text-xs uppercase tracking-wider flex items-center gap-1.5">
                      <Highlighter className="w-4 h-4 text-amber-600" />
                      <span>{isHi ? 'मेरे पावन हाइलाइट्स' : isPb ? 'ਮੇਰੇ ਪਾਵਨ ਹਾਈਲਾਈਟਸ' : 'My Sacred Highlights'}</span>
                    </h4>
                    <span className="text-[11px] font-mono opacity-70">{savedHighlights.length}</span>
                  </div>

                  {savedHighlights.length === 0 ? (
                    <div className="p-6 text-center space-y-2 border-2 border-dashed rounded-2xl" style={{ borderColor: theme.borderOrnament }}>
                      <Highlighter className="w-7 h-7 mx-auto text-amber-500/50" />
                      <p className="font-serif text-xs opacity-75">
                        {isHi
                          ? 'अभी कोई हाइलाइट सहेजा नहीं गया है। स्वाध्याय, नितनेम या ग्रंथ पढ़ते समय पद्य को हाइलाइट करने पर वे यहाँ दिखाई देंगे।'
                          : isPb
                          ? 'ਹਾਲੇ ਕੋਈ ਹਾਈਲਾਈਟ ਸੁਰੱਖਿਅਤ ਨਹੀਂ ਹੈ। ਗ੍ਰੰਥ ਜਾਂ ਨਿਤਨੇਮ ਪੜ੍ਹਦੇ ਸਮੇਂ ਹਾਈਲਾਈਟ ਕਰੋ।'
                          : 'No saved highlights yet. Highlight verses while reading Nitnem, Swadhyay, or Granths to view them here.'}
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {savedHighlights.map((hl) => {
                        const swatch =
                          hl.color === 'green' ? '#10B981' : hl.color === 'yellow' ? '#FDE047' : '#F59E0B';
                        return (
                          <div
                            key={`${hl.granthSlug}:${hl.verseId}`}
                            className="p-3 rounded-2xl border flex items-start justify-between gap-2.5 shadow-xs"
                            style={{ backgroundColor: theme.bgSecondary, borderColor: theme.borderOrnament }}
                          >
                            <div
                              onClick={() => {
                                sacredHaptics.lightTap();
                                if (hl.granthSlug === 'nitnem') {
                                  onNavigateView?.('nitnem-gutka');
                                } else if (hl.granthSlug === 'swadhyay-sakhi') {
                                  onNavigateView?.('swadhyay');
                                } else {
                                  window.dispatchEvent(
                                    new CustomEvent('sahebworld_open_granth', { detail: { granthSlug: hl.granthSlug } })
                                  );
                                }
                                handleCloseModal();
                              }}
                              className="flex-1 min-w-0 cursor-pointer space-y-1"
                            >
                              <div className="flex items-center gap-2">
                                <span
                                  className="w-3 h-3 rounded-full shrink-0 border border-black/15"
                                  style={{ backgroundColor: swatch }}
                                />
                                <span className="font-serif font-bold text-xs truncate" style={{ color: theme.sacredMaroon }}>
                                  {hl.title || `${hl.granthSlug} · #${hl.verseId}`}
                                </span>
                              </div>
                              {hl.snippet && (
                                <p className="text-[11px] font-serif opacity-85 line-clamp-2 italic">
                                  "{hl.snippet}"
                                </p>
                              )}
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                sacredHaptics.lightTap();
                                if (hl.granthSlug === 'swadhyay-sakhi') {
                                  try {
                                    localStorage.removeItem(`sahebworld_highlight_sakhi_${hl.verseId}`);
                                  } catch {}
                                }
                                userHighlightService.removeHighlight(hl.verseId, hl.granthSlug);
                                setSavedHighlights(userHighlightService.getUnifiedHighlights());
                              }}
                              className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-700 dark:text-red-300 cursor-pointer shrink-0"
                              title={isHi ? 'हाइलाइट हटाएं' : isPb ? 'ਹਟਾਓ' : 'Remove'}
                              aria-label="Remove highlight"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

            </div>
          )}
        </div>

        {/* Strict Bottom Center Sacred Branding + Pinned Close Button */}
        <div
          style={{ backgroundColor: theme.stepActiveBg, borderColor: theme.cardBorder }}
          className="border-t py-2.5 px-4 select-none shrink-0 flex items-center justify-between gap-3"
        >
          <span
            style={{ color: theme.sacredMaroon }}
            className="text-xs sm:text-sm font-semibold tracking-wider font-serif truncate"
          >
            {exactBottom}
          </span>
          <button
            type="button"
            onClick={handleCloseModal}
            style={{ backgroundColor: theme.buttonPrimaryBg, color: theme.buttonPrimaryText }}
            className="px-4 py-1.5 rounded-xl font-bold font-serif text-xs shadow-sm hover:opacity-90 transition cursor-pointer shrink-0"
          >
            {isPb ? 'ਬੰਦ ਕਰੋ' : isHi ? 'बंद करें' : 'Close'}
          </button>
        </div>
      </div>
    </div>
  );

  if (typeof document !== 'undefined' && (fullscreenTarget || document.body)) {
    return createPortal(modalContent, fullscreenTarget || document.body);
  }
  return modalContent;
};

