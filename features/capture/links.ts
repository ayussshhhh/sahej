import type { SharePayload } from 'expo-sharing';

export type CaptureSource = 'manual' | 'share' | 'note' | 'device-location';
export type PermissionScope = CaptureSource | 'link-previews';
export type PermissionOperation = 'offline-capture' | 'online-capture' | 'online-processing' | 'ai-processing' | 'sharing';
export type GrantState = 'granted' | 'denied' | 'unknown';
export type LinkDetails = { title: string; category: string; tags: string[]; folderIds?: string[] };
export type SavedLink = {
  id: string;
  url: string;
  title: string | null;
  category: string | null;
  capturedAt: string;
  tags: string[];
};

export function extractLink(text: string): string {
  const candidates = text.trim().match(/https?:\/\/[^\s<>"“”]+/gi) ?? [];
  if (candidates.length > 1) throw new Error('Share one link at a time.');
  const candidate = candidates[0];
  if (!candidate) throw new Error('Enter a valid http or https link.');
  try {
    const url = new URL(candidate);
    if (!url.hostname || url.username || url.password) throw new Error('Invalid link');
    return candidate;
  } catch {
    throw new Error('Enter a valid link without embedded login details.');
  }
}

export function linkFromPayloads(payloads: Pick<SharePayload, 'shareType' | 'value'>[]): string {
  if (payloads.length !== 1 || !['text', 'url'].includes(payloads[0].shareType)) {
    throw new Error('Share one web link to Sahej. Images and files are not supported.');
  }
  return extractLink(payloads[0].value);
}

export function domainFor(url: string): string {
  try { return new URL(url).hostname.replace(/^www\./, ''); }
  catch { return url; }
}

export function normalizeTags(tags: string[]): string[] {
  return [...new Set(tags.map(tag => tag.trim().toLowerCase()).filter(Boolean))];
}
