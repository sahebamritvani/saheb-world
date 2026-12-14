import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import { X, ArrowRight, ShieldCheck } from 'lucide-react';
import { Language } from '../types';
import { REHATNAMA_50_RULES } from '../data/rehatnamaData';
import {
  RAW_CLEARED_TOMBSTONE,
  SAHEB_SLOT_UPDATED_EVENT,
  ensureSlotBuiltinsLoaded,
  getSlotDeletedIds,
  getSlotItems,
  isRawItemDeleted,
  purifyCommentaryText,
  strictNumericalCompare,
} from '../utils/sahebDataStore';

interface RehatnamaPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
  onOpenFullPage?: () => void;
}

export const RehatnamaPreviewModal: React.FC<RehatnamaPreviewModalProps> = ({
  isOpen,
  onClose,
  language,
  onOpenFullPage,
}) => {
  const langKey: Language = language === 'pb' ? 'pb' : language === 'en' ? 'en' : 'hi';
  const [slotItems, setSlotItems] = useState(() => getSlotItems(58));
  const [slot58Ready, setSlot58Ready] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    const syncSlot58 = () => {
      if (!active) return;
      setSlotItems(getSlotItems(58));
    };
    ensureSlotBuiltinsLoaded(58)
      .then(() => {
        if (!active) return;
        setSlot58Ready(true);
        syncSlot58();
      })
      .catch(() => {
        if (active) setSlot58Ready(true);
      });
    window.addEventListener(SAHEB_SLOT_UPDATED_EVENT, syncSlot58);
    return () => {
      active = false;
      window.removeEventListener(SAHEB_SLOT_UPDATED_EVENT, syncSlot58);
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const sortedItems = [...slotItems].sort((a, b) =>
    strictNumericalCompare(a.raw || a, b.raw || b)
  );
  const builtinDeletedSet = new Set(
    getSlotDeletedIds(58).filter((id) => id !== RAW_CLEARED_TOMBSTONE)
  );
  const filteredFallback = slot58Ready
    ? []
    : REHATNAMA_50_RULES.filter(
        (r, idx) =>
          !isRawItemDeleted(
            { id: r.id, ruleNumber: r.ruleNumber, title: r.title[langKey] || r.title.hi },
            builtinDeletedSet,
            'slot-58-rehatnama',
            idx
          )
      );
  const totalCount =
    sortedItems.length > 0 ? sortedItems.length : slot58Ready ? 0 : filteredFallback.length;

  const previewRules =
    sortedItems.length > 0
      ? sortedItems.slice(0, 3).map((it, idx) => ({
          id: it.id,
          num: Number((it.raw as Record<string, unknown> | undefined)?.ruleNumber ?? it.order ?? idx + 1) || idx + 1,
          title: purifyCommentaryText(it.title[langKey] || it.title.hi, langKey),
          ruleText: purifyCommentaryText(it.lines[langKey]?.[0] || it.lines.hi?.[0] || '', langKey),
        }))
      : filteredFallback.slice(0, 3).map((r) => ({
          id: r.id,
          num: r.ruleNumber,
          title: purifyCommentaryText(r.title[langKey], langKey),
          ruleText: purifyCommentaryText(r.ruleText[langKey], langKey),
        }));

  const modalContent = (
    <AnimatePresence>
      <div
        className="saheb-modal-backdrop bg-black/85 backdrop-blur-md"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 12 }}
          className="saheb-modal-dialog relative border-2 border-amber-400 dark:border-amber-700 bg-white dark:bg-zinc-900 shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="px-4 py-3 border-b border-amber-200 dark:border-zinc-800 bg-gradient-to-r from-[#6B1D1D] to-[#9A3412] text-white flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center text-lg shadow-sm shrink-0">
                📜
              </div>
              <div className="min-w-0">
                <h3 className="text-sm sm:text-base font-black font-serif text-white line-clamp-2 leading-tight">
                  {langKey === 'pb'
                    ? 'ਰਹਿਤਨਾਮਾ (ਕਬੀਰ ਪੰਥ ਦੇ ੫੦ ਧਾਰਮਿਕ ਨਿਯਮ)'
                    : langKey === 'en'
                    ? 'Rehatnama (50 Rules of Kabir Panth)'
                    : 'रहतनामा (कबीर पंथ के 50 धार्मिक नियम)'}
                </h3>
                <p className="text-[11px] font-serif opacity-90 text-amber-100 line-clamp-1">
                  {langKey === 'pb'
                    ? `ਕੁੱਲ ${totalCount} ਸਾਤਵਿਕ ਨਿਯਮ · ਸਲੋਟ #58`
                    : langKey === 'en'
                    ? `${totalCount} Live Rules · Slot #58`
                    : `कुल ${totalCount} पावन नियम · स्लॉट #58`}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl bg-black/20 hover:bg-black/30 text-white transition cursor-pointer shrink-0"
              aria-label="Close"
            >
              <X size={18} />
            </button>
          </div>

          {/* Live Preview Body */}
          <div className="saheb-modal-body space-y-3 bg-amber-50/40 dark:bg-zinc-950/40">
            <div className="p-3.5 rounded-2xl bg-amber-500/10 dark:bg-amber-950/40 border border-amber-500/30 text-amber-950 dark:text-amber-100 text-xs sm:text-sm leading-relaxed font-serif">
              {langKey === 'pb'
                ? 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਵੱਲੋਂ ਦੱਸੇ ਸਾਤਵਿਕ ਆਚਰਣ, ਸਤਯਨਾਮ ਸਿਮਰਨ, ਦਇਆ ਅਤੇ ਅਹਿੰਸਾ ਦੇ ੫੦ ਪਾਵਨ ਨਿਯਮਾਂ ਦੀ ਝਲਕ:'
                : langKey === 'en'
                ? 'A live preview of the 50 sacred rules of Satyanaam remembrance, compassion, ahimsa, and Satvik discipline:'
                : 'सतगुरु कबीर साहेब परंपरा के सात्विक आचरण, सत्यनाम सुमिरन, दया और अहिंसा के ५० पावन नियमों की झलक:'}
            </div>

            <div className="space-y-2.5">
              {previewRules.length === 0 ? (
                <div className="p-5 rounded-2xl bg-white dark:bg-zinc-900 border border-amber-200 dark:border-zinc-800 text-center text-xs sm:text-sm font-serif text-neutral-600 dark:text-neutral-300">
                  {langKey === 'pb'
                    ? 'ਰਹਿਤਨਾਮਾ (ਸਲੋਟ #58) ਵਿੱਚ ਅਜੇ ਕੋਈ ਨਿਯਮ ਦਰਜ ਨਹੀਂ ਹੈ।'
                    : langKey === 'en'
                    ? 'No rules are currently saved in Rehatnama (Slot #58).'
                    : 'रहतनामा (स्लॉट #58) में अभी कोई नियम दर्ज नहीं है।'}
                </div>
              ) : (
                previewRules.map((rule) => (
                  <div
                    key={rule.id}
                    className="p-3.5 rounded-2xl bg-white dark:bg-zinc-900 border border-amber-200 dark:border-zinc-800 shadow-xs space-y-1.5"
                  >
                    <div className="flex items-start gap-2.5">
                      <span className="px-2 py-0.5 rounded-lg bg-amber-500/15 text-amber-900 dark:text-amber-300 text-xs font-serif font-black shrink-0 whitespace-nowrap">
                        #{rule.num}
                      </span>
                      <h4 className="font-serif font-bold text-xs sm:text-sm text-amber-950 dark:text-amber-100 line-clamp-2">
                        {rule.title}
                      </h4>
                    </div>
                    <p className="text-xs font-serif text-neutral-700 dark:text-neutral-300 leading-relaxed flex items-start gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                      <span>{rule.ruleText}</span>
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Footer with Open Full Page button */}
          <div className="p-3.5 border-t border-amber-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 flex flex-wrap items-center justify-between gap-2 shrink-0">
            <span className="font-serif text-xs font-bold text-amber-900 dark:text-amber-300">
              {langKey === 'pb' ? '।। ਸਾਹੇਬ ਬੰਦਗੀ ਸਾਹੇਬ ।।' : langKey === 'en' ? '|| Saheb Bandagi Saheb ||' : '।। साहेब बंदगी साहेब ।।'}
            </span>
            {onOpenFullPage && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenFullPage();
                }}
                className="px-4 py-2 rounded-xl bg-[#6B1D1D] hover:bg-[#541515] text-white font-serif font-bold text-xs flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap shadow-sm"
              >
                <span>
                  {langKey === 'pb'
                    ? 'ਪੂਰਾ ਪੰਨਾ ਖੋਲ੍ਹੋ'
                    : langKey === 'en'
                    ? 'Open Full Page'
                    : 'पूरा पेज खोलें'}
                </span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" />
              </button>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );

  if (typeof document !== 'undefined') {
    return createPortal(modalContent, document.body);
  }
  return modalContent;
};
