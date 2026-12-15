export function checkAuthConfiguration(url?: string, key?: string): string | null {
  if (!url || !key) return 'Supabase project URL and publishable key are not configured.';
  try {
    const parsed = new URL(url);
    if (parsed.username || parsed.password || !(parsed.protocol === 'https:' || parsed.protocol === 'http:' && ['localhost','127.0.0.1','[::1]'].includes(parsed.hostname))) return 'Use your HTTPS Supabase project URL.';
    if (key.startsWith('sb_publishable_')) return null;
    if (key.startsWith('sb_secret_')) return 'A server secret cannot be used in the app. Use the publishable key.';
    const payload = JSON.parse(atob(key.split('.')[1].replace(/-/g,'+').replace(/_/g,'/')));
    if (payload.role !== 'anon') return 'Only a publishable or legacy anon key may be used in the app.';
    return null;
  } catch { return 'Invalid Supabase configuration. Use the project URL and publishable key.'; }
}
