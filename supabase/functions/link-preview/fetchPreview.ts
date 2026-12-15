import type { PreviewPayload } from './handler.ts';
const mediaHosts = ['scdn.co','spotifycdn.com','ytimg.com','sndcdn.com','vimeocdn.com','wikimedia.org','githubusercontent.com','developer.mozilla.org'];
const matches = (host: string, allowed: string[]) => allowed.some(value => host === value || host.endsWith(`.${value}`));
export async function boundedBytes(response: Response, limit: number): Promise<Uint8Array> {
  if (!response.ok || Number(response.headers.get('content-length') || 0) > limit || !response.body) throw new Error('Preview response unavailable.');
  const reader = response.body.getReader(); const chunks: Uint8Array[] = []; let size = 0;
  try { while (true) { const next = await reader.read(); if (next.done) break; size += next.value.length; if (size > limit) throw new Error('Preview response too large.'); chunks.push(next.value); } }
  finally { await reader.cancel(); }
  const bytes = new Uint8Array(size); let at = 0; for (const chunk of chunks) { bytes.set(chunk,at); at += chunk.length; } return bytes;
}
type Metadata = { title: string | null; description: string | null; image: string | null };
export function createPreviewFetcher(options: { fetcher?: typeof fetch; parseHtml: (html: string, url: string) => Metadata; websiteHosts: string[] }) {
  const request = options.fetcher || fetch;
  async function read(url: string, limit: number) { return boundedBytes(await request(url, { redirect: 'error', signal: AbortSignal.timeout(8000), headers: { 'User-Agent': 'SahejLinkPreview/0.1' } }), limit); }
  return async (input: string): Promise<PreviewPayload> => {
    const url = new URL(input); let endpoint: string | null = null;
    if (matches(url.hostname,['spotify.com','spotify.link'])) endpoint = `https://open.spotify.com/oembed?url=${encodeURIComponent(input)}`;
    else if (matches(url.hostname,['youtube.com','youtu.be'])) endpoint = `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(input)}`;
    else if (matches(url.hostname,['vimeo.com'])) endpoint = `https://vimeo.com/api/oembed.json?url=${encodeURIComponent(input)}`;
    else if (matches(url.hostname,['soundcloud.com'])) endpoint = `https://soundcloud.com/oembed?format=json&url=${encodeURIComponent(input)}`;
    let metadata: Metadata;
    if (endpoint) {
      const data: unknown = JSON.parse(new TextDecoder().decode(await read(endpoint,128000)));
      if (!data || typeof data !== 'object') throw new Error('Unsupported response.');
      const text = (key: string) => key in data && typeof data[key as keyof typeof data] === 'string' ? String(data[key as keyof typeof data]) : null;
      metadata = { title: text('title')?.slice(0,500) || null, description: text('author_name')?.slice(0,2000) || null, image: text('thumbnail_url') };
    } else {
      // Explicit operator allowlist avoids an unrestricted server-side URL fetcher/SSRF proxy.
      if (!matches(url.hostname,options.websiteHosts)) throw new Error('Website preview is not enabled for this host.');
      metadata = options.parseHtml(new TextDecoder().decode(await read(input,256000)), input);
    }
    let imageData: string | null = null;
    if (metadata.image) try {
      const image = new URL(metadata.image,input);
      if (image.protocol !== 'https:' || image.username || image.password || image.port && image.port !== '443' || !matches(image.hostname,mediaHosts)) throw new Error('Unsupported image host.');
      const bytes = await read(image.href,250000);
      const png = bytes[0] === 137 && bytes[1] === 80 && bytes[2] === 78 && bytes[3] === 71;
      const jpeg = bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255;
      const webp = new TextDecoder().decode(bytes.slice(0,4)) === 'RIFF' && new TextDecoder().decode(bytes.slice(8,12)) === 'WEBP';
      if (!png && !jpeg && !webp) throw new Error('Unsupported image type.');
      let binary = ''; for (const byte of bytes) binary += String.fromCharCode(byte);
      imageData = `data:image/${png ? 'png' : jpeg ? 'jpeg' : 'webp'};base64,${btoa(binary)}`;
    } catch { /* Text metadata remains usable when no eligible image can be cached. */ }
    return { title: metadata.title?.slice(0,500) || null, description: metadata.description?.slice(0,2000) || null, imageData };
  };
}
