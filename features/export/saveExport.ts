import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';

export async function saveExport(contents: string | Uint8Array, filename: string, mime: string, uti: string): Promise<void> {
  if (!await Sharing.isAvailableAsync()) throw new Error('Saving files is unavailable on this device.');
  const file = new File(Paths.cache, filename); file.create();
  try {
    file.write(contents);
    await Sharing.shareAsync(file.uri, { mimeType: mime, UTI: uti, dialogTitle: 'Save your Sahej links' });
  } finally { if (file.exists) file.delete(); }
}
