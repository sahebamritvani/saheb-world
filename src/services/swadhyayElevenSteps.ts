import { Sakhi, Language, WordMeaning, SACRED_BRANDING } from '../types';
import {
  SGGS_CROSS_REF_VAULT,
  BIJAK_CROSS_REF_VAULT,
  GRANTHAVALI_CROSS_REF_VAULT,
  KABIR_SAGAR_CROSS_REF_VAULT,
  CuratedCrossRefEntry,
  mapCategoryToThemes,
  stableStringHash,
  buildMoolSakhiConnection,
} from '../data/step8CrossReferenceVault';
import { buildFiveDimensionQuiz, shuffleGeneratedQuiz, generateDistractorFeedback } from './quizGenerator';
import {
  buildStep4SatsangContent,
  buildStep6EsotericContent,
  getAngSpiritualProfile,
  buildStep10DynamicMeditation,
  areTextsOverlapping,
} from './swadhyayContentEngine';
import { formatCoupletString, enforceCollectivePronouns } from '../utils/textSanitizer';

export interface QuizOption {
  text: string;
  isCorrect: boolean;
  feedback: string;
}

export interface ElevenStepQuizQuestion {
  id: string;
  angle: string;
  questionText: string;
  question?: string;
  options: QuizOption[];
  correctIndex?: number;
  explanation?: string;
}

export interface ElevenStepCrossReference {
  source: string;
  verse: string;
  context: string;
  connection: string;
}

export interface ElevenStepAudioStage {
  stageNumber: number;
  title: string;
  instruction: string;
}

export interface SwadhyayCertificatePayload {
  topHeader: string;
  certificationStatement: string;
  highlightMoolSakhi: string;
  oneLineBlessing: string;
  footerBrand: string;
  bottomFooter: string;
}

export interface ElevenStepSwadhyayData {
  step5_quiz: {
    title: string;
    subtitle: string;
    questions: ElevenStepQuizQuestion[];
  };
  step6_spiritualInsight: {
    title: string;
    subtitle: string;
    unlockLabel: string;
    mysticalCoding: string;
  };
  step7_keyLearning: {
    title: string;
    subtitle: string;
    bulletPoints: string[];
  };
  step8_crossReferences: {
    title: string;
    subtitle: string;
    references: ElevenStepCrossReference[];
  };
  step9_contemplation: {
    title: string;
    subtitle: string;
    questions: string[];
  };
  step10_audioIntegration: {
    title: string;
    subtitle: string;
    sadhanaMethodName: string;
    stages: ElevenStepAudioStage[];
  };
  step11_blessingCertificate: {
    title: string;
    subtitle: string;
    blessingVerse: string;
    guruVachan: string;
    samarpanSankalp: string;
    oneLineBlessing: string;
    certificateActionLabel: string;
  };
  certificateData?: SwadhyayCertificatePayload;
  isAiGenerated?: boolean;
}

export interface SwadhyayAiWordEntry {
  wordHi: string;
  meaningHi: string;
  wordPb: string;
  meaningPb: string;
  wordEn: string;
  meaningEn: string;
}

export interface SwadhyayAiResponsePayload {
  step2_context: {
    relevanceText: string;
    spiritualSignificance: string;
  };
  step3_wordMeanings: SwadhyayAiWordEntry[];
  step4_bhavarth: {
    bhavarth: string;
    deepSatsangGyan: string;
    mindMayaAnalysis: string;
  };
  step5_quiz: ElevenStepQuizQuestion[];
  step6_spiritualInsight: {
    mysticalCoding: string;
  };
  step7_keyLearning: string[];
  step8_crossReferences: ElevenStepCrossReference[];
  step9_contemplation: string[];
  step10_audioIntegration: {
    sadhanaMethodName: string;
    stages: ElevenStepAudioStage[];
  };
  step11_blessingCertificate: {
    blessingVerse: string;
    guruVachan: string;
    samarpanSankalp: string;
    oneLineBlessing: string;
  };
  certificateData: SwadhyayCertificatePayload;
}

function fisherYatesShuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function cleanQuizPrefix(raw: string): string {
  return (raw || '').replace(/^[✓✗✔✕❌]\s*[^!|।]+[!|।]\s*/, '').trim() || (raw || '').trim();
}

export function normalizeElevenStepQuizQuestion(
  rawQ: any,
  language: Language,
  qIdx: number,
  fallbackQuestion?: ElevenStepQuizQuestion
): ElevenStepQuizQuestion {
  const rawOptionsInput = Array.isArray(rawQ?.options) ? rawQ.options : [];
  const rawQuestionText =
    typeof rawQ?.questionText === 'string' && rawQ.questionText.trim()
      ? rawQ.questionText.trim()
      : typeof rawQ?.question === 'string' && rawQ.question.trim()
      ? rawQ.question.trim()
      : fallbackQuestion?.questionText || fallbackQuestion?.question || '';

  const extractedTexts: Array<{ text: string; isCorrect?: boolean; feedback?: string }> = [];
  for (let i = 0; i < 4; i++) {
    const item = rawOptionsInput[i];
    if (typeof item === 'string') {
      const txt = item.trim();
      if (txt) extractedTexts.push({ text: txt });
    } else if (item && typeof item === 'object') {
      const txt = String(item.text || item.label || item.option || '').trim();
      if (txt) {
        extractedTexts.push({
          text: txt,
          isCorrect: typeof item.isCorrect === 'boolean' ? item.isCorrect : undefined,
          feedback: typeof item.feedback === 'string' ? item.feedback.trim() : undefined,
        });
      }
    }
  }

  if (!rawQuestionText || extractedTexts.length < 4) {
    if (fallbackQuestion && Array.isArray(fallbackQuestion.options) && fallbackQuestion.options.length >= 4) {
      return fallbackQuestion;
    }
  }

  const padFallbackOpts = fallbackQuestion?.options || [];
  while (extractedTexts.length < 4) {
    const fbOpt = padFallbackOpts[extractedTexts.length];
    extractedTexts.push({
      text:
        fbOpt?.text ||
        (language === 'pb'
          ? `ਵਿਕਲਪ ${extractedTexts.length + 1}`
          : language === 'en'
          ? `Option ${extractedTexts.length + 1}`
          : `विकल्प ${extractedTexts.length + 1}`),
      isCorrect: false,
      feedback: fbOpt?.feedback,
    });
  }

  const objCorrectIdx = extractedTexts.findIndex((o) => o.isCorrect === true);
  const rawCorrectIdx =
    objCorrectIdx >= 0
      ? objCorrectIdx
      : typeof rawQ?.correctIndex === 'number' && rawQ.correctIndex >= 0 && rawQ.correctIndex < extractedTexts.length
      ? rawQ.correctIndex
      : 0;

  const baseExplanation = cleanQuizPrefix(
    (typeof rawQ?.explanation === 'string' && rawQ.explanation.trim()) ||
      extractedTexts[rawCorrectIdx]?.feedback ||
      fallbackQuestion?.explanation ||
      (language === 'pb'
        ? 'ਇਹ ਉੱਤਰ ਸਾਖੀ ਦੇ ਮੂਲ ਭਾਵ ਅਤੇ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦੇ ਉਪਦੇਸ਼ ਨਾਲ ਸਹੀ ਮੇਲ ਖਾਂਦਾ ਹੈ।'
        : language === 'en'
        ? 'This answer directly aligns with the core spiritual message of this Sakhi.'
        : 'यह उत्तर इस साखी के मूल भाव और सतगुरु कबीर साहेब के पावन उपदेश के पूर्णतः अनुरूप है।')
  );

  const correctPrefix =
    language === 'pb' ? '✓ ਸਹੀ ਉੱਤਰ! ' : language === 'en' ? '✓ Correct Answer! ' : '✓ सही उत्तर! ';

  const normalizedOptions: QuizOption[] = extractedTexts.slice(0, 4).map((opt, idx) => {
    const isCorrect = idx === rawCorrectIdx;
    if (isCorrect) {
      const fb =
        opt.feedback && !opt.feedback.startsWith('✗') ? cleanQuizPrefix(opt.feedback) : baseExplanation;
      return {
        text: opt.text,
        isCorrect: true,
        feedback: fb.startsWith('✓') ? fb : `${correctPrefix}${fb}`,
      };
    }

    const existingWrongFb =
      opt.feedback && !opt.feedback.startsWith('✓') ? cleanQuizPrefix(opt.feedback) : '';
    const smartDistractor = generateDistractorFeedback(opt.text, language);
    return {
      text: opt.text,
      isCorrect: false,
      feedback: existingWrongFb ? `✗ ${existingWrongFb}` : smartDistractor,
    };
  });

  return {
    id: String(rawQ?.id || fallbackQuestion?.id || `sakhi-q-${qIdx + 1}`),
    angle: String(rawQ?.angle || fallbackQuestion?.angle || 'बोध परख'),
    questionText: rawQuestionText,
    question: rawQuestionText,
    options: normalizedOptions,
    correctIndex: rawCorrectIdx,
    explanation: baseExplanation,
  };
}

