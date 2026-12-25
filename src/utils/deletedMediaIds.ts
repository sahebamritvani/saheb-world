export const DELETED_MEDIA_IDS_STORAGE_KEY = 'saheb_world_deleted_media_ids_v1';

function normalizeToken(value?: string | null): string {
  return typeof value === 'string' ? value.trim() : '';
}

export function getDeletedMediaIds(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(DELETED_MEDIA_IDS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return Array.from(
      new Set(
        parsed
          .map((v) => (typeof v === 'string' ? v.trim() : ''))
          .filter(Boolean)
      )
    );
  } catch {
    return [];
  }
}

export function getDeletedMediaIdSet(): Set<string> {
  return new Set(getDeletedMediaIds());
}

export function addDeletedMediaId(...idsOrUrls: Array<string | undefined | null>): string[] {
  if (typeof window === 'undefined') return [];
  const nextSet = getDeletedMediaIdSet();
  let changed = false;

  for (const raw of idsOrUrls) {
    const token = normalizeToken(raw);
    if (!token) continue;
    if (!nextSet.has(token)) {
      nextSet.add(token);
      changed = true;
    }
    const lower = token.toLowerCase();
    if (lower !== token && !nextSet.has(lower)) {
      nextSet.add(lower);
      changed = true;
    }
  }

  const result = Array.from(nextSet);
  if (changed) {
    try {
      localStorage.setItem(DELETED_MEDIA_IDS_STORAGE_KEY, JSON.stringify(result));
    } catch {
      // Ignore storage quota errors gracefully
    }
    try {
      window.dispatchEvent(new CustomEvent('sahebworld:deleted-media-updated', { detail: { count: result.length } }));
    } catch {
      // Ignore event dispatch errors
    }
  }
  return result;
}

export function mergeDeletedMediaIds(incoming: unknown): string[] {
  if (!Array.isArray(incoming)) return getDeletedMediaIds();
  const valid = incoming.filter((v): v is string => typeof v === 'string' && v.trim().length > 0);
  if (valid.length === 0) return getDeletedMediaIds();
  return addDeletedMediaId(...valid);
}

export function isMediaItemDeleted(item?: {
  id?: string | null;
  mediaUrl?: string | null;
  imageUrl?: string | null;
  url?: string | null;
} | null): boolean {
  if (!item) return true;
  const deletedSet = getDeletedMediaIdSet();
  if (deletedSet.size === 0) return false;

  const candidates = [item.id, item.mediaUrl, item.imageUrl, item.url]
    .map(normalizeToken)
    .filter(Boolean);

  for (const candidate of candidates) {
    if (deletedSet.has(candidate) || deletedSet.has(candidate.toLowerCase())) {
      return true;
    }
  }
  return false;
}
