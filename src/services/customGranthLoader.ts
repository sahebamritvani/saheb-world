/**
 * Custom Granth Plain-Text Scripture Loader for Saheb World
 * Imports src/data/custom-granth.txt directly at startup and parses every [SLOT: ...] block
 * using the archetype Smart Paste parser, seamlessly merging with saheb-world-backup.json
 * and IndexedDB records without duplication.
 */

import customGranthRaw from '../data/custom-granth.txt?raw';
import { executeSmartMultiSlotPaste, splitSmartPasteRawBlocks } from './smartPasteParser';
import { AdminGranthSlotId } from './adminSlotInjectorStore';

export interface CustomGranthLoadResult {
  loaded: boolean;
  count: number;
  slots: AdminGranthSlotId[];
  summaryHi: string;
}

/**
 * Checks whether the plain-text file contains actual actionable [SLOT: ...] blocks
 * rather than just comments and explanatory notes.
 */
export function hasCustomGranthEntries(rawText: string = customGranthRaw): boolean {
  if (!rawText || !rawText.trim()) return false;
  const blocks = splitSmartPasteRawBlocks(rawText);
  if (blocks.length === 0) return false;
  return blocks.some((b) => /\[\s*(?:SLOT|TARGET_SLOT)\s*:\s*\d+/i.test(b));
}

/**
 * Returns raw content of custom-granth.txt
 */
export function getCustomGranthRaw(): string {
  return customGranthRaw;
}

/**
 * Parses and merges all entries from custom-granth.txt into their respective slots.
 * Updates matching records in place (by id, chapter, order, ang, etc.) and appends new ones.
 */
export async function loadCustomGranthScripture(
  rawText: string = customGranthRaw
): Promise<CustomGranthLoadResult> {
  if (!hasCustomGranthEntries(rawText)) {
    return {
      loaded: false,
      count: 0,
      slots: [],
      summaryHi: 'कस्टम ग्रंथ फ़ाइल में केवल निर्देश उपस्थित हैं, कोई प्रविष्टि नहीं।',
    };
  }

  try {
    const res = await executeSmartMultiSlotPaste(rawText, 'slot-1-nitnem');
    if (res.ok) {
      return {
        loaded: true,
        count: res.savedCount,
        slots: res.slotsTouched,
        summaryHi: res.summaryHi,
      };
    } else {
      return {
        loaded: false,
        count: 0,
        slots: [],
        summaryHi: res.errorHi || 'कस्टम ग्रंथ लोड करने में त्रुटि हुई।',
      };
    }
  } catch (err: any) {
    return {
      loaded: false,
      count: 0,
      slots: [],
      summaryHi: err?.message || 'कस्टम ग्रंथ लोड करने में अज्ञात त्रुटि।',
    };
  }
}
