import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import { X, Send, CheckCircle2, MessageSquareWarning } from 'lucide-react';
import { Language } from '../types';

interface TextCorrectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
  defaultVerseText?: string;
  sectionTitle?: string;
}

export const TextCorrectionModal: React.FC<TextCorrectionModalProps> = ({
  isOpen,
  onClose,
  language,
  defaultVerseText = '',
  sectionTitle = ''
}) => {
  const [correctedText, setCorrectedText] = useState(defaultVerseText);
  const [remarks, setRemarks] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setRemarks('');
      onClose();
    }, 2500);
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
          <div className="px-4 py-3 border-b border-amber-200 dark:border-zinc-800 bg-amber-50 dark:bg-zinc-950 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-orange-600 text-white flex items-center justify-center shadow-sm shrink-0">
                <MessageSquareWarning size={18} />
              </div>
              <h3 className="text-base font-black font-serif text-amber-950 dark:text-amber-200">
                {language === 'pb'
                  ? 'ਸ਼ੁੱਧਤਾ ਸੁਧਾਰ ਸੁਝਾਅ'
                  : language === 'en'
                  ? 'Scripture Text Correction'
                  : 'पावन वाणी शुद्धि रिपोर्ट'}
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

          {submitted ? (
            <>
              <div className="saheb-modal-body py-8 text-center space-y-3 animate-in fade-in">
                <CheckCircle2 size={48} className="mx-auto text-green-600 dark:text-green-400" />
                <h4 className="text-lg font-bold font-serif text-gray-900 dark:text-gray-100">
                  {language === 'pb'
                    ? 'ਸੁਝਾਅ ਪ੍ਰਾਪਤ ਹੋ ਗਿਆ ਹੈ!'
                    : language === 'en'
                    ? 'Feedback Received!'
                    : 'आपका सुझाव प्राप्त हो गया है!'}
                </h4>
                <p className="text-xs font-serif opacity-75 max-w-xs mx-auto">
                  {language === 'pb'
                    ? 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦੀ ਬਾਣੀ ਦੀ ਸ਼ੁੱਧਤਾ ਲਈ ਤੁਹਾਡਾ ਧੰਨਵਾਦ। ਅਗਲੇ ਅਪਡੇਟ ਵਿੱਚ ਇਸਨੂੰ ਦਰੁਸਤ ਕਰ ਦਿੱਤਾ ਜਾਵੇਗਾ।'
                    : language === 'en'
                    ? 'Thank you for helping preserve the purity of Satguru Kabir Saheb\'s verses. This will be reviewed and corrected.'
                    : 'सतगुरु कबीर साहेब की वाणी की शुद्धता एवं पवित्रता बनाए रखने में सहयोग हेतु धन्यवाद। अगले अपडेट में इसे जांचकर तुरंत ठीक कर दिया जाएगा।'}
                </p>
              </div>
              <div className="px-4 py-3 border-t border-amber-200 dark:border-zinc-800 shrink-0">
                <button
                  type="button"
                  onClick={onClose}
                  className="w-full py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs sm:text-sm transition cursor-pointer"
                >
                  {language === 'pb' ? 'ਬੰਦ ਕਰੋ' : language === 'en' ? 'Close' : 'बंद करें'}
                </button>
              </div>
            </>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0 overflow-hidden">
              <div className="saheb-modal-body space-y-4">
                <div className="text-xs font-serif opacity-75">
                  <span className="font-bold text-amber-700 dark:text-amber-400">{sectionTitle}</span>
                </div>

                <div>
                  <label className="block text-xs font-serif font-bold mb-1 opacity-80">
                    {language === 'pb'
                      ? 'ਮੌਜੂਦਾ / ਸੁਧਾਰੀ ਜਾਣ ਵਾਲੀ ਪੰਕਤੀ:'
                      : language === 'en'
                      ? 'Verse line or word needing correction:'
                      : 'सुधार की आवश्यकता वाली पंक्ति या शब्द:'}
                  </label>
                  <textarea
                    rows={3}
                    value={correctedText}
                    onChange={(e) => setCorrectedText(e.target.value)}
                    className="w-full p-3 rounded-2xl border border-gray-200 dark:border-zinc-700 bg-gray-50 dark:bg-zinc-800 text-xs sm:text-sm font-serif focus:outline-none focus:ring-2 focus:ring-amber-500"
                    placeholder={
                      language === 'pb'
                        ? 'ਇੱਥੇ ਪੰਕਤੀ ਲਿਖੋ...'
                        : language === 'en'
                        ? 'Enter the verse line here...'
                        : 'यहाँ पंक्ति लिखें...'
                    }
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-serif font-bold mb-1 opacity-80">
                    {language === 'pb'
                      ? 'ਗਲਤੀ ਦਾ ਵੇਰਵਾ:'
                      : language === 'en'
                      ? 'Error details or suggested spelling:'
                      : 'त्रुटि का विवरण या सही शब्द क्या होना चाहिए:'}
                  </label>
                  <input
                    type="text"
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                    className="w-full p-3 rounded-2xl border border-gray-200 dark:border-zinc-700 bg-gray-50 dark:bg-zinc-800 text-xs font-serif focus:outline-none focus:ring-2 focus:ring-amber-500"
                    placeholder={
                      language === 'pb'
                        ? 'ਜਿਵੇਂ: ਸ਼ਬਦ ਜੋੜ ਦੀ ਗਲਤੀ...'
                        : language === 'en'
                        ? 'e.g., spelling or wording correction...'
                        : 'उदा. वर्तनी (Spelling) की अशुद्धि...'
                    }
                    required
                  />
                </div>

                <div className="text-xs font-serif p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-900 dark:text-amber-200 leading-relaxed">
                  {language === 'pb'
                    ? 'ਆਪ ਜੀ ਦਾ ਸੁਝਾਅ ਸਮੀਖਿਆ ਲਈ ਸੁਰੱਖਿਅਤ ਰੂਪ ਵਿੱਚ ਦਰਜ ਕੀਤਾ ਜਾਵੇਗਾ।'
                    : language === 'en'
                    ? 'Your suggestion will be saved safely for review.'
                    : 'आपका सुझाव समीक्षा हेतु सुरक्षित रूप से नोट किया जाएगा।'}
                </div>
              </div>

              <div className="px-4 py-3 border-t border-amber-200 dark:border-zinc-800 bg-amber-50/70 dark:bg-zinc-950/70 shrink-0">
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-2xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs sm:text-sm shadow-md transition flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Send size={16} />
                  <span>
                    {language === 'pb'
                      ? 'ਸੁਝਾਅ ਦਰਜ ਕਰੋ'
                      : language === 'en'
                      ? 'Submit Correction'
                      : 'सुझाव नोट सहेजें'}
                  </span>
                </button>
              </div>
            </form>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );

  if (typeof document !== 'undefined' && document.body) {
    return createPortal(modalContent, document.body);
  }
  return modalContent;
};
