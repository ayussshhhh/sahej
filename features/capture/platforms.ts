export type PlatformId = 'instagram' | 'youtube' | 'spotify' | 'tiktok' | 'x' | 'pinterest' | 'facebook' | 'apple-music' | 'soundcloud' | 'vimeo' | 'web';
const SOURCES: { id: PlatformId; name: string; hosts: string[]; color: string }[] = [
  { id: 'instagram', name: 'Instagram', hosts: ['instagram.com'], color: '#56304F' },
  { id: 'youtube', name: 'YouTube', hosts: ['youtube.com', 'youtu.be'], color: '#582A2B' },
  { id: 'spotify', name: 'Spotify', hosts: ['spotify.com', 'spotify.link'], color: '#174933' },
  { id: 'tiktok', name: 'TikTok', hosts: ['tiktok.com'], color: '#25434A' },
  { id: 'x', name: 'X', hosts: ['x.com', 'twitter.com'], color: '#333C49' },
  { id: 'pinterest', name: 'Pinterest', hosts: ['pinterest.com', 'pin.it'], color: '#56292F' },
  { id: 'facebook', name: 'Facebook', hosts: ['facebook.com', 'fb.watch'], color: '#243D60' },
  { id: 'apple-music', name: 'Apple Music', hosts: ['music.apple.com'], color: '#55303D' },
  { id: 'soundcloud', name: 'SoundCloud', hosts: ['soundcloud.com', 'on.soundcloud.com'], color: '#5B3625' },
  { id: 'vimeo', name: 'Vimeo', hosts: ['vimeo.com'], color: '#254C5C' },
];
export function detectPlatform(input: string): { id: PlatformId; name: string; domain: string; color: string } {
  try {
    const url = new URL(input);
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) throw new Error('Invalid URL');
    const domain = url.hostname.toLowerCase().replace(/^www\./, '');
    const source = SOURCES.find(item => item.hosts.some(host => domain === host || domain.endsWith(`.${host}`)));
    return source ? { ...source, domain } : { id: 'web', name: domain, domain, color: '#233B49' };
  } catch { return { id: 'web', name: 'Web link', domain: '', color: '#233B49' }; }
}
