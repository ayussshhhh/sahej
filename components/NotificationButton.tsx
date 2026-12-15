import { useState } from 'react';
import { Bell } from 'lucide-react-native';
import { Text, View } from 'react-native';
import { IconButton } from './IconButton';
import { Sheet } from './Sheet';
import { colors, typography } from '../lib/theme/tokens';

export function NotificationButton() {
  const [open, setOpen] = useState(false);
  return <><IconButton label="Notifications" onPress={() => setOpen(true)}><Bell size={22} color={colors.text.primary} /></IconButton>
    {open && <Sheet title="Notifications" onClose={() => setOpen(false)}><View style={{ paddingVertical: 32, alignItems: 'center', gap: 16 }}><Bell size={32} color={colors.text.muted} /><Text style={[typography.sectionHeading, { color: colors.text.primary, textAlign: 'center' }]}>No notifications right now</Text><Text style={[typography.body, { color: colors.text.muted, textAlign: 'center' }]}>You’re all caught up.</Text></View></Sheet>}
  </>;
}
