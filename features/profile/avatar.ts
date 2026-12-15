export const MAX_AVATAR_LENGTH = 350_000;
export function validateAvatar(data: string): void {
  if (data.length > MAX_AVATAR_LENGTH || !/^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]*={0,2}$/.test(data)) throw new Error('Choose a smaller photo. The local profile picture must be a JPEG under 250 KB.');
}
