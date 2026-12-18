/**
 * Safe Local Image Helper for Saheb World (Cloudinary Disabled)
 * Ensures any legacy Cloudinary links are safely neutralized while preserving app build.
 */

export function optimizeCloudinaryImageUrl(rawUrl: string | undefined | null): string {
  if (!rawUrl || typeof rawUrl !== 'string') return '';
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';

  // Neutralize any legacy Cloudinary URLs since Cloudinary is no longer used
  if (/cloudinary\.com/i.test(trimmed)) {
    return '';
  }

  return trimmed;
}

export function getRawCloudinaryUrl(url: string | undefined | null): string {
  if (!url || typeof url !== 'string') return '';
  if (/cloudinary\.com/i.test(url)) {
    return '';
  }
  return url.trim();
}
