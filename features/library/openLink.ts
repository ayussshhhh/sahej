import { Linking, Platform } from 'react-native';

export async function openLink(input: string): Promise<void> {
  const url = new URL(input);
  if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password) throw new Error('This link cannot be opened.');
  // The destination is contacted only after the user explicitly presses Open.
  if (Platform.OS === 'web') {
    window.open(url.href, '_blank', 'noopener,noreferrer');
  } else await Linking.openURL(url.href);
}
