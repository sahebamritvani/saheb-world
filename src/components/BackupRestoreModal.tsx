import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import { X, Download, Upload, Check, ShieldCheck, Database } from 'lucide-react';
import { Language } from '../types';

interface BackupRestoreModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
}

export const BackupRestoreModal: React.FC<BackupRestoreModalProps> = ({ isOpen, onClose, language }) => {
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleExportBackup = () => {
    try {
      const backupData = {
        version: '1.0',
        timestamp: new Date().toISOString(),
        bookmarks: localStorage.getItem('sahebworld_sacred_bookmarks'),
        diary: localStorage.getItem('sahebworld_diary_entries'),
        malaCount: localStorage.getItem('sahebworld_mala_count'),
        lastRead: localStorage.getItem('sahebworld_last_read_nitnem'),
        settings: localStorage.getItem('sahebworld_settings')
      };

      const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `sahebworld_sacred_backup_${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      setSuccessMsg(language === 'pb' ? 'ਬੈਕਅੱਪ ਫਾਈਲ ਸਫਲਤਾਪੂਰਵਕ ਡਾਊਨਲੋਡ ਹੋ ਗਈ!' : language === 'en' ? 'Backup file downloaded successfully!' : 'बैकअप फाइल सफलतापूर्वक डाउनलोड हो गई!');
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err) {
      console.error('Export error:', err);
    }
  };

  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setErrorMsg(null);
    setSuccessMsg(null);

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const cleaned = String(event.target?.result ?? '').replace(/^\uFEFF+/, '').trim();
        if (!cleaned) {
          throw new Error(language === 'en' ? 'Selected backup file is empty.' : 'फ़ाइल खाली है।');
        }
        const json = JSON.parse(cleaned);
        if (!json || typeof json !== 'object') {
          throw new Error(language === 'en' ? 'Expected JSON object.' : 'मान्य JSON ऑब्जेक्ट अपेक्षित था।');
        }
        const ls = json.localStorage && typeof json.localStorage === 'object' ? json.localStorage : json;
        if (ls.bookmarks ?? ls.sahebworld_sacred_bookmarks) {
          const val = ls.bookmarks ?? ls.sahebworld_sacred_bookmarks;
          localStorage.setItem('sahebworld_sacred_bookmarks', typeof val === 'string' ? val : JSON.stringify(val));
        }
        if (ls.diary ?? ls.sahebworld_diary_entries) {
          const val = ls.diary ?? ls.sahebworld_diary_entries;
          localStorage.setItem('sahebworld_diary_entries', typeof val === 'string' ? val : JSON.stringify(val));
        }
        if (ls.malaCount ?? ls.sahebworld_mala_count) {
          localStorage.setItem('sahebworld_mala_count', String(ls.malaCount ?? ls.sahebworld_mala_count));
        }
        if (ls.lastRead ?? ls.sahebworld_last_read_nitnem) {
          localStorage.setItem('sahebworld_last_read_nitnem', String(ls.lastRead ?? ls.sahebworld_last_read_nitnem));
        }
        if (ls.settings ?? ls.sahebworld_settings) {
          const val = ls.settings ?? ls.sahebworld_settings;
          localStorage.setItem('sahebworld_settings', typeof val === 'string' ? val : JSON.stringify(val));
        }

        setSuccessMsg(
          language === 'pb'
            ? 'ਬੈਕਅੱਪ ਸਫਲਤਾਪੂਰਵਕ ਰੀਸਟੋਰ ਹੋ ਗਿਆ! ਪੰਨਾ ਰਿਫ੍ਰੈਸ਼ ਹੋ ਰਿਹਾ ਹੈ।'
            : language === 'en'
            ? 'Backup restored successfully! Refreshing page...'
            : 'बैकअप सफलतापूर्वक पुनर्स्थापित (Restore) हो गया! पृष्ठ रीफ्रेश हो रहा है।'
        );
        setTimeout(() => {
          window.location.reload();
        }, 2000);
      } catch (err) {
        const reason = err instanceof Error ? err.message : String(err || 'Malformed JSON');
        setErrorMsg(
          language === 'pb'
            ? `JSON ਪਾਰਸ ਗਲਤੀ: ${reason}`
            : language === 'en'
            ? `JSON Parse Error: ${reason}`
            : `JSON पार्स त्रुटि: ${reason}`
        );
      }
    };
    reader.readAsText(file, 'UTF-8');
  };

  const modalContent = (
    <AnimatePresence>
      <div className="saheb-modal-backdrop saheb-modal-top" onClick={onClose}>
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 15 }}
          onClick={(e) => e.stopPropagation()}
          className="saheb-modal-dialog relative border-2 border-amber-400 dark:border-amber-700 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-xl shadow-2xl"
        >
          {/* Header */}
          <div className="px-4 py-3 border-b border-amber-200 dark:border-zinc-800 bg-amber-50/90 dark:bg-zinc-950/90 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-[#8B2500] text-white flex items-center justify-center shadow-sm shrink-0">
                <Database size={18} />
              </div>
              <h3 className="text-base font-black font-serif text-amber-950 dark:text-amber-200 truncate">
                {language === 'pb'
                  ? 'ਸਥਾਨਕ ਬੈਕਅੱਪ ਤੇ ਰੀਸਟੋਰ'
                  : language === 'en'
                  ? 'Local Backup & Restore'
                  : 'लोकल बैकअप व रिस्टोर'}
              </h3>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl bg-black/5 hover:bg-black/10 dark:hover:bg-white/10 text-gray-500 hover:text-gray-800 dark:text-gray-300 transition cursor-pointer shrink-0"
            >
              <X size={18} />
            </button>
          </div>

          <div className="saheb-modal-body space-y-5">
            <div className="flex items-start gap-3 p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-900 dark:text-amber-200 text-xs leading-relaxed">
              <ShieldCheck size={20} className="shrink-0 text-amber-600 dark:text-amber-400 mt-0.5" />
              <p>
                {language === 'pb'
                  ? 'ਆਪਣੇ ਬੁੱਕਮਾਰਕ, ਡਾਇਰੀ ਨੋਟਸ ਅਤੇ ਜਾਪ ਕਾਊਂਟਰ ਦਾ ਬੈਕਅੱਪ ਸੁਰੱਖਿਅਤ ਕਰੋ ਤਾਂ ਜੋ ਫ਼ੋਨ ਬਦਲਣ ਉੱਤੇ ਵੀ ਤੁਹਾਡਾ ਡਾਟਾ ਸੁਰੱਖਿਅਤ ਰਹੇ।'
                  : language === 'en'
                  ? 'Download a safe backup of all your bookmarks, Swadhyay diary notes, and Mala counts so your spiritual progress remains safe across devices.'
                  : 'अपने सभी बुकमार्क, स्वाध्याय डायरी नोट्स, और जाप काउंटर का सुरक्षित बैकअप डाउनलोड करें ताकि फोन बदलने पर भी आपका डेटा सुरक्षित रहे।'}
              </p>
            </div>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/30 text-red-800 dark:text-red-300 text-xs font-bold">
                {errorMsg}
              </div>
            )}

            {successMsg && (
              <div className="p-3 rounded-xl bg-green-500/20 border border-green-500/30 text-green-800 dark:text-green-300 text-xs font-bold flex items-center gap-2 animate-in fade-in">
                <Check size={16} />
                <span>{successMsg}</span>
              </div>
            )}

            <div className="space-y-3">
              <button
                type="button"
                onClick={handleExportBackup}
                className="w-full py-3 px-4 rounded-2xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs sm:text-sm shadow-md transition flex items-center justify-center gap-2.5 cursor-pointer"
              >
                <Download size={18} />
                <span>
                  {language === 'pb'
                    ? 'ਬੈਕਅੱਪ ਫ਼ਾਈਲ ਡਾਊਨਲੋਡ ਕਰੋ (Export)'
                    : language === 'en'
                    ? 'Download Backup File (Export)'
                    : 'बैकअप फाइल डाउनलोड करें (Export Backup)'}
                </span>
              </button>

              <label className="w-full py-3 px-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm shadow-md transition flex items-center justify-center gap-2.5 cursor-pointer">
                <Upload size={18} />
                <span>
                  {language === 'pb'
                    ? 'ਬੈਕਅੱਪ ਰੀਸਟੋਰ ਕਰੋ (Restore)'
                    : language === 'en'
                    ? 'Restore Data from Backup'
                    : 'बैकअप फाइल से डेटा रिस्टोर करें'}
                </span>
                <input
                  type="file"
                  accept=".json,.JSON,application/json,text/json"
                  onChange={handleImportBackup}
                  className="hidden"
                />
              </label>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );

  if (typeof document !== 'undefined' && document.body) {
    return createPortal(modalContent, document.body);
  }
  return modalContent;
};
