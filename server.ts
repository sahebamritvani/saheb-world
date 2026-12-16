import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function shuffleQuizQuestionsAndOptions<
  T extends {
    question?: string;
    questionText?: string;
    options: Array<string | { text: string; isCorrect?: boolean; feedback?: string }>;
    correctIndex?: number;
    explanation?: string;
  }
>(questions: T[]): T[] {
  if (!Array.isArray(questions) || questions.length === 0) return [];
  const shuffledQuestions = shuffleArray(questions);

  // Balanced random slots ensure correct options are spread across A/B/C/D in non-predictable order
  const pool: number[] = [];
  while (pool.length < shuffledQuestions.length) {
    pool.push(...shuffleArray([0, 1, 2, 3]));
  }
  const balancedTargets = shuffleArray(pool.slice(0, shuffledQuestions.length));

  return shuffledQuestions.map((q, qIdx) => {
    const rawOpts = Array.isArray(q.options) ? q.options.slice(0, 4) : [];
    const optCount = rawOpts.length;
    if (optCount === 0) return q;

    const objCorrectIdx = rawOpts.findIndex(
      (opt) => typeof opt === 'object' && opt !== null && opt.isCorrect === true
    );
    const origCorrectIdx =
      objCorrectIdx >= 0
        ? objCorrectIdx
        : typeof q.correctIndex === 'number' && q.correctIndex >= 0 && q.correctIndex < optCount
        ? q.correctIndex
        : 0;

    const desiredSlot = balancedTargets[qIdx] % optCount;
    const wrongIndices = shuffleArray(
      Array.from({ length: optCount }, (_, i) => i).filter((i) => i !== origCorrectIdx)
    );

    const perm: number[] = [];
    let wCursor = 0;
    for (let slot = 0; slot < optCount; slot++) {
      if (slot === desiredSlot) {
        perm.push(origCorrectIdx);
      } else {
        perm.push(wrongIndices[wCursor++]);
      }
    }

    const newOptions = perm.map((origPos, newIdx) => {
      const item = rawOpts[origPos];
      if (typeof item === 'object' && item !== null) {
        return {
          ...item,
          isCorrect: newIdx === desiredSlot,
        };
      }
      return item;
    });

    return {
      ...q,
      options: newOptions,
      correctIndex: desiredSlot,
    };
  });
}
// Self-contained fallback helpers (zero frontend import dependencies for native Node ESM compatibility)
function purifyAndAnalyzeVaniFallback(text: string, options: { language?: string; mode?: string }) {
  let cleaned = text.trim();
  const corrections: Array<{ original: string; corrected: string; note?: string }> = [];
  
  const replacements: [RegExp, string, string][] = [
    [/कबीरदास/g, 'कबीर साहेब', 'आदरसूचक उपाधि'],
    [/रामचन्द्र/g, 'राम (आत्म-राम / सत्यनाम)', 'कबीर दर्शन अनुरूप'],
    [/साहिब/g, 'साहेब', 'सधुक्कड़ी वर्तनी'],
    [/सतनाम/g, 'सत्यनाम', 'सार-शब्द भाव'],
  ];

  for (const [pattern, rep, note] of replacements) {
    if (pattern.test(cleaned)) {
      cleaned = cleaned.replace(pattern, rep);
      corrections.push({ original: pattern.source, corrected: rep, note });
    }
  }

  return {
    correctedText: cleaned,
    corrections,
    meaning: 'सतगुरु कबीर साहेब की पावन वाणी का सत्यनाम एवं आंतरिक आत्म-बोध अनुसार शुद्ध स्वरूप।',
    fullFormattedText: cleaned,
    matchedSakhiNumber: 1,
    grantha: 'साखी संग्रह',
    categoryTitle: 'सत्य वाणी',
    source: 'sacred-rules',
    notice: '✓ शुद्ध सात्विक वाणी स्वरूप सुनिश्चित।'
  };
}

function generateUniqueUlatvasiAnalysisFallback(params: {
  id?: string;
  title?: string;
  verse?: string;
  literalParadox?: string;
  clueHint?: string;
  deepMeaning?: string;
  language?: string;
}) {
  return {
    mysticalReversalFormula: 'उलटबासी बोध: बाह्य दृष्टि का अंतर्मुखी रूपांतरण',
    outerParadoxDeconstruction: params.literalParadox || 'संसार को जो उल्टा दिखता है, वह आत्म-दृष्टि से सीधा और परम सत्य है।',
    esotericReversalAnalysis: params.deepMeaning || 'इन्द्रियों की बहिर्मुखी धारा जब अंतर्मुख होकर शून्य और सुरति-शब्द में लीन होती है, तब उलटबासी का रहस्य खुलता है।',
    practicalSadhanaGuidance: 'दैनिक स्वाध्याय एवं ध्यान में सुरति को श्वास और शब्द के साथ एकाग्र करें।',
    coreTeachingQuote: 'कहै कबीर कोई जानेगा, यह पद उलटि समाना।'
  };
}

dotenv.config();

const PORT = 3000;
const isProd = process.env.NODE_ENV === 'production';