/**
 * Shuffles BOTH the order of quiz questions AND option positions (A, B, C, D) on every attempt.
 */
export function shuffleElevenStepQuiz(
  questions: ElevenStepQuizQuestion[],
  language: Language = 'hi'
): ElevenStepQuizQuestion[] {
  const normalized = questions.map((q, idx) => normalizeElevenStepQuizQuestion(q, language, idx));
  return shuffleGeneratedQuiz(normalized);
}

/**
 * Normalizes a couplet line for self-duplication checks between Mool Sakhi and cross-references
 */
function normalizeCoupletSignature(text: string): string {
  return (text || '')
    .toLowerCase()
    .replace(/[।॥,.;:'"?!\-\n\r]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function isDuplicateCouplet(candidateText: string, comparisonText: string): boolean {
  const sigA = normalizeCoupletSignature(candidateText);
  const sigB = normalizeCoupletSignature(comparisonText);
  if (!sigA || !sigB) return false;
  if (sigA === sigB) return true;

  const stemsA = sigA
    .split(' ')
    .filter((w) => w.length >= 3)
    .map((w) => w.slice(0, 3));
  const stemsB = new Set(
    sigB
      .split(' ')
      .filter((w) => w.length >= 3)
      .map((w) => w.slice(0, 3))
  );
  if (stemsA.length === 0 || stemsB.size === 0) return false;

  let overlap = 0;
  for (const s of stemsA) {
    if (stemsB.has(s)) overlap++;
  }
  return overlap >= 4 || overlap / Math.min(stemsA.length, stemsB.size) >= 0.55;
}

function scoreCrossRefVaultEntries(
  vault: CuratedCrossRefEntry[],
  sakhi: Sakhi,
  primaryThemes: string[],
  verseThemes: string[],
  verseBlob: string,
  meaningBlob: string
): Array<{ entry: CuratedCrossRefEntry; score: number }> {
  const activeVerseHi = sakhi.text?.hi || '';
  const primarySet = new Set(primaryThemes);
  const verseThemeSet = new Set(verseThemes);
  const sakhiTags = new Set(sakhi.themeTags || []);

  const isSakhiNigura =
    primarySet.has('nigura') ||
    verseThemeSet.has('nigura') ||
    sakhi.category === 'nigura-ko-ang' ||
    /निगुरा|साकट|सूकर|कूकरा/.test(verseBlob);

  const isSakhiShabdOrTruth =
    sakhiTags.has('satya-khoj') ||
    sakhiTags.has('saar-shabd') ||
    sakhiTags.has('shabd-sadhan') ||
    sakhi.category === 'shabd-ko-ang' ||
    /खोजी|सार शब्द|सत्य शब्द|गहि शब्द/.test(verseBlob);

  const isSakhiSpeech =
    !isSakhiShabdOrTruth &&
    (sakhiTags.has('sheetal-vani') ||
      sakhi.category === 'sweet-speech' ||
      /शीतल शब्द|कुटिल बचन|मधुर वाणी/.test(verseBlob));

  return vault
    .filter((entry) => !isDuplicateCouplet(entry.verse.hi, activeVerseHi))
    .map((entry) => {
      let score = 0;

      // 1. Tag Intersection (Highest Priority: +120 per matching themeTag)
      const entryTags = entry.themeTags || [];
      for (const tag of entryTags) {
        if (sakhiTags.has(tag)) {
          score += 120;
        }
      }

      // 2. Nigura vs Generic Guru-Praise Guard
      const isEntryNigura =
        entry.themes.includes('nigura') || entryTags.includes('nigura-saakat');
      if (isSakhiNigura) {
        if (isEntryNigura) {
          score += 140;
        } else if (entry.themes.includes('guru') && !entry.themes.includes('satsang-sadhu')) {
          score -= 120; // Avoid generic Guru-praise verses when Sakhi warns about Saakat/Nigura obstinacy
        }
      }

      // 3. Prevent cross-contamination between Shabd/Truth verses and sweet-speech verses
      const isEntrySpeech =
        entryTags.includes('sheetal-vani') ||
        ((entry.id.includes('speech') || entry.themes.includes('mind-speech')) &&
          !entry.keywords.some((k) => /खोजी|सार शब्द|गहि|सबद/.test(k)));

      if (isSakhiShabdOrTruth && isEntrySpeech) {
        score -= 250;
      } else if (isSakhiSpeech && !isEntrySpeech && !entry.themes.includes('mind-speech')) {
        score -= 100;
      }

      // 4. Direct keyword matches against Sakhi text and meaning
      for (const kw of entry.keywords) {
        const kwLower = kw.toLowerCase();
        if (verseBlob.includes(kwLower)) score += 38;
        else if (meaningBlob.includes(kwLower)) score += 8;
      }

      // 5. Theme alignment matches
      for (const theme of entry.themes) {
        if (verseThemeSet.has(theme)) score += 32;
        if (primarySet.has(theme)) score += 18;
      }

      return { entry, score };
    })
    .sort((a, b) => b.score - a.score);
}

function resolveScripturalCrossReferences(sakhi: Sakhi, language: Language): ElevenStepCrossReference[] {
  const sakhiVerseHi = sakhi.text?.hi || '';
  const verseBlob = [sakhi.text?.hi, sakhi.text?.pb, sakhi.text?.en, sakhi.categoryTitle?.hi]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  const meaningBlob = [
    sakhi.bhavarth?.hi,
    sakhi.contextNote?.hi,
    sakhi.practicalApplication?.hi,
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  const { primaryThemes, verseThemes } = mapCategoryToThemes(sakhi.category || '', verseBlob);

  const combinedVault: CuratedCrossRefEntry[] = [
    ...SGGS_CROSS_REF_VAULT,
    ...BIJAK_CROSS_REF_VAULT,
    ...GRANTHAVALI_CROSS_REF_VAULT,
    ...KABIR_SAGAR_CROSS_REF_VAULT,
  ];

  const ranked = scoreCrossRefVaultEntries(
    combinedVault,
    sakhi,
    primaryThemes,
    verseThemes,
    verseBlob,
    meaningBlob
  );

  const sakhiSeed =
    (Number(sakhi.number) || 1) * 7 +
    stableStringHash(`${sakhi.id || ''}-${sakhiVerseHi.slice(0, 24)}`);

  // Pick 1st reference from top-scoring matches
  const firstMax = ranked[0]?.score ?? 0;
  const firstPool = ranked.filter((r) => r.score >= firstMax - 6).slice(0, 2);
  const firstPick =
    (firstPool.length > 0 ? firstPool[Math.abs(sakhiSeed) % firstPool.length] : ranked[0])?.entry ||
    SGGS_CROSS_REF_VAULT[0];

  // Pick 2nd non-duplicate reference, preferring a distinct scripture tradition when comparably strong
  const remaining = ranked.filter(
    (r) => r.entry.id !== firstPick.id && !isDuplicateCouplet(r.entry.verse.hi, firstPick.verse.hi)
  );
  const distinctTraditionBest = remaining.find(
    (r) => r.entry.tradition !== firstPick.tradition && r.score >= Math.max(15, firstMax * 0.45)
  );
  const secondPick = (distinctTraditionBest || remaining[0])?.entry || BIJAK_CROSS_REF_VAULT[0];

  const formatEntry = (entry: CuratedCrossRefEntry, idx: number): ElevenStepCrossReference => {
    const langKey: Language = language === 'pb' ? 'pb' : language === 'en' ? 'en' : 'hi';
    const bhavarthPrefix = language === 'pb' ? 'ਭਾਵਾਰਥ: ' : language === 'en' ? 'Meaning: ' : 'भावार्थ: ';
    return {
      source: entry.angOrSection[langKey] || entry.angOrSection.hi,
      verse: formatCoupletString(entry.verse[langKey] || entry.verse.hi, langKey),
      context: enforceCollectivePronouns(
 `${bhavarthPrefix}${entry.bhavarth[langKey] || entry.bhavarth.hi}`,
        langKey
      ),
      connection: enforceCollectivePronouns(
        buildMoolSakhiConnection(entry, sakhi, language, idx),
        langKey
      ),
    };
  };

  return [formatEntry(firstPick, 0), formatEntry(secondPick, 1)];
}

/**
 * Generates a concise 1-line theme-based blessing strictly tailored to the completed Sakhi.
 */
export function buildThemeOneLineBlessing(sakhi: Sakhi, language: Language): string {
  const angProfile = getAngSpiritualProfile(sakhi, language);
  const prayer = sakhi.samarpanPrayer?.[language] || sakhi.samarpanPrayer?.hi || '';
  const firstPrayerSentence = prayer
    .replace(/साहेब बंदगी साहेब!?/gi, '')
    .replace(/ਸਾਹੇਬ ਬੰਦਗੀ ਸਾਹੇਬ!?/gi, '')
    .replace(/Saheb Bandagi Saheb!?/gi, '')
    .split(/[।.!?\n]/)[0]
    ?.trim();

  if (firstPrayerSentence && firstPrayerSentence.length >= 16 && firstPrayerSentence.length <= 260) {
    return language === 'hi' && !firstPrayerSentence.endsWith('।')
      ? `${firstPrayerSentence}।`
      : language === 'pb' && !firstPrayerSentence.endsWith('।')
      ? `${firstPrayerSentence}।`
      : firstPrayerSentence;
  }

  return angProfile.blessingPhrase;
}

/**
 * Builds 5 Sakhi-specific Quiz questions strictly from this Sakhi's own quiz entries,
 * wordMeanings, couplet lines, bhavarth, and practicalApplication — zero generic filler.
 */
function buildSakhiSpecificQuiz(sakhi: Sakhi, language: Language): ElevenStepQuizQuestion[] {
  return buildFiveDimensionQuiz(sakhi, language).map((q) => ({
    id: q.id,
    angle: q.angle,
    questionText: q.question,
    options: q.options,
  }));
}

/**
 * Builds instantaneous, 100% Sakhi-specific 11-step Swadhyay data with distinct steps (no Step 1/4/6 copy-paste).
 */
export function getElevenStepSwadhyayData(sakhi: Sakhi, language: Language): ElevenStepSwadhyayData {
  const sakhiVerse =
    (language === 'pb' ? sakhi.text?.pb : language === 'en' ? sakhi.text?.en : sakhi.text?.hi) ||
    sakhi.text?.hi ||
 '';
  const categoryTitle = sakhi.categoryTitle?.[language] || sakhi.categoryTitle?.hi || '';
  const contextNote = enforceCollectivePronouns(
    sakhi.contextNote?.[language] || sakhi.contextNote?.hi || '',
    language
  );
  const practical = enforceCollectivePronouns(
    sakhi.practicalApplication?.[language] || sakhi.practicalApplication?.hi || '',
    language
  );
  const contemplationPrompt = enforceCollectivePronouns(
    sakhi.contemplation?.[language] || sakhi.contemplation?.hi || '',
    language
  );
  const samarpanPrayer = enforceCollectivePronouns(
    sakhi.samarpanPrayer?.[language] || sakhi.samarpanPrayer?.hi || '',
    language
  );
  const words = sakhi.wordMeanings?.[language] || sakhi.wordMeanings?.hi || [];
  const firstLine = sakhiVerse.split('\n')[0]?.trim() || sakhiVerse;

  // Step 6: Esoteric & yogic decoding of symbols strictly for THIS Sakhi (zero repetition of Step 1)
  const step6MysticalText = buildStep6EsotericContent(sakhi, language);
  const angProfile = getAngSpiritualProfile(sakhi, language);

  // Step 7: 4 richly articulated, non-overlapping practical daily-life takeaways
  const coreActionText = practical || angProfile.practiceDirective;
  const w0 = words[0];
  const w1 = words[1] || words[2];

  const isCautionaryWord = (w: { word: string; meaning: string }) =>
    /बिगोय|नष्ट|काल|भटकाव|अज्ञान|दोष|पाखंड|शत्रु|दुसमन|अहं|क्रोध|लोभ|विकार|मोह|झूठ|अंध|कूप|ruin|waste|perish|enemy|delusion|ignorance|pride/.test(
 `${w.word} ${w.meaning}`.toLowerCase()
    );

  const keyPoint1 =
    language === 'pb'
      ? `ਆਚਰਨ ਵਿੱਚ ਬਦਲਾਅ: ${coreActionText} ਇਸਨੂੰ ਕੇਵਲ ਪੜ੍ਹਨ ਤੱਕ ਸੀਮਿਤ ਨਾ ਰੱਖੀਏ, ਸਗੋਂ ਅਗਲੀ ਗੱਲਬਾਤ ਜਾਂ ਫ਼ੈਸਲੇ ਸਮੇਂ ਤੁਰੰਤ ਲਾਗੂ ਕਰੀਏ।`
      : language === 'en'
      ? `Daily Conduct Shift: ${coreActionText} Practice this deliberately in your very next conversation or decision today rather than keeping it merely theoretical.`
      : `दैनिक आचरण में परिवर्तन: ${coreActionText} इसे केवल पढ़ने तक सीमित न रखकर अपने अगले संवाद और व्यवहार में तत्काल प्रत्यक्ष रूप से उतारें।`;

  const keyPoint2 = (() => {
    if (w0) {
      if (language === 'pb') {
        return `ਪਰਿਵਾਰ ਤੇ ਸੰਬੰਧਾਂ ਵਿੱਚ ਸੂਝ ("${w0.word}" — ${w0.meaning}): ਘਰ ਵਿੱਚ ਬੱਚਿਆਂ ਤੋਂ ਲੈ ਕੇ ਬਜ਼ੁਰਗਾਂ ਤੱਕ, ਹਰ ਕਿਸੇ ਨਾਲ ਬੋਲਦੇ ਸਮੇਂ "${w0.word}" ਦੇ ਮਰਮ ਨੂੰ ਯਾਦ ਰੱਖੀਏ ਤਾਂ ਜੋ ਆਪਸੀ ਪ੍ਰੇਮ ਅਤੇ ਸਤਿਕਾਰ ਬਣਿਆ ਰਹੇ।`;
      }
      if (language === 'en') {
        return `Relational Wisdom ("${w0.word}" — ${w0.meaning}): Apply the living insight of "${w0.word}" across family, school, and workplace relationships so patience and respect stay intact under pressure.`;
      }
      return `पारिवारिक व सामाजिक व्यवहार ("${w0.word}" — ${w0.meaning}): घर, विद्यालय और कार्यक्षेत्र में संवाद करते समय "${w0.word}" के मर्म को याद रखें, जिससे आपसी स्नेह, धैर्य और सम्मान सदैव सुरक्षित रहे।`;
    }
    return language === 'pb'
      ? `ਪਰਿਵਾਰ ਤੇ ਸਮਾਜ ਵਿੱਚ ਸਤਿਕਾਰ: '${categoryTitle}' ਦੀ ਭਾਵਨਾ ਨੂੰ ਘਰ ਦੇ ਹਰ ਛੋਟੇ-ਵੱਡੇ ਮੈਂਬਰ ਨਾਲ ਸਾਂਝਾ ਕਰਦੇ ਹੋਏ ਨਿਮਰਤਾ ਤੇ ਧੀਰਜ ਬਣਾਈ ਰੱਖੀਏ।`
      : language === 'en'
      ? `Harmony Across Generations: Bring the spirit of '${categoryTitle}' into everyday family and community interactions through steady listening and courtesy.`
      : `पारिवारिक व सामाजिक समरसता: '${categoryTitle}' के इस पावन भाव को छोटे-बड़े सभी जनों के साथ धैर्य, सम्मान और मधुर संवाद में प्रकट करें।`;
  })();

  const keyPoint3 = (() => {
    if (w1) {
      if (isCautionaryWord(w1)) {
        if (language === 'pb') {
          return `ਮਨ ਦੀ ਚੇਤਾਵਨੀ ("${w1.word}" — ${w1.meaning}): ਜਦੋਂ ਵੀ ਅੰਦਰ ਬੇਚੈਨੀ, ਕਾਹਲੀ ਜਾਂ "${w1.word}" ਵਰਗੀ ਭਟਕਣਾ ਉੱਭਰੇ, ੩ ਡੂੰਘੇ ਸੁਆਸ ਰੁਕ ਕੇ ਸੁਰਤ ਨੂੰ ਸਾਖੀ-ਭਾਵ ਵਿੱਚ ਵਾਪਸ ਲਿਆਓ।`;
        }
        if (language === 'en') {
          return `Inner Guardrail ("${w1.word}" — ${w1.meaning}): Whenever impatience or the trap of "${w1.word}" stirs inside, pause for three calm breaths before speaking or reacting.`;
        }
        return `मानसिक सावधानी ("${w1.word}" — ${w1.meaning}): जैसे ही भीतर आवेग, तुलना या "${w1.word}" जैसी भ्रम-वृत्ति उठे, तुरंत तीन शांत श्वास रुककर मन के आवेश को थाम लें।`;
      }
      if (language === 'pb') {
        return `ਵਿਵੇਕ ਦੀ ਕਸੌਟੀ ("${w1.word}" — ${w1.meaning}): ਕਿਸੇ ਵੀ ਮੁਸ਼ਕਲ ਹਾਲਾਤ ਵਿੱਚ "${w1.word}" ਦੇ ਸਿਧਾਂਤ ਅਨੁਸਾਰ ਸਹੀ ਤੇ ਗ਼ਲਤ ਦੀ ਪਰਖ ਕਰਕੇ ਹੀ ਕਦਮ ਅੱਗੇ ਵਧਾਓ।`;
      }
      if (language === 'en') {
        return `Discernment Check ("${w1.word}" — ${w1.meaning}): Use "${w1.word}" as a quiet inner compass whenever external pressure tempts us into careless choices.`;
      }
      return `विवेक की कसौटी ("${w1.word}" — ${w1.meaning}): किसी भी दुविधा या दबाव में निर्णय लेने से पहले "${w1.word}" के प्रकाश में उचित-अनुचित की परख अवश्य करें।`;
    }
    return language === 'pb'
      ? `ਮਨ ਦੇ ਵਿਕਾਰਾਂ ਤੋਂ ਬਚਾਅ: ਗੁੱਸੇ, ਈਰਖਾ ਤੇ ਬੇਲੋੜੇ ਦਿਖਾਵੇ ਤੋਂ ਦੂਰ ਰਹਿ ਕੇ ਹਿਰਦੇ ਦੀ ਨਿਰਮਲਤਾ ਬਚਾ ਕੇ ਰੱਖੋ।`
      : language === 'en'
      ? `Guarding Mental Peace: Spot rising irritation, comparison, or boastfulness early before they cloud your judgment.`
      : `मानसिक संतुलन की रक्षा: व्यर्थ की तुलना, क्रोध और उतावलेपन को आरंभ में ही पहचानकर अंतःकरण की शांति सुरक्षित रखें।`;
  })();

  const keyPoint4 =
    language === 'pb'
      ? `ਨਿੱਤ ਅਧਿਆਤਮਿਕ ਨੇਮ ('${categoryTitle}'): ਸਵੇਰੇ ਜਾਂ ਸੌਣ ਤੋਂ ਪਹਿਲਾਂ ੫ ਮਿੰਟ ਸ਼ਾਂਤ ਬੈਠ ਕੇ "${firstLine}" ਦਾ ਮਨਨ ਕਰਦਿਆਂ ${angProfile.angFocus} ਨੂੰ ਆਪਣੇ ਜੀਵਨ ਵਿੱਚ ਦ੍ਰਿੜ੍ਹ ਕਰੋ।`
      : language === 'en'
      ? `Daily Sadhana Rhythm ('${categoryTitle}'): Spend five quiet minutes each morning or evening reflecting on "${firstLine}" to nurture ${angProfile.angFocus.toLowerCase()}.`
      : `नित्य साधना नियम ('${categoryTitle}'): प्रातः या रात्रि ५ मिनट मौन बैठकर "${firstLine}" का मनन करते हुए ${angProfile.angFocus} को जीवन में निरंतर सुदृढ़ करें।`;

  const rawPoints = [keyPoint1, keyPoint2, keyPoint3, keyPoint4];
  const uniquePoints: string[] = [];
  for (const pt of rawPoints) {
    if (!uniquePoints.some((existing) => areTextsOverlapping(existing, pt))) {
      uniquePoints.push(pt);
    }
  }
  while (uniquePoints.length < 4) {
    const idxFill = uniquePoints.length;
    const extraPt =
      language === 'pb'
        ? `ਸਾਖੀ #${sakhi.number} ਦਾ ਸਾਰ-ਅਭਿਆਸ (${idxFill + 1}): ਹਰ ਕੰਮ ਸਤਯਨਾਮ ਦੀ ਯਾਦ ਤੇ ਨਿਮਰਤਾ ਨਾਲ ਪੂਰਾ ਕਰੀਏ।`
        : language === 'en'
        ? `Mindful Closing Habit (${idxFill + 1}): Anchor every routine duty in calm Satyanaam awareness and quiet gratitude.`
        : `सजग अभ्यास सूत्र (${idxFill + 1}): प्रत्येक दैनिक कर्तव्य को सत्यनाम स्मरण और शांत समर्पण भाव के साथ पूर्ण करें।`;
    uniquePoints.push(extraPt);
  }

  const bulletPoints =
    language === 'pb'
      ? uniquePoints.map((pt, i) => `${['੧.', '੨.', '੩.', '੪.'][i] || `${i + 1}.`} ${pt}`)
      : language === 'en'
      ? uniquePoints.map((pt, i) => `${i + 1}. ${pt}`)
      : uniquePoints.map((pt, i) => `${['१.', '२.', '३.', '४.'][i] || `${i + 1}.`} ${pt}`);

  // Step 8: 2 Authentic, Tightly Matched Scriptural Cross-References
  const crossRefs = resolveScripturalCrossReferences(sakhi, language);

  // Step 10: Dynamic, Non-Repetitive Meditation Anchored in THIS Sakhi's Couplet & Imagery
  const step10Meditation = buildStep10DynamicMeditation(sakhi, language);

  // Step 9: 3 distinct, thoughtful Self-Inquiry Questions across 3 separate life mirrors
  const step4MindRef = buildStep4SatsangContent(sakhi, language).mindMayaAnalysis || '';
  const q1Candidate =
    contemplationPrompt &&
    !areTextsOverlapping(contemplationPrompt, keyPoint1) &&
    (!step4MindRef || !areTextsOverlapping(contemplationPrompt, step4MindRef))
      ? contemplationPrompt
      : angProfile.reflectionLens;

  const q2Candidate =
    language === 'pb'
      ? `ਜਦੋਂ ਅੱਜ ਕਿਸੇ ਸਥਿਤੀ ਵਿੱਚ ਸਾਡਾ ਹੰਕਾਰ ਜਾਂ ਜਲਦਬਾਜ਼ੀ ਜਾਗੇ, ਤਾਂ '${categoryTitle}' (ਸਾਖੀ #${sakhi.number}${
          w0 ? `, "${w0.word}"` : ''
        }) ਦੀ ਕਿਹੜੀ ਸਿੱਖਿਆ ਸਾਡੀ ਸਭ ਤੋਂ ਪਹਿਲੀ ਮਦਦ ਕਰ ਸਕਦੀ ਹੈ?`
      : language === 'en'
      ? `When pressure or wounded pride tests us today, which subtle habit inside us clashes most with '${categoryTitle}' (Sakhi #${sakhi.number}${
          w0 ? `, "${w0.word}"` : ''
        })?`
      : `दबाव, मतभेद या अहंकार के क्षण में हमारे भीतर कौन-सी पुरानी आदत '${categoryTitle}' (साखी #${sakhi.number}${
          w0 ? `, "${w0.word}"` : ''
        }) की पावन शिक्षा के विरुद्ध खड़ी हो जाती है?`;

  const q3Candidate =
    language === 'pb'
      ? `ਅੱਜ ਪਰਿਵਾਰ, ਪੜ੍ਹਾਈ ਜਾਂ ਕੰਮਕਾਜ ਦੇ ਕਿਹੜੇ ਖ਼ਾਸ ਪਲ ਵਿੱਚ ਅਸੀਂ "${firstLine}" ਦੀ ਸੱਚਾਈ ਨੂੰ ਬੋਲਾਂ ਅਤੇ ਕਰਮਾਂ ਰਾਹੀਂ ਜਿਉਂਦਾ ਕਰਕੇ ਦਿਖਾਵਾਂਗੇ?`
      : language === 'en'
      ? `In which specific conversation, study hour, or family responsibility today will we actively turn "${firstLine}" from words on a screen into living action?`
      : `आज घर, अध्ययन या कार्यक्षेत्र की किस वास्तविक परिस्थिति में हम "${firstLine}" के भाव को केवल पढ़कर छोड़ने के बजाय प्रत्यक्ष आचरण में सिद्ध करेंगे?`;

  const qCandidates = [q1Candidate, q2Candidate, q3Candidate, angProfile.reflectionLens];
  const reflectionQuestions: string[] = [];
  for (const qc of qCandidates) {
    if (
      qc &&
      !reflectionQuestions.some((existing) => areTextsOverlapping(existing, qc)) &&
      !uniquePoints.some((bp) => areTextsOverlapping(bp, qc)) &&
      (!step4MindRef || !areTextsOverlapping(step4MindRef, qc))
    ) {
      reflectionQuestions.push(qc);
    }
    if (reflectionQuestions.length >= 3) break;
  }
  while (reflectionQuestions.length < 3) {
    const idxQ = reflectionQuestions.length + 1;
    reflectionQuestions.push(
      language === 'pb'
        ? `ਚਿੰਤਨ #${idxQ}: ਅਸੀਂ ਅੱਜ ਸਾਖੀ #${sakhi.number} ਦੇ ਕਿਹੜੇ ਸਦਗੁਣ ਨੂੰ ਆਪਣੇ ਸੁਭਾਅ ਵਿੱਚ ਪੱਕਾ ਕਰ ਰਹੇ ਹਾਂ?`
        : language === 'en'
        ? `Inquiry #${idxQ}: Which single virtue from Sakhi #${sakhi.number} needs our most honest attention right now?`
        : `आत्म-निरीक्षण #${idxQ}: साखी #${sakhi.number} का कौन-सा सद्गुण हमारे आज के व्यवहार में सबसे अधिक अभ्यास चाहता है?`
    );
  }

  const oneLineBlessing = buildThemeOneLineBlessing(sakhi, language);
  const questions = buildSakhiSpecificQuiz(sakhi, language);
  const qCount = questions.length;

  return {
    step5_quiz: {
      title:
        language === 'pb'
          ? '੫. ਬੋਧ ਪਰਖ (Quiz & Reflection)'
          : language === 'en'
          ? '5. Sakhi Understanding Quiz'
          : '५. बोध परख (साखी-विशेष प्रश्नोत्तरी)',
      subtitle:
        language === 'pb'
          ? `ਸਾਖੀ #${sakhi.number} ਦੇ ਸ਼ਬਦਾਂ ਤੇ ਮਰਮ 'ਤੇ ਆਧਾਰਿਤ ${qCount} ਪ੍ਰਸ਼ਨ (ਹਰ ਵਾਰ ਨਵਾਂ ਕ੍ਰਮ)`
          : language === 'en'
          ? `${qCount} randomized MCQs testing the exact words and teaching of Sakhi #${sakhi.number}`
          : `साखी #${sakhi.number} के शब्दों, प्रतीकों व संदेश पर आधारित ${qCount} विशेष प्रश्न (क्रम परिवर्तित)`,
      questions,
    },
    step6_spiritualInsight: {
      title:
        language === 'pb'
          ? '੬. ਗੂੜ੍ਹ ਆਤਮਿਕ ਰਹੱਸ (Mystical Symbolism)'
          : language === 'en'
          ? '6. Mystical Meaning of Sakhi Symbols'
          : '६. आध्यात्मिक रहस्य (मूल साखी के प्रतीकों का मर्म)',
      subtitle:
        language === 'pb'
          ? `'${categoryTitle}' ਸਾਖੀ #${sakhi.number} ਦੇ ਪ੍ਰਤੀਕਾਂ ਦੀ ਅੰਦਰੂਨੀ ਵਿਆਖਿਆ`
          : language === 'en'
          ? `Inner decoding of the symbols in Sakhi #${sakhi.number} (${categoryTitle})`
          : `'${categoryTitle}' — साखी #${sakhi.number} के प्रतीकों की सूक्ष्म अंतर्दृष्टि`,
      unlockLabel:
        language === 'pb' ? 'ਰਹੱਸ ਖੋਲ੍ਹੋ' : language === 'en' ? 'Unlock Mystical Insight' : 'रहस्य खोलें',
      mysticalCoding: step6MysticalText,
    },
    step7_keyLearning: {
      title:
        language === 'pb'
          ? '੭. ਮੁੱਖ ਵਿਵਹਾਰਕ ਸਿੱਖਿਆਵਾਂ (Key Learnings)'
          : language === 'en'
          ? '7. Four Practical Life Takeaways'
          : '७. मुख्य जीवन शिक्षाएं (साखी से प्राप्त ४ व्यावहारिक सूत्र)',
      subtitle:
        language === 'pb'
          ? `ਸਾਖੀ #${sakhi.number} ਤੋਂ ਪ੍ਰਾਪਤ ੪ ਅਮਲੀ ਸੂਤਰ`
          : language === 'en'
          ? `4 daily-life takeaways derived strictly from Sakhi #${sakhi.number}`
          : `साखी #${sakhi.number} पर आधारित दैनिक आचरण के ४ सटीक सूत्र`,
      bulletPoints,
    },
    step8_crossReferences: {
      title:
        language === 'pb'
          ? '੮. ਪ੍ਰਮਾਣਿਕ ਸਮਾਨਾਂਤਰ ਬਾਣੀਆਂ'
          : language === 'en'
          ? '8. Authentic Parallel Scriptures'
          : '८. प्रामाणिक ग्रंथ समानांतर वाणियाँ',
      subtitle:
        language === 'pb'
          ? `ਅੱਜ ਦੀ ਸਾਖੀ #${sakhi.number} ਨਾਲ ਸਟੀਕ ਮੇਲ ਖਾਂਦੇ ੨ ਪ੍ਰਮਾਣਿਕ ਗ੍ਰੰਥ ਪ੍ਰਮਾਣ`
          : language === 'en'
          ? `2 tightly matched parallel verses illuminating Sakhi #${sakhi.number}`
          : `आज की साखी #${sakhi.number} से सटीक मेल खाने वाले २ प्रामाणिक ग्रंथ प्रमाण`,
      references: crossRefs,
    },
    step9_contemplation: {
      title:
        language === 'pb'
          ? '੯. ਆਤਮ-ਚਿੰਤਨ ਪ੍ਰਸ਼ਨ (Contemplation)'
          : language === 'en'
          ? '9. Self-Reflection Questions'
          : '९. आत्म-निरीक्षण व चिंतन प्रश्न (Contemplation)',
      subtitle:
        language === 'pb'
          ? `ਸਾਖੀ #${sakhi.number} ਦੇ ਮਰਮ 'ਤੇ ਆਧਾਰਿਤ ੩ ਸਵਾਲ`
          : language === 'en'
          ? `3 self-inquiry questions rooted in the moral of Sakhi #${sakhi.number}`
          : `साखी #${sakhi.number} के नैतिक मर्म पर आधारित ३ चिंतन प्रश्न`,
      questions: reflectionQuestions,
    },
    step10_audioIntegration: {
      title:
        language === 'pb'
          ? '੧੦. ਸੁਰਤ-ਸ਼ਬਦ ਧਿਆਨ ਯੋਗ (Meditation)'
          : language === 'en'
          ? '10. Guided Meditation & Surat-Shabd Yoga'
          : '१०. ध्यान एवं सूरत-शब्द योग (Guided Meditation)',
      subtitle: step10Meditation.subtitle,
      sadhanaMethodName: step10Meditation.sadhanaMethodName,
      stages: step10Meditation.stages,
    },
    step11_blessingCertificate: {
      title:
        language === 'pb'
          ? '੧੧. ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦਾ ਪਾਵਨ ਅਸੀਸ ਤੇ ਪ੍ਰਮਾਣ-ਪੱਤਰ'
          : language === 'en'
          ? '11. Satguru Kabir Saheb Blessing & Completion Certificate'
          : '११. सतगुरु कबीर साहेब का पावन आशीर्वाद एवं प्रमाण-पत्र',
      subtitle:
        language === 'pb'
          ? `ਸਾਖੀ #${sakhi.number} (${categoryTitle}) ਸਵਾਧਿਆਇ ਸੰਪੂਰਨਤਾ`
          : language === 'en'
          ? `Completion of 11-Step Study for Sakhi #${sakhi.number} (${categoryTitle})`
          : `साखी #${sakhi.number} (${categoryTitle}) एकादश-सोपान स्वाध्याय संपूर्णता`,
      blessingVerse: sakhiVerse
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(
          (l) =>
            l &&
            !/^[🌹\s।॥|/]*(?:सत्यनाम|सतनाम|ਸਤਯਨਾਮ|ਸਤਨਾਮ|satyanaam|satnaam|satnam)[🌹\s।॥|/]*$/i.test(l) &&
            !/^[🙏\s।॥|/]*(?:साहेब\s*बंदगी(?:\s*साहेब)?|ਸਾਹੇਬ\s*ਬੰਦਗੀ(?:\s*ਸਾਹੇਬ)?|saheb\s*banda?gi(?:\s*saheb)?)[🙏\s।॥|/]*$/i.test(l)
        )
        .join('\n')
        .replace(/\s*\/\/+\s*/g, ' ॥ '),
      guruVachan: (() => {
        const cleanPrayer = (samarpanPrayer || '').trim();
        const fallbackGuru =
          language === 'pb'
            ? `ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਜੀ ਫ਼ਰਮਾਉਂਦੇ ਹਨ ਕਿ '${categoryTitle}' (ਸਾਖੀ #${sakhi.number}) ਦੇ ਇਸ ੧੧-ਚਰਣੀ ਸਵਾਧਿਆਇ ਦਾ ਫਲ ਉਦੋਂ ਹੀ ਪੂਰਨ ਹੁੰਦਾ ਹੈ ਜਦੋਂ ਸਾਡਾ ਮਨ ਬਾਹਰੀ ਭਟਕਣਾ ਛੱਡ ਕੇ ਸਤਯਨਾਮ ਤੇ ਨਿਮਰ ਸੇਵਾ ਵਿੱਚ ਟਿਕ ਜਾਵੇ। ਸਤਗੁਰੂ ਜੀ ਦੀ ਰਹਿਮਤ ਸਦਾ ਸਾਡੀ ਸੁਰਤ ਨੂੰ ਚਾਨਣ ਬਖਸ਼ੇ।`
            : language === 'en'
            ? `Satguru Kabir Saheb affirms that completing all 11 steps of Sakhi #${sakhi.number} ('${categoryTitle}') bears real fruit when calm awareness, sincere humility, and Satyanaam remembrance illuminate our next word and deed.`
            : `सतगुरु कबीर साहेब फरमाते हैं कि '${categoryTitle}' (साखी #${sakhi.number}) के इस ११-चरणीय स्वाध्याय की सच्ची पूर्णता तभी सार्थक होती है जब हमारी वाणी में मधुरता, विचार में विवेक और हृदय में सत्यनाम की अखंड ज्योति प्रज्वलित रहे।`;
        if (
          cleanPrayer &&
          !areTextsOverlapping(cleanPrayer, oneLineBlessing) &&
          !areTextsOverlapping(cleanPrayer, keyPoint1)
        ) {
          return cleanPrayer.length >= 60 ? cleanPrayer : `${cleanPrayer} ${fallbackGuru}`;
        }
        return fallbackGuru;
      })(),
      samarpanSankalp: (() => {
        const pledgeBase =
          language === 'pb'
            ? `ਸਾਂਝਾ ਸਮਰਪਣ ਸੰਕਲਪ: ਅੱਜ ਅਸੀਂ ਸਾਖੀ #${sakhi.number} ('${categoryTitle}') ਨੂੰ ਜੀਵਨ ਵਿੱਚ ਉਤਾਰਦਿਆਂ ਨਿੱਤ ਸਤਯਨਾਮ ਸਿਮਰਨ, ਸਹਿਜ ਧੀਰਜ ਅਤੇ ਸਭ ਪ੍ਰਤੀ ਸਤਿਕਾਰ ਨਿਭਾਉਣ ਦਾ ਦ੍ਰਿੜ੍ਹ ਪ੍ਰਣ ਲੈਂਦੇ ਹਾਂ।`
            : language === 'en'
            ? `Shared Sacred Vow: Carrying Sakhi #${sakhi.number} ('${categoryTitle}') beyond reading, we commit today to daily Satyanaam mindfulness, patient speech, and wholehearted sincerity in our duties.`
            : `सामूहिक समर्पण संकल्प: आज हम साखी #${sakhi.number} ('${categoryTitle}') के उपदेश को जीवन में धारण कर प्रतिदिन सत्यनाम स्मरण, धैर्यपूर्ण संवाद और निस्वार्थ सेवा का दृढ़ संकल्प लेते हैं।`;
        return !areTextsOverlapping(pledgeBase, keyPoint1)
          ? pledgeBase
          : language === 'pb'
          ? `ਸਮਰਪਣ ਪ੍ਰਣ: ਸਤਗੁਰੂ ਸਾਹੇਬ ਦੀ ਰਜ਼ਾ ਵਿੱਚ ਰਹਿੰਦੇ ਹੋਏ ਅਸੀਂ ਹਰ ਪਲ ਸਤਯਨਾਮ ਤੇ ਸੇਵਾ-ਭਾਵ ਨਾਲ ਜੀਵਾਂਗੇ।`
          : language === 'en'
          ? `Shared Sacred Vow: Walking in Satguru’s grace, we dedicate today’s actions to Satyanaam clarity and humble service.`
          : `पावन संकल्प: सतगुरु साहेब की कृपा में रहकर हम आज का प्रत्येक कर्म विवेक, नम्रता और सत्यनाम स्मरण के साथ अर्पित करेंगे।`;
      })(),
      oneLineBlessing,
      certificateActionLabel:
        language === 'pb'
          ? 'ਸਵਾਧਿਆਇ ਪ੍ਰਮਾਣ-ਪੱਤਰ ਪ੍ਰਾਪਤ ਕਰੋ'
          : language === 'en'
          ? 'View & Download Certificate'
          : 'पावन स्वाध्याय प्रमाण-पत्र प्राप्त करें',
    },
    certificateData: {
      topHeader: SACRED_BRANDING.header[language] || SACRED_BRANDING.header.hi,
      certificationStatement:
        language === 'pb'
          ? `ਇਹ ਪ੍ਰਮਾਣਿਤ ਕੀਤਾ ਜਾਂਦਾ ਹੈ ਕਿ [User Name] ਨੇ ਸਾਖੀ #${sakhi.number} ਦਾ ੧੧-ਚਰਣੀ ਸਵਾਧਿਆਇ ਸਫਲਤਾਪੂਰਵਕ ਸੰਪੰਨ ਕੀਤਾ।`
          : language === 'en'
          ? `This certifies that [User Name] has successfully completed the 11-Step Swadhyay of Sakhi #${sakhi.number}.`
          : `यह प्रमाणित किया जाता है कि [User Name] ने साखी #${sakhi.number} का ११-चरणीय स्वाध्याय सफलतापूर्वक पूर्ण किया।`,
      highlightMoolSakhi: sakhiVerse,
      oneLineBlessing,
      footerBrand:
        language === 'pb'
          ? 'ਸਾਹੇਬ ਵਰਲਡ • ਪਾਵਨ ਸਵਾਧਿਆਇ ਮੰਚ'
          : language === 'en'
          ? 'Saheb World • Sacred Swadhyay Sanctuary'
          : 'साहेब वर्ल्ड • पावन स्वाध्याय मंच',
      bottomFooter: SACRED_BRANDING.footer[language] || SACRED_BRANDING.footer.hi,
    },
    isAiGenerated: false,
  };
}

const aiSwadhyayCache = new Map<string, SwadhyayAiResponsePayload>();

export async function fetchAiElevenStepSwadhyay(params: {
  sakhi: Sakhi;
  language: Language;
  seekerName?: string;
  isDailySakhi?: boolean;
  attempt?: number;
  forceRefresh?: boolean;
}): Promise<{ payload: SwadhyayAiResponsePayload; fromCache: boolean }> {
  const { sakhi, language, seekerName = 'श्रद्धालु साधक', isDailySakhi = false, attempt = 1, forceRefresh = false } =
    params;
  const cacheKey = `${sakhi.id || sakhi.number}::${language}::${isDailySakhi ? 'daily' : 'std'}::v2`;

  if (!forceRefresh && aiSwadhyayCache.has(cacheKey)) {
    const cached = aiSwadhyayCache.get(cacheKey)!;
    // Always re-shuffle quiz on every attempt via backend or local shuffler
    const reshuffledQuiz = await shuffleQuizViaBackend(cached.step5_quiz);
    return {
      payload: {
        ...cached,
        step5_quiz: reshuffledQuiz,
      },
      fromCache: true,
    };
  }

  const verse = sakhi.text?.[language] || sakhi.text?.hi || '';
  const bhavarth = sakhi.bhavarth?.[language] || sakhi.bhavarth?.hi || '';
  const categoryTitle = sakhi.categoryTitle?.[language] || sakhi.categoryTitle?.hi || '';

  const response = await fetch('/api/swadhyay-eleven-steps', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      sakhiNumber: sakhi.number,
      grantha: sakhi.grantha,
      categoryTitle,
      verse,
      bhavarth,
      wordMeanings: sakhi.wordMeanings?.[language] || sakhi.wordMeanings?.hi || [],
      contemplation: sakhi.contemplation?.[language] || sakhi.contemplation?.hi || '',
      contextNote: sakhi.contextNote?.[language] || sakhi.contextNote?.hi || '',
      practicalApplication: sakhi.practicalApplication?.[language] || sakhi.practicalApplication?.hi || '',
      language,
      seekerName,
      isDailySakhi,
      attempt,
    }),
  });

  if (!response.ok) {
    const errBody = await response.json().catch(() => ({}));
    throw new Error(errBody?.error || `HTTP ${response.status}`);
  }

  const json = await response.json();
  if (!json?.data) {
    throw new Error('Invalid response structure from AI Swadhyay endpoint.');
  }

  const normalizedServerQuestions: ElevenStepQuizQuestion[] = Array.isArray(json.data.step5_quiz)
    ? shuffleGeneratedQuiz<ElevenStepQuizQuestion>(
        json.data.step5_quiz
          .slice(0, 5)
          .map((q: any, idx: number): ElevenStepQuizQuestion =>
            normalizeElevenStepQuizQuestion(q, language, idx)
          )
      )
    : [];
  const payload = {
    ...(json.data as SwadhyayAiResponsePayload),
    step5_quiz: normalizedServerQuestions,
  };
  aiSwadhyayCache.set(cacheKey, payload);
  return { payload, fromCache: false };
}

