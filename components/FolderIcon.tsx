import { BookOpen, Briefcase, Coffee, FolderOpen, Heart, Music, Plane, Utensils } from 'lucide-react-native';
import { colors } from '../lib/theme/tokens';
import { isFolderIcon, type FolderIconName } from '../features/library/folderIcons';

const ICONS: Record<FolderIconName, typeof FolderOpen> = { folder: FolderOpen, travel: Plane, heart: Heart, food: Utensils, books: BookOpen, music: Music, work: Briefcase, coffee: Coffee };

export function FolderIcon({ name, size = 27, color = colors.text.muted }: { name?: string; size?: number; color?: string }) {
  const Icon = ICONS[name && isFolderIcon(name) ? name : 'folder'];
  return <Icon size={size} color={color} />;
}
