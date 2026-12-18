import React from 'react';
import { Language } from '../types';
import { useLanguage } from '../context/LanguageContext';
export const UprightRoseFiligreeSvg: React.FC<{ flip?: boolean; className?: string }> = ({
flip = false,
className = '',
}) => (
);
export const BandagiLotusHandsIcon: React.FC<{ className?: string }> = ({ className = '' }) => (
);
export const SatyanaamBanner: React.FC<{
language?: Language;
text?: string;
compact?: boolean;
className?: string;
}> = ({ language, compact = false, className = '' }) => {
const { language: contextLang } = useLanguage();
const activeLang: Language = language || contextLang || 'hi';
const displayText =
activeLang === 'pb'
? '॥ ਸਤਯਨਾਮ ॥'
: activeLang === 'en'
? '॥ Satyanaam ॥'
: '॥ सत्यनाम ॥';
return (
{displayText}
);
};
export const SahebBandagiFooter: React.FC<{
language?: Language;
text?: string;
compact?: boolean;
className?: string;
}> = ({ language, compact = false, className = '' }) => {
const { language: contextLang } = useLanguage();
const activeLang: Language = language || contextLang || 'hi';
const displayText =
activeLang === 'pb'
? '।। ਸਾਹੇਬ ਬੰਦਗੀ ਸਾਹੇਬ ।।'
: activeLang === 'en'
? '।। Saheb Bandagi Saheb ।।'
: '।। साहेब बंदगी साहेब ।।';
return (
{displayText}
);
};
