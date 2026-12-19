/**
 * Saheb World - Satguru Kabir Saheb Swadhyay Progressive Web App
 * Dedicated to the sacred teachings of Satguru Kabir Saheb
 * (Sakhi Sangrah, Kabir Sagar, Bijak)
 */

import React, { useState, useEffect, useMemo, Suspense, lazy } from 'react';
import { SpiritualThemeProvider, useAppTheme, SAHAJ_CORE_VIEWS } from './theme/ThemeContext';
import { LanguageProvider, useLanguage, getScriptDirection } from './context/LanguageContext';
import { Layout } from './components/Layout';
import { DailyPawanSakhi } from './components/DailyPawanSakhi';
import { SacredLoader } from './components/SacredLoader';
const RosePetalShower = lazy(() => import('./components/RosePetalShower').then((m) => ({ default: m.RosePetalShower })));
const SettingsModal = lazy(() => import('./components/SettingsModal').then((m) => ({ default: m.SettingsModal })));
import type { SettingsTabId } from './components/SettingsModal';
import { SplashScreen } from './components/SplashScreen';
import { NetworkStatusIndicator } from './components/NetworkStatusIndicator';
import { SacredMaryadaModal } from './components/SacredMaryadaModal';
import { ErrorBoundary } from './components/ErrorBoundary';
const AdminDataInjector = lazy(() => import('./components/AdminDataInjector').then((m) => ({ default: m.AdminDataInjector })));
import {
  ADMIN_SLOTS_UPDATED_EVENT,
  CONSOLIDATED_INJECTED_STORAGE_KEY,
  GALLERY_FILTER_EVENT,
  GALLERY_FILTER_STORAGE_KEY,
  OPEN_ADMIN_INJECTOR_EVENT,
  SAHEB_DATA_UPDATED_EVENT,
  SAHEB_LOCAL_STORAGE_KEY,
  SAHEB_SLOT_UPDATED_EVENT,
} from './utils/sahebEvents';
import type { AdminGranthSlotId } from './services/adminSlotInjectorStore';
import { isAdminAuthenticated } from './services/adminAuth';
import { processPendingGoogleRedirectResult } from './services/seekerProfileService';
import { buildGoldenRoseFiligreeSvg, buildBandagiHandsRoseSvg } from './utils/sacredSvgArtwork';

const SAHEB_BADGE_LABELS: Record<string, { satyanaam: string; bandagi: string }> = {
  hi: { satyanaam: '॥ सत्यनाम ॥', bandagi: '॥ साहेब बंदगी साहेब ॥' },
  pb: { satyanaam: '॥ ਸਤਯਨਾਮ ॥', bandagi: '॥ ਸਾਹੇਬ ਬੰਦਗੀ ਸਾਹੇਬ ॥' },
  pa: { satyanaam: '॥ ਸਤਯਨਾਮ ॥', bandagi: '॥ ਸਾਹੇਬ ਬੰਦਗੀ ਸਾਹੇਬ ॥' },
  en: { satyanaam: '॥ Satyanaam ॥', bandagi: '॥ Saheb Bandagi Saheb ॥' },
};

let inlineEmblemUidCounter = 0;

const GlobalSahebBadgeReplacer: React.FC<{ language: string }> = ({ language }) => {
  const injectedSpansRef = React.useRef<WeakMap<Text, HTMLSpanElement>>(new WeakMap());

  useEffect(() => {
    const labels = SAHEB_BADGE_LABELS[language] || SAHEB_BADGE_LABELS.hi;
    const injectedSpans = injectedSpansRef.current;

    // Live-update any already-replaced phrase labels when active language changes
    document.querySelectorAll('[data-saheb-phrase="satyanaam"]').forEach((el) => {
      if (el.textContent !== labels.satyanaam) {
        el.textContent = labels.satyanaam;
      }
    });
    document.querySelectorAll('[data-saheb-phrase="bandagi"]').forEach((el) => {
      if (el.textContent !== labels.bandagi) {
        el.textContent = labels.bandagi;
      }
    });

    const createInlineEmblem = (type: 'satyanaam' | 'bandagi') => {
      const uid1 = `g${++inlineEmblemUidCounter}`;
      const uid2 = `g${++inlineEmblemUidCounter}`;
      if (type === 'satyanaam') {
        const leftRose = buildGoldenRoseFiligreeSvg({ idPrefix: uid1, flip: false, width: 18, height: 18 });
        const rightRose = buildGoldenRoseFiligreeSvg({ idPrefix: uid2, flip: true, width: 18, height: 18 });
        return `<span data-saheb-badge="satyanaam" class="inline-flex items-center gap-1 mx-0.5 text-[#8b6508] dark:text-[#f6d365] font-bold font-serif leading-tight align-middle select-none whitespace-nowrap">${leftRose}<span data-saheb-phrase="satyanaam">${labels.satyanaam}</span>${rightRose}</span>`;
      }
      const leftHands = buildBandagiHandsRoseSvg({ idPrefix: uid1, flip: false, width: 18, height: 18 });
      const rightHands = buildBandagiHandsRoseSvg({ idPrefix: uid2, flip: true, width: 18, height: 18 });
      return `<span data-saheb-badge="bandagi" class="inline-flex items-center gap-1 mx-0.5 text-[#8b6508] dark:text-[#f6d365] font-bold font-serif leading-tight align-middle select-none whitespace-nowrap">${leftHands}<span data-saheb-phrase="bandagi">${labels.bandagi}</span>${rightHands}</span>`;
    };

    const createInlineIcon = (kind: 'rose' | 'bandagi') => {
      const uid = `gi${++inlineEmblemUidCounter}`;
      const svg =
        kind === 'rose'
          ? buildGoldenRoseFiligreeSvg({ idPrefix: uid, flip: false, width: 16, height: 16 })
          : buildBandagiHandsRoseSvg({ idPrefix: uid, flip: false, width: 16, height: 16 });
      return `<span data-saheb-badge="icon-${kind}" class="inline-flex items-center align-middle select-none mx-0.5">${svg}</span>`;
    };

    const satyanaamPattern = '(?:🌹\\s*)*(?:॥|।।|\\|\\|)\\s*(?:सत्यनाम|ਸਤਯਨਾਮ|सतਯਨਾਮ|Satyanaam)\\s*(?:॥|।।|\\|\\|)(?:\\s*🌹)*';
    const bandagiPattern = '(?:[🙏🪷🌹]\\s*)*(?:॥|।।|\\|\\|)\\s*(?:साहेब\\s*बंदगी\\s*साहेब|ਸਾਹੇਬ\\s*ਬੰਦਗੀ\\s*ਸਾਹੇਬ|Saheb\\s*Bandagi\\s*Saheb)\\s*(?:॥|।।|\\|\\|)(?:\\s*[🙏🪷🌹])*';
    const combinedRegex = new RegExp(`(${satyanaamPattern})|(${bandagiPattern})|(🌹)|(🙏)|(🪷)`, 'gi');

    const SKIP_TAGS = new Set(['INPUT', 'TEXTAREA', 'OPTION', 'SELECT', 'SCRIPT', 'STYLE', 'CODE', 'PRE', 'TITLE', 'SVG']);

    let isMutating = false;

    const cleanupInjectedForNode = (node: Node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        const paired = injectedSpans.get(node as Text);
        if (paired) {
          if (paired.parentNode) paired.parentNode.removeChild(paired);
          injectedSpans.delete(node as Text);
        }
        return;
      }
      if (node instanceof Element) {
        const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
        let cur: Node | null;
        while ((cur = walker.nextNode())) {
          const paired = injectedSpans.get(cur as Text);
          if (paired) {
            if (paired.parentNode) paired.parentNode.removeChild(paired);
            injectedSpans.delete(cur as Text);
          }
        }
      }
    };

    const replaceEmojis = (rootNode: Node, fromCharacterData = false) => {
      if (!rootNode.isConnected) return;

      if (
        rootNode.parentElement &&
        (SKIP_TAGS.has(rootNode.parentElement.tagName.toUpperCase()) ||
          rootNode.parentElement.closest('svg, option, select, [data-saheb-badge]') ||
          rootNode.parentElement.isContentEditable)
      ) {
        return;
      }

      if (rootNode instanceof Element) {
        if (SKIP_TAGS.has(rootNode.tagName.toUpperCase()) || rootNode.hasAttribute('data-saheb-badge')) {
          return;
        }
      }

      if (rootNode.nodeType === Node.TEXT_NODE) {
        const textNode = rootNode as Text;
        const val = textNode.nodeValue;
        if (!val) {
          if (fromCharacterData && injectedSpans.has(textNode)) {
            cleanupInjectedForNode(textNode);
          }
          return;
        }

        if (
          val.includes('🌹') ||
          val.includes('🙏') ||
          val.includes('🪷') ||
          val.includes('सत्यनाम') ||
          val.includes('ਸਤਯਨਾਮ') ||
          val.includes('Satyanaam') ||
          val.includes('बंदगी') ||
          val.includes('ਬੰਦਗੀ') ||
          val.includes('Bandagi')
        ) {
          combinedRegex.lastIndex = 0;
          const replaced = val.replace(combinedRegex, (_full, gSatyanaam, gBandagi, gRose, gPray, gLotus) => {
            if (gSatyanaam) return createInlineEmblem('satyanaam');
            if (gBandagi) return createInlineEmblem('bandagi');
            if (gRose || gLotus) return createInlineIcon('rose');
            if (gPray) return createInlineIcon('bandagi');
            return _full;
          });

          if (replaced !== val && textNode.parentNode) {
            cleanupInjectedForNode(textNode);
            const span = document.createElement('span');
            span.setAttribute('data-saheb-badge', 'inline-wrapper');
            span.innerHTML = replaced;
            textNode.parentNode.insertBefore(span, textNode);
            textNode.nodeValue = '';
            injectedSpans.set(textNode, span);
          } else {
            cleanupInjectedForNode(textNode);
          }
        } else {
          cleanupInjectedForNode(textNode);
        }
      } else {
        Array.from(rootNode.childNodes).forEach((child) => replaceEmojis(child, false));
      }
    };

    const observer = new MutationObserver((mutations) => {
      if (isMutating) return;
      isMutating = true;
      try {
        mutations.forEach((m) => {
          m.removedNodes.forEach(cleanupInjectedForNode);
          m.addedNodes.forEach((n) => replaceEmojis(n, false));
          if (m.type === 'characterData' && m.target) {
            replaceEmojis(m.target, true);
          }
        });
      } finally {
        observer.takeRecords();
        isMutating = false;
      }
    });

    const runPass = () => {
      if (isMutating) return;
      isMutating = true;
      try {
        replaceEmojis(document.body);
      } finally {
        observer.takeRecords();
        isMutating = false;
      }
    };

    runPass();
    const timer = window.setTimeout(runPass, 500);

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
    });

    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
    };
  }, [language]);

  return null;
};

