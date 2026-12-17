import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  Film,
  Download,
  Play,
  Square,
  Sparkles,
  Music,
  Volume2,
  VolumeX,
  Image as ImageIcon,
  Type,
  CheckCircle2,
  RefreshCw,
  Smartphone,
  Monitor,
  FileUp,
  RotateCcw,
  AlertTriangle,
  BookOpen,
  Clock,
  Mic,
} from 'lucide-react';
import { Language } from '../types';
import { useAppTheme } from '../theme/ThemeContext';
import { sacredHaptics } from '../services/haptics';
import { loadMasterGranth } from '../data/granths/masterGranthIndex';
import { loadAllNitnemSections } from '../data/nitnemData';
import { loadAllUlatvasiDatabase } from '../data/ulatvasiQuizData';
import {
  ADMIN_GRANTH_SLOTS,
  AdminGranthSlotId,
  getSlotRawJson,
} from '../services/adminSlotInjectorStore';
import { cleanTextForSpeech, sanitizeSacredText } from '../utils/textSanitizer';
import { speechReciter } from '../services/audioDhun';
import { drawSatyanaamBannerOnCanvas, drawSahebBandagiFooterOnCanvas } from '../utils/sacredCanvasEmblems';

interface SakhiVideoStudioProps {
  language: Language;
}

type BackgroundTheme = 'satyalok' | 'lotus_lake' | 'sunrise' | 'parijat' | 'custom';
type AspectRatioMode = '9:16' | '16:9';
type BorderStyle = 'golden_lattice' | 'royal_arch' | 'maroon_gold' | 'none';

interface VaniOption {
  id: string;
  label: string;
  verse: string;
  meaning: string;
}

const SACRED_CANVAS_FONT = '"Noto Sans Devanagari", "Noto Sans Gurmukhi", Georgia, serif';

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function estimateHindiVoiceDurationSec(verse: string, meaning: string): number {
  const spoken = cleanTextForSpeech(`${verse} ${meaning}`, 'hi');
  const charCount = spoken.length;
  // ~13 Hindi characters per second + 3 seconds breathing margin for slides
  return Math.min(180, Math.max(12, Math.ceil(charCount / 13) + 3));
}

function extractEntriesFromRawJson(raw: string): VaniOption[] {
  if (!raw || !raw.trim()) return [];
  try {
    const parsed = JSON.parse(raw);
    const list: any[] = Array.isArray(parsed)
      ? parsed
      : Array.isArray(parsed?.items)
      ? parsed.items
      : Array.isArray(parsed?.entries)
      ? parsed.entries
      : Array.isArray(parsed?.verses)
      ? parsed.verses
      : Array.isArray(parsed?.chapters)
      ? parsed.chapters
      : [];

    const options: VaniOption[] = [];
    list.forEach((item, idx) => {
      if (!item || typeof item !== 'object') return;
      const title =
        typeof item.title === 'string'
          ? item.title
          : item.title?.hi || item.title?.pb || item.title?.en || item.titleHi || `प्रविष्टि #${idx + 1}`;
      let verse = '';
      if (Array.isArray(item.lines)) {
        verse = item.lines
          .map((l: any) => (typeof l === 'string' ? l : l?.hi || ''))
          .filter(Boolean)
          .join('\n');
      } else if (item.lines && typeof item.lines === 'object' && Array.isArray(item.lines.hi)) {
        verse = item.lines.hi.join('\n');
      } else if (typeof item.verseHi === 'string') {
        verse = item.verseHi;
      } else if (typeof item.content === 'string') {
        verse = item.content;
      } else if (item.content && typeof item.content === 'object') {
        verse = item.content.hi || item.content.pb || item.content.en || '';
      } else if (typeof item.text === 'string') {
        verse = item.text;
      } else if (item.text && typeof item.text === 'object') {
        verse = item.text.hi || item.text.pb || item.text.en || '';
      } else if (typeof item.devanagari === 'string') {
        verse = item.devanagari;
      } else if (typeof item.moolVani === 'string') {
        verse = item.moolVani;
      }

      const meaning =
        typeof item.bhavarth === 'string'
          ? item.bhavarth
          : item.bhavarth?.hi || item.meaning || item.inwardEssenceHi || item.context?.hi || '';

      if (verse.trim()) {
        options.push({
          id: String(item.id || `entry-${idx + 1}`),
          label: `#${idx + 1}: ${String(title).slice(0, 48)}`,
          verse: sanitizeSacredText(verse.trim()),
          meaning: sanitizeSacredText(String(meaning || '').trim()),
        });
      }
    });
    return options;
  } catch {
    return [];
  }
}

