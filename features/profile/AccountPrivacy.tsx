import { Text, View } from 'react-native';
import { Lock } from 'lucide-react-native';
import { Sheet } from '../../components/Sheet';
import { colors, typography } from '../../lib/theme/tokens';

export function AccountPrivacy({ onClose }: { onClose: () => void }) {
  return <Sheet title="Account privacy" onClose={onClose}>
    <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}><Lock size={22} color={colors.text.primary} /><Text style={[typography.linkTitle, { color: colors.text.primary }]}>Private · on this device</Text></View>
    <Text style={[typography.body, { color: colors.text.muted }]}>Account visibility is not connected yet. Your profile, saves, folders and notes remain local.</Text>
    <Text accessibilityRole="header" style={[typography.sectionHeading, { color: colors.text.primary }]}>Proposed account guidelines</Text>
    <Text style={[typography.body, { color: colors.text.primary }]}>Private: approve who can see the profile content you choose to share.</Text>
    <Text style={[typography.body, { color: colors.text.primary }]}>Open: anyone could see the profile content you explicitly publish. Changing account visibility would not publish existing saves or folders.</Text>
    <Text style={[typography.body, { color: colors.text.primary }]}>Personal notes, memories and device location stay private. Sharing requires a separate choice about the content and audience.</Text>
    <Text style={[typography.metadata, { color: colors.text.muted }]}>These are proposed Sahej rules. Public profile fields, follower approvals, age rules, and revocation must be agreed before enabling the private/open switch.</Text>
  </Sheet>;
}
