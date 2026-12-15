let delivery = 0;
export function redirectSystemPath({ path }: { path: string; initial: boolean }): string {
  try {
    const url = new URL(path, 'sahej://app');
    return url.protocol === 'sahej:' && url.hostname === 'expo-sharing' ? `/handle-share?delivery=${Date.now()}-${++delivery}` : path;
  } catch { return '/'; }
}