const SwadhyayReader = lazy(() => import('./components/SwadhyayReader').then(m => ({ default: m.SwadhyayReader })));
const AkhandPath = lazy(() => import('./components/AkhandPath').then(m => ({ default: m.AkhandPath })));
const MasterGranthLibrary = lazy(() => import('./components/MasterGranthLibrary').then(m => ({ default: m.MasterGranthLibrary })));
const NitnemGutkaReader = lazy(() => import('./components/NitnemGutkaReader').then(m => ({ default: m.NitnemGutkaReader })));
const SpiritualDiary = lazy(() => import('./components/SpiritualDiary').then(m => ({ default: m.SpiritualDiary })));
const SpiritualCalendar = lazy(() => import('./components/SpiritualCalendar').then(m => ({ default: m.SpiritualCalendar })));
const MantraTracker = lazy(() => import('./components/MantraTracker').then(m => ({ default: m.MantraTracker })));
const AudioLibrary = lazy(() => import('./components/AudioLibrary').then(m => ({ default: m.AudioLibrary })));
const UniverseMap = lazy(() => import('./components/UniverseMap').then(m => ({ default: m.UniverseMap })));
const AatmaBhushanModule = lazy(() => import('./components/AatmaBhushanModule').then(m => ({ default: m.AatmaBhushanModule })));
const KabirParichayFourYugas = lazy(() => import('./components/KabirParichayFourYugas').then(m => ({ default: m.KabirParichayFourYugas })));
const DeepSearch = lazy(() => import('./components/DeepSearch').then(m => ({ default: m.DeepSearch })));
const MeditationTimer = lazy(() => import('./components/MeditationTimer').then(m => ({ default: m.MeditationTimer })));
const CommunityBoard = lazy(() => import('./components/CommunityBoard').then(m => ({ default: m.CommunityBoard })));
const AppHealthDiagnostic = lazy(() => import('./components/AppHealthDiagnostic').then(m => ({ default: m.AppHealthDiagnostic })));
const SatyanaamDhunPlayer = lazy(() => import('./components/SatyanaamDhunPlayer').then(m => ({ default: m.SatyanaamDhunPlayer })));
const SatyaNaamMahaMargdarshika = lazy(() => import('./components/SatyaNaamMahaMargdarshika').then(m => ({ default: m.SatyaNaamMahaMargdarshika })));
const SacredAshrams = lazy(() => import('./components/SacredAshrams').then(m => ({ default: m.SacredAshrams })));
const AutoCorrectTool = lazy(() => import('./components/AutoCorrectTool').then(m => ({ default: m.AutoCorrectTool })));
const UlatvasiQuiz = lazy(() => import('./components/UlatvasiQuiz').then(m => ({ default: m.UlatvasiQuiz })));
const UlatvasiLibrary = lazy(() => import('./components/UlatvasiLibrary').then(m => ({ default: m.UlatvasiLibrary })));
const DainikChintan = lazy(() => import('./components/DainikChintan').then(m => ({ default: m.DainikChintan })));
const GuruJiDasSutraView = lazy(() => import('./components/GuruJiDasSutraView').then(m => ({ default: m.GuruJiDasSutraView })));
const DiscourseEngine = lazy(() => import('./components/DiscourseEngine').then(m => ({ default: m.DiscourseEngine })));
const DivineGuidance = lazy(() => import('./components/DivineGuidance').then(m => ({ default: m.DivineGuidance })));
const SpiritualDiscipline = lazy(() => import('./components/SpiritualDiscipline').then(m => ({ default: m.SpiritualDiscipline })));
const SacredLeelas = lazy(() => import('./components/SacredLeelas').then(m => ({ default: m.SacredLeelas })));
const AartiSanctuary = lazy(() => import('./components/AartiSanctuary').then(m => ({ default: m.AartiSanctuary })));
const ShabdKosha = lazy(() => import('./components/ShabdKosha').then(m => ({ default: m.ShabdKosha })));
const SatsangVideoLibrary = lazy(() => import('./components/SatsangVideoLibrary').then(m => ({ default: m.SatsangVideoLibrary })));
const DailySadhanaGoal = lazy(() => import('./components/DailySadhanaGoal').then(m => ({ default: m.DailySadhanaGoal })));
const SpiritualGrowthDashboard = lazy(() => import('./components/SpiritualGrowthDashboard').then(m => ({ default: m.SpiritualGrowthDashboard })));
const BhajanRepository = lazy(() => import('./components/BhajanRepository').then(m => ({ default: m.BhajanRepository })));
const DamakhedaGranthIndexView = lazy(() => import('./components/DamakhedaGranthIndexView').then(m => ({ default: m.DamakhedaGranthIndexView })));
const AcharyaParampara = lazy(() => import('./components/AcharyaParampara').then(m => ({ default: m.AcharyaParampara })));
const DivineDarshanModule = lazy(() => import('./components/DivineDarshanModule').then(m => ({ default: m.DivineDarshanModule })));
const SggsKabirBaniEngine = lazy(() => import('./components/SggsKabirBaniEngine').then(m => ({ default: m.SggsKabirBaniEngine })));
const NatureWallpaperEngine = lazy(() => import('./components/NatureWallpaperEngine').then(m => ({ default: m.NatureWallpaperEngine })));
const DailyHukamnamaView = lazy(() => import('./components/DailyHukamnamaView').then(m => ({ default: m.DailyHukamnamaView })));
const ChetawaniSaarang = lazy(() => import('./components/ChetawaniSaarang').then(m => ({ default: m.ChetawaniSaarang })));
const DohaMemoryTrainer = lazy(() => import('./components/DohaMemoryTrainer').then(m => ({ default: m.DohaMemoryTrainer })));
const MoolSiddhantModule = lazy(() => import('./components/MoolSiddhantModule').then(m => ({ default: m.MoolSiddhantModule })));
const KabirVaniCardMaker = lazy(() => import('./components/KabirVaniCardMaker').then(m => ({ default: m.KabirVaniCardMaker })));
const SatvikSankalpTracker = lazy(() => import('./components/SatvikSankalpTracker').then(m => ({ default: m.SatvikSankalpTracker })));
const KabirGyanQuiz = lazy(() => import('./components/KabirGyanQuiz').then(m => ({ default: m.KabirGyanQuiz })));
const RehatnamaView = lazy(() => import('./components/RehatnamaView').then(m => ({ default: m.RehatnamaView })));
const SatyanaamPanaceaView = lazy(() => import('./components/SatyanaamPanaceaView').then(m => ({ default: m.SatyanaamPanaceaView })));
const AmritvaniSangrahView = lazy(() => import('./components/AmritvaniSangrahView').then(m => ({ default: m.AmritvaniSangrahView })));
const DivyaDarshanGalleryView = lazy(() => import('./components/DivyaDarshanGalleryView').then(m => ({ default: m.DivyaDarshanGalleryView })));
const KabirSanskarsAndBaalVatikaView = lazy(() => import('./components/KabirSanskarsAndBaalVatikaView').then(m => ({ default: m.KabirSanskarsAndBaalVatikaView })));
const ChoukaAartiMangalView = lazy(() => import('./components/ChoukaAartiMangalView').then(m => ({ default: m.ChoukaAartiMangalView })));
const ShankaSamadhanView = lazy(() => import('./components/ShankaSamadhanView').then(m => ({ default: m.ShankaSamadhanView })));
const SantoShabdaiBhajanBooklet = lazy(() => import('./components/SantoShabdaiBhajanBooklet').then(m => ({ default: m.SantoShabdaiBhajanBooklet })));
const SakhiMemorizationDiary = lazy(() => import('./components/SakhiMemorizationDiary').then(m => ({ default: m.SakhiMemorizationDiary })));
const AkhandRadioPlayer = lazy(() => import('./components/AkhandRadioPlayer').then(m => ({ default: m.AkhandRadioPlayer })));
const PrashnaChakraGuidance = lazy(() => import('./components/PrashnaChakraGuidance').then(m => ({ default: m.PrashnaChakraGuidance })));
const SattvicDietGuide = lazy(() => import('./components/SattvicDietGuide').then(m => ({ default: m.SattvicDietGuide })));
const AjapaJaapPacer = lazy(() => import('./components/AjapaJaapPacer').then(m => ({ default: m.AjapaJaapPacer })));
const SevaDashanshLedger = lazy(() => import('./components/SevaDashanshLedger').then(m => ({ default: m.SevaDashanshLedger })));
const FamilySatsangChecklist = lazy(() => import('./components/FamilySatsangChecklist').then(m => ({ default: m.FamilySatsangChecklist })));
const KabirPanthCalendar = lazy(() => import('./components/KabirPanthCalendar').then(m => ({ default: m.KabirPanthCalendar })));
const VairagyaChetawaniReader = lazy(() => import('./components/VairagyaChetawaniReader').then(m => ({ default: m.VairagyaChetawaniReader })));
const ChaukaAartiStepGuide = lazy(() => import('./components/ChaukaAartiStepGuide').then(m => ({ default: m.ChaukaAartiStepGuide })));
const DisciplesAndSaintsLives = lazy(() => import('./components/DisciplesAndSaintsLives').then(m => ({ default: m.DisciplesAndSaintsLives })));
const InnerPeaceRemedyView = lazy(() => import('./components/InnerPeaceRemedyView').then(m => ({ default: m.InnerPeaceRemedyView })));
import { MasterFeatureCardLayout } from './components/MasterFeatureCardLayout';
import { getStarterDailySakhi, loadFullSakhisModule } from './data/sakhiStarterData';
import { ALL_DASHBOARD_CARDS } from './data/dashboardCardsCatalog';
import { Language, AppView, Sakhi, DiaryEntry, SggsKabirVerse } from './types';
import { Slot14FocusSection } from './data/satyanaamDohas';
import { translations } from './data/translations';
import { satyanaamAudio, stopTransientSacredAudio } from './services/audioDhun';
import { ambientAudio } from './services/ambientAudioService';
import { analytics } from './services/analytics';
import { initAutoUpdateListeners } from './utils/appUpdateManager';
import { prewarmSahebWorldMediaCache } from './utils/offlineImagePreloader';
import { motion, AnimatePresence } from 'motion/react';