export const SakhiVideoStudio: React.FC<SakhiVideoStudioProps> = ({ language }) => {
  const { theme, isDarkMode } = useAppTheme();

  // Slot & Vani Selection (59+ Slots)
  const core59Slots = useMemo(() => ADMIN_GRANTH_SLOTS.slice(0, 59), []);
  const [selectedSlotId, setSelectedSlotId] = useState<AdminGranthSlotId>('slot-2-sakhi');
  const [slotVaniOptions, setSlotVaniOptions] = useState<VaniOption[]>([]);
  const [selectedVaniId, setSelectedVaniId] = useState<string>('');
  const [customVerse, setCustomVerse] = useState<string>(
    'गुरु गोविंद दोऊ खड़े, काके लागूं पाँय।\nबलिहारी गुरु आपने, गोविंद दियो बताय॥'
  );
  const [customMeaning, setCustomMeaning] = useState<string>(
    'सतगुरु के बिना परब्रह्म सत्यनाम का बोध संभव नहीं, अतः सतगुरु का स्थान सर्वोपरि है।'
  );

  // Customization
  const [bgTheme, setBgTheme] = useState<BackgroundTheme>('satyalok');
  const [aspectRatio, setAspectRatio] = useState<AspectRatioMode>('9:16');
  const [autoMatchVoiceLength, setAutoMatchVoiceLength] = useState<boolean>(true);
  const [customDurationSec, setCustomDurationSec] = useState<number>(30);
  const [customDurationInput, setCustomDurationInput] = useState<string>('30');
  const [borderStyle, setBorderStyle] = useState<BorderStyle>('golden_lattice');
  const [customBgUrl, setCustomBgUrl] = useState<string | null>(null);
  const [customBgName, setCustomBgName] = useState<string>('');
  const customBgImageRef = useRef<HTMLImageElement | null>(null);

  // Audio & Voiceover state
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [detectedAudioDurationSec, setDetectedAudioDurationSec] = useState<number | null>(null);
  const [isDetectingAudioDuration, setIsDetectingAudioDuration] = useState<boolean>(false);
  const [useSynthDrone, setUseSynthDrone] = useState<boolean>(true);
  const [muteAudio, setMuteAudio] = useState<boolean>(false);
  const [isVoicePreviewPlaying, setIsVoicePreviewPlaying] = useState<boolean>(false);

  // Recording state
  const [isRendering, setIsRendering] = useState<boolean>(false);
  const [renderProgress, setRenderProgress] = useState<number>(0);
  const [videoBlobUrl, setVideoBlobUrl] = useState<string | null>(null);
  const [isPlayingPreview, setIsPlayingPreview] = useState<boolean>(true);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animFrameIdRef = useRef<number | null>(null);
  const renderStartTimeRef = useRef<number>(performance.now());

  const estimatedTtsDurationSec = useMemo(
    () => estimateHindiVoiceDurationSec(customVerse, customMeaning),
    [customVerse, customMeaning]
  );

  const effectiveDurationSec = useMemo(() => {
    if (autoMatchVoiceLength) {
      if (detectedAudioDurationSec && detectedAudioDurationSec > 0) {
        return Math.min(180, Math.max(5, Math.ceil(detectedAudioDurationSec) + 2));
      }
      return estimatedTtsDurationSec;
    }
    return Math.min(180, Math.max(5, Math.round(customDurationSec || 15)));
  }, [autoMatchVoiceLength, detectedAudioDurationSec, estimatedTtsDurationSec, customDurationSec]);

  // Stop speech preview on unmount
  useEffect(() => {
    return () => {
      speechReciter.stop();
    };
  }, []);

  // Load entries whenever selectedSlotId changes
  useEffect(() => {
    let cancelled = false;
    const loadSlotEntries = async () => {
      const rawJson = getSlotRawJson(selectedSlotId);
      const injectedOptions = extractEntriesFromRawJson(rawJson);
      if (injectedOptions.length > 0) {
        if (!cancelled) {
          setSlotVaniOptions(injectedOptions);
          setSelectedVaniId(injectedOptions[0].id);
          setCustomVerse(injectedOptions[0].verse);
          setCustomMeaning(injectedOptions[0].meaning);
        }
        return;
      }

      // Built-in fallbacks for core scripture slots
      const meta = ADMIN_GRANTH_SLOTS.find((s) => s.id === selectedSlotId);
      let builtIn: VaniOption[] = [];

      if (selectedSlotId === 'slot-1-nitnem') {
        const secs = await loadAllNitnemSections();
        secs.forEach((sec) => {
          sec.verses?.slice(0, 8).forEach((v, idx) => {
            builtIn.push({
              id: `${sec.id}-${idx}`,
              label: `${sec.title.hi} · #${idx + 1}`,
              verse: sanitizeSacredText(v.lines.hi.join('\n')),
              meaning: sanitizeSacredText(v.bhavarth?.hi || ''),
            });
          });
        });
      } else if (selectedSlotId === 'slot-6-ulatbaasi') {
        const ul = await loadAllUlatvasiDatabase();
        builtIn = ul.slice(0, 60).map((u, idx) => ({
          id: String(u.id),
          label: `#${idx + 1}: ${u.verse.hi.slice(0, 42)}...`,
          verse: sanitizeSacredText(u.verse.hi),
          meaning: sanitizeSacredText(u.mysticalUnveiling?.headline?.hi || u.clueHint?.hi || ''),
        }));
      } else if (meta?.targetSlug && ['sakhi-sangrah', 'bijak', 'kabir-sagar', 'shabdawali', 'granthavali'].includes(meta.targetSlug)) {
        const granth = await loadMasterGranth(meta.targetSlug);
        granth.chapters?.forEach((ch) => {
          ch.verses?.slice(0, 10).forEach((v) => {
            if (builtIn.length < 80) {
              builtIn.push({
                id: String(v.id),
                label: `${ch.title.hi} · ${v.lines.hi[0]?.slice(0, 32) || v.id}`,
                verse: sanitizeSacredText(v.lines.hi.join('\n')),
                meaning: sanitizeSacredText(v.bhavarth?.hi || ''),
              });
            }
          });
        });
      }

      if (!cancelled) {
        setSlotVaniOptions(builtIn);
        if (builtIn.length > 0) {
          setSelectedVaniId(builtIn[0].id);
          setCustomVerse(builtIn[0].verse);
          setCustomMeaning(builtIn[0].meaning);
        } else {
          setSelectedVaniId('');
        }
      }
    };

    loadSlotEntries().catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [selectedSlotId]);

  const handleSelectVani = (id: string) => {
    setSelectedVaniId(id);
    const found = slotVaniOptions.find((v) => v.id === id);
    if (found) {
      setCustomVerse(found.verse);
      setCustomMeaning(found.meaning);
      setVideoBlobUrl(null);
      renderStartTimeRef.current = performance.now();
    }
  };

  const handleSanitizeSpelling = () => {
    sacredHaptics.lightTap();
    setCustomVerse((prev) => sanitizeSacredText(prev));
    setCustomMeaning((prev) => sanitizeSacredText(prev));
  };

  const handleToggleVoiceoverPreview = () => {
    sacredHaptics.lightTap();
    if (isVoicePreviewPlaying || speechReciter.getIsReciting()) {
      speechReciter.stop();
      setIsVoicePreviewPlaying(false);
      return;
    }

    const speechLang: 'hi' | 'pb' | 'en' =
      language === 'pb' ? 'pb' : language === 'en' ? 'en' : 'hi';
    const rawCombined = [sanitizeSacredText(customVerse), sanitizeSacredText(customMeaning)]
      .filter(Boolean)
      .join('॥ ');
    const cleanSpoken = cleanTextForSpeech(rawCombined, speechLang);
    if (!cleanSpoken) return;

    setIsVoicePreviewPlaying(true);
    renderStartTimeRef.current = performance.now();
    setIsPlayingPreview(true);
    speechReciter.speak(
      cleanSpoken,
      speechLang,
      () => setIsVoicePreviewPlaying(false),
      () => setIsVoicePreviewPlaying(false)
    );
  };

  const handleWallpaperUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      customBgImageRef.current = img;
      setCustomBgUrl(url);
      setCustomBgName(file.name);
      setBgTheme('custom');
      setVideoBlobUrl(null);
    };
    img.src = url;
  };

  const handleAudioUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (audioUrl) {
      try {
        URL.revokeObjectURL(audioUrl);
      } catch {}
    }

    const url = URL.createObjectURL(file);
    setAudioFile(file);
    setAudioUrl(url);
    setUseSynthDrone(false);
    setMuteAudio(false);
    setVideoBlobUrl(null);
    setDetectedAudioDurationSec(null);
    setIsDetectingAudioDuration(true);

    let decodedSeconds: number | null = null;
    try {
      const arrayBuf = await file.arrayBuffer();
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const tempCtx = new AudioCtx();
      try {
        const audioBuffer = await tempCtx.decodeAudioData(arrayBuf.slice(0));
        if (audioBuffer && isFinite(audioBuffer.duration) && audioBuffer.duration > 0) {
          decodedSeconds = audioBuffer.duration;
        }
      } finally {
        try {
          await tempCtx.close();
        } catch {}
      }
    } catch {
      // Fallback to HTMLAudioElement metadata below
    }

    if (decodedSeconds === null) {
      decodedSeconds = await new Promise<number | null>((resolve) => {
        const tempAudio = new Audio(url);
        const cleanup = () => {
          tempAudio.onloadedmetadata = null;
          tempAudio.onerror = null;
        };
        tempAudio.onloadedmetadata = () => {
          const dur = isFinite(tempAudio.duration) && tempAudio.duration > 0 ? tempAudio.duration : null;
          cleanup();
          resolve(dur);
        };
        tempAudio.onerror = () => {
          cleanup();
          resolve(null);
        };
      });
    }

    setDetectedAudioDurationSec(decodedSeconds);
    setIsDetectingAudioDuration(false);
  };

  // Canvas dimensions based on aspect ratio
  const getCanvasDimensions = () => {
    if (aspectRatio === '9:16') {
      return { width: 1080, height: 1920 };
    }
    return { width: 1920, height: 1080 };
  };

  // Live Preview & Recording Canvas Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { width, height } = getCanvasDimensions();
    canvas.width = width;
    canvas.height = height;

    const safeVerse = sanitizeSacredText(customVerse);
    const safeMeaning = sanitizeSacredText(customMeaning);

    const particles = Array.from({ length: 42 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: Math.random() * 4.5 + 2,
      speed: Math.random() * 0.9 + 0.35,
      alpha: Math.random() * 0.65 + 0.25,
      driftPhase: Math.random() * Math.PI * 2,
    }));

    const petals = Array.from({ length: 14 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: Math.random() * 14 + 10,
      speedY: Math.random() * 0.7 + 0.4,
      swayPhase: Math.random() * Math.PI * 2,
      rotation: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.02,
      alpha: Math.random() * 0.45 + 0.25,
    }));

    const wrapLines = (text: string, maxW: number): string[] => {
      const paragraphs = text.split('\n');
      const result: string[] = [];
      for (const para of paragraphs) {
        const words = para.trim().split(/\s+/).filter(Boolean);
        if (words.length === 0) continue;
        let line = '';
        for (let i = 0; i < words.length; i++) {
          const word = words[i];
          const testLine = line ? `${line} ${word}` : word;
          if (ctx.measureText(testLine).width > maxW && line) {
            result.push(line);
            line = word;
          } else {
            line = testLine;
          }
        }
        if (line) result.push(line);
      }
      return result;
    };

    const fitTextLinesToHeight = (
      text: string,
      maxW: number,
      maxAllowedH: number,
      initialFontSize: number,
      fontStylePrefix: string
    ): { lines: string[]; fontSize: number; lineHeight: number } => {
      let fontSize = initialFontSize;
      while (fontSize >= 24) {
        ctx.font = `${fontStylePrefix} ${fontSize}px ${SACRED_CANVAS_FONT}`;
        const lines = wrapLines(text, maxW);
        const lineHeight = Math.round(fontSize * 1.48);
        if (lines.length * lineHeight <= maxAllowedH || fontSize === 24) {
          return { lines, fontSize, lineHeight };
        }
        fontSize -= 4;
      }
      const fallbackLH = Math.round(24 * 1.48);
      ctx.font = `${fontStylePrefix} 24px ${SACRED_CANVAS_FONT}`;
      return { lines: wrapLines(text, maxW), fontSize: 24, lineHeight: fallbackLH };
    };

    const drawFrame = (now: number) => {
      const elapsed = Math.max(0, (now - renderStartTimeRef.current) / 1000);
      const introFadeAlpha = isPlayingPreview || isRendering ? Math.min(1, elapsed / 1.1) : 1;

      // 1. Background
      if (bgTheme === 'custom' && customBgImageRef.current) {
        const img = customBgImageRef.current;
        const imgRatio = img.width / img.height;
        const canvasRatio = width / height;
        let dw = width;
        let dh = height;
        let dx = 0;
        let dy = 0;
        if (imgRatio > canvasRatio) {
          dw = height * imgRatio;
          dx = (width - dw) / 2;
        } else {
          dh = width / imgRatio;
          dy = (height - dh) / 2;
        }
        ctx.drawImage(img, dx, dy, dw, dh);
        ctx.fillStyle = 'rgba(20, 10, 4, 0.45)';
        ctx.fillRect(0, 0, width, height);
      } else if (bgTheme === 'satyalok') {
        const grad = ctx.createRadialGradient(width / 2, height * 0.3, 40, width / 2, height / 2, Math.max(width, height));
        grad.addColorStop(0, '#FFFFFF');
        grad.addColorStop(0.45, '#FDF7E7');
        grad.addColorStop(1, '#F3DFB8');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);
      } else if (bgTheme === 'lotus_lake') {
        const grad = ctx.createLinearGradient(0, 0, width, height);
        grad.addColorStop(0, '#F0F9FF');
        grad.addColorStop(0.5, '#FEF9EE');
        grad.addColorStop(1, '#E2C592');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);
      } else if (bgTheme === 'sunrise') {
        const grad = ctx.createLinearGradient(0, 0, 0, height);
        grad.addColorStop(0, '#4A180D');
        grad.addColorStop(0.42, '#B45309');
        grad.addColorStop(0.78, '#F59E0B');
        grad.addColorStop(1, '#FEF3C7');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);
      } else {
        // Parijat Garden (Deep Sacred Twilight)
        const grad = ctx.createLinearGradient(0, 0, width, height);
        grad.addColorStop(0, '#1D110A');
        grad.addColorStop(0.5, '#3D1E10');
        grad.addColorStop(1, '#140B06');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);
      }

      // 2. Floating golden light particles
      particles.forEach((p) => {
        p.y -= p.speed;
        if (p.y < -10) p.y = height + 10;
        const driftX = p.x + Math.sin(elapsed * 1.2 + p.driftPhase) * 18;
        ctx.beginPath();
        ctx.arc(driftX, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle =
          bgTheme === 'parijat' || bgTheme === 'sunrise' || bgTheme === 'custom'
            ? `rgba(253, 230, 138, ${p.alpha})`
            : `rgba(217, 119, 6, ${p.alpha * 0.65})`;
        ctx.fill();
      });

      // 2B. Drifting sacred lotus petals
      petals.forEach((pt) => {
        pt.y += pt.speedY;
        pt.rotation += pt.rotSpeed;
        if (pt.y > height + 30) pt.y = -30;
        const swayX = pt.x + Math.sin(elapsed * 0.9 + pt.swayPhase) * 28;
        ctx.save();
        ctx.translate(swayX, pt.y);
        ctx.rotate(pt.rotation);
        ctx.beginPath();
        ctx.ellipse(0, 0, pt.size, pt.size * 0.48, 0, 0, Math.PI * 2);
        ctx.fillStyle =
          bgTheme === 'satyalok' || bgTheme === 'lotus_lake'
            ? `rgba(244, 114, 182, ${pt.alpha * 0.45})`
            : `rgba(253, 224, 172, ${pt.alpha * 0.42})`;
        ctx.fill();
        ctx.restore();
      });

      // 3. Border Frame Styles
      if (borderStyle !== 'none') {
        const outerMargin = 32;
        const innerMargin = 50;
        if (borderStyle === 'golden_lattice') {
          ctx.strokeStyle = '#D97706';
          ctx.lineWidth = 10;
          ctx.strokeRect(outerMargin, outerMargin, width - outerMargin * 2, height - outerMargin * 2);
          ctx.strokeStyle = '#F59E0B';
          ctx.lineWidth = 3;
          ctx.setLineDash([14, 10]);
          ctx.strokeRect(innerMargin, innerMargin, width - innerMargin * 2, height - innerMargin * 2);
          ctx.setLineDash([]);
        } else if (borderStyle === 'royal_arch') {
          ctx.strokeStyle = '#D97706';
          ctx.lineWidth = 12;
          ctx.beginPath();
          const archTop = outerMargin + 90;
          ctx.moveTo(outerMargin, height - outerMargin);
          ctx.lineTo(outerMargin, archTop);
          ctx.quadraticCurveTo(width / 2, outerMargin - 20, width - outerMargin, archTop);
          ctx.lineTo(width - outerMargin, height - outerMargin);
          ctx.closePath();
          ctx.stroke();

          ctx.strokeStyle = '#FDE68A';
          ctx.lineWidth = 4;
          ctx.strokeRect(innerMargin, innerMargin + 60, width - innerMargin * 2, height - innerMargin * 2 - 60);
        } else if (borderStyle === 'maroon_gold') {
          ctx.strokeStyle = '#6B1D1D';
          ctx.lineWidth = 18;
          ctx.strokeRect(outerMargin, outerMargin, width - outerMargin * 2, height - outerMargin * 2);
          ctx.strokeStyle = '#D97706';
          ctx.lineWidth = 5;
          ctx.strokeRect(innerMargin + 4, innerMargin + 4, width - (innerMargin + 4) * 2, height - (innerMargin + 4) * 2);
        }
      }

      const isLightBg = bgTheme === 'satyalok' || bgTheme === 'lotus_lake';
      const headerColor = isLightBg ? '#6B1D1D' : '#FDE68A';

      // 4. Sacred Header & Footer Signature (outside the central dark text card)
      ctx.save();
      ctx.globalAlpha = introFadeAlpha;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      drawSatyanaamBannerOnCanvas(ctx, width / 2, aspectRatio === '9:16' ? height * 0.115 : height * 0.13, {
        language,
        color: headerColor,
        fontSize: aspectRatio === '9:16' ? 44 : 38,
        showFiligree: true,
      });

      // 5. Central Dark Translucent Backdrop + Auto-Wrapped Text (Single or Smooth 2-Slide Layout)
      const boxMaxW = aspectRatio === '9:16' ? width * 0.86 : width * 0.82;
      const innerPadX = aspectRatio === '9:16' ? 46 : 56;
      const innerPadY = aspectRatio === '9:16' ? 52 : 38;
      const textMaxW = boxMaxW - innerPadX * 2;
      const safeTopY = aspectRatio === '9:16' ? height * 0.17 : height * 0.185;
      const safeBottomY = aspectRatio === '9:16' ? height * 0.825 : height * 0.815;
      const maxCardHeight = safeBottomY - safeTopY;

      const baseVerseFont = aspectRatio === '9:16' ? 50 : 44;
      const baseMeaningFont = aspectRatio === '9:16' ? 36 : 32;

      ctx.font = `bold ${baseVerseFont}px ${SACRED_CANVAS_FONT}`;
      const baseVerseLines = wrapLines(safeVerse, textMaxW);
      const baseVerseLH = Math.round(baseVerseFont * 1.48);

      ctx.font = `italic ${baseMeaningFont}px ${SACRED_CANVAS_FONT}`;
      const baseMeaningLines = safeMeaning ? wrapLines(safeMeaning, textMaxW) : [];
      const baseMeaningLH = Math.round(baseMeaningFont * 1.48);

      const gapBetweenBlocks = baseMeaningLines.length > 0 ? (aspectRatio === '9:16' ? 44 : 32) : 0;
      const combinedHeight =
        baseVerseLines.length * baseVerseLH +
        gapBetweenBlocks +
        baseMeaningLines.length * baseMeaningLH +
        innerPadY * 2;

      const useTwoSlides =
        baseMeaningLines.length > 0 &&
        (combinedHeight > maxCardHeight * 0.88 || baseVerseLines.length + baseMeaningLines.length > 5);

      const boxX = (width - boxMaxW) / 2;

      if (useTwoSlides) {
        const halfDur = Math.max(2, effectiveDurationSec / 2);
        const cycleElapsed = isRendering ? Math.min(elapsed, effectiveDurationSec - 0.01) : elapsed % effectiveDurationSec;
        const isSlideTwo = cycleElapsed >= halfDur;
        const localElapsed = isSlideTwo ? cycleElapsed - halfDur : cycleElapsed;

        // Smooth crossfade alpha inside active slide window
        const fadeIn = isPlayingPreview || isRendering ? Math.min(1, localElapsed / 0.65) : 1;
        const fadeOut = isPlayingPreview || isRendering ? Math.min(1, Math.max(0.08, halfDur - localElapsed) / 0.55) : 1;
        const slideAlpha = Math.max(0, Math.min(1, fadeIn * fadeOut));

        const labelHeight = aspectRatio === '9:16' ? 52 : 44;
        const dotIndicatorHeight = 36;
        const availableTextH = maxCardHeight - innerPadY * 2 - labelHeight - dotIndicatorHeight;

        const fitted = isSlideTwo
          ? fitTextLinesToHeight(safeMeaning, textMaxW, availableTextH, baseMeaningFont, 'normal')
          : fitTextLinesToHeight(safeVerse, textMaxW, availableTextH, baseVerseFont, 'bold');

        const contentTotalH = labelHeight + fitted.lines.length * fitted.lineHeight + dotIndicatorHeight;
        const cardH = Math.min(maxCardHeight, contentTotalH + innerPadY * 2);
        const cardY = safeTopY + (maxCardHeight - cardH) / 2;

        // Soft rounded semi-transparent dark backdrop
        drawRoundedRectPath(ctx, boxX, cardY, boxMaxW, cardH, 32);
        ctx.fillStyle = 'rgba(20, 12, 8, 0.58)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(253, 230, 138, 0.28)';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.save();
        ctx.globalAlpha = introFadeAlpha * slideAlpha;

        // Slide Tag
        const tagY = cardY + innerPadY + labelHeight * 0.35;
        ctx.fillStyle = '#FCD34D';
        ctx.font = aspectRatio === '9:16' ? `bold 28px ${SACRED_CANVAS_FONT}` : `bold 25px ${SACRED_CANVAS_FONT}`;
        ctx.fillText(isSlideTwo ? '✨ सरल भावार्थ ✨' : '।। पावन वाणी ।।', width / 2, tagY);

        // Slide Body Lines
        ctx.fillStyle = isSlideTwo ? '#FDE68A' : '#FFFDF7';
        ctx.font = isSlideTwo
          ? `${fitted.fontSize}px ${SACRED_CANVAS_FONT}`
          : `bold ${fitted.fontSize}px ${SACRED_CANVAS_FONT}`;

        const firstLineY = cardY + innerPadY + labelHeight + fitted.lineHeight * 0.52;
        fitted.lines.forEach((lineStr, idx) => {
          ctx.fillText(lineStr, width / 2, firstLineY + idx * fitted.lineHeight);
        });

        // Subtle Slide Indicator Dots (1 / 2)
        const dotsY = cardY + cardH - innerPadY * 0.52;
        ctx.beginPath();
        ctx.arc(width / 2 - 14, dotsY, isSlideTwo ? 5 : 7, 0, Math.PI * 2);
        ctx.fillStyle = isSlideTwo ? 'rgba(253, 230, 138, 0.35)' : '#FCD34D';
        ctx.fill();

        ctx.beginPath();
        ctx.arc(width / 2 + 14, dotsY, isSlideTwo ? 7 : 5, 0, Math.PI * 2);
        ctx.fillStyle = isSlideTwo ? '#FCD34D' : 'rgba(253, 230, 138, 0.35)';
        ctx.fill();

        ctx.restore();
      } else {
        // Single Combined Card (Short Verse + Meaning fit comfortably together)
        const availableForVerse = baseMeaningLines.length > 0 ? (maxCardHeight - innerPadY * 2) * 0.58 : maxCardHeight - innerPadY * 2;
        const fittedVerse = fitTextLinesToHeight(safeVerse, textMaxW, availableForVerse, baseVerseFont, 'bold');

        const remainingForMeaning = Math.max(
          90,
          maxCardHeight - innerPadY * 2 - fittedVerse.lines.length * fittedVerse.lineHeight - gapBetweenBlocks
        );
        const fittedMeaning = safeMeaning
          ? fitTextLinesToHeight(safeMeaning, textMaxW, remainingForMeaning, baseMeaningFont, 'normal')
          : { lines: [], fontSize: baseMeaningFont, lineHeight: baseMeaningLH };

        const actualGap = fittedMeaning.lines.length > 0 ? (aspectRatio === '9:16' ? 38 : 28) : 0;
        const contentTotalH =
          fittedVerse.lines.length * fittedVerse.lineHeight +
          actualGap +
          fittedMeaning.lines.length * fittedMeaning.lineHeight;

        const cardH = Math.min(maxCardHeight, contentTotalH + innerPadY * 2);
        const cardY = safeTopY + (maxCardHeight - cardH) / 2;

        drawRoundedRectPath(ctx, boxX, cardY, boxMaxW, cardH, 32);
        ctx.fillStyle = 'rgba(20, 12, 8, 0.58)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(253, 230, 138, 0.28)';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Verse Lines
        ctx.fillStyle = '#FFFDF7';
        ctx.font = `bold ${fittedVerse.fontSize}px ${SACRED_CANVAS_FONT}`;
        const verseStartY = cardY + innerPadY + fittedVerse.lineHeight * 0.5;
        fittedVerse.lines.forEach((lineStr, idx) => {
          ctx.fillText(lineStr, width / 2, verseStartY + idx * fittedVerse.lineHeight);
        });

        // Meaning Lines
        if (fittedMeaning.lines.length > 0) {
          ctx.fillStyle = '#FDE68A';
          ctx.font = `${fittedMeaning.fontSize}px ${SACRED_CANVAS_FONT}`;
          const mStartY =
            verseStartY +
            (fittedVerse.lines.length - 0.5) * fittedVerse.lineHeight +
            actualGap +
            fittedMeaning.lineHeight * 0.5;
          fittedMeaning.lines.forEach((mStr, idx) => {
            ctx.fillText(mStr, width / 2, mStartY + idx * fittedMeaning.lineHeight);
          });
        }
      }

      // Bottom Signature (Strictly zero raw website URLs)
      ctx.fillStyle = headerColor;
      ctx.font = aspectRatio === '9:16' ? `bold 34px ${SACRED_CANVAS_FONT}` : `bold 30px ${SACRED_CANVAS_FONT}`;
      ctx.fillText('Saheb World — सतगुरु कबीर स्वाध्याय', width / 2, height * 0.89);
      drawSahebBandagiFooterOnCanvas(ctx, width / 2, height * 0.935, {
        language,
        color: headerColor,
        fontSize: aspectRatio === '9:16' ? 28 : 24,
        showLotusHands: true,
      });

      ctx.restore();

      if (isPlayingPreview || isRendering) {
        animFrameIdRef.current = requestAnimationFrame(drawFrame);
      }
    };

    if (isPlayingPreview || isRendering) {
      animFrameIdRef.current = requestAnimationFrame(drawFrame);
    } else {
      drawFrame(performance.now());
    }

    return () => {
      if (animFrameIdRef.current) {
        cancelAnimationFrame(animFrameIdRef.current);
      }
    };
  }, [
    bgTheme,
    customBgUrl,
    aspectRatio,
    borderStyle,
    customVerse,
    customMeaning,
    effectiveDurationSec,
    isPlayingPreview,
    isRendering,
  ]);

  // Generate Video using HTML5 Canvas captureStream + MediaRecorder
  const handleGenerateVideo = async () => {
    sacredHaptics.lightTap();
    setErrorBanner(null);
    const canvas = canvasRef.current;
    if (!canvas) return;

    if (typeof MediaRecorder === 'undefined' || typeof canvas.captureStream !== 'function') {
      setErrorBanner('आपका ब्राउज़र सीधे वीडियो रिकॉर्डिंग (MediaRecorder) सपोर्ट नहीं करता। कृपया Chrome का उपयोग करें।');
      return;
    }

    speechReciter.stop();
    setIsVoicePreviewPlaying(false);
    setVideoBlobUrl(null);
    renderStartTimeRef.current = performance.now();
    setIsPlayingPreview(true);
    setIsRendering(true);
    setRenderProgress(5);

    try {
      const stream = canvas.captureStream(30);

      let audioCtx: AudioContext | null = null;
      let audioElement: HTMLAudioElement | null = null;
      let osc1: OscillatorNode | null = null;
      let osc2: OscillatorNode | null = null;
      let chimeTimer: number | null = null;

      if (!muteAudio) {
        if (audioUrl) {
          try {
            audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
            if (audioCtx.state === 'suspended') {
              await audioCtx.resume().catch(() => {});
            }
            audioElement = new Audio(audioUrl);
            audioElement.crossOrigin = 'anonymous';
            // Play full uploaded voiceover cleanly without looping when auto-matched
            audioElement.loop = false;
            const trackNode = audioCtx.createMediaElementSource(audioElement);
            const dest = audioCtx.createMediaStreamDestination();
            trackNode.connect(dest);
            trackNode.connect(audioCtx.destination);
            if (dest.stream.getAudioTracks().length > 0) {
              stream.addTrack(dest.stream.getAudioTracks()[0]);
            }
            audioElement.play().catch(() => {});
          } catch (err) {
            console.warn('Audio stream attachment notice:', err);
          }
        } else if (useSynthDrone) {
          try {
            audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
            if (audioCtx.state === 'suspended') {
              await audioCtx.resume().catch(() => {});
            }
            const now = audioCtx.currentTime;
            const dest = audioCtx.createMediaStreamDestination();

            // Soft meditative master gain (0.08) + warm 450Hz lowpass filter
            const masterGain = audioCtx.createGain();
            masterGain.gain.setValueAtTime(0.001, now);
            masterGain.gain.linearRampToValueAtTime(0.08, now + 0.8);
            masterGain.connect(dest);
            masterGain.connect(audioCtx.destination);

            const warmLowpass = audioCtx.createBiquadFilter();
            warmLowpass.type = 'lowpass';
            warmLowpass.frequency.setValueAtTime(450, now);
            warmLowpass.Q.setValueAtTime(0.7, now);
            warmLowpass.connect(masterGain);

            // Soft Tanpura Drone (Sa C3 + warm subtle Pa G3 filtered smoothly at 450Hz)
            osc1 = audioCtx.createOscillator();
            osc1.type = 'sine';
            osc1.frequency.setValueAtTime(130.81, now); // C3
            osc1.connect(warmLowpass);
            osc1.start(now);

            osc2 = audioCtx.createOscillator();
            osc2.type = 'triangle';
            osc2.frequency.setValueAtTime(196.0, now); // G3
            const osc2Gain = audioCtx.createGain();
            osc2Gain.gain.setValueAtTime(0.24, now);
            osc2.connect(osc2Gain);
            osc2Gain.connect(warmLowpass);
            osc2.start(now);

            // Subtle warm meditative pulse every 6s (routed through 450Hz lowpass, zero sharp chimes)
            const playWarmPulse = () => {
              if (!audioCtx) return;
              const t = audioCtx.currentTime;
              const chime = audioCtx.createOscillator();
              const cg = audioCtx.createGain();
              chime.type = 'sine';
              chime.frequency.setValueAtTime(261.63, t); // C4 mellow octave
              cg.gain.setValueAtTime(0.001, t);
              cg.gain.linearRampToValueAtTime(0.035, t + 0.25);
              cg.gain.exponentialRampToValueAtTime(0.0001, t + 2.8);
              chime.connect(cg);
              cg.connect(warmLowpass);
              chime.start(t);
              chime.stop(t + 2.9);
            };
            playWarmPulse();
            chimeTimer = window.setInterval(playWarmPulse, 6000);

            if (dest.stream.getAudioTracks().length > 0) {
              stream.addTrack(dest.stream.getAudioTracks()[0]);
            }
          } catch (err) {
            console.warn('Synth drone notice:', err);
          }
        }
      }

      const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
        ? 'video/webm;codecs=vp9'
        : MediaRecorder.isTypeSupported('video/webm')
        ? 'video/webm'
        : '';

      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 3000000 })
        : new MediaRecorder(stream);

      const chunks: Blob[] = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };

      recorder.onstop = () => {
        if (chimeTimer) window.clearInterval(chimeTimer);
        try { osc1?.stop(); } catch {}
        try { osc2?.stop(); } catch {}
        try { audioElement?.pause(); } catch {}
        if (audioCtx) {
          try { audioCtx.close(); } catch {}
        }

        const blob = new Blob(chunks, { type: mimeType || 'video/webm' });
        const url = URL.createObjectURL(blob);
        setVideoBlobUrl(url);
        setIsRendering(false);
        setRenderProgress(100);
        sacredHaptics.successVibration();
      };

      recorder.start(250);

      const startedAt = performance.now();
      const totalMs = effectiveDurationSec * 1000;
      const progressTimer = window.setInterval(() => {
        const pct = Math.min(98, Math.floor(((performance.now() - startedAt) / totalMs) * 100));
        setRenderProgress(pct);
      }, 150);

      window.setTimeout(() => {
        window.clearInterval(progressTimer);
        if (recorder.state === 'recording') {
          recorder.stop();
        }
      }, totalMs);
    } catch (e) {
      console.error('Video rendering error:', e);
      setIsRendering(false);
      setErrorBanner('वीडियो बनाने में तकनीकी त्रुटि आई। कृपया पुनः प्रयास करें।');
    }
  };

  const handleDownloadVideo = () => {
    if (!videoBlobUrl) return;
    sacredHaptics.lightTap();
    const a = document.createElement('a');
    a.href = videoBlobUrl;
    a.download = `saheb-world-sakhi-${aspectRatio === '9:16' ? 'shorts' : 'video'}-${effectiveDurationSec}s-${Date.now()}.webm`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="space-y-5">
      {/* Header Banner */}
      <div
        style={{
          backgroundColor: isDarkMode ? '#1C1712' : '#FFFDF9',
          borderColor: theme.accentGold,
        }}
        className="p-4 sm:p-5 rounded-2xl border-2 shadow-sm space-y-2 text-left"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-700 flex items-center justify-center shrink-0 border border-amber-500/40">
            <Film className="w-5 h-5 text-amber-600" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-black font-serif" style={{ color: theme.sacredMaroon }}>
              {language === 'pb'
                ? '🎬 ਸਾਖੀ ਵੀਡੀਓ ਸਟੂਡੀਓ (YouTube Shorts & Status)'
                : language === 'en'
                ? '🎬 Sakhi Video Status & YouTube Maker'
                : '🎬 साखी वीडियो स्टूडियो (YouTube Shorts & Status)'}
            </h2>
            <p className="text-xs sm:text-sm font-serif text-amber-900 dark:text-amber-300">
              {language === 'pb'
                ? '੧੦੦% ਔਫਲਾਈਨ ਅਤੇ ਜ਼ੀਰੋ-ਕੌਸਟ HTML5 ਵੀਡੀਓ ਜਨਰੇਟਰ (ਬਿਨਾਂ ਕਿਸੇ URL ਦੇ)'
                : language === 'en'
                ? '100% Offline & Zero-API-Cost HD Video Generator (Strictly Zero Raw URLs)'
                : '100% ऑफ़लाइन एवं ज़ीरो-API-कॉस्ट एचडी वीडियो जेनरेटर — सीधे ब्राउज़र में वीडियो बनाएं'}
            </p>
          </div>
        </div>
      </div>

      {errorBanner && (
        <div className="p-3 rounded-xl border border-red-500/40 bg-red-500/10 text-red-800 dark:text-red-200 text-xs font-bold font-serif flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0 text-red-600" />
          <span>{errorBanner}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Controls Column */}
        <div className="lg:col-span-6 space-y-4 text-left">
          {/* 1. Vani Input from 59 Slots or Custom */}
          <div className="p-4 rounded-xl border bg-white dark:bg-zinc-900 border-amber-500/30 space-y-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <label className="text-xs font-black font-serif uppercase tracking-wider text-amber-900 dark:text-amber-200 flex items-center gap-1.5">
                <BookOpen className="w-4 h-4 text-amber-600" />
                <span>५९ स्लॉट्स में से वाणी चुनें या पेस्ट करें</span>
              </label>
              <div className="flex items-center gap-1.5 flex-wrap">
                <button
                  type="button"
                  onClick={handleToggleVoiceoverPreview}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 cursor-pointer transition border ${
                    isVoicePreviewPlaying
                      ? 'bg-rose-600 text-white border-rose-600'
                      : 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200 border-emerald-500/40 hover:bg-emerald-100'
                  }`}
                  title="शुद्ध हिंदी उच्चारण के साथ वाणी व भावार्थ सुनें"
                >
                  <Mic className="w-3 h-3" />
                  <span>{isVoicePreviewPlaying ? 'वाणी रोकें' : 'वाणी सुनें'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleSanitizeSpelling}
                  className="px-2.5 py-1 rounded-lg bg-amber-100 dark:bg-amber-900/40 text-amber-900 dark:text-amber-200 text-[11px] font-bold flex items-center gap-1 cursor-pointer hover:bg-amber-200 transition"
                  title="सतगुरु, सत्यनाम, साहेब वर्तनी शुद्ध करें"
                >
                  <Sparkles className="w-3 h-3" />
                  <span>वर्तनी शुद्ध करें</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="text-[11px] font-bold text-gray-700 dark:text-gray-300 block mb-1">
                  स्लॉट चुनें (1 – 59):
                </label>
                <select
                  value={selectedSlotId}
                  onChange={(e) => setSelectedSlotId(e.target.value as AdminGranthSlotId)}
                  className="w-full p-2 rounded-lg border border-amber-500/40 bg-amber-50/50 dark:bg-zinc-800 text-xs font-serif font-bold text-gray-900 dark:text-white"
                >
                  {core59Slots.map((slot) => (
                    <option key={slot.id} value={slot.id}>
                      {slot.title[language] || slot.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[11px] font-bold text-gray-700 dark:text-gray-300 block mb-1">
                  साखी / शब्द प्रविष्टि:
                </label>
                <select
                  value={selectedVaniId}
                  onChange={(e) => handleSelectVani(e.target.value)}
                  disabled={slotVaniOptions.length === 0}
                  className="w-full p-2 rounded-lg border border-amber-500/40 bg-amber-50/50 dark:bg-zinc-800 text-xs font-serif font-bold text-gray-900 dark:text-white disabled:opacity-60"
                >
                  {slotVaniOptions.length === 0 ? (
                    <option value="">कस्टम वाणी नीचे पेस्ट करें</option>
                  ) : (
                    slotVaniOptions.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.label}
                      </option>
                    ))
                  )}
                </select>
              </div>
            </div>

            <div className="space-y-1.5 pt-1">
              <label className="text-[11px] font-bold text-gray-700 dark:text-gray-300 flex items-center gap-1">
                <Type className="w-3.5 h-3.5 text-amber-600" />
                <span>मुख्य पावन वाणी / साखी (Verse):</span>
              </label>
              <textarea
                value={customVerse}
                onChange={(e) => {
                  setCustomVerse(e.target.value);
                  setVideoBlobUrl(null);
                }}
                rows={3}
                className="w-full p-2.5 rounded-lg border border-amber-500/30 bg-amber-50/30 dark:bg-zinc-800 text-xs sm:text-sm font-serif text-gray-900 dark:text-white"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-gray-700 dark:text-gray-300">
                सरल भावार्थ (Meaning):
              </label>
              <textarea
                value={customMeaning}
                onChange={(e) => {
                  setCustomMeaning(e.target.value);
                  setVideoBlobUrl(null);
                }}
                rows={2}
                className="w-full p-2.5 rounded-lg border border-amber-500/30 bg-amber-50/30 dark:bg-zinc-800 text-xs sm:text-sm font-serif text-gray-900 dark:text-white"
              />
            </div>
          </div>

          {/* 2. Divine Animated Themes & Format */}
          <div className="p-4 rounded-xl border bg-white dark:bg-zinc-900 border-amber-500/30 space-y-4">
            <h3 className="text-xs font-black font-serif uppercase tracking-wider text-amber-900 dark:text-amber-200 flex items-center gap-1.5">
              <ImageIcon className="w-4 h-4 text-amber-600" />
              <span>दिव्य एनिमेटेड थीम, बार्डर एवं आकार</span>
            </h3>

            <div className="space-y-3">
              <div>
                <label className="text-[11px] font-bold text-gray-700 dark:text-gray-300 block mb-1">
                  आकार (Aspect Ratio):
                </label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setAspectRatio('9:16');
                      setVideoBlobUrl(null);
                    }}
                    className={`flex-1 py-2 px-2 rounded-lg border font-bold text-xs flex items-center justify-center gap-1 transition cursor-pointer ${
                      aspectRatio === '9:16'
                        ? 'bg-amber-600 text-white border-amber-600 shadow-sm'
                        : 'bg-gray-100 dark:bg-zinc-800 text-gray-700 dark:text-gray-300 border-gray-300 dark:border-zinc-700'
                    }`}
                  >
                    <Smartphone className="w-3.5 h-3.5" />
                    <span>9:16 Shorts</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAspectRatio('16:9');
                      setVideoBlobUrl(null);
                    }}
                    className={`flex-1 py-2 px-2 rounded-lg border font-bold text-xs flex items-center justify-center gap-1 transition cursor-pointer ${
                      aspectRatio === '16:9'
                        ? 'bg-amber-600 text-white border-amber-600 shadow-sm'
                        : 'bg-gray-100 dark:bg-zinc-800 text-gray-700 dark:text-gray-300 border-gray-300 dark:border-zinc-700'
                    }`}
                  >
                    <Monitor className="w-3.5 h-3.5" />
                    <span>16:9 YouTube</span>
                  </button>
                </div>
              </div>

              {/* Dynamic Duration + Auto-Match Voice Length + Custom Seconds */}
              <div className="p-3 rounded-xl border border-amber-500/30 bg-amber-50/40 dark:bg-zinc-800/60 space-y-2.5">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <label className="text-[11px] font-bold text-gray-800 dark:text-gray-200 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-amber-600" />
                    <span>वीडियो अवधि (Duration): <span className="text-amber-700 dark:text-amber-300 font-black">{effectiveDurationSec}s</span></span>
                  </label>

                  <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={autoMatchVoiceLength}
                      onChange={(e) => {
                        setAutoMatchVoiceLength(e.target.checked);
                        setVideoBlobUrl(null);
                      }}
                      className="w-4 h-4 accent-amber-600 rounded cursor-pointer"
                    />
                    <span className="text-[11px] font-bold text-amber-900 dark:text-amber-200">
                      ऑडियो के अनुसार स्वतः अवधि (Auto-Match Voice Length)
                    </span>
                  </label>
                </div>

                <div className="flex items-center gap-1.5 flex-wrap">
                  <button
                    type="button"
                    onClick={() => {
                      setAutoMatchVoiceLength(true);
                      setVideoBlobUrl(null);
                    }}
                    className={`py-1.5 px-2.5 rounded-lg border font-bold text-xs transition cursor-pointer ${
                      autoMatchVoiceLength
                        ? 'bg-amber-600 text-white border-amber-600 shadow-sm'
                        : 'bg-white dark:bg-zinc-800 text-gray-700 dark:text-gray-300 border-gray-300 dark:border-zinc-700'
                    }`}
                  >
                    Auto ({effectiveDurationSec}s)
                  </button>
                  {[15, 30, 45, 60].map((sec) => (
                    <button
                      key={sec}
                      type="button"
                      onClick={() => {
                        setAutoMatchVoiceLength(false);
                        setCustomDurationSec(sec);
                        setCustomDurationInput(String(sec));
                        setVideoBlobUrl(null);
                      }}
                      className={`py-1.5 px-2.5 rounded-lg border font-bold text-xs transition cursor-pointer ${
                        !autoMatchVoiceLength && customDurationSec === sec
                          ? 'bg-amber-600 text-white border-amber-600 shadow-sm'
                          : 'bg-white dark:bg-zinc-800 text-gray-700 dark:text-gray-300 border-gray-300 dark:border-zinc-700'
                      }`}
                    >
                      {sec}s
                    </button>
                  ))}

                  <div className="flex items-center gap-1.5 ml-auto">
                    <label
                      htmlFor="custom-video-seconds"
                      className="text-[11px] font-bold text-gray-700 dark:text-gray-300 whitespace-nowrap"
                    >
                      सेकंड (Sec):
                    </label>
                    <input
                      id="custom-video-seconds"
                      type="number"
                      min={5}
                      max={180}
                      value={autoMatchVoiceLength ? String(effectiveDurationSec) : customDurationInput}
                      onChange={(e) => {
                        const raw = e.target.value;
                        setAutoMatchVoiceLength(false);
                        setCustomDurationInput(raw);
                        const num = parseInt(raw, 10);
                        if (!isNaN(num)) {
                          setCustomDurationSec(Math.min(180, Math.max(5, num)));
                        }
                        setVideoBlobUrl(null);
                      }}
                      onBlur={() => {
                        if (!autoMatchVoiceLength) {
                          const parsed = parseInt(customDurationInput, 10);
                          const clamped = isNaN(parsed) ? 30 : Math.min(180, Math.max(5, parsed));
                          setCustomDurationSec(clamped);
                          setCustomDurationInput(String(clamped));
                        }
                      }}
                      className="w-16 py-1 px-2 rounded-lg border border-amber-500/50 bg-white dark:bg-zinc-900 text-xs font-bold text-center text-gray-900 dark:text-white"
                    />
                  </div>
                </div>

                <p className="text-[11px] text-amber-900/80 dark:text-amber-300/90 font-serif">
                  {isDetectingAudioDuration
                    ? '⏳ संलग्न ऑडियो फ़ाइल की सटीक अवधि पढ़ी जा रही है...'
                    : autoMatchVoiceLength
                    ? detectedAudioDurationSec
                      ? `✓ संलग्न ऑडियो अवधि: ${detectedAudioDurationSec.toFixed(1)}s (+2s शांति विराम = ${effectiveDurationSec}s)`
                      : `✓ वाणी व भावार्थ लंबाई के अनुसार स्वतः अनुमानित पाठ अवधि: ${effectiveDurationSec}s`
                    : `✓ कस्टम निर्धारित अवधि: ${effectiveDurationSec}s (सीमा: 5–180 सेकंड)`}
                </p>
              </div>
            </div>

            {/* Divine Animated Themes */}
            <div className="space-y-2">
              <label className="text-[11px] font-bold text-gray-700 dark:text-gray-300 block">
                दिव्य एनिमेटेड बैकग्राउंड:
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {[
                  { id: 'satyalok', label: '✨ Satyalok White Light' },
                  { id: 'lotus_lake', label: '🪷 White Lotus Lake' },
                  { id: 'sunrise', label: '🌅 Brahma Muhurta Sunrise' },
                  { id: 'parijat', label: '🌸 Parijat Garden' },
                ].map((th) => (
                  <button
                    key={th.id}
                    type="button"
                    onClick={() => {
                      setBgTheme(th.id as BackgroundTheme);
                      setVideoBlobUrl(null);
                    }}
                    className={`py-2 px-2.5 rounded-lg border text-xs font-bold transition cursor-pointer text-center truncate ${
                      bgTheme === th.id
                        ? 'bg-amber-700 text-white border-amber-700 shadow-sm'
                        : 'bg-gray-50 dark:bg-zinc-800 text-gray-800 dark:text-gray-200 border-gray-200 dark:border-zinc-700 hover:bg-amber-50'
                    }`}
                  >
                    {th.label}
                  </button>
                ))}
                <label
                  className={`col-span-2 sm:col-span-1 py-2 px-2.5 rounded-lg border text-xs font-bold transition cursor-pointer text-center truncate flex items-center justify-center gap-1 ${
                    bgTheme === 'custom'
                      ? 'bg-amber-700 text-white border-amber-700 shadow-sm'
                      : 'bg-amber-50/70 dark:bg-zinc-800 text-amber-900 dark:text-amber-200 border-amber-500/40'
                  }`}
                >
                  <FileUp className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{customBgName ? customBgName : 'कस्टम वॉलपेपर'}</span>
                  <input type="file" accept="image/*" onChange={handleWallpaperUpload} className="hidden" />
                </label>
              </div>
            </div>

            {/* Border Style */}
            <div>
              <label className="text-[11px] font-bold text-gray-700 dark:text-gray-300 block mb-1.5">
                बॉर्डर फ्रेम (Border Frame):
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  { id: 'golden_lattice', label: 'Golden Lattice' },
                  { id: 'royal_arch', label: 'Royal Arch' },
                  { id: 'maroon_gold', label: 'Classic Maroon-Gold' },
                  { id: 'none', label: 'Clean / None' },
                ].map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => {
                      setBorderStyle(b.id as BorderStyle);
                      setVideoBlobUrl(null);
                    }}
                    className={`py-1.5 px-2 rounded-lg border text-[11px] font-bold transition cursor-pointer text-center ${
                      borderStyle === b.id
                        ? 'bg-amber-600 text-white border-amber-600'
                        : 'bg-gray-50 dark:bg-zinc-800 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-zinc-700'
                    }`}
                  >
                    {b.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 3. Optional Audio Track */}
          <div className="p-4 rounded-xl border bg-white dark:bg-zinc-900 border-amber-500/30 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-black font-serif uppercase tracking-wider text-amber-900 dark:text-amber-200 flex items-center gap-1.5">
                <Music className="w-4 h-4 text-amber-600" />
                <span>ऑडियो ट्रैक (Optional Audio)</span>
              </h3>
              <button
                type="button"
                onClick={() => setMuteAudio(!muteAudio)}
                className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold flex items-center gap-1 cursor-pointer ${
                  muteAudio
                    ? 'bg-gray-200 dark:bg-zinc-800 text-gray-700 dark:text-gray-300'
                    : 'bg-emerald-500/15 border-emerald-500/40 text-emerald-800 dark:text-emerald-200'
                }`}
              >
                {muteAudio ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                <span>{muteAudio ? 'Muted' : 'Audio On'}</span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              <label className="flex-1 py-2 px-3 rounded-lg border border-dashed border-amber-500/50 bg-amber-50/40 dark:bg-zinc-800 text-xs font-bold text-amber-900 dark:text-amber-200 cursor-pointer flex items-center justify-center gap-2 hover:bg-amber-100/50 transition">
                <FileUp className="w-4 h-4 text-amber-700 shrink-0" />
                <span className="truncate">{audioFile ? audioFile.name : 'लोकल .mp3 / .wav भजन चुनें'}</span>
                <input type="file" accept=".mp3,.wav,audio/*" onChange={handleAudioUpload} className="hidden" />
              </label>
              {audioFile && (
                <button
                  type="button"
                  onClick={() => {
                    if (audioUrl) {
                      try { URL.revokeObjectURL(audioUrl); } catch {}
                    }
                    setAudioFile(null);
                    setAudioUrl(null);
                    setDetectedAudioDurationSec(null);
                    setUseSynthDrone(true);
                  }}
                  className="px-3 py-2 rounded-lg bg-red-100 text-red-700 hover:bg-red-200 font-bold text-xs cursor-pointer"
                >
                  हटाएं
                </button>
              )}
            </div>
            <div className="text-[11px] text-gray-600 dark:text-gray-400 font-serif">
              {muteAudio
                ? '• वीडियो बिना ध्वनि (Silent) बनेगी'
                : audioFile
                ? `✓ संलग्न ऑडियो: ${audioFile.name}${detectedAudioDurationSec ? ` (${Math.ceil(detectedAudioDurationSec)}s)` : ''}`
                : '✓ कोमल एवं मधुर तनपुरा ड्रोन सक्रिय (450Hz लो-पास फ़िल्टर, सॉफ्ट 0.08 वॉल्यूम)'}
            </div>
          </div>
        </div>

        {/* Right Preview & Export Column */}
        <div className="lg:col-span-6 space-y-4 flex flex-col items-center">
          <div className="w-full p-4 rounded-xl border bg-white dark:bg-zinc-900 border-amber-500/30 text-center space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-black font-serif uppercase tracking-wider text-amber-900 dark:text-amber-200">
                लाइव कैनवास प्रीव्यू ({aspectRatio})
              </h3>
              <button
                type="button"
                onClick={() => {
                  renderStartTimeRef.current = performance.now();
                  setIsPlayingPreview(!isPlayingPreview);
                }}
                className={`py-1 px-3 rounded-lg text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${
                  isPlayingPreview ? 'bg-amber-700 text-white' : 'bg-amber-100 text-amber-900 hover:bg-amber-200'
                }`}
              >
                {isPlayingPreview ? <Square className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{isPlayingPreview ? 'प्रीव्यू रोकें' : 'एनिमेशन चलाएं'}</span>
              </button>
            </div>

            {/* Canvas Preview Container */}
            <div
              className={`relative mx-auto overflow-hidden rounded-xl border-2 border-amber-500/50 shadow-lg bg-black flex items-center justify-center ${
                aspectRatio === '9:16' ? 'w-full max-w-[260px] aspect-[9/16]' : 'w-full max-w-[440px] aspect-video'
              }`}
            >
              <canvas ref={canvasRef} className="w-full h-full object-contain" />
            </div>

            {/* Render / Download Action */}
            <div className="pt-2 space-y-2">
              {!isRendering && !videoBlobUrl && (
                <button
                  type="button"
                  onClick={handleGenerateVideo}
                  style={{
                    backgroundColor: theme.buttonPrimaryBg,
                    color: theme.buttonPrimaryText,
                  }}
                  className="w-full py-3.5 px-4 rounded-xl font-black font-serif text-sm shadow-lg hover:brightness-105 active:scale-[0.98] transition flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Film className="w-4 h-4" />
                  <span>🎬 {effectiveDurationSec}s एचडी वीडियो बनाएं (Render Video)</span>
                </button>
              )}

              {isRendering && (
                <div className="p-4 rounded-xl bg-amber-500/15 border border-amber-500/40 space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-amber-900 dark:text-amber-200">
                    <span className="flex items-center gap-1.5">
                      <RefreshCw className="w-4 h-4 animate-spin text-amber-700" />
                      <span>पावन वीडियो रिकॉर्ड व रेंडर हो रही है... ({effectiveDurationSec}s)</span>
                    </span>
                    <span>{renderProgress}%</span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-gray-200 dark:bg-zinc-800 overflow-hidden">
                    <div className="h-full bg-amber-600 transition-all duration-150" style={{ width: `${renderProgress}%` }} />
                  </div>
                </div>
              )}

              {videoBlobUrl && !isRendering && (
                <div className="p-3 rounded-xl bg-emerald-500/15 border-2 border-emerald-500/45 space-y-2.5">
                  <div className="flex items-center justify-center gap-2 text-emerald-900 dark:text-emerald-200 font-bold text-xs">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>वीडियो सफलतापूर्वक तैयार है!</span>
                  </div>
                  <video src={videoBlobUrl} controls className="w-full max-h-48 rounded-lg bg-black" />
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={handleDownloadVideo}
                      className="flex-1 py-2.5 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-black font-serif text-xs sm:text-sm shadow-md flex items-center justify-center gap-2 cursor-pointer transition"
                    >
                      <Download className="w-4 h-4" />
                      <span>⬇️ वीडियो डाउनलोड करें (Download Video)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setVideoBlobUrl(null)}
                      className="px-3 py-2.5 rounded-xl border border-amber-600/40 text-amber-900 dark:text-amber-200 font-bold text-xs flex items-center gap-1 cursor-pointer hover:bg-amber-500/10"
                      title="नया वीडियो बनाएं"
                    >
                      <RotateCcw className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
