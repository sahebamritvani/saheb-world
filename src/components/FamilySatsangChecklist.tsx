import React, { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useAppTheme } from '../theme/ThemeContext';
import { Target, Plus, CheckCircle2, Trash2, ArrowLeft, Users } from 'lucide-react';

interface FamilyMember {
  id: string;
  name: string;
  completedToday: boolean;
  streak: number;
}

interface FamilySatsangChecklistProps {
  onClose?: () => void;
}

export const FamilySatsangChecklist: React.FC<FamilySatsangChecklistProps> = ({ onClose }) => {
  const { language } = useLanguage();
  const { theme, isDarkMode } = useAppTheme();
  const [members, setMembers] = useState<FamilyMember[]>([]);
  const [newName, setNewName] = useState('');

  useEffect(() => {
    try {
      const saved = localStorage.getItem('sahebworld_family_members');
      if (saved) setMembers(JSON.parse(saved));
      else {
        setMembers([
          { id: 'm-1', name: 'मुखिया जी (परिवार)', completedToday: true, streak: 5 },
          { id: 'm-2', name: 'धर्मपत्नी जी', completedToday: false, streak: 3 },
        ]);
      }
    } catch {}
  }, []);

  const saveMembers = (updated: FamilyMember[]) => {
    setMembers(updated);
    try {
      localStorage.setItem('sahebworld_family_members', JSON.stringify(updated));
    } catch {}
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const item: FamilyMember = {
      id: 'm-' + Date.now(),
      name: newName.trim(),
      completedToday: false,
      streak: 0,
    };
    saveMembers([...members, item]);
    setNewName('');
  };

  const toggleComplete = (id: string) => {
    saveMembers(
      members.map((m) => {
        if (m.id === id) {
          const nextCompleted = !m.completedToday;
          return {
            ...m,
            completedToday: nextCompleted,
            streak: nextCompleted ? m.streak + 1 : Math.max(0, m.streak - 1),
          };
        }
        return m;
      })
    );
  };

  const handleDelete = (id: string) => {
    saveMembers(members.filter((m) => m.id !== id));
  };

  return (
    <div className="max-w-3xl mx-auto p-4 sm:p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-700 dark:text-amber-300">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-black font-serif" style={{ color: theme.sacredMaroon }}>
              {language === 'pb' ? 'ਸਤਿਸੰਗ ਮੰਡਲ ਤੇ ਪਰਿਵਾਰ ਸਵਾਧਿਆਏ ਸਮੂਹ' : language === 'en' ? 'Family & Satsang Study Checklist' : 'सत्संग मंडल एवं परिवार स्वाध्याय समूह'}
            </h1>
            <p className="text-xs font-serif opacity-80">
              {language === 'pb' ? 'ਪਰਿਵਾਰਕ ਮੈਂਬਰਾਂ ਲਈ ਸਾਂਝਾ ਸਵਾਧਿਆਏ ਤੇ ਸਟ੍ਰੀਕ ਟਰੈਕਰ' : language === 'en' ? 'Shared family and group study checklist with collective streak tracker' : 'परिवार व सत्संग समूह के सदस्यों का साझा स्वाध्याय चेकलिस्ट एवं स्ट्रीक ट्रैकर'}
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

      <form onSubmit={handleAdd} className="p-4 rounded-2xl border-2 flex gap-2" style={{ backgroundColor: theme.cardBg, borderColor: theme.cardBorder }}>
        <input
          type="text"
          required
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="परिवार के सदस्य या साथी का नाम जोड़ें..."
          className="flex-1 px-3 py-2 rounded-xl border text-xs font-serif outline-none"
          style={{ backgroundColor: isDarkMode ? '#1E293B' : '#FFFFFF', borderColor: theme.cardBorder, color: theme.textPrimary }}
        />
        <button
          type="submit"
          className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold font-serif shadow-xs transition cursor-pointer flex items-center gap-1"
        >
          <Plus className="w-4 h-4" />
          <span>जोड़ें</span>
        </button>
      </form>

      <div className="space-y-2.5">
        {members.map((m) => (
          <div
            key={m.id}
            className={`p-4 rounded-2xl border-2 flex items-center justify-between gap-3 transition shadow-2xs ${
              m.completedToday ? 'bg-emerald-500/10 border-emerald-500/40' : 'bg-white dark:bg-zinc-900 border-stone-200 dark:border-zinc-800'
            }`}
          >
            <div className="flex items-center gap-3">
              <button
                onClick={() => toggleComplete(m.id)}
                className={`w-7 h-7 rounded-full flex items-center justify-center border transition cursor-pointer ${
                  m.completedToday ? 'bg-emerald-600 text-white border-emerald-600' : 'border-stone-400 hover:border-amber-600'
                }`}
              >
                {m.completedToday && <CheckCircle2 className="w-4 h-4" />}
              </button>
              <div>
                <p className="text-sm font-black font-serif" style={{ color: theme.textPrimary }}>
                  {m.name}
                </p>
                <p className="text-[11px] font-mono opacity-80 text-amber-700 dark:text-amber-300">
                  🔥 {m.streak} दिन का निरंतर सत्संग अभ्यास (Streak)
                </p>
              </div>
            </div>
            <button
              onClick={() => handleDelete(m.id)}
              className="p-2 rounded-lg text-rose-600 hover:bg-rose-500/10 cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
