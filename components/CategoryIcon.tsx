import { Bookmark, BookOpen, CircleHelp, Coffee, Disc3, Film, FolderOpen, Gamepad2, Globe, Heart, MapPin, Music, NotebookPen, ShoppingBag, Sparkles, Utensils, Dumbbell, type LucideIcon } from 'lucide-react-native';
import { colors } from '../lib/theme/tokens';

export function CategoryIcon({ name, size = 15, color = colors.text.muted }: { name: string; size?: number; color?: string }) {
  let Icon: LucideIcon = Sparkles;
  if (name === 'All') Icon = Bookmark;
  else if (name === 'Unresolved') Icon = CircleHelp;
  else if (name === 'Notes') Icon = NotebookPen;
  else if (/book|article|read|tutorial/i.test(name)) Icon = BookOpen;
  else if (/café|coffee|drink|bar/i.test(name)) Icon = Coffee;
  else if (/food|recipe|restaurant/i.test(name)) Icon = Utensils;
  else if (/film|TV|video/i.test(name)) Icon = Film;
  else if (/album/i.test(name)) Icon = Disc3;
  else if (/music/i.test(name)) Icon = Music;
  else if (/game|entertainment/i.test(name)) Icon = Gamepad2;
  else if (/travel|transport/i.test(name)) Icon = Globe;
  else if (/product|shop|market/i.test(name)) Icon = ShoppingBag;
  else if (/health|wellness|beauty/i.test(name)) Icon = Heart;
  else if (/sport|fitness|workout/i.test(name)) Icon = Dumbbell;
  else if (/place|hotel|accommodation|beach|park|nature|landmark|viewpoint|trail|venue|galler|nightlife|culture|business|government|education|service/i.test(name)) Icon = MapPin;
  else if (name === 'Folders') Icon = FolderOpen;
  return <Icon size={size} color={color} />;
}
