import { useIsFocused } from 'expo-router';
import { UsersRound, MessageCircle, ImageIcon } from 'lucide-react-native';
import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PageHeader } from '../../components/PageHeader';
import { colors, typography } from '../../lib/theme/tokens';

export default function CommunityScreen() {
  const focused = useIsFocused();
  if (!focused) return null;
  return <SafeAreaView edges={['top', 'left', 'right']} style={{ flex: 1, backgroundColor: colors.canvas }}>
    <ScrollView contentContainerStyle={{ padding: 20, paddingTop: 8, paddingBottom: 180, gap: 24 }}>
      <PageHeader title="Social" />
      <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center', paddingBottom: 14, borderBottomWidth: 1, borderColor: colors.border }}><UsersRound size={18} color={colors.text.primary} /><Text style={[typography.button, { color: colors.text.primary }]}>Social</Text></View>
      <View style={{ backgroundColor: colors.surface, borderRadius: 28, padding: 24, minHeight: 350, alignItems: 'center', justifyContent: 'center', gap: 20 }}>
        <View style={{ flexDirection: 'row', gap: 12 }}><View style={{ backgroundColor: colors.selected, borderRadius: 18, padding: 18 }}><ImageIcon size={25} color={colors.text.muted} /></View><View style={{ backgroundColor: colors.selected, borderRadius: 18, padding: 18 }}><MessageCircle size={25} color={colors.text.muted} /></View></View>
        <Text style={[typography.sectionHeading, { color: colors.text.primary, textAlign: 'center' }]}>No one has posted yet</Text>
        <Text style={[typography.body, { color: colors.text.muted, textAlign: 'center' }]}>New posts will appear here. For now, this space is quiet.</Text>
      </View>
    </ScrollView>
  </SafeAreaView>;
}
