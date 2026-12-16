import React, { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useAppTheme } from '../theme/ThemeContext';
import { ShieldCheck, Plus, Trash2, Download, ArrowLeft, Heart, DollarSign } from 'lucide-react';

interface LedgerEntry {
  id: string;
  date: string;
  type: 'seva' | 'dashansh';
  title: string;
  amountOrHours: number;
  notes: string;
}

interface SevaDashanshLedgerProps {
  onClose?: () => void;
}

export const SevaDashanshLedger: React.FC<SevaDashanshLedgerProps> = ({ onClose }) => {
  const { language } = useLanguage();
  const { theme, isDarkMode } = useAppTheme();
  const [entries, setEntries] = useState<LedgerEntry[]>([]);
  const [type, setType] = useState<'seva' | 'dashansh'>('seva');
  const [title, setTitle] = useState('');
  const [amountOrHours, setAmountOrHours] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    try {
      const saved = localStorage.getItem('sahebworld_seva_ledger');
      if (saved) setEntries(JSON.parse(saved));
    } catch {}
  }, []);

  const saveEntries = (updated: LedgerEntry[]) => {
    setEntries(updated);
    try {
      localStorage.setItem('sahebworld_seva_ledger', JSON.stringify(updated));
    } catch {}
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !amountOrHours) return;
    const item: LedgerEntry = {
      id: 'ledger-' + Date.now(),
      date: new Date().toISOString().split('T')[0],
      type,
      title: title.trim(),
      amountOrHours: Number(amountOrHours) || 0,
      notes: notes.trim(),
    };
    saveEntries([item, ...entries]);
    setTitle('');
    setAmountOrHours('');
    setNotes('');
  };

  const handleDelete = (id: string) => {
    saveEntries(entries.filter((e) => e.id !== id));
  };

  const totalSevaHours = entries.filter((e) => e.type === 'seva').reduce((acc, curr) => acc + curr.amountOrHours, 0);
  const totalDashansh = entries.filter((e) => e.type === 'dashansh').reduce((acc, curr) => acc + curr.amountOrHours, 0);

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-700 dark:text-amber-300">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-black font-serif" style={{ color: theme.sacredMaroon }}>
              {language === 'pb' ? 'ਸਤਿਸੰਗ ਸੇਵਾ ਤੇ ਦਾਨ-ਦਸ਼ਾਂਸ਼ ਹਿਸਾਬ-ਕਿਤਾਬ' : language === 'en' ? 'Seva & Dashansh Offline Ledger' : 'सत्संग सेवा एवं दान-दशांश हिसाब-किताब'}
            </h1>
            <p className="text-xs font-serif opacity-80">
              {language === 'pb' ? 'ਨਿਸ਼ਕਾਮ ਸੇਵਾ ਅਤੇ ਦਸ਼ਾਂਸ਼ ਅਰਪਣ ਦਾ ਨਿੱਜੀ ਰਿਕਾਰਡ' : language === 'en' ? 'Private offline ledger for tracking Nishkaam Seva hours and Dashansh contributions' : 'निष्काम सेवा घंटे एवं दशांश अर्पण का शत-प्रतिशत सुरक्षित ऑफ़लाइन रिकॉर्ड'}
            </p>
          </div>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="px-3 py-1.5 rounded-xl border text-xs font-bold font-serif flex items-center gap-1.5 hover:bg-amber-500/10 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>वापस</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="p-4 rounded-2xl border-2 bg-amber-500/10 border-amber-500/30 flex items-center gap-3">
          <Heart className="w-8 h-8 text-amber-600 shrink-0" />
          <div>
            <p className="text-xs font-serif opacity-80">कुल निष्काम सेवा</p>
            <p className="text-lg font-black font-serif text-amber-900 dark:text-amber-200">{totalSevaHours} घंटे</p>
          </div>
        </div>
        <div className="p-4 rounded-2xl border-2 bg-emerald-500/10 border-emerald-500/30 flex items-center gap-3">
          <DollarSign className="w-8 h-8 text-emerald-600 shrink-0" />
          <div>
            <p className="text-xs font-serif opacity-80">कुल दशांश अर्पण</p>
            <p className="text-lg font-black font-serif text-emerald-900 dark:text-emerald-200">{totalDashansh} सहयोग राशि</p>
          </div>
        </div>
      </div>

      <form onSubmit={handleAdd} className="p-5 rounded-2xl border-2 space-y-4 shadow-sm" style={{ backgroundColor: theme.cardBg, borderColor: theme.cardBorder }}>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setType('seva')}
            className={`flex-1 py-2 rounded-xl text-xs font-bold font-serif border transition cursor-pointer ${
              type === 'seva' ? 'bg-amber-600 text-white border-amber-600' : 'border-stone-300 dark:border-zinc-700'
            }`}
          >
            🤲 निष्काम सेवा (Seva Hours)
          </button>
          <button
            type="button"
            onClick={() => setType('dashansh')}
            className={`flex-1 py-2 rounded-xl text-xs font-bold font-serif border transition cursor-pointer ${
              type === 'dashansh' ? 'bg-emerald-600 text-white border-emerald-600' : 'border-stone-300 dark:border-zinc-700'
            }`}
          >
            💰 दशांश अर्पण (Dashansh)
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={type === 'seva' ? 'सेवा कार्य (उदा. भंडारा या आश्रम सफाई)' : 'अर्पण विवरण (उदा. मासिक दशांश अंशदान)'}
            className="px-3 py-2 rounded-xl border text-xs font-serif outline-none"
            style={{ backgroundColor: isDarkMode ? '#1E293B' : '#FFFFFF', borderColor: theme.cardBorder, color: theme.textPrimary }}
          />
          <input
            type="number"
            required
            value={amountOrHours}
            onChange={(e) => setAmountOrHours(e.target.value)}
            placeholder={type === 'seva' ? 'घंटे (उदा. 3)' : 'राशि (उदा. 500)'}
            className="px-3 py-2 rounded-xl border text-xs font-serif outline-none"
            style={{ backgroundColor: isDarkMode ? '#1E293B' : '#FFFFFF', borderColor: theme.cardBorder, color: theme.textPrimary }}
          />
        </div>

        <textarea
          rows={2}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="अतिरिक्त विवरण या संकल्प नोट्स..."
          className="w-full px-3 py-2 rounded-xl border text-xs font-serif outline-none"
          style={{ backgroundColor: isDarkMode ? '#1E293B' : '#FFFFFF', borderColor: theme.cardBorder, color: theme.textPrimary }}
        />

        <button
          type="submit"
          className="w-full py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold font-serif shadow-sm transition cursor-pointer flex items-center justify-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          <span>रिकॉर्ड सहेजें</span>
        </button>
      </form>

      <div className="space-y-2.5">
        <h2 className="text-xs font-black font-serif uppercase tracking-wider opacity-80">हाल के रिकॉर्ड्स:</h2>
        {entries.length === 0 ? (
          <p className="text-xs font-serif opacity-60 text-center py-6">कोई प्रविष्टि नहीं मिली।</p>
        ) : (
          entries.map((item) => (
            <div key={item.id} className="p-3.5 rounded-xl border flex items-center justify-between gap-3 bg-white dark:bg-zinc-900 shadow-2xs">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                    item.type === 'seva' ? 'bg-amber-500/20 text-amber-800 dark:text-amber-300' : 'bg-emerald-500/20 text-emerald-800 dark:text-emerald-300'
                  }`}>
                    {item.type === 'seva' ? 'निष्काम सेवा' : 'दशांश अर्पण'}
                  </span>
                  <span className="text-xs font-mono opacity-60">{item.date}</span>
                </div>
                <p className="text-xs font-black font-serif" style={{ color: theme.textPrimary }}>
                  {item.title} ({item.amountOrHours} {item.type === 'seva' ? 'घंटे' : 'इकाई'})
                </p>
                {item.notes && <p className="text-[11px] font-serif opacity-80">{item.notes}</p>}
              </div>
              <button
                onClick={() => handleDelete(item.id)}
                className="p-2 rounded-lg text-rose-600 hover:bg-rose-500/10 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
