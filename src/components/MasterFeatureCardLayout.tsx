import React, { useState, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { 
  ArrowLeft, 
  Settings, 
  ChevronLeft,
  ChevronRight,
  Sun,
  Moon,
  Wifi, 
  WifiOff, 
  CheckCircle2,
  Bookmark,
  Eye,
  EyeOff,
  Sparkles,
  Volume2,
  VolumeX
} from 'lucide-react';
import { Language, AppView, SACRED_BRANDING } from '../types';
import { useAppTheme } from '../theme/ThemeContext';
import { sacredHaptics } from '../services/haptics';
import { ALL_DASHBOARD_CARDS } from '../data/dashboardCardsCatalog';
import { useOnlineStatus } from '../hooks/usePWAInstall';
import { SlotSacredArtwork } from './SlotSacredArtwork';
import { SatyanaamBanner } from './SacredIcons';
import { satyanaamAudio, DHUN_STATE_EVENT } from '../services/audioDhun';

export interface MasterFeatureCardLayoutProps {
  currentView: AppView;
  language: Language;
  onBack: () => void;
  onSelectLanguage: (lang: Language) => void;
  onOpenSettings: () => void;
  onOpenAccessibility?: () => void;
  title?: string | { hi: string; pb: string; en: string };
  kicker?: string | { hi: string; pb: string; en: string };
  slotNumber?: number;
  children: React.ReactNode;
  className?: string;
  hideCreamContainer?: boolean;
}

// Fallback catalog of localized titles for all views
const VIEW_TITLES: Record<string, { hi: string; pb: string; en: string }> = {
 'daily': { hi: 'दैनिक पावन साखी', pb: 'ਦੈਨਿਕ ਪਾਵਨ ਸਾਖੀ', en: 'Daily Pawan Sakhi' },
 'swadhyay': { hi: '११-चरणीय पारंपरिक स्वाध्याय', pb: '੧੧-ਪੜਾਵੀ ਪਰੰਪਰਾਗਤ ਸਵਾਧਿਆਏ', en: '11-Step Traditional Swadhyay' },
 'das-sutra': { hi: '१० सत्य वचन सूत्र', pb: '੧੦ ਸੱਤ ਵਚਨ ਸੂਤਰ', en: '10 Satya Vachan Sutras' },
 'dainik-chintan': { hi: 'दैनिक चिंतन एवं मनन', pb: 'ਦੈਨਿਕ ਚਿੰਤਨ ਤੇ ਮਨਨ', en: 'Daily Contemplation' },
 'nitnem-gutka': { hi: 'नितनेम गुटका साहेब', pb: 'ਨਿਤਨੇਮ ਗੁਟਕਾ ਸਾਹੇਬ', en: 'Nitnem Gutka Saheb' },
 'grantha': { hi: 'समग्र पावन ग्रन्थालय', pb: 'ਸਮੁੱਚੀ ਪਾਵਨ ਗ੍ਰੰਥਾਵਲੀ', en: 'Sacred Granth Library' },
 'quiz': { hi: 'आध्यात्मिक प्रश्नोत्तरी', pb: 'ਰੂਹਾਨੀ ਪ੍ਰਸ਼ਨੋਤਰੀ', en: 'Spiritual Quiz' },
 'akhand-path': { hi: 'अखंड साखी पाठ (अविराम श्रवण)', pb: 'ਅਖੰਡ ਸਾਖੀ ਪਾਠ (ਨਿਰੰਤਰ ਸ਼੍ਰਵਣ)', en: 'Akhand Sakhi Path' },
 'diary': { hi: 'आत्मिक डायरी एवं चिंतन', pb: 'ਆਤਮਿਕ ਡਾਇਰੀ ਤੇ ਚਿੰਤਨ', en: 'Spiritual Diary & Reflection' },
 'dhun': { hi: 'सत्यनाम पावन धुन एवं सुमिरन', pb: 'ਸਤਯਨਾਮ ਪਾਵਨ ਧੁਨ ਤੇ ਸਿਮਰਨ', en: 'Satyanaam Sacred Dhun' },
 'jantri': { hi: 'पावन कबीर जंत्री एवं उत्सव', pb: 'ਪਾਵਨ ਕਬੀਰ ਜੰਤਰੀ ਤੇ ਉਤਸਵ', en: 'Sacred Kabir Jantri' },
 'mantra-tracker': { hi: 'नाम-सिमरन आवर्तन (माला काउंटर)', pb: 'ਨਾਮ-ਸਿਮਰਨ (ਮਾਲਾ ਜਾਪ ਕਾਊਂਟਰ)', en: 'Simran & Jaap Counter' },
 'audio-library': { hi: 'पावन ऑडियो लाइब्रेरी', pb: 'ਪਾਵਨ ਆਡੀਓ ਲਾਇਬ੍ਰੇਰੀ', en: 'Sacred Audio Library' },
 'universe-map': { hi: 'अलौकिक ब्रह्मांड दर्शन', pb: 'ਅਲੌਕਿਕ ਬ੍ਰਹਿਮੰਡ ਦਰਸ਼ਨ', en: 'Sacred Universe Map' },
 'aatma-bhushan': { hi: 'आत्मा के १६ भूषण', pb: 'ਆਤਮਾ ਦੇ ੧੬ ਭੂਸ਼ਣ', en: '16 Ornaments of Soul' },
 'gyan-chakra': { hi: 'ज्ञान चक्र • आत्मा के १६ भूषण', pb: 'ਗਿਆਨ ਚੱਕਰ • ਆਤਮਾ ਦੇ ੧੬ ਭੂਸ਼ਣ', en: 'Gyan Chakra 3D Sacred Wheel' },
 'life-journey': { hi: 'सतगुरु कबीर साहेब परिचय एवं चारों युग लीलाएं', pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਪਰਿਚੈ ਤੇ ਚਾਰੇ ਜੁੱਗ ਲੀਲਾਵਾਂ', en: 'Satguru Kabir Biography & Four Yugas' },
 'auto-correct': { hi: 'सत्यनाम शुद्धि साधन', pb: 'ਸਤਯਨਾਮ ਸ਼ੁੱਧੀ ਸਾਧਨ', en: 'Satyanaam Auto-Correct' },
 'sacred-ashrams': { hi: 'पावन ऐतिहासिक आश्रम व तीर्थ', pb: 'ਪਾਵਨ ਇਤਿਹਾਸਕ ਆਸ਼ਰਮ ਤੇ ਤੀਰਥ', en: 'Sacred Ashrams & Shrines' },
 'discourse-engine': { hi: 'सतगुरु सत्संग प्रवचन', pb: 'ਸਤਗੁਰੂ ਸਤਿਸੰਗ ਪ੍ਰਵਚਨ', en: 'Satsang Discourse Engine' },
 'divine-guidance': { hi: 'सतगुरु दिव्य आदेश एवं मार्गदर्शन', pb: 'ਸਤਗੁਰੂ ਦਿਵਯ ਆਦੇਸ਼ ਤੇ ਮਾਰਗਦਰਸ਼ਨ', en: 'Divine Guidance Oracle' },
 'spiritual-discipline': { hi: 'पंचामृत नेम एवं साधना ट्रैकर', pb: 'ਪੰਚਾਮ੍ਰਿਤ ਨੇਮ ਤੇ ਸਾਧਨਾ ਟਰੈਕਰ', en: 'Panchamrit Vows Tracker' },
 'sacred-leelas': { hi: 'सतगुरु कबीर अमर लीलाएं', pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਅਮਰ ਲੀਲਾਵਾਂ', en: 'Sacred Kabir Leelas' },
 'aarti-sanctuary': { hi: 'अलौकिक संध्या आरती एवं प्रभात गान', pb: 'ਅਲੌਕਿਕ ਸੰਧਿਆ ਆਰਤੀ ਤੇ ਪ੍ਰਭਾਤ ਗਾਨ', en: 'Evening Aarti & Morning Chants' },
 'shabd-kosha': { hi: 'कबीर वाणी शब्दकोश', pb: 'ਕਬੀਰ ਬਾਣੀ ਸ਼ਬਦਕੋਸ਼', en: 'Kabir Vani Shabdakosha' },
 'satsang-video': { hi: 'पावन सत्संग वीडियो लाइब्रेरी', pb: 'ਪਾਵਨ ਸਤਿਸੰਗ ਵੀਡੀਓ ਲਾਇਬ੍ਰੇਰੀ', en: 'Satsang Video Library' },
 'sadhana-goals': { hi: 'दैनिक साधना लक्ष्य एवं संकल्प', pb: 'ਰੋਜ਼ਾਨਾ ਸਾਧਨਾ ਟੀਚੇ ਤੇ ਸੰਕਲਪ', en: 'Daily Sadhana Goals Tracker' },
 'growth-dashboard': { hi: 'आध्यात्मिक साधना प्रगति डैशबोर्ड', pb: 'ਰੂਹਾਨੀ ਸਾਧਨਾ ਪ੍ਰਗਤੀ ਡੈਸ਼ਬੋਰਡ', en: 'Spiritual Growth Dashboard' },
 'bhajan-repository': { hi: 'पावन भजन व पद संग्रह', pb: 'ਪਾਵਨ ਭਜਨ ਤੇ ਪਦ ਸੰਗ੍ਰਹਿ', en: 'Bhajan & Pad Repository' },
 'damakheda-index': { hi: 'दामाखेड़ा ग्रन्थ सूची', pb: 'ਦਾਮਾਖੇੜਾ ਗ੍ਰੰਥ ਸੂਚੀ', en: 'Damakheda Granth Index' },
 'acharya-parampara': { hi: 'आचार्य परंपरा व वंश बयालीस महिमा', pb: 'ਆਚਾਰਯ ਪਰੰਪਰਾ ਤੇ ਵੰਸ਼ ਬਿਆਲੀਸ ਮਹਿਮਾ', en: 'Acharya Parampara & Vansh Bayalis' },
 'divine-darshan': { hi: 'सतगुरु कबीर साहेब दिव्य पावन दर्शन', pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦਿਵਯ ਪਾਵਨ ਦਰਸ਼ਨ', en: 'Satguru Kabir Saheb Divine Darshan' },
 'chetavani-saarang': { hi: 'चेतावनी सारंग', pb: 'ਚੇਤਾਵਨੀ ਸਾਰੰਗ', en: 'Chetavani Saarang' },
 'sggs-kabir-bani': { hi: 'श्री गुरु ग्रंथ साहिब एवं सतगुरु कबीर साहेब वाणी', pb: 'ਸ੍ਰੀ ਗੁਰੂ ਗ੍ਰੰਥ ਸਾਹਿਬ ਤੇ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਬਾਣੀ', en: 'Sri Guru Granth Sahib & Satguru Kabir Saheb Bani' },
 'doha-memory': { hi: 'दोहा स्मृति साधना', pb: 'ਦੋਹਾ ਸਮ੍ਰਿਤੀ ਸਾਧਨਾ', en: 'Doha Memory Trainer' },
 'satya-naam': { hi: 'सत्यनाम एवं सारशब्द', pb: 'ਸਤਯਨਾਮ ਅਤੇ ਸਾਰਸ਼ਬਦ', en: 'Satyanaam & Saar Shabd' },
 'nature-wallpaper': { hi: 'कुदरत वॉलपेपर जनरेटर', pb: 'ਕੁਦਰਤ ਵਾਲਪੇਪਰ ਜਨਰੇਟਰ', en: 'Nature Wallpaper Generator' },
 'mool-siddhant': { hi: 'मूल सिद्धांत (एक सत्यनाम से सब सधै)', pb: 'ਮੂਲ ਸਿਧਾਂਤ (ਇੱਕ ਸਤਯਨਾਮ ਤੋਂ ਸਭ ਸਧੈ)', en: 'Core Principle (Master the One Satyanaam)' },
 'hukamnama': { hi: 'पावन दैनिक हुकमनामा', pb: 'ਪਾਵਨ ਦੈਨਿਕ ਹੁਕਮਨਾਮਾ', en: 'Daily Hukamnama' },
 'vani-card-maker': { hi: 'कबीर वाणी कार्ड स्टूडियो', pb: 'ਕਬੀਰ ਬਾਣੀ ਕਾਰਡ ਸਟੂਡੀਓ', en: 'Kabir Vani Card Studio' },
 'satvik-sankalp': { hi: 'नशामुक्ति एवं सात्विक संकल्प', pb: 'ਨਸ਼ਾਮੁਕਤੀ ਤੇ ਸਾਤਵਿਕ ਸੰਕਲਪ', en: 'Satvik Sankalp Tracker' },
 'kabir-gyan-quiz': { hi: 'कबीर ज्ञान प्रश्नोत्तरी', pb: 'ਕਬੀਰ ਗਿਆਨ ਕੁਇਜ਼', en: 'Kabir Gyan Quiz' },
 'vansh-bayalis': { hi: 'आचार्य परंपरा व वंश बयालीस महिमा', pb: 'ਆਚਾਰਯ ਪਰੰਪਰਾ ਤੇ ਵੰਸ਼ ਬਿਆਲੀਸ ਮਹਿਮਾ', en: 'Acharya Parampara & Vansh Bayalis' },
 'rehatnama': { hi: 'रहतनामा (कबीर पंथ के 50 धार्मिक नियम)', pb: 'ਰਹਤਨਾਮਾ (ਕਬੀਰ ਪੰਥ ਦੇ ੫੦ ਧਾਰਮਿਕ ਨਿਯਮ)', en: 'Rehatnama (50 Religious Rules)' },
 'satyanaam-panacea': { 
    hi: 'सत्यनाम महा-औषधि (Satyanaam Panacea)', 
    pb: 'ਸਤਯਨਾਮ ਮਹਾ-ਔਸ਼ਧੀ (Satyanaam Panacea)', 
    en: 'Satyanaam Panacea (Universal Spiritual Remedy)' 
  },
 'ulatvasi-quiz': { hi: 'उलटबांसी 3D गेमिंग प्रश्नोत्तरी', pb: 'ਉਲਟਬਾਂਸੀ ੩ਡੀ ਕੁਇਜ਼', en: 'Ulatvasi 3D Quiz' },
 'ulatvasi-library': { hi: '२५० उलटबांसी पद संग्रह', pb: '੨੫੦ ਉਲਟਬਾਂਸੀ ਪਦ ਸੰਗ੍ਰਹਿ', en: '250 Ulatvasi Library' },
 'deep-search': { hi: 'समग्र ग्रन्थ अन्वेषण', pb: 'ਸਮੁੱਚੀ ਗ੍ਰੰਥ ਖੋਜ', en: 'Deep Scripture Search' },
 'meditation-timer': { hi: 'सुमिरन टाइमर एवं आत्म-ध्यान', pb: 'ਸੁਮਿਰਨ ਟਾਈਮਰ ਤੇ ਆਤਮ-ਧਿਆਨ', en: 'Sumiran & Meditation Timer' },
 'community-board': { hi: 'साधना मंच (सत्संग संवाद)', pb: 'ਸਾਧਨਾ ਮੰਚ (ਸਤਿਸੰਗ ਸੰਵਾਦ)', en: 'Sadhana Community Board' },
 'health-diagnostic': { hi: 'ऐप स्वास्थ्य एवं ऑफ़लाइन स्थिति', pb: 'ਐਪ ਸਿਹਤ ਤੇ ਔਫਲਾਈਨ ਸਥਿਤੀ', en: 'App Diagnostic & Offline Status' },
 'amritvani-sangrah': { hi: 'सतगुरु कबीर अमृतवाणी संग्रह', pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਅੰਮ੍ਰਿਤਬਾਣੀ ਸੰਗ੍ਰਹਿ', en: 'Satguru Kabir Amritvani Sangrah' },
 'divya-darshan-gallery': { hi: 'सतगुरु कबीर दिव्य दर्शन एवं पावन चित्र दीर्घा', pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਦਿਵਯ ਦਰਸ਼ਨ ਤੇ ਪਾਵਨ ਚਿੱਤਰ ਗੈਲਰੀ', en: 'Satguru Kabir Divya Darshan & Sacred Gallery' },
 'chouka-aarti-mangal': { hi: 'सतगुरु कबीर पावन चौका आरती एवं मंगल पाठ', pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਪਾਵਨ ਚੌਕਾ ਆਰਤੀ ਤੇ ਮੰਗਲ ਪਾਠ', en: 'Satguru Kabir Pawan Chouka Aarti & Mangal Path' },
 'shanka-samadhan': { hi: 'सतगुरु कबीर आध्यात्मिक शंका-समाधान एवं सतगुरु वचन', pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਅਧਿਆਤਮਿਕ ਸ਼ੰਕਾ-ਸਮਾਧਾਨ ਤੇ ਸਤਗੁਰੂ ਬਚਨ', en: 'Satguru Kabir Spiritual Q&A & Satguru Vachan' },
 'sanskar-baal-vatika': { hi: 'कबीर पंथिक गृहस्थ संस्कार एवं बाल वाटिका', pb: 'ਕਬੀਰ ਪੰਥਕ ਗ੍ਰਿਹਸਥ ਸੰਸਕਾਰ ਅਤੇ ਬਾਲ ਬਾਟਿਕਾ', en: 'Kabir Panthic Sanskars & Baal Vatika' },
 'teerth-wallpapers': { hi: 'दिव्य दर्शन एवं पावन तीर्थ वॉलपेपर गैलरी', pb: 'ਦਿਵਯ ਦਰਸ਼ਨ ਅਤੇ ਪਾਵਨ ਤੀਰਥ ਵਾਲਪੇਪਰ ਗੈਲरी', en: 'Divya Darshan & Sacred Teerth Wallpapers' },
 'santo-shabdai-bhajan': { hi: 'सतगुरु कबीर साहेब के भजन एवं राग-ताली पुस्तिका', pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦੇ ਭਜਨ ਤੇ ਰਾਗ-ਤਾਲੀ ਪੁਸਤਿਕਾ', en: 'Bhajan & Raag-Taali Booklet' },
 'sakhi-memorization': { hi: 'साखी कंठस्थ एवं मनन डायरी', pb: 'ਸਾਖੀ ਕੰਠਸਥ ਤੇ ਮਨਨ ਡਾਇਰੀ', en: 'Sakhi Memorization & Contemplation Flashcards' },
 'akhand-radio': { hi: 'प्रभात व संध्या अखंड श्रवण रेडियो', pb: 'प्रभात ਤੇ ਸੰਧਿਆ ਅਖੰਡ ਸ਼੍ਰਵਣ ਰੇਡੀਓ', en: 'Continuous Prabhat & Sandhya Radio' },
 'prashna-chakra': { hi: 'संकट व दुविधा में सतगुरु मार्गदर्शन — प्रश्न-चक्र', pb: 'ਸੰਕਟ ਤੇ ਦੁविधा ਵਿੱਚ ਸਤਗੁਰੂ ਮਾਰਗਦਰਸ਼ਨ — ਪ੍ਰਸ਼ਨ-ਚੱਕਰ', en: 'Prashna-Chakra Spiritual Guidance' },
 'ajapa-jaap': { hi: 'अजपा जाप एवं श्वास-सुरति अभ्यास', pb: 'ਅਜਪਾ ਜਾਪ ਤੇ ਸੁਆਸ-ਸੁਰਤ ਅਭਿਆस', en: 'Ajapa Jaap & Breath-Awareness Rhythm' },
 'seva-ledger': { hi: 'सत्संग सेवा एवं दान-दशांश हिसाब-किताब', pb: 'ਸਤਿਸੰਗ ਸੇਵਾ ਤੇ ਦਾਨ-ਦਸ਼ਾਂਸ਼ ਹਿਸਾਬ-ਕਿਤਾਬ', en: 'Seva & Dashansh Offline Ledger' },
 'family-satsang': { hi: 'सत्संग मंडल एवं परिवार स्वाध्याय समूह', pb: 'ਸਤਿਸੰਗ ਮੰਡਲ ਤੇ ਪਰਿਵਾਰ ਸਵਾਧਿਆਏ ਸਮੂਹ', en: 'Family & Satsang Study Checklist' },
 'kabir-calendar': { hi: 'कबीर पंथिक पर्व, मेला एवं उत्सव कैलेंडर', pb: 'ਕਬੀਰ ਪੰਥਕ ਪਰਵ, ਮੇਲਾ ਤੇ ਉਤਸਵ ਕੈਲੰਡਰ', en: 'Kabir Panth Parva, Mela & Utsav Calendar' },
 'chetavani-anthology': { hi: 'वैराग्य एवं काल-चेतावनी विशेष पाठ', pb: 'ਵੈਰਾਗ ਤੇ ਕਾਲ-ਚੇਤਾਵਨੀ ਵਿਸ਼ੇਸ਼ ਪਾਠ', en: 'Vairagya & Kaal-Chetawani Anthology' },
 'chauka-guide': { hi: 'चौका-आरती एवं पूजा-विधि चरणबद्ध प्रशिक्षक', pb: 'ਚੌਕਾ-ਆਰਤੀ ਤੇ ਪੂਜਾ-विधि ਪੜਾਅਵਾਰ ਮਾਰਗਦਰਸ਼ਕ', en: 'Chauka-Aarti Step-by-Step Guide' },
 'disciples-lives': { hi: 'प्रमुख शिष्य एवं संत चरित्र', pb: 'ਪ੍ਰਮੁੱਖ ਸ਼ਿੱਖ ਤੇ ਸੰਤ ਚਰਿੱਤਰ', en: 'Lives of Principal Disciples & Saints' },
 'inner-peace-vani': { hi: 'क्रोध, भय, चिंता व अहंकार निवारण वाणी', pb: 'ਕ੍ਰੋਧ, ਭੈ, ਚਿੰता ਤੇ ਹੰਕਾਰ ਨਿਵਾਰਣ ਬਾਣੀ', en: 'Inner Peace Remedy Vani' },
};

const VIEW_SLOT_FALLBACKS: Partial<Record<AppView, number>> = {
 'nitnem-gutka': 1,
 'grantha': 4,
 'ulatvasi-library': 6,
 'sggs-kabir-bani': 8,
 'santo-shabdai-bhajan': 10,
 'satya-naam': 11,
 'amritvani-sangrah': 12,
 'daily': 13,
 'sakhi-memorization': 13,
 'divine-darshan': 14,
 'akhand-path': 15,
 'akhand-radio': 15,
 'aarti-sanctuary': 16,
 'aatma-bhushan': 17,
 'gyan-chakra': 17,
 'hukamnama': 18,
 'prashna-chakra': 18,
 'das-sutra': 19,
 'dainik-chintan': 20,
 'sattvic-guide': 20,
 'divya-darshan-gallery': 21,
 'damakheda-index': 21,
 'bhajan-repository': 22,
 'chouka-aarti-mangal': 22,
 'shanka-samadhan': 23,
 'dhun': 23,
 'mantra-tracker': 24,
 'meditation-timer': 25,
 'ajapa-jaap': 25,
 'seva-ledger': 26,
 'spiritual-discipline': 26,
 'growth-dashboard': 27,
 'family-satsang': 28,
 'sadhana-goals': 28,
 'kabir-calendar': 29,
 'divine-guidance': 29,
 'community-board': 30,
 'audio-library': 31,
 'satsang-video': 32,
 'swadhyay': 33,
 'quiz': 33,
 'ulatvasi-quiz': 34,
 'doha-memory': 35,
 'chetavani-anthology': 36,
 'chetavani-saarang': 36,
 'shabd-kosha': 37,
 'life-journey': 38,
 'sacred-leelas': 39,
 'acharya-parampara': 40,
 'vansh-bayalis': 40,
 'discourse-engine': 41,
 'chauka-guide': 42,
 'jantri': 43,
 'sacred-ashrams': 44,
 'universe-map': 45,
 'deep-search': 46,
 'diary': 47,
 'vani-card-maker': 48,
 'auto-correct': 49,
 'health-diagnostic': 50,
 'nature-wallpaper': 55,
 'disciples-lives': 55,
 'satvik-sankalp': 56,
 'kabir-gyan-quiz': 57,
 'rehatnama': 58,
 'satyanaam-panacea': 59,
 'inner-peace-vani': 59,
 'sanskar-baal-vatika': 60,
 'teerth-wallpapers': 60,
};

export const MasterFeatureCardLayout: React.FC<MasterFeatureCardLayoutProps> = ({
  currentView,
  language,
  onBack,
  onSelectLanguage,
  onOpenSettings,
  title,
  kicker,
  slotNumber,
  children,
  className = '',
  hideCreamContainer = false,
}) => {
  const { isDarkMode, theme, fontSize, setFontSize, toggleDarkMode } = useAppTheme();
  const isOnline = useOnlineStatus();
  const [isZenActive, setIsZenActive] = useState<boolean>(false);
  const [isFullscreenActive, setIsFullscreenActive] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('sahebworld_fullscreen');
      if (saved !== null) return saved === '1';
    } catch {}
    return false;
  });
  const [isDhunPlaying, setIsDhunPlaying] = useState<boolean>(() => Boolean(satyanaamAudio?.getIsAnyPlaying?.()));

  useEffect(() => {
    const syncDhun = () => setIsDhunPlaying(Boolean(satyanaamAudio?.getIsAnyPlaying?.()));
    window.addEventListener(DHUN_STATE_EVENT, syncDhun);
    return () => window.removeEventListener(DHUN_STATE_EVENT, syncDhun);
  }, []);

  const headerRef = useRef<HTMLElement>(null);
  const [headerHeight, setHeaderHeight] = useState<number>(118);
  const movingBarRef = useRef<HTMLDivElement>(null);
  const [barCanLeft, setBarCanLeft] = useState(false);
  const [barCanRight, setBarCanRight] = useState(false);
  const [showBhavarthGlobal, setShowBhavarthGlobal] = useState<boolean>(() => {
    try {
      return localStorage.getItem('sahebworld_show_bhavarth') !== 'false';
    } catch {
      return true;
    }
  });

  useEffect(() => {
    const syncBhavarth = (e: Event) => {
      const detail = (e as CustomEvent<{ show?: boolean; showBhavarth?: boolean }>).detail;
      const next =
        typeof detail?.show === 'boolean'
          ? detail.show
          : typeof detail?.showBhavarth === 'boolean'
          ? detail.showBhavarth
          : (() => {
              try {
                return localStorage.getItem('sahebworld_show_bhavarth') !== 'false';
              } catch {
                return true;
              }
            })();
      setShowBhavarthGlobal(next);
    };
    window.addEventListener('sahebworld_bhavarth_changed', syncBhavarth as EventListener);
    window.addEventListener('storage', syncBhavarth);
    return () => {
      window.removeEventListener('sahebworld_bhavarth_changed', syncBhavarth as EventListener);
      window.removeEventListener('storage', syncBhavarth);
    };
  }, []);

  const toggleGlobalBhavarth = () => {
    sacredHaptics.lightTap();
    setShowBhavarthGlobal((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('sahebworld_show_bhavarth', String(next));
        window.dispatchEvent(
          new CustomEvent('sahebworld_bhavarth_changed', {
            detail: { show: next, showBhavarth: next },
          })
        );
      } catch {}
      return next;
    });
  };

  const FONT_SCALE_ORDER: Array<'small' | 'normal' | 'medium' | 'large' | 'xlarge' | 'xl' | 'elderly'> = [
 'small', 'normal', 'medium', 'large', 'xlarge', 'xl', 'elderly'
  ];

  const adjustFontSize = (delta: -1 | 1) => {
    sacredHaptics.lightTap();
    const curIdx = Math.max(0, FONT_SCALE_ORDER.indexOf(fontSize));
    const nextIdx = Math.max(0, Math.min(FONT_SCALE_ORDER.length - 1, curIdx + delta));
    setFontSize(FONT_SCALE_ORDER[nextIdx]);
  };

  const syncMovingBarArrows = useCallback(() => {
    const el = movingBarRef.current;
    if (!el) return;
    setBarCanLeft(el.scrollLeft > 4);
    setBarCanRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    syncMovingBarArrows();
    const t = window.setTimeout(syncMovingBarArrows, 180);
    window.addEventListener('resize', syncMovingBarArrows, { passive: true });
    window.addEventListener('sahebworld:topbar-portal-ready', syncMovingBarArrows);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('resize', syncMovingBarArrows);
      window.removeEventListener('sahebworld:topbar-portal-ready', syncMovingBarArrows);
    };
  }, [syncMovingBarArrows, currentView, language]);

  const scrollMovingBar = (dir: -1 | 1) => {
    sacredHaptics.lightTap();
    movingBarRef.current?.scrollBy({ left: dir * 180, behavior: 'smooth' });
  };

  useEffect(() => {
    const handleZenState = (e: Event) => {
      const detail = (e as CustomEvent<{ active?: boolean }>).detail;
      if (typeof detail?.active === 'boolean') {
        setIsZenActive(detail.active);
      } else {
        setIsZenActive((prev) => !prev);
      }
    };
    const handleFsChange = () => {
      setIsFullscreenActive(!!document.fullscreenElement);
    };
    const handleCustomFs = (e: Event) => {
      const detail = (e as CustomEvent<{ isFullscreen?: boolean }>).detail;
      if (typeof detail?.isFullscreen === 'boolean') {
        setIsFullscreenActive(detail.isFullscreen);
      } else {
        setIsFullscreenActive((prev) => !prev);
      }
    };
    window.addEventListener('sahebworld:zen-mode-change', handleZenState);
    window.addEventListener('sahebworld_toggle_zen_mode', handleZenState);
    document.addEventListener('fullscreenchange', handleFsChange);
    document.addEventListener('webkitfullscreenchange', handleFsChange);
    window.addEventListener('sahebworld:fullscreen-change', handleCustomFs);
    return () => {
      window.removeEventListener('sahebworld:zen-mode-change', handleZenState);
      window.removeEventListener('sahebworld_toggle_zen_mode', handleZenState);
      document.removeEventListener('fullscreenchange', handleFsChange);
      document.removeEventListener('webkitfullscreenchange', handleFsChange);
      window.removeEventListener('sahebworld:fullscreen-change', handleCustomFs);
    };
  }, []);

  useEffect(() => {
    setIsZenActive(false);
  }, [currentView]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const rafId = requestAnimationFrame(() => {
        window.dispatchEvent(new CustomEvent('sahebworld:topbar-portal-ready'));
      });
      return () => cancelAnimationFrame(rafId);
    }
  }, [isZenActive, currentView]);

  useEffect(() => {
    const el = headerRef.current;
    if (!el || typeof window === 'undefined') return;
    const syncHeight = () => {
      const rect = el.getBoundingClientRect();
      const nextHeight = Math.max(44, Math.ceil(rect.height));
      setHeaderHeight((prev) => (Math.abs(prev - nextHeight) > 1 ? nextHeight : prev));
      document.documentElement.style.setProperty('--master-header-height', `${nextHeight + (isZenActive ? 0 : isFullscreenActive ? 6 : 10)}px`);
    };
    syncHeight();
    const rafId = requestAnimationFrame(syncHeight);
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(syncHeight);
      ro.observe(el);
    }
    window.addEventListener('resize', syncHeight, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      ro?.disconnect();
      window.removeEventListener('resize', syncHeight);
      document.documentElement.style.removeProperty('--master-header-height');
    };
  }, [currentView, language, isZenActive, isFullscreenActive]);

  // Find metadata from catalog if not explicitly passed
  const cardInCatalog = (ALL_DASHBOARD_CARDS || []).find((c) => {
    if (!c?.action) return false;
    if (c.action.kind === 'view' && c.action.view === currentView) return true;
    if (c.action.kind === 'swadhyay' && (currentView === 'swadhyay' || currentView === 'quiz')) return true;
    if (c.action.kind === 'akhand-path' && currentView === 'akhand-path') return true;
    if (c.action.kind === 'meditation-timer' && currentView === 'meditation-timer') return true;
    if (c.action.kind === 'dhun' && currentView === 'dhun') return true;
    if (c.action.kind === 'daily-anchor' && currentView === 'daily') return true;
    return false;
  });

  const activeSlotNumber = slotNumber || cardInCatalog?.slotNumber || VIEW_SLOT_FALLBACKS?.[currentView];

  // Resolve Title
  const resolvedTitle = (() => {
    if (title) {
      if (typeof title === 'string') return title;
      return title?.[language] || title?.hi || '';
    }
    if (cardInCatalog) {
      return cardInCatalog?.title?.[language] || cardInCatalog?.title?.hi || '';
    }
    const fallback = VIEW_TITLES[currentView];
    if (fallback) {
      return fallback?.[language] || fallback?.hi || '';
    }
    return 'सत्यनाम पावन दर्शन';
  })();

  // Resolve Kicker
  const resolvedKicker = (() => {
    if (kicker) {
      if (typeof kicker === 'string') return kicker;
      return kicker?.[language] || kicker?.hi || '';
    }
    if (cardInCatalog) {
      return cardInCatalog?.kicker?.[language] || cardInCatalog?.kicker?.hi || '';
    }
    return '';
  })();

  const headerBar = (
    <div
      style={{
        top: isFullscreenActive ? '52px' : '0px',
        paddingTop: 'env(safe-area-inset-top, 0px)',
      }}
      className={`fixed inset-x-0 z-[195] pointer-events-none print:hidden ${
        isZenActive ? 'px-0' : 'px-2 xs:px-3 sm:px-4'
      }`}
    >
      <header
        ref={headerRef}
        id="master-screen-header-stack"
        style={{
          backgroundColor: isDarkMode ? 'rgba(28, 20, 15, 0.98)' : 'rgba(253, 248, 238, 0.98)',
          borderColor: 'rgba(217, 119, 6, 0.45)',
        }}
        className={`pointer-events-auto max-w-5xl mx-auto ${
          isZenActive ? 'rounded-none border-x-0 border-t-0 px-2.5 py-1.5' : 'rounded-2xl border px-2.5 sm:px-3 py-1.5 sm:py-2'
        } border-b shadow-md backdrop-blur-md flex flex-col gap-1.5 transition-all w-full overflow-hidden`}
      >
        {/* Consolidated Line 1: Back + Single Centered ॥ सत्यनाम ॥ + Slot Title (generous line-height prevents matra clipping) */}
        {!isZenActive && (
 <div className="flex flex-col gap-1 border-b border-amber-500/20 pb-1.5 w-full min-w-0">
   <div className="grid grid-cols-[auto_1fr_auto] items-center gap-2 w-full min-w-0">
     <button
       type="button"
       id="master-back-btn"
       onClick={() => {
         sacredHaptics.lightTap();
         onBack();
       }}
       style={{
         backgroundColor: isDarkMode ? '#2C1E16' : '#FFFDF9',
         borderColor: 'rgba(217, 119, 6, 0.45)',
         color: isDarkMode ? '#FDE68A' : '#6B1D1D',
       }}
       className="min-h-[34px] px-2.5 py-1 rounded-xl border flex items-center gap-1 leading-[1.75] hover:opacity-90 active:scale-95 transition-all cursor-pointer shadow-2xs shrink-0 font-serif font-black text-xs"
       title="Back"
       aria-label="Back"
     >
       <ArrowLeft className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400 shrink-0" />
       <span>{language === 'pb' ? 'ਵਾਪਸ' : language === 'en' ? 'Back' : 'वापस'}</span>
     </button>

     <div className="flex items-center justify-center min-w-0 px-1 py-0.5">
       {!isFullscreenActive && (
         <SatyanaamBanner
           language={language}
           size="xs"
           color={isDarkMode ? '#FDE68A' : '#6B1D1D'}
         />
       )}
     </div>

     <div className="flex items-center justify-end shrink-0">
       {activeSlotNumber ? (
         <span className="text-[10px] font-black font-serif px-2 py-0.5 leading-[1.6] rounded-full bg-amber-500/20 text-amber-900 dark:text-amber-200 border border-amber-500/35 whitespace-nowrap">
           Slot #{activeSlotNumber}
         </span>
       ) : (
         <span className="w-10" aria-hidden="true" />
       )}
     </div>
   </div>

   <h1
     style={{ color: isDarkMode ? '#FDE68A' : '#6B1D1D' }}
     className="text-xs sm:text-sm md:text-base font-serif font-black text-center leading-[1.75] py-0.5 px-1 break-words"
     title={resolvedTitle}
   >
     {resolvedTitle}
   </h1>
 </div>
        )}

        {/* Line 2: Global Horizontally Moveable / Scrollable User Settings & Reader Action Bar (Slots 1–60) */}
 <div className="relative flex items-center w-full min-w-0">
          {barCanLeft && (
 <button
              type="button"
              onClick={() => scrollMovingBar(-1)}
              aria-label="Scroll toolbar left"
              className="shrink-0 mr-1 h-6 w-6 rounded-full bg-amber-500/20 hover:bg-amber-500/35 text-amber-900 dark:text-amber-100 border border-amber-500/40 flex items-center justify-center cursor-pointer transition active:scale-90"
            >
 <ChevronLeft className="w-3.5 h-3.5" />
 </button>
          )}

 <div
            id="master-global-movable-settings-bar"
            ref={movingBarRef}
            onScroll={syncMovingBarArrows}
            className="overflow-x-auto whitespace-nowrap no-scrollbar flex items-center justify-start md:justify-center gap-1 sm:gap-1.5 py-0.5 pr-1 flex-1 min-w-0 scroll-smooth touch-pan-x"
          >
            {/* Saheb Assistant (✦) inside Top Movable Settings Bar across Slots 1–60 */}
 <button
              type="button"
              id="master-topbar-saheb-assistant-btn"
              onClick={() => {
                sacredHaptics.lightTap();
                window.dispatchEvent(new CustomEvent('sahebworld_open_saheb_assistant'));
              }}
              style={{
                backgroundColor: isDarkMode ? '#3A281A' : '#8B2500',
                borderColor: 'rgba(217, 119, 6, 0.75)',
                color: '#FFFDF7',
              }}
              className="min-h-[30px] px-2 sm:px-2.5 py-0.5 rounded-lg border flex items-center justify-center gap-1 leading-[1.5] hover:opacity-90 active:scale-95 transition-all cursor-pointer shadow-2xs shrink-0 text-[10px] sm:text-[11px] font-serif font-black"
              title={language === 'pb' ? 'ਸਾਹੇਬ ਸਹਾਇਕ' : language === 'en' ? 'Saheb Assistant' : 'साहेब सहायक'}
            >
 <Sparkles className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-300 shrink-0" />
 <span>{language === 'pb' ? 'ਸਾਹੇਬ ਸਹਾਇਕ' : language === 'en' ? 'Assistant' : 'साहेब सहायक'}</span>
 </button>

            {/* Satyanaam Dhun Audio (Speaker) Toggle inside Top Movable Settings Bar */}
 <button
              type="button"
              id="master-topbar-dhun-toggle-btn"
              onClick={() => {
                sacredHaptics.lightTap();
                satyanaamAudio.toggleDhun();
              }}
              aria-pressed={isDhunPlaying}
              style={{
                backgroundColor: isDhunPlaying
                  ? (isDarkMode ? '#B45309' : '#8B2500')
                  : (isDarkMode ? '#2C1E16' : '#FFFDF9'),
                borderColor: isDhunPlaying ? '#D97706' : 'rgba(217, 119, 6, 0.45)',
                color: isDhunPlaying ? '#FFFFFF' : (isDarkMode ? '#FDE68A' : '#6B1D1D'),
              }}
              className="min-h-[30px] px-1.5 sm:px-2 py-0.5 rounded-lg border flex items-center justify-center gap-1 leading-[1.5] hover:opacity-90 active:scale-95 transition-all cursor-pointer shadow-2xs shrink-0 text-[10px] sm:text-[11px] font-serif font-black"
              title={
                isDhunPlaying
                  ? (language === 'pb' ? 'ਸਤਯਨਾਮ ਧੁਨ ਰੋਕੋ' : language === 'en' ? 'Pause Satyanaam Dhun' : 'सत्यनाम धुन रोकें')
                  : (language === 'pb' ? 'ਸਤਯਨਾਮ ਧੁਨ ਚਲਾਓ' : language === 'en' ? 'Play Satyanaam Dhun' : 'सत्यनाम धुन सुनें')
              }
              aria-label="Satyanaam Dhun Audio"
            >
              {isDhunPlaying ? <Volume2 className="w-3.5 h-3.5 shrink-0" /> : <VolumeX className="w-3.5 h-3.5 shrink-0" />}
 </button>

            {/* Global User Settings Button (Opens full Settings Modal across Slots 1–60 & Zen Mode) */}
 <button
              type="button"
              id="master-topbar-user-settings-btn"
              onClick={() => {
                sacredHaptics.lightTap();
                onOpenSettings();
              }}
              style={{
                backgroundColor: isDarkMode ? '#3A281A' : '#FFF7E6',
                borderColor: 'rgba(217, 119, 6, 0.6)',
                color: isDarkMode ? '#FDE68A' : '#6B1D1D',
              }}
              className="min-h-[30px] px-1.5 sm:px-2.5 py-0.5 rounded-lg border flex items-center justify-center gap-1 leading-[1.5] hover:opacity-90 active:scale-95 transition-all cursor-pointer shadow-2xs shrink-0 text-[10px] sm:text-[11px] font-serif font-black"
              title={language === 'pb' ? 'ਯੂਜ਼ਰ ਸੈਟਿੰਗਜ਼' : language === 'en' ? 'User Settings' : 'यूज़र सेटिंग्स'}
            >
 <Settings className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-700 dark:text-amber-400 shrink-0" />
 <span>{language === 'pb' ? 'ਯੂਜ਼ਰ ਸੈਟਿੰਗਜ਼' : language === 'en' ? 'User Settings' : 'यूज़र सेटिंग्स'}</span>
 </button>

            {/* Quick Global Bhavarth (Meaning) Show/Hide Toggle across Slots 1–60 & Zen Mode */}
 <button
              type="button"
              id="master-topbar-bhavarth-toggle-btn"
              onClick={toggleGlobalBhavarth}
              aria-pressed={showBhavarthGlobal}
              style={{
                backgroundColor: showBhavarthGlobal
                  ? (isDarkMode ? '#B45309' : '#8B2500')
                  : (isDarkMode ? '#2C1E16' : '#FFFDF9'),
                borderColor: showBhavarthGlobal ? '#D97706' : 'rgba(217, 119, 6, 0.45)',
                color: showBhavarthGlobal ? '#FFFFFF' : (isDarkMode ? '#FDE68A' : '#6B1D1D'),
              }}
              className="min-h-[30px] px-1.5 sm:px-2.5 py-0.5 rounded-lg border flex items-center justify-center gap-1 leading-[1.5] hover:opacity-90 active:scale-95 transition-all cursor-pointer shadow-2xs shrink-0 text-[10px] sm:text-[11px] font-serif font-black whitespace-nowrap"
              title={language === 'pb' ? 'ਭਾਵਾਰਥ ਦਿਖਾਓ/ਛੁਪਾਓ' : language === 'en' ? 'Show/Hide Bhavarth' : 'भावार्थ दिखाएँ/छुपाएँ'}
            >
              {showBhavarthGlobal ? <Eye className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" /> : <EyeOff className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />}
 <span>{language === 'pb' ? 'ਭਾਵਾਰਥ' : language === 'en' ? 'Meaning' : 'भावार्थ'}</span>
 </button>

            {/* Quick Reading Font Size Controls (A− / A+) */}
 <div
              style={{
                backgroundColor: isDarkMode ? '#241A14' : '#FDF3E0',
                borderColor: 'rgba(217, 119, 6, 0.4)',
              }}
              className="flex items-center border rounded-lg p-0.5 shadow-2xs shrink-0"
              aria-label="Font size controls"
            >
 <button
                type="button"
                onClick={() => adjustFontSize(-1)}
                disabled={fontSize === 'small'}
                style={{ color: isDarkMode ? '#FDE68A' : '#6B1D1D' }}
                className="min-h-[26px] px-1.5 py-0.5 rounded-md text-[10px] font-black font-serif leading-[1.4] hover:bg-amber-500/20 disabled:opacity-35 transition cursor-pointer"
                title={language === 'pb' ? 'ਅੱਖਰ ਛੋਟੇ ਕਰੋ' : language === 'en' ? 'Decrease text size' : 'अक्षर छोटे करें'}
              >
                A−
 </button>
 <span className="w-[1px] h-3 bg-amber-500/30" />
 <button
                type="button"
                onClick={() => adjustFontSize(1)}
                disabled={fontSize === 'elderly'}
                style={{ color: isDarkMode ? '#FDE68A' : '#6B1D1D' }}
                className="min-h-[26px] px-1.5 py-0.5 rounded-md text-[10px] font-black font-serif leading-[1.4] hover:bg-amber-500/20 disabled:opacity-35 transition cursor-pointer"
                title={language === 'pb' ? 'ਅੱਖਰ ਵੱਡੇ ਕਰੋ' : language === 'en' ? 'Increase text size' : 'अक्षर बड़े करें'}
              >
                A+
 </button>
 </div>

            {/* Quick Reading Theme Toggle (Day / Night) */}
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
              className="min-h-[30px] px-1.5 sm:px-2 py-0.5 rounded-lg border flex items-center justify-center hover:opacity-90 active:scale-95 transition-all cursor-pointer shadow-2xs shrink-0 text-[10px] font-serif font-black"
              title={isDarkMode ? (language === 'en' ? 'Light Reading Mode' : 'दिन पठन मोड') : (language === 'en' ? 'Dark Reading Mode' : 'रात्रि पठन मोड')}
              aria-label="Toggle reading theme"
            >
              {isDarkMode ? <Sun className="w-3.5 h-3.5 text-amber-300 shrink-0" /> : <Moon className="w-3.5 h-3.5 text-amber-700 shrink-0" />}
 </button>

            {/* Uniform 3-Language Toggle Buttons */}
 <div 
              style={{
                backgroundColor: isDarkMode ? '#241A14' : '#FDF3E0',
                borderColor: 'rgba(217, 119, 6, 0.4)',
              }}
              className="flex items-center border rounded-lg p-0.5 shadow-2xs shrink-0"
            >
              {(['hi', 'pb', 'en'] as Language[]).map((lng) => {
                const isSelected = language === lng;
                const label = lng === 'hi' ? 'हिंदी' : lng === 'pb' ? 'ਪੰਜਾਬੀ' : 'EN';
                return (
 <button
                    key={lng}
                    type="button"
                    onClick={() => {
                      sacredHaptics.lightTap();
                      onSelectLanguage(lng);
                    }}
                    style={{
                      backgroundColor: isSelected ? (isDarkMode ? '#D97706' : '#6B1D1D') : 'transparent',
                      color: isSelected ? '#FFFFFF' : (isDarkMode ? '#F5F5F5' : '#451A03'),
                    }}
                    className={`min-h-[26px] px-1.5 sm:px-2 py-0.5 rounded-md transition-all cursor-pointer flex items-center justify-center text-[10px] font-serif font-black leading-[1.5] ${isSelected ? 'shadow-xs' : 'hover:opacity-85'}`}
                  >
                    {label}
 </button>
                );
              })}
 </div>

            {/* Dynamic Reader Quick-Action Portal Slot inside Fixed Horizontally Moveable Bar */}
 <span id="master-topbar-dynamic-actions" className="contents" />
 </div>

          {barCanRight && (
 <button
              type="button"
              onClick={() => scrollMovingBar(1)}
              aria-label="Scroll toolbar right"
              className="shrink-0 ml-1 h-6 w-6 rounded-full bg-amber-500/20 hover:bg-amber-500/35 text-amber-900 dark:text-amber-100 border border-amber-500/40 flex items-center justify-center cursor-pointer transition active:scale-90"
            >
 <ChevronRight className="w-3.5 h-3.5" />
 </button>
          )}
 </div>
    </header>
    </div>
  );

  if (isZenActive) {
    return (
      <div
        style={{ paddingTop: `${headerHeight + 4}px` }}
        className="w-full pb-12"
      >
        {headerBar}
        <div className="w-full">{children}</div>
      </div>
    );
  }

  return (
    <div
      style={{ paddingTop: `${headerHeight + (isFullscreenActive ? 6 : 8)}px` }}
      className={`w-full max-w-5xl mx-auto pb-12 transition-all duration-300 ${className}`}
    >
      {headerBar}

      {/* =========================================================================
          3. HIGH-READABILITY SOLID CREAM CONTAINER (#FDF8EE, 96% opacity, #D97706 border)
          With Low-Opacity (~10%) Satguru Kabir Saheb Background Watermark
          ========================================================================= */}
      {hideCreamContainer ? (
 <div className="relative w-full">
          {activeSlotNumber && activeSlotNumber >= 1 && activeSlotNumber <= 60 && (
            <SlotSacredArtwork
              slotId={activeSlotNumber}
              language={language}
              customTitle={resolvedTitle}
            />
          )}
          {children}
 </div>
      ) : (
 <div
          id="master-solid-cream-container"
          style={{
            borderColor: '#D97706',
          }}
          className="relative w-full rounded-2xl sm:rounded-3xl border-2 shadow-2xl p-4 sm:p-6 sm:py-8 overflow-x-clip text-[#1A1A1A] dark:text-[#F5F5F5] min-h-[500px]"
        >
          {/* Isolated Frosted Background Layer (never traps fixed-position slot modals) */}
 <div
            aria-hidden="true"
            style={{
              backgroundColor: isDarkMode ? 'rgba(32, 24, 18, 0.96)' : 'rgba(253, 248, 238, 0.96)',
            }}
            className="absolute inset-0 rounded-[inherit] backdrop-blur-md pointer-events-none"
          />

          {/* Subtle (~8% to 10%) Satguru Kabir Saheb Official Portrait Watermark */}
 <div 
            className="absolute inset-0 pointer-events-none flex items-center justify-center opacity-[0.08] dark:opacity-[0.06] overflow-hidden select-none rounded-[inherit]"
            aria-hidden="true"
          >
 <img 
              src="/Saheb_World_icon.jpg" 
              alt="" 
              className="w-72 h-72 sm:w-96 sm:h-96 md:w-[480px] md:h-[480px] rounded-full object-cover filter contrast-125" 
            />
 </div>

          {/* Actual Foreground Feature Content (no z-index trap so child modals always stack freely) */}
 <div className="relative w-full">
            {activeSlotNumber && activeSlotNumber >= 1 && activeSlotNumber <= 60 && (
              <SlotSacredArtwork
                slotId={activeSlotNumber}
                language={language}
                customTitle={resolvedTitle}
              />
            )}
            {children}
 </div>
 </div>
      )}
 </div>
  );
};

export const MasterTopbarPortal: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [target, setTarget] = useState<HTMLElement | null>(() =>
    typeof document !== 'undefined' ? document.getElementById('master-topbar-dynamic-actions') : null
  );

  useEffect(() => {
    const syncTarget = () => {
      const el = document.getElementById('master-topbar-dynamic-actions');
      setTarget((prev) => (prev === el ? prev : el));
    };
    syncTarget();
    const rafId = requestAnimationFrame(syncTarget);
    const tId = window.setTimeout(syncTarget, 60);
    window.addEventListener('sahebworld:topbar-portal-ready', syncTarget);
    window.addEventListener('sahebworld:zen-mode-change', syncTarget);
    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(tId);
      window.removeEventListener('sahebworld:topbar-portal-ready', syncTarget);
      window.removeEventListener('sahebworld:zen-mode-change', syncTarget);
    };
  }, []);

  if (typeof document === 'undefined' || !target || !target.isConnected) return null;
  return createPortal(children, target);
};

