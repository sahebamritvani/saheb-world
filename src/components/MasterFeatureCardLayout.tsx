import React, { useState, useEffect } from 'react';
import { 
  ArrowLeft, 
  Settings, 
  Wifi, 
  WifiOff, 
  Sparkles,
  CheckCircle2,
  Bookmark
} from 'lucide-react';
import { Language, AppView, SACRED_BRANDING } from '../types';
import { useAppTheme } from '../theme/ThemeContext';
import { sacredHaptics } from '../services/haptics';
import { ALL_DASHBOARD_CARDS } from '../data/dashboardCardsCatalog';
import { useOnlineStatus } from '../hooks/usePWAInstall';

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
  'amritvani-sangrah': 12,
  'daily': 13,
  'divine-darshan': 14,
  'akhand-path': 15,
  'aarti-sanctuary': 16,
  'aatma-bhushan': 17,
  'gyan-chakra': 17,
  'hukamnama': 18,
  'das-sutra': 19,
  'dainik-chintan': 20,
  'divya-darshan-gallery': 21,
  'chouka-aarti-mangal': 22,
  'shanka-samadhan': 23,
  'dhun': 23,
  'mantra-tracker': 24,
  'meditation-timer': 25,
  'growth-dashboard': 27,
  'swadhyay': 33,
  'quiz': 33,
  'ulatvasi-quiz': 34,
  'acharya-parampara': 40,
  'rehatnama': 58,
  'sanskar-baal-vatika': 60,
  'teerth-wallpapers': 60,
  'santo-shabdai-bhajan': 10,
  'sakhi-memorization': 13,
  'akhand-radio': 15,
  'prashna-chakra': 18,
  'ajapa-jaap': 25,
  'seva-ledger': 26,
  'family-satsang': 28,
  'kabir-calendar': 29,
  'chetavani-anthology': 36,
  'chetavani-saarang': 36,
  'chauka-guide': 42,
  'disciples-lives': 55,
  'inner-peace-vani': 59,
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
  const { isDarkMode, theme } = useAppTheme();
  const isOnline = useOnlineStatus();
  const [isZenActive, setIsZenActive] = useState<boolean>(false);
  const [isFullscreenActive, setIsFullscreenActive] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('sahebworld_fullscreen');
      if (saved !== null) return saved === '1';
    } catch {}
    return true;
  });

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

  // Find metadata from catalog if not explicitly passed
  const cardInCatalog = ALL_DASHBOARD_CARDS.find((c) => {
    if (c.action.kind === 'view' && c.action.view === currentView) return true;
    if (c.action.kind === 'swadhyay' && (currentView === 'swadhyay' || currentView === 'quiz')) return true;
    if (c.action.kind === 'akhand-path' && currentView === 'akhand-path') return true;
    if (c.action.kind === 'meditation-timer' && currentView === 'meditation-timer') return true;
    if (c.action.kind === 'dhun' && currentView === 'dhun') return true;
    if (c.action.kind === 'daily-anchor' && currentView === 'daily') return true;
    return false;
  });

  const activeSlotNumber = slotNumber || cardInCatalog?.slotNumber || VIEW_SLOT_FALLBACKS[currentView];

  // Resolve Title
  const resolvedTitle = (() => {
    if (title) {
      if (typeof title === 'string') return title;
      return title[language] || title.hi || '';
    }
    if (cardInCatalog) {
      return cardInCatalog.title[language] || cardInCatalog.title.hi;
    }
    const fallback = VIEW_TITLES[currentView];
    if (fallback) {
      return fallback[language] || fallback.hi;
    }
    return 'सत्यनाम पावन दर्शन';
  })();

  // Resolve Kicker
  const resolvedKicker = (() => {
    if (kicker) {
      if (typeof kicker === 'string') return kicker;
      return kicker[language] || kicker.hi || '';
    }
    if (cardInCatalog) {
      return cardInCatalog.kicker[language] || cardInCatalog.kicker.hi;
    }
    return '';
  })();

  if (isZenActive) {
    return <>{children}</>;
  }

  return (
    <div className={`w-full max-w-5xl mx-auto pb-8 transition-all duration-300 ${className}`}>
      {/* =========================================================================
          FROZEN 2-ROW NAVIGATION & TITLE HEADER (Directly below 36px/52px Top Bar)
          - Row 1: ← वापस + 100% Offline | हिंदी | ਪੰਜਾਬੀ | EN + unified ⚙️ Settings
          - Row 2: Full, untruncated Card/Granth Title centered cleanly
          ========================================================================= */}
      <header
        id="master-screen-header-stack"
        style={{
          position: 'sticky',
          top: isFullscreenActive ? '56px' : '36px',
          zIndex: 45,
          backgroundColor: isDarkMode ? 'rgba(28, 20, 15, 0.98)' : '#FDF8EE',
          borderColor: 'rgba(217, 119, 6, 0.3)',
        }}
        className={`sticky ${isFullscreenActive ? 'top-[56px]' : 'top-[36px]'} z-[45] rounded-2xl border border-b-[1px] p-2.5 sm:p-4 mb-4 sm:mb-5 shadow-md backdrop-blur-md flex flex-col gap-2 transition-all w-full max-w-full overflow-hidden`}
      >
        {/* Row 1: Top Utility Bar (Back button + Offline Badge on Left | Lang Toggle + Font + Settings on Right) */}
        <div className="flex flex-wrap items-center justify-between gap-1.5 sm:gap-2 border-b border-amber-500/20 pb-2 w-full min-w-0">
          {/* Left: Official App Icon + Back button + Offline Badge */}
          <div className="flex items-center gap-1.5 sm:gap-2 min-w-0 shrink-0">
            <button
              type="button"
              onClick={() => {
                sacredHaptics.lightTap();
                onBack();
              }}
              className="w-7 h-7 sm:w-8 sm:h-8 rounded-full overflow-hidden border border-amber-500/60 bg-[#FFFDF8] shrink-0 shadow-2xs hover:scale-105 transition cursor-pointer"
              title="Saheb World"
              aria-label="Saheb World Home"
            >
              <img
                src="/images/saheb_world_logo_main.jpg"
                onError={(e) => {
                  const imgEl = e.currentTarget;
                  if (!imgEl.dataset.localFallback) {
                    imgEl.dataset.localFallback = '1';
                    imgEl.src = '/saheb_world_logo_main.jpg';
                  }
                }}
                alt="Saheb World"
                className="w-full h-full object-cover scale-[1.03]"
              />
            </button>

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
              className="h-8 sm:h-9 px-2 sm:px-3 rounded-xl border-1.5 flex items-center gap-1 hover:opacity-90 hover:scale-105 active:scale-95 transition-all cursor-pointer shadow-xs shrink-0 font-serif font-black text-[11px] sm:text-sm"
              title={language === 'pb' ? 'ਮੁੱਖ ਪੰਨੇ ਤੇ ਵਾਪਸ' : language === 'en' ? 'Back to Dashboard' : 'मुख्य पृष्ठ पर वापस'}
              aria-label="Back to dashboard"
            >
              <ArrowLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-700 dark:text-amber-400 shrink-0" />
              <span>
                {language === 'pb' ? 'ਵਾਪਸ' : language === 'en' ? 'Back' : 'वापस'}
              </span>
            </button>

            {/* 100% Offline Badge (omitted on gallery screen) */}
            {currentView !== 'teerth-wallpapers' && (
              <span 
                className="inline-flex items-center gap-1 px-1.5 sm:px-2.5 py-0.5 sm:py-1 rounded-full text-[9.5px] sm:text-xs font-serif font-bold bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border border-emerald-500/30 shadow-2xs shrink-0"
                title="100% Offline Functional"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400 animate-pulse shrink-0" />
                <span>
                  {language === 'pb' ? '੧੦੦% ਔਫਲਾਈਨ' : language === 'en' ? '100% Offline' : '१००% ऑफ़लाइन'}
                </span>
              </span>
            )}
          </div>

          {/* Right: Compact Language Toggle + Font + Settings */}
          <div className="flex items-center gap-1 sm:gap-2 min-w-0 shrink-0 ml-auto">
            {/* Uniform 3-Language Toggle Buttons */}
            <div 
              style={{
                backgroundColor: isDarkMode ? '#241A14' : '#FDF3E0',
                borderColor: 'rgba(217, 119, 6, 0.4)',
              }}
              className="flex items-center border rounded-xl p-0.5 shadow-2xs shrink-0"
            >
              {(['hi', 'pb', 'en'] as Language[]).map((lng) => {
                const isSelected = language === lng;
                const label = lng === 'hi' ? 'हिंदी' : lng === 'pb' ? 'ਪੰਜਾਬੀ' : 'EN';
                return (
                  <button
                    key={lng}
                    type="button"
                    id={`master-lang-btn-${lng}`}
                    onClick={() => {
                      sacredHaptics.lightTap();
                      onSelectLanguage(lng);
                    }}
                    style={{
                      backgroundColor: isSelected 
                        ? (isDarkMode ? '#D97706' : '#6B1D1D') 
                        : 'transparent',
                      color: isSelected 
                        ? '#FFFFFF' 
                        : (isDarkMode ? '#F5F5F5' : '#451A03'),
                    }}
                    className={`h-7 px-1.5 sm:px-2.5 rounded-lg transition-all cursor-pointer flex items-center justify-center text-[10px] sm:text-xs font-serif font-black ${
                      isSelected ? 'shadow-xs' : 'hover:opacity-85'
                    }`}
                    title={lng === 'hi' ? 'हिंदी भाषा' : lng === 'pb' ? 'ਪੰਜਾਬੀ ਭਾਸ਼ਾ' : 'English Language'}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            {/* Quick Button for Unified "⚙️ Settings" (Settings + Accessibility + Reading Suite) */}
            <button
              type="button"
              id="master-settings-btn"
              onClick={() => {
                sacredHaptics.lightTap();
                onOpenSettings();
              }}
              style={{
                backgroundColor: isDarkMode ? '#2C1E16' : '#FFFDF9',
                borderColor: 'rgba(217, 119, 6, 0.45)',
                color: isDarkMode ? '#FDE68A' : '#6B1D1D',
              }}
              className="h-8 px-2 sm:px-2.5 rounded-xl border flex items-center justify-center gap-1 hover:opacity-90 hover:scale-105 active:scale-95 transition-all cursor-pointer shadow-2xs shrink-0"
              title={language === 'pb' ? 'ਸੈਟਿੰਗਜ਼, ਸੁਗਮਤਾ ਤੇ ਪਠਨ ਸਾਧਨ' : language === 'en' ? 'Settings, Accessibility & Reading Suite' : 'सेटिंग्स, सुगमता एवं पाठ साधन'}
              aria-label="Settings"
            >
              <Settings className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0" />
              <span className="hidden xs:inline text-[10px] sm:text-xs font-serif font-black">
                {language === 'pb' ? 'ਸੈਟਿੰਗ' : language === 'en' ? 'Settings' : 'सेटिंग्स'}
              </span>
            </button>
          </div>
        </div>

        {/* Row 2: Full-Width Title Bar */}
        <div className="w-full text-center px-1 sm:px-2 py-0.5 sm:py-1 min-w-0">
          {resolvedKicker && (
            <span className="text-[11px] font-black tracking-widest text-[#D97706] uppercase block mb-0.5">
              {resolvedKicker}
            </span>
          )}
          <h1 
            style={{ color: isDarkMode ? '#FDE68A' : '#6B1D1D' }} 
            className="text-base sm:text-lg md:text-xl font-serif font-black whitespace-normal break-words leading-tight drop-shadow-2xs"
            title={resolvedTitle}
          >
            {resolvedTitle}
          </h1>
          {activeSlotNumber && (
            <span className="inline-block mt-1 text-[10px] font-black font-serif px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-900 dark:text-amber-200 border border-amber-500/30">
              Slot #{activeSlotNumber}
            </span>
          )}
        </div>
      </header>

      {/* =========================================================================
          3. HIGH-READABILITY SOLID CREAM CONTAINER (#FDF8EE, 96% opacity, #D97706 border)
          With Low-Opacity (~10%) Satguru Kabir Saheb Background Watermark
          ========================================================================= */}
      {hideCreamContainer ? (
        <div className="relative w-full z-10">
          {children}
        </div>
      ) : (
        <div
          id="master-solid-cream-container"
          style={{
            backgroundColor: isDarkMode ? 'rgba(32, 24, 18, 0.96)' : 'rgba(253, 248, 238, 0.96)',
            borderColor: '#D97706',
          }}
          className="relative w-full rounded-2xl sm:rounded-3xl border-2 shadow-2xl p-4 sm:p-6 sm:py-8 backdrop-blur-md overflow-x-clip text-[#1A1A1A] dark:text-[#F5F5F5] min-h-[500px]"
        >
          {/* Subtle (~8% to 10%) Satguru Kabir Saheb Official Portrait Watermark */}
          <div 
            className="absolute inset-0 pointer-events-none flex items-center justify-center opacity-[0.08] dark:opacity-[0.06] overflow-hidden select-none z-0"
            aria-hidden="true"
          >
            <img 
              src="/images/saheb_world_logo_main.jpg" 
              alt="" 
              className="w-72 h-72 sm:w-96 sm:h-96 md:w-[480px] md:h-[480px] rounded-full object-cover filter contrast-125" 
            />
          </div>

          {/* Actual Foreground Feature Content (100% Crisp & Readable) */}
          <div className="relative z-10 w-full">
            {children}
          </div>
        </div>
      )}
    </div>
  );
};
