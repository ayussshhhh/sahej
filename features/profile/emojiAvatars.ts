export const AVATAR_EMOJIS = ['🌻', '🌿', '🌙', '☀️', '🌊', '🍀', '🦋', '🐱', '🐶', '🐼', '🦊', '🐧', '🐢', '🐳', '🍒', '🥑', '☕', '🍕', '🎧', '📚', '🎨', '🎮', '🚀', '🏔️'] as const;
export const AVATAR_COLORS = [
  { value: '#D9E8C4', name: 'Sage' }, { value: '#C6DBF3', name: 'Sky' },
  { value: '#E6D3F5', name: 'Lavender' }, { value: '#F4D1D8', name: 'Rose' },
  { value: '#F4DEAC', name: 'Sand' }, { value: '#F3C8AD', name: 'Peach' },
  { value: '#BEE5DD', name: 'Mint' }, { value: '#D4D8E0', name: 'Slate' },
] as const;
export function validateEmojiAvatar(emoji: string, color: string) {
  if (!(AVATAR_EMOJIS as readonly string[]).includes(emoji) || !AVATAR_COLORS.some(item => item.value === color)) throw new Error('Choose an available emoji and background colour.');
}
