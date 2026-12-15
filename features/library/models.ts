export type Folder = { id: string; name: string; icon?: string; linkIds: string[]; noteIds: string[] };
export type PersonalNote = { id: string; title: string; body: string; createdAt: string };
export type LocalProfile = { displayName: string; username: string; avatarData?: string | null; avatarEmoji?: string | null; avatarColor?: string | null };