export async function shuffleQuizViaBackend(
  questions: ElevenStepQuizQuestion[],
  language: Language = 'hi'
): Promise<ElevenStepQuizQuestion[]> {
  const normalizedInput = questions.map((q, idx) =>
    normalizeElevenStepQuizQuestion(q, language, idx)
  );
  try {
    const res = await fetch('/api/swadhyay-quiz-shuffle', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ questions: normalizedInput }),
    });
    if (res.ok) {
      const json = await res.json();
      if (Array.isArray(json?.questions) && json.questions.length > 0) {
        return json.questions.map((q: any, idx: number) =>
          normalizeElevenStepQuizQuestion(q, language, idx, normalizedInput[idx])
        );
      }
    }
  } catch {
    // Offline fallback still shuffles questions and A/B/C/D options randomly
  }
  return shuffleElevenStepQuiz(normalizedInput, language);
}

export function extractMultilingualWordsFromAi(
  entries: SwadhyayAiWordEntry[] | undefined
): Record<Language, WordMeaning[]> | null {
  if (!Array.isArray(entries) || entries.length === 0) return null;
  return {
    hi: entries.map((e) => ({ word: e.wordHi, meaning: e.meaningHi })),
    pb: entries.map((e) => ({ word: e.wordPb, meaning: e.meaningPb })),
    en: entries.map((e) => ({ word: e.wordEn, meaning: e.meaningEn })),
  };
}

