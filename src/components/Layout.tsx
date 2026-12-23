import React, { Suspense, lazy, useState, useEffect, useRef } from 'react';
import { 
  Sun, 
  BookOpen, 
  HelpCircle, 
  Scroll, 
  Library, 
  Bookmark, 
  Music, 
  Settings, 
  Languages, 
  Volume2, 
  VolumeX,
  Sparkles,
  Mic,
  CalendarDays,
  Target,
  Music2,
  Compass,
  Menu,
  X,
  ArrowLeft,
  Activity,
  Search,
  Timer,
  MessageSquare,
  ChevronUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Feather,
  RefreshCw,
  RotateCcw,
  Smartphone,
  ExternalLink,
  CheckCircle2,
  Check,
  Atom,
  Share2, 
  Info,
  Layers,
  Trophy,
  Image as ImageIcon,
  History,
  ShieldCheck,
  Lock,
  TrendingUp,
  ShieldAlert,
  SpellCheck,
  QrCode,
  Radio,
  Users,
  Flame,
  Heart,
  Copy,
  MapPin,
  Crown,
  Play,
  BookMarked,
  Flower2,
  Star,
  Maximize2,
  Home,
  Minimize2,
  UserCheck,
  Package,
  LogOut,
  Pause,
  Quote,
  Bell
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { QRCodeSVG } from 'qrcode.react';
import { Language, AppView, SACRED_BRANDING, Sakhi } from '../types';
import { translations } from '../data/translations';
import { SAHAJ_CORE_VIEWS } from '../theme/ThemeContext';
import type { AboutDisclaimerSection } from './AboutDisclaimerModal';
const AboutDisclaimerModal = lazy(() => import('./AboutDisclaimerModal').then((m) => ({ default: m.AboutDisclaimerModal })));
const LanguageDiagnostics = lazy(() => import('./LanguageDiagnostics').then((m) => ({ default: m.LanguageDiagnostics })));
const AdminLoginModal = lazy(() => import('./AdminLoginModal').then((m) => ({ default: m.AdminLoginModal })));
const SeekerProfileModal = lazy(() => import('./SeekerProfileModal').then((m) => ({ default: m.SeekerProfileModal })));
const ShareAppModal = lazy(() => import('./ShareAppModal').then((m) => ({ default: m.ShareAppModal })));
const SahebAssistantModal = lazy(() => import('./SahebAssistantModal').then((m) => ({ default: m.SahebAssistantModal })));
import { GlobalMode7Controller } from './GlobalMode7Controller';
import { satyanaamAudio, DHUN_STATE_EVENT } from '../services/audioDhun';
import { satyanaamDhwaniEngine, DHWANI_STATE_EVENT } from '../services/satyanaamDhwaniEngine';
import {
  SHOW_IN_APP_NOTIFICATION_EVENT,
  InAppNotificationPayload,
  checkDueReminders,
} from '../services/reminderNotificationService';
import { SatyanaamBanner, SahebBandagiFooter } from './SacredIcons';
import { resolveActiveScrollContainer } from '../hooks/useAutoScroll';
import { useDraggablePosition } from '../hooks/useDraggablePosition';
import { OPEN_ADMIN_LOGIN_EVENT } from '../utils/sahebEvents';

import { sacredHaptics } from '../services/haptics';
import { 
  useAppTheme, 
  StyledAppContainer, 
  SacredHeaderContainer, 
  SacredFooterContainer
} from '../theme/ThemeContext';

import { usePWAInstall } from '../hooks/usePWAInstall';
import { isCapacitorAndroid, registerAndroidBackHandler } from '../services/capacitorBridge';
import { getAndroidChromeIntentUrl, getInstallHandoffUrl } from '../utils/url';

interface LayoutProps {
  currentView: AppView;
  onSelectView: (view: AppView) => void;
  language: Language;
  onSelectLanguage: (lang: Language) => void;
  onOpenSettings: () => void;
  onOpenBlessing: () => void;
  onOpenSakhiSwadhyay?: (sakhi: Sakhi) => void;
  isDhunPlaying: boolean;
  onToggleDhun: () => void;
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({
  currentView,
  onSelectView,
  language,
  onSelectLanguage,
  onOpenSettings,
  onOpenBlessing,
  onOpenSakhiSwadhyay,
  isDhunPlaying,
  onToggleDhun,
  children,
}) => {
  const {
    theme,
    isDarkMode,
    isSahajMode,
    setIsSahajMode,
    globalWallpaper,
    zenModeActive,
    autoScrollSpeed,
    autoScrollActive,
  } = useAppTheme();
  const t = translations[language] || translations.hi;
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(() => {
    try {
      const saved = localStorage.getItem('sahebworld_fullscreen');
      if (saved !== null) return saved === '1';
    } catch {}
    return true;
  });
  const [isExternalZenMode, setIsExternalZenMode] = useState<boolean>(false);
  const [showAdminLoginModal, setShowAdminLoginModal] = useState(false);
  const [showSeekerProfileModal, setShowSeekerProfileModal] = useState(false);
  const [showSahebAssistantModal, setShowSahebAssistantModal] = useState(false);
  const [showExitConfirmModal, setShowExitConfirmModal] = useState(false);
  const [showSessionClosedScreen, setShowSessionClosedScreen] = useState(false);
  const [inAppNotification, setInAppNotification] = useState<InAppNotificationPayload | null>(null);
  const inAppNotifTimerRef = useRef<number | null>(null);
  const versionTapTimestampsRef = useRef<number[]>([]);

  useEffect(() => {
    const handleInAppNotif = (e: Event) => {
      const detail = (e as CustomEvent<InAppNotificationPayload>).detail;
      if (!detail || !detail.title) return;
      setInAppNotification(detail);
      if (inAppNotifTimerRef.current) clearTimeout(inAppNotifTimerRef.current);
      inAppNotifTimerRef.current = window.setTimeout(() => {
        setInAppNotification((prev) => (prev?.id === detail.id ? null : prev));
      }, 7500);
    };

    window.addEventListener(SHOW_IN_APP_NOTIFICATION_EVENT, handleInAppNotif);
    checkDueReminders(language);
    const interval = window.setInterval(() => {
      checkDueReminders(language);
    }, 15000);

    return () => {
      window.removeEventListener(SHOW_IN_APP_NOTIFICATION_EVENT, handleInAppNotif);
      window.clearInterval(interval);
      if (inAppNotifTimerRef.current) clearTimeout(inAppNotifTimerRef.current);
    };
  }, [language]);

  // Compute unified Zen Mode across internal and external triggers
  const effectiveZenMode =
    isExternalZenMode ||
    (Boolean(zenModeActive) && (currentView === 'swadhyay' || currentView === 'nitnem-gutka'));

  // Track active background Dhun / Dhwani state for Persistent Mini-Player
  const [anyAudioPlaying, setAnyAudioPlaying] = useState<boolean>(
    () => satyanaamAudio.getIsAnyPlaying() || satyanaamDhwaniEngine.getIsPlaying()
  );
  const [activeAudioTitle, setActiveAudioTitle] = useState<string>(() =>
    satyanaamAudio.getCustomTrackTitle()
  );

  useEffect(() => {
    const syncAudioState = () => {
      setAnyAudioPlaying(satyanaamAudio.getIsAnyPlaying() || satyanaamDhwaniEngine.getIsPlaying());
      setActiveAudioTitle(satyanaamAudio.getCustomTrackTitle());
    };
    window.addEventListener(DHUN_STATE_EVENT, syncAudioState);
    window.addEventListener(DHWANI_STATE_EVENT, syncAudioState);
    return () => {
      window.removeEventListener(DHUN_STATE_EVENT, syncAudioState);
      window.removeEventListener(DHWANI_STATE_EVENT, syncAudioState);
    };
  }, []);

  // Continuous Smooth Auto-Glide & Touch Gestures
  const [continuousScrollDir, setContinuousScrollDir] = useState<'up' | 'down' | null>(null);
  const continuousRafRef = useRef<number | null>(null);
  const continuousLastTsRef = useRef<number | null>(null);
  const longPressTimerRef = useRef<number | null>(null);
  const isLongPressingRef = useRef<boolean>(false);

  // Draggable floating positions (Scroll Pill + Saheb Assistant)
  const scrollPillDrag = useDraggablePosition({
    storageKey: 'sahebworld_scroll_pill_pos',
    dragThreshold: 6,
    margin: 6,
    topOffset: 42,
    bottomOffset: 40,
  });
  const assistantDrag = useDraggablePosition({
    storageKey: 'sahebworld_assistant_btn_pos',
    dragThreshold: 6,
    margin: 6,
    topOffset: 42,
    bottomOffset: 40,
  });

  const stopContinuousScroll = () => {
    if (continuousRafRef.current !== null) {
      cancelAnimationFrame(continuousRafRef.current);
      continuousRafRef.current = null;
    }
    continuousLastTsRef.current = null;
    setContinuousScrollDir(null);
  };

  useEffect(() => {
    if (autoScrollActive) {
      stopContinuousScroll();
    }
  }, [autoScrollActive]);

  useEffect(() => {
    const cancelScroll = (e: Event) => {
      if (continuousScrollDir === null) return;
      if (e.type === 'touchstart' && e.target instanceof Node) {
        const pill = document.getElementById('floating-quick-scroll-pill');
        if (pill && pill.contains(e.target)) return;
      }
      stopContinuousScroll();
    };
    window.addEventListener('wheel', cancelScroll, { passive: true });
    window.addEventListener('touchstart', cancelScroll, { passive: true });
    window.addEventListener('keydown', cancelScroll, { passive: true });
    return () => {
      window.removeEventListener('wheel', cancelScroll);
      window.removeEventListener('touchstart', cancelScroll);
      window.removeEventListener('keydown', cancelScroll);
    };
  }, [continuousScrollDir]);

  useEffect(() => {
    return () => {
      if (longPressTimerRef.current) clearTimeout(longPressTimerRef.current);
      if (continuousRafRef.current !== null) {
        cancelAnimationFrame(continuousRafRef.current);
      }
    };
  }, []);

  const startContinuousGlide = (direction: 'up' | 'down', forceStart = false) => {
    sacredHaptics.lightTap();
    if (!forceStart && continuousScrollDir === direction) {
      stopContinuousScroll();
      return;
    }
    stopContinuousScroll();
    setContinuousScrollDir(direction);

    // Brisk frame-rate-normalized glide (~900 px/s baseline, responsive to speed setting)
    const speedMultiplier = Math.max(0.75, Math.min(2.6, autoScrollSpeed || 1.0));
    const pxPerSecond = (direction === 'down' ? 900 : -900) * speedMultiplier;
    continuousLastTsRef.current = null;

    const loop = (ts: number) => {
      const prevTs = continuousLastTsRef.current;
      continuousLastTsRef.current = ts;
      const dt = prevTs === null ? 1 / 60 : Math.min(0.05, Math.max(0.001, (ts - prevTs) / 1000));
      const delta = pxPerSecond * dt;

      const target = resolveActiveScrollContainer();
      if (target) {
        if (target === window) {
          const maxScroll = Math.max(
            0,
            (document.documentElement?.scrollHeight || document.body?.scrollHeight || 0) -
              (window.innerHeight || 0)
          );
          const before = window.scrollY || document.documentElement?.scrollTop || 0;
          if ((direction === 'up' && before <= 0) || (direction === 'down' && before >= maxScroll - 1)) {
            stopContinuousScroll();
            return;
          }
          window.scrollBy({ top: delta, behavior: 'auto' });
        } else {
          const el = target as HTMLElement;
          const maxScroll = Math.max(0, el.scrollHeight - el.clientHeight);
          const before = el.scrollTop;
          if ((direction === 'up' && before <= 0) || (direction === 'down' && before >= maxScroll - 1)) {
            stopContinuousScroll();
            return;
          }
          el.scrollTo({ top: Math.max(0, Math.min(maxScroll, before + delta)), behavior: 'auto' });
        }
      }
      continuousRafRef.current = requestAnimationFrame(loop);
    };
    continuousRafRef.current = requestAnimationFrame(loop);
  };

  useEffect(() => {
    const handleZenState = (e: Event) => {
      const detail = (e as CustomEvent<{ active?: boolean }>).detail;
      if (typeof detail?.active === 'boolean') {
        setIsExternalZenMode(detail.active);
      } else {
        setIsExternalZenMode((prev) => !prev);
      }
    };
    window.addEventListener('sahebworld:zen-mode-change', handleZenState);
    window.addEventListener('sahebworld_toggle_zen_mode', handleZenState);
    return () => {
      window.removeEventListener('sahebworld:zen-mode-change', handleZenState);
      window.removeEventListener('sahebworld_toggle_zen_mode', handleZenState);
    };
  }, []);

  useEffect(() => {
    setIsExternalZenMode(false);
  }, [currentView]);

  // Intercept back button on Home Screen (currentView === 'daily')
  useEffect(() => {
    const handlePopState = (e: PopStateEvent) => {
      if (currentView === 'daily') {
        e.preventDefault();
        window.history.pushState(null, '', window.location.href);
        setShowExitConfirmModal(true);
      }
    };
    window.history.pushState(null, '', window.location.href);
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [currentView]);

  useEffect(() => {
    const handleOpenAssistant = () => {
      sacredHaptics.lightTap();
      setShowSahebAssistantModal(true);
    };
    window.addEventListener('sahebworld_open_saheb_assistant', handleOpenAssistant);
    return () => window.removeEventListener('sahebworld_open_saheb_assistant', handleOpenAssistant);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('sahebworld_fullscreen', isFullscreen ? '1' : '0');
    } catch {}
  }, [isFullscreen]);

  const handleHeaderBrandTap = () => {
    onSelectView('daily');
  };

  const handleVersionFooterTap = (e?: React.MouseEvent<HTMLElement>) => {
    e?.stopPropagation();
    const now = Date.now();
    const recentTaps = versionTapTimestampsRef.current.filter((ts) => now - ts <= 4000);
    recentTaps.push(now);
    versionTapTimestampsRef.current = recentTaps;

    if (recentTaps.length >= 7) {
      versionTapTimestampsRef.current = [];
      sacredHaptics.mediumTap();
      setIsSidebarOpen(false);
      setShowAdminLoginModal(true);
    }
  };

  useEffect(() => {
    const handleOpenAdminLogin = () => {
      setIsSidebarOpen(false);
      setShowAdminLoginModal(true);
    };
    window.addEventListener(OPEN_ADMIN_LOGIN_EVENT, handleOpenAdminLogin);
    return () => {
      window.removeEventListener(OPEN_ADMIN_LOGIN_EVENT, handleOpenAdminLogin);
    };
  }, []);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    const handleCustomFullscreen = (e: any) => {
      if (typeof e.detail?.isFullscreen === 'boolean') {
        setIsFullscreen(e.detail.isFullscreen);
      } else {
        setIsFullscreen(prev => !prev);
      }
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
    window.addEventListener('sahebworld:fullscreen-change', handleCustomFullscreen);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
      window.removeEventListener('sahebworld:fullscreen-change', handleCustomFullscreen);
    };
  }, []);

  const toggleAppFullscreen = () => {
    if (!document.fullscreenElement) {
      setIsFullscreen(true);
      window.dispatchEvent(new CustomEvent('sahebworld:fullscreen-change', { detail: { isFullscreen: true } }));
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      setIsFullscreen(false);
      window.dispatchEvent(new CustomEvent('sahebworld:fullscreen-change', { detail: { isFullscreen: false } }));
      document.exitFullscreen().catch(() => {});
    }
  };

  const exitAppFullscreen = () => {
    setIsFullscreen(false);
    window.dispatchEvent(new CustomEvent('sahebworld:fullscreen-change', { detail: { isFullscreen: false } }));
    if (typeof document !== 'undefined' && document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
  };

  const [showScrollControls, setShowScrollControls] = useState(false);

  // 🎙️ Voice-Controlled Navigation States
  const [isListeningVoice, setIsListeningVoice] = useState<boolean>(false);
  const [voiceToast, setVoiceToast] = useState<string | null>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    const SpeechRecognitionAPI = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognitionAPI) {
      const rec = new SpeechRecognitionAPI();
      rec.continuous = false;
      rec.interimResults = false;
      rec.lang = language === 'hi' ? 'hi-IN' : language === 'pb' ? 'pa-IN' : 'en-US';

      rec.onstart = () => {
        setIsListeningVoice(true);
        sacredHaptics.lightTap();
      };

      rec.onend = () => {
        setIsListeningVoice(false);
      };

      rec.onerror = (e: any) => {
        console.warn('Speech recognition notice:', e?.error || e);
        setIsListeningVoice(false);
      };

      rec.onresult = (event: any) => {
        const resultText = event.results[0][0].transcript.toLowerCase().trim();
        console.log('Voice Command received:', resultText);
        
        let matchedView: AppView | null = null;
        let speechConfirmText = '';

        // English commands
        if (resultText.includes('kabir sagar') || resultText.includes('granth') || resultText.includes('lib') || resultText.includes('sagar')) {
          matchedView = 'grantha';
          speechConfirmText = language === 'pb' ? 'ਗ੍ਰੰਥਾਵਲੀ ਖੋਲ੍ਹ ਰਿਹਾ ਹਾਂ...' : language === 'hi' ? 'कबीर सागर ग्रन्थावली खोल रहा हूँ...' : 'Opening Kabir Sagar...';
        } else if (resultText.includes('daily sakhi') || resultText.includes('daily') || resultText.includes('sakhi')) {
          matchedView = 'daily';
          speechConfirmText = language === 'pb' ? 'ਦੈਨਿਕ ਸਾਖੀ ਖੋਲ੍ਹ ਰਿਹਾ ਹਾਂ...' : language === 'hi' ? 'दैनिक पावन साखी खोल रहा हूँ...' : 'Opening Daily Sakhi...';
        } else if (resultText.includes('swadhyay') || resultText.includes('study') || resultText.includes('reader')) {
          matchedView = 'swadhyay';
          speechConfirmText = language === 'pb' ? 'ਸਵਾਧਿਆਏ ਪਾਠ ਖੋਲ੍ਹ ਰਿਹਾ ਹਾਂ...' : language === 'hi' ? 'स्वाध्याय खोल रहा हूँ...' : 'Opening Swadhyay...';
        } else if (resultText.includes('nitnem') || resultText.includes('gutka') || resultText.includes('pothi')) {
          matchedView = 'nitnem-gutka';
          speechConfirmText = language === 'pb' ? 'ਨਿਤਨੇਮ ਗੁਟਕਾ ਸਾਹੇਬ...' : language === 'hi' ? 'नितनेम गुटका साहेब खोल रहा हूँ...' : 'Opening Nitnem Gutka...';
        } else if (resultText.includes('diary') || resultText.includes('journal')) {
          matchedView = 'diary';
          speechConfirmText = language === 'pb' ? 'ਆਤਮਿਕ ਡਾਇਰੀ...' : language === 'hi' ? 'आत्मिक डायरी खोल रहा हूँ...' : 'Opening Spiritual Diary...';
        } else if (resultText.includes('audio') || resultText.includes('music') || resultText.includes('shabad') || resultText.includes('dhun') || resultText.includes('bhajan')) {
          matchedView = 'audio-library';
          speechConfirmText = language === 'pb' ? 'ਆਡੀਓ ਲਾਇਬ੍ਰੇਰੀ...' : language === 'hi' ? 'ऑडियो लाइब्रेरी खोल रहा हूँ...' : 'Opening Audio Library...';
        }

        // Hindi commands
        else if (resultText.includes('कबीर सागर') || resultText.includes('ग्रंथ') || resultText.includes('ग्रन्थ') || resultText.includes('सागर')) {
          matchedView = 'grantha';
          speechConfirmText = 'कबीर सागर ग्रन्थावली खोल रहा हूँ...';
        } else if (resultText.includes('दैनिक साखी') || resultText.includes('साखी') || resultText.includes('डेली साखी')) {
          matchedView = 'daily';
          speechConfirmText = 'दैनिक पावन साखी खोल रहा हूँ...';
        } else if (resultText.includes('स्वाध्याय')) {
          matchedView = 'swadhyay';
          speechConfirmText = 'स्वाध्याय खोल रहा हूँ...';
        } else if (resultText.includes('नितनेम') || resultText.includes('गुटका') || resultText.includes('गुटका साहेब') || resultText.includes('गुटका साहिब')) {
          matchedView = 'nitnem-gutka';
          speechConfirmText = 'नितनेम गुटका साहेब खोल रहा हूँ...';
        } else if (resultText.includes('डायरी')) {
          matchedView = 'diary';
          speechConfirmText = 'आत्मिक डायरी खोल रहा हूँ...';
        } else if (resultText.includes('ऑडियो') || resultText.includes('शब्द') || resultText.includes('भजन') || resultText.includes('धुन')) {
          matchedView = 'audio-library';
          speechConfirmText = 'ऑडियो लाइब्रेरी खोल रहा हूँ...';
        }

        // Punjabi commands
        else if (resultText.includes('ਕਬੀਰ ਸਾਗਰ') || resultText.includes('ਗ੍ਰੰਥ') || resultText.includes('ਗਰੰਥ') || resultText.includes('ਸਾਗਰ')) {
          matchedView = 'grantha';
          speechConfirmText = 'ਗ੍ਰੰਥਾਵਲੀ ਖੋਲ੍ਹ ਰਿਹਾ ਹਾਂ...';
        } else if (resultText.includes('ਦੈਨਿਕ ਸਾਖੀ') || resultText.includes('ਸਾਖੀ') || resultText.includes('ਡੇਲੀ ਸਾਖੀ')) {
          matchedView = 'daily';
          speechConfirmText = 'ਦੈਨਿਕ ਪਾਵਨ ਸਾਖੀ ਖੋਲ੍ਹ ਰਿਹਾ ਹਾਂ...';
        } else if (resultText.includes('ਸਵਾਧਿਆਏ') || resultText.includes('ਸਵਾਧਿਆਇ')) {
          matchedView = 'swadhyay';
          speechConfirmText = 'ਸਵਾਧਿਆਏ ਖੋਲ੍ਹ ਰਿਹਾ ਹਾਂ...';
        } else if (resultText.includes('ਨਿਤਨੇਮ') || resultText.includes('ਗੁਟਕਾ') || resultText.includes('ਗੁਟਕਾ ਸਾਹੇਬ') || resultText.includes('ਗੁਟਕਾ ਸਾਹਿਬ')) {
          matchedView = 'nitnem-gutka';
          speechConfirmText = 'ਨਿਤਨੇਮ ਗੁਟਕਾ ਸਾਹੇਬ ਖੋਲ੍ਹ ਰਿਹਾ ਹਾਂ...';
        } else if (resultText.includes('ਡਾਇਰੀ')) {
          matchedView = 'diary';
          speechConfirmText = 'ਡਾਇਰੀ ਖੋਲ੍ਹ ਰਿਹਾ ਹਾਂ...';
        } else if (resultText.includes('ਆਡੀਓ') || resultText.includes('ਸ਼ਬਦ') || resultText.includes('ਭਜਨ') || resultText.includes('ਧੁਨ')) {
          matchedView = 'audio-library';
          speechConfirmText = 'ਆਡੀਓ ਲਾਇਬ੍ਰੇਰੀ ਖੋਲ੍ਹ ਰਿਹਾ ਹਾਂ...';
        }

        if (matchedView) {
          sacredHaptics.successVibration();
          onSelectView(matchedView);
          showVoiceToast(`🎙️ "${resultText}" ➜ ${speechConfirmText}`);
        } else {
          sacredHaptics.quizIncorrect();
          showVoiceToast(
            language === 'pb'
              ? `🎙️ "${resultText}" (ਕਮਾਂਡ ਸਮਝ ਨਹੀਂ ਆਈ)`
              : language === 'hi'
              ? `🎙️ "${resultText}" (कमांड समझ नहीं आई)`
              : `🎙️ "${resultText}" (Unknown command)`
          );
        }
      };

      recognitionRef.current = rec;
    }
  }, [language]);

  const toggleVoiceListening = () => {
    if (!recognitionRef.current) {
      showVoiceToast(
        language === 'pb'
          ? "ਤੁਹਾਡਾ ਬ੍ਰਾਊਜ਼ਰ ਆਵਾਜ਼ ਨਿਯੰਤਰਣ ਦਾ ਸਮਰਥਨ ਨਹੀਂ ਕਰਦਾ ਹੈ।"
          : language === 'hi'
          ? "आपका ब्राउज़र आवाज़ नियंत्रण का समर्थन नहीं करता है।"
          : "Voice recognition is not supported in this browser."
      );
      return;
    }

    if (isListeningVoice) {
      recognitionRef.current.stop();
    } else {
      try {
        recognitionRef.current.start();
      } catch {
        recognitionRef.current.stop();
      }
    }
  };

  const showVoiceToast = (msg: string) => {
    setVoiceToast(msg);
    setTimeout(() => setVoiceToast(null), 3500);
  };

  // PWA Install Prompt State
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showInstallModal, setShowInstallModal] = useState(false);
  const [aboutModalSection, setAboutModalSection] = useState<AboutDisclaimerSection | null>(() => {
    if (typeof window !== 'undefined') {
      const path = window.location.pathname.toLowerCase();
      const hash = window.location.hash.toLowerCase();
      const params = new URLSearchParams(window.location.search);
      if (path === '/privacy-policy' || hash.includes('privacy') || params.get('privacy') === '1') {
        return 'privacy';
      }
      if (path === '/guide' || hash.includes('guide') || params.get('guide') === '1') {
        return 'guide';
      }
    }
    return null;
  });
  const [showShareAppModal, setShowShareAppModal] = useState(false);
  const [showLanguageDiagnostics, setShowLanguageDiagnostics] = useState(false);
  const [isAppInstalled, setIsAppInstalled] = useState(false);
  const [isAppCopied, setIsAppCopied] = useState(false);
  const [showRateModal, setShowRateModal] = useState(false);
  const [ratingGiven, setRatingGiven] = useState(false);
  const [installFeedbackToast, setInstallFeedbackToast] = useState<string | null>(null);
  const [installGuideMessage, setInstallGuideMessage] = useState<string | null>(null);
  const [dismissedBottomInstallBar, setDismissedBottomInstallBar] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem('sahebworld_dismiss_install_bar') === '1';
    } catch {
      return false;
    }
  });
  const {
    isInstallable,
    isInstalled: pwaStandalone,
    isIOS: isIOSDevice,
    isAndroid: isAndroidDevice,
    isInIframe: pwaInIframe,
    isOfflineReady,
    hasInstallIntent,
    install: triggerPWAInstall,
  } = usePWAInstall();

  useEffect(() => {
    const handleOpenAboutSection = (e: Event) => {
      const detail = (e as CustomEvent<{ section?: AboutDisclaimerSection }>).detail;
      if (detail?.section) {
        setAboutModalSection(detail.section);
      }
    };
    window.addEventListener('sahebworld_open_about_modal', handleOpenAboutSection);
    return () => {
      window.removeEventListener('sahebworld_open_about_modal', handleOpenAboutSection);
    };
  }, []);

  const [shareFallbackBanner, setShareFallbackBanner] = useState<{ whatsappUrl: string } | null>(null);

  const handleShareApp = () => {
    sacredHaptics.lightTap();
    setShowShareAppModal(true);
  };

  // Bar 2 Moveable Drag & Scroll State
  const bar2ScrollRef = useRef<HTMLDivElement>(null);
  const [isDraggingBar2, setIsDraggingBar2] = useState(false);
  const [dragStartX, setDragStartX] = useState(0);
  const [dragScrollLeft, setDragScrollLeft] = useState(0);
  const [bar2MovedDistance, setBar2MovedDistance] = useState(0);
  const [bar2CanScrollLeft, setBar2CanScrollLeft] = useState(false);
  const [bar2CanScrollRight, setBar2CanScrollRight] = useState(true);

  // Check scroll bounds of Bar 2
  const updateBar2ScrollBounds = () => {
    if (!bar2ScrollRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = bar2ScrollRef.current;
    setBar2CanScrollLeft(scrollLeft > 6);
    setBar2CanScrollRight(scrollLeft + clientWidth < scrollWidth - 6);
  };

  useEffect(() => {
    updateBar2ScrollBounds();
    window.addEventListener('resize', updateBar2ScrollBounds);
    return () => window.removeEventListener('resize', updateBar2ScrollBounds);
  }, []);

  const handleBar2MouseDown = (e: React.MouseEvent) => {
    if (!bar2ScrollRef.current) return;
    setIsDraggingBar2(true);
    setBar2MovedDistance(0);
    setDragStartX(e.pageX - bar2ScrollRef.current.offsetLeft);
    setDragScrollLeft(bar2ScrollRef.current.scrollLeft);
  };

  const handleBar2TouchStart = (e: React.TouchEvent) => {
    if (!bar2ScrollRef.current || e.touches.length === 0) return;
    setIsDraggingBar2(true);
    setBar2MovedDistance(0);
    setDragStartX(e.touches[0].pageX - bar2ScrollRef.current.offsetLeft);
    setDragScrollLeft(bar2ScrollRef.current.scrollLeft);
  };

  const handleBar2TouchMove = (e: React.TouchEvent) => {
    if (!isDraggingBar2 || !bar2ScrollRef.current || e.touches.length === 0) return;
    const x = e.touches[0].pageX - bar2ScrollRef.current.offsetLeft;
    const walk = (x - dragStartX) * 1.5;
    setBar2MovedDistance(Math.abs(walk));
    bar2ScrollRef.current.scrollLeft = dragScrollLeft - walk;
    updateBar2ScrollBounds();
  };

  const handleBar2TouchEnd = () => {
    setIsDraggingBar2(false);
    updateBar2ScrollBounds();
  };

  const handleBar2Wheel = (e: React.WheelEvent) => {
    if (!bar2ScrollRef.current) return;
    if (e.deltaY !== 0 && e.deltaX === 0) {
      bar2ScrollRef.current.scrollLeft += e.deltaY;
      updateBar2ScrollBounds();
    }
  };

  // Global mousemove and mouseup listeners for uninterrupted smooth dragging
  useEffect(() => {
    if (!isDraggingBar2) return;

    const handleGlobalMouseMove = (e: MouseEvent) => {
      if (!bar2ScrollRef.current) return;
      const x = e.pageX - bar2ScrollRef.current.offsetLeft;
      const walk = (x - dragStartX) * 1.5;
      setBar2MovedDistance(Math.abs(walk));
      bar2ScrollRef.current.scrollLeft = dragScrollLeft - walk;
      updateBar2ScrollBounds();
    };

    const handleGlobalMouseUp = () => {
      setIsDraggingBar2(false);
      updateBar2ScrollBounds();
    };

    window.addEventListener('mousemove', handleGlobalMouseMove);
    window.addEventListener('mouseup', handleGlobalMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleGlobalMouseMove);
      window.removeEventListener('mouseup', handleGlobalMouseUp);
    };
  }, [isDraggingBar2, dragStartX, dragScrollLeft]);

  const scrollBar2 = (direction: 'left' | 'right' | 'start' | 'center' | 'end') => {
    if (!bar2ScrollRef.current) return;
    const el = bar2ScrollRef.current;
    if (direction === 'start') {
      el.scrollTo({ left: 0, behavior: 'smooth' });
    } else if (direction === 'center') {
      const maxScroll = el.scrollWidth - el.clientWidth;
      el.scrollTo({ left: maxScroll / 2, behavior: 'smooth' });
    } else if (direction === 'end') {
      el.scrollTo({ left: el.scrollWidth, behavior: 'smooth' });
    } else {
      const amount = direction === 'left' ? -260 : 260;
      el.scrollBy({ left: amount, behavior: 'smooth' });
    }
    setTimeout(updateBar2ScrollBounds, 320);
  };

  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      if (typeof window !== 'undefined') {
        (window as any).__deferredInstallPrompt = e;
        (window as any).__saheb_pwa_prompt = e;
      }
    };

    const handleAppInstalled = () => {
      setIsAppInstalled(true);
      setDeferredPrompt(null);
      if (typeof window !== 'undefined') {
        (window as any).__deferredInstallPrompt = null;
        (window as any).__saheb_pwa_prompt = null;
      }
    };

    const handleOpenInstallModal = () => {
      setShowInstallModal(true);
    };

    const handleShareAppEvent = () => {
      handleShareApp();
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);
    window.addEventListener('sahebworld:open-install-modal', handleOpenInstallModal);
    window.addEventListener('sahebworld:share-app', handleShareAppEvent);

    if (window.matchMedia('(display-mode: standalone)').matches || (navigator as any).standalone === true) {
      setIsAppInstalled(true);
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
      window.removeEventListener('sahebworld:open-install-modal', handleOpenInstallModal);
      window.removeEventListener('sahebworld:share-app', handleShareAppEvent);
    };
  }, [language]);

  useEffect(() => {
    if (pwaStandalone && showInstallModal) {
      setShowInstallModal(false);
    }
  }, [pwaStandalone, showInstallModal]);

  useEffect(() => {
    if (!showInstallModal) return;
    setInstallGuideMessage(null);
  }, [showInstallModal]);

  // Android Capacitor hardware back button support
  useEffect(() => {
    return registerAndroidBackHandler(() => {
      if (showExitConfirmModal) {
        setShowExitConfirmModal(false);
        return true;
      }
      if (showInstallModal) {
        setShowInstallModal(false);
        return true;
      }
      if (aboutModalSection) {
        setAboutModalSection(null);
        return true;
      }
      if (showShareAppModal) {
        setShowShareAppModal(false);
        return true;
      }
      if (showLanguageDiagnostics) {
        setShowLanguageDiagnostics(false);
        return true;
      }
      if (showRateModal) {
        setShowRateModal(false);
        return true;
      }
      if (isSidebarOpen) {
        setIsSidebarOpen(false);
        return true;
      }
      if (currentView !== 'daily') {
        onSelectView('daily');
        return true;
      }
      setShowExitConfirmModal(true);
      return true;
    });
  }, [
    showExitConfirmModal,
    showInstallModal,
    aboutModalSection,
    showShareAppModal,
    showLanguageDiagnostics,
    showRateModal,
    isSidebarOpen,
    currentView,
    onSelectView,
  ]);

  const isRunningInIframe = pwaInIframe;

  const tryNativePWAInstall = async (): Promise<boolean> => {
    const prompt =
      deferredPrompt ||
      (typeof window !== 'undefined'
        ? (window as any).__deferredInstallPrompt || (window as any).__saheb_pwa_prompt
        : null);
    if (prompt && typeof prompt.prompt === 'function') {
      try {
        await prompt.prompt();
        const choiceResult = await prompt.userChoice;
        if (choiceResult?.outcome === 'accepted') {
          setIsAppInstalled(true);
          setDeferredPrompt(null);
          if (typeof window !== 'undefined') {
            (window as any).__deferredInstallPrompt = null;
            (window as any).__saheb_pwa_prompt = null;
          }
          setInstallFeedbackToast(
            language === 'pb'
              ? '✓ ਐਪ ਤੁਹਾਡੇ ਫੋਨ ਵਿੱਚ ਇੰਸਟਾਲ ਹੋ ਰਹੀ ਹੈ...'
              : language === 'en'
              ? '✓ Installing Saheb World...'
              : '✓ ऐप आपके फोन में इंस्टॉल हो रही है...'
          );
          setTimeout(() => {
            setShowInstallModal(false);
            setInstallFeedbackToast(null);
          }, 2200);
          return true;
        }
      } catch (e) {
        console.warn('Install prompt error:', e);
      }
    }
    if (isInstallable) {
      const accepted = await triggerPWAInstall();
      if (accepted) {
        setIsAppInstalled(true);
        setInstallFeedbackToast(
          language === 'pb'
            ? '✓ ਐਪ ਤੁਹਾਡੇ ਫੋਨ ਵਿੱਚ ਇੰਸਟਾਲ ਹੋ ਰਹੀ ਹੈ...'
            : language === 'en'
            ? '✓ Installing Saheb World...'
            : '✓ ऐप आपके फोन में इंस्टॉल हो रही है...'
        );
        setTimeout(() => {
          setShowInstallModal(false);
          setInstallFeedbackToast(null);
        }, 2200);
        return true;
      }
    }
    return false;
  };

  const handleInstallClick = async () => {
    sacredHaptics.lightTap();

    if (isAppInstalled || pwaStandalone) {
      setInstallFeedbackToast(
        language === 'pb'
          ? '✓ ਸਾਹੇਬ ਵਰਲਡ ਐਪ ਪਹਿਲਾਂ ਤੋਂ ਤੁਹਾਡੇ ਡਿਵਾਈਸ ਵਿੱਚ ਇੰਸਟਾਲ ਹੈ!'
          : language === 'en'
          ? '✓ Saheb World is already installed on your device!'
          : '✓ साहेब वर्ल्ड ऐप पहले से आपके डिवाइस में इंस्टॉल है!'
      );
      setTimeout(() => setInstallFeedbackToast(null), 3500);
      return;
    }

    const promptEvent =
      deferredPrompt ||
      (typeof window !== 'undefined'
        ? (window as any).__deferredInstallPrompt || (window as any).__saheb_pwa_prompt
        : null);

    if (promptEvent && typeof promptEvent.prompt === 'function') {
      try {
        await promptEvent.prompt();
        const choice = await promptEvent.userChoice;
        if (choice?.outcome === 'accepted') {
          setIsAppInstalled(true);
          setDeferredPrompt(null);
          if (typeof window !== 'undefined') {
            (window as any).__deferredInstallPrompt = null;
            (window as any).__saheb_pwa_prompt = null;
          }
          setInstallFeedbackToast(
            language === 'pb'
              ? '✓ ਐਪ ਤੁਹਾਡੇ ਫੋਨ ਵਿੱਚ ਇੰਸਟਾਲ ਹੋ ਰਹੀ ਹੈ...'
              : language === 'en'
              ? '✓ Installing Saheb World...'
              : '✓ ऐप आपके फोन में इंस्टॉल हो रही है...'
          );
          setTimeout(() => setInstallFeedbackToast(null), 2500);
          return;
        }
      } catch (e) {
        console.warn('Native prompt error:', e);
      }
    }

    if (isInstallable) {
      const accepted = await triggerPWAInstall();
      if (accepted) {
        setIsAppInstalled(true);
        setInstallFeedbackToast(
          language === 'pb'
            ? '✓ ਐਪ ਤੁਹਾਡੇ ਫੋਨ ਵਿੱਚ ਇੰਸਟਾਲ ਹੋ ਰਹੀ ਹੈ...'
            : language === 'en'
            ? '✓ Installing Saheb World...'
            : '✓ ऐप आपके फोन में इंस्टॉल हो रही है...'
        );
        setTimeout(() => setInstallFeedbackToast(null), 2500);
        return;
      }
    }

    // Fallback: 2-line concise message toast
    const msg =
      language === 'pb'
        ? 'ਮੀਨੂ (⋮) ਖੋਲ੍ਹੋ\n-> Install app ਜਾਂ Add to Home screen ਚੁਣੋ'
        : language === 'en'
        ? 'Open menu (⋮)\n-> Choose Install app or Add to Home screen'
        : 'मेन्यू (⋮) खोलें\n-> Install app या Add to Home screen चुनें';

    setInstallFeedbackToast(msg);
    setTimeout(() => setInstallFeedbackToast(null), 5000);
  };

  const handleModalInstantInstall = async () => {
    sacredHaptics.lightTap();

    if (isAppInstalled || pwaStandalone) {
      setInstallGuideMessage(null);
      setInstallFeedbackToast(
        language === 'pb'
          ? '✓ ਸਾਹੇਬ ਵਰਲਡ ਐਪ ਪਹਿਲਾਂ ਤੋਂ ਤੁਹਾਡੇ ਡਿਵਾਈਸ ਵਿੱਚ ਇੰਸਟਾਲ ਹੈ!'
          : language === 'en'
          ? '✓ Saheb World is already installed on your device!'
          : '✓ साहेब वर्ल्ड ऐप पहले से आपके डिवाइस में इंस्टॉल है!'
      );
      setTimeout(() => {
        setInstallFeedbackToast(null);
      }, 3500);
      return;
    }

    const globalPrompt =
      typeof window !== 'undefined'
        ? (window as any).__deferredInstallPrompt || (window as any).__saheb_pwa_prompt
        : null;
    if (globalPrompt && typeof globalPrompt.prompt === 'function') {
      try {
        await globalPrompt.prompt();
        const choice = await globalPrompt.userChoice;
        if (choice?.outcome === 'accepted') {
          setIsAppInstalled(true);
          setInstallGuideMessage(null);
          (window as any).__deferredInstallPrompt = null;
          (window as any).__saheb_pwa_prompt = null;
          setInstallFeedbackToast(
            language === 'pb'
              ? '✓ ਐਪ ਤੁਹਾਡੇ ਫੋਨ ਵਿੱਚ ਇੰਸਟਾਲ ਹੋ ਰਹੀ ਹੈ...'
              : language === 'en'
              ? '✓ Installing Saheb World...'
              : '✓ ऐप आपके फोन में इंस्टॉल हो रही है...'
          );
          setTimeout(() => {
            setShowInstallModal(false);
            setInstallFeedbackToast(null);
          }, 2200);
          return;
        }
      } catch {
        // Fall through to unified handler
      }
    }
    const ok = await tryNativePWAInstall();
    if (!ok) {
      if (isIOSDevice) {
        setInstallGuideMessage(
          language === 'pb'
            ? 'iPhone / iPad ਵਿੱਚ ਇੰਸਟਾਲ ਕਰਨ ਲਈ Safari ਦੇ Share (↑) ਬਟਨ → "Add to Home Screen" ਚੁਣੋ।'
            : language === 'en'
            ? 'To install on iPhone / iPad: tap Safari Share (↑) → "Add to Home Screen".'
            : 'iPhone / iPad पर इंस्टॉल करने के लिए Safari के Share (↑) बटन → "Add to Home Screen" चुनें।'
        );
      } else {
        setInstallGuideMessage(
          language === 'pb'
            ? 'ਇੰਸਟਾਲ ਕਰਨ ਲਈ ਆਪਣੇ ਬ੍ਰਾਊਜ਼ਰ ਦੇ ਉੱਪਰ ਸੱਜੇ ਮੀਨੂ (⋮) ਨੂੰ ਖੋਲ੍ਹੋ → "Install app" ਜਾਂ "Add to Home screen" ਚੁਣੋ।'
            : language === 'en'
            ? 'To install: open your browser menu (⋮) → choose "Install app" or "Add to Home screen".'
            : 'इंस्टॉल करने के लिए ब्राउज़र के ऊपर दाएं मेन्यू (⋮) को खोलें → "Install app" या "Add to Home screen" चुनें।'
        );
      }
    }
  };

  const exactTop = SACRED_BRANDING.header[language];
  const exactBottom = SACRED_BRANDING.footer[language];

  const getActiveScrollTargets = (): HTMLElement[] => {
    const targets: HTMLElement[] = [];
    const seen = new Set<HTMLElement>();
    const addIfScrollable = (
      el: Element | null | undefined,
      minOverflow = 30,
      minHeight = 140,
      isDocumentRoot = false
    ) => {
      if (!(el instanceof HTMLElement) || seen.has(el)) return;
      const style = window.getComputedStyle(el);
      if (style.display === 'none' || style.visibility === 'hidden') return;
      const hasOverflowStyle =
        isDocumentRoot ||
        style.overflowY === 'auto' ||
        style.overflowY === 'scroll' ||
        style.overflowY === 'overlay';
      if (!hasOverflowStyle) return;
      if (el.clientHeight >= minHeight && el.scrollHeight > el.clientHeight + minOverflow) {
        seen.add(el);
        targets.push(el);
      }
    };

    // 1) Nitnem reader dedicated fixed container
    addIfScrollable(document.getElementById('nitnem-gutka-reader-root'), 30, 140);

    // 2) Active fullscreen overlays/readers (e.g. SwadhyayReader fullscreen), excluding modals
    document.querySelectorAll<HTMLElement>('.fixed.inset-0').forEach((overlay) => {
      if (overlay.classList.contains('saheb-modal-backdrop')) return;
      addIfScrollable(overlay, 30, 140);
      overlay.querySelectorAll<HTMLElement>('.overflow-y-auto, .overflow-y-scroll').forEach((child) => {
        addIfScrollable(child, 30, 140);
      });
    });

    // 3) Any genuinely scrollable container within main view
    const mainEl = document.querySelector('main');
    if (mainEl) {
      addIfScrollable(mainEl, 30, 140);
      mainEl.querySelectorAll<HTMLElement>('.overflow-y-auto, .overflow-y-scroll').forEach((child) => {
        addIfScrollable(child, 30, 140);
      });
    }

    // 4) Root / document scrollers
    addIfScrollable(document.getElementById('root'), 30, 140);
    addIfScrollable(document.scrollingElement, 30, 140, true);
    addIfScrollable(document.documentElement, 30, 140, true);
    addIfScrollable(document.body, 30, 140, true);

    return targets;
  };

  // Detect scroll availability across ALL app views and slots (including Nitnem, Granth readers, and overlays)
  useEffect(() => {
    let rafId = 0;
    const handleScroll = () => {
      const targets = getActiveScrollTargets();
      const docScrollHeight = Math.max(
        document.documentElement.scrollHeight,
        document.body?.scrollHeight || 0
      );
      const docClientHeight = window.innerHeight || document.documentElement.clientHeight;
      const windowHasOverflow = docScrollHeight > docClientHeight + 40;
      setShowScrollControls(targets.length > 0 || windowHasOverflow);
    };

    const scheduleCheck = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(handleScroll);
    };

    const rootEl = document.getElementById('root');
    document.addEventListener('scroll', handleScroll, { passive: true, capture: true });
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', scheduleCheck, { passive: true });

    const observer = new MutationObserver(scheduleCheck);
    observer.observe(rootEl || document.body, { childList: true, subtree: true });

    handleScroll();
    const t1 = window.setTimeout(handleScroll, 150);
    const t2 = window.setTimeout(handleScroll, 550);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      observer.disconnect();
      document.removeEventListener('scroll', handleScroll, { capture: true });
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', scheduleCheck);
    };
  }, [currentView]);

  const getPrimaryScrollContainer = (): { element: HTMLElement | null; isWindow: boolean } => {
    // 1) Active fullscreen overlay or reader if present and scrollable
    const nitnemRoot = document.getElementById('nitnem-gutka-reader-root');
    if (nitnemRoot && nitnemRoot.scrollHeight > nitnemRoot.clientHeight + 20) {
      return { element: nitnemRoot, isWindow: false };
    }
    const overlays = Array.from(document.querySelectorAll<HTMLElement>('.fixed.inset-0:not(.saheb-modal-backdrop)'));
    for (const ov of overlays) {
      if (ov.scrollHeight > ov.clientHeight + 20) {
        const inner = ov.querySelector<HTMLElement>('.overflow-y-auto, .overflow-y-scroll');
        if (inner && inner.scrollHeight > inner.clientHeight + 20) {
          return { element: inner, isWindow: false };
        }
        return { element: ov, isWindow: false };
      }
    }
    // 2) Main element if it has internal scroll
    const mainEl = document.querySelector('main');
    if (mainEl && mainEl.scrollHeight > mainEl.clientHeight + 20) {
      const innerScroll = mainEl.querySelector<HTMLElement>('.overflow-y-auto, .overflow-y-scroll');
      if (innerScroll && innerScroll.scrollHeight > innerScroll.clientHeight + 20) {
        return { element: innerScroll, isWindow: false };
      }
      return { element: mainEl, isWindow: false };
    }
    // 3) Root element (used on mobile where #root has height: 100dvh and overflow-y: auto)
    const rootEl = document.getElementById('root');
    if (rootEl && rootEl.scrollHeight > rootEl.clientHeight + 20) {
      return { element: rootEl, isWindow: false };
    }
    // 4) Document / Window scrolling
    return { element: (document.scrollingElement as HTMLElement) || document.documentElement, isWindow: true };
  };

  const scrollToTop = () => {
    sacredHaptics.lightTap();
    const scrollOptions: ScrollToOptions = { top: 0, behavior: 'smooth' };
    const targets = getActiveScrollTargets();
    targets.forEach((el) => {
      try {
        el.scrollTo(scrollOptions);
      } catch {
        el.scrollTop = 0;
      }
    });
    window.scrollTo(scrollOptions);
    document.documentElement.scrollTo(scrollOptions);
    if (document.body) document.body.scrollTo(scrollOptions);
  };

  const scrollToBottom = () => {
    sacredHaptics.lightTap();
    const targets = getActiveScrollTargets();
    targets.forEach((el) => {
      try {
        el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
      } catch {
        el.scrollTop = el.scrollHeight;
      }
    });
    const maxH = Math.max(
      document.documentElement.scrollHeight,
      document.body?.scrollHeight || 0
    );
    window.scrollTo({ top: maxH, behavior: 'smooth' });
  };

  const scrollSegmentUp = () => {
    sacredHaptics.lightTap();
    const primary = getPrimaryScrollContainer();
    const step = Math.max(520, Math.round((window.innerHeight || 800) * 0.82));
    if (primary.element && !primary.isWindow) {
      primary.element.scrollBy({ top: -step, behavior: 'smooth' });
    } else {
      window.scrollBy({ top: -step, behavior: 'smooth' });
      document.documentElement.scrollBy({ top: -step, behavior: 'smooth' });
    }
  };

  const scrollSegmentDown = () => {
    sacredHaptics.lightTap();
    const primary = getPrimaryScrollContainer();
    const step = Math.max(520, Math.round((window.innerHeight || 800) * 0.82));
    if (primary.element && !primary.isWindow) {
      primary.element.scrollBy({ top: step, behavior: 'smooth' });
    } else {
      window.scrollBy({ top: step, behavior: 'smooth' });
      document.documentElement.scrollBy({ top: step, behavior: 'smooth' });
    }
  };

  const [collapsedSections, setCollapsedSections] = useState<Record<string, boolean>>({});
  const [sidebarViewMode, setSidebarViewMode] = useState<'serial' | 'grouped'>('serial');

  const allSidebarSectionIds = [
    'section-granths-nitnem',
    'section-sadhana-simran-dhun',
    'section-gyan-bodh-charitra-quiz',
    'section-exploration-jantri-tools',
    'section-guide-about-policies',
    'section-special-studios-sankalp',
  ];

  const areAllSidebarSectionsCollapsed = allSidebarSectionIds.every((id) => Boolean(collapsedSections[id]));

  const toggleAllSidebarSections = () => {
    sacredHaptics.lightTap();
    const nextCollapsed = !areAllSidebarSectionsCollapsed;
    const nextState: Record<string, boolean> = {};
    allSidebarSectionIds.forEach((id) => {
      nextState[id] = nextCollapsed;
    });
    setCollapsedSections(nextState);
  };

  const toggleSectionCollapse = (sectionId: string) => {
    setCollapsedSections((prev) => ({
      ...prev,
      [sectionId]: !prev[sectionId],
    }));
  };

  interface SidebarSectionItem {
    keyId: string;
    slotNumber: number;
    view: AppView;
    granthSlug?: string;
    modalEvent?: 'sahebworld_open_saheb_assistant';
    aboutSection?: AboutDisclaimerSection;
    label: {
      hi: string;
      pb: string;
      en: string;
    };
    icon: React.ComponentType<{ className?: string }>;
    badge?: {
      hi: string;
      pb: string;
      en: string;
    };
  }

  interface SidebarSection {
    id: string;
    numberPrefix: {
      hi: string;
      pb: string;
      en: string;
    };
    title: {
      hi: string;
      pb: string;
      en: string;
    };
    icon: React.ComponentType<{ className?: string }>;
    items: SidebarSectionItem[];
  }

  const sidebarSections: SidebarSection[] = [
    // १. ग्रंथालय व पाठ (22 Slots: 1..15, 17..20, 29, 36, 58)
    {
      id: 'section-granths-nitnem',
      numberPrefix: { hi: '१.', pb: '੧.', en: '1.' },
      title: {
        hi: 'ग्रंथालय व पाठ',
        pb: 'ਗ੍ਰੰਥਾਵਲੀ ਤੇ ਪਾਠ',
        en: 'Library & Recitations',
      },
      icon: BookOpen,
      items: [
        {
          keyId: 'slot-1-nitnem',
          slotNumber: 1,
          view: 'nitnem-gutka' as AppView,
          label: {
            hi: 'नितनेम गुटका साहेब (नित्य पाठ)',
            pb: 'ਨਿਤਨੇਮ ਗੁਟਕਾ ਸਾਹੇਬ (ਨਿਤ ਪਾਠ)',
            en: 'Nitnem Gutka Saheb (Daily Prayers)',
          },
          icon: BookOpen,
        },
        {
          keyId: 'slot-2-sakhi',
          slotNumber: 2,
          view: 'grantha',
          granthSlug: 'sakhi-sangrah',
          label: {
            hi: 'सतगुरु कबीर साखी संग्रह ग्रन्थ',
            pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਖੀ ਸੰਗ੍ਰਹਿ ਗ੍ਰੰਥ',
            en: 'Satguru Kabir Sakhi Sangrah',
          },
          icon: BookMarked,
        },
        {
          keyId: 'slot-3-bijak',
          slotNumber: 3,
          view: 'grantha',
          granthSlug: 'bijak',
          label: {
            hi: 'सतगुरु कबीर बीजक ग्रन्थ',
            pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਬੀਜਕ ਗ੍ਰੰਥ',
            en: 'Satguru Kabir Bijak Granth',
          },
          icon: Scroll,
        },
        {
          keyId: 'slot-4-granthavali',
          slotNumber: 4,
          view: 'grantha',
          granthSlug: 'granthavali',
          label: {
            hi: 'सतगुरु कबीर ग्रंथावली',
            pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਗ੍ਰੰਥਾਵਲੀ',
            en: 'Satguru Kabir Granthavali',
          },
          icon: Library,
        },
        {
          keyId: 'slot-5-kabir-sagar',
          slotNumber: 5,
          view: 'grantha',
          granthSlug: 'kabir-sagar',
          label: {
            hi: 'सतगुरु कबीर सागर संग्रह',
            pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਗਰ ਸੰਗ੍ਰਹਿ',
            en: 'Satguru Kabir Sagar Sangrah',
          },
          icon: Compass,
        },
        {
          keyId: 'slot-6-ulatbaasi',
          slotNumber: 6,
          view: 'ulatvasi-library' as AppView,
          label: {
            hi: 'सतगुरु कबीर उलटबांसी',
            pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਉਲਟਬਾਂਸੀ',
            en: 'Satguru Kabir Ulatbaasi',
          },
          icon: Sparkles,
        },
        {
          keyId: 'slot-7-shabdawali',
          slotNumber: 7,
          view: 'grantha',
          granthSlug: 'shabdawali',
          label: {
            hi: 'सतगुरु कबीर शब्दावली ग्रंथ',
            pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸ਼ਬਦਾਵਲੀ ਗ੍ਰੰਥ',
            en: 'Satguru Kabir Shabdawali Granth',
          },
          icon: Music,
        },
        {
          keyId: 'slot-8-sggs',
          slotNumber: 8,
          view: 'sggs-kabir-bani' as AppView,
          label: {
            hi: 'श्री गुरु ग्रंथ साहिब एवं सतगुरु कबीर साहेब वाणी',
            pb: 'ਸ੍ਰੀ ਗੁਰੂ ਗ੍ਰੰਥ ਸਾਹਿਬ ਤੇ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਬਾਣੀ',
            en: 'Sri Guru Granth Sahib & Satguru Kabir Saheb Bani',
          },
          icon: Sparkles,
        },
        {
          keyId: 'slot-9-kar-nainon',
          slotNumber: 9,
          view: 'grantha',
          granthSlug: 'kar-nainon-deedar',
          label: {
            hi: 'कर नैनों दीदार',
            pb: 'ਕਰ ਨੈਨੋਂ ਦੀਦਾਰ',
            en: 'Kar Nainon Deedar',
          },
          icon: BookOpen,
        },
        {
          keyId: 'slot-10-santo-shabdai',
          slotNumber: 10,
          view: 'santo-shabdai-bhajan' as AppView,
          label: {
            hi: 'सतगुरु कबीर साहेब के भजन एवं राग-ताली पुस्तिका',
            pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦੇ ਭਜਨ ਤੇ ਰਾਗ-ਤਾਲੀ ਪੁस्तिका',
            en: 'Kabir Bhajan & Raag-Taali Booklet',
          },
          icon: Music,
        },
        {
          keyId: 'slot-11-satyanaam-sutra',
          slotNumber: 11,
          view: 'satya-naam' as AppView,
          label: {
            hi: 'सत्यनाम एवं सारशब्द',
            pb: 'ਸਤਯਨਾਮ ਅਤੇ ਸਾਰਸ਼ਬਦ',
            en: 'Satyanaam & Saar Shabd',
          },
          icon: Atom,
        },
        {
          keyId: 'slot-12-master-granth',
          slotNumber: 12,
          view: 'amritvani-sangrah' as AppView,
          label: {
            hi: 'सतगुरु कबीर अमृतवाणी संग्रह',
            pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਅੰਮ੍ਰਿਤਬਾਣੀ ਸੰਗ੍ਰਹਿ',
            en: 'Satguru Kabir Amritvani Sangrah',
          },
          icon: Library,
        },
        {
          keyId: 'slot-13-daily-sakhi',
          slotNumber: 13,
          view: 'sakhi-memorization' as AppView,
          label: {
            hi: 'साखी कंठस्थ एवं मनन डायरी',
            pb: 'ਸਾਖੀ ਕੰठਸਥ ਤੇ ਮਨਨ ਡਾਇਰੀ',
            en: 'Sakhi Memorization & Contemplation Diary',
          },
          icon: BookOpen,
        },
        {
          keyId: 'slot-14-divine-darshan',
          slotNumber: 14,
          view: 'divine-darshan' as AppView,
          label: {
            hi: 'सतगुरु कबीर साहेब दिव्य पावन दर्शन',
            pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦਿਵਯ ਪਾਵਨ ਦਰਸ਼ਨ',
            en: 'Satguru Kabir Saheb Divine Sacred Darshan',
          },
          icon: Sparkles,
        },
        {
          keyId: 'slot-15-akhand-path',
          slotNumber: 15,
          view: 'akhand-radio' as AppView,
          label: {
            hi: 'प्रभात व संध्या अखंड श्रवण रेडियो',
            pb: 'ਪ੍ਰਭਾਤ ਤੇ ਸੰਧਿਆ ਅਖੰਡ ਸ਼੍ਰਵਣ ਰੇਡੀਓ',
            en: 'Continuous Prabhat & Sandhya Radio',
          },
          icon: Radio,
        },
        {
          keyId: 'slot-17-aatma-bhushan',
          slotNumber: 17,
          view: 'aatma-bhushan' as AppView,
          label: {
            hi: 'आत्मा के १६ भूषण व ज्ञान-चक्र',
            pb: 'ਆਤਮਾ ਦੇ ੧੬ ਭੂਸ਼ਣ ਤੇ ਗਿਆਨ-ਚੱਕਰ',
            en: '16 Attributes of Soul & Gyan-Chakra',
          },
          icon: Sparkles,
        },
        {
          keyId: 'slot-18-hukamnama',
          slotNumber: 18,
          view: 'prashna-chakra' as AppView,
          label: {
            hi: 'संकट व दुविधा में सतगुरु मार्गदर्शन — प्रश्न-चक्र',
            pb: 'ਸੰਕਟ ਤੇ ਦுविधा ਵਿੱਚ ਸਤਗੁਰੂ ਮਾਰਗਦਰਸ਼ਨ — ਪ੍ਰਸ਼ਨ-ਚੱਕਰ',
            en: 'Prashna-Chakra Spiritual Guidance',
          },
          icon: Compass,
        },
        {
          keyId: 'slot-19-das-sutra',
          slotNumber: 19,
          view: 'das-sutra' as AppView,
          label: {
            hi: 'सतगुरु कबीर साहेब के १० पावन सूत्र',
            pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦੇ ੧੦ ਪਾਵਨ ਸੂਤਰ',
            en: 'Satguru Kabir Saheb 10 Sacred Sutras',
          },
          icon: Scroll,
        },
        {
          keyId: 'slot-20-dainik-chintan',
          slotNumber: 20,
          view: 'sattvic-guide' as AppView,
          label: {
            hi: 'सात्विक आहार, दिनचर्या एवं ब्रह्ममुहूर्त मार्गदर्शिका',
            pb: 'ਸਾਤਵਿਕ ਆਹਾਰ, ਦਿਨਚਰਿਆ ਤੇ ਬ੍ਰਹਮਮੁਹੂਰਤ ਮਾਰਗਦਰਸ਼ਿਕਾ',
            en: 'Sattvic Diet, Dinacharya & Brahmamuhurta Guide',
          },
          icon: Feather,
        },
        {
          keyId: 'slot-29-divine-guidance',
          slotNumber: 29,
          view: 'kabir-calendar' as AppView,
          label: {
            hi: 'कबीर पंथिक पर्व, मेला एवं उत्सव कैलेंडर',
            pb: 'ਕਬੀਰ ਪੰਥਕ ਪर्व, ਮੇਲਾ ਤੇ ਉਤਸਵ ਕੈਲੰਡਰ',
            en: 'Kabir Panth Parva, Mela & Utsav Calendar',
          },
          icon: CalendarDays,
        },
        {
          keyId: 'slot-36-chetavani-saarang',
          slotNumber: 36,
          view: 'chetavani-anthology' as AppView,
          label: {
            hi: 'वैराग्य एवं काल-चेतावनी विशेष पाठ',
            pb: 'বৈরাগ্য ਤੇ ਕਾਲ-ਚੇਤਾਵਨੀ ਵਿਸ਼ੇਸ਼ ਪਾਠ',
            en: 'Vairagya & Kaal-Chetawani Anthology',
          },
          icon: ShieldAlert,
        },
        {
          keyId: 'slot-58-rehatnama',
          slotNumber: 58,
          view: 'rehatnama' as AppView,
          label: {
            hi: 'रहतनामा (50 नियम)',
            pb: 'ਰਹਤਨਾਮਾ (੫੦ ਨਿਯਮ)',
            en: 'Rehatnama (50 Rules)',
          },
          icon: Scroll,
        },
      ],
    },

    // २. साधना व धुन (10 Slots: 16, 22, 24..28, 31, 32, 59)
    {
      id: 'section-sadhana-simran-dhun',
      numberPrefix: { hi: '२.', pb: '੨.', en: '2.' },
      title: {
        hi: 'साधना व धुन',
        pb: 'ਸਾਧਨਾ ਤੇ ਧੁਨ',
        en: 'Sadhana & Dhun',
      },
      icon: Volume2,
      items: [
        {
          keyId: 'slot-16-aarti-sanctuary',
          slotNumber: 16,
          view: 'aarti-sanctuary',
          label: {
            hi: 'अलौकिक संध्या आरती एवं प्रभात गान',
            pb: 'ਅਲੌਕਿਕ ਸੰਧਿਆ ਆਰਤੀ ਤੇ ਪ੍ਰਭਾਤ ਮੰਗਲ ਗਾਨ',
            en: 'Evening Aarti & Morning Chants',
          },
          icon: Flame,
        },
        {
          keyId: 'slot-22-bhajan-repository',
          slotNumber: 22,
          view: 'chouka-aarti-mangal' as AppView,
          label: {
            hi: 'सतगुरु कबीर पावन चौका आरती एवं मंगल पाठ',
            pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਪਾਵਨ ਚੌਕਾ ਆਰਤੀ ਤੇ ਮੰਗਲ ਪਾਠ',
            en: 'Satguru Kabir Pawan Chouka Aarti & Mangal Path',
          },
          icon: Music2,
        },
        {
          keyId: 'slot-24-mantra-tracker',
          slotNumber: 24,
          view: 'mantra-tracker',
          label: {
            hi: 'नाम-सिमरन आवर्तन (जप माला काउंटर)',
            pb: 'ਨਾਮ-ਸਿਮਰਨ (ਮਾਲਾ ਜਾਪ ਕਾਊਂਟਰ)',
            en: 'Simran & Jaap Counter',
          },
          icon: RotateCcw,
        },
        {
          keyId: 'slot-25-meditation-timer',
          slotNumber: 25,
          view: 'ajapa-jaap' as AppView,
          label: {
            hi: 'अजपा जाप एवं श्वास-सुरति अभ्यास',
            pb: 'ਅਜਪਾ ਜਾਪ ਤੇ ਸ਼్వਾਸ-ਸੁਰਤਿ ਅਭਿਆਸ',
            en: 'Ajapa Jaap & Breath-Awareness Rhythm',
          },
          icon: Timer,
        },
        {
          keyId: 'slot-26-spiritual-discipline',
          slotNumber: 26,
          view: 'seva-ledger' as AppView,
          label: {
            hi: 'सत्संग सेवा एवं दान-दशांश हिसाब-किताब',
            pb: 'ਸਤਿਸੰਗ ਸੇਵਾ ਤੇ ਦਾਨ-ਦਸ਼ਾਂਸ਼ ਹਿਸਾਬ-ਕিতਾਬ',
            en: 'Seva & Dashansh Offline Ledger',
          },
          icon: ShieldCheck,
        },
        {
          keyId: 'slot-27-growth-dashboard',
          slotNumber: 27,
          view: 'growth-dashboard',
          label: {
            hi: 'आध्यात्मिक स्वाध्याय एवं साधना डैशबोर्ड',
            pb: 'ਸਾਧਨਾ ਪ੍ਰਗਤੀ ਡੈਸ਼ਬੋਰਡ',
            en: 'Spiritual Growth Dashboard',
          },
          icon: TrendingUp,
        },
        {
          keyId: 'slot-28-sadhana-goals',
          slotNumber: 28,
          view: 'family-satsang' as AppView,
          label: {
            hi: 'सत्संग मंडल एवं परिवार स्वाध्याय समूह',
            pb: 'ਸਤਿਸੰਗ ਮੰਡਲ ਤੇ ਪਰਿਵਾਰ ਸਵਾਧਿਆਏ ਸਮੂਹ',
            en: 'Family & Satsang Study Checklist',
          },
          icon: Users,
        },
        {
          keyId: 'slot-31-audio-library',
          slotNumber: 31,
          view: 'audio-library',
          label: {
            hi: 'अमर वाणी ऑडियो लाइब्रेरी',
            pb: 'ਅਮਰ ਬਾਣੀ ਆਡੀਓ ਲਾਇਬ੍ਰੇਰੀ',
            en: 'Amar Vani Audio Library',
          },
          icon: Music2,
        },
        {
          keyId: 'slot-32-satsang-video',
          slotNumber: 32,
          view: 'satsang-video',
          label: {
            hi: 'पावन सत्संग वीडियो संग्रह',
            pb: 'ਪਾਵਨ ਸਤਿਸੰਗ ਵੀਡੀਓ ਸੰਗ੍ਰਹਿ',
            en: 'Satsang Video Discourses',
          },
          icon: Play,
        },
        {
          keyId: 'slot-59-satyanaam-panacea',
          slotNumber: 59,
          view: 'inner-peace-vani' as AppView,
          label: {
            hi: 'क्रोध, भय, चिंता व अहंकार निवारण वाणी',
            pb: 'ਕ੍ਰੋਧ, ਭੈ, ਚਿੰਤਾ ਤੇ ਅਹੰਕਾਰ ਨਿਵਾਰਣ ਬਾਣੀ',
            en: 'Inner Peace Remedy Vani',
          },
          icon: Heart,
        },
      ],
    },

    // ३. ज्ञान व जीवन चरित्र (10 Slots: 23, 33, 37..42, 57, 60)
    {
      id: 'section-gyan-bodh-charitra-quiz',
      numberPrefix: { hi: '३.', pb: '੩.', en: '3.' },
      title: {
        hi: 'ज्ञान व जीवन चरित्र',
        pb: 'ਗਿਆਨ ਤੇ ਜੀਵਨ ਚਰਿੱਤਰ',
        en: 'Knowledge & Life Journey',
      },
      icon: Trophy,
      items: [
        {
          keyId: 'slot-23-shanka-samadhan',
          slotNumber: 23,
          view: 'shanka-samadhan' as AppView,
          label: {
            hi: 'सतगुरु कबीर आध्यात्मिक शंका-समाधान एवं सतगुरु वचन',
            pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਅਧਿਆਤਮਿਕ ਸ਼ੰਕਾ-ਸਮਾਧਾਨ ਤੇ ਸਤਗੁਰੂ ਬਚਨ',
            en: 'Satguru Kabir Spiritual Q&A & Satguru Vachan',
          },
          icon: HelpCircle,
        },
        {
          keyId: 'slot-33-swadhyay',
          slotNumber: 33,
          view: 'swadhyay',
          label: {
            hi: 'सतगुरु साखी स्वाध्याय एवं प्रश्नोत्तरी पद्धति',
            pb: 'ਸਤਗੁਰੂ ਸਾਖੀ ਸਵਾਧਿਆਏ ਤੇ ਪ੍ਰਸ਼ਨਾਵਲੀ',
            en: 'Sakhi Swadhyay & Spiritual Quiz',
          },
          icon: BookOpen,
        },
        {
          keyId: 'slot-60-teerth-darshan',
          slotNumber: 60,
          view: 'sanskar-baal-vatika' as AppView,
          label: {
            hi: 'कबीर पंथिक गृहस्थ संस्कार एवं बाल वाटिका',
            pb: 'ਕਬੀਰ ਪੰਥਕ ਗ੍ਰਿਹਸਥ ਸੰਸਕਾਰ ਅਤੇ ਬਾਲ ਬਾਟਿਕਾ',
            en: 'Kabir Panthic Sanskars & Baal Vatika',
          },
          icon: Home,
        },
        {
          keyId: 'slot-37-shabd-kosha',
          slotNumber: 37,
          view: 'shabd-kosha',
          label: {
            hi: 'सतगुरु कबीर शब्द-अमृत कोश (शब्दावली)',
            pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸ਼ਬਦ-ਅੰਮ੍ਰਿਤ ਕੋਸ਼ (ਸ਼ਬਦਾਵਲੀ)',
            en: 'Shabd-Amrit Kosha (Sacred Glossary)',
          },
          icon: BookMarked,
        },
        {
          keyId: 'slot-38-life-journey',
          slotNumber: 38,
          view: 'life-journey',
          label: {
            hi: 'सतगुरु कबीर साहेब परिचय एवं चारों युग लीलाएं',
            pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਪਰਿਚਯ ਤੇ ਚਾਰੇ ਜੁੱਗ ਲੀਲਾਵਾਂ',
            en: 'Satguru Kabir Biography & Four Yugas',
          },
          icon: Crown,
        },
        {
          keyId: 'slot-39-sacred-leelas',
          slotNumber: 39,
          view: 'sacred-leelas' as AppView,
          label: {
            hi: 'सतगुरु अमर लीलाएं व कथाएं',
            pb: 'ਸਤਗੁਰੂ ਅਮਰ ਲੀਲ੍ਹਾਵਾਂ ਤੇ ਕਥਾਵਾਂ',
            en: 'Sacred Leelas & Episodes',
          },
          icon: Crown,
        },
        {
          keyId: 'slot-40-acharya-parampara',
          slotNumber: 40,
          view: 'acharya-parampara' as AppView,
          label: {
            hi: 'आचार्य परंपरा व वंश बयालीस महिमा',
            pb: 'ਆਚਾਰਯ ਪਰੰਪਰਾ ਤੇ ਵੰਸ਼ ਬਿਆਲੀਸ ਮਹਿਮਾ',
            en: 'Acharya Parampara & Vansh Bayalis',
          },
          icon: History,
        },
        {
          keyId: 'slot-41-discourse-engine',
          slotNumber: 41,
          view: 'discourse-engine' as AppView,
          label: {
            hi: '५-चरणीय पावन प्रवचन इंजन',
            pb: '੫-ਚਰਣੀ ਪਾਵਨ ਪ੍ਰਵਚਨ ਇੰਜਣ',
            en: '5-Step Discourse Engine',
          },
          icon: Feather,
        },
        {
          keyId: 'slot-42-prashnottari',
          slotNumber: 42,
          view: 'chauka-guide' as AppView,
          label: {
            hi: 'चौका-आरती एवं पूजा-विधि चरणबद्ध प्रशिक्षक',
            pb: 'ਚੌਕਾ-ਆਰਤੀ ਤੇ ਪೂਜਾ-ਵਿਧੀ ਚਰਣਬੱਧ ਪ੍ਰਸ਼ਿਕਸ਼ਕ',
            en: 'Chauka-Aarti Step-by-Step Guide',
          },
          icon: Flame,
        },
        {
          keyId: 'slot-57-kabir-gyan-quiz',
          slotNumber: 57,
          view: 'kabir-gyan-quiz' as AppView,
          label: {
            hi: 'सतगुरु कबीर ज्ञान प्रश्नोत्तरी (प्रमाण-पत्र)',
            pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਗਿਆਨ ਪ੍ਰਸ਼ਨੋਤਰੀ (ਪ੍ਰਮਾਣ-ਪੱਤਰ)',
            en: 'Satguru Kabir Gyan Quiz (Certificate)',
          },
          icon: Trophy,
        },
      ],
    },

    // ४. अन्वेषण व जंत्री (8 Slots: 30, 43..47, 49, 50)
    {
      id: 'section-exploration-jantri-tools',
      numberPrefix: { hi: '४.', pb: '੪.', en: '4.' },
      title: {
        hi: 'अन्वेषण व जंत्री',
        pb: 'ਖੋਜ ਤੇ ਜੰਤਰੀ',
        en: 'Explore & Calendar',
      },
      icon: Compass,
      items: [
        {
          keyId: 'slot-30-community-board',
          slotNumber: 30,
          view: 'community-board',
          label: {
            hi: 'साधना मंच (सत्संग संवाद)',
            pb: 'ਸਾਧਨਾ ਮੰਚ (ਸਤਿਸੰਗ ਸੰਵਾਦ)',
            en: 'Sadhana Community Board',
          },
          icon: MessageSquare,
        },
        {
          keyId: 'slot-43-jantri',
          slotNumber: 43,
          view: 'jantri',
          label: {
            hi: 'साहेब जंत्री (आध्यात्मिक कैलेंडर)',
            pb: 'ਸਾਹੇਬ ਜੰਤਰੀ (ਰੂਹਾਨੀ ਕੈਲੰਡਰ)',
            en: 'Spiritual Jantri Calendar',
          },
          icon: CalendarDays,
        },
        {
          keyId: 'slot-44-sacred-ashrams',
          slotNumber: 44,
          view: 'sacred-ashrams',
          label: {
            hi: 'सतगुरु पावन आश्रम व तीर्थ स्थान',
            pb: 'ਸਤਗੁਰੂ ਪਾਵਨ ਆਸ਼ਰਮ ਤੇ ਤੀਰਥ ਅਸਥਾਨ',
            en: 'Sacred Ashrams & Pilgrimages',
          },
          icon: MapPin,
        },
        {
          keyId: 'slot-45-universe-map',
          slotNumber: 45,
          view: 'universe-map',
          label: {
            hi: 'ब्रह्मांड दर्शन (सृष्टि व लोक रचना)',
            pb: 'ਬ੍ਰਹਮੰਡ ਦਰਸ਼ਨ (ਸ੍ਰਿਸ਼ਟੀ ਤੇ ਲੋਕ ਰਚਨਾ)',
            en: 'Universe Map (Brahmand Darshan)',
          },
          icon: Atom,
        },
        {
          keyId: 'slot-46-deep-search',
          slotNumber: 46,
          view: 'deep-search',
          label: {
            hi: 'गहन वाणी एवं शब्द खोज',
            pb: 'ਗੂੜ੍ਹ ਬਾਣੀ ਤੇ ਸ਼ਬਦ ਖੋਜ',
            en: 'Deep Vani Search',
          },
          icon: Search,
        },
        {
          keyId: 'slot-47-diary',
          slotNumber: 47,
          view: 'diary',
          label: {
            hi: 'आत्म-चिंतन निजी डायरी',
            pb: 'ਆਤਮ-ਚਿੰਤਨ ਨਿੱਜੀ ਡਾਇਰੀ',
            en: 'Spiritual Contemplation Diary',
          },
          icon: Bookmark,
        },
        {
          keyId: 'slot-49-auto-correct',
          slotNumber: 49,
          view: 'auto-correct' as AppView,
          label: {
            hi: 'पावन वाणी ऑटो-करेक्ट उपकरण',
            pb: 'ਪਾਵਨ ਬਾਣੀ ਆਟੋ-ਕਰੈਕਟ ਉਪਕਰਣ',
            en: 'Sacred Text Auto-Correct Tool',
          },
          icon: SpellCheck,
        },
        {
          keyId: 'slot-50-health-diagnostic',
          slotNumber: 50,
          view: 'health-diagnostic' as AppView,
          label: {
            hi: 'ऐप सेहत व ऑफ़लाइन निदान',
            pb: 'ਐਪ ਸਿਹਤ ਤੇ ਆਫ਼ਲਾਈਨ ਨਿਦਾਨ',
            en: 'App Health & Offline Diagnostics',
          },
          icon: Activity,
        },
      ],
    },

    // ५. मार्गदर्शिका व नीतियाँ (4 Slots: 51..54)
    {
      id: 'section-guide-about-policies',
      numberPrefix: { hi: '५.', pb: '੫.', en: '5.' },
      title: {
        hi: 'मार्गदर्शिका व नीतियाँ',
        pb: 'ਮਾਰਗਦਰਸ਼ਿਕਾ ਤੇ ਨੀਤੀਆਂ',
        en: 'Guides & Policies',
      },
      icon: Info,
      items: [
        {
          keyId: 'sidebar-user-guide-btn',
          slotNumber: 51,
          view: 'daily',
          aboutSection: 'guide',
          label: {
            hi: 'उपयोगकर्ता मार्गदर्शिका',
            pb: 'ਉਪਭੋਗਤਾ ਮਾਰਗਦਰਸ਼ਿਕਾ',
            en: 'User Guide',
          },
          icon: BookOpen,
        },
        {
          keyId: 'sidebar-about-us-btn',
          slotNumber: 52,
          view: 'daily',
          aboutSection: 'about',
          label: {
            hi: 'हमारे बारे में',
            pb: 'ਸਾਡੇ ਬਾਰੇ',
            en: 'About Us',
          },
          icon: Info,
        },
        {
          keyId: 'sidebar-disclaimer-btn',
          slotNumber: 53,
          view: 'daily',
          aboutSection: 'disclaimer',
          label: {
            hi: 'अस्वीकरण',
            pb: 'ਅਸਵੀਕਾਰਤਾ',
            en: 'Disclaimer',
          },
          icon: ShieldCheck,
        },
        {
          keyId: 'sidebar-privacy-policy-btn',
          slotNumber: 54,
          view: 'daily',
          aboutSection: 'privacy',
          label: {
            hi: 'गोपनीयता नीति',
            pb: 'ਗੋਪਨੀਯਤਾ ਨੀਤੀ',
            en: 'Privacy Policy',
          },
          icon: Lock,
        },
      ],
    },

    // ६. स्टूडियो व संकल्प (6 Slots: 21, 34, 35, 48, 55, 56)
    {
      id: 'section-special-studios-sankalp',
      numberPrefix: { hi: '६.', pb: '੬.', en: '6.' },
      title: {
        hi: 'स्टूडियो व संकल्प',
        pb: 'ਸਟੂਡੀਓ ਤੇ ਸੰਕਲਪ',
        en: 'Studios & Sankalp',
      },
      icon: Sparkles,
      items: [
        {
          keyId: 'slot-21-damakheda-index',
          slotNumber: 21,
          view: 'divya-darshan-gallery' as AppView,
          label: {
            hi: 'सतगुरु कबीर दिव्य दर्शन एवं पावन चित्र दीर्घा',
            pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਦਿਵਯ ਦਰਸ਼ਨ ਤੇ ਪਾਵਨ ਚਿੱਤਰ ਗੈਲਰੀ',
            en: 'Satguru Kabir Divya Darshan & Sacred Gallery',
          },
          icon: BookMarked,
        },
        {
          keyId: 'slot-35-doha-memory',
          slotNumber: 35,
          view: 'doha-memory' as AppView,
          label: {
            hi: 'दोहा स्मृति ट्रेनर (चेतावनी वाणी)',
            pb: 'ਦੋਹਾ ਮੈਮੋਰੀ ਟ੍ਰੇਨਰ',
            en: 'Doha Memory Trainer',
          },
          icon: Bookmark,
        },
        {
          keyId: 'slot-48-vani-card-maker',
          slotNumber: 48,
          view: 'vani-card-maker' as AppView,
          label: {
            hi: 'कबीर वाणी कार्ड स्टूडियो (Sakhi / Vani Card Maker)',
            pb: 'ਕਬੀਰ ਬਾਣੀ ਕਾਰਡ ਸਟੂਡੀਓ',
            en: 'Sakhi / Vani Card Maker',
          },
          icon: Quote,
        },
        {
          keyId: 'slot-55-nature-wallpaper',
          slotNumber: 55,
          view: 'nature-wallpaper' as AppView,
          label: {
            hi: 'कुदरत वॉलपेपर जनरेटर',
            pb: 'ਕੁਦਰਤ ਵਾਲਪੇਪਰ ਜਨਰੇਟਰ',
            en: 'Nature Wallpaper Engine',
          },
          icon: ImageIcon,
        },
        {
          keyId: 'slot-56-satvik-sankalp',
          slotNumber: 56,
          view: 'satvik-sankalp' as AppView,
          label: {
            hi: 'नशामुक्ति एवं सात्विक संकल्प ट्रैकर',
            pb: 'ਨਸ਼ਾਮੁਕਤੀ ਤੇ ਸਾਤਵਿਕ ਸੰਕਲਪ ਟਰੈਕਰ',
            en: 'De-addiction & Satvik Sankalp',
          },
          icon: ShieldCheck,
        },
        {
          keyId: 'slot-34-ulatvasi-quiz',
          slotNumber: 34,
          view: 'ulatvasi-quiz' as AppView,
          label: {
            hi: 'उलटबांसी 3D पहेली प्रश्नोत्तरी',
            pb: 'ਉਲਟਬਾਂਸੀ 3D ਬੁਝਾਰਤ ਕੁਇਜ਼',
            en: 'Ulatbaasi 3D Quiz',
          },
          icon: Sparkles,
        },
      ],
    },
  ];

  // Canonical flat slot list sorted strictly numerically 1..60
  const allSidebarSlotItems: SidebarSectionItem[] = [...sidebarSections]
    .flatMap((sec) => sec.items)
    .sort((a, b) => Number(a.slotNumber) - Number(b.slotNumber));

  const displayedFlatSlotItems = isSahajMode
    ? allSidebarSlotItems.filter(
        (item) =>
          SAHAJ_CORE_VIEWS.includes(item.view) &&
          !item.granthSlug &&
          !item.modalEvent &&
          !item.aboutSection
      )
    : allSidebarSlotItems;

  const allNavItems = allSidebarSlotItems.map((item) => ({
    view: item.view,
    label: item.label[language] || item.label.hi,
    icon: item.icon,
  }));

  // In Sahaj Mode, filter down strictly to the 7 Core Daily Sadhana Essentials
  const navItems = isSahajMode
    ? allNavItems.filter((item) => SAHAJ_CORE_VIEWS.includes(item.view))
    : allNavItems;

  const displayedSidebarSections = isSahajMode
    ? sidebarSections
        .map((sec) => ({
          ...sec,
          items: sec.items.filter(
            (item) =>
              SAHAJ_CORE_VIEWS.includes(item.view) &&
              !item.granthSlug &&
              !item.modalEvent &&
              !item.aboutSection
          ),
        }))
        .filter((sec) => sec.items.length > 0)
    : sidebarSections;

  const handleNavClick = (view: AppView) => {
    if (isSahajMode && !SAHAJ_CORE_VIEWS.includes(view)) {
      setIsSahajMode(false);
    }
    onSelectView(view);
    setIsSidebarOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <StyledAppContainer theme={theme} $transparentBg={!!globalWallpaper}>
      {/* Universal Frozen Top Sticky Bar (36px height, z-[210], Cream #FDF8EE, Gold bottom border) — ALL Slots & Zen Mode */}
      {!isFullscreen && (
        <div
          id="universal-sacred-sticky-top-bar"
          style={{
            backgroundColor: isDarkMode ? '#1E150F' : '#FDF8EE',
            borderColor: '#D97706',
            color: isDarkMode ? '#FDE68A' : '#6B1D1D',
          }}
          className="fixed top-0 inset-x-0 z-[210] h-[36px] border-b flex items-center justify-center px-3 select-none print:hidden shadow-xs"
        >
          <div className="flex items-center justify-center min-w-0">
            <SatyanaamBanner
              language={language}
              size="xs"
              color={isDarkMode ? '#FDE68A' : '#6B1D1D'}
            />
          </div>
        </div>
      )}

      {/* Global Mode #7 Auto-Scroll & Breathing Top Floating Bar */}
      <GlobalMode7Controller
        language={language}
        currentView={currentView}
        isFullscreen={isFullscreen}
      />

      <div
        className={
          isFullscreen
            ? 'pt-[52px] pb-[36px] flex flex-col flex-1 w-full min-h-screen'
            : 'pt-[36px] pb-[36px] flex flex-col flex-1 w-full min-h-screen'
        }
      >
      {/* Fullscreen Compact Top Return Bar - Solid z-[210] bar with dead-center Satyanaam */}
      {isFullscreen && (
        <div
          id="fullscreen-top-return-bar"
          style={{
            backgroundColor: isDarkMode ? '#1E150F' : '#FDF8EE',
            borderColor: '#D97706',
          }}
          className="fixed top-0 inset-x-0 z-[210] h-[52px] border-b px-2.5 sm:px-4 flex items-center justify-center shadow-md select-none w-full overflow-hidden print:hidden"
        >
          <div className="flex items-center justify-center min-w-0 px-16 overflow-hidden">
            <SatyanaamBanner
              language={language}
              size="xs"
              color={isDarkMode ? '#FDE68A' : '#6B1D1D'}
            />
          </div>

          <div className="absolute right-2.5 sm:right-4 top-1/2 -translate-y-1/2 flex items-center gap-1 sm:gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleShareApp}
              style={{
                borderColor: theme.accentGold,
                backgroundColor: theme.cardBg,
                color: theme.sacredMaroon,
              }}
              className="hidden sm:flex w-8 h-8 rounded-full border items-center justify-center shadow-2xs hover:scale-105 active:scale-95 transition cursor-pointer shrink-0"
              title={language === 'pb' ? 'ਐਪ ਸ਼ੇਅਰ ਕਰੋ' : language === 'en' ? 'Share App' : 'ऐप शेयर करें'}
              aria-label="Share App"
            >
              <Share2 className="w-3.5 h-3.5 text-amber-700 dark:text-amber-300" />
            </button>
            <button
              type="button"
              onClick={() => {
                sacredHaptics.lightTap();
                setShowSeekerProfileModal(true);
              }}
              style={{
                borderColor: theme.accentGold,
                backgroundColor: theme.cardBg,
                color: theme.sacredMaroon,
              }}
              className="hidden sm:flex w-8 h-8 rounded-full border items-center justify-center shadow-2xs hover:scale-105 active:scale-95 transition cursor-pointer shrink-0"
              title={language === 'pb' ? 'ਸਾਧਕ ਪ੍ਰੋਫ਼ਾਈਲ ਤੇ ਕਲਾਉਡ ਸਿੰਕ' : language === 'en' ? 'Seeker Profile & Cloud Sync' : 'साधक प्रोफ़ाइल व क्लाउड सिंक'}
              aria-label="Seeker Profile"
            >
              <UserCheck className="w-3.5 h-3.5 text-amber-700 dark:text-amber-300" />
            </button>
            <button
              type="button"
              onClick={exitAppFullscreen}
              style={{
                backgroundColor: theme.buttonPrimaryBg,
                color: theme.buttonPrimaryText,
              }}
              className="min-h-[36px] sm:min-h-[38px] px-2.5 sm:px-3.5 py-1 rounded-xl font-bold font-serif text-[11px] sm:text-xs flex items-center gap-1.5 shadow-sm hover:opacity-95 active:scale-95 transition cursor-pointer whitespace-nowrap shrink-0"
              aria-label="Exit Full Screen and Return"
            >
              <Minimize2 className="w-3.5 h-3.5 shrink-0" />
              <span>
                {language === 'pb'
                  ? 'ਆਮ ਸਕ੍ਰੀਨ (ਵਾਪਸ ਆਓ)'
                  : language === 'en'
                  ? 'Normal Screen (Return)'
                  : 'सामान्य स्क्रीन (वापस आएँ)'}
              </span>
            </button>
          </div>
        </div>
      )}

      {/* Sacred Top Header - Shown on Daily Dashboard; Card Screens use unified MasterFeatureCardLayout */}
      {!isFullscreen && currentView === 'daily' && (
        <SacredHeaderContainer id="sacred-home-header-stack" theme={theme} $translucent={!!globalWallpaper}>
        {/* ================= BAR 1: TOP UTILITY & BRAND BAR ================= */}
        <div
          id="sacred-bar-1-top"
          style={{
            backgroundColor: globalWallpaper
              ? (isDarkMode ? 'rgba(24, 19, 14, 0.94)' : 'rgba(245, 228, 196, 0.96)')
              : theme.stepActiveBg,
            borderColor: theme.cardBorder,
          }}
          className={`border-b select-none ${globalWallpaper ? 'backdrop-blur-md' : ''}`}
        >
          <div className="py-1 sm:py-1.5 px-2 xs:px-3 sm:px-5 relative flex items-center justify-between gap-1.5 sm:gap-2 min-h-[38px] sm:min-h-[42px] w-full">
            {/* Left: Sidebar Toggle & App Brand */}
            <div className="z-10 flex items-center gap-1.5 sm:gap-2 shrink-0">
              <button
                id="header-sidebar-toggle-btn"
                onClick={() => setIsSidebarOpen(true)}
                style={{ color: theme.sacredMaroon, borderColor: theme.accentGold, backgroundColor: theme.cardBg }}
                className="h-7 sm:h-7.5 px-2 sm:px-2.5 rounded-lg border flex items-center gap-1.5 hover:opacity-90 transition cursor-pointer shrink-0 shadow-2xs hover:scale-105"
                title={language === 'pb' ? 'ਸਾਰੇ ਫੀਚਰਸ ਤੇ ਗ੍ਰੰਥਾਲਯ' : language === 'en' ? 'All Features & Sacred Library' : 'समस्त पावन फीचर्स एवं ग्रन्थालय'}
                aria-label={language === 'hi' ? 'समस्त फीचर्स मेनू खोलें' : language === 'pb' ? 'ਸਾਰੇ ਫੀਚਰਸ ਮੇਨੂ ਖੋਲ੍ਹੋ' : 'Open All Features Menu'}
              >
                <Menu className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                <span className="text-[0.6875rem] sm:text-xs font-bold font-serif hidden sm:inline">
                  {language === 'pb' ? 'ਸਾਰੇ ਫੀਚਰਸ' : language === 'en' ? 'All Features' : 'समस्त फीचर्स'}
                </span>
              </button>

              <div
                id="header-brand-link"
                className="flex items-center gap-1.5 cursor-pointer select-none group shrink-0"
                title="Saheb World"
                onClick={handleHeaderBrandTap}
              >
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full overflow-hidden shrink-0 shadow-2xs border border-amber-600/45 bg-[#FFFDF8]">
                  <img
                    src="/images/saheb_world_logo_main.webp"
                    onError={(e) => {
                      const imgEl = e.currentTarget;
                      if (!imgEl.dataset.localFallback) {
                        imgEl.dataset.localFallback = '1';
                        imgEl.src = '/pwa-maskable-512x512.webp';
                      }
                    }}
                    alt={t.appName}
                    className="w-full h-full object-cover scale-[1.03]"
                  />
                </div>
                <span
                  style={{ color: theme.sacredMaroon }}
                  className="text-xs sm:text-sm font-black font-serif tracking-tight drop-shadow-xs whitespace-nowrap"
                >
                  {t.appName}
                </span>
              </div>
            </div>

            {/* Center: Top Sacred Satyanaam Banner & Trilingual Switcher */}
            <div className="flex-1 flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2.5 px-1 min-w-0">
              <SatyanaamBanner language={language} size="sm" color={theme.sacredMaroon} />
              <div className="flex items-center gap-0.5 rounded-full p-0.5 border border-amber-600/35 bg-amber-500/10 shrink-0">
                {(['hi', 'pb', 'en'] as const).map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => {
                      sacredHaptics.lightTap();
                      onSelectLanguage(lang);
                    }}
                    className={`px-1.5 sm:px-2 py-0.5 rounded-full text-[9.5px] sm:text-[11px] font-serif font-bold transition-all cursor-pointer ${
                      language === lang
                        ? 'bg-amber-800 text-amber-50 shadow-xs'
                        : 'text-amber-900 dark:text-amber-200 hover:bg-amber-500/20'
                    }`}
                    title={lang === 'hi' ? 'हिन्दी' : lang === 'pb' ? 'ਪੰਜਾਬੀ' : 'English'}
                  >
                    {lang === 'hi' ? 'हिन्दी' : lang === 'pb' ? 'ਪੰਜਾਬੀ' : 'EN'}
                  </button>
                ))}
              </div>
            </div>

            {/* Right: Install App, Seeker Profile, Settings & Fullscreen Buttons */}
            <div className="z-10 shrink-0 flex items-center gap-1 sm:gap-1.5 justify-end justify-self-end">
            {/* Install App Button — Hidden only in standalone display mode */}
            {!(pwaStandalone || isAppInstalled) && (
              <button
                type="button"
                id="header-install-app-btn"
                onClick={() => {
                  sacredHaptics.lightTap();
                  setInstallGuideMessage(null);
                  setShowInstallModal(true);
                }}
                style={{
                  backgroundColor: theme.buttonPrimaryBg,
                  color: theme.buttonPrimaryText,
                  borderColor: theme.accentGold,
                }}
                className="h-7 sm:h-7.5 px-1.5 sm:px-2.5 rounded-lg border flex items-center gap-1 transition cursor-pointer hover:brightness-105 active:scale-95 shadow-2xs shrink-0"
                title={language === 'pb' ? 'ਐਪ ਇੰਸਟਾਲ ਕਰੋ' : language === 'en' ? 'Install App' : 'ऐप इंस्टॉल करें'}
                aria-label={language === 'pb' ? 'ਐਪ ਇੰਸਟਾਲ ਕਰੋ' : language === 'en' ? 'Install App' : 'ऐप इंस्टॉल करें'}
              >
                <img
                  src="/images/saheb_world_logo_main.webp"
                  onError={(e) => {
                    e.currentTarget.src = '/pwa-maskable-512x512.webp';
                  }}
                  alt=""
                  aria-hidden="true"
                  className="w-4 h-4 rounded-[4px] object-contain shrink-0 bg-[#FAF4E6]"
                />
                <span className="text-[10px] sm:text-[0.6875rem] font-bold font-serif whitespace-nowrap sm:hidden">
                  {language === 'pb' ? 'ਇੰਸਟਾਲ' : language === 'en' ? 'Install' : 'इंस्टॉल'}
                </span>
                <span className="text-[10px] sm:text-[0.6875rem] font-bold font-serif whitespace-nowrap hidden sm:inline">
                  {language === 'pb' ? 'ਐਪ ਇੰਸਟਾਲ ਕਰੋ' : language === 'en' ? 'Install App' : 'ऐप इंस्टॉल करें'}
                </span>
              </button>
            )}

            {/* Seeker Profile Button */}
            <button
              type="button"
              id="header-quick-seeker-profile-btn"
              onClick={() => {
                sacredHaptics.lightTap();
                setShowSeekerProfileModal(true);
              }}
              style={{
                borderColor: theme.accentGold,
                backgroundColor: theme.cardBg,
                color: theme.sacredMaroon,
              }}
              className="w-7 h-7 sm:w-7.5 sm:h-7.5 rounded-lg border flex items-center justify-center transition cursor-pointer hover:scale-105 shadow-2xs shrink-0"
              title={language === 'pb' ? '👤 ਸਾਧਕ ਪ੍ਰੋਫ਼ਾਈਲ ਤੇ ਕਲਾਉਡ ਸਿੰਕ' : language === 'en' ? '👤 Seeker Profile & Cloud Sync' : '👤 साधक प्रोफ़ाइल व क्लाउड सिंक'}
              aria-label="Seeker Profile & Cloud Sync"
            >
              <UserCheck className="w-3.5 h-3.5 text-amber-700 dark:text-amber-300" />
            </button>

            {/* Settings Button */}
            <button
              type="button"
              id="header-quick-settings-btn"
              onClick={() => {
                sacredHaptics.lightTap();
                onOpenSettings();
              }}
              style={{
                borderColor: theme.accentGold,
                backgroundColor: theme.cardBg,
                color: theme.sacredMaroon,
              }}
              className="w-7 h-7 sm:w-7.5 sm:h-7.5 rounded-lg border flex items-center justify-center transition cursor-pointer hover:scale-105 shadow-2xs shrink-0"
              title={language === 'pb' ? '⚙️ ਸੈਟਿੰਗਜ਼' : language === 'en' ? '⚙️ Settings' : '⚙️ सेटिंग्स'}
              aria-label="Settings"
            >
              <Settings className="w-3.5 h-3.5 text-amber-700 dark:text-amber-300" />
            </button>

            {/* Exit / Close Trigger Button */}
            <button
              type="button"
              id="header-exit-trigger-btn"
              onClick={() => {
                sacredHaptics.lightTap();
                setShowExitConfirmModal(true);
              }}
              style={{
                borderColor: theme.accentGold,
                backgroundColor: theme.cardBg,
                color: theme.sacredMaroon,
              }}
              className="h-7 sm:h-7.5 px-2 sm:px-2.5 rounded-lg border flex items-center gap-1.5 transition cursor-pointer hover:scale-105 shadow-2xs shrink-0"
              title={language === 'pb' ? 'ਬਾਹਰ ਜਾਓ (Exit App)' : language === 'en' ? 'Exit App' : 'बाहर जाएं (Exit App)'}
              aria-label="Exit App"
            >
              <LogOut className="w-3.5 h-3.5 text-rose-700 dark:text-rose-400 shrink-0" />
              <span className="text-[0.6875rem] font-bold font-serif whitespace-nowrap">
                {language === 'pb' ? 'ਬਾਹਰ' : language === 'en' ? 'Exit' : 'बाहर'}
              </span>
            </button>

            {/* Majestic Fullscreen Toggle Button - Hidden in standalone / installed PWA / Android TWA / Capacitor mode */}
            {!pwaStandalone && !isCapacitorAndroid() && (
              <button
                type="button"
                onClick={toggleAppFullscreen}
                style={{
                  color: theme.sacredMaroon,
                  borderColor: theme.accentGold,
                  backgroundColor: theme.cardBg,
                }}
                className="h-7 sm:h-7.5 px-2 sm:px-2.5 rounded-lg border flex items-center gap-1.5 hover:opacity-95 transition-all cursor-pointer shadow-2xs hover:scale-105 active:scale-95 shrink-0"
                title={
                  isFullscreen
                    ? (language === 'pb' ? 'ਛੋਟੀ ਸਕ੍ਰੀਨ' : language === 'en' ? 'Normal Screen' : 'सामान्य स्क्रीन')
                    : (language === 'pb' ? 'ਪੂਰੀ ਸਕ੍ਰੀਨ' : language === 'en' ? 'Full Screen' : 'पूरी स्क्रीन')
                }
                aria-label={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
              >
                {isFullscreen ? (
                  <Minimize2 className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                ) : (
                  <Maximize2 className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                )}
                <span className="text-[0.6875rem] font-bold font-serif whitespace-nowrap hidden sm:inline">
                  {isFullscreen 
                    ? (language === 'pb' ? 'ਛੋਟੀ ਸਕ੍ਰੀਨ' : language === 'en' ? 'Normal Screen' : 'सामान्य स्क्रीन') 
                    : (language === 'pb' ? 'ਪੂਰੀ ਸਕ੍ਰੀਨ' : language === 'en' ? 'Full Screen' : 'पूरी स्क्रीन')
                  }
                </span>
              </button>
            )}
            </div>
          </div>
        </div>

        {/* ================= BAR 2: AKHAND SATYANAAM & PLAY DHUN (MOVEABLE) ================= */}
        <div 
          className={`relative group/bar2 select-none border-b z-30 ${globalWallpaper ? 'backdrop-blur-md' : ''}`}
          style={{ 
            borderColor: theme.accentGold, 
            backgroundColor: globalWallpaper
              ? (isDarkMode ? 'rgba(24, 19, 14, 0.93)' : 'rgba(245, 228, 196, 0.95)')
              : theme.stepActiveBg 
          }}
        >
          {/* Left Move Arrow Button */}
          <button
            type="button"
            onClick={() => scrollBar2('left')}
            className={`absolute left-1 top-1/2 -translate-y-1/2 z-40 h-6.5 w-6.5 sm:h-7 sm:w-7 rounded-full bg-amber-500/25 hover:bg-amber-500/45 text-amber-900 dark:text-amber-100 flex items-center justify-center transition-all cursor-pointer backdrop-blur-md border border-amber-500/50 shadow-md active:scale-90 hover:scale-110 ${
              bar2CanScrollLeft ? 'opacity-100 shadow-amber-500/20' : 'opacity-40 hover:opacity-80'
            }`}
            title={language === 'pb' ? 'ਖੱਬੇ ਪਾਸੇ ਖਿਸਕਾਓ (Move Left) ◄' : language === 'en' ? 'Move Left ◄' : 'बाईं ओर खिसकाएं (Move Left) ◄'}
            aria-label="Move bar left"
          >
            <ChevronLeft className="w-3.5 h-3.5 drop-shadow-xs" />
          </button>

          {/* Moveable Horizontal Container */}
          <div
            id="persistent-akhand-satyanaam-banner"
            ref={bar2ScrollRef}
            onMouseDown={handleBar2MouseDown}
            onTouchStart={handleBar2TouchStart}
            onTouchMove={handleBar2TouchMove}
            onTouchEnd={handleBar2TouchEnd}
            onTouchCancel={handleBar2TouchEnd}
            onWheel={handleBar2Wheel}
            onScroll={updateBar2ScrollBounds}
            className={`py-1 px-8 sm:px-10 relative overflow-x-auto scrollbar-none flex items-center justify-between gap-2.5 sm:gap-3.5 flex-nowrap scroll-smooth touch-pan-x min-h-[36px] sm:min-h-[38px] select-none ${
              isDraggingBar2 ? 'cursor-grabbing select-none' : 'cursor-grab'
            }`}
            title={language === 'pb' ? 'ਖਿਸਕਾਉਣ ਯੋਗ ਪੱਟੀ (ਖੱਬੇ-ਸੱਜੇ ਘਸੀਟੋ ਜਾਂ ਕਲਿੱਕ ਕਰੋ)' : language === 'en' ? 'Moveable Bar (Drag, Slide, or Click Arrows to Move)' : 'खिसकाने योग्य पट्टी (बाएं-दाएं स्लाइड, ड्रैग या तीरों से खिसकाएं)'}
          >
            {/* Left: Sacred Dove & Akhand Satyanaam Title */}
            <div 
              onClick={() => { if (bar2MovedDistance > 6) return; handleNavClick('dhun'); }} 
              className="flex items-center gap-1.5 cursor-pointer group shrink-0"
              title={language === 'pb' ? 'ਅਖੰਡ ਸਤ੍ਯਨਾਮ ਧੁਨ ਤੇ ਸਿਮਰਨ' : language === 'en' ? 'Akhand Satyanaam Dhun & Simran' : 'अखंड सत्यनाम धुन एवं सुमिरन'}
            >
              <div className="relative flex items-center justify-center w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-amber-500/25 border border-amber-500/50 text-xs sm:text-sm shadow-2xs group-hover:scale-105 transition-transform">
                <motion.span 
                  animate={{ y: [0, -3.5, 0] }}
                  transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
                  className="select-none inline-block drop-shadow-xs"
                  title={language === 'pb' ? 'ਪਾਵਨ ਹੰਸਾ (ਸ਼ੁੱਧ ਜੀਵ-ਆਤਮਾ)' : language === 'en' ? 'Pure Hansa Soul' : 'पावन हंसा (शुद्ध जीवात्मा)'}
                >
                  🕊️
                </motion.span>
                {isDhunPlaying && (
                  <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-xs" />
                )}
              </div>
              <div className="flex items-center gap-1">
                <span
                  style={{ color: theme.sacredMaroon }}
                  className="text-xs sm:text-sm font-black font-serif tracking-normal sm:tracking-wider drop-shadow-xs whitespace-nowrap"
                >
                  {language === 'pb' ? '।। ਅਖੰਡ ਸਤਯਨਾਮ ।।' : language === 'en' ? '।। Akhand Satyanaam ।।' : '।। अखंड सत्यनाम ।।'}
                </span>
                <span className="text-[0.53rem] sm:text-[9.5px] px-1 py-0.5 rounded-md font-black font-serif bg-amber-500/20 text-amber-900 dark:text-amber-200 border border-amber-500/40 hidden xs:inline-block shadow-2xs">
                  {language === 'pb' ? 'ਪਾਵਨ ਸਿਮਰਨ' : language === 'en' ? 'Sacred Chanting' : 'पावन सुमिरन'}
                </span>
              </div>
            </div>

            {/* Center: Gliding Sacred Mahamantra Ticker (Static & Solid) */}
            <div 
              onClick={() => { if (bar2MovedDistance > 6) return; handleNavClick('dhun'); }}
              className="flex items-center justify-center text-center overflow-hidden px-1.5 cursor-pointer shrink-0 min-w-[220px] sm:min-w-[280px] max-w-[380px]"
              title={language === 'pb' ? 'ਅਖੰਡ ਸਿਮਰਨ ਤੇ ਅਮਰ ਲੋਕ ਧਾਮ' : language === 'en' ? 'Eternal Remembrance & Amar Lok' : 'अखंड सुमिरन एवं अमर लोक धाम'}
            >
              <div className="relative overflow-hidden w-full py-0.5 text-center">
                <span 
                  style={{ color: theme.sacredMaroon }}
                  className="text-[10.5px] sm:text-xs font-bold font-serif tracking-normal sm:tracking-wider opacity-90 hover:opacity-100 transition drop-shadow-2xs inline-block whitespace-nowrap"
                >
                  {language === 'pb' 
                    ? '✨ ਸਤਯ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਸੁਖਦਾਈ • ਅਖੰਡ ਸਿਮਰਨ • ਅਮਰ ਲੋਕ ਧਾਮ 🕊️'
                    : language === 'en'
                    ? '✨ Sat Satguru Kabir Saheb Sukhdayi • Eternal Satyanaam Remembrance • Amar Lok 🕊️'
                    : '✨ सत्य सतगुरु कबीर साहेब सुखदाई • अखंड सुमिरन • अमर लोक धाम 🕊️'}
                </span>
              </div>
            </div>

            {/* Right: Direct Play Dhun Toggle with Animated Sound Wave Visualizer & Quick Action Buttons */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <button
                id="banner-dhun-audio-visualizer-btn"
                onClick={onToggleDhun}
                style={{
                  borderColor: isDhunPlaying ? theme.accentGold : theme.cardBorder,
                  backgroundColor: isDhunPlaying ? theme.stepActiveBg : theme.cardBg,
                }}
                className={`px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-md border flex items-center gap-1.5 cursor-pointer transition-all hover:scale-105 shadow-2xs shrink-0 ${
                  isDhunPlaying ? 'ring-1.5 ring-amber-500/60' : ''
                }`}
                title={
                  isDhunPlaying
                    ? (language === 'pb' ? 'ਅਖੰਡ ਸਤਯਨਾਮ ਧੁਨ ਰੋਕੋ' : language === 'en' ? 'Pause Akhand Satyanaam Dhun' : 'अखंड सत्यनाम धुन रोकें')
                    : (language === 'pb' ? 'ਅਖੰਡ ਸਤਯਨਾਮ ਧੁਨ ਚਲਾਓ' : language === 'en' ? 'Play Akhand Satyanaam Dhun' : 'अखंड सत्यनाम धुन प्रारंभ करें')
                }
              >
                {/* 5-Bar Animated Audio Equalizer Visualizer */}
                <div 
                  className="flex items-end gap-[2px] h-3 sm:h-3.5 w-4 sm:w-5 justify-center" 
                  title={
                    isDhunPlaying
                      ? (language === 'pb' ? 'ਆਡੀਓ ਤਰੰਗਾਂ ਚਾਲੂ ਹਨ' : language === 'en' ? 'Audio Wave Active' : 'ध्वनि तरंगे सक्रिय')
                      : (language === 'pb' ? 'ਆਡੀਓ ਸ਼ਾਂਤ' : language === 'en' ? 'Audio Paused' : 'ऑडियो शांत')
                  }
                >
                  <span 
                    className={`w-[2px] rounded-full transition-all duration-300 ${
                      isDhunPlaying 
                        ? 'bg-amber-600 animate-[bounce_0.6s_infinite_alternate]' 
                        : 'h-1.5 bg-amber-400/40'
                    }`} 
                    style={{ height: isDhunPlaying ? '85%' : '35%', animationDelay: '0ms' }}
                  />
                  <span 
                    className={`w-[2px] rounded-full transition-all duration-300 ${
                      isDhunPlaying 
                        ? 'bg-amber-700 animate-[bounce_0.8s_infinite_alternate]' 
                        : 'h-2 bg-amber-400/40'
                    }`} 
                    style={{ height: isDhunPlaying ? '100%' : '55%', animationDelay: '150ms' }}
                  />
                  <span 
                    className={`w-[2px] rounded-full transition-all duration-300 ${
                      isDhunPlaying 
                        ? 'bg-amber-500 animate-[bounce_0.5s_infinite_alternate]' 
                        : 'h-2.5 bg-amber-400/40'
                    }`} 
                    style={{ height: isDhunPlaying ? '70%' : '40%', animationDelay: '300ms' }}
                  />
                  <span 
                    className={`w-[2px] rounded-full transition-all duration-300 ${
                      isDhunPlaying 
                        ? 'bg-amber-700 animate-[bounce_0.7s_infinite_alternate]' 
                        : 'h-1.5 bg-amber-400/40'
                    }`} 
                    style={{ height: isDhunPlaying ? '90%' : '50%', animationDelay: '200ms' }}
                  />
                  <span 
                    className={`w-[2px] rounded-full transition-all duration-300 ${
                      isDhunPlaying 
                        ? 'bg-amber-600 animate-[bounce_0.9s_infinite_alternate]' 
                        : 'h-1 bg-amber-400/40'
                    }`} 
                    style={{ height: isDhunPlaying ? '75%' : '30%', animationDelay: '100ms' }}
                  />
                </div>

                <span 
                  style={{ color: theme.sacredMaroon }}
                  className="text-[0.6875rem] font-bold font-serif whitespace-nowrap flex items-center gap-1"
                >
                  {isDhunPlaying ? (
                    <>
                      <Volume2 className="w-3 h-3 text-amber-700 animate-pulse" />
                      <span>{language === 'pb' ? 'ਧੁਨ ਚਾਲੂ' : language === 'en' ? 'Live' : 'धुन चालू'}</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-2.5 h-2.5 text-amber-800 fill-amber-800" />
                      <span>{language === 'pb' ? 'ਅਖੰਡ ਧੁਨ' : language === 'en' ? 'Play Dhun' : 'सत्यनाम धुन'}</span>
                    </>
                  )}
                </span>
              </button>

            </div>
          </div>

          {/* Right Move Arrow Button */}
          <button
            type="button"
            onClick={() => scrollBar2('right')}
            className={`absolute right-1 top-1/2 -translate-y-1/2 z-40 h-6.5 w-6.5 sm:h-7 sm:w-7 rounded-full bg-amber-500/25 hover:bg-amber-500/45 text-amber-900 dark:text-amber-100 flex items-center justify-center transition-all cursor-pointer backdrop-blur-md border border-amber-500/50 shadow-md active:scale-90 hover:scale-110 ${
              bar2CanScrollRight ? 'opacity-100 shadow-amber-500/20' : 'opacity-40 hover:opacity-80'
            }`}
            title={language === 'pb' ? 'ਸੱਜੇ ਪਾਸੇ ਖਿਸਕਾਓ (Move Right) ►' : language === 'en' ? 'Move Right ►' : 'दायीं ओर खिसकाएं (Move Right) ►'}
            aria-label="Move bar right"
          >
            <ChevronRight className="w-3.5 h-3.5 drop-shadow-xs" />
          </button>

          {/* Move Indicator Dots / Quick Glide Controls */}
          <div className="flex items-center justify-center gap-1.5 pb-0.5 -mt-0.5 select-none">
            <span className="text-[0.53rem] font-bold text-amber-800/70 dark:text-amber-200/70 tracking-wider flex items-center gap-0.5">
              <span>⇄</span>
              <span>{language === 'pb' ? 'ਖਿਸਕਾਓ' : language === 'en' ? 'Move' : 'खिसकाएं'}</span>
            </span>
            <button
              type="button"
              onClick={() => scrollBar2('start')}
              className={`h-1 rounded-full transition-all cursor-pointer ${
                !bar2CanScrollLeft ? 'w-3.5 bg-amber-600 dark:bg-amber-400' : 'w-1.5 bg-amber-400/40 hover:bg-amber-500'
              }`}
              title={language === 'pb' ? '੧. ਅਖੰਡ ਸਤ੍ਯਨਾਮ' : language === 'en' ? '1. Akhand Satyanaam' : '१. अखंड सत्यनाम'}
            />
            <button
              type="button"
              onClick={() => scrollBar2('center')}
              className={`h-1 rounded-full transition-all cursor-pointer ${
                bar2CanScrollLeft && bar2CanScrollRight ? 'w-3.5 bg-amber-600 dark:bg-amber-400' : 'w-1.5 bg-amber-400/40 hover:bg-amber-500'
              }`}
              title={language === 'pb' ? '੨. ਪਾਵਨ ਮਹਾਮੰਤਰ' : language === 'en' ? '2. Sacred Mahamantra' : '२. पावन महामंत्र'}
            />
            <button
              type="button"
              onClick={() => scrollBar2('end')}
              className={`h-1 rounded-full transition-all cursor-pointer ${
                !bar2CanScrollRight ? 'w-3.5 bg-amber-600 dark:bg-amber-400' : 'w-1.5 bg-amber-400/40 hover:bg-amber-500'
              }`}
              title={language === 'pb' ? '੩. ਪਾਵਨ ਧੁਨ ਤੇ ਸ਼ਬਦ' : language === 'en' ? '3. Dhun & Verses' : '३. पावन धुन एवं पद'}
            />
          </div>
        </div>

        </SacredHeaderContainer>
      )}

      {/* Sidebar Drawer */}
      <AnimatePresence>
        {isSidebarOpen && (
          <>
            {/* Overlay (above fixed top bar z-[210]) */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsSidebarOpen(false)}
              className="fixed inset-0 bg-black/45 backdrop-blur-sm z-[220]"
            />
            
              {/* Sidebar Content */}
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed inset-y-0 left-0 w-[310px] sm:w-[360px] z-[221] shadow-2xl flex flex-col"
              style={{ backgroundColor: theme.cardBg }}
            >
              {/* Sidebar Header with Saheb World Branding */}
              <div
                className="px-4 pb-3.5 pt-[max(0.875rem,env(safe-area-inset-top))] border-b flex flex-col gap-2 shrink-0"
                style={{ borderColor: theme.cardBorder, backgroundColor: theme.stepActiveBg }}
              >
                {/* Top Center Satyanaam in Sidebar */}
                <div className="text-center w-full flex justify-center py-0.5 min-h-[26px]">
                  <SatyanaamBanner language={language} size="sm" color={theme.sacredMaroon} />
                </div>

                <div className="flex items-center justify-between">
                  <div 
                    onClick={() => {
                      handleNavClick('daily');
                      setIsSidebarOpen(false);
                    }}
                    className="flex items-center gap-3 cursor-pointer select-none group"
                  >
                      <div 
                        className="w-10 h-10 rounded-full border-2 shrink-0 group-hover:scale-105 transition shadow-sm overflow-hidden flex items-center justify-center bg-[#FFFDF8]" 
                        style={{ borderColor: theme.accentGold }}
                      >
                        <img
                          src="/images/saheb_world_logo_main.webp"
                          onError={(e) => {
                            e.currentTarget.src = '/pwa-maskable-512x512.webp';
                          }}
                          alt={t.appName}
                          className="w-full h-full object-cover scale-[1.03]"
                        />
                      </div>
                    <div className="flex flex-col">
                      <span className="font-black font-serif text-base leading-tight tracking-tight" style={{ color: theme.sacredMaroon }}>
                        {t.appName}
                      </span>
                    </div>
                  </div>
                  <button 
                    id="sidebar-close-btn"
                    onClick={() => setIsSidebarOpen(false)}
                    style={{
                      backgroundColor: theme.accentGoldLight,
                      borderColor: theme.accentGold,
                      color: theme.sacredMaroon,
                    }}
                    className="p-2 rounded-xl border flex items-center justify-center hover:scale-105 transition-all duration-200 cursor-pointer shadow-xs active:scale-95 group"
                    title={t.closeSidebar}
                    aria-label="Close sidebar"
                  >
                    <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform duration-200" />
                  </button>
                </div>
              </div>

              {/* Sidebar Nav Items */}
              <div
                lang={language === 'pb' ? 'pa' : language}
                data-lang={language}
                className="flex-1 overflow-y-auto p-3.5 sm:p-4 space-y-3 custom-scrollbar"
              >

                {/* Sidebar Language Selection Control */}
                <div 
                  className="p-3 rounded-2xl border flex flex-col gap-2 mb-2 shadow-2xs select-none"
                  style={{ backgroundColor: theme.stepActiveBg, borderColor: theme.accentGold }}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black font-serif flex items-center gap-1.5" style={{ color: theme.sacredMaroon }}>
                      <Languages className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                      <span>{language === 'pb' ? 'ਭਾਸ਼ਾ ਚੁਣੋ' : language === 'en' ? 'Select Language' : 'भाषा चयन'}</span>
                    </span>
                  </div>
                  <div 
                    className="grid grid-cols-3 gap-1 p-0.5 rounded-xl border backdrop-blur-md" 
                    style={{ 
                      borderColor: theme.mode === 'mystic_dark' ? '#F59E0B' : theme.accentGold,
                      backgroundColor: theme.cardBg
                    }}
                  >
                    {[
                      { id: 'hi' as Language, label: 'हिंदी' },
                      { id: 'pb' as Language, label: 'ਪੰਜਾਬੀ' },
                      { id: 'en' as Language, label: 'English' },
                    ].map((langItem) => {
                      const isSelected = language === langItem.id;
                      return (
                        <button
                          key={langItem.id}
                          id={`sidebar-lang-btn-${langItem.id}`}
                          onClick={() => onSelectLanguage(langItem.id)}
                          style={{
                            backgroundColor: isSelected ? theme.buttonPrimaryBg : 'transparent',
                            color: isSelected ? theme.buttonPrimaryText : theme.textPrimary,
                          }}
                          className={`py-1.5 px-1 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1 cursor-pointer ${
                            isSelected ? 'shadow-xs font-black' : 'hover:bg-amber-50 dark:hover:bg-zinc-800'
                          }`}
                          title={langItem.label}
                        >
                          <span>{langItem.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Saheb World Primary Sanctuary Tab in Menu */}
                <button
                  id="sidebar-item-saheb-world-home"
                  onClick={() => {
                    handleNavClick('daily');
                    setIsSidebarOpen(false);
                  }}
                  style={{
                    backgroundColor: currentView === 'daily' ? theme.stepActiveBg : theme.accentGoldLight,
                    borderColor: theme.accentGold,
                    color: theme.sacredMaroon,
                  }}
                  className="w-full px-3.5 py-2.5 rounded-2xl flex items-center gap-3 transition-all border shadow-xs text-left cursor-pointer mb-2"
                >
                  <div className="w-7 h-7 rounded-full border border-amber-300 dark:border-amber-700 bg-amber-100 shrink-0"></div>
                  <div className="flex flex-col min-w-0">
                    <span className="text-xs sm:text-sm font-black font-serif leading-tight truncate">
                      {t.appName} {language === 'pb' ? '(ਮੁੱਖ ਧਾਮ)' : language === 'en' ? '(Main Sanctuary)' : '(मुख्य धाम)'}
                    </span>
                    <span className="text-[0.625rem] font-semibold opacity-80 truncate">{t.appSubtitle}</span>
                  </div>
                  {currentView === 'daily' && <div className="ml-auto w-2 h-2 rounded-full bg-amber-500 shrink-0" />}
                </button>


                
                {/* 1-Tap Sahaj Mode Pill Toggle in Drawer */}
                <button
                  type="button"
                  id="sidebar-quick-sahaj-toggle"
                  onClick={() => {
                    sacredHaptics.lightTap();
                    setIsSahajMode(!isSahajMode);
                  }}
                  style={{
                    backgroundColor: isSahajMode ? theme.buttonPrimaryBg : theme.bgSecondary,
                    borderColor: isSahajMode ? theme.buttonPrimaryBg : theme.cardBorder,
                    color: isSahajMode ? theme.buttonPrimaryText : theme.sacredMaroon,
                  }}
                  className="w-full px-3.5 py-2.5 rounded-2xl border flex items-center justify-between gap-2 mb-2.5 shadow-2xs transition cursor-pointer"
                >
                  <span className="flex items-center gap-2 text-xs font-serif font-bold min-w-0">
                    <Sparkles className={`w-4 h-4 shrink-0 ${isSahajMode ? 'animate-pulse' : 'text-amber-600'}`} />
                    <span className="truncate">
                      {language === 'pb'
                        ? 'ਸਹਿਜ ਮੋਡ (੭ ਨਿੱਤ ਸਾਧਨਾ)'
                        : language === 'en'
                        ? 'Sahaj Mode (7 Essentials)'
                        : 'सहज मोड (७ नित्य साधना)'}
                    </span>
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-black/10 dark:bg-white/15 shrink-0">
                    {isSahajMode ? 'ON' : 'OFF'}
                  </span>
                </button>

                {/* Expand / Collapse All 6 Sidebar Drawers (Only in Grouped View) */}
                {!isSahajMode && (
                  <div className="space-y-2 mb-2.5">
                    <div
                      className="grid grid-cols-2 gap-1 p-0.5 rounded-xl border"
                      style={{
                        borderColor: theme.accentGold,
                        backgroundColor: theme.cardBg,
                      }}
                    >
                      <button
                        type="button"
                        id="sidebar-mode-serial-btn"
                        onClick={() => {
                          sacredHaptics.lightTap();
                          setSidebarViewMode('serial');
                        }}
                        style={{
                          backgroundColor: sidebarViewMode === 'serial' ? theme.buttonPrimaryBg : 'transparent',
                          color: sidebarViewMode === 'serial' ? theme.buttonPrimaryText : theme.textPrimary,
                        }}
                        className="py-1.5 px-2 rounded-lg text-[11px] font-serif font-bold transition cursor-pointer"
                      >
                        {language === 'pb' ? 'ਕ੍ਰਮ ੧–੬੦' : language === 'en' ? 'Order 1–60' : 'क्रम १–६०'}
                      </button>
                      <button
                        type="button"
                        id="sidebar-mode-grouped-btn"
                        onClick={() => {
                          sacredHaptics.lightTap();
                          setSidebarViewMode('grouped');
                        }}
                        style={{
                          backgroundColor: sidebarViewMode === 'grouped' ? theme.buttonPrimaryBg : 'transparent',
                          color: sidebarViewMode === 'grouped' ? theme.buttonPrimaryText : theme.textPrimary,
                        }}
                        className="py-1.5 px-2 rounded-lg text-[11px] font-serif font-bold transition cursor-pointer"
                      >
                        {language === 'pb' ? '੬ ਸ਼੍ਰੇਣੀਆਂ' : language === 'en' ? '6 Categories' : '६ श्रेणियाँ'}
                      </button>
                    </div>

                    {sidebarViewMode === 'grouped' && (
                      <button
                        type="button"
                        id="sidebar-toggle-all-drawers-btn"
                        onClick={toggleAllSidebarSections}
                        style={{
                          backgroundColor: theme.bgSecondary,
                          borderColor: theme.cardBorder,
                          color: theme.sacredMaroon,
                        }}
                        className="w-full px-3.5 py-2 rounded-2xl border flex items-center justify-between gap-2 shadow-2xs transition cursor-pointer hover:brightness-95"
                      >
                        <span className="text-xs font-serif font-bold">
                          {areAllSidebarSectionsCollapsed
                            ? language === 'pb'
                              ? 'ਸਾਰੇ ੬ ਭਾਗ ਖੋਲ੍ਹੋ'
                              : language === 'en'
                              ? 'Expand All 6 Sections'
                              : 'सभी ६ श्रेणियाँ खोलें'
                            : language === 'pb'
                            ? 'ਸਾਰੇ ੬ ਭਾਗ ਸਮੇਟੋ'
                            : language === 'en'
                            ? 'Collapse All 6 Sections'
                            : 'सभी ६ श्रेणियाँ समेटें'}
                        </span>
                        {areAllSidebarSectionsCollapsed ? (
                          <ChevronDown className="w-4 h-4 shrink-0" />
                        ) : (
                          <ChevronUp className="w-4 h-4 shrink-0" />
                        )}
                      </button>
                    )}
                  </div>
                )}

                {/* Pinned Core Foundation outside Slots 1..60 */}
                <button
                  type="button"
                  id="sidebar-pinned-mool-siddhant-btn"
                  onClick={() => {
                    sacredHaptics.mediumTap();
                    handleNavClick('mool-siddhant');
                  }}
                  style={{
                    backgroundColor: currentView === 'mool-siddhant' ? theme.stepActiveBg : theme.bgSecondary,
                    borderColor: '#D97706',
                    color: theme.sacredMaroon,
                  }}
                  className="w-full px-3 py-2.5 rounded-2xl border-2 flex items-center justify-between gap-2 shadow-xs transition hover:brightness-95 cursor-pointer text-left"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <Sparkles className="w-4 h-4 text-amber-600 shrink-0" />
                    <div className="min-w-0">
                      <span className="block text-[10px] font-black uppercase tracking-wider text-amber-700 dark:text-amber-300">
                        {language === 'pb' ? 'ਕੇਂਦਰੀ ਮੂਲ ਸਿਧਾਂਤ' : language === 'en' ? 'Pinned Core Principle' : 'केन्द्रीय मूल सिद्धांत'}
                      </span>
                      <span className="block text-xs font-serif font-bold truncate">
                        {language === 'pb'
                          ? 'ਮੂਲ ਸਿਧਾਂਤ: ਇੱਕ ਸਤਯਨਾਮ ਤੋਂ ਸਭ ਸਧੈ'
                          : language === 'en'
                          ? 'Core Principle: Master the One Satyanaam'
                          : 'मूल सिद्धांत: एक सत्यनाम से सब सधै'}
                      </span>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-amber-700 shrink-0" />
                </button>

                {/* ================= SERIAL 1..60 SIDE MENU (DEFAULT) OR 6 GROUPED CATEGORIES ================= */}
                {sidebarViewMode === 'serial' || isSahajMode ? (
                  <div className="space-y-1 pt-1" id="sidebar-serial-1-60-list">
                    {displayedFlatSlotItems.map((item) => {
                      const isActive =
                        !item.aboutSection &&
                        currentView === item.view &&
                        !item.granthSlug &&
                        !item.modalEvent &&
                        item.keyId !== 'slot-42-prashnottari';
                      const Icon = item.icon;

                      const activateSidebarItem = () => {
                        sacredHaptics.lightTap();
                        if (item.aboutSection) {
                          setIsSidebarOpen(false);
                          setAboutModalSection(item.aboutSection);
                          return;
                        }
                        if (item.modalEvent) {
                          setIsSidebarOpen(false);
                          window.dispatchEvent(new CustomEvent(item.modalEvent));
                          return;
                        }
                        if (item.granthSlug) {
                          setIsSidebarOpen(false);
                          window.dispatchEvent(
                            new CustomEvent('sahebworld_open_granth', {
                              detail: { granthSlug: item.granthSlug },
                            })
                          );
                          return;
                        }
                        handleNavClick(item.view);
                      };

                      return (
                        <button
                          key={item.keyId}
                          id={item.aboutSection ? item.keyId : undefined}
                          type="button"
                          onClick={activateSidebarItem}
                          style={{
                            backgroundColor: isActive ? theme.stepActiveBg : 'transparent',
                            borderColor: isActive ? theme.accentGold : 'transparent',
                            color: isActive ? theme.sacredMaroon : theme.textPrimary,
                          }}
                          className={`w-full px-3 py-2 rounded-xl flex items-center gap-2 transition-all border text-left cursor-pointer group ${
                            isActive ? 'font-bold shadow-2xs' : 'border-transparent hover:bg-black/5 dark:hover:bg-white/5'
                          }`}
                        >
                          <div
                            className={`p-1.5 rounded-lg shrink-0 transition-transform group-hover:scale-105 ${
                              isActive ? 'bg-white/80 dark:bg-zinc-800 shadow-inner' : 'bg-black/5 dark:bg-white/5'
                            }`}
                          >
                            <Icon className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400" />
                          </div>
                          <span className="text-xs sm:text-[12.5px] font-serif leading-snug py-0.5 flex-1 break-words line-clamp-2">
                            {item.label[language] || item.label.hi}
                          </span>
                          <span
                            className="text-[0.5625rem] font-mono font-bold px-1.5 py-0.5 rounded-md border shrink-0 tabular-nums whitespace-nowrap"
                            style={{
                              backgroundColor: isActive ? 'rgba(217, 119, 6, 0.16)' : 'rgba(180, 83, 9, 0.08)',
                              borderColor: 'rgba(217, 119, 6, 0.28)',
                              color: theme.sacredMaroon,
                            }}
                          >
                            Slot #{item.slotNumber}
                          </span>
                          {isActive && <div className="ml-0.5 w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="space-y-4 pt-1">
                    {displayedSidebarSections.map((section) => {
                      const isCollapsed = collapsedSections[section.id];

                      return (
                        <div
                          key={section.id}
                          className="rounded-2xl border p-2 shadow-2xs transition-all space-y-1.5"
                          style={{
                            backgroundColor: 'rgba(0,0,0,0.015)',
                            borderColor: theme.cardBorder,
                          }}
                        >
                          {/* Section Header Button */}
                          <button
                            type="button"
                            onClick={() => toggleSectionCollapse(section.id)}
                            style={{
                              backgroundColor: theme.stepActiveBg,
                              borderColor: theme.accentGold,
                              color: theme.sacredMaroon,
                            }}
                            className="w-full px-3 py-2 rounded-xl border flex items-center justify-between gap-2 shadow-2xs cursor-pointer select-none transition-all hover:brightness-95 group"
                          >
                            <div className="flex items-center gap-2 text-left min-w-0">
                              <span className="font-serif font-black text-amber-800 dark:text-amber-300 text-xs shrink-0 leading-relaxed">
                                {section.numberPrefix[language] || section.numberPrefix.hi}
                              </span>
                              <span className="font-serif font-black text-xs sm:text-[0.8125rem] leading-relaxed py-0.5 break-words">
                                {section.title[language] || section.title.hi}
                              </span>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <span className="text-[0.625rem] px-1.5 py-0.5 rounded-md font-bold bg-amber-500/15 border border-amber-500/30 text-amber-900 dark:text-amber-200 tabular-nums">
                                {section.items.length}
                              </span>
                              {isCollapsed ? (
                                <ChevronDown className="w-3.5 h-3.5 text-amber-700 transition-transform group-hover:scale-110" />
                              ) : (
                                <ChevronUp className="w-3.5 h-3.5 text-amber-700 transition-transform group-hover:scale-110" />
                              )}
                            </div>
                          </button>

                          {/* Section Items */}
                          {!isCollapsed && (
                            <div className="space-y-1 pt-1">
                              {section.items.map((item) => {
                                const isActive =
                                  !item.aboutSection &&
                                  currentView === item.view &&
                                  !item.granthSlug &&
                                  !item.modalEvent &&
                                  item.keyId !== 'slot-42-prashnottari';
                                const Icon = item.icon;

                                const activateSidebarItem = () => {
                                  sacredHaptics.lightTap();
                                  if (item.aboutSection) {
                                    setIsSidebarOpen(false);
                                    setAboutModalSection(item.aboutSection);
                                    return;
                                  }
                                  if (item.modalEvent) {
                                    setIsSidebarOpen(false);
                                    window.dispatchEvent(new CustomEvent(item.modalEvent));
                                    return;
                                  }
                                  if (item.granthSlug) {
                                    setIsSidebarOpen(false);
                                    window.dispatchEvent(
                                      new CustomEvent('sahebworld_open_granth', {
                                        detail: { granthSlug: item.granthSlug },
                                      })
                                    );
                                    return;
                                  }
                                  handleNavClick(item.view);
                                };

                                return (
                                  <button
                                    key={item.keyId}
                                    id={item.aboutSection ? item.keyId : undefined}
                                    type="button"
                                    onClick={activateSidebarItem}
                                    style={{
                                      backgroundColor: isActive ? theme.stepActiveBg : 'transparent',
                                      borderColor: isActive ? theme.accentGold : 'transparent',
                                      color: isActive ? theme.sacredMaroon : theme.textPrimary,
                                    }}
                                    className={`w-full px-3 py-2 rounded-xl flex items-center gap-2 transition-all border text-left cursor-pointer group ${
                                      isActive ? 'font-bold shadow-2xs' : 'border-transparent hover:bg-black/5 dark:hover:bg-white/5'
                                    }`}
                                  >
                                    <div
                                      className={`p-1.5 rounded-lg shrink-0 transition-transform group-hover:scale-105 ${
                                        isActive ? 'bg-white/80 dark:bg-zinc-800 shadow-inner' : 'bg-black/5 dark:bg-white/5'
                                      }`}
                                    >
                                      <Icon className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400" />
                                    </div>
                                    <span className="text-xs sm:text-[12.5px] font-serif leading-snug py-0.5 flex-1 break-words line-clamp-2">
                                      {item.label[language] || item.label.hi}
                                    </span>
                                    <span
                                      className="text-[0.5625rem] font-mono font-bold px-1.5 py-0.5 rounded-md border shrink-0 tabular-nums whitespace-nowrap"
                                      style={{
                                        backgroundColor: isActive ? 'rgba(217, 119, 6, 0.16)' : 'rgba(180, 83, 9, 0.08)',
                                        borderColor: 'rgba(217, 119, 6, 0.28)',
                                        color: theme.sacredMaroon,
                                      }}
                                    >
                                      Slot #{item.slotNumber}
                                    </span>
                                    {isActive && <div className="ml-0.5 w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />}
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Sahaj Mode Indicator in Sidebar */}
                {isSahajMode && (
                  <div
                    onClick={() => {
                      setIsSidebarOpen(false);
                      onOpenSettings();
                    }}
                    style={{
                      backgroundColor: theme.accentGoldLight,
                      borderColor: theme.accentGold,
                      color: theme.sacredMaroon,
                    }}
                    className="p-3 rounded-2xl border flex items-center gap-3 cursor-pointer mt-3 shadow-xs hover:opacity-90 transition"
                  >
                    <Sparkles className="w-4 h-4 text-amber-600 shrink-0 animate-pulse" />
                    <div className="text-left">
                      <p className="text-xs font-bold font-serif">{t.sahajModeBadge}</p>
                      <p className="text-[0.625rem] opacity-85 leading-tight">{t.sahajModeSubtitle}</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Sidebar Footer */}
              <div 
                style={{ 
                  borderColor: theme.cardBorder, 
                  backgroundColor: theme.stepActiveBg 
                }} 
                className="px-4 pt-3 pb-[max(0.875rem,env(safe-area-inset-bottom))] border-t text-center space-y-2 shrink-0"
              >
                <div className="relative flex items-center justify-center py-0.5 min-h-[24px] pl-10 pr-2">
                  <span
                    id="sidebar-version-label"
                    data-admin-version-trigger="true"
                    onClick={handleVersionFooterTap}
                    style={{ color: theme.textMuted, touchAction: 'manipulation' }}
                    className="absolute left-0 top-1/2 -translate-y-1/2 text-[10px] font-mono opacity-60 hover:opacity-80 transition select-none cursor-default px-1.5 py-1 leading-none"
                    aria-label="Version 1.0.0"
                  >
                    v1.0.0
                  </span>
                  <SahebBandagiFooter language={language} size="xs" color={theme.sacredMaroon} />
                </div>
                <div className="flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setIsSidebarOpen(false);
                      sacredHaptics.lightTap();
                      setShowSeekerProfileModal(true);
                    }}
                    style={{ color: theme.sacredMaroon }}
                    className="inline-flex items-center justify-center gap-1 text-[11px] font-bold font-serif opacity-90 hover:opacity-100 transition cursor-pointer"
                  >
                    <UserCheck className="w-3.5 h-3.5 text-amber-700 dark:text-amber-300" />
                    <span>{language === 'pb' ? 'ਸਾਧਕ ਪ੍ਰੋਫ਼ਾਈਲ' : language === 'en' ? 'Seeker Profile' : 'साधक प्रोफ़ाइल'}</span>
                  </button>
                  <button
                    type="button"
                    id="sidebar-open-settings-btn"
                    onClick={() => {
                      setIsSidebarOpen(false);
                      sacredHaptics.lightTap();
                      onOpenSettings();
                    }}
                    style={{ color: theme.sacredMaroon }}
                    className="inline-flex items-center justify-center gap-1 text-[11px] font-bold font-serif opacity-90 hover:opacity-100 transition cursor-pointer"
                  >
                    <Settings className="w-3.5 h-3.5 text-amber-700 dark:text-amber-300" />
                    <span>{language === 'pb' ? 'ਸੈਟਿੰਗਜ਼' : language === 'en' ? 'Settings' : 'सेटिंग्स'}</span>
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Main App Body - Mobile-safe padding & horizontal clip so sticky Return headers freeze cleanly */}
      <main className="flex-1 w-full max-w-full mx-auto px-2 xs:px-3 sm:px-4 py-2 sm:py-4 pb-12 sm:pb-14 overflow-x-clip transition-all duration-300">
        {children}
      </main>

      {/* Global Sacred In-App Notification Banner (visible across all views & modals) */}
      <AnimatePresence>
        {inAppNotification && (
          <motion.div
            key={inAppNotification.id}
            initial={{ opacity: 0, y: -24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.96 }}
            transition={{ duration: 0.22 }}
            role="status"
            aria-live="polite"
            style={{
              backgroundColor: isDarkMode ? '#1F1711' : '#FFFDF8',
              borderColor: theme.accentGold,
              color: theme.textPrimary,
            }}
            className="fixed top-[max(0.75rem,env(safe-area-inset-top))] left-1/2 -translate-x-1/2 z-[10060] w-[calc(100%-1.5rem)] max-w-md border-2 rounded-2xl shadow-2xl p-3.5 flex items-start gap-3 print:hidden"
          >
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center text-white shrink-0 shadow-xs mt-0.5"
              style={{ backgroundColor: theme.sacredMaroon }}
            >
              <Bell className="w-4 h-4" />
            </div>
            <div className="min-w-0 flex-1 space-y-0.5">
              <div className="flex items-center justify-between gap-2">
                <p
                  className="text-xs font-black font-serif leading-snug truncate"
                  style={{ color: theme.sacredMaroon }}
                >
                  {inAppNotification.title}
                </p>
                {inAppNotification.timeLabel && (
                  <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-800 dark:text-amber-200 shrink-0">
                    {inAppNotification.timeLabel}
                  </span>
                )}
              </div>
              <p className="text-xs font-serif opacity-90 leading-snug">
                {inAppNotification.body}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                if (inAppNotifTimerRef.current) clearTimeout(inAppNotifTimerRef.current);
                setInAppNotification(null);
              }}
              className="p-1 rounded-lg opacity-65 hover:opacity-100 hover:bg-black/5 cursor-pointer shrink-0"
              aria-label="Close notification"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Non-intrusive Clipboard Confirmation Banner after Share App click */}
      {shareFallbackBanner && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[120] w-[calc(100%-2rem)] max-w-md bg-[#FFFDF9] dark:bg-stone-900 border-2 border-amber-600 shadow-2xl rounded-2xl p-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <p className="text-xs sm:text-sm font-serif font-bold text-stone-900 dark:text-amber-100 leading-snug">
              {language === 'pb'
                ? 'ਸੱਦਾ ਸੁਨੇਹਾ ਤੇ ਲਿੰਕ ਕਾਪੀ ਹੋ ਗਿਆ!'
                : language === 'en'
                ? 'App link & message copied!'
                : 'पावन निमंत्रण संदेश व लाइव लिंक कॉपी हो गया!'}
            </p>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setShareFallbackBanner(null)}
              className="p-1.5 rounded-lg text-stone-500 hover:bg-black/5 cursor-pointer"
              aria-label="Close notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}



      {/* Natural Bottom Sacred Footer - Hidden in Full-Screen Reading Mode (except Home) & Nitnem Gutka View */}
      {(!isFullscreen || currentView === 'daily') && !effectiveZenMode && currentView !== 'nitnem-gutka' && (
        <footer
          id="sacred-foot-bar"
          style={{
            backgroundColor: globalWallpaper
              ? (isDarkMode ? 'rgba(18, 16, 14, 0.78)' : 'rgba(255, 253, 249, 0.84)')
              : theme.cardBg,
            borderColor: theme.accentGold,
          }}
          className={`w-full border-t select-none print:hidden mt-auto ${globalWallpaper ? 'backdrop-blur-md' : ''}`}
        >
          <div className="max-w-6xl mx-auto px-3 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-2">
            {/* Left: Quick Dhun Audio ("सत्यनाम पावन धुन") directly above Bottom Sticky Bar */}
            <div className="flex items-center gap-1.5">
              <button
                id="footbar-dhun-toggle"
                type="button"
                onClick={onToggleDhun}
                className="px-2.5 py-1.5 rounded-lg text-xs font-bold font-serif flex items-center gap-1.5 transition-all cursor-pointer border shadow-xs"
                style={
                  isDhunPlaying
                    ? { backgroundColor: theme.buttonPrimaryBg, color: theme.buttonPrimaryText, borderColor: theme.accentGold }
                    : { backgroundColor: theme.bgSecondary, color: theme.sacredMaroon, borderColor: theme.cardBorder }
                }
                aria-label={
                  isDhunPlaying
                    ? language === 'pb'
                      ? 'ਧੁਨ ਰੋਕੋ'
                      : language === 'en'
                      ? 'Pause Dhun'
                      : 'धुन बंद करें'
                    : language === 'pb'
                    ? 'ਧੁਨ ਚਲਾਓ'
                    : language === 'en'
                    ? 'Play Dhun'
                    : 'धुन बजाएं'
                }
              >
                {isDhunPlaying ? <Volume2 size={13} /> : <VolumeX size={13} />}
                <span>{t.dhunTitle}</span>
              </button>
            </div>

            <span className="text-xs sm:text-sm font-black font-serif tracking-wide opacity-80" style={{ color: theme.sacredMaroon }}>
              साहेब वर्ल्ड • Saheb World
            </span>
          </div>

        {/* Footbar Branding Details in Page Flow (No duplicate Saheb Bandagi line) */}
        <div 
          style={{ color: theme.sacredMaroon, backgroundColor: 'rgba(0,0,0,0.03)' }}
          className="w-full text-center py-2.5 px-4 border-t border-black/5 dark:border-white/5"
        >
          <p className="w-full max-w-full mx-auto px-1 text-[0.6875rem] sm:text-xs font-black tracking-normal opacity-75 font-serif whitespace-normal break-words leading-relaxed">
            {t?.footerDescription || ''}
          </p>
          <div
            style={{ color: theme.textMuted }}
            className="text-[0.625rem] sm:text-xs font-serif flex items-center justify-center gap-2 pt-1.5 flex-wrap"
          >
            <span className="font-black text-amber-900 dark:text-amber-200 tracking-wide">साहेब वर्ल्ड • Saheb World</span>
            <span className="opacity-40 select-none">•</span>
            <span className="font-bold tracking-tighter uppercase font-sans text-[0.5625rem] opacity-75">{t.pwaTag}</span>
            <span className="opacity-40 select-none">•</span>
            <button
              type="button"
              onClick={onOpenSettings}
              className="cursor-pointer hover:underline font-bold text-amber-900 dark:text-amber-400 text-[0.5625rem] font-sans"
            >
              {t.themeLanguageSettings}
            </button>
            <span className="opacity-40 select-none">•</span>
            <button
              id="footer-user-guide-btn"
              type="button"
              onClick={() => setAboutModalSection('guide')}
              className="cursor-pointer hover:underline font-bold text-amber-900 dark:text-amber-400 text-[0.5625rem] font-sans"
            >
              {language === 'pb' ? 'ਮਾਰਗਦਰਸ਼ਿਕਾ (User Guide)' : language === 'en' ? 'User Guide' : 'उपयोगकर्ता मार्गदर्शिका (User Guide)'}
            </button>
            <span className="opacity-40 select-none">•</span>
            <button
              id="footer-about-us-btn"
              type="button"
              onClick={() => setAboutModalSection('about')}
              className="cursor-pointer hover:underline font-bold text-amber-900 dark:text-amber-400 text-[0.5625rem] font-sans"
            >
              {language === 'pb' ? 'ਸਾਡੇ ਬਾਰੇ (About Us)' : language === 'en' ? 'About Us' : 'हमारे बारे में (About Us)'}
            </button>
            <span className="opacity-40 select-none">•</span>
            <button
              id="footer-disclaimer-btn"
              type="button"
              onClick={() => setAboutModalSection('disclaimer')}
              className="cursor-pointer hover:underline font-bold text-amber-900 dark:text-amber-400 text-[0.5625rem] font-sans"
            >
              {language === 'pb' ? 'ਅਸਵੀਕਾਰਤਾ (Disclaimer)' : language === 'en' ? 'Disclaimer' : 'अस्वीकरण (Disclaimer)'}
            </button>
            <span className="opacity-40 select-none">•</span>
            <button
              id="footer-privacy-policy-btn"
              type="button"
              onClick={() => setAboutModalSection('privacy')}
              className="cursor-pointer hover:underline font-bold text-amber-900 dark:text-amber-400 text-[0.5625rem] font-sans"
            >
              {language === 'pb' ? 'ਗੋਪਨੀਯਤਾ ਨੀਤੀ (Privacy Policy)' : language === 'en' ? 'Privacy Policy' : 'गोपनीयता नीति (Privacy Policy)'}
            </button>
          </div>
        </div>
      </footer>
      )}

      {/* 🧭 Compact, Movable Floating Scroll Up/Down Control */}
      {showScrollControls && !effectiveZenMode && (
        <aside
          id="floating-quick-scroll-pill"
          ref={(node) => {
            scrollPillDrag.elementRef.current = node;
          }}
          aria-label="Scroll Navigation"
          onPointerDown={(e) => {
            scrollPillDrag.beginDrag(e.clientX, e.clientY, e.pointerId, e.currentTarget);
          }}
          onPointerMove={(e) => {
            const asideEl = e.currentTarget;
            const pid = e.pointerId;
            scrollPillDrag.moveDrag(e.clientX, e.clientY, () => {
              if (longPressTimerRef.current) clearTimeout(longPressTimerRef.current);
              isLongPressingRef.current = false;
              stopContinuousScroll();
              try {
                asideEl.setPointerCapture(pid);
              } catch {}
            });
          }}
          onPointerUp={(e) => {
            try {
              if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                e.currentTarget.releasePointerCapture(e.pointerId);
              }
            } catch {}
            scrollPillDrag.endDrag();
          }}
          onPointerCancel={(e) => {
            try {
              if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                e.currentTarget.releasePointerCapture(e.pointerId);
              }
            } catch {}
            scrollPillDrag.endDrag();
          }}
          style={{
            backgroundColor: '#7C1D00',
            borderColor: '#F59E0B',
            color: '#FFFBEB',
            ...(scrollPillDrag.position
              ? {
                  left: `${scrollPillDrag.position.x}px`,
                  top: `${scrollPillDrag.position.y}px`,
                  right: 'auto',
                  bottom: 'auto',
                }
              : {}),
          }}
          className={`fixed z-[45] flex flex-col items-center gap-0.5 p-0.5 rounded-full border-[1.5px] shadow-xl select-none print:hidden touch-none ${
            scrollPillDrag.position ? '' : 'bottom-[108px] right-2.5 sm:right-3.5'
          } ${scrollPillDrag.isDragging ? 'cursor-grabbing ring-2 ring-amber-300/80 scale-105 opacity-95' : 'cursor-grab opacity-90 hover:opacity-100'}`}
          title={
            language === 'pb'
              ? 'ਖਿਸਕਾਉਣ ਯੋਗ ਸਕ੍ਰੌਲ ਬਟਨ'
              : language === 'en'
              ? 'Movable Scroll Controls (Drag to move)'
              : 'खिसकाने योग्य स्क्रॉल बटन (ड्रैग करके कहीं भी रखें)'
          }
        >
          {/* Tiny visual grip dots */}
          <div className="flex items-center justify-center gap-[2px] pt-1 pb-0.5 pointer-events-none" aria-hidden="true">
            <span className="w-[3px] h-[3px] rounded-full bg-amber-300/80" />
            <span className="w-[3px] h-[3px] rounded-full bg-amber-300/80" />
            <span className="w-[3px] h-[3px] rounded-full bg-amber-300/80" />
          </div>

          {/* Scroll Up Button - Compact 32x32, Tap for Glide / Double-tap for Top */}
          <button
            type="button"
            onPointerDown={() => {
              isLongPressingRef.current = false;
              if (longPressTimerRef.current) clearTimeout(longPressTimerRef.current);
              longPressTimerRef.current = window.setTimeout(() => {
                if (scrollPillDrag.hasMoved()) return;
                isLongPressingRef.current = true;
                startContinuousGlide('up', true);
              }, 260);
            }}
            onPointerUp={() => {
              if (longPressTimerRef.current) clearTimeout(longPressTimerRef.current);
              if (isLongPressingRef.current) {
                stopContinuousScroll();
                window.setTimeout(() => {
                  isLongPressingRef.current = false;
                }, 0);
              }
            }}
            onPointerCancel={() => {
              if (longPressTimerRef.current) clearTimeout(longPressTimerRef.current);
              if (isLongPressingRef.current) {
                stopContinuousScroll();
                isLongPressingRef.current = false;
              }
            }}
            onClick={() => {
              if (scrollPillDrag.consumeSuppressedClick()) return;
              if (isLongPressingRef.current) {
                isLongPressingRef.current = false;
                return;
              }
              if (continuousScrollDir === 'up') {
                stopContinuousScroll();
              } else {
                startContinuousGlide('up');
              }
            }}
            onDoubleClick={() => {
              if (scrollPillDrag.hasMoved()) return;
              scrollToTop();
            }}
            className={`w-8 h-8 min-w-[32px] min-h-[32px] rounded-full flex items-center justify-center transition-all cursor-pointer text-[#FFFBEB] shrink-0 active:scale-95 ${
              continuousScrollDir === 'up'
                ? 'bg-amber-400 text-stone-950 font-bold ring-2 ring-amber-300 animate-pulse'
                : 'hover:bg-amber-400/25'
            }`}
            title={
              language === 'pb'
                ? 'ਉੱਪਰ ਸਕ੍ਰੌਲ (ਟੈਪ: ਨਿਰੰਤਰ ਗਤੀ, ਡਬਲ ਕਲਿੱਕ: ਸਿਖਰ)'
                : language === 'en'
                ? 'Scroll Up (Tap: Smooth Glide, Double Tap: Top)'
                : 'ऊपर स्क्रॉल करें (टैप: निरंतर गति, डबल क्लिक: सबसे ऊपर)'
            }
            aria-label="Scroll Up"
          >
            <ChevronUp size={15} strokeWidth={2.8} className="shrink-0" />
          </button>

          {/* Active Glide Center Pause Button */}
          {continuousScrollDir !== null && (
            <button
              type="button"
              onClick={() => {
                if (scrollPillDrag.consumeSuppressedClick()) return;
                stopContinuousScroll();
              }}
              className="w-8 h-8 min-w-[32px] min-h-[32px] rounded-full flex items-center justify-center bg-amber-400 text-stone-950 font-bold shadow-md animate-pulse hover:bg-amber-300 active:scale-90 transition-all cursor-pointer shrink-0"
              title={
                language === 'pb'
                  ? 'ਗਤੀ ਰੋਕੋ'
                  : language === 'en'
                  ? 'Pause Glide'
                  : 'गति रोकें'
              }
              aria-label="Pause Auto-Scroll"
            >
              <Pause size={13} strokeWidth={3} className="fill-stone-950 text-stone-950" />
            </button>
          )}

          <div className="w-3.5 h-[1px] bg-amber-400/50 pointer-events-none" />

          {/* Scroll Down Button - Compact 32x32, Tap for Glide / Double-tap for Bottom */}
          <button
            type="button"
            onPointerDown={() => {
              isLongPressingRef.current = false;
              if (longPressTimerRef.current) clearTimeout(longPressTimerRef.current);
              longPressTimerRef.current = window.setTimeout(() => {
                if (scrollPillDrag.hasMoved()) return;
                isLongPressingRef.current = true;
                startContinuousGlide('down', true);
              }, 260);
            }}
            onPointerUp={() => {
              if (longPressTimerRef.current) clearTimeout(longPressTimerRef.current);
              if (isLongPressingRef.current) {
                stopContinuousScroll();
                window.setTimeout(() => {
                  isLongPressingRef.current = false;
                }, 0);
              }
            }}
            onPointerCancel={() => {
              if (longPressTimerRef.current) clearTimeout(longPressTimerRef.current);
              if (isLongPressingRef.current) {
                stopContinuousScroll();
                isLongPressingRef.current = false;
              }
            }}
            onClick={() => {
              if (scrollPillDrag.consumeSuppressedClick()) return;
              if (isLongPressingRef.current) {
                isLongPressingRef.current = false;
                return;
              }
              if (continuousScrollDir === 'down') {
                stopContinuousScroll();
              } else {
                startContinuousGlide('down');
              }
            }}
            onDoubleClick={() => {
              if (scrollPillDrag.hasMoved()) return;
              scrollToBottom();
            }}
            className={`w-8 h-8 min-w-[32px] min-h-[32px] rounded-full flex items-center justify-center transition-all cursor-pointer text-[#FFFBEB] shrink-0 active:scale-95 ${
              continuousScrollDir === 'down'
                ? 'bg-amber-400 text-stone-950 font-bold ring-2 ring-amber-300 animate-pulse'
                : 'hover:bg-amber-400/25'
            }`}
            title={
              language === 'pb'
                ? 'ਹੇਠਾਂ ਸਕ੍ਰੌਲ (ਟੈਪ: ਨਿਰੰਤਰ ਗਤੀ, ਡਬਲ ਕਲਿੱਕ: ਥੱਲੇ)'
                : language === 'en'
                ? 'Scroll Down (Tap: Smooth Glide, Double Tap: Bottom)'
                : 'नीचे स्क्रॉल करें (टैप: निरंतर गति, डबल क्लिक: सबसे नीचे)'
            }
            aria-label="Scroll Down"
          >
            <ChevronDown size={15} strokeWidth={2.8} className="shrink-0" />
          </button>
        </aside>
      )}

      {/* 🎵 Persistent Background Mini-Player for Peaceful Navigation */}
      <AnimatePresence>
        {(anyAudioPlaying || isDhunPlaying) && currentView !== 'dhun' && !effectiveZenMode && (
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 20, opacity: 0 }}
            className="fixed bottom-11 inset-x-3 sm:inset-x-auto sm:left-1/2 sm:-translate-x-1/2 z-[46] max-w-md w-[calc(100%-1.5rem)] sm:w-auto sm:min-w-[340px] px-3.5 py-2 rounded-2xl border border-amber-500/60 bg-stone-900/95 text-amber-100 shadow-2xl backdrop-blur-md flex items-center justify-between gap-3 select-none"
          >
            <div 
              onClick={() => handleNavClick('dhun')}
              className="flex items-center gap-2.5 min-w-0 cursor-pointer group flex-1"
            >
              <div className="w-8 h-8 rounded-full bg-amber-500/20 border border-amber-400/50 flex items-center justify-center shrink-0">
                <Volume2 className="w-4 h-4 text-amber-400 animate-pulse" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping shrink-0" />
                  <p className="text-xs font-serif font-black text-amber-200 truncate">
                    {satyanaamDhwaniEngine.getIsPlaying()
                      ? (language === 'pb' ? 'ਸਤਯਨਾਮ ਧੁਨੀ ਤੇ ਧਿਆਨ' : language === 'en' ? 'Satyanaam Dhwani & Meditation' : 'सत्यनाम ध्वनि एवं ध्यान')
                      : (activeAudioTitle || t.dhunTitle)}
                  </p>
                </div>
                <p className="text-[10px] text-amber-300/70 font-sans truncate">
                  {language === 'pb' ? 'ਬੈਕਗ੍ਰਾਊਂਡ ਵਿੱਚ ਚੱਲ ਰਿਹਾ ਹੈ • ਟੈਪ ਕਰੋ' : language === 'en' ? 'Playing in background • Tap to open' : 'पृष्ठभूमि में पावन गुंजन • देखने हेतु टैप करें'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  sacredHaptics.lightTap();
                  if (satyanaamDhwaniEngine.getIsPlaying()) {
                    satyanaamDhwaniEngine.stop();
                  }
                  if (satyanaamAudio.getIsAnyPlaying()) {
                    satyanaamAudio.pauseCustomTrack();
                  }
                  if (isDhunPlaying) {
                    onToggleDhun();
                  }
                }}
                className="w-8 h-8 rounded-full bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 flex items-center justify-center cursor-pointer transition border border-amber-500/30"
                title={language === 'pb' ? 'ਰੋਕੋ' : language === 'en' ? 'Pause' : 'विश्राम दें'}
                aria-label="Pause audio"
              >
                <Pause className="w-3.5 h-3.5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Movable Quick-Access 100% Offline Saheb Assistant Official Golden Emblem Button */}
      {!effectiveZenMode &&
        currentView !== 'nature-wallpaper' &&
        currentView !== 'vani-card-maker' && (
        <button
          id="floating-saheb-assistant-btn"
          ref={(node) => {
            assistantDrag.elementRef.current = node;
          }}
          type="button"
          onPointerDown={(e) => {
            assistantDrag.beginDrag(e.clientX, e.clientY, e.pointerId, e.currentTarget);
          }}
          onPointerMove={(e) => {
            const btnEl = e.currentTarget;
            const pid = e.pointerId;
            assistantDrag.moveDrag(e.clientX, e.clientY, () => {
              try {
                btnEl.setPointerCapture(pid);
              } catch {}
            });
          }}
          onPointerUp={(e) => {
            try {
              if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                e.currentTarget.releasePointerCapture(e.pointerId);
              }
            } catch {}
            assistantDrag.endDrag();
          }}
          onPointerCancel={(e) => {
            try {
              if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                e.currentTarget.releasePointerCapture(e.pointerId);
              }
            } catch {}
            assistantDrag.endDrag();
          }}
          onClick={() => {
            if (assistantDrag.consumeSuppressedClick()) return;
            sacredHaptics.lightTap();
            setShowSahebAssistantModal(true);
          }}
          style={{
            backgroundColor: '#7C1D00',
            borderColor: '#F59E0B',
            color: '#FFFBEB',
            ...(assistantDrag.position
              ? {
                  left: `${assistantDrag.position.x}px`,
                  top: `${assistantDrag.position.y}px`,
                  bottom: 'auto',
                  right: 'auto',
                }
              : {}),
          }}
          className={`fixed z-[45] w-10 h-10 sm:w-11 sm:h-11 rounded-full overflow-hidden border-2 shadow-xl flex items-center justify-center transition-transform select-none touch-none print:hidden ${
            assistantDrag.position
              ? ''
              : `left-3 sm:left-5 ${
                  [
                    'nitnem-gutka',
                    'grantha',
                    'sggs-kabir',
                    'swadhyay',
                    'ulatvasi',
                    'bhajan',
                    'daily-sakhi',
                    'kabir-sagar',
                    'bijak',
                    'sakhi-sangrah',
                    'granthavali',
                    'shabdawali',
                    'amritvani',
                    'vairagya-chetawani',
                    'santo-shabdai',
                  ].includes(currentView)
                    ? 'bottom-[104px] sm:bottom-[108px]'
                    : 'bottom-14'
                }`
          } ${assistantDrag.isDragging ? 'cursor-grabbing ring-2 ring-amber-300/80 scale-105' : 'cursor-grab hover:scale-105 active:scale-95'}`}
          title={
            language === 'pb'
              ? 'ਸਾਹੇਬ ਸਵਾਧਿਆਏ ਸਹਾਇਕ (ਖਿਸਕਾਓ ਜਾਂ ਟੈਪ ਕਰੋ)'
              : language === 'en'
              ? 'Saheb Assistant (Tap to open, drag to move)'
              : 'साहेब स्वाध्याय सहायक (खोलने हेतु टैप करें, ड्रैग करके कहीं भी रखें)'
          }
          aria-label="Saheb Assistant"
        >
          <img
            src="/images/saheb_world_logo_main.webp"
            onError={(e) => {
              e.currentTarget.src = '/pwa-maskable-512x512.webp';
            }}
            alt="Saheb World"
            draggable={false}
            className="w-full h-full object-cover scale-[1.03] pointer-events-none select-none"
          />
        </button>
      )}

      {/* Simplified Public PWA Install App Modal */}
      <AnimatePresence>
        {showInstallModal && !pwaStandalone && (
          <div
            className="saheb-modal-backdrop z-[9999] bg-black/70 backdrop-blur-md animate-fade-in"
            onClick={() => setShowInstallModal(false)}
          >
            <motion.div
              initial={{ scale: 0.92, opacity: 0, y: 18 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.92, opacity: 0, y: 18 }}
              onClick={(e) => e.stopPropagation()}
              style={{
                backgroundColor: theme.cardBg,
                borderColor: theme.accentGold,
              }}
              className="saheb-modal-dialog border-2 shadow-2xl"
              role="dialog"
              aria-modal="true"
              aria-label="Install Saheb World App"
            >
              {/* Modal Header */}
              <div
                style={{
                  backgroundColor: theme.buttonPrimaryBg,
                  color: theme.buttonPrimaryText,
                  borderColor: theme.accentGold,
                }}
                className="px-4 py-3 flex items-center justify-between gap-3 border-b shrink-0"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Smartphone className="w-5 h-5 shrink-0" />
                  <h3
                    className="text-sm sm:text-base font-black font-serif tracking-wide leading-tight truncate"
                    style={{ color: theme.buttonPrimaryText }}
                  >
                    {language === 'pb'
                      ? 'ਐਪ ਇੰਸਟਾਲ ਕਰੋ — ਸਾਹੇਬ ਵਰਲਡ'
                      : language === 'en'
                      ? 'Install App — Saheb World'
                      : 'ऐप इंस्टॉल करें — साहेब वर्ल्ड'}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowInstallModal(false)}
                  className="min-w-[40px] min-h-[40px] rounded-full hover:bg-black/15 flex items-center justify-center transition cursor-pointer shrink-0"
                  aria-label="Close Install Modal"
                >
                  <X className="w-5 h-5" style={{ color: theme.buttonPrimaryText }} />
                </button>
              </div>

              {/* Modal Body */}
              <div className="saheb-modal-body space-y-4 text-left">
                {installFeedbackToast && (
                  <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-3 rounded-2xl bg-emerald-500/15 border-2 border-emerald-500/40 text-emerald-950 dark:text-emerald-200 text-xs font-bold text-center flex items-center justify-center gap-2 shadow-sm"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span className="whitespace-pre-line">{installFeedbackToast}</span>
                  </motion.div>
                )}

                {/* Authentic Golden Saheb World App Card */}
                <div
                  style={{
                    backgroundColor: theme.mode === 'mystic_dark' ? '#18130E' : theme.stepActiveBg,
                    borderColor: theme.mode === 'mystic_dark' ? '#F59E0B' : theme.accentGold,
                  }}
                  className="p-4 sm:p-5 rounded-2xl border-2 text-center shadow-sm space-y-4"
                >
                  {/* Golden App Icon */}
                  <div className="flex flex-col items-center justify-center gap-2">
                    <div className="w-20 h-20 rounded-[22px] overflow-hidden border-2 border-amber-500/60 bg-[#FAF4E6] shadow-lg flex items-center justify-center">
                      <img
                        src="/images/saheb_world_logo_main.webp"
                        onError={(e) => {
                          e.currentTarget.src = '/pwa-maskable-512x512.webp';
                        }}
                        alt="Saheb World App Icon"
                        className="w-full h-full object-cover scale-[1.03]"
                      />
                    </div>
                    <div className="space-y-1">
                      <h4
                        className="text-base sm:text-lg font-black font-serif leading-snug"
                        style={{ color: theme.mode === 'mystic_dark' ? '#FFFDF7' : theme.sacredMaroon }}
                      >
                        {language === 'pb'
                          ? 'ਸਾਹੇਬ ਵਰਲਡ — ਸਤਗੁਰੂ ਕਬੀਰ ਸਵਾਧਿਆਇ'
                          : language === 'en'
                          ? 'Saheb World — Satguru Kabir Swadhyay'
                          : 'साहेब वर्ल्ड — सतगुरु कबीर स्वाध्याय'}
                      </h4>
                      <p className="text-xs sm:text-[13px] font-serif font-semibold text-amber-800 dark:text-amber-300 leading-relaxed">
                        {language === 'pb'
                          ? '100% ਆਫਲਾਈਨ • ਅਧਿਆਤਮਕ ਸਵਾਧਿਆਇ'
                          : language === 'en'
                          ? '100% Offline • Spiritual Swadhyay'
                          : '100% ऑफ़लाइन • आध्यात्मिक स्वाध्याय'}
                      </p>
                    </div>
                  </div>

                  <div className="pt-1 space-y-2.5">
                    <button
                      type="button"
                      id="modal-instant-install-btn"
                      onClick={handleModalInstantInstall}
                      style={{
                        backgroundColor: theme.buttonPrimaryBg,
                        color: theme.buttonPrimaryText,
                      }}
                      className="w-full min-h-[48px] py-3.5 px-4 rounded-xl font-black font-serif text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg hover:brightness-105 active:scale-[0.98] transition cursor-pointer"
                    >
                      <img
                        src="/images/saheb_world_logo_main.webp"
                        onError={(e) => {
                          e.currentTarget.src = '/pwa-maskable-512x512.webp';
                        }}
                        alt=""
                        aria-hidden="true"
                        className="w-5 h-5 rounded-full object-cover shrink-0 bg-[#FAF4E6]"
                      />
                      <span>
                        {language === 'pb'
                          ? 'ਐਪ ਇੰਸਟਾਲ ਕਰੋ'
                          : language === 'en'
                          ? 'Install App'
                          : 'ऐप इंस्टॉल करें'}
                      </span>
                    </button>

                    {isIOSDevice && (
                      <div className="p-3 rounded-xl border border-amber-500/40 bg-amber-500/10 text-left space-y-1">
                        <p
                          className="text-xs font-serif font-bold leading-relaxed"
                          style={{ color: theme.mode === 'mystic_dark' ? '#FDE68A' : theme.sacredMaroon }}
                        >
                          {language === 'pb'
                            ? 'iPhone / iPad (Safari) ਵਿੱਚ 2 ਕਦਮ:'
                            : language === 'en'
                            ? '2 Steps on iPhone / iPad (Safari):'
                            : 'iPhone / iPad (Safari) पर २ सरल चरण:'}
                        </p>
                        <p
                          className="text-xs font-serif font-semibold leading-relaxed"
                          style={{ color: theme.mode === 'mystic_dark' ? '#FDE68A' : theme.textSecondary }}
                        >
                          {language === 'pb'
                            ? '1. Safari ਵਿੱਚ Share (↑) ਬਟਨ ਦਬਾਓ\n2. "Add to Home Screen" ਚੁਣੋ'
                            : language === 'en'
                            ? '1. Tap the Safari Share (↑) button\n2. Choose "Add to Home Screen"'
                            : '1. Safari में नीचे Share (↑) बटन दबाएं\n2. "Add to Home Screen" चुनें'}
                        </p>
                      </div>
                    )}

                    {installGuideMessage && !isIOSDevice && (
                      <div className="p-3 rounded-xl border border-amber-500/40 bg-amber-500/10 text-left space-y-2">
                        <p
                          className="text-xs font-serif font-semibold leading-relaxed whitespace-pre-line"
                          style={{ color: theme.mode === 'mystic_dark' ? '#FDE68A' : theme.sacredMaroon }}
                        >
                          {installGuideMessage}
                        </p>
                        {isRunningInIframe && (
                          <a
                            href={isAndroidDevice ? getAndroidChromeIntentUrl() : getInstallHandoffUrl()}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{
                              backgroundColor: theme.buttonPrimaryBg,
                              color: theme.buttonPrimaryText,
                            }}
                            className="w-full min-h-[40px] py-2 px-3 rounded-lg font-bold font-serif text-xs flex items-center justify-center gap-1.5 shadow-sm no-underline hover:brightness-105 transition"
                          >
                            <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                            <span>
                              {language === 'pb'
                                ? 'ਬ੍ਰਾਊਜ਼ਰ ਵਿੱਚ ਖੋਲ੍ਹ ਕੇ ਇੰਸਟਾਲ ਕਰੋ'
                                : language === 'en'
                                ? 'Open in Browser to Install'
                                : 'ब्राउज़र में खोलकर इंस्टॉल करें'}
                            </span>
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="p-3 bg-gray-100 dark:bg-zinc-800/80 border-t border-gray-200 dark:border-zinc-700 text-center shrink-0">
                <button
                  type="button"
                  onClick={() => setShowInstallModal(false)}
                  className="px-6 py-2 rounded-xl bg-gray-200 dark:bg-zinc-700 hover:bg-gray-300 transition text-xs font-bold cursor-pointer"
                >
                  {language === 'pb' ? 'ਬੰਦ ਕਰੋ' : language === 'en' ? 'Close' : 'बंद करें'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Top-level Toast for Install Feedback outside Modal */}
      {!showInstallModal && installFeedbackToast && (
        <div className="fixed bottom-14 left-1/2 -translate-x-1/2 z-[170] w-[calc(100%-2rem)] max-w-md bg-[#FFFDF9] dark:bg-stone-900 border-2 border-amber-600 shadow-2xl rounded-2xl p-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <p className="text-xs sm:text-sm font-serif font-bold text-stone-900 dark:text-amber-100 leading-snug whitespace-pre-line">
              {installFeedbackToast}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setInstallFeedbackToast(null)}
            className="p-1.5 rounded-lg text-stone-500 hover:bg-black/5 cursor-pointer shrink-0"
            aria-label="Close notification"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Separate About Us or Disclaimer Modal */}
      {aboutModalSection !== null && (
        <Suspense fallback={null}>
          <AboutDisclaimerModal
            isOpen={true}
            onClose={() => setAboutModalSection(null)}
            language={language}
            onSelectLanguage={onSelectLanguage}
            section={aboutModalSection || 'about'}
          />
        </Suspense>
      )}

      {/* Share App & Paavan QR Code Modal */}
      {showShareAppModal && (
        <Suspense fallback={null}>
          <ShareAppModal
            isOpen={true}
            onClose={() => setShowShareAppModal(false)}
            language={language}
          />
        </Suspense>
      )}

      {/* 100% Offline Saheb Swadhyay Assistant Modal */}
      {showSahebAssistantModal && (
        <Suspense fallback={null}>
          <SahebAssistantModal
            isOpen={true}
            onClose={() => setShowSahebAssistantModal(false)}
            language={language}
            onOpenSakhiSwadhyay={onOpenSakhiSwadhyay}
            onNavigateView={handleNavClick}
          />
        </Suspense>
      )}

      {/* RATE SAHEB WORLD MODAL */}
      <AnimatePresence>
        {showRateModal && (
          <div
            className="saheb-modal-backdrop z-[150] bg-black/60 backdrop-blur-xs animate-fadeIn"
            onClick={() => {
              setShowRateModal(false);
              setRatingGiven(false);
            }}
          >
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              style={{ backgroundColor: theme.cardBg, borderColor: theme.accentGold }}
              className="saheb-modal-dialog border-2 shadow-2xl text-center"
            >
              <div className="saheb-modal-body space-y-4">
                <div className="w-14 h-14 mx-auto rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-600">
                  <Star className="w-7 h-7 fill-amber-500 text-amber-500" />
                </div>

                <div className="space-y-1">
                  <h3 className="text-xl font-black font-serif text-amber-900 dark:text-amber-200">
                    {language === 'pb' ? 'ਸਾਹੇਬ ਵਰਲਡ ਨੂੰ ਰੇਟ ਕਰੋ' : language === 'en' ? 'Rate Saheb World' : 'साहेब वर्ल्ड को रेट करें'}
                  </h3>
                  <p className="text-xs font-serif opacity-80" style={{ color: theme.textSecondary }}>
                    {language === 'pb' ? 'ਤੁਹਾਡਾ ਅਧਿਆਤਮਿਕ ਅਨੁਭਵ ਸਾਡੇ ਲਈ ਅਨਮੋਲ ਹੈ।' : language === 'en' ? 'Your spiritual experience matters immensely to us.' : 'सतगुरु कबीर साहेब की वाणी से ओतप्रोत इस पावन सेवा को अपनी रेटिंग दें।'}
                  </p>
                </div>

                {ratingGiven ? (
                  <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 font-serif font-bold flex items-center justify-center gap-2">
                    <CheckCircle2 className="w-5 h-5" />
                    <span>{language === 'pb' ? 'ਧੰਨਵਾਦ! ਪਾਵਨ ਰੇਟਿੰਗ ਦਰਜ ਹੋ ਗਈ।' : language === 'en' ? 'Thank you for your rating!' : 'धन्यवाद! आपकी पावन रेटिंग दर्ज हो गई।'}</span>
                  </div>
                ) : (
                  <div className="flex justify-center gap-2 py-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        onClick={() => setRatingGiven(true)}
                        className="p-2 hover:scale-125 transition-transform cursor-pointer text-amber-500"
                      >
                        <Star className="w-8 h-8 fill-amber-500" />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="px-4 py-3 border-t shrink-0" style={{ borderColor: theme.cardBorder }}>
                <button
                  type="button"
                  onClick={() => {
                    setShowRateModal(false);
                    setRatingGiven(false);
                  }}
                  className="w-full py-2.5 rounded-xl border font-bold font-serif transition active:scale-95 cursor-pointer"
                  style={{ borderColor: theme.cardBorder, color: theme.textPrimary }}
                >
                  {language === 'pb' ? 'ਬੰਦ ਕਰੋ' : language === 'en' ? 'Close' : 'बंद करें'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Language Diagnostics & Audit Modal */}
      {showLanguageDiagnostics && (
        <Suspense fallback={null}>
          <LanguageDiagnostics
            isOpen={true}
            onClose={() => setShowLanguageDiagnostics(false)}
          />
        </Suspense>
      )}

      {/* 🎙️ Voice Command Response Toast */}
      {voiceToast && (
        <div className="fixed top-20 left-1/2 transform -translate-x-1/2 z-[150] bg-[#8B2500] text-white px-5 py-2.5 rounded-2xl shadow-2xl border border-amber-400/35 backdrop-blur-md font-serif font-bold text-xs sm:text-sm animate-bounce flex items-center gap-2">
          <Mic className="w-4 h-4 text-white animate-pulse" />
          <span>{voiceToast}</span>
        </div>
      )}


      {/* Compact Bottom-Centered Android Chrome WebAPK Auto-Install Bar (Top-level, Non-standalone only) */}
      {!pwaInIframe &&
        !pwaStandalone &&
        !isAppInstalled &&
        !dismissedBottomInstallBar &&
        (isInstallable || (hasInstallIntent && !isIOSDevice)) && (
          <div
            role="region"
            aria-label="Install Saheb World App"
            className="fixed bottom-11 left-1/2 -translate-x-1/2 z-[160] w-[calc(100%-1.5rem)] max-w-md rounded-2xl border border-amber-500/45 bg-[#FFFDF9]/95 dark:bg-zinc-900/95 backdrop-blur-md shadow-xl px-3 py-2 flex items-center justify-between gap-2.5"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <img
                src="/pwa-maskable-192x192.webp"
                alt="Saheb World"
                className="w-10 h-10 rounded-xl border border-amber-500/35 shrink-0 bg-[#FAF4E6] object-contain"
              />
              <div className="min-w-0 text-left">
                <p
                  className="text-xs sm:text-sm font-black font-serif truncate"
                  style={{ color: theme.mode === 'mystic_dark' ? '#FFFDF7' : theme.sacredMaroon }}
                >
                  {language === 'pb' ? 'ਸਾਹੇਬ ਵਰਲਡ ਐਪ ਤਿਆਰ ਹੈ' : language === 'en' ? 'Saheb World App Ready' : 'साहेब वर्ल्ड ऐप तैयार है'}
                </p>
                <p
                  className="text-[11px] font-serif truncate"
                  style={{ color: theme.mode === 'mystic_dark' ? '#FDE68A' : theme.textSecondary }}
                >
                  {isInstallable
                    ? language === 'pb'
                      ? 'ਗੋਲਡਨ ਚੱਕਰ ਆਈਕਨ ਸਹਿਤ 1-ਟੈਪ ਇੰਸਟਾਲ'
                      : language === 'en'
                      ? 'Install with Golden Chakra icon'
                      : 'गोल्डन चक्र आइकन सहित 1-टैप इंस्टॉल'
                    : language === 'pb'
                    ? 'Chrome ⋮ ਮੀਨੂ ਤੋਂ Install App ਚੁਣੋ'
                    : language === 'en'
                    ? 'Tap ⋮ -> Install App in Chrome'
                    : 'Chrome ⋮ मेनू से Install App चुनें'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={handleInstallClick}
                className="min-h-[44px] px-3 py-2 rounded-xl bg-amber-700 hover:bg-amber-800 text-white font-serif font-bold text-xs flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
              >
                <img
                  src="/images/saheb_world_logo_main.webp"
                  onError={(e) => {
                    e.currentTarget.src = '/pwa-maskable-512x512.webp';
                  }}
                  alt=""
                  aria-hidden="true"
                  className="w-4 h-4 rounded-full object-cover shrink-0 bg-[#FAF4E6]"
                />
                <span>{language === 'pb' ? 'ਇੰਸਟਾਲ' : language === 'en' ? 'Install' : 'इनस्टॉल'}</span>
              </button>
              <button
                type="button"
                aria-label="Dismiss install banner"
                onClick={() => {
                  setDismissedBottomInstallBar(true);
                  try {
                    sessionStorage.setItem('sahebworld_dismiss_install_bar', '1');
                  } catch {
                    // ignore
                  }
                }}
                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
                style={{ color: theme.textSecondary }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

      {/* Saheb World Trilingual Exit Confirmation Modal */}
      <AnimatePresence>
        {showExitConfirmModal && (
          <div className="saheb-modal-backdrop saheb-modal-top bg-black/60 backdrop-blur-sm animate-fadeIn">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              style={{
                backgroundColor: theme.cardBg,
                borderColor: theme.accentGold,
              }}
              className="saheb-modal-dialog max-w-sm rounded-3xl border-2 p-6 shadow-2xl text-center space-y-5 overflow-y-auto"
            >
              <div className="w-14 h-14 mx-auto rounded-full bg-amber-500/15 border border-amber-500/40 flex items-center justify-center text-2xl shadow-sm">
                🕊️
              </div>

              <div className="space-y-2">
                <div className="flex justify-center pb-1">
                  <SatyanaamBanner language={language} size="sm" color={isDarkMode ? '#FDE68A' : '#B45309'} />
                </div>
                <h3
                  style={{ color: theme.sacredMaroon }}
                  className="text-base sm:text-lg font-serif font-black leading-snug"
                >
                  {language === 'pb'
                    ? 'ਕੀ ਤੁਸੀਂ ਸਾਹੇਬ ਵਰਲਡ ਤੋਂ ਬਾਹਰ ਜਾਣਾ ਚਾਹੁੰਦੇ ਹੋ?'
                    : language === 'en'
                    ? 'Do you want to exit Saheb World?'
                    : 'क्या आप साहेब वर्ल्ड से बाहर जाना चाहते हैं?'}
                </h3>
                <p className="text-xs font-serif opacity-80" style={{ color: theme.textSecondary }}>
                  {language === 'pb'
                    ? 'ਤੁਹਾਡਾ ਸਵਾਧਿਆਇ ਸੁਰੱਖਿਅਤ ਹੈ।'
                    : language === 'en'
                    ? 'Your Swadhyay progress is safely saved.'
                    : 'आपका स्वाध्याय सुरक्षित है।'}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    sacredHaptics.lightTap();
                    setShowExitConfirmModal(false);
                  }}
                  style={{
                    backgroundColor: theme.bgSecondary,
                    borderColor: theme.cardBorder,
                    color: theme.textPrimary,
                  }}
                  className="py-3 rounded-xl border font-serif font-bold text-sm hover:opacity-90 active:scale-95 transition cursor-pointer shadow-2xs"
                >
                  {language === 'pb' ? 'ਰੁਕੋ' : language === 'en' ? 'Stay' : 'रुकें'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sacredHaptics.mediumTap();
                    setShowExitConfirmModal(false);
                    try {
                      const cap = (window as any).Capacitor;
                      if (cap?.Plugins?.App?.exitApp) {
                        cap.Plugins.App.exitApp();
                      }
                    } catch {}
                    try {
                      const navApp = (navigator as any).app;
                      if (navApp?.exitApp) {
                        navApp.exitApp();
                      }
                    } catch {}
                    try {
                      window.close();
                    } catch {}
                    setShowSessionClosedScreen(true);
                  }}
                  style={{
                    backgroundColor: '#6B1D1D',
                    color: '#FFFFFF',
                  }}
                  className="py-3 rounded-xl font-serif font-black text-sm hover:bg-[#521313] active:scale-95 transition cursor-pointer shadow-md"
                >
                  {language === 'pb' ? 'ਬਾਹਰ ਜਾਓ' : language === 'en' ? 'Exit App' : 'बाहर जाएं'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Serene Session Closed / Sadhana Vishram Screen */}
      <AnimatePresence>
        {showSessionClosedScreen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              backgroundColor: isDarkMode ? '#120D0A' : '#FDF8EE',
              color: isDarkMode ? '#FDE68A' : '#6B1D1D',
            }}
            className="fixed inset-0 z-[300] flex flex-col items-center justify-center p-6 text-center space-y-6"
          >
            <div className="w-20 h-20 mx-auto rounded-full bg-amber-500/15 border-2 border-amber-500/40 flex items-center justify-center text-3xl shadow-lg">
              🕊️
            </div>

            <div className="space-y-3 max-w-md mx-auto">
              <div className="flex justify-center pb-1">
                <SatyanaamBanner language={language} size="md" color={isDarkMode ? '#FDE68A' : '#B45309'} />
              </div>
              <h1 className="text-2xl sm:text-3xl font-serif font-black tracking-wide">
                {language === 'pb' ? 'ਸਾਧਨਾ ਵਿਸ਼ਰਾਮ' : language === 'en' ? 'Session Closed' : 'साधना विश्राम'}
              </h1>
              <p className="text-sm sm:text-base font-serif leading-relaxed opacity-90 px-4">
                {language === 'pb'
                  ? 'ਤੁਹਾਡਾ ਸਵਾਧਿਆਇ ਸੁਰੱਖਿਅਤ ਹੈ। ਹੁਣ ਤੁਸੀਂ ਫ਼ੋਨ ਦਾ Home ਬਟਨ ਦਬਾ ਸਕਦੇ ਹੋ।'
                  : language === 'en'
                  ? 'Your Swadhyay progress is safely saved. You may now press your phone\'s Home button.'
                  : 'आपका स्वाध्याय सुरक्षित है। अब आप फ़ोन का Home बटन दबा सकते हैं।'}
              </p>
              <div className="pt-2 flex justify-center">
                <SahebBandagiFooter language={language} size="md" color={isDarkMode ? '#FDE68A' : '#92400E'} />
              </div>
            </div>

            <div className="pt-6">
              <button
                type="button"
                onClick={() => {
                  sacredHaptics.mediumTap();
                  setShowSessionClosedScreen(false);
                }}
                style={{
                  backgroundColor: '#6B1D1D',
                  color: '#FFFFFF',
                  borderColor: '#D97706',
                }}
                className="px-8 py-3.5 rounded-2xl border-2 font-serif font-black text-base hover:bg-[#521313] active:scale-95 transition cursor-pointer shadow-xl flex items-center gap-2 mx-auto"
              >
                <RefreshCw className="w-4 h-4" />
                <span>
                  {language === 'pb'
                    ? 'ਸਾਹੇਬ ਵਰਲਡ ਵਿੱਚ ਮੁੜ ਪ੍ਰਵੇਸ਼ ਕਰੋ'
                    : language === 'en'
                    ? 'Re-enter Saheb World'
                    : 'साहेब वर्ल्ड में पुनः प्रवेश करें'}
                </span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {showAdminLoginModal && (
        <Suspense fallback={null}>
          <AdminLoginModal
            isOpen={true}
            onClose={() => setShowAdminLoginModal(false)}
            language={language}
            onOpenSettings={onOpenSettings}
          />
        </Suspense>
      )}

      {showSeekerProfileModal && (
        <Suspense fallback={null}>
          <SeekerProfileModal
            isOpen={true}
            onClose={() => setShowSeekerProfileModal(false)}
            language={language}
          />
        </Suspense>
      )}
      </div>

      {/* Global Install Feedback Toast Overlay */}
      <AnimatePresence>
        {installFeedbackToast && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className="fixed bottom-12 left-1/2 -translate-x-1/2 z-[250] max-w-sm w-[90%] p-3.5 rounded-2xl bg-amber-950/95 dark:bg-amber-900/95 border-2 border-amber-500 text-amber-100 text-xs sm:text-sm font-bold font-serif text-center shadow-2xl backdrop-blur-md flex items-center justify-center gap-2.5 whitespace-pre-line"
          >
            <Smartphone className="w-5 h-5 text-amber-400 shrink-0" />
            <span>{installFeedbackToast}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Universal Frozen Bottom Sticky Bar (36px height, z-[210], Cream #FDF8EE, Gold top border) — ALL Slots #1–#60, Nitnem, Zen & Fullscreen */}
      <div
        id="universal-sacred-sticky-bottom-bar"
        style={{
          backgroundColor: isDarkMode ? '#1E150F' : '#FDF8EE',
          borderColor: '#D97706',
          color: isDarkMode ? '#FDE68A' : '#6B1D1D',
        }}
        className="fixed bottom-0 inset-x-0 z-[210] h-[36px] border-t flex items-center justify-between px-3 select-none print:hidden shadow-xs"
      >
        <span
          id="sticky-bar-version-label"
          data-admin-version-trigger="true"
          onClick={handleVersionFooterTap}
          style={{ touchAction: 'manipulation' }}
          className="text-[10px] font-mono opacity-50 hover:opacity-80 transition select-none cursor-pointer px-1.5 py-1 leading-none shrink-0"
          title="v1.0.0"
          aria-label="Version 1.0.0"
        >
          v1.0.0
        </span>
        <div className="flex-1 flex justify-center">
          <SahebBandagiFooter language={language} size="sm" color={isDarkMode ? '#FDE68A' : '#6B1D1D'} />
        </div>
        <div className="w-10 shrink-0" />
      </div>
    </StyledAppContainer>
  );
};
