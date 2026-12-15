import * as ImagePicker from 'expo-image-picker';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { validateAvatar } from './avatar';

export async function pickAvatar(): Promise<string | null> {
  const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsMultipleSelection: false, allowsEditing: false, exif: false });
  if (result.canceled) return null;
  const asset = result.assets[0];
  if (!asset?.uri || !asset.width || !asset.height) throw new Error('Couldn’t read this photo. Choose another image.');
  const side = Math.min(asset.width, asset.height);
  const context = ImageManipulator.manipulate(asset.uri);
  try {
    context.crop({ originX: Math.floor((asset.width - side) / 2), originY: Math.floor((asset.height - side) / 2), width: side, height: side }).resize({ width: 384, height: 384 });
    const image = await context.renderAsync();
    try {
      const output = await image.saveAsync({ format: SaveFormat.JPEG, compress: 0.7, base64: true });
      if (!output.base64) throw new Error('Couldn’t prepare this photo.');
      const data = `data:image/jpeg;base64,${output.base64}`;
      validateAvatar(data); return data;
    } finally { image.release(); }
  } finally { context.release(); }
}