export function mergeAiIntoElevenStepData(
  base: ElevenStepSwadhyayData,
  ai: SwadhyayAiResponsePayload,
  language: Language
): ElevenStepSwadhyayData {
  const hasBoilerplateConnection = (text: string) =>
    /के मुख्य भाव के अनुरूप ही|जिससे आज के स्वाध्याय का गूढ़ मर्म और अधिक स्पष्ट होता है|ਮੂਲ ਸਾਖੀ #\d+ ਨਾਲ ਸਬੰਧ:.*ਦੇ ਮੁੱਖ ਭਾਵ ਵਾਂਗ ਹੀ/i.test(
      text || ''
    );

  const validCrossRefs =
    Array.isArray(ai.step8_crossReferences) && ai.step8_crossReferences.length >= 2
      ? ai.step8_crossReferences.slice(0, 2).map((ref, idx) => ({
          ...ref,
          verse: formatCoupletString(ref.verse || '', language),
          context: enforceCollectivePronouns(ref.context || '', language),
          connection: hasBoilerplateConnection(ref.connection || '')
            ? base.step8_crossReferences.references[idx]?.connection ||
              enforceCollectivePronouns(ref.connection || '', language)
            : enforceCollectivePronouns(ref.connection || '', language),
        }))
      : base.step8_crossReferences.references.slice(0, 2);

  const mappedAiQuestions =
    Array.isArray(ai.step5_quiz) && ai.step5_quiz.length > 0
      ? ai.step5_quiz.slice(0, 5).map((q, idx) =>
          normalizeElevenStepQuizQuestion(
            q,
            language,
            idx,
            base.step5_quiz.questions[idx] || base.step5_quiz.questions[0]
          )
        )
      : [];
  const questionPool = [...mappedAiQuestions];
  for (const fallbackQ of base.step5_quiz.questions) {
    if (questionPool.length >= 5) break;
    const dup = questionPool.some(
      (q) =>
        q.id === fallbackQ.id ||
        (q.questionText || '').trim().toLowerCase() === (fallbackQ.questionText || '').trim().toLowerCase()
    );
    if (!dup) questionPool.push(fallbackQ);
  }
  const validQuestions = shuffleGeneratedQuiz(
    questionPool.length > 0 ? questionPool.slice(0, 5) : base.step5_quiz.questions.slice(0, 5)
  );

  const validBulletsRaw =
    Array.isArray(ai.step7_keyLearning) && ai.step7_keyLearning.length >= 4
      ? ai.step7_keyLearning.slice(0, 4).map((pt) =>
          enforceCollectivePronouns(pt.replace(/^\s*[\d१२३४੧੨੩੪]+[.)]?\s*/, ''), language)
        )
      : [];

  const dedupedAiBullets: string[] = [];
  for (const pt of validBulletsRaw) {
    if (pt && !dedupedAiBullets.some((e) => areTextsOverlapping(e, pt))) {
      dedupedAiBullets.push(pt);
    }
  }
  const validBullets =
    dedupedAiBullets.length >= 4
      ? dedupedAiBullets.map((clean, i) => {
          const prefix = language === 'pb' ? ['੧.', '੨.', '੩.', '੪.'][i] : language === 'en' ? `${i + 1}.` : ['१.', '२.', '३.', '४.'][i];
          return `${prefix} ${clean}`;
        })
      : base.step7_keyLearning.bulletPoints;

  const validContemplationRaw =
    Array.isArray(ai.step9_contemplation) && ai.step9_contemplation.length >= 3
      ? ai.step9_contemplation.slice(0, 3).map((q) => enforceCollectivePronouns(q, language))
      : [];

  const dedupedContemplation: string[] = [];
  for (const q of validContemplationRaw) {
    if (
      q &&
      !dedupedContemplation.some((e) => areTextsOverlapping(e, q)) &&
      !validBullets.some((b) => areTextsOverlapping(b, q))
    ) {
      dedupedContemplation.push(q);
    }
  }
  const validContemplation =
    dedupedContemplation.length >= 3 ? dedupedContemplation : base.step9_contemplation.questions;

  const validStages =
    Array.isArray(ai.step10_audioIntegration?.stages) && ai.step10_audioIntegration.stages.length >= 3
      ? ai.step10_audioIntegration.stages.slice(0, 3).map((s, idx) => ({
          stageNumber: s.stageNumber || idx + 1,
          title: s.title,
          instruction: enforceCollectivePronouns(s.instruction || '', language),
        }))
      : base.step10_audioIntegration.stages;

  const rawAiGuruVachan = enforceCollectivePronouns(ai.step11_blessingCertificate?.guruVachan || '', language);
  const rawAiSankalp = enforceCollectivePronouns(ai.step11_blessingCertificate?.samarpanSankalp || '', language);
  const resolvedGuruVachan = rawAiGuruVachan || base.step11_blessingCertificate.guruVachan;
  const resolvedSankalp =
    rawAiSankalp &&
    !areTextsOverlapping(rawAiSankalp, resolvedGuruVachan) &&
    !validBullets.some((b) => areTextsOverlapping(b, rawAiSankalp))
      ? rawAiSankalp
      : base.step11_blessingCertificate.samarpanSankalp;

  return {
    ...base,
    step5_quiz: {
      ...base.step5_quiz,
      subtitle:
        language === 'pb'
          ? `ਸਾਖੀ #${base.step5_quiz.subtitle.match(/#\d+/)?.[0]?.slice(1) || ''} ਦੇ ਸ਼ਬਦਾਂ ਤੇ ਮਰਮ 'ਤੇ ਆਧਾਰਿਤ ${validQuestions.length} ਪ੍ਰਸ਼ਨ`
          : language === 'en'
          ? `${validQuestions.length} randomized MCQs testing the exact words and teaching of Sakhi #${base.step5_quiz.subtitle.match(/#\d+/)?.[0]?.slice(1) || ''}`
          : `साखी #${base.step5_quiz.subtitle.match(/#\d+/)?.[0]?.slice(1) || ''} के शब्दों, प्रतीकों व संदेश पर आधारित ${validQuestions.length} विशेष प्रश्न`,
      questions: validQuestions,
    },
    step6_spiritualInsight: {
      ...base.step6_spiritualInsight,
      mysticalCoding: enforceCollectivePronouns(
        ai.step6_spiritualInsight?.mysticalCoding || base.step6_spiritualInsight.mysticalCoding,
        language
      ),
    },
    step7_keyLearning: {
      ...base.step7_keyLearning,
      bulletPoints: validBullets,
    },
    step8_crossReferences: {
      ...base.step8_crossReferences,
      references: validCrossRefs,
    },
    step9_contemplation: {
      ...base.step9_contemplation,
      questions: validContemplation,
    },
    step10_audioIntegration: {
      ...base.step10_audioIntegration,
      sadhanaMethodName: ai.step10_audioIntegration?.sadhanaMethodName || base.step10_audioIntegration.sadhanaMethodName,
      stages: validStages,
    },
    step11_blessingCertificate: {
      ...base.step11_blessingCertificate,
      blessingVerse: ai.step11_blessingCertificate?.blessingVerse || base.step11_blessingCertificate.blessingVerse,
      guruVachan: resolvedGuruVachan,
      samarpanSankalp: resolvedSankalp,
      oneLineBlessing: enforceCollectivePronouns(
        ai.step11_blessingCertificate?.oneLineBlessing ||
          ai.certificateData?.oneLineBlessing ||
          base.step11_blessingCertificate.oneLineBlessing,
        language
      ),
    },
    certificateData: ai.certificateData || base.certificateData,
    isAiGenerated: true,
  };
}