function MainApp() {
  const { isSahajMode, setIsSahajMode, stopMode7AutoScroll } = useAppTheme();
  const { language, setLanguage } = useLanguage();

  // Initial app telemetry & deferred media cache pre-warming
  useEffect(() => {
    analytics.logEvent({
      name: 'app_open',
      params: {
        platform: typeof window !== 'undefined' ? (window.navigator as any).userAgentData?.platform || 'Web' : 'Web',
        version: '1.2.0',
      },
    });
    const timer = window.setTimeout(() => {
      import('./services/offlineMediaStore')
        .then(({ runOneTimeCloudinaryMigrationCleanup }) => runOneTimeCloudinaryMigrationCleanup())
        .then(async (cleaned) => {
          if (cleaned) {
            const { refreshSahebStoreFromLocalStorage, emitSlotUpdatedEvents } = await import('./utils/sahebDataStore');
            refreshSahebStoreFromLocalStorage();
            emitSlotUpdatedEvents('all', 'hydrate');
          }
        })
        .catch(() => {});
      if (import.meta.env.PROD) {
        prewarmSahebWorldMediaCache().catch(() => {});
      }
    }, 4500);
    return () => window.clearTimeout(timer);
  }, []);

  // Silent automatic version check & reload listener for new Vercel deployments
  useEffect(() => {
    processPendingGoogleRedirectResult().catch(() => {});
    return initAutoUpdateListeners();
  }, []);

  // Clear stale cached Swadhyay/Quiz template keys from localStorage on startup (never touches IndexedDB Admin Injector slots or user Diary/Haziri/Settings)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const cleanupVersionKey = 'sahebworld_swadhyay_cache_purged_v2';
      if (localStorage.getItem(cleanupVersionKey) === 'true') return;
      const keysToRemove: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (!key) continue;
        const lower = key.toLowerCase();
        // Strictly preserve IndexedDB (separate storage), admin slots, haziri, diary, bookmarks, vows, settings
        if (lower.startsWith('saheb_slot_') || lower.startsWith('sahebworld_admin')) continue;
        if (
          lower.includes('swadhyay_cache') ||
          lower.includes('swadhyay_template') ||
          lower.includes('swadhyay_ai_') ||
          lower.includes('quiz_cache')
        ) {
          keysToRemove.push(key);
        }
      }
      keysToRemove.forEach((k) => {
        try {
          localStorage.removeItem(k);
        } catch {}
      });
      localStorage.setItem(cleanupVersionKey, 'true');
    } catch {}
  }, []);

  // URL Routing Sync
  const getValidViewFromUrl = (): AppView => {
    if (typeof window === 'undefined') return 'daily';
    // Clean up hash: #/view or #view or just view
    const rawHash = window.location.hash.replace(/^#\/?/, '').trim().toLowerCase();
    
    // Map of alias to actual view if needed
    const viewMap: Record<string, AppView> = {
      '': 'daily',
      'swadhyay': 'swadhyay',
      'das-sutra': 'das-sutra',
      'dainik-chintan': 'dainik-chintan',
      'nitnem-gutka': 'nitnem-gutka',
      'quiz': 'quiz',
      'ulatvasi-quiz': 'ulatvasi-quiz',
      'ulatvasi-library': 'ulatvasi-library',
      'akhand-path': 'akhand-path',
      'grantha': 'grantha',
      'diary': 'diary',
      'dhun': 'dhun',
      'jantri': 'jantri',
      'mantra-tracker': 'mantra-tracker',
      'audio-library': 'audio-library',
      'universe-map': 'universe-map',
      'health-diagnostic': 'health-diagnostic',
      'deep-search': 'deep-search',
      'meditation-timer': 'meditation-timer',
      'community-board': 'community-board',
      'life-journey': 'life-journey',
      'auto-correct': 'auto-correct',
      'sacred-ashrams': 'sacred-ashrams',
      'discourse-engine': 'discourse-engine',
      'divine-guidance': 'divine-guidance',
      'spiritual-discipline': 'spiritual-discipline',
      'sacred-leelas': 'sacred-leelas',
      'aarti-sanctuary': 'aarti-sanctuary',
      'shabd-kosha': 'shabd-kosha',
      'satsang-video': 'satsang-video',
      'sadhana-goals': 'sadhana-goals',
      'growth-dashboard': 'growth-dashboard',
      'bhajan-repository': 'bhajan-repository',
      'damakheda-index': 'damakheda-index',
      'acharya-parampara': 'acharya-parampara',
      'slot-40-acharya-parampara': 'acharya-parampara',
      'divine-darshan': 'divine-darshan',
      'chetavani-saarang': 'chetavani-saarang',
      'sggs-kabir-bani': 'sggs-kabir-bani',
      'doha-memory': 'doha-memory',
      'satya-naam': 'satya-naam',
      'aatma-bhushan': 'aatma-bhushan',
      'gyan-chakra': 'gyan-chakra',
      'nature-wallpaper': 'nature-wallpaper',
      'mool-siddhant': 'mool-siddhant',
      'hukamnama': 'hukamnama',
      'vani-card-maker': 'vani-card-maker',
      'satvik-sankalp': 'satvik-sankalp',
      'kabir-gyan-quiz': 'kabir-gyan-quiz',
      'vansh-bayalis': 'acharya-parampara',
      'slot-58-vansh-bayalis': 'acharya-parampara',
      'vansh-bayalis-mahima': 'acharya-parampara',
      'rehatnama': 'rehatnama',
      'slot-58-rehatnama': 'rehatnama',
      'satyanaam-panacea': 'satyanaam-panacea',
      'amritvani-sangrah': 'amritvani-sangrah',
      'divya-darshan-gallery': 'divya-darshan-gallery',
      'chouka-aarti-mangal': 'chouka-aarti-mangal',
      'shanka-samadhan': 'shanka-samadhan',
      'sanskar-baal-vatika': 'sanskar-baal-vatika',
      'kabir-sanskars': 'sanskar-baal-vatika',
      'baal-vatika': 'sanskar-baal-vatika',
      'slot-60-sanskar': 'sanskar-baal-vatika',
      'teerth-wallpapers': 'divya-darshan-gallery',
      'santo-shabdai-bhajan': 'santo-shabdai-bhajan',
      'sakhi-memorization': 'sakhi-memorization',
      'akhand-radio': 'akhand-radio',
      'prashna-chakra': 'prashna-chakra',
      'sattvic-guide': 'sattvic-guide',
      'ajapa-jaap': 'ajapa-jaap',
      'seva-ledger': 'seva-ledger',
      'family-satsang': 'family-satsang',
      'kabir-calendar': 'kabir-calendar',
      'chetavani-anthology': 'chetavani-anthology',
      'chauka-guide': 'chauka-guide',
      'disciples-lives': 'disciples-lives',
      'inner-peace-vani': 'inner-peace-vani',
      'teerth-darshan': 'divya-darshan-gallery',
      'wallpapers': 'divya-darshan-gallery',
      'slot-60-teerth': 'divya-darshan-gallery',
      'slot-60-teerth-darshan': 'divya-darshan-gallery',
      'divya-darshan-teerth': 'divya-darshan-gallery'
    };

    const wallpaperRedirectHashes = new Set([
      'teerth-wallpapers',
      'teerth-darshan',
      'wallpapers',
      'slot-60-teerth',
      'slot-60-teerth-darshan',
      'divya-darshan-teerth',
    ]);
    if (wallpaperRedirectHashes.has(rawHash)) {
      try {
        window.sessionStorage.setItem(GALLERY_FILTER_STORAGE_KEY, 'teerth');
      } catch {}
      return 'divya-darshan-gallery';
    }
    
    if (rawHash && !viewMap[rawHash]) {
      console.warn(`[Navigation] Invalid hash provided: "${rawHash}". Falling back to 'daily'.`);
      return 'daily';
    }

    return viewMap[rawHash] || 'daily';
  };

  const [currentView, setCurrentView] = useState<AppView>(getValidViewFromUrl);
  const [errorRetryKey, setErrorRetryKey] = useState(0);
  const [fullSakhisMod, setFullSakhisMod] = useState<typeof import('./data/sakhis') | null>(null);
  const [wallpaperInitialHukamnama, setWallpaperInitialHukamnama] = useState<{
    verse: SggsKabirVerse;
    triggerKey: number;
  } | null>(null);
  const [slot14FocusRequest, setSlot14FocusRequest] = useState<{
    section: Slot14FocusSection;
    triggerKey: number;
  } | null>(null);
  const [nitnemInitialSectionId, setNitnemInitialSectionId] = useState<string | null>(null);

  // Stop any transient recitation or ambient sound when switching between screens
  useEffect(() => {
    stopTransientSacredAudio();
    ambientAudio.stop();
    setIsDhunPlaying(satyanaamAudio.getIsPlaying());
  }, [currentView]);

  const handleSelectView = (view: AppView, shouldPushHistory = true) => {
    const rawView = String(view || '').toLowerCase();
    const isLegacyWallpaperView =
      rawView === 'teerth-wallpapers' ||
      rawView === 'teerth-darshan' ||
      rawView === 'wallpapers' ||
      rawView === 'slot-60-teerth' ||
      rawView === 'slot-60-teerth-darshan' ||
      rawView === 'divya-darshan-teerth';

    if (isLegacyWallpaperView) {
      try {
        window.sessionStorage.setItem(GALLERY_FILTER_STORAGE_KEY, 'teerth');
        window.dispatchEvent(new CustomEvent(GALLERY_FILTER_EVENT, { detail: 'teerth' }));
      } catch {}
    }

    const resolvedView: AppView = isLegacyWallpaperView
      ? 'divya-darshan-gallery'
      : rawView === 'kabir-sanskars' || rawView === 'baal-vatika' || rawView === 'slot-60-sanskar'
      ? 'sanskar-baal-vatika'
      : rawView === 'vansh-bayalis' || rawView === 'slot-58-vansh-bayalis' || rawView === 'vansh-bayalis-mahima'
      ? 'acharya-parampara'
      : view;
    console.log(`[Navigation] Navigating to view: ${resolvedView}`);
    stopTransientSacredAudio();
    ambientAudio.stop();
    if (resolvedView === 'daily') {
      stopMode7AutoScroll(true);
    }
    // Keep Sahaj Mode active across the 7 core daily Sadhana views; disable only when opening non-Sahaj tools
    if (isSahajMode && !SAHAJ_CORE_VIEWS.includes(resolvedView)) {
      setIsSahajMode(false);
    }
    if (resolvedView !== 'grantha') {
      setInitialGranthId(undefined);
      setActiveGranthSlug('');
    }
    if (resolvedView !== 'divine-darshan') {
      setSlot14FocusRequest(null);
    }
    if (resolvedView !== 'nitnem-gutka') {
      setNitnemInitialSectionId(null);
    }
    setCurrentView(resolvedView);
    if (shouldPushHistory && typeof window !== 'undefined') {
      try {
        const newHash = resolvedView === 'daily' ? '' : `#${resolvedView}`;
        // Use replaceState to avoid cluttering history for every click if desired
        window.history.pushState({ view: resolvedView }, '', window.location.pathname + window.location.search + newHash);
      } catch {}
    }
  };

  const handleOpenSlot14Section = (section: Slot14FocusSection) => {
    stopTransientSacredAudio();
    setIsMaryadaOpen(false);
    setIsBlessingOpen(false);
    setSlot14FocusRequest({ section, triggerKey: Date.now() });
    handleSelectView('divine-darshan');
  };

  const handleOpenSlot1Section = (sectionId: string) => {
    stopTransientSacredAudio();
    setIsMaryadaOpen(false);
    setIsBlessingOpen(false);
    setNitnemInitialSectionId(sectionId || '1_vani_0_1');
    handleSelectView('nitnem-gutka');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenSlot14Ref = React.useRef(handleOpenSlot14Section);
  handleOpenSlot14Ref.current = handleOpenSlot14Section;
  const handleOpenSlot1Ref = React.useRef(handleOpenSlot1Section);
  handleOpenSlot1Ref.current = handleOpenSlot1Section;

  // Listen to browser navigation (back/forward and hash changes) and custom open view events
  useEffect(() => {
    const handleUrlChange = () => {
      const view = getValidViewFromUrl();
      setCurrentView(view);
    };

    const handleOpenView = (e: Event) => {
      const customEvent = e as CustomEvent;
      const rawTarget = (typeof customEvent.detail === 'string'
        ? customEvent.detail
        : customEvent.detail?.view) as string | undefined;
      const sectionId =
        typeof customEvent.detail === 'object' && customEvent.detail?.sectionId
          ? String(customEvent.detail.sectionId)
          : undefined;
      if (!rawTarget) return;
      if (rawTarget === 'nitnem' || rawTarget === 'nitnem-gutka') {
        if (sectionId) {
          handleOpenSlot1Ref.current(sectionId);
          return;
        }
        handleSelectView('nitnem-gutka');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      handleSelectView(rawTarget as AppView);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleOpenSlot14Event = (e: Event) => {
      const detail = (e as CustomEvent<{ section?: Slot14FocusSection }>).detail;
      const section: Slot14FocusSection = detail?.section || 'shloka-dhyanam';
      handleOpenSlot14Ref.current(section);
    };

    const handleOpenNitnemSectionEvent = (e: Event) => {
      const detail = (e as CustomEvent<{ sectionId?: string }>).detail;
      handleOpenSlot1Ref.current(detail?.sectionId || '1_vani_0_1');
    };

    window.addEventListener('popstate', handleUrlChange);
    window.addEventListener('hashchange', handleUrlChange);
    window.addEventListener('sahebworld_open_view', handleOpenView as EventListener);
    window.addEventListener('sahebworld_navigate_view', handleOpenView as EventListener);
    window.addEventListener('sahebworld:navigate', handleOpenView as EventListener);
    window.addEventListener('sahebworld_open_slot14', handleOpenSlot14Event as EventListener);
    window.addEventListener('sahebworld_open_nitnem_section', handleOpenNitnemSectionEvent as EventListener);
    return () => {
      window.removeEventListener('popstate', handleUrlChange);
      window.removeEventListener('hashchange', handleUrlChange);
      window.removeEventListener('sahebworld_open_view', handleOpenView as EventListener);
      window.removeEventListener('sahebworld_navigate_view', handleOpenView as EventListener);
      window.removeEventListener('sahebworld:navigate', handleOpenView as EventListener);
      window.removeEventListener('sahebworld_open_slot14', handleOpenSlot14Event as EventListener);
      window.removeEventListener('sahebworld_open_nitnem_section', handleOpenNitnemSectionEvent as EventListener);
    };
  }, []);
  
  // Selected date for daily sakhi (defaults to today, automatically advances at midnight)
  const [dailyDate, setDailyDate] = useState<Date>(() => new Date());
  const [slotStoreMod, setSlotStoreMod] = useState<typeof import('./services/adminSlotInjectorStore') | null>(null);

  // Defer hydrating full 1009-sakhi & admin slot vaults until after initial frame settles
  useEffect(() => {
    let active = true;
    const slotTimer = window.setTimeout(() => {
      import('./services/adminSlotInjectorStore')
        .then((mod) => {
          if (active) setSlotStoreMod(mod);
        })
        .catch(() => {});
    }, 4800);
    const sakhiTimer = window.setTimeout(() => {
      loadFullSakhisModule()
        .then((mod) => {
          if (!active) return;
          setFullSakhisMod(mod);
          setActiveSakhi((prev) => (prev.id === 'sakhi-1' ? mod.getDailyPawanSakhi(dailyDate) : prev));
        })
        .catch(() => {});
    }, 5800);
    return () => {
      active = false;
      window.clearTimeout(slotTimer);
      window.clearTimeout(sakhiTimer);
    };
  }, []);

  const [sakhiUpdateVersion, setSakhiUpdateVersion] = useState(0);

  // Deterministically computed Daily Pawan Sakhi for dailyDate (rotates daily at 12:00 AM), resolved with Slot #13/#2 edits
  const dailySakhi = useMemo(() => {
    const rawDaily = fullSakhisMod ? fullSakhisMod.getDailyPawanSakhi(dailyDate) : getStarterDailySakhi();
    if (slotStoreMod) {
      if (fullSakhisMod?.sakhisDatabase) {
        const resolvedAll = slotStoreMod.getResolvedSakhisList(fullSakhisMod.sakhisDatabase);
        return resolvedAll.find((s) => s.id === rawDaily.id) || resolvedAll[0] || rawDaily;
      }
      return slotStoreMod.getResolvedSakhisList([rawDaily])[0] || rawDaily;
    }
    return rawDaily;
  }, [dailyDate, fullSakhisMod, slotStoreMod, sakhiUpdateVersion]);
  const [customDailySakhi, setCustomDailySakhi] = useState<Sakhi | null>(null);
  const currentDailySakhi = useMemo(() => {
    if (!customDailySakhi) return dailySakhi;
    if (slotStoreMod) {
      return slotStoreMod.getResolvedSakhisList([customDailySakhi])[0] || dailySakhi;
    }
    return customDailySakhi;
  }, [customDailySakhi, dailySakhi, slotStoreMod, sakhiUpdateVersion]);

  // Active sakhi for dedicated Swadhyay or Quiz
  const [activeSakhi, setActiveSakhi] = useState<Sakhi>(() => getStarterDailySakhi());
  const resolvedActiveSakhi = useMemo(() => {
    if (slotStoreMod) {
      if (fullSakhisMod?.sakhisDatabase) {
        const resolvedAll = slotStoreMod.getResolvedSakhisList(fullSakhisMod.sakhisDatabase);
        return resolvedAll.find((s) => s.id === activeSakhi.id) || resolvedAll[0] || activeSakhi;
      }
      return slotStoreMod.getResolvedSakhisList([activeSakhi])[0] || activeSakhi;
    }
    return activeSakhi;
  }, [activeSakhi, fullSakhisMod, slotStoreMod, sakhiUpdateVersion]);

  // Automatically sync activeSakhi & clear daily custom override when calendar date rolls past midnight
  useEffect(() => {
    if (fullSakhisMod && !customDailySakhi) {
      const todaysSakhi = fullSakhisMod.getDailyPawanSakhi(dailyDate);
      setActiveSakhi(todaysSakhi);
    }
  }, [dailyDate, fullSakhisMod, customDailySakhi]);
  const [showSplash, setShowSplash] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    try {
      return localStorage.getItem('sahebworld_splash_on_launch') !== 'false';
    } catch {
      return true;
    }
  });

  const handleFinishSplash = () => {
    setShowSplash(false);
  };
  const [isBlessingOpen, setIsBlessingOpen] = useState(false);
  const [blessingInfo, setBlessingInfo] = useState<{ title?: string; message?: string }>({});
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [settingsInitialTab, setSettingsInitialTab] = useState<SettingsTabId>('general');
  const [isMaryadaOpen, setIsMaryadaOpen] = useState<boolean>(false);
  const [isAdminInjectorOpen, setIsAdminInjectorOpen] = useState<boolean>(false);
  const [adminInjectorInitialSlotId, setAdminInjectorInitialSlotId] = useState<AdminGranthSlotId | null>(null);
  const [selectedUlatvasiId, setSelectedUlatvasiId] = useState<string | null>(null);
  const [initialGranthId, setInitialGranthId] = useState<string | undefined>(undefined);
  const [activeGranthSlug, setActiveGranthSlug] = useState<string>('');

  const activeGranthCard = useMemo(() => {
    if (currentView !== 'grantha' || !activeGranthSlug) return undefined;
    return ALL_DASHBOARD_CARDS.find(
      (c) => c.action.kind === 'granth' && c.action.slug === activeGranthSlug
    );
  }, [currentView, activeGranthSlug]);

  // Open Sacred Maryada Modal automatically on startup after Splash Screen finishes, if not dismissed today
  useEffect(() => {
    if (showSplash) return;
    if (typeof window !== 'undefined') {
      try {
        const todayStr = new Date().toISOString().split('T')[0];
        const lastDismissed = localStorage.getItem('sahebworld_maryada_dismissed_date');
        if (lastDismissed !== todayStr) {
          setIsMaryadaOpen(true);
        }
      } catch (e) {
        console.warn('Error reading Maryada storage:', e);
      }
    }
  }, [showSplash]);
  const [isDhunPlaying, setIsDhunPlaying] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [autoCorrectInitialText, setAutoCorrectInitialText] = useState('');
  const [diaryInitialText, setDiaryInitialText] = useState('');
  const [diaryInitialSakhiNum, setDiaryInitialSakhiNum] = useState<number | undefined>(undefined);

  const handleOpenDiaryWithVerse = (verseText: string, sakhiNumber?: number) => {
    setDiaryInitialText(verseText);
    setDiaryInitialSakhiNum(sakhiNumber);
    setCurrentView('diary');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Re-render when bulk replacements or admin slot updates are applied
  useEffect(() => {
    const hydrateTimer = window.setTimeout(() => {
      import('./services/adminSlotInjectorStore')
        .then(async (storeMod) => {
          setSlotStoreMod(storeMod);
          await storeMod.hydrateAdminSlotsFromIndexedDB();
          const { loadCustomGranthScripture } = await import('./services/customGranthLoader');
          await loadCustomGranthScripture();
        })
        .catch(() => {});
    }, 3500);
    const handleSakhisUpdated = () => {
      setSakhiUpdateVersion((prev) => prev + 1);
    };
    const handleOpenAdminInjector = (e: Event) => {
      if (!isAdminAuthenticated()) {
        setIsAdminInjectorOpen(false);
        return;
      }
      const customEvent = e as CustomEvent<{ slotId?: AdminGranthSlotId }>;
      setAdminInjectorInitialSlotId(customEvent.detail?.slotId ?? null);
      setIsAdminInjectorOpen(true);
    };
    const handleAdminAuthChange = () => {
      if (!isAdminAuthenticated()) {
        setIsAdminInjectorOpen(false);
        setAdminInjectorInitialSlotId(null);
      }
    };
    const handleShortcut = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'i') {
        if (!isAdminAuthenticated()) return;
        e.preventDefault();
        setAdminInjectorInitialSlotId(null);
        setIsAdminInjectorOpen((prev) => !prev);
      }
    };
    const handleOpenGranthDirect = (e: Event) => {
      const customEvent = e as CustomEvent<{ granthSlug?: string }>;
      const slug = customEvent.detail?.granthSlug;
      setInitialGranthId(slug);
      setActiveGranthSlug(slug || '');
      setCurrentView('grantha');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    const handleOpenKarNainonAsGranth = () => {
      setInitialGranthId('kar-nainon-deedar');
      setActiveGranthSlug('kar-nainon-deedar');
      setCurrentView('grantha');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    const handleOpenSantoShabdaiAsGranth = () => {
      setInitialGranthId('santo-shabdai-shabd');
      setActiveGranthSlug('santo-shabdai-shabd');
      setCurrentView('grantha');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    const handleStorageSync = (e: StorageEvent) => {
      handleAdminAuthChange();
      if (
        !e.key ||
        e.key === CONSOLIDATED_INJECTED_STORAGE_KEY ||
        e.key === SAHEB_LOCAL_STORAGE_KEY ||
        e.key.startsWith('sahebworld_admin_slot_')
      ) {
        handleSakhisUpdated();
      }
    };
    window.addEventListener('sahebworld:sakhis-updated', handleSakhisUpdated);
    window.addEventListener(SAHEB_SLOT_UPDATED_EVENT, handleSakhisUpdated);
    window.addEventListener(ADMIN_SLOTS_UPDATED_EVENT, handleSakhisUpdated);
    window.addEventListener(SAHEB_DATA_UPDATED_EVENT, handleSakhisUpdated);
    window.addEventListener(OPEN_ADMIN_INJECTOR_EVENT, handleOpenAdminInjector);
    window.addEventListener('sahebworld:admin-auth-change', handleAdminAuthChange);
    window.addEventListener('storage', handleStorageSync);
    window.addEventListener('sahebworld_open_granth', handleOpenGranthDirect);
    window.addEventListener('sahebworld_open_kar_nainon_deedar', handleOpenKarNainonAsGranth);
    window.addEventListener('sahebworld_open_santo_shabdai_shabd', handleOpenSantoShabdaiAsGranth);
    window.addEventListener('keydown', handleShortcut);
    return () => {
      window.clearTimeout(hydrateTimer);
      window.removeEventListener('sahebworld:sakhis-updated', handleSakhisUpdated);
      window.removeEventListener(SAHEB_SLOT_UPDATED_EVENT, handleSakhisUpdated);
      window.removeEventListener(ADMIN_SLOTS_UPDATED_EVENT, handleSakhisUpdated);
      window.removeEventListener(SAHEB_DATA_UPDATED_EVENT, handleSakhisUpdated);
      window.removeEventListener(OPEN_ADMIN_INJECTOR_EVENT, handleOpenAdminInjector);
      window.removeEventListener('sahebworld:admin-auth-change', handleAdminAuthChange);
      window.removeEventListener('storage', handleStorageSync);
      window.removeEventListener('sahebworld_open_granth', handleOpenGranthDirect);
      window.removeEventListener('sahebworld_open_kar_nainon_deedar', handleOpenKarNainonAsGranth);
      window.removeEventListener('sahebworld_open_santo_shabdai_shabd', handleOpenSantoShabdaiAsGranth);
      window.removeEventListener('keydown', handleShortcut);
    };
  }, []);

  // Global Emergency Escape & Key Listener to ensure 'daily' landing view is always reachable
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        stopTransientSacredAudio();
        ambientAudio.stop();
        stopMode7AutoScroll(true);
        setIsSettingsOpen(false);
        setIsMaryadaOpen(false);
        setIsBlessingOpen(false);
        setIsAdminInjectorOpen(false);
        setCurrentView('daily');
        if (typeof window !== 'undefined') {
          window.history.pushState(null, '', '#/daily');
        }
      }
    };

    const handleEmergencyReset = () => {
      stopTransientSacredAudio();
      ambientAudio.stop();
      satyanaamAudio.stopDhun();
      stopMode7AutoScroll(true);
      setIsDhunPlaying(false);
      setIsSettingsOpen(false);
      setIsMaryadaOpen(false);
      setIsBlessingOpen(false);
      setIsAdminInjectorOpen(false);
      setCurrentView('daily');
      if (typeof window !== 'undefined') {
        window.history.pushState(null, '', '#/daily');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('sahebworld:emergency-reset', handleEmergencyReset);
    window.addEventListener('sahebworld_reset_to_daily', handleEmergencyReset);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('sahebworld:emergency-reset', handleEmergencyReset);
      window.removeEventListener('sahebworld_reset_to_daily', handleEmergencyReset);
    };
  }, []);

  // Global touchstart emergency escape handler for stuck navigation
  useEffect(() => {
    let tapCount = 0;
    let lastTapTime = 0;

    const handleTouchStart = (e: TouchEvent) => {
      // 1. Reset on 3-finger simultaneous touch
      if (e.touches && e.touches.length >= 3) {
        console.warn("[Navigation Emergency] 3-finger touch detected. Resetting to daily view.");
        window.dispatchEvent(new CustomEvent('sahebworld:emergency-reset'));
        return;
      }

      // 2. Reset on 5 rapid consecutive taps
      const now = Date.now();
      if (now - lastTapTime < 500) {
        tapCount += 1;
      } else {
        tapCount = 1;
      }
      lastTapTime = now;

      if (tapCount >= 5) {
        console.warn("[Navigation Emergency] 5 rapid taps detected. Resetting to daily view.");
        window.dispatchEvent(new CustomEvent('sahebworld:emergency-reset'));
        tapCount = 0;
      }
    };

    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    return () => {
      window.removeEventListener('touchstart', handleTouchStart);
    };
  }, []);

  useEffect(() => {
    const handleOpenMaryada = () => setIsMaryadaOpen(true);
    window.addEventListener('sahebworld_open_maryada', handleOpenMaryada);
    return () => {
      window.removeEventListener('sahebworld_open_maryada', handleOpenMaryada);
    };
  }, []);

  // Auto-advance daily sakhi ONLY when the real system calendar day changes across midnight
  const lastSystemDayRef = React.useRef<string>(
    (() => {
      const n = new Date();
      return `${n.getFullYear()}-${n.getMonth()}-${n.getDate()}`;
    })()
  );

  useEffect(() => {
    const checkDateChange = () => {
      const now = new Date();
      const nowKey = `${now.getFullYear()}-${now.getMonth()}-${now.getDate()}`;
      if (nowKey !== lastSystemDayRef.current) {
        const prevSystemKey = lastSystemDayRef.current;
        lastSystemDayRef.current = nowKey;
        setDailyDate((prevDate) => {
          const prevKey = `${prevDate.getFullYear()}-${prevDate.getMonth()}-${prevDate.getDate()}`;
          return prevKey === prevSystemKey ? now : prevDate;
        });
      }
    };

    const intervalId = setInterval(checkDateChange, 30000);
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        checkDateChange();
      }
    };
    window.addEventListener('focus', checkDateChange);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      clearInterval(intervalId);
      window.removeEventListener('focus', checkDateChange);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  useEffect(() => {
    satyanaamAudio.setLanguage(language);
    
    // Dynamically update root <html> element 'dir' & 'lang' attributes
    // Gurmukhi (Punjabi), Devanagari (Hindi), and Latin (English) -> 'ltr'
    if (typeof document !== 'undefined') {
      const scriptDir = getScriptDirection(language);
      const htmlLang = language === 'pb' ? 'pa' : language;
      document.documentElement.setAttribute('dir', scriptDir);
      document.documentElement.setAttribute('lang', htmlLang);
      document.documentElement.setAttribute('data-lang', language);
      document.documentElement.dir = scriptDir;
      document.documentElement.lang = htmlLang;
      if (document.body) {
        document.body.setAttribute('dir', scriptDir);
        document.body.setAttribute('data-lang', language);
        document.body.dir = scriptDir;
      }
    }
  }, [language]);

  useEffect(() => {
    const handleOpenSettings = (e: Event) => {
      const detail = (e as CustomEvent<{ tab?: SettingsTabId }>).detail;
      setSettingsInitialTab(detail?.tab || 'general');
      setIsSettingsOpen(true);
    };
    const handleOpenAccessibility = () => {
      setSettingsInitialTab('accessibility');
      setIsSettingsOpen(true);
    };
    const handleOpenReadingSuite = () => {
      setSettingsInitialTab('reading');
      setIsSettingsOpen(true);
    };
    const handleOpenSakhiFromAssistant = (e: Event) => {
      const detail = (e as CustomEvent<{ sakhi?: Sakhi }>).detail;
      if (detail?.sakhi) {
        setActiveSakhi(detail.sakhi);
        setCurrentView('swadhyay');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    };
    window.addEventListener('sahebworld_open_settings', handleOpenSettings);
    window.addEventListener('sahebworld_open_accessibility', handleOpenAccessibility);
    window.addEventListener('sahebworld_open_advanced_reading_suite', handleOpenReadingSuite);
    window.addEventListener('sahebworld_open_sakhi_swadhyay', handleOpenSakhiFromAssistant);
    return () => {
      window.removeEventListener('sahebworld_open_settings', handleOpenSettings);
      window.removeEventListener('sahebworld_open_accessibility', handleOpenAccessibility);
      window.removeEventListener('sahebworld_open_advanced_reading_suite', handleOpenReadingSuite);
      window.removeEventListener('sahebworld_open_sakhi_swadhyay', handleOpenSakhiFromAssistant);
    };
  }, []);

  const handleToggleDhun = () => {
    const newState = satyanaamAudio.toggleDhun();
    setIsDhunPlaying(newState);
  };

  const handleStartSwadhyay = (sakhi?: Sakhi) => {
    if (sakhi) setActiveSakhi(sakhi);
    setCurrentView('swadhyay');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartQuiz = (sakhi?: Sakhi) => {
    if (sakhi) setActiveSakhi(sakhi);
    setCurrentView('swadhyay');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenBlessing = (title?: string, message?: string) => {
    setBlessingInfo({ title, message });
    setIsBlessingOpen(true);
  };

  const handleSaveToDiary = (reflectionNotes: string, sakhiNumber?: number) => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('sahebworld_diary_entries');
      let existing: DiaryEntry[] = [];
      if (saved) {
        try {
          existing = JSON.parse(saved);
        } catch {
          existing = [];
        }
      }

      const newEntry: DiaryEntry = {
        id: 'diary-' + Date.now(),
        sakhiNumber: sakhiNumber || activeSakhi.number,
        date: new Date().toISOString(),
        notes: reflectionNotes,
        categoryTag: activeSakhi.categoryTitle[language] || 'स्वाध्याय',
      };

      localStorage.setItem('sahebworld_diary_entries', JSON.stringify([newEntry, ...existing]));
    }
  };

  const handleSelectSakhiByNumber = async (num: number) => {
    const [mod, store] = await Promise.all([
      fullSakhisMod ? Promise.resolve(fullSakhisMod) : loadFullSakhisModule(),
      slotStoreMod ? Promise.resolve(slotStoreMod) : import('./services/adminSlotInjectorStore'),
    ]);
    const resolvedList = store.getResolvedSakhisList(mod.sakhisDatabase);
    const found =
      resolvedList.find((s) => s.number === num) ||
      (num >= 1 && num <= resolvedList.length ? resolvedList[num - 1] : undefined);
    if (found) {
      setActiveSakhi(found);
      setCurrentView('swadhyay');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <>
      <Layout
      currentView={currentView}
      onSelectView={handleSelectView}
      language={language}
      onSelectLanguage={setLanguage}
      onOpenSettings={() => {
        setSettingsInitialTab('general');
        setIsSettingsOpen(true);
      }}
      onOpenBlessing={() => handleOpenBlessing()}
      onOpenSakhiSwadhyay={(sakhi) => handleStartSwadhyay(sakhi)}
      isDhunPlaying={isDhunPlaying}
      onToggleDhun={handleToggleDhun}
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={currentView}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18, ease: "easeInOut" }}
          className="w-full min-h-screen"
        >
          <ErrorBoundary
            compact
            language={language}
            key={`view-eb-${currentView}-${errorRetryKey}`}
            onRetry={() => setErrorRetryKey((k) => k + 1)}
            onGoHome={() => handleSelectView('daily')}
          >
            <Suspense fallback={<SacredLoader language={language} />}>
          {/* View 1: Daily Pawan Sakhi Swadhyay */}
      {currentView === 'daily' && (
        <DailyPawanSakhi
          sakhi={currentDailySakhi}
          selectedDate={dailyDate}
          onSelectDate={(newDate) => {
            setDailyDate(newDate);
            setCustomDailySakhi(null);
          }}
          isCustomSakhiActive={customDailySakhi !== null}
          language={language}
          onStartSwadhyay={() => handleStartSwadhyay(currentDailySakhi)}
          onStartQuiz={() => handleStartQuiz(currentDailySakhi)}
          onOpenUlatvasiQuiz={() => {
            setCurrentView('ulatvasi-library');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onToggleDhun={handleToggleDhun}
          onOpenDhunTab={() => setCurrentView('dhun')}
          isDhunPlaying={isDhunPlaying}
          onOpenBlessing={() => handleOpenBlessing()}
          onSaveToDiary={(refText) => handleSaveToDiary(refText, currentDailySakhi.number)}
          onOpenAkhandPath={() => {
            setCurrentView('akhand-path');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onOpenMeditationTimer={() => {
            setCurrentView('meditation-timer');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onSelectSakhi={(s) => {
            setCustomDailySakhi(s);
            setActiveSakhi(s);
          }}
          onRefreshSakhi={async () => {
            const [mod, store] = await Promise.all([
              fullSakhisMod ? Promise.resolve(fullSakhisMod) : loadFullSakhisModule(),
              slotStoreMod ? Promise.resolve(slotStoreMod) : import('./services/adminSlotInjectorStore'),
            ]);
            const list = store.getResolvedSakhisList(mod.sakhisDatabase);
            const rand = list[Math.floor(Math.random() * list.length)] || list[0];
            if (rand) {
              setCustomDailySakhi(rand);
              setActiveSakhi(rand);
            }
          }}
          onNavigateToSearch={(query) => {
            setSearchQuery(query);
            setCurrentView('deep-search');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onNavigateView={(view) => handleSelectView(view)}
          onOpenAutoCorrect={(text) => {
            setAutoCorrectInitialText(text);
            setCurrentView('auto-correct');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onOpenDiaryWithVerse={handleOpenDiaryWithVerse}
          handleSelectSakhiByNumber={handleSelectSakhiByNumber}
          onOpenWallpaperWithHukamnama={(hukamnamaVerse) => {
            setWallpaperInitialHukamnama({ verse: hukamnamaVerse, triggerKey: Date.now() });
            setCurrentView('nature-wallpaper');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      )}

      {/* Unified Master Feature Card Layout for all 58/59 Feature Views */}
      {currentView !== 'daily' && (
        <MasterFeatureCardLayout
          currentView={currentView}
          language={language}
          onBack={() => handleSelectView('daily')}
          onSelectLanguage={setLanguage}
          onOpenSettings={() => {
            setSettingsInitialTab('general');
            setIsSettingsOpen(true);
          }}
          title={activeGranthCard?.title}
          kicker={activeGranthCard?.kicker}
          slotNumber={activeGranthCard?.slotNumber}
        >
          {/* View 2: 5-Step Traditional Swadhyay Study */}
          {currentView === 'swadhyay' && (
        <SwadhyayReader
          key={`swadhyay-${resolvedActiveSakhi?.id || 'none'}-${sakhiUpdateVersion}`}
          sakhi={resolvedActiveSakhi}
          language={language}
          onChangeLanguage={setLanguage}
          onOpenSettings={() => {
            setSettingsInitialTab('general');
            setIsSettingsOpen(true);
          }}
          onOpenBlessing={() =>
            handleOpenBlessing(
              translations[language].swadhyayBlessingTitle,
              translations[language].swadhyayBlessingMsg
            )
          }
          onSaveToDiary={(refText) => handleSaveToDiary(refText)}
          onStartQuiz={() => handleStartQuiz()}
          onSelectSakhi={(s) => handleStartSwadhyay(s)}
          onClose={() => {
            setCurrentView('daily');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      )}

      {/* View 3: Quiz redirect to integrated Swadhyay 10-Step Reader */}
      {currentView === 'quiz' && (
        <SwadhyayReader
          key={`quiz-${resolvedActiveSakhi?.id || 'none'}-${sakhiUpdateVersion}`}
          sakhi={resolvedActiveSakhi}
          language={language}
          onChangeLanguage={setLanguage}
          onOpenSettings={() => {
            setSettingsInitialTab('general');
            setIsSettingsOpen(true);
          }}
          onOpenBlessing={() =>
            handleOpenBlessing(
              translations[language].swadhyayBlessingTitle,
              translations[language].swadhyayBlessingMsg
            )
          }
          onSaveToDiary={(refText) => handleSaveToDiary(refText)}
          onStartQuiz={() => handleStartQuiz()}
          onSelectSakhi={(s) => handleStartSwadhyay(s)}
          onClose={() => {
            setCurrentView('daily');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      )}

      {/* View: Ulatvasi 3D Gaming Quiz & Leaderboard */}
      {currentView === 'ulatvasi-quiz' && (
        <UlatvasiQuiz
          language={language}
          onClose={() => {
            setCurrentView('daily');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onOpenBlessing={() =>
            handleOpenBlessing(
              translations[language].quizBlessingTitle,
              translations[language].quizBlessingMsg
            )
          }
        />
      )}

      {/* View: 250 Ulatvasi Library */}
      {currentView === 'ulatvasi-library' && (
        <UlatvasiLibrary
          language={language}
          onSelectLanguage={setLanguage}
          initialSelectedUlatvasiId={selectedUlatvasiId}
          onSelectUlatvasi={(id) => {
            setSelectedUlatvasiId(id);
          }}
          onOpenBlessing={() =>
            handleOpenBlessing(
              translations[language].quizBlessingTitle,
              translations[language].quizBlessingMsg
            )
          }
          onClose={() => {
            setSelectedUlatvasiId(null);
            setCurrentView('daily');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      )}

      {/* View: Doha Memory Trainer */}
      {currentView === 'doha-memory' && (
        <DohaMemoryTrainer
          language={language}
          onClose={() => {
            setCurrentView('daily');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onOpenBlessing={(title, msg) => handleOpenBlessing(title, msg)}
        />
      )}



      {/* View: Guru Ji 10 Sacred Sutras (सत्य वचन: १० पावन सूत्र) */}
      {currentView === 'das-sutra' && (
        <GuruJiDasSutraView
          language={language}
          onChangeLanguage={setLanguage}
          onClose={() => {
            setCurrentView('daily');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onOpenBlessing={(title, msg) => handleOpenBlessing(title || '१० सूत्र संकल्प', msg || 'सत्यनाम साहेब!')}
          onOpenSwadhyay={(s) => handleStartSwadhyay(s || currentDailySakhi)}
          onOpenDiaryWithVerse={handleOpenDiaryWithVerse}
        />
      )}

      {/* View: Dainik Chintan (Daily Contemplation & Meditation Hub) */}
      {currentView === 'dainik-chintan' && (
        <DainikChintan
          language={language}
          onChangeLanguage={setLanguage}
          onOpenBlessing={(title, msg) => handleOpenBlessing(title || 'चिंतन समर्पण', msg || 'सत्यनाम साहेब!')}
          onClose={() => {
            setCurrentView('daily');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      )}

      {/* View 4: Akhand Path Continuous Scrolling & Auto-advance */}
      {currentView === 'akhand-path' && (
        <AkhandPath
          key={`akhand-path-${sakhiUpdateVersion}-${fullSakhisMod ? 'full' : 'init'}`}
          sakhis={
            slotStoreMod
              ? slotStoreMod.getResolvedSakhisList(fullSakhisMod?.sakhisDatabase || [currentDailySakhi])
              : fullSakhisMod?.sakhisDatabase || [currentDailySakhi]
          }
          language={language}
          onSelectSakhi={(sakhi) => handleStartSwadhyay(sakhi)}
          onOpenBlessing={() =>
            handleOpenBlessing(
              translations[language].akhandPathBlessingTitle,
              translations[language].akhandPathBlessingMsg
            )
          }
          onClose={() => {
            setCurrentView('daily');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      )}

      {/* View: Nitnem Gutka Saheb / Prabhat Path */}
      {currentView === 'nitnem-gutka' && (
        <NitnemGutkaReader
          language={language}
          onSelectLanguage={setLanguage}
          initialSectionId={nitnemInitialSectionId}
          onConsumeInitialSection={() => setNitnemInitialSectionId(null)}
          onClose={() => {
            setCurrentView('daily');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onOpenSettings={() => setIsSettingsOpen(true)}
          onNavigateView={handleSelectView}
        />
      )}

      {/* CORE MODULES & GRANTH VAULTS: Direct Views */}
      {currentView === 'grantha' && (
        <MasterGranthLibrary
          key={initialGranthId || 'library-root'}
          language={language}
          onSelectLanguage={setLanguage}
          initialGranthId={initialGranthId}
          onActiveGranthChange={setActiveGranthSlug}
          onSelectView={(view) => {
            setInitialGranthId(undefined);
            setActiveGranthSlug('');
            setCurrentView(view);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onOpenDiary={() => {
            setInitialGranthId(undefined);
            setActiveGranthSlug('');
            setCurrentView('diary');
          }}
          onOpenSwadhyay={(text) => {
            setInitialGranthId(undefined);
            setActiveGranthSlug('');
            if (text) {
              setSearchQuery(text);
              setCurrentView('swadhyay');
            } else {
              setCurrentView('swadhyay');
            }
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onClose={() => {
            setInitialGranthId(undefined);
            setActiveGranthSlug('');
            setCurrentView('daily');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onOpenSettings={() => setIsSettingsOpen(true)}
        />
      )}

      {/* View 6: Personal Spiritual Diary / Journal */}
      {currentView === 'diary' && (
        <SpiritualDiary
          language={language}
          initialText={diaryInitialText}
          initialSakhiNumber={diaryInitialSakhiNum}
          onSelectSakhiNumber={handleSelectSakhiByNumber}
          onClose={() => {
            setDiaryInitialText('');
            setDiaryInitialSakhiNum(undefined);
            setCurrentView('daily');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      )}

      {/* View 8: Saheb Jantri (Spiritual Calendar) */}
      {currentView === 'jantri' && (
        <SpiritualCalendar
          language={language}
          onClose={() => {
            setCurrentView('daily');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onOpenNitnem={() => {
            handleOpenSlot1Section('poonam-vandana');
          }}
        />
      )}

      {/* View 9: Mantra Tracker (Sadhana) */}
      {currentView === 'mantra-tracker' && (
        <MantraTracker 
          language={language} 
          onClose={() => setCurrentView('daily')}
        />
      )}

      {/* View 10: Audio Library */}
      {currentView === 'audio-library' && (
        <AudioLibrary 
          language={language} 
          onClose={() => setCurrentView('daily')}
        />
      )}

      {/* View 11: Universe Map (Brahmand Darshan) */}
      {currentView === 'universe-map' && (
        <UniverseMap
          language={language}
          onClose={() => {
            setCurrentView('daily');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      )}

      {/* View: Satguru Kabir Saheb Parichay: चारों युगों की लीलाएँ */}
      {currentView === 'life-journey' && (
        <KabirParichayFourYugas
          language={language}
          onOpenSwadhyay={() => {
            setCurrentView('swadhyay');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onClose={() => {
            setCurrentView('daily');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      )}

      {/* View 13: Deep Search Engine */}
      {currentView === 'deep-search' && (
        <DeepSearch 
          language={language} 
          initialQuery={searchQuery}
          onSelectSakhi={(sakhi) => handleStartSwadhyay(sakhi)}
          onSelectUlatvasi={(id) => {
            setSelectedUlatvasiId(id);
            setCurrentView('ulatvasi-library');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onClose={() => setCurrentView('daily')}
        />
      )}

      {/* View 14: Meditation Timer */}
      {currentView === 'meditation-timer' && (
        <MeditationTimer 
          language={language} 
          onOpenDailySakhi={() => {
            setCurrentView('daily');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onClose={() => setCurrentView('daily')}
        />
      )}

      {/* View 15: Community Board */}
      {currentView === 'community-board' && (
        <CommunityBoard 
          language={language} 
          onClose={() => setCurrentView('daily')}
        />
      )}

      {/* View: Spiritual Growth Dashboard & 10-Step Progress */}
      {currentView === 'growth-dashboard' && (
        <SpiritualGrowthDashboard 
          language={language} 
          onClose={() => setCurrentView('daily')}
          onNavigateToSwadhyay={(sakhiNum, step) => {
            if (sakhiNum) handleSelectSakhiByNumber(sakhiNum);
            setCurrentView('swadhyay');
          }}
          onNavigateView={(view) => setCurrentView(view)}
        />
      )}
      
      {/* View 12: App Health Diagnostic */}
      {currentView === 'health-diagnostic' && (
        <AppHealthDiagnostic 
          language={language} 
          onClose={() => setCurrentView('daily')}
        />
      )}

      {/* View: Sacred Ashrams & Locations */}
      {currentView === 'sacred-ashrams' && (
        <SacredAshrams 
          language={language} 
          onClose={() => setCurrentView('daily')}
          onOpenDhun={() => setCurrentView('dhun')}
          onOpenMeditation={() => setCurrentView('meditation-timer')}
        />
      )}

      {/* View 7: Satguru Satyanaam Resonance Dhun Player & Custom Audio */}
      {currentView === 'dhun' && (
        <SatyanaamDhunPlayer 
          language={language} 
          onClose={() => {
            setCurrentView('daily');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      )}

      {/* View 17: Auto-Correct Sacred Text Tool */}
      {currentView === 'auto-correct' && (
        <AutoCorrectTool 
          language={language} 
          onClose={() => {
            setAutoCorrectInitialText('');
            setCurrentView('daily');
          }}
          initialText={autoCorrectInitialText}
          onOpenSwadhyay={(sakhiNum) => handleSelectSakhiByNumber(sakhiNum)}
        />
      )}

      {/* View 18: Consolidated 5-Step Discourse Engine (Satguru Kabir Satyanaam Path-Pradarshak) */}
      {currentView === 'discourse-engine' && (
        <DiscourseEngine
          language={language}
          initialSakhi={resolvedActiveSakhi}
          onOpenBlessing={(title, msg) => handleOpenBlessing(title, msg)}
          onClose={() => {
            setCurrentView('daily');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      )}

      {/* View: Satguru Divine Guidance & Problem Solver */}
      {currentView === 'divine-guidance' && (
        <DivineGuidance
          language={language}
          onClose={() => {
            setCurrentView('daily');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onOpenBlessing={(title, msg) => handleOpenBlessing(title, msg)}
          onSaveToDiary={(notes) => handleSaveToDiary(notes)}
          onOpenSwadhyay={(sakhiNum) => {
            if (sakhiNum) handleSelectSakhiByNumber(sakhiNum);
            else {
              setCurrentView('swadhyay');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
          }}
        />
      )}

      {/* View: Panchamrit Niyam & Daily Spiritual Discipline */}
      {currentView === 'spiritual-discipline' && (
        <SpiritualDiscipline
          language={language}
          onSelectLanguage={setLanguage}
          onClose={() => {
            setCurrentView('daily');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onOpenBlessing={(title, msg) => handleOpenBlessing(title, msg)}
        />
      )}

      {/* View: Sacred Leela Stories & Episodes */}
      {currentView === 'sacred-leelas' && (
        <SacredLeelas
          language={language}
          onSelectLanguage={setLanguage}
          onClose={() => {
            setCurrentView('daily');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onOpenBlessing={(title, msg) => handleOpenBlessing(title, msg)}
          onOpenSwadhyay={(sakhiText) => {
            if (sakhiText) {
              setSearchQuery(sakhiText);
              setCurrentView('swadhyay');
            } else {
              setCurrentView('swadhyay');
            }
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      )}

      {currentView === 'santo-shabdai-bhajan' && (
        <MasterFeatureCardLayout currentView={currentView} language={language} onBack={() => handleSelectView('daily')} onSelectLanguage={setLanguage} onOpenSettings={() => setIsSettingsOpen(true)} slotNumber={10}>
          <SantoShabdaiBhajanBooklet onClose={() => handleSelectView('daily')} />
        </MasterFeatureCardLayout>
      )}
      {currentView === 'sakhi-memorization' && (
        <MasterFeatureCardLayout currentView={currentView} language={language} onBack={() => handleSelectView('daily')} onSelectLanguage={setLanguage} onOpenSettings={() => setIsSettingsOpen(true)} slotNumber={13}>
          <SakhiMemorizationDiary onClose={() => handleSelectView('daily')} />
        </MasterFeatureCardLayout>
      )}
      {currentView === 'akhand-radio' && (
        <MasterFeatureCardLayout currentView={currentView} language={language} onBack={() => handleSelectView('daily')} onSelectLanguage={setLanguage} onOpenSettings={() => setIsSettingsOpen(true)} slotNumber={15}>
          <AkhandRadioPlayer onClose={() => handleSelectView('daily')} />
        </MasterFeatureCardLayout>
      )}
      {currentView === 'prashna-chakra' && (
        <MasterFeatureCardLayout currentView={currentView} language={language} onBack={() => handleSelectView('daily')} onSelectLanguage={setLanguage} onOpenSettings={() => setIsSettingsOpen(true)} slotNumber={18}>
          <PrashnaChakraGuidance onClose={() => handleSelectView('daily')} />
        </MasterFeatureCardLayout>
      )}
      {currentView === 'sattvic-guide' && (
        <MasterFeatureCardLayout currentView={currentView} language={language} onBack={() => handleSelectView('daily')} onSelectLanguage={setLanguage} onOpenSettings={() => setIsSettingsOpen(true)}>
          <SattvicDietGuide onClose={() => handleSelectView('daily')} />
        </MasterFeatureCardLayout>
      )}
      {currentView === 'ajapa-jaap' && (
        <MasterFeatureCardLayout currentView={currentView} language={language} onBack={() => handleSelectView('daily')} onSelectLanguage={setLanguage} onOpenSettings={() => setIsSettingsOpen(true)} slotNumber={25}>
          <AjapaJaapPacer onClose={() => handleSelectView('daily')} />
        </MasterFeatureCardLayout>
      )}
      {currentView === 'seva-ledger' && (
        <MasterFeatureCardLayout currentView={currentView} language={language} onBack={() => handleSelectView('daily')} onSelectLanguage={setLanguage} onOpenSettings={() => setIsSettingsOpen(true)} slotNumber={26}>
          <SevaDashanshLedger onClose={() => handleSelectView('daily')} />
        </MasterFeatureCardLayout>
      )}
      {currentView === 'family-satsang' && (
        <MasterFeatureCardLayout currentView={currentView} language={language} onBack={() => handleSelectView('daily')} onSelectLanguage={setLanguage} onOpenSettings={() => setIsSettingsOpen(true)} slotNumber={28}>
          <FamilySatsangChecklist onClose={() => handleSelectView('daily')} />
        </MasterFeatureCardLayout>
      )}
      {currentView === 'kabir-calendar' && (
        <MasterFeatureCardLayout currentView={currentView} language={language} onBack={() => handleSelectView('daily')} onSelectLanguage={setLanguage} onOpenSettings={() => setIsSettingsOpen(true)} slotNumber={29}>
          <KabirPanthCalendar onClose={() => handleSelectView('daily')} />
        </MasterFeatureCardLayout>
      )}
      {currentView === 'chetavani-anthology' && (
        <MasterFeatureCardLayout currentView={currentView} language={language} onBack={() => handleSelectView('daily')} onSelectLanguage={setLanguage} onOpenSettings={() => setIsSettingsOpen(true)} slotNumber={36}>
          <VairagyaChetawaniReader onClose={() => handleSelectView('daily')} />
        </MasterFeatureCardLayout>
      )}
      {currentView === 'chauka-guide' && (
        <MasterFeatureCardLayout currentView={currentView} language={language} onBack={() => handleSelectView('daily')} onSelectLanguage={setLanguage} onOpenSettings={() => setIsSettingsOpen(true)} slotNumber={42}>
          <ChaukaAartiStepGuide onClose={() => handleSelectView('daily')} />
        </MasterFeatureCardLayout>
      )}
      {currentView === 'disciples-lives' && (
        <MasterFeatureCardLayout currentView={currentView} language={language} onBack={() => handleSelectView('daily')} onSelectLanguage={setLanguage} onOpenSettings={() => setIsSettingsOpen(true)} slotNumber={55}>
          <DisciplesAndSaintsLives onClose={() => handleSelectView('daily')} />
        </MasterFeatureCardLayout>
      )}
      {currentView === 'inner-peace-vani' && (
        <MasterFeatureCardLayout currentView={currentView} language={language} onBack={() => handleSelectView('daily')} onSelectLanguage={setLanguage} onOpenSettings={() => setIsSettingsOpen(true)} slotNumber={59}>
          <InnerPeaceRemedyView onClose={() => handleSelectView('daily')} />
        </MasterFeatureCardLayout>
      )}

      {/* View: Complete Sandhya Aarti & Prayer Sanctuary */}
      {currentView === 'aarti-sanctuary' && (
        <AartiSanctuary
          language={language}
          onSelectLanguage={setLanguage}
          onClose={() => {
            setCurrentView('daily');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onOpenBlessing={(title, msg) => handleOpenBlessing(title, msg)}
        />
      )}

      {/* View: Kabir Shabd-Amrit Kosha (Mystical Glossary) */}
      {currentView === 'shabd-kosha' && (
        <ShabdKosha
          language={language}
          onClose={() => {
            setCurrentView('daily');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onOpenBlessing={(title, msg) => handleOpenBlessing(title, msg)}
          onOpenSwadhyay={(term) => {
            setSearchQuery(term);
            setCurrentView('deep-search');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      )}

      {/* View: Sacred Satsang Video Discourses */}
      {currentView === 'satsang-video' && (
        <SatsangVideoLibrary
          language={language}
          onClose={() => {
            setCurrentView('daily');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      )}

      {/* View: Daily Sadhana Goals & Streaks Tracker */}
      {currentView === 'sadhana-goals' && (
        <DailySadhanaGoal
          language={language}
          onNavigateToSwadhyay={() => {
            setCurrentView('swadhyay');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onNavigateToTimer={() => {
            setCurrentView('meditation-timer');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onNavigateToMantra={() => {
            setCurrentView('mantra-tracker');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onOpenDiaryWithVerse={handleOpenDiaryWithVerse}
          onClose={() => {
            setCurrentView('daily');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      )}

      {/* View: Traditional Damakheda Bhajan & Shabad Repository */}
      {currentView === 'bhajan-repository' && (
        <BhajanRepository
          language={language}
          onClose={() => {
            setCurrentView('daily');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      )}

      {/* View: Damakheda Granth-Suchi & Time-Based Dashboard */}
      {currentView === 'damakheda-index' && (
        <DamakhedaGranthIndexView
          language={language}
          onSelectSection={(secId) => {
            // Switch to nitnem-gutka and select section
            setCurrentView('nitnem-gutka');
            window.location.hash = '#nitnem-gutka';
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onClose={() => {
            setCurrentView('daily');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      )}

      {/* View: Slot #40 — Acharya Parampara & Vansh Bayalis Mahima */}
      {(currentView === 'acharya-parampara' || currentView === 'vansh-bayalis') && (
        <AcharyaParampara
          language={language}
          onNavigateView={handleSelectView}
          onClose={() => {
            setCurrentView('daily');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      )}

      {/* View: Satya Naam Maha Margdarshika */}
      {currentView === 'satya-naam' && (
        <SatyaNaamMahaMargdarshika
          language={language}
          onClose={() => {
            setCurrentView('daily');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      )}

      {/* View: Aatma Ke 16 Bhushan & Gyan-Chakra */}
      {(currentView === 'aatma-bhushan' || currentView === 'gyan-chakra') && (
        <AatmaBhushanModule
          language={language}
          onClose={() => {
            setCurrentView('daily');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onSaveToDiary={(notes, sakhiNum) => handleOpenDiaryWithVerse(notes, sakhiNum)}
          onOpenDeepSearch={(q) => {
            setSearchQuery(q);
            setCurrentView('deep-search');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      )}

      {/* View: Satguru Kabir Saheb Divine Sacred Darshan */}
      {currentView === 'divine-darshan' && (
        <DivineDarshanModule
          language={language}
          onClose={() => {
            setCurrentView('daily');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onOpenBlessing={(title, msg) => handleOpenBlessing(title, msg)}
          focusSection={slot14FocusRequest?.section || null}
          focusTriggerKey={slot14FocusRequest?.triggerKey}
        />
      )}

      {/* View: Chetawani Saarang (Essence of Warnings) */}
      {currentView === 'chetavani-saarang' && (
        <div className="max-w-7xl mx-auto px-4 py-8">
          <ChetawaniSaarang 
            language={language} 
            onClose={() => {
              setCurrentView('daily');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenSwadhyay={(num) => handleSelectSakhiByNumber(num)}
          />
        </div>
      )}

      {/* View: Sri Guru Granth Sahib & Satguru Kabir Bani Engine */}
      {currentView === 'sggs-kabir-bani' && (
        <SggsKabirBaniEngine
          onBack={() => {
            setCurrentView('daily');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      )}

      {/* View: Nature Wallpaper Engine */}
      {currentView === 'nature-wallpaper' && (
        <NatureWallpaperEngine
          language={language}
          onLanguageChange={setLanguage}
          initialHukamnama={wallpaperInitialHukamnama}
          onClose={() => {
            setWallpaperInitialHukamnama(null);
            setCurrentView('daily');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      )}

      {/* View: Sri Guru Granth Sahib Kabir Daily Hukamnama */}
      {currentView === 'hukamnama' && (
        <DailyHukamnamaView
          language={language}
          onLanguageChange={setLanguage}
          onBack={() => {
            setCurrentView('daily');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onOpenWallpaperEngine={(hukamnamaVerse) => {
            setWallpaperInitialHukamnama({ verse: hukamnamaVerse, triggerKey: Date.now() });
            setCurrentView('nature-wallpaper');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onOpenSwadhyay={async (verse) => {
            const { convertHukamnamaToSakhi } = await import('./services/dailyHukamnamaService');
            const sakhi = convertHukamnamaToSakhi(verse);
            setActiveSakhi(sakhi);
            setCurrentView('swadhyay');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      )}

      {/* View: Central Core Principle (मूल सिद्धांत: एक सत्यनाम से सब सधै) */}
      {currentView === 'mool-siddhant' && (
        <MoolSiddhantModule
          language={language}
          onClose={() => {
            setCurrentView('daily');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onNavigateView={handleSelectView}
          onSelectLanguage={setLanguage}
        />
      )}

      {/* View: Module 1 — Kabir Vani Greeting Card Maker */}
      {currentView === 'vani-card-maker' && (
        <KabirVaniCardMaker
          language={language}
          onSelectLanguage={setLanguage}
          onNavigateView={handleSelectView}
          onClose={() => {
            setCurrentView('daily');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      )}

      {/* View: Module 2 — De-addiction & Satvik Sankalp Tracker */}
      {currentView === 'satvik-sankalp' && (
        <SatvikSankalpTracker
          language={language}
          onSelectLanguage={setLanguage}
          onNavigateView={handleSelectView}
          onClose={() => {
            setCurrentView('daily');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      )}

      {/* View: Module 3 — Kabir Gyan Spiritual Quiz */}
      {currentView === 'kabir-gyan-quiz' && (
        <KabirGyanQuiz
          language={language}
          onSelectLanguage={setLanguage}
          onNavigateView={handleSelectView}
          onClose={() => {
            setCurrentView('daily');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      )}

      {/* View: Slot #58 — Rehatnama (50 Religious Rules of Kabir Panth) */}
      {currentView === 'rehatnama' && (
        <RehatnamaView
          language={language}
          onClose={() => {
            setCurrentView('daily');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      )}

          {/* View: Satyanaam: The Supreme Panacea */}
          {currentView === 'satyanaam-panacea' && (
            <SatyanaamPanaceaView
              language={language}
              onSelectLanguage={setLanguage}
              onNavigateView={handleSelectView}
              onClose={() => {
                setCurrentView('daily');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          )}

          {/* View: Slot #12 — Satguru Kabir Amritvani Sangrah */}
          {currentView === 'amritvani-sangrah' && (
            <AmritvaniSangrahView
              language={language}
              onClose={() => {
                setCurrentView('daily');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          )}

          {/* View: Slot #21 — Divya Darshan & Sacred Gallery */}
          {currentView === 'divya-darshan-gallery' && (
            <DivyaDarshanGalleryView
              language={language}
              onClose={() => {
                setCurrentView('daily');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          )}

          {/* View: Slot #60 — Kabir Panthic Sanskars & Baal Vatika */}
          {currentView === 'sanskar-baal-vatika' && (
            <KabirSanskarsAndBaalVatikaView
              language={language}
              onClose={() => {
                setCurrentView('daily');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          )}

          {/* View: Slot #22 — Pawan Chouka Aarti & Mangal Path */}
          {currentView === 'chouka-aarti-mangal' && (
            <ChoukaAartiMangalView
              language={language}
              onClose={() => {
                setCurrentView('daily');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          )}

          {/* View: Slot #23 — Spiritual Shanka-Samadhan & Satguru Vachan */}
          {currentView === 'shanka-samadhan' && (
            <ShankaSamadhanView
              language={language}
              onClose={() => {
                setCurrentView('daily');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          )}
        </MasterFeatureCardLayout>
      )}

      {/* Guaranteed Permanent Safety Fallback: Never Blank */}
      {![
        'daily', 'swadhyay', 'das-sutra', 'dainik-chintan', 'nitnem-gutka', 'quiz',
        'ulatvasi-quiz', 'ulatvasi-library', 'akhand-path', 'grantha', 'diary', 'dhun',
        'jantri', 'mantra-tracker', 'audio-library', 'universe-map', 'health-diagnostic',
        'deep-search', 'meditation-timer', 'community-board', 'life-journey', 'auto-correct',
        'sacred-ashrams', 'discourse-engine', 'divine-guidance', 'spiritual-discipline',
        'sacred-leelas', 'aarti-sanctuary', 'shabd-kosha', 'satsang-video', 'sadhana-goals',
        'growth-dashboard', 'bhajan-repository', 'damakheda-index', 'acharya-parampara',
        'divine-darshan', 'chetavani-saarang', 'sggs-kabir-bani', 'satya-naam', 'aatma-bhushan',
        'gyan-chakra', 'nature-wallpaper', 'mool-siddhant', 'hukamnama',
        'vani-card-maker', 'satvik-sankalp', 'kabir-gyan-quiz', 'vansh-bayalis', 'rehatnama', 'satyanaam-panacea',
        'amritvani-sangrah', 'divya-darshan-gallery', 'sanskar-baal-vatika', 'chouka-aarti-mangal', 'shanka-samadhan',
        'santo-shabdai-bhajan', 'sakhi-memorization', 'akhand-radio', 'prashna-chakra', 'sattvic-guide',
        'ajapa-jaap', 'seva-ledger', 'family-satsang', 'kabir-calendar', 'chetavani-anthology',
        'chauka-guide', 'disciples-lives', 'inner-peace-vani'
      ].includes(currentView) && (
        <DailyPawanSakhi
          sakhi={currentDailySakhi}
          selectedDate={dailyDate}
          onSelectDate={(newDate) => {
            setDailyDate(newDate);
            setCustomDailySakhi(null);
          }}
          isCustomSakhiActive={customDailySakhi !== null}
          language={language}
          onStartSwadhyay={() => handleStartSwadhyay(currentDailySakhi)}
          onStartQuiz={() => handleStartQuiz(currentDailySakhi)}
          onOpenUlatvasiQuiz={() => {
            setCurrentView('ulatvasi-library');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onToggleDhun={handleToggleDhun}
          onOpenDhunTab={() => setCurrentView('dhun')}
          isDhunPlaying={isDhunPlaying}
          onOpenBlessing={() => handleOpenBlessing()}
          onSaveToDiary={(refText) => handleSaveToDiary(refText, currentDailySakhi.number)}
          onOpenAkhandPath={() => {
            setCurrentView('akhand-path');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onOpenMeditationTimer={() => {
            setCurrentView('meditation-timer');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onSelectSakhi={(s) => {
            setCustomDailySakhi(s);
            setActiveSakhi(s);
          }}
          onRefreshSakhi={async () => {
            const [mod, store] = await Promise.all([
              fullSakhisMod ? Promise.resolve(fullSakhisMod) : loadFullSakhisModule(),
              slotStoreMod ? Promise.resolve(slotStoreMod) : import('./services/adminSlotInjectorStore'),
            ]);
            const list = store.getResolvedSakhisList(mod.sakhisDatabase);
            const rand = list[Math.floor(Math.random() * list.length)] || list[0];
            if (rand) {
              setCustomDailySakhi(rand);
              setActiveSakhi(rand);
            }
          }}
          onNavigateToSearch={(query) => {
            setSearchQuery(query);
            setCurrentView('deep-search');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onNavigateView={(view) => handleSelectView(view)}
          onOpenAutoCorrect={(text) => {
            setAutoCorrectInitialText(text);
            setCurrentView('auto-correct');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onOpenDiaryWithVerse={handleOpenDiaryWithVerse}
          onOpenWallpaperWithHukamnama={(hukamnamaVerse) => {
            setWallpaperInitialHukamnama({ verse: hukamnamaVerse, triggerKey: Date.now() });
            setCurrentView('nature-wallpaper');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      )}
            </Suspense>
          </ErrorBoundary>
        </motion.div>
      </AnimatePresence>

      {/* Global Rose Petal Shower & Divine Blessing Modal */}
      {isBlessingOpen && (
        <ErrorBoundary compact language={language} onGoHome={() => setIsBlessingOpen(false)}>
          <Suspense fallback={null}>
            <RosePetalShower
              isOpen={true}
              onClose={() => {
                stopTransientSacredAudio();
                setIsBlessingOpen(false);
              }}
              language={language}
              title={blessingInfo.title}
              message={blessingInfo.message}
              onOpenSlot14={(section) => handleOpenSlot14Section(section)}
            />
          </Suspense>
        </ErrorBoundary>
      )}

      {/* Unified Global Settings Modal (General, Accessibility & Vani, Reading Suite & History) */}
      {isSettingsOpen && (
        <ErrorBoundary compact language={language} onGoHome={() => setIsSettingsOpen(false)}>
          <Suspense fallback={null}>
            <SettingsModal
              isOpen={true}
              onClose={() => {
                stopTransientSacredAudio();
                setIsSettingsOpen(false);
              }}
              language={language}
              onSelectLanguage={setLanguage}
              isDhunPlaying={isDhunPlaying}
              onToggleDhun={handleToggleDhun}
              initialTab={settingsInitialTab}
              onNavigateView={handleSelectView}
              onPreviewSplash={() => {
                setShowSplash(true);
                setIsSettingsOpen(false);
              }}
            />
          </Suspense>
        </ErrorBoundary>
      )}

      {/* Admin All-Card Slot Data Injector Modal */}
      {isAdminInjectorOpen && (
        <ErrorBoundary compact language={language} onGoHome={() => setIsAdminInjectorOpen(false)}>
          <Suspense fallback={null}>
            <AdminDataInjector
              isOpen={true}
              initialSlotId={adminInjectorInitialSlotId}
              onClose={() => {
                setIsAdminInjectorOpen(false);
                setAdminInjectorInitialSlotId(null);
              }}
              language={language}
            />
          </Suspense>
        </ErrorBoundary>
      )}

      {/* Three-Language Rotating Chakra Splash Screen */}
      <AnimatePresence>
        {showSplash && (
          <SplashScreen
            language={language}
            onFinish={handleFinishSplash}
            onSelectLanguage={setLanguage}
          />
        )}
      </AnimatePresence>

      {/* Respectful Sacred Maryada & Protocol Modal on App Startup */}
      <ErrorBoundary compact language={language} onGoHome={() => setIsMaryadaOpen(false)}>
        <SacredMaryadaModal
          isOpen={isMaryadaOpen}
          onClose={() => {
            stopTransientSacredAudio();
            setIsMaryadaOpen(false);
          }}
          language={language}
          onOpenSlot14={(section) => handleOpenSlot14Section(section)}
          onOpenSlot1={(sectionId) => handleOpenSlot1Section(sectionId)}
        />
            </ErrorBoundary>

      {/* Network Status & Offline Toast Indicator */}
      <NetworkStatusIndicator />
      <GlobalSahebBadgeReplacer language={language} />

    </Layout>
    </>
    
  );
}

export default function App() {
  return (
    <SpiritualThemeProvider>
      <LanguageProvider>
        <MainApp />
      </LanguageProvider>
    </SpiritualThemeProvider>
  );
}