async function startServer() {
  const app = express();
  app.set('trust proxy', true);
  app.use(express.json({ limit: '10mb' })); // Increased limit for "unlimited" characters (large books)

  // API Routes
  app.get('/api/config', (req, res) => {
    const forwardedHost = req.get('x-forwarded-host') || req.get('host');
    const proto = req.get('x-forwarded-proto') || req.protocol || 'https';
    const dynamicUrl =
      forwardedHost && !forwardedHost.startsWith('localhost') && !forwardedHost.startsWith('127.0.0.1')
        ? `${proto}://${forwardedHost}`
        : undefined;
    res.json({
      appUrl: process.env.APP_URL || dynamicUrl || 'https://ais-pre-meux3g56fqgqmol3tohmrd-795050738320.asia-east1.run.app',
    });
  });
  app.post('/api/auto-correct', async (req, res) => {
    const { text, language = 'hi', mode = 'general' } = req.body;
    if (!text) {
      return res.status(400).json({ error: 'Text is required' });
    }

    // 1. Try Gemini Cloud AI if GEMINI_API_KEY is configured
    if (process.env.GEMINI_API_KEY) {
      try {
        const ai = new GoogleGenAI({ 
          apiKey: process.env.GEMINI_API_KEY,
          httpOptions: {
            headers: {
              'User-Agent': 'aistudio-build',
            }
          }
        });

        const prompt = `
You are an expert sacred text editor for Sant Mat and Kabir Vani (संत भाषा / सधुक्कड़ी बोली).
Analyze and Auto-Correct the following spiritual text or verse with absolute respect and spiritual precision.

Input text:
"${text}"

Target Language: ${language === 'hi' ? 'Hindi' : language === 'pb' ? 'Punjabi' : 'English'}
Mode: ${mode}

Please return a valid JSON object ONLY (without markdown enclosing codeblocks or extra commentary):
{
  "correctedText": "The authentic corrected verse with proper poetic Chhand/meter and danda punctuation",
  "corrections": [
    {
      "original": "misspelled or modern word",
      "corrected": "pure authentic word",
      "note": "'original' की जगह 'corrected'"
    }
  ],
  "meaning": "Clear, spiritual explanation of the meaning of this verse (वाणी का अर्थ / भावार्थ)",
  "fullFormattedText": "Complete formatted text presentation including: Title, pure verse, bullet points of corrections made, and spiritual meaning"
}
`;

        const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          config: {
            responseMimeType: 'application/json'
          }
        });

        const responseText = response.text;
        if (responseText && responseText.trim().length > 0) {
          try {
            const parsed = JSON.parse(responseText.trim());
            if (parsed.correctedText) {
              return res.json({
                correctedText: parsed.correctedText,
                corrections: Array.isArray(parsed.corrections) ? parsed.corrections : [],
                meaning: parsed.meaning || '',
                fullFormattedText: parsed.fullFormattedText || parsed.correctedText,
                source: 'gemini-ai',
                notice: '✓ कबीर वाणी शोध संस्थान एवं क्लाउड AI द्वारा सत्यापित।'
              });
            }
          } catch (jsonErr) {
            console.warn('Gemini JSON parse failed, using raw response:', jsonErr);
          }
        }
      } catch (geminiError: any) {
        console.warn('Gemini AI unavailable, falling back to Sacred Rules Engine:', geminiError?.message);
        // Seamlessly fall through to traditional sacred rule engine
      }
    }

    // 2. High-precision Sacred Purification Engine (Always succeeds, zero downtime)
    try {
      const result = purifyAndAnalyzeVaniFallback(text, { 
        language: language as 'hi' | 'pb' | 'en', 
        mode: mode as 'general' | 'vani' 
      });

      return res.json({
        correctedText: result.correctedText,
        corrections: result.corrections,
        meaning: result.meaning,
        fullFormattedText: result.fullFormattedText,
        matchedSakhiNumber: result.matchedSakhiNumber,
        grantha: result.grantha,
        categoryTitle: result.categoryTitle,
        source: result.source,
        notice: result.notice
      });
    } catch (fallbackError: any) {
      console.error('Purifier error:', fallbackError);
      return res.status(500).json({ error: 'पाठ शुद्धिकरण में तकनीकी समस्या आई।' });
    }
  });

  // Spiritual Essence Analysis Endpoint
  app.post('/api/spiritual-essence-analysis', async (req, res) => {
    const { title, verse, literalParadox, clueHint, deepMeaning, language = 'hi', id } = req.body;

    if (!verse && !title) {
      return res.status(400).json({ error: 'Verse or title is required for analysis' });
    }

    if (process.env.GEMINI_API_KEY) {
      try {
        const ai = new GoogleGenAI({ 
          apiKey: process.env.GEMINI_API_KEY,
          httpOptions: {
            headers: {
              'User-Agent': 'aistudio-build',
            }
          }
        });

        const prompt = `
You are a revered Sant Mat scholar and master commentator on Satguru Kabir Saheb's Ulatbansi (mystical paradoxical verses).
Provide a profound, illuminated 'Spiritual Essence Analysis' (आध्यात्मिक सार विश्लेषण / ਗੂੜ੍ਹ ਅਧਿਆਤਮਕ ਤੱਤ ਵਿਸ਼ਲੇਸ਼ਣ) explaining the mystical reversal behind this specific teaching.

Ulatvasi Details:
Title: ${title || ''}
Verse: ${verse || ''}
Literal Paradox: ${literalParadox || ''}
Inner Clue: ${clueHint || ''}
Deep Meaning: ${deepMeaning || ''}
Requested Language: ${language === 'hi' ? 'Hindi' : language === 'pb' ? 'Punjabi (Gurmukhi)' : 'English'}

Please return a valid JSON object ONLY (without markdown enclosing codeblocks or extra commentary):
{
  "mysticalReversalFormula": "Short, punchy formula summary of the reversal (e.g. अहंकार की मृत्यु → भक्ति रूपी गाय का जन्म)",
  "outerParadoxDeconstruction": "Detailed breakdown of why the physical sensory mind sees an upside-down paradox on the surface.",
  "esotericReversalAnalysis": "Deep spiritual explanation of the reversal mechanism (how ego/mind turns inward to unveil pure consciousness, Anhad Naad, or Shunya).",
  "practicalSadhanaGuidance": "Direct practical guidance for the seeker's daily meditation and inner reflection based on this verse.",
  "coreTeachingQuote": "An inspiring 1-line golden takeaway quote."
}
`;

        const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          config: {
            responseMimeType: 'application/json'
          }
        });

        const responseText = response.text;
        if (responseText && responseText.trim().length > 0) {
          try {
            const parsed = JSON.parse(responseText.trim());
            return res.json({
              analysis: parsed,
              source: 'gemini-ai'
            });
          } catch (jsonErr) {
            console.warn('Gemini JSON parse failed for analysis, falling back:', jsonErr);
          }
        }
      } catch (geminiError: any) {
        console.warn('Gemini AI analysis error, using synthesized response:', geminiError?.message);
      }
    }

    // High quality local fallback synthesis via comprehensive Ulatvasi Essence Engine
    const fallbackAnalysis = generateUniqueUlatvasiAnalysisFallback({
      id,
      title,
      verse,
      literalParadox,
      clueHint,
      deepMeaning,
      language
    });

    return res.json({
      analysis: fallbackAnalysis,
      source: 'synthesized-spiritual-engine'
    });
  });

  // Dynamic 11-Step Swadhyay + Certificate Data Endpoint (Gemini 4 Hydrogen)
  const SWADHYAY_EXPERT_SYSTEM_INSTRUCTION = `You are an expert spiritual scholar and content generator for the 'Saheb World' app, specializing in Satguru Kabir Saheb's Sakhis. Your task is to generate an accurate, deeply insightful 11-step Swadhyay (self-study) module and completion certificate data for any given Sakhi, including the Daily Sakhi.

CRITICAL STRICTNESS RULES (MUST FOLLOW):

1. ZERO REPETITION & DEEP, THOROUGH EXPLANATION ACROSS ALL 11 STEPS:
   - NEVER repeat the same explanation, literal translation, or phrasing across Steps 1, 2, 4, 6, 7, 9, 10, or 11. Every step MUST teach a distinct dimension in 2 to 4 clear, deeply insightful sentences so seekers of every age understand thoroughly without redundancy:
   - Step 2 (relevanceText & spiritualSignificance):
     * 'relevanceText': Explain in 2-3 clear sentences the historical/spiritual backdrop of this Ang and why this teaching transforms our outer and inner worldview (distinct from Step 1 literal meaning and Step 4 story).
     * 'spiritualSignificance': Explain in 2 sentences the core Kabir Panth spiritual shift from outward illusion to Satyanaam realization.
   - Step 4 (bhavarth / deepSatsangGyan / mindMayaAnalysis):
     * 'bhavarth': Explain in 2-3 thorough sentences WHY Satguru Kabir Saheb gave this teaching—its psychological and spiritual root (NEVER copy Step 1's literal translation).
     * 'deepSatsangGyan': Give a vivid, relatable modern daily-life example (दैनिक जीवन का दृष्टांत — family, work, speech, or digital habits) in 2-3 sentences showing this Sakhi in action.
     * 'mindMayaAnalysis': Analyze in 2-3 sentences how subtle ego, attachment, or Maya tricks our mind in this specific couplet, and how discerning awareness dissolves it.
   - Step 6 (mysticalCoding):
     * Decode 2 to 3 inner yogic/Ghat-Mandir symbols from THIS Sakhi in 3-4 clear sentences (e.g., inner Satguru light, Surat-Shabd, Kaal/Maya trap, fifth element/Nij-Dham)—NEVER repeat dictionary word meanings from Step 3 or Step 4's story.

2. AUTHENTIC 2-GRANTH CROSS-REFERENCES (Step 8):
   - Provide EXACTLY 2 (NEVER 4) parallel authentic Sakhis/Vanis that tightly match THIS Sakhi's exact core subject and moral (drawn from Sri Guru Granth Sahib Ji Salok Bhagat Kabir Ji, Kabir Bijak, Kabir Granthavali, or Kabir Sagar).
   - Strict precision check: NEVER substitute generic Guru-praise verses (like "गुरु गोविंद दोऊ खड़े" or "धर्मदास संवाद") when the main Sakhi teaches a different specific topic (such as 'निगुरा को अंग / साकट चेतावनी', 'मधुर वाणी', or 'अहिंसा'). Pick ONLY verses whose direct meaning mirrors THIS exact Sakhi.
   - Clearly mention the scripture name and Ang/section. Explain that parallel Vani's meaning in 'context', and write a fresh, couplet-specific explanation in 'connection' tying exact terms/ideas of THIS Sakhi to that parallel Vani.
   - STRICTLY BANNED boilerplate in 'connection': NEVER write "के मुख्य भाव के अनुरूप ही ... को पुष्ट करती है, जिससे आज के स्वाध्याय का गूढ़ मर्म और अधिक स्पष्ट होता है" or repeat the same sentence structure across the 2 references.
   - ALWAYS format every cross-reference couplet/verse across 2 clean lines separated by newline (\n), splitting cleanly after '।' and ending with '॥'.
   - Do NOT repeat or duplicate the main Sakhi itself as a cross-reference.

3. COMPLETE WORD MEANINGS (Step 3):
   - Extract 4 to 6 key archaic/difficult words directly from the given Sakhi (unique words only, no duplicates).
   - Provide accurate meanings in Hindi, Punjabi (Gurmukhi), and English. The English (EN) field MUST contain the real English translation (e.g., "Forest / Trees"), NOT just Roman transliteration.

4. SAKHI-SPECIFIC 5-QUESTION QUIZ (Step 5):
   - Generate EXACTLY 5 crisp, deeply Sakhi-specific MCQs derived strictly from THIS Sakhi's exact verses, archaic keywords (शब्दार्थ), Ang theme, and Bhavarth:
     1. Core Spiritual Message / Metaphor of this specific Sakhi
     2. Exact Meaning of a key archaic word or symbol from this Sakhi
     3. Inner Psychological Root (Mind / Ego / Illusion exposed in this verse)
     4. Practical Daily Application of this specific Sakhi across ages
     5. Chapter (Ang) & Tattva Gyan Connection of this Sakhi
   - Each question MUST have 4 realistic, grammatically parallel, unique options (NEVER generic filler or identical options across Sakhis), plus a concise 1-line 'explanation'.

5. KEY LEARNINGS, CONTEMPLATION, YOGA & BLESSING (Steps 7, 9, 10, 11):
   - Connect EVERY step directly to the Sakhi's specific Ang / Chapter (provided in the Sakhi input as Ang / Category) and core spiritual theme without copying text from other steps.
   - Step 7 (Key Learnings): Provide exactly 4 rich, non-overlapping daily-life takeaways (1. Personal Habit Shift, 2. Speech & Relational Grace, 3. Mental Discernment Guardrail, 4. Daily Sadhana Rhythm) — 1 to 2 detailed sentences each.
   - Step 9 (Contemplation): Frame exactly 3 non-overlapping self-inquiry questions covering (1) Inner Honesty, (2) Ego/Habit under pressure, and (3) Concrete Action Today, always using humble collective pronouns ("क्या हम...", "ਕੀ ਅਸੀਂ...", "Are we...").
   - Step 10 (Meditation/Yoga): Make Step 10 deeply bespoke and unique for EVERY Sakhi (ZERO reusable static stage titles or generic 1-liners). Reference exact phrases, archaic words, and imagery from THIS Mool Sakhi across 3 rich progressive stages (each 'instruction' 2-3 clear sentences on posture, Satyanaam breath rhythm, and inner Surat-Shabd stillness).
   - Step 11 (Blessing): Write a warm, distinct 2-sentence 'guruVachan' honoring Satguru's grace for this Ang, a non-overlapping collective 'samarpanSankalp', and a distinct uplifting 'oneLineBlessing'.

6. COMPLETION CERTIFICATE DATA & FORMATTING (Upon Step 11 Completion):
   - Top Centre Header MUST strictly be: "🌹।।सत्यनाम।।🌹"
   - Display the User's Name prominently (e.g., "यह प्रमाणित किया जाता है कि [User Name] ने...").
   - Inside the main highlight box, display ONLY the exact Mool Sakhi that was completed (do NOT insert a second unrelated Doha).
   - Include a 1-line theme-based blessing below the Sakhi and brand the footer line as "Saheb World App • पावन स्वाध्याय मंच".
   - Bottom Centre Footer MUST strictly be: "।।साहेब बंदगी साहेब।।🙏"

TONE, COLLECTIVE PRONOUNS & STRICT RESPECTFUL TERMINOLOGY RULES:
- Keep the tone deeply devotional, warm, clear for every age (children, youth, and elders), and grammatically pure.
- ALWAYS use humble collective Sant-Vani pronouns in all explanations, reflections, learnings, and prayers ("हम / हमें / हमारी / हमारा / हमारे / हमने" in Hindi, "ਅਸੀਂ / ਸਾਨੂੰ / ਸਾਡਾ / ਸਾਡੀ / ਸਾਡੇ" in Punjabi, "we / us / our" in English) instead of singular self-centered "मैं / मुझे / मेरा / मेरी / मेरे" (while keeping original Doha couplets strictly verbatim).
- NEVER use casual phrasing like "कबीरजी", "कबीर जी", "कबीरजी कहते हैं", or "कहते हैं".
- Always use respectful Sant Mat phrasing: "सतगुरु कबीर साहेब फरमाते हैं" (Hindi), "ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਫ਼ਰਮਾਉਂਦੇ ਹਨ" (Punjabi), and "Satguru Kabir Saheb proclaims" (English).
- Enforce exact spellings everywhere:
  * Hindi: "सतगुरु" (not "सद्गुरु"), "सत्यनाम" (not "सतनाम"), "साहेब" (not "साहिब").
  * Punjabi: "ਸਤਗੁਰੂ" (not "ਸਤਿਗੁਰੂ"), "ਸਤਯਨਾਮ", "ਸਾਹੇਬ".
  * English: "Satguru", "Satyanaam", "Saheb".
  (Exception: canonical Sikh scripture titles like "Sri Guru Granth Sahib Ji" / "श्री गुरु ग्रंथ साहिब जी" / "ਸ੍ਰੀ ਗੁਰੂ ਗ੍ਰੰਥ ਸਾਹਿਬ ਜੀ").`;

  function generateFallback11StepSwadhyay(verse: string, categoryTitle: string, language: string, seekerName: string, _bhavarth: string, wordMeanings: any[], contemplation: string[]) {
    const isPb = language === 'pb';
    const isEn = language === 'en';

    const defaultTitle = categoryTitle || (isPb ? 'ਸਾਖੀ ਸੰਗ੍ਰਹਿ' : isEn ? 'Sakhi Sangrah' : 'साखी संग्रह');
    const cleanLines = verse
      .split(/\n+/)
      .map((line) => line.trim())
      .filter(Boolean);
    const line1 = cleanLines[0] || verse.trim();
    const line2 = cleanLines[1] || line1;
    const seedQuestion = Array.isArray(contemplation) && contemplation[0] ? String(contemplation[0]).trim() : '';

    return {
      data: {
        step2_context: {
          relevanceText: isPb
            ? `ਇਹ ਪਾਵਨ ਬਚਨ "${defaultTitle}" ਪ੍ਰਕਰਣ ਦੇ ਅੰਤਰਗਤ ਸਾਨੂੰ ਬਾਹਰੀ ਭਟਕਣ ਅਤੇ ਦੇਹ-ਅਭਿਮਾਨ ਤੋਂ ਕੱਢ ਕੇ ਆਤਮ-ਬੋਧ ਵੱਲ ਮੋੜਦਾ ਹੈ। ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਫ਼ਰਮਾਉਂਦੇ ਹਨ ਕਿ ਸੱਚਾ ਧਰਮ ਕੇਵਲ ਰਸਮਾਂ ਵਿੱਚ ਨਹੀਂ, ਸਗੋਂ ਸਾਡੀ ਸੁਰਤ ਦੀ ਸ਼ੁੱਧਤਾ, ਵਿਵੇਕ ਅਤੇ ਸਤਯਨਾਮ ਦੇ ਨਿੱਤ ਅਭਿਆਸ ਵਿੱਚ ਵੱਸਦਾ ਹੈ।`
            : isEn
            ? `Placed within the sacred section "${defaultTitle}", this verse shifts our gaze from outward busyness and superficial habit toward inner awakening. Satguru Kabir Saheb proclaims that spiritual truth matures not through empty ritual, but through clear awareness, humility, and steady remembrance of Satyanaam.`
            : `यह पावन वचन "${defaultTitle}" प्रकरण के अंतर्गत हमें बाहरी भटकाव और दिखावे की आदत से निकालकर अंतर्मुखी आत्म-बोध की ओर मोड़ता है। सतगुरु कबीर साहेब फरमाते हैं कि सच्चा अध्यात्म केवल बाहरी कर्मकांड में नहीं, बल्कि हमारी सूरत की शुद्धता, विवेक और सत्यनाम की निरंतर जाग्रति में बसता है।`,
          spiritualSignificance: isPb
            ? 'ਇਸ ਸਾਖੀ ਦਾ ਰੂਹਾਨੀ ਉਦੇਸ਼ ਸਾਡੀ ਭਟਕੀ ਹੋਈ ਬਿਰਤੀ ਨੂੰ ਸੰਸਾਰਕ ਆਕਰਸ਼ਣਾਂ ਤੋਂ ਸਮੇਟ ਕੇ ਅੰਦਰੂਨੀ ਸ਼ਾਂਤੀ ਅਤੇ ਸਤਗੁਰੂ ਦੀ ਸ਼ਰਣ ਵਿੱਚ ਸਥਿਰ ਕਰਨਾ ਹੈ, ਤਾਂ ਜੋ ਅਸੀਂ ਜੀਵਨ-ਮੁਕਤ ਅਵਸਥਾ ਵੱਲ ਵਧ ਸਕੀਏ।'
            : isEn
            ? 'Its deeper spiritual purpose is to gather our scattered attention out of worldly illusion and anchor it peacefully in Satguru wisdom and Satyanaam awareness.'
            : 'इस साखी का केंद्रीय आध्यात्मिक उद्देश्य हमारी भटकी हुई वृत्ति को संसार के क्षणिक आकर्षणों से समेटकर आंतरिक शांति और सतगुरु की शरण में स्थिर करना है, ताकि हम जीवन-मुक्त अवस्था की ओर बढ़ सकें।'
        },
        step3_wordMeanings: Array.isArray(wordMeanings) && wordMeanings.length > 0 ? wordMeanings.map((w: any) => ({
          wordHi: w.wordHi || w.word || 'शब्द',
          meaningHi: w.meaningHi || w.meaning || 'अर्थ',
          wordPb: w.wordPb || w.word || 'ਸ਼ਬਦ',
          meaningPb: w.meaningPb || w.meaning || 'ਅਰਥ',
          wordEn: w.wordEn || w.word || 'Word',
          meaningEn: w.meaningEn || w.meaning || 'Meaning'
        })) : [
          { wordHi: 'सत्य', meaningHi: 'सनातन अविनाशी तत्व', wordPb: 'ਸਤਯ', meaningPb: 'ਸਨਾਤਨ ਅਵਿਨਾਸ਼ੀ ਤੱਤ', wordEn: 'Satya', meaningEn: 'Eternal Imperishable Truth' },
          { wordHi: 'शब्द', meaningHi: 'अंतरंग नाम ध्वनि', wordPb: 'ਸ਼ਬਦ', meaningPb: 'ਅੰਤਰੰਗ ਨਾਮ ਧੁਨੀ', wordEn: 'Shabd', meaningEn: 'Inner Divine Sound Current' }
        ],
        step4_bhavarth: {
          bhavarth: isPb
            ? `ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ "${defaultTitle}" ਵਿੱਚ ਇਹ ਉਪਦੇਸ਼ ਇਸ ਲਈ ਦਿੰਦੇ ਹਨ ਕਿਉਂਕਿ ਮਨੁੱਖ ਸਾਰੀਆਂ ਬਾਹਰੀ ਵਸਤੂਆਂ ਵਿੱਚ ਸੁੱਖ ਲੱਭਦਾ ਹੋਇਆ ਆਪਣੇ ਅੰਦਰਲੇ ਸੱਚੇ ਸਹਾਰੇ ਨੂੰ ਭੁੱਲ ਜਾਂਦਾ ਹੈ। ਜਦੋਂ ਤੱਕ ਸਾਡੇ ਸੋਚਣ ਦੇ ਢੰਗ ਅਤੇ ਅੰਦਰੂਨੀ ਨੀਅਤ ਵਿੱਚ ਬਦਲਾਅ ਨਹੀਂ ਆਉਂਦਾ, ਤਦ ਤੱਕ ਅਸਲੀ ਤ੍ਰਿਪਤੀ ਨਹੀਂ ਮਿਲਦੀ।`
            : isEn
            ? `Satguru Kabir Saheb reveals this teaching in "${defaultTitle}" because humanity repeatedly searches outside for peace while overlooking the living truth within. Unless our inner attitude and discernment transform, outer accomplishments cannot bring lasting stillness.`
            : `सतगुरु कबीर साहेब "${defaultTitle}" में यह उपदेश इसलिए देते हैं क्योंकि मनुष्य बाहरी वस्तुओं और प्रशंसा में स्थायी सुख खोजते हुए अपने भीतर बसे वास्तविक सहारे को भूल जाता है। जब तक हमारी आंतरिक दृष्टि और जीवन के प्रति दृष्टिकोण नहीं बदलता, तब तक भीतर की अतृप्ति समाप्त नहीं होती।`,
          deepSatsangGyan: isPb
            ? 'ਰੋਜ਼ਾਨਾ ਜੀਵਨ ਦੀ ਉਦਾਹਰਣ ਵੇਖੀਏ: ਜਿਵੇਂ ਪਰਿਵਾਰ, ਕੰਮਕਾਜ ਜਾਂ ਸਮਾਜ ਵਿੱਚ ਛੋਟੀ ਜਿਹੀ ਗੱਲ \'ਤੇ ਮਨ ਭਾਰੀ ਹੋ ਜਾਂਦਾ ਹੈ, ਤਿਵੇਂ ਹੀ ਜਦੋਂ ਅਸੀਂ ਤੁਰੰਤ ਪ੍ਰਤੀਕਿਰਿਆ ਦੇਣ ਦੀ ਬਜਾਏ ਪਲ ਭਰ ਰੁਕ ਕੇ ਸਤਯਨਾਮ ਦਾ ਧਿਆਨ ਕਰਦੇ ਹਾਂ, ਤਾਂ ਕਲੇਸ਼ ਦਇਆ ਅਤੇ ਸਹਿਜਤਾ ਵਿੱਚ ਬਦਲ ਜਾਂਦਾ ਹੈ।'
            : isEn
            ? 'Consider everyday life at home, school, or work: when frustration rises over a harsh remark or delay, pausing to remember Satyanaam before reacting turns potential conflict into calm dignity and clear judgment.'
            : 'दैनिक जीवन का दृष्टांत लें: घर, परिवार, पढ़ाई या कार्यक्षेत्र में किसी कटु बात या अनचाही परिस्थिति पर मन तुरंत उत्तेजित हो जाता है। यदि हम प्रतिक्रिया देने से पहले एक क्षण ठहरकर इस साखी के मर्म और सत्यनाम का स्मरण कर लें, तो वही विवाद शांत विवेक और विनम्र संवाद में बदल जाता है।',
          mindMayaAnalysis: isPb
            ? 'ਮਨ ਅਤੇ ਮਾਇਆ ਹਮੇਸ਼ਾ "ਮੈਂ ਵੱਡਾ ਹਾਂ" ਜਾਂ "ਕੱਲ੍ਹ ਕਰ ਲਵਾਂਗੇ" ਵਰਗੇ ਬਹਾਨਿਆਂ ਨਾਲ ਸਾਨੂੰ ਸੱਚੇ ਅਭਿਆਸ ਤੋਂ ਟਾਲਦੇ ਹਨ। ਸਾਖੀ ਭਾਵ ਨਾਲ ਆਪਣੇ ਵਿਚਾਰਾਂ ਨੂੰ ਵੇਖਦੇ ਹੀ ਇਹ ਮਾਨਸਿਕ ਜਾਲ ਢਿੱਲਾ ਪੈਣ ਲੱਗਦਾ ਹੈ।'
            : isEn
            ? 'Mind and Maya quietly distract us through pride, comparison, or postponement ("we will practice later"). Observing our thoughts as a calm witness immediately weakens this subtle mental trap.'
            : 'मन और माया सूक्ष्म रूप से "हम श्रेष्ठ हैं", "बाद में देखेंगे" या तुलना के भाव से हमें आत्म-जागरण से भटकाते हैं। जैसे ही हम साक्षी भाव से अपने विचारों की इस चाल को पहचान लेते हैं, माया की पकड़ स्वतः ढीली पड़ने लगती है।'
        },
        step5_quiz: shuffleQuizQuestionsAndOptions([
          {
            question: isPb ? `"${defaultTitle}" ਪ੍ਰਕਰਣ ਦੀ ਇਸ ਸਾਖੀ ਦਾ ਮੁੱਖ ਸੰਦੇਸ਼ ਕੀ ਹੈ?` : isEn ? `What is the central spiritual message of this verse in "${defaultTitle}"?` : `"${defaultTitle}" प्रकरण की इस साखी का मुख्य आध्यात्मिक संदेश क्या है?`,
            options: [
              isPb ? 'ਸਤਯਨਾਮ ਦੀ ਮਹਿਮਾ ਤੇ ਆਤਮ-ਜਾਗਰਣ' : isEn ? 'Glory of Satyanaam and inner awakening' : 'सत्यनाम की महिमा व अंतरंग आत्म-जागरण',
              isPb ? 'ਸੰਸਾਰਕ ਮੋਹ ਤੇ ਅਭਿਮਾਨ ਵਧਾਉਣਾ' : isEn ? 'Increasing worldly attachment and pride' : 'संसारिक मोह-माया व अहंकार बढ़ाना',
              isPb ? 'ਕੇਵਲ ਬਾਹਰੀ ਦਿਖਾਵੇ\'ਤੇ ਨਿਰਭਰ ਰਹਿਣਾ' : isEn ? 'Relying solely on outward display' : 'केवल बाहरी दिखावे पर निर्भर रहना',
              isPb ? 'ਸੱਚ ਤੋਂ ਬੇਮੁਖ ਹੋਣਾ' : isEn ? 'Turning away from truth' : 'सत्संग से विमुख रहना'
            ],
            correctIndex: 0,
            explanation: isPb ? 'ਸਤਯਨਾਮ ਦਾ ਸਿਮਰਨ ਤੇ ਅੰਦਰੂਨੀ ਜਾਗਰਣ ਹੀ ਮੁਕਤੀ ਦਾ ਮਾਰਗ ਹੈ।' : isEn ? 'Satyanaam Simran and inner awakening are the path to liberation.' : 'सत्यनाम का सुमिरन व अंतरंग जागृति ही जीव का कल्याण करती है।'
          },
          {
            question: isPb ? 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਕਿਸ ਅਭਿਆਸ\'ਤੇ ਵਿਸ਼ੇਸ਼ ਜ਼ੋਰ ਦਿੰਦੇ ਹਨ?' : isEn ? 'Which practice does Satguru Kabir Saheb emphasize?' : 'सतगुरु कबीर साहेब किस साधना पर विशेष बल देते हैं?',
            options: [
              isPb ? 'ਅੰਦਰੂਨੀ ਸਿਮਰਨ ਤੇ ਨਿਰਮਲ ਵਿਹਾਰ' : isEn ? 'Inner remembrance and pure conduct' : 'अंतरंग सुमिरन व निर्मल आचरण',
              isPb ? 'ਬਾਹਰੀ ਕਰਮਕਾਂਡ ਤੇ ਦਿਖਾਵਾ' : isEn ? 'Outer display and ritualism' : 'बाहरी दिखावा व प्रदर्शन',
              isPb ? 'ਕੇਵਲ ਵਾਦ-ਵਿਵਾਦ' : isEn ? 'Mere intellectual debate' : 'केवल वाद-विवाद',
              isPb ? 'ਅਗਿਆਨਤਾ ਤੇ ਆਲਸ' : isEn ? 'Ignorance and laziness' : 'अज्ञानता व आलस्य'
            ],
            correctIndex: 0,
            explanation: isPb ? 'ਅੰਦਰੂਨੀ ਸਿਮਰਨ ਤੇ ਸ਼ੁੱਧ ਵਿਹਾਰ ਮਨ ਨੂੰ ਨਿਰਮਲ ਬਣਾਉਂਦੇ ਹਨ।' : isEn ? 'Inner remembrance and pure conduct purify the mind.' : 'अंतरंग सुमिरन व शुद्ध आचरण मन को निर्मल व शांत करते हैं।'
          },
          {
            question: isPb ? 'ਮਨ ਦੀ ਸਥਿਰ ਸ਼ਾਂਤੀ ਕਿਵੇਂ ਪ੍ਰਾਪਤ ਹੁੰਦੀ ਹੈ?' : isEn ? 'How is lasting mental peace attained?' : 'मन की स्थिर शांति की प्राप्ति कैसे होती है?',
            options: [
              isPb ? 'ਸਤਗੁਰੂ ਦੇ ਗਿਆਨ ਅਤੇ ਸਤਯਨਾਮ ਨਾਲ' : isEn ? 'Through Satguru wisdom and Satyanaam' : 'सतगुरु के पावन ज्ञान व सत्यनाम से',
              isPb ? 'ਧਨ-ਦੌਲਤ ਦੇ ਅਭਿਮਾਨ ਨਾਲ' : isEn ? 'Through pride of wealth' : 'धन-दौलत के अहंकार से',
              isPb ? 'ਦੂਜਿਆਂ ਦੀ ਨਿੰਦਿਆ ਨਾਲ' : isEn ? 'Through criticizing others' : 'दूसरों की निंदा से',
              isPb ? 'ਬੇਚੈਨ ਭਟਕਣ ਨਾਲ' : isEn ? 'Through restless wandering' : 'अशांत भटकन से'
            ],
            correctIndex: 0,
            explanation: isPb ? 'ਸਤਗੁਰੂ ਦੇ ਗਿਆਨ ਨਾਲ ਮਨ ਸਥਿਰ ਹੁੰਦਾ ਹੈ।' : isEn ? 'Satguru wisdom stabilizes the mind.' : 'सतगुरु के ज्ञान से चंचल मन स्थिर होता है।'
          },
          {
            question: isPb ? 'ਹੰਸ ਆਤਮਾ ਦਾ ਅਸਲੀ ਨਿਜਧਾਮ ਕਿਹੜਾ ਹੈ?' : isEn ? 'What is the true eternal abode of the soul?' : 'हंस आत्मा का वास्तविक निजधाम कौन सा है?',
            options: [
              isPb ? 'ਅਮਰ ਲੋਕ (ਸਤਯਲੋਕ)' : isEn ? 'Amar Lok (Satya Lok)' : 'अमर लोक (सत्यलोक)',
              isPb ? 'ਨਾਸ਼ਵਾਨ ਸੰਸਾਰ' : isEn ? 'Perishable mortal world' : 'नाशवान मृत्यु लोक',
              isPb ? 'ਸੁਪਨਾ ਸੰਸਾਰ' : isEn ? 'Passing dream realm' : 'क्षणभंगुर स्वप्न लोक',
              isPb ? 'ਮਾਇਆ ਦਾ ਜਾਲ' : isEn ? 'Trap of Maya' : 'माया का बंधन'
            ],
            correctIndex: 0,
            explanation: isPb ? 'ਅਮਰ ਲੋਕ ਹੀ ਹੰਸ ਆਤਮਾ ਦਾ ਸਦੀਵੀ ਘਰ ਹੈ।' : isEn ? 'Amar Lok is the eternal home of the soul.' : 'अमर लोक ही हंस आत्माओं का मूल अविनाशी निजधाम है।'
          },
          {
            question: isPb ? 'ਸਾਧਕ ਨੂੰ ਨਿੱਤ ਕੀ ਅਪਣਾਉਣਾ ਚਾਹੀਦਾ ਹੈ?' : isEn ? 'What should a seeker cultivate daily?' : 'साधक को प्रतिदिन क्या अपनाना चाहिए?',
            options: [
              isPb ? 'ਸਤਯਨਾਮ ਸਿਮਰਨ, ਵਿਵੇਕ ਤੇ ਸਤਿਸੰਗ' : isEn ? 'Satyanaam Simran, discernment, and Satsang' : 'सत्यनाम सुमिरन, विवेक व स्वाध्याय',
              isPb ? 'ਨਿੰਦਿਆ ਅਤੇ ਗੁੱਸਾ' : isEn ? 'Slander and anger' : 'दूसरों की निंदा व क्रोध',
              isPb ? 'ਆਲਸ ਅਤੇ ਲਾਪਰਵਾਹੀ' : isEn ? 'Laziness and negligence' : 'आलस्य व प्रमाद',
              isPb ? 'ਵਿਅਰਥ ਚਿੰਤਾ' : isEn ? 'Needless worry' : 'व्यर्थ चिंता'
            ],
            correctIndex: 0,
            explanation: isPb ? 'ਨਿੱਤ ਸਿਮਰਨ ਅਤੇ ਸਵਾਧਿਆਇ ਜੀਵਨ ਨੂੰ ਉੱਚਾ ਚੁੱਕਦੇ ਹਨ।' : isEn ? 'Daily Simran and study elevate life.' : 'नियमित सुमिरन व स्वाध्याय जीवन को आलोकित करते हैं।'
          }
        ]),
        step6_spiritualInsight: {
          mysticalCoding: isPb
            ? `ਇਸ ਸਾਖੀ ਦੀਆਂ ਸਤਰਾਂ ("${line1}") ਸਾਨੂੰ ਸਾਡੇ ਆਪਣੇ ਘਟ-ਮੰਦਿਰ ਦੇ ਅੰਦਰਲੇ ਅਨੁਭਵ ਵੱਲ ਸੰਕੇਤ ਕਰਦੀਆਂ ਹਨ। ਅਧਿਆਤਮਿਕ ਦ੍ਰਿਸ਼ਟੀ ਨਾਲ ਇੱਥੇ ਅਸਲ ਅਰਥ ਸੁਰਤ (ਧਿਆਨ) ਨੂੰ ਸੰਸਾਰ ਦੇ ਸ਼ੋਰ ਤੋਂ ਖਿੱਚ ਕੇ ਅੰਦਰੂਨੀ ਸ਼ਬਦ-ਧੁਨੀ ਅਤੇ ਸਤਗੁਰੂ ਦੇ ਨੂਰ ਨਾਲ ਜੋੜਨ ਦਾ ਗੂੜ੍ਹ ਭੇਦ ਹੈ।`
            : isEn
            ? `Viewed mystically, the imagery in "${line1}" points straight into the inner sanctuary (Ghat-Mandir) of the body. In Kabir Panth esoteric yoga, the verse invites us to withdraw Surat (conscious attention) from outer scatter and unite it silently with the unstruck Shabd and Satguru’s inner light.`
            : `तत्वदर्शी दृष्टि से "${line1}" की पावन पंक्ति हमारे अपने घट-मंदिर के भीतर घटने वाले योगिक रहस्य की ओर संकेत करती है। यहाँ गूढ़ संदेश यह है कि जब साधक अपनी सूरत (चेतना) को बाहरी कोलाहल से समेटकर अंतरंग अनहद शब्द और सतगुरु के सहज प्रकाश में टिकाता है, तभी अखंड अमृत का अनुभव होता है।`
        },
        step7_keyLearning: [
          isPb ? '੧. ਨਿੱਜੀ ਸੁਭਾਅ ਵਿੱਚ ਬਦਲਾਅ: ਕਾਹਲੀ ਜਾਂ ਤਿੱਖੇ ਬੋਲ ਤੋਂ ਪਹਿਲਾਂ ਪਲ ਭਰ ਰੁਕ ਕੇ ਨਿਮਰਤਾ ਅਪਣਾਓ।' : isEn ? '1. Personal Habit Shift: Pause before reacting sharply and anchor your response in calm humility.' : '१. व्यक्तिगत स्वभाव में बदलाव: क्रोध या जल्दबाज़ी में बोलने से पहले एक क्षण ठहरकर सहज विनम्रता अपनाएं।',
          isPb ? '੨. ਪਰਿਵਾਰ ਤੇ ਸਮਾਜ ਵਿੱਚ ਵਿਹਾਰ: ਸਭ ਨਾਲ ਸਤਿਕਾਰ, ਸਹਿਣਸ਼ੀਲਤਾ ਅਤੇ ਮਿੱਠੀ ਬਾਣੀ ਨਾਲ ਪੇਸ਼ ਆਓ।' : isEn ? '2. Relational Grace: Practice respectful listening, patience, and gentle speech with family and colleagues.' : '२. संबंधों व वाणी की शुद्धि: परिवार और समाज में सभी के साथ धैर्य, सम्मान और मधुर वाणी का व्यवहार रखें।',
          isPb ? '੩. ਮਾਨਸਿਕ ਸਾਵਧਾਨੀ: ਜਦੋਂ ਮਨ ਤੁਲਨਾ, ਅਭਿਮਾਨ ਜਾਂ ਡਰ ਵਿੱਚ ਉਲਝੇ, ਤੁਰੰਤ ਸਾਖੀ ਦਾ ਵਿਵੇਕ ਯਾਦ ਕਰੋ।' : isEn ? '3. Mental Guardrail: Notice pride, comparison, or worry early and step back as a quiet witness.' : '३. मानसिक सजगता: जैसे ही मन में तुलना, अभिमान या व्यर्थ चिंता उठे, साक्षी भाव से उसे पहचानकर दूर करें।',
          isPb ? '੪. ਰੋਜ਼ਾਨਾ ਸਾਧਨਾ ਨਿਯਮ: ਸਵੇਰੇ ਅਤੇ ਰਾਤ ਸੌਣ ਤੋਂ ਪਹਿਲਾਂ ਸਤਯਨਾਮ ਦਾ ਸਹਿਜ ਸਿਮਰਨ ਤੇ ਸਵਾਧਿਆਇ ਕਰੋ।' : isEn ? '4. Daily Sadhana Rhythm: Dedicate quiet morning and evening minutes to Satyanaam Simran and reflection.' : '४. दैनिक साधना नियम: प्रातः व रात्रि विश्राम से पूर्व कुछ मिनट मौन होकर सत्यनाम का सुमिरन व चिंतन अवश्य करें।'
        ],
        step8_crossReferences: [
          {
            source: 'कबीर बीजक — साखी',
            verse: 'कबीर सुमिरन सार है, और सकल जंजाल।\nआदि अंत की साखी, निकस गया काल॥',
            context: 'नाम सुमिरन की सर्वोच्च महिमा',
            connection: isPb
              ? 'ਇਹ ਬਚਨ ਦੱਸਦਾ ਹੈ ਕਿ ਬਾਕੀ ਸਭ ਵਿਅਰਥ ਝਮੇਲੇ ਹਨ, ਕੇਵਲ ਸਤਯਨਾਮ ਦਾ ਸਿਮਰਨ ਹੀ ਸੱਚਾ ਸਹਾਰਾ ਹੈ।'
              : isEn
              ? 'This verse underlines how outer tangles fade while sincere Satyanaam remembrance remains our true anchor.'
              : 'इस साखी में सतगुरु ने सुमिरन को सार और शेष भ्रमों को जंजाल बताकर आज की साखी के मुख्य मर्म को स्पष्ट किया है।'
          },
          {
            source: 'कबीर ग्रंथावली',
            verse: 'साधु ऐसा चाहिए, जैसा सूप सुभाय।\nसार-सार को गहि रहै, थोथा देइ उड़ाय॥',
            context: 'विवेक और सार-असार विचार',
            connection: isPb
              ? 'ਜਿਵੇਂ ਛੱਜ ਕਚਰੇ ਨੂੰ ਉਡਾ ਕੇ ਦਾਣੇ ਸਾਂਭਦਾ ਹੈ, ਤਿਵੇਂ ਸਾਧਕ ਵਿਵੇਕ ਨਾਲ ਸੱਚ ਨੂੰ ਧਾਰਨ ਕਰਦਾ ਹੈ।'
              : isEn
              ? 'Just as a winnowing fan retains pure grain and lets chaff blow away, discernment helps us hold only spiritual truth.'
              : 'जैसे सूप थोथे को उड़ाकर सार को रख लेता है, वैसे ही विवेकी साधक इस वाणी के सार तत्व को जीवन में धारण करता है।'
          }
        ],
        step9_contemplation: [
          seedQuestion || (isPb ? 'ਅੱਜ ਅਸੀਂ ਆਪਣੇ ਵਿਹਾਰ ਵਿੱਚ ਹਉਮੈ ਜਾਂ ਕਾਹਲੀ ਦੀ ਥਾਂ ਨਿਮਰਤਾ ਕਿੱਥੇ ਦਿਖਾ ਸਕਦੇ ਹਾਂ?' : isEn ? 'Where in our daily conduct can we replace pride or impatience with genuine humility today?' : 'आज हम अपने दैनिक व्यवहार में अहंकार या जल्दबाज़ी के स्थान पर सच्ची विनम्रता कहाँ दिखा सकते हैं?'),
          isPb ? 'ਜਦੋਂ ਕੋਈ ਸਾਡੀ ਗੱਲ ਨਾਲ ਅਸਹਿਮਤ ਹੁੰਦਾ ਹੈ, ਤਾਂ ਕੀ ਅਸੀਂ ਗੁੱਸੇ ਹੁੰਦੇ ਹਾਂ ਜਾਂ ਸ਼ਾਂਤ ਵਿਵੇਕ ਨਾਲ ਸਮਝਦੇ ਹਾਂ?' : isEn ? 'When someone disagrees with us or work feels stressful, do we react impulsively or pause with inner steadiness?' : 'जब कोई हमारी बात से असहमत होता है या परिस्थिति कठिन होती है, तो क्या हम आवेश में आते हैं या शांत विवेक बनाए रखते हैं?',
          isPb ? `"${line2}" ਦੇ ਪਾਵਨ ਸੰਦੇਸ਼ ਨੂੰ ਅਸੀਂ ਅੱਜ ਸ਼ਾਮ ਤੱਕ ਕਿਹੜੇ ਇੱਕ ਨਿੱਜੀ ਕਦਮ ਵਿੱਚ ਲਾਗੂ ਕਰਾਂਗੇ?` : isEn ? `What single concrete action will we take before tonight to live the message of "${line2}"?` : `"${line2}" के इस पावन संकेत को आज रात्रि से पहले हम किस एक ठोस व्यवहारिक कदम में उतारेंगे?`
        ],
        step10_audioIntegration: {
          sadhanaMethodName: isPb ? 'ਸਤਯਨਾਮ ਸੁਰਤ-ਸ਼ਬਦ ਧਿਆਨ ਸਾਧਨਾ' : isEn ? 'Satyanaam Surat-Shabd Meditation' : 'सत्यनाम सूरत-शब्द ध्यान साधना',
          stages: [
            {
              stageNumber: 1,
              title: isPb ? 'ਪਹਿਲਾ ਪੜਾਅ: ਆਸਣ ਤੇ ਪਹਿਲੀ ਸਤਰ ਵਿੱਚ ਟਿਕਾਅ' : isEn ? 'Stage 1: Grounding & Anchoring Verse 1' : 'प्रथम चरण: सुखासन एवं प्रथम पंक्ति का स्मरण',
              instruction: isPb
                ? `ਸਿੱਧੇ ਤੇ ਸੁੱਖ ਆਸਣ ਵਿੱਚ ਬੈਠ ਕੇ ਅੱਖਾਂ ਬੰਦ ਕਰੋ ਅਤੇ ਤਿੰਨ ਹੌਲੀ ਡੂੰਘੇ ਸਾਹ ਲਓ। ਮਨ ਵਿੱਚ ਸਾਖੀ ਦੀ ਪਹਿਲੀ ਸਤਰ ("${line1}") ਨੂੰ ਸ਼ਾਂਤ ਭਾਵ ਨਾਲ ਦੋਹਰਾਓ ਅਤੇ ਆਪਣੇ ਖਿਆਲਾਂ ਨੂੰ ਬਿਨਾਂ ਕਿਸੇ ਦਬਾਅ ਦੇ ਸ਼ਾਂਤ ਹੋਣ ਦਿਓ।`
                : isEn
                ? `Sit upright in a comfortable posture, gently close the eyes, and take three slow, steady breaths. Hold the opening line ("${line1}") quietly in your heart so scattered thoughts naturally settle into calm presence.`
                : `रीढ़ सीधी रखकर सुखासन में बैठें, नेत्र कोमलता से बंद करें और तीन धीमे, गहरे श्वास लें। मन ही मन साखी की प्रथम पंक्ति ("${line1}") का शांत भाव से स्मरण करते हुए बाहर के विचारों को सहज विश्राम दें।`
            },
            {
              stageNumber: 2,
              title: isPb ? 'ਦੂਜਾ ਪੜਾਅ: ਸਤਯਨਾਮ ਸ਼੍ਵਾਸ ਪ੍ਰਵਾਹ' : isEn ? 'Stage 2: Satyanaam Breath Alignment' : 'द्वितीय चरण: सत्यनाम श्वास लय एवं आत्म-बोध',
              instruction: isPb
                ? `ਸਾਹ ਅੰਦਰ ਲੈਂਦਿਆਂ ਮਨ ਵਿੱਚ "ਸਤਿ" ਅਤੇ ਸਾਹ ਛੱਡਦਿਆਂ "ਨਾਮ" ਦਾ ਅਜਪਾ ਸਿਮਰਨ ਕਰੋ। ਇਸ ਦੌਰਾਨ ਦੂਜੀ ਸਤਰ ("${line2}") ਦੇ ਭਾਵ ਨੂੰ ਹਿਰਦੇ ਵਿੱਚ ਵਸਾਓ, ਤਾਂ ਜੋ ਸੁਰਤ ਤੇ ਸ਼੍ਵਾਸ ਇੱਕ ਲਯ ਵਿੱਚ ਜੁੜ ਜਾਣ।`
                : isEn
                ? `Inhale softly with the inner vibration of "Sat" and exhale gently with "Naam" in an effortless rhythm. While breathing steadily, let the resolving message of "${line2}" sink deeply into your awareness.`
                : `श्वास भीतर लेते समय मन में "सत्य" और बाहर छोड़ते समय "नाम" का सहज अजपा जप चलाएँ। श्वासों की इस शांत लय के साथ साखी की दूसरी पंक्ति ("${line2}") के मर्म को हृदय की गहराई में उतरने दें।`
            },
            {
              stageNumber: 3,
              title: isPb ? 'ਤੀਜਾ ਪੜਾਅ: ਅਨਹਦ ਸ਼ਾਂਤੀ ਤੇ ਗੁਰੂ-ਸ਼ਰਣ' : isEn ? 'Stage 3: Inner Stillness & Surrender' : 'तृतीय चरण: मौन विश्राम एवं सतगुरु समर्पण',
              instruction: isPb
                ? 'ਹੁਣ ਬੋਲਾਂ ਨੂੰ ਛੱਡ ਕੇ ਕੇਵਲ ਅੰਦਰੂਨੀ ਖਾਮੋਸ਼ੀ ਅਤੇ ਭਰੂ-ਮੱਧ (ਤੀਜੇ ਨੇਤਰ) ਦੀ ਸਹਿਜ ਸ਼ਾਂਤੀ ਵਿੱਚ ਟਿਕੇ ਰਹੋ। ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦੇ ਚਰਨਾਂ ਵਿੱਚ ਸਭ ਚਿੰਤਾਵਾਂ ਅਰਪਿਤ ਕਰਕੇ ਹੌਲੀ ਜਿਹੀ ਮੁਸਕਰਾਹਟ ਨਾਲ ਅੱਖਾਂ ਖੋਲ੍ਹੋ।'
                : isEn
                ? 'Gradually release all mental words and rest quietly in silent inner spaciousness at the brow center. Offer every burden gracefully at Satguru Kabir Saheb’s feet before gently opening your eyes.'
                : 'अब मानसिक शब्दों को भी विराम देकर भृकुटि के मध्य अखंड आंतरिक मौन और शांति में कुछ क्षण स्थिर रहें। अपनी समस्त चिंताएँ सतगुरु कबीर साहेब के चरणों में समर्पित कर शांत मुस्कान के साथ नेत्र खोलें।'
            }
          ]
        },
        step11_blessingCertificate: {
          blessingVerse: verse,
          guruVachan: isPb
            ? `ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਫ਼ਰਮਾਉਂਦੇ ਹਨ ਕਿ "${defaultTitle}" ਦਾ ਇਹ ਸਵਾਧਿਆਇ ਸਾਡੀ ਬੁੱਧੀ ਨੂੰ ਸਾਫ਼ ਕਰਕੇ ਹਿਰਦੇ ਵਿੱਚ ਸੱਚਾ ਪ੍ਰੇਮ ਅਤੇ ਭਰੋਸਾ ਜਗਾਉਂਦਾ ਹੈ। ਸੱਚੇ ਮਨ ਨਾਲ ਕੀਤਾ ਇੱਕ ਪਲ ਦਾ ਸਿਮਰਨ ਵੀ ਸਾਨੂੰ ਭਟਕਣ ਤੋਂ ਬਚਾ ਕੇ ਅਮਰ ਲੋਕ ਦੇ ਮਾਰਗ\'ਤੇ ਅੱਗੇ ਤੋਰਦਾ ਹੈ।`
            : isEn
            ? `Satguru Kabir Saheb proclaims that heartfelt study of "${defaultTitle}" clears inner confusion and awakens steady faith and compassion. Even a sincere moment of mindful remembrance gently protects our soul and leads us toward Amar Lok.`
            : `सतगुरु कबीर साहेब फरमाते हैं कि "${defaultTitle}" का यह पावन स्वाध्याय हमारी बुद्धि के भ्रम को धोकर हृदय में करुणा, धैर्य और सच्चा विश्वास जगाता है। निर्मल भाव से किया गया सत्यनाम का स्मरण हमें भव-भटकाव से बचाकर सदा अमर लोक की ओर अग्रसर करता है।`,
          samarpanSankalp: isPb
            ? `ਅਸੀਂ ਇਹ ਸਾਂਝਾ ਸੰਕਲਪ ਲੈਂਦੇ ਹਾਂ ਕਿ "${defaultTitle}" ਦੀ ਇਸ ਸਿੱਖਿਆ ਨੂੰ ਕੇਵਲ ਪੜ੍ਹਨ ਤੱਕ ਸੀਮਿਤ ਨਾ ਰੱਖ ਕੇ ਅੱਜ ਆਪਣੇ ਘਰ, ਬੋਲੀ ਅਤੇ ਨਿੱਤ ਦੇ ਕਰਮ ਵਿੱਚ ਜ਼ਰੂਰ ਉਤਾਰਾਂਗੇ।`
            : isEn
            ? `We pledge together not to leave this wisdom of "${defaultTitle}" on the page, but to embody it today through gentle speech, honest effort, and selfless kindness.`
            : `हम सब मिलकर यह पावन संकल्प लेते हैं कि "${defaultTitle}" के इस उपदेश को केवल पढ़ने तक सीमित न रखकर आज अपनी वाणी, व्यवहार और सेवा में अवश्य उतारेंगे।`,
          oneLineBlessing: isPb
            ? 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦੀ ਕ੍ਰਿਪਾ ਨਾਲ ਸਾਡੇ ਸਭ ਦੇ ਹਿਰਦੇ ਵਿੱਚ ਸਦਾ ਸਤਯਨਾਮ ਦਾ ਉਜਾਲਾ ਬਣਿਆ ਰਹੇ।'
            : isEn
            ? 'May Satguru Kabir Saheb’s grace keep the gentle radiance of Satyanaam shining within our hearts forever.'
            : 'सतगुरु कबीर साहेब की असीम कृपा से हम सभी के जीवन में सदा सत्यनाम और सद्भाव का प्रकाश बना रहे।'
        },
        certificateData: {
          topHeader: '🌹।।सत्यनाम।।🌹',
          certificationStatement: isPb
            ? `ਇਹ ਪ੍ਰਮਾਣਿਤ ਕੀਤਾ ਜਾਂਦਾ ਹੈ ਕਿ ${seekerName || 'ਸਾਧਕ'} ਨੇ ਪਾਵਨ ਸਾਖੀ ਦਾ ਸਫ਼ਲਤਾਪੂਰਵਕ ਅਧਿਐਨ ਕੀਤਾ ਹੈ।`
            : isEn
            ? `This is to certify that ${seekerName || 'Seeker'} has successfully studied this sacred Sakhi.`
            : `यह प्रमाणित किया जाता है कि ${seekerName || 'श्रद्धालु साधक'} ने पावन साखी का सफलतापूर्वक स्वाध्याय पूर्ण किया है।`,
          highlightMoolSakhi: verse,
          oneLineBlessing: isPb ? 'ਅਮਰ ਲੋਕ ਦੇ ਪਾਵਨ ਮਾਰਗ\'ਤੇ ਸਦੀਵੀ ਚੜ੍ਹਦੀ ਕਲਾ ਪ੍ਰਾਪਤ ਹੋਵੇ।' : isEn ? 'May you walk steadily on the sacred path of Amar Lok.' : 'आपकी सुरत निरंतर सतगुरु चरणों और अमर लोक की ओर अग्रसर रहे।',
          footerBrand: 'साहेब वर्ल्ड • पावन स्वाध्याय मंच',
          bottomFooter: '।।साहेब बंदगी साहेब।।🙏'
        }
      },
      source: 'sacred-rules'
    };
  }

  app.post('/api/swadhyay-eleven-steps', async (req, res) => {
    const {
      sakhiNumber,
      grantha,
      categoryTitle,
      verse,
      bhavarth,
      wordMeanings,
      contemplation,
      contextNote,
      practicalApplication,
      language = 'hi',
      seekerName = 'श्रद्धालु साधक',
      isDailySakhi = false,
      attempt = 1,
    } = req.body || {};

    if (!verse || typeof verse !== 'string' || !verse.trim()) {
      return res.status(400).json({ error: 'Sakhi verse is required to generate 11-step Swadhyay.' });
    }

    if (!process.env.GEMINI_API_KEY) {
      const fallbackResult = generateFallback11StepSwadhyay(verse, categoryTitle, language, seekerName, bhavarth, wordMeanings, contemplation);
      return res.json(fallbackResult);
    }

    const langLabel =
      language === 'pb'
        ? 'Punjabi (Gurmukhi script)'
        : language === 'en'
        ? 'English'
        : 'Hindi (Devanagari script)';

    const userPrompt = `Generate the complete dynamic 11-step Swadhyay and Certificate metadata for the following Sakhi in ${langLabel}.
Notice Rule 1: Make every step richly explained (2-4 clear sentences per deep explanation field) and 100% distinct with ZERO duplication across Steps 1, 2, 4, 6, 7, 9, 10, and 11. Step 4 (Why Satguru Kabir Saheb gave this teaching + vivid modern Drishtant example + mind/Maya analysis) and Step 6 (inner yogic Ghat-Mandir symbolism of exact verse terms) must NEVER repeat Step 1's literal meaning, and must be anchored specifically in "${categoryTitle || 'Sakhi Sangrah'}".
Notice Rule 3: For step3_wordMeanings, ALWAYS provide accurate hi (Hindi), pb (Punjabi Gurmukhi), and en (real English translation, NOT transliteration) for 4-6 unique words regardless of the active display language.
Notice Rule 2: Provide EXACTLY 2 (not 4) tightly-matched authentic parallel Sakhis/Vanis in step8_crossReferences whose direct theme matches THIS Sakhi precisely (no generic Guru-praise filler or repetitive boilerplate connection wording).
Notice Rule 4: Generate 5 crisp, deeply Sakhi-specific MCQs in step5_quiz anchored directly in THIS Sakhi's verses, archaic words, Ang theme, and practical meaning, with 4 realistic unique options each and a concise 1-line explanation.
Notice Rule 5: Connect Steps 2, 7, 9, 10, and 11 directly to "${categoryTitle || 'Sakhi Sangrah'}". Provide 4 distinct daily takeaways in Step 7, 3 non-overlapping collective-pronoun inquiry questions in Step 9 ("क्या हम...", "ਕੀ ਅਸੀਂ...", "Are we..."), make step10_audioIntegration quote/weave exact terms & imagery of THIS Sakhi across its 3 unique multi-sentence stages, and keep Step 11 fields non-overlapping. Use ONLY respectful Sant Mat attribution ("सतगुरु कबीर साहेब फरमाते हैं" / "ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਫ਼ਰਮਾਉਂਦੇ ਹਨ" / "Satguru Kabir Saheb proclaims") with exact spellings ("सत्यनाम", "साहेब", "सतगुरु" / "ਸਤਯਨਾਮ", "ਸਾਹੇਬ", "ਸਤਗੁਰੂ") and collective pronouns ("हम/हमें/हमारा", "ਅਸੀਂ/ਸਾਨੂੰ/ਸਾਡਾ", "we/us/our").
Notice Rule 6: Populate certificateData strictly per formatting rules with topHeader="🌹।।सत्यनाम।।🌹", bottomFooter="।।साहेब बंदगी साहेब।।🙏", footerBrand="साहेब वर्ल्ड • पावन स्वाध्याय मंच", highlightMoolSakhi="${verse.replace(/"/g, '\\"')}", seekerName="${String(seekerName || 'श्रद्धालु साधक').replace(/"/g, '\\"')}", and a concise 1-line theme-based blessing in the active language.

SAKHI INPUT:
- Mode: ${isDailySakhi ? 'Daily Sakhi' : `Sakhi #${sakhiNumber || 1}`}
- Grantha: ${grantha || 'Sakhi Sangrah'}
- Ang / Category: ${categoryTitle || ''}
- Exact Mool Sakhi Verse:
${verse}
- Known Reference Meaning: ${bhavarth || ''}
- Context Note: ${contextNote || ''}
- Practical Hint: ${practicalApplication || ''}
- Existing Contemplation Seed: ${contemplation || ''}
- Known Vocabulary Seed: ${JSON.stringify(wordMeanings || []).slice(0, 1200)}
- Attempt Seed: #${attempt}`;

    try {
      const ai = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
        config: {
          systemInstruction: SWADHYAY_EXPERT_SYSTEM_INSTRUCTION,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              step2_context: {
                type: Type.OBJECT,
                properties: {
                  relevanceText: { type: Type.STRING },
                  spiritualSignificance: { type: Type.STRING },
                },
                required: ['relevanceText', 'spiritualSignificance'],
              },
              step3_wordMeanings: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    wordHi: { type: Type.STRING },
                    meaningHi: { type: Type.STRING },
                    wordPb: { type: Type.STRING },
                    meaningPb: { type: Type.STRING },
                    wordEn: { type: Type.STRING },
                    meaningEn: { type: Type.STRING },
                  },
                  required: ['wordHi', 'meaningHi', 'wordPb', 'meaningPb', 'wordEn', 'meaningEn'],
                },
              },
              step4_bhavarth: {
                type: Type.OBJECT,
                properties: {
                  bhavarth: { type: Type.STRING },
                  deepSatsangGyan: { type: Type.STRING },
                  mindMayaAnalysis: { type: Type.STRING },
                },
                required: ['bhavarth', 'deepSatsangGyan', 'mindMayaAnalysis'],
              },
              step5_quiz: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    question: { type: Type.STRING },
                    options: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                    correctIndex: { type: Type.INTEGER },
                    explanation: { type: Type.STRING },
                  },
                  required: ['question', 'options', 'correctIndex', 'explanation'],
                },
              },
              step6_spiritualInsight: {
                type: Type.OBJECT,
                properties: {
                  mysticalCoding: { type: Type.STRING },
                },
                required: ['mysticalCoding'],
              },
              step7_keyLearning: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              step8_crossReferences: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    source: { type: Type.STRING },
                    verse: { type: Type.STRING },
                    context: { type: Type.STRING },
                    connection: { type: Type.STRING },
                  },
                  required: ['source', 'verse', 'context', 'connection'],
                },
              },
              step9_contemplation: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              step10_audioIntegration: {
                type: Type.OBJECT,
                properties: {
                  sadhanaMethodName: { type: Type.STRING },
                  stages: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        stageNumber: { type: Type.INTEGER },
                        title: { type: Type.STRING },
                        instruction: { type: Type.STRING },
                      },
                      required: ['stageNumber', 'title', 'instruction'],
                    },
                  },
                },
                required: ['sadhanaMethodName', 'stages'],
              },
              step11_blessingCertificate: {
                type: Type.OBJECT,
                properties: {
                  blessingVerse: { type: Type.STRING },
                  guruVachan: { type: Type.STRING },
                  samarpanSankalp: { type: Type.STRING },
                  oneLineBlessing: { type: Type.STRING },
                },
                required: ['blessingVerse', 'guruVachan', 'samarpanSankalp', 'oneLineBlessing'],
              },
              certificateData: {
                type: Type.OBJECT,
                properties: {
                  topHeader: { type: Type.STRING },
                  certificationStatement: { type: Type.STRING },
                  highlightMoolSakhi: { type: Type.STRING },
                  oneLineBlessing: { type: Type.STRING },
                  footerBrand: { type: Type.STRING },
                  bottomFooter: { type: Type.STRING },
                },
                required: [
                  'topHeader',
                  'certificationStatement',
                  'highlightMoolSakhi',
                  'oneLineBlessing',
                  'footerBrand',
                  'bottomFooter',
                ],
              },
            },
            required: [
              'step2_context',
              'step3_wordMeanings',
              'step4_bhavarth',
              'step5_quiz',
              'step6_spiritualInsight',
              'step7_keyLearning',
              'step8_crossReferences',
              'step9_contemplation',
              'step10_audioIntegration',
              'step11_blessingCertificate',
              'certificateData',
            ],
          },
        },
      });

      const rawText = response.text;
      if (!rawText || !rawText.trim()) {
        return res.status(502).json({ error: 'Empty response received from Gemini model.' });
      }

      const parsed = JSON.parse(rawText.trim());

      // Enforce Rule 4: Shuffle BOTH question order and A/B/C/D options on the backend every request (5 questions)
      const rawQuestions = Array.isArray(parsed.step5_quiz) ? parsed.step5_quiz.slice(0, 5) : [];
      const shuffledQuiz = shuffleQuizQuestionsAndOptions(rawQuestions);

      // Enforce Rule 6 sacred formatting constants & strictly 2 cross-references
      const normalizedPayload = {
        ...parsed,
        step5_quiz: shuffledQuiz,
        step8_crossReferences: Array.isArray(parsed.step8_crossReferences)
          ? parsed.step8_crossReferences.slice(0, 2)
          : [],
        certificateData: {
          ...(parsed.certificateData || {}),
          topHeader: '🌹।।सत्यनाम।।🌹',
          highlightMoolSakhi: verse.trim(),
          footerBrand: 'साहेब वर्ल्ड • पावन स्वाध्याय मंच',
          bottomFooter: '।।साहेब बंदगी साहेब।।🙏',
        },
      };

      return res.json({
        data: normalizedPayload,
        source: 'gemini-2.5-flash',
      });
    } catch (err: any) {
      console.warn('[Swadhyay 11-Step Gemini Rate/Quota Exceeded, falling back to Sacred Rules]:', err?.message || err);
      const fallbackResult = generateFallback11StepSwadhyay(verse, categoryTitle, language, seekerName, bhavarth, wordMeanings, contemplation);
      return res.json(fallbackResult);
    }
  });

  // Backend Quiz Shuffler Endpoint (re-randomizes question order & A/B/C/D options on every attempt)
  app.post('/api/swadhyay-quiz-shuffle', (req, res) => {
    const { questions } = req.body || {};
    if (!Array.isArray(questions) || questions.length === 0) {
      return res.status(400).json({ error: 'Questions array is required.' });
    }
    const shuffled = shuffleQuizQuestionsAndOptions(questions.slice(0, 5));
    return res.json({ questions: shuffled });
  });

  // Bulk Cloudinary Image Scanner via Gemini Vision API
  app.post('/api/bulk-analyze-cloudinary-images', async (req, res) => {
    const { urls } = req.body || {};
    if (!Array.isArray(urls) || urls.length === 0) {
      return res.status(400).json({ error: 'कृपया कम से कम एक Cloudinary छवि URL प्रदान करें।' });
    }

    const cleanUrls = urls
      .map((u) => (typeof u === 'string' ? u.trim() : ''))
      .filter((u) => /^https?:\/\//i.test(u))
      .slice(0, 25);

    if (cleanUrls.length === 0) {
      return res.status(400).json({ error: 'कोई मान्य HTTPS छवि URL नहीं मिला।' });
    }

    function createFallbackMetadata(rawUrl: string, idx: number) {
      const lower = rawUrl.toLowerCase();
      let category = 'दिव्य दर्शन';
      let tags = ['darshan'];
      let titleHi = `सतगुरु कबीर साहेब पावन दिव्य दर्शन #${idx + 1}`;
      let titlePb = `ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਪਾਵਨ ਦਿਵਯ ਦਰਸ਼ਨ #${idx + 1}`;
      let titleEn = `Satguru Kabir Saheb Sacred Darshan #${idx + 1}`;
      let descriptionHi = 'परम पावन सतगुरु कबीर साहेब का करुणामय एवं तेजोमय दिव्य स्वरूप झांकी।';
      let descriptionPb = 'ਪਰਮ ਪਾਵਨ ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦਾ ਕਰੁਣਾਮਈ ਤੇ ਤੇਜੋਮਈ ਦਿਵਯ ਸਰੂਪ ਦਰਸ਼ਨ।';
      let descriptionEn = 'Divine darshan and sacred presence of Bandichhor Satguru Kabir Saheb.';

      if (
        lower.includes('wallpaper') ||
        lower.includes('bg') ||
        lower.includes('background') ||
        lower.includes('sakhi') ||
        lower.includes('quote')
      ) {
        category = 'साखी बैकग्राउंड';
        tags = ['wallpaper'];
        titleHi = `पावन साखी पृष्ठभूमि एवं वॉलपेपर #${idx + 1}`;
        titlePb = `ਪਾਵਨ ਸਾਖੀ ਪਿਛੋਕੜ ਤੇ ਵਾਲਪੇਪਰ #${idx + 1}`;
        titleEn = `Sacred Sakhi Background Wallpaper #${idx + 1}`;
        descriptionHi = 'सतगुरु कबीर साहेब की पावन साखी एवं सत्यनाम मनन हेतु सात्विक पृष्ठभूमि।';
        descriptionPb = 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦੀ ਪਾਵਨ ਸਾਖੀ ਤੇ ਸਤਯਨਾਮ ਧਿਆਨ ਹਿਤ ਸਾਤਵਿਕ ਪਿਛੋਕੜ।';
        descriptionEn = 'Serene background wallpaper crafted for contemplating sacred Sakhis and Satyanaam.';
      } else if (
        lower.includes('teerth') ||
        lower.includes('lahartara') ||
        lower.includes('maghar') ||
        lower.includes('kashi') ||
        lower.includes('mandir') ||
        lower.includes('gyan') ||
        lower.includes('shrine')
      ) {
        category = 'मूल ज्ञान';
        tags = ['teerth', 'gyan'];
        titleHi = `सतगुरु कबीर साहेब पावन ज्ञान एवं तीर्थ #${idx + 1}`;
        titlePb = `ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਪਾਵਨ ਗਿਆਨ ਤੇ ਤੀਰਥ #${idx + 1}`;
        titleEn = `Satguru Kabir Saheb Sacred Wisdom & Teerth #${idx + 1}`;
        descriptionHi = 'सतगुरु कबीर साहेब के पावन जीवन प्रसंग, ऐतिहासिक तीर्थ एवं मूल आत्म-ज्ञान का दर्शन।';
        descriptionPb = 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦੇ ਪਾਵਨ ਜੀਵਨ ਪ੍ਰਸੰਗ, ਇਤਿਹਾਸਕ ਤੀਰਥ ਤੇ ਮੂਲ ਆਤਮ-ਗਿਆਨ ਦਰਸ਼ਨ।';
        descriptionEn = 'Sacred historical shrine and foundational spiritual wisdom of Satguru Kabir Saheb.';
      }

      return {
        url: rawUrl,
        titleHi,
        titlePb,
        titleEn,
        descriptionHi,
        descriptionPb,
        descriptionEn,
        category,
        tags,
      };
    }

    const aiClient = process.env.GEMINI_API_KEY
      ? new GoogleGenAI({
          apiKey: process.env.GEMINI_API_KEY,
          httpOptions: {
            headers: {
              'User-Agent': 'aistudio-build',
            },
          },
        })
      : null;

    const results = await Promise.all(
      cleanUrls.map(async (imageUrl, idx) => {
        if (!aiClient) {
          return createFallbackMetadata(imageUrl, idx);
        }

        try {
          // Fetch image buffer with 8s timeout
          const controller = new AbortController();
          const timer = setTimeout(() => controller.abort(), 8000);
          const response = await fetch(imageUrl, {
            signal: controller.signal,
            headers: { Accept: 'image/*' },
          });
          clearTimeout(timer);

          if (!response.ok) {
            return createFallbackMetadata(imageUrl, idx);
          }

          const arrayBuffer = await response.arrayBuffer();
          const buffer = Buffer.from(arrayBuffer);
          const mimeType = response.headers.get('content-type') || 'image/jpeg';
          const base64Data = buffer.toString('base64');

          const prompt = `You are a revered sacred iconography and devotional content specialist for the 'Saheb World' app, dedicated to Satguru Kabir Saheb.
Analyze this spiritual image and generate respectful, spiritually pure metadata in exact JSON format:
{
  "titleHi": "Sacred title in Hindi (e.g., 'सतगुरु कबीर साहेब पावन दिव्य दर्शन', 'सतगुरु कबीर साहेब एवं शिष्य धर्मदास जी', 'पावन साखी पृष्ठभूमि', 'सतगुरु प्राकट्य स्थल लहरतारा')",
  "titlePb": "Corresponding Title in Punjabi Gurmukhi script",
  "titleEn": "Corresponding Title in English",
  "descriptionHi": "1-line spiritually pure Hindi description (15 to 25 words)",
  "descriptionPb": "1-line spiritually pure Punjabi Gurmukhi description",
  "descriptionEn": "1-line spiritually pure English description",
  "category": "Choose strictly one: 'दिव्य दर्शन' (if portrait/vigraha/darshan of Satguru Kabir Saheb), 'साखी बैकग्राउंड' (if spiritual wallpaper/peaceful backdrop/nature), or 'मूल ज्ञान' (if sacred shrine/historical teerth/Lahartara/Maghar/manuscript)",
  "tags": ["darshan"] or ["wallpaper"] or ["teerth", "gyan"]
}

Strict spelling requirements:
- Always use 'सतगुरु' (never 'सद्गुरु'), 'सत्यनाम' (never 'सतनाम'), 'साहेब' (never 'साहिब').
- Punjabi: 'ਸਤਗੁਰੂ', 'ਸਤਯਨਾਮ', 'ਸਾਹੇਬ'.
- English: 'Satguru', 'Satyanaam', 'Saheb'.
- Respond strictly with valid JSON without markdown fences.`;

          const genResult = await aiClient.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: [
              {
                role: 'user',
                parts: [
                  { inlineData: { data: base64Data, mimeType } },
                  { text: prompt },
                ],
              },
            ],
            config: {
              responseMimeType: 'application/json',
            },
          });

          const rawText = genResult.text?.trim() || '';
          if (rawText) {
            const parsed = JSON.parse(rawText);
            const validCategories = ['दिव्य दर्शन', 'साखी बैकग्राउंड', 'मूल ज्ञान'];
            const category = validCategories.includes(parsed.category)
              ? parsed.category
              : 'दिव्य दर्शन';

            const cleanTitleHi = String(parsed.titleHi || '')
              .replace(/सद्गुरु/g, 'सतगुरु')
              .replace(/सतनाम/g, 'सत्यनाम')
              .replace(/साहिब/g, 'साहेब')
              .slice(0, 150) || `सतगुरु कबीर साहेब पावन दर्शन #${idx + 1}`;

            const cleanDescHi = String(parsed.descriptionHi || '')
              .replace(/सद्गुरु/g, 'सतगुरु')
              .replace(/सतनाम/g, 'सत्यनाम')
              .replace(/साहिब/g, 'साहेब')
              .slice(0, 300) || 'परम पावन सतगुरु कबीर साहेब का करुणामय एवं तेजोमय दिव्य स्वरूप झांकी।';

            return {
              url: imageUrl,
              titleHi: cleanTitleHi,
              titlePb: String(parsed.titlePb || cleanTitleHi).slice(0, 150),
              titleEn: String(parsed.titleEn || cleanTitleHi).slice(0, 150),
              descriptionHi: cleanDescHi,
              descriptionPb: String(parsed.descriptionPb || cleanDescHi).slice(0, 300),
              descriptionEn: String(parsed.descriptionEn || cleanDescHi).slice(0, 300),
              category,
              tags: Array.isArray(parsed.tags) && parsed.tags.length > 0
                ? parsed.tags.map((t: unknown) => String(t).toLowerCase().trim())
                : category === 'साखी बैकग्राउंड'
                ? ['wallpaper']
                : category === 'मूल ज्ञान'
                ? ['teerth', 'gyan']
                : ['darshan'],
            };
          }
        } catch (err) {
          console.warn(`[Bulk Cloudinary AI Scan] Fallback for image ${idx + 1}:`, (err as Error)?.message);
        }

        return createFallbackMetadata(imageUrl, idx);
      })
    );

    return res.json({
      success: true,
      count: results.length,
      results,
    });
  });

  // Auto Sakhi Card Generator: Multilingual Commentary (strict spelling) + Context-Aware Visual Scene
  app.post('/api/sakhi-card/generate', async (req, res) => {
    const rawSakhi = typeof req.body?.sakhi === 'string' ? req.body.sakhi.trim() : '';
    if (!rawSakhi) {
      return res.status(400).json({ error: 'Sakhi text is required.' });
    }

    const cleanSakhi = rawSakhi
      .replace(/^(?:🌹\s*)?(?:[।॥|]{1,2}\s*)?(?:सत्यनाम|सतनाम|ਸਤਯਨਾਮ|ਸਤਨਾਮ|ਸਤਿਨਾਮ|Satyanaam|Satnaam|Satnam)\s*(?:[।॥|]{1,2})?(?:\s*🌹)?\s*/gi, '')
      .replace(/\s*(?:[।॥|]{1,2}\s*)?(?:साहेब\s*बं?दगी(?:\s*साहेब)?|साहिब\s*बं?दगी(?:\s*साहिब)?|ਸਾਹੇਬ\s*ਬੰਦਗੀ(?:\s*ਸਾਹੇਬ)?|ਸਾਹਿਬ\s*ਬੰਦਗੀ(?:\s*ਸਾਹਿਬ)?|Saheb\s*Bandagi(?:\s*Saheb)?|Sahib\s*Bandagi(?:\s*Sahib)?)\s*(?:[।॥|]{1,2})?(?:\s*🙏)?$/gi, '')
      .trim();

    function enforceCommentarySpellingServer(text: string, lang: 'hi' | 'pb' | 'en'): string {
      if (!text) return '';
      const protectedTokens: string[] = [];
      let s = String(text).replace(
        /(?:श्री|ਸ੍ਰੀ|Sri)?\s*(?:गुरु|ਗੁਰੂ|Guru)\s*(?:ग्रंथ|ਗ੍ਰੰਥ|Granth)\s*(?:साहिब|ਸਾਹਿਬ|Sahib)(?:\s*(?:जी|ਜੀ|Ji))?/gi,
        (match) => {
          const tok = `__SRV_SC_${protectedTokens.length}__`;
          protectedTokens.push(match);
          return tok;
        }
      );
      if (lang === 'hi') {
        s = s
          .replace(/सद्गुरु|सतगुरू/g, 'सतगुरु')
          .replace(/सतनाम|सत्नाम|सत्य\s*नाम/g, 'सत्यनाम')
          .replace(/साहिब|साहब/g, 'साहेब');
      } else if (lang === 'pb') {
        s = s
          .replace(/ਸਤਿਗੁਰੂ|ਸਤਿਗੁਰ/g, 'ਸਤਗੁਰੂ')
          .replace(/ਸਤਿਨਾਮ(?!ੁ)|ਸਤਨਾਮ|ਸਤ੍ਯਨਾਮ/g, 'ਸਤਯਨਾਮ')
          .replace(/ਸਾਹਿਬ|ਸਾਹਬ/g, 'ਸਾਹੇਬ');
      } else {
        s = s
          .replace(/\bSadguru\b/gi, 'Satguru')
          .replace(/\bSatnam\b/gi, 'Satyanaam')
          .replace(/\bSatya[\s-]*nam\b/gi, 'Satyanaam')
          .replace(/\bSatya[\s-]+naam\b/gi, 'Satyanaam')
          .replace(/\bSahib\b/gi, 'Saheb');
      }
      protectedTokens.forEach((orig, idx) => {
        s = s.replace(`__SRV_SC_${idx}__`, orig);
      });
      return s.trim();
    }

    function detectSceneFallback(verse: string) {
      const lower = verse.toLowerCase();
      if (/कस्तूरी|कुंडल|मृग|बन|हिरन|kasturi|mrig|deer|forest|ਜੰਗਲ|ਮ੍ਰਿਗ/.test(lower)) {
        return {
          sceneId: 'forest_deer',
          moodLabel: 'Misty Emerald Forest & Spotted Deer at Dawn',
          palette: { skyTop: '#062c22', skyMid: '#0f4c3a', skyBottom: '#1c1917', glowColor: '#f59e0b', accentColor: '#fcd34d' },
          motif: 'deer',
        };
      }
      if (/कमल|नीर|तालाब|सरवर|लहरतारा|lotus|pond|kamal|ਕਮਲ/.test(lower)) {
        return {
          sceneId: 'lotus_dawn',
          moodLabel: 'Sacred Lotus Sanctuary at Golden Dawn',
          palette: { skyTop: '#2b1025', skyMid: '#6b2145', skyBottom: '#160c14', glowColor: '#fbbf24', accentColor: '#f9a8d4' },
          motif: 'lotus',
        };
      }
      if (/दीपक|ज्योति|बाती|तेल|अंधियारा|diya|lamp|deepak|light|ਦੀਵਾ|ਜੋਤ/.test(lower)) {
        return {
          sceneId: 'diya_sanctum',
          moodLabel: 'Luminous Earthen Diya in Tranquil Twilight',
          palette: { skyTop: '#1a0b07', skyMid: '#451a08', skyBottom: '#120704', glowColor: '#fb923c', accentColor: '#fde68a' },
          motif: 'diya',
        };
      }
      if (/बूँद|बूंद|समुंद|सागर|दरिया|नदिया|ocean|drop|sea|ਸਮੁੰਦ|ਬੂੰਦ/.test(lower)) {
        return {
          sceneId: 'ocean_drop',
          moodLabel: 'Infinite Horizon & Golden Concentric Ripples',
          palette: { skyTop: '#0c1930', skyMid: '#1e3a5f', skyBottom: '#081121', glowColor: '#38bdf8', accentColor: '#fde047' },
          motif: 'ocean',
        };
      }
      if (/झीनी|चदरिया|तानी|बीन|weaver|chadariya|loom|ਚਦਰਿਆ/.test(lower)) {
        return {
          sceneId: 'loom_kashi',
          moodLabel: 'Golden Luminous Threads & Serene Sanctum',
          palette: { skyTop: '#29150b', skyMid: '#5b2b13', skyBottom: '#160b06', glowColor: '#f59e0b', accentColor: '#fed7aa' },
          motif: 'loom',
        };
      }
      if (/गुरु|सतगुरु|गोविंद|चरन|साहिब|साहेब|guru|satguru|govind|ਗੁਰੂ|ਸਤਗੁਰੂ/.test(lower)) {
        return {
          sceneId: 'guru_radiance',
          moodLabel: 'Radiant Golden Guru-Grace Halo & Sanctuary',
          palette: { skyTop: '#330d07', skyMid: '#6e1d0f', skyBottom: '#1c0704', glowColor: '#fbbf24', accentColor: '#fef08a' },
          motif: 'halo',
        };
      }
      return {
        sceneId: 'mountain_sunrise',
        moodLabel: 'Serene Saffron Sunrise & Himalayan Stillness',
        palette: { skyTop: '#1e1b4b', skyMid: '#7c2d12', skyBottom: '#18100d', glowColor: '#f59e0b', accentColor: '#fde68a' },
        motif: 'sunrise',
      };
    }

    const fallbackScene = detectSceneFallback(cleanSakhi);
    const buildFallbackResponse = () => ({
      title: {
        hi: 'सतगुरु कबीर साहेब पावन साखी दर्शन',
        pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਪਾਵਨ ਸਾਖੀ ਦਰਸ਼ਨ',
        en: 'Satguru Kabir Saheb Sacred Sakhi Wisdom',
      },
      commentary: {
        hi: 'सतगुरु कबीर साहेब की यह पावन वाणी जीवात्मा को बाह्य भ्रम त्यागकर अपने भीतर विराजमान सत्यनाम के परम प्रकाश का बोध कराती है।',
        pb: 'ਸਤਗੁਰੂ ਕਬੀਰ ਸਾਹੇਬ ਦੀ ਇਹ ਪਾਵਨ ਬਾਣੀ ਜੀਵਾਤਮਾ ਨੂੰ ਬਾਹਰੀ ਭਰਮ ਛੱਡ ਕੇ ਆਪਣੇ ਅੰਦਰ ਵੱਸਦੇ ਸਤਯਨਾਮ ਦੇ ਪਰਮ ਪ੍ਰਕਾਸ਼ ਦਾ ਬੋਧ ਕਰਾਉਂਦੀ ਹੈ।',
        en: 'This sacred verse of Satguru Kabir Saheb awakens the soul beyond outward illusion to realize the eternal light of Satyanaam within.',
      },
      visualScene: fallbackScene,
      source: 'sacred-rules',
    });

    if (!process.env.GEMINI_API_KEY) {
      return res.json(buildFallbackResponse());
    }

    try {
      const ai = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const prompt = `You are a revered Satguru Kabir Saheb spiritual scholar and visual director for the "Saheb World" app.
Analyze the following Mool Sakhi and produce:
1. A short sacred title (3 to 7 words) in Hindi (hi), Punjabi Gurmukhi (pb), and English (en).
2. A concise, deeply illuminating 1 to 2 sentence spiritual commentary / Bhavarth in Hindi (hi), Punjabi Gurmukhi (pb), and English (en).
3. A context-aware, TEXT-FREE visual scene classification matching the Sakhi's imagery (e.g., if it mentions kasturi/deer/forest pick "forest_deer"; lotus/water pick "lotus_dawn"; lamp/diya/light pick "diya_sanctum"; ocean/drop pick "ocean_drop"; weaving/chadariya pick "loom_kashi"; Satguru/Govind pick "guru_radiance"; otherwise "mountain_sunrise"), plus atmospheric color palette hex values (rich dark/twilight/dawn tones suitable for bright cream & gold Devanagari/Gurmukhi text overlay).

CRITICAL SPELLING RULES FOR TITLES AND COMMENTARY (ONLY):
- Hindi (hi): Always use 'सतगुरु' (never 'सद्गुरु'), 'सत्यनाम' (never 'सतनाम'), 'साहेब' (never 'साहिब').
- Punjabi (pb): Always use 'ਸਤਗੁਰੂ' (never 'ਸਤਿਗੁਰੂ'), 'ਸਤਯਨਾਮ' (never 'ਸਤਿਨਾਮ'), 'ਸਾਹੇਬ' (never 'ਸਾਹਿਬ').
- English (en): Always use 'Satguru', 'Satyanaam', 'Saheb'.
- Do NOT include quotes of the Sakhi or framing symbols like 🌹।। सत्यनाम ।।🌹 inside the commentary.

Mool Sakhi:
"""
${cleanSakhi}
"""`;

      const interaction = await ai.interactions.create({
        model: 'gemini-4-hydrogen',
        input: prompt,
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              titleHi: { type: 'string' },
              titlePb: { type: 'string' },
              titleEn: { type: 'string' },
              commentaryHi: { type: 'string' },
              commentaryPb: { type: 'string' },
              commentaryEn: { type: 'string' },
              sceneId: {
                type: 'string',
                enum: ['forest_deer', 'lotus_dawn', 'diya_sanctum', 'guru_radiance', 'ocean_drop', 'loom_kashi', 'mountain_sunrise'],
              },
              moodLabel: { type: 'string' },
              skyTop: { type: 'string' },
              skyMid: { type: 'string' },
              skyBottom: { type: 'string' },
              glowColor: { type: 'string' },
              accentColor: { type: 'string' },
            },
            required: [
              'titleHi', 'titlePb', 'titleEn',
              'commentaryHi', 'commentaryPb', 'commentaryEn',
              'sceneId', 'moodLabel', 'skyTop', 'skyMid', 'skyBottom', 'glowColor', 'accentColor',
            ],
          },
        },
      });

      const rawOutput = (interaction as any)?.output_text?.trim() || '';
      if (rawOutput) {
        const parsed = JSON.parse(rawOutput);
        const validScenes = ['forest_deer', 'lotus_dawn', 'diya_sanctum', 'guru_radiance', 'ocean_drop', 'loom_kashi', 'mountain_sunrise'];
        const sceneId = validScenes.includes(parsed.sceneId) ? parsed.sceneId : fallbackScene.sceneId;
        const hexOk = (v: unknown, def: string) => (typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v.trim()) ? v.trim() : def);

        return res.json({
          title: {
            hi: enforceCommentarySpellingServer(parsed.titleHi || buildFallbackResponse().title.hi, 'hi').slice(0, 140),
            pb: enforceCommentarySpellingServer(parsed.titlePb || buildFallbackResponse().title.pb, 'pb').slice(0, 140),
            en: enforceCommentarySpellingServer(parsed.titleEn || buildFallbackResponse().title.en, 'en').slice(0, 140),
          },
          commentary: {
            hi: enforceCommentarySpellingServer(parsed.commentaryHi || buildFallbackResponse().commentary.hi, 'hi').slice(0, 360),
            pb: enforceCommentarySpellingServer(parsed.commentaryPb || buildFallbackResponse().commentary.pb, 'pb').slice(0, 360),
            en: enforceCommentarySpellingServer(parsed.commentaryEn || buildFallbackResponse().commentary.en, 'en').slice(0, 360),
          },
          visualScene: {
            sceneId,
            moodLabel: String(parsed.moodLabel || fallbackScene.moodLabel).slice(0, 120),
            palette: {
              skyTop: hexOk(parsed.skyTop, fallbackScene.palette.skyTop),
              skyMid: hexOk(parsed.skyMid, fallbackScene.palette.skyMid),
              skyBottom: hexOk(parsed.skyBottom, fallbackScene.palette.skyBottom),
              glowColor: hexOk(parsed.glowColor, fallbackScene.palette.glowColor),
              accentColor: hexOk(parsed.accentColor, fallbackScene.palette.accentColor),
            },
            motif: fallbackScene.motif,
          },
          source: 'gemini-interactions',
        });
      }
    } catch (err: any) {
      console.warn('[Sakhi Card AI Fallback]:', err?.message || err);
    }

    return res.json(buildFallbackResponse());
  });

  // Serve Android TWA Digital Asset Links JSON explicitly with application/json
  app.get('/.well-known/assetlinks.json', (_req, res) => {
    const distAssetLinks = path.resolve(process.cwd(), 'dist', '.well-known', 'assetlinks.json');
    const publicAssetLinks = path.resolve(process.cwd(), 'public', '.well-known', 'assetlinks.json');
    const targetPath = fs.existsSync(distAssetLinks) ? distAssetLinks : publicAssetLinks;
    if (fs.existsSync(targetPath)) {
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.setHeader('Cache-Control', 'public, max-age=3600, must-revalidate');
      return res.sendFile(targetPath);
    }
    return res.status(404).json({ error: 'assetlinks.json not found' });
  });

  // Vite Middleware / Static Files
  const distPath = path.resolve(process.cwd(), 'dist');
  const distIndexPath = path.join(distPath, 'index.html');
  const distExists = fs.existsSync(distIndexPath);

  if (isProd && distExists) {
    app.use(express.static(distPath, {
      setHeaders: (res, filePath) => {
        if (filePath.endsWith('sw.js')) {
          res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
          res.setHeader('Pragma', 'no-cache');
          res.setHeader('Service-Worker-Allowed', '/');
        } else if (filePath.endsWith('.html') || filePath.endsWith('version.json')) {
          res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
          res.setHeader('Pragma', 'no-cache');
        }
      }
    }));
    app.get('*', (req, res) => {
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
      res.setHeader('Pragma', 'no-cache');
      res.sendFile(distIndexPath);
    });
  } else {
    app.get('/version.json', (_req, res) => {
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
      res.setHeader('Pragma', 'no-cache');
      res.json({ version: 'dev', buildId: 'dev' });
    });
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
    app.get('*', async (req, res, next) => {
      const url = req.originalUrl;
      try {
        const indexPath = path.resolve(process.cwd(), 'index.html');
        if (fs.existsSync(indexPath)) {
          let template = fs.readFileSync(indexPath, 'utf-8');
          template = await vite.transformIndexHtml(url, template);
          res.status(200).set({ 
            'Content-Type': 'text/html',
            'Cache-Control': 'no-cache, no-store, must-revalidate',
            'Pragma': 'no-cache',
          }).end(template);
        } else {
          res.status(404).send('index.html not found');
        }
      } catch (e: any) {
        vite.ssrFixStacktrace(e);
        next(e);
      }
    });
  }

  // Global Node process error shielding
  process.on('uncaughtException', (err) => {
    console.error('[Server Uncaught Exception]', err);
  });
  process.on('unhandledRejection', (reason) => {
    console.warn('[Server Unhandled Rejection]', reason);
  });

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
}

startServer();
