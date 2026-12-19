/**
 * Edge-only display cleaners for scripture readers.
 *
 * Strictly removes ONLY redundant standalone top invocation banners
 * (e.g. "।।सत्यनाम।। ", "|| Satyanaam || ") at the very start of a chapter
 * and ONLY a single trailing bracketed closing salutation
 * (e.g. " ।। साहेब बंदगी साहेब।।") at the very end of a chapter.
 *
 * Preserves ALL authentic path text untouched, including:
 * - Verses starting with "सत्यनाम साहेब, सत्यसुकृत साहेब," (Arambh Vandna)
 * - Intentional 3x "साहेब बंदगी साहेब" proclamations in Samapan Vandna
 * - Any mention of "सत्यनाम" or "साहेब बंदगी" inside normal verse lines
 */

const BARE_INVOCATION_LINE_RE =
  /^[🌹\s।|॥]*(?:सत्यनाम|ਸਤਯਨਾਮ|satyana?am)[🌹\s।|॥]*$/i;

const LEADING_INVOCATION_PREFIX_RE =
  /^[🌹\s]*(?:।{1,2}|॥|\|{1,2})\s*(?:सत्यनाम|ਸਤਯਨਾਮ|satyana?am)\s*(?:।{1,2}|॥|\|{1,2})\s*/i;

const BARE_CLOSING_BANDAGI_LINE_RE =
  /^[🙏\s।|॥]*(?:साहेब\s*ब[ंन्]+दगी\s*साहेब|ਸਾਹੇਬ\s*ਬੰਦਗੀ\s*ਸਾਹੇਬ|saheb\s*banda?g(?:ee|i)\s*saheb)[🙏\s।|॥]*$/i;

const BANDAGI_PHRASE_GLOBAL_RE =
  /(?:साहेब\s*ब[ंन्]+दगी\s*साहेब|ਸਾਹੇਬ\s*ਬੰਦਗੀ\s*ਸਾਹੇਬ|saheb\s*banda?g(?:ee|i)\s*saheb)/gi;

const TRAILING_SINGLE_BANDAGI_RE =
  /\s*(?:।{1,2}|॥|\|{1,2})\s*(?:साहेब\s*ब[ंन्]+दगी\s*साहेब|ਸਾਹੇਬ\s*ਬੰਦਗੀ\s*ਸਾਹੇਬ|saheb\s*banda?g(?:ee|i)\s*saheb)\s*(?:।{1,2}|॥|\|{1,2})[🙏\s]*$/i;

/**
 * Strips a redundant bracketed leading Satyanaam invocation prefix
 * from the very first line of a chapter/path (returns empty string if bare line).
 */
export function stripLeadingInvocationBanner(line: string): string {
  const trimmed = (line || '').trim();
  if (!trimmed) return '';
  if (BARE_INVOCATION_LINE_RE.test(trimmed)) return '';
  return trimmed.replace(LEADING_INVOCATION_PREFIX_RE, '').trim();
}

/**
 * Strips a single redundant trailing bracketed "Saheb Bandagi Saheb" banner
 * from the very last line of a chapter/path.
 * NEVER touches lines containing 2 or more occurrences (e.g., Samapan Vandna 3x).
 */
export function stripSingleTrailingBandagiBanner(line: string): string {
  const trimmed = (line || '').trim();
  if (!trimmed) return '';
  if (BARE_CLOSING_BANDAGI_LINE_RE.test(trimmed)) return '';

  const matches = trimmed.match(BANDAGI_PHRASE_GLOBAL_RE);
  if (!matches || matches.length !== 1) {
    // Preserve intentional multiple repetitions (like Samapan Vandna 3x)
    return line;
  }

  return trimmed.replace(TRAILING_SINGLE_BANDAGI_RE, '').trim();
}
