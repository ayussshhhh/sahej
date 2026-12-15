import { useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { ChevronLeft, History } from 'lucide-react-native';
import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PageHeader } from '../components/PageHeader';
import { IconButton } from '../components/IconButton';
import { SegmentedTabs } from '../components/SegmentedTabs';
import { colors, typography } from '../lib/theme/tokens';
import { Button } from '../components/Button';
import { Sheet } from '../components/Sheet';
import { samplePlans } from '../features/plans/samples';
import { PlanDetails } from '../features/plans/PlanDetails';
import type { PlanSummary } from '../features/plans/presentation';

export default function ChatHistoryScreen() {
  const [tab, setTab] = useState<'History' | 'Past Plans'>('History');
  const { sample } = useLocalSearchParams<{ sample?: string }>();
  const [samples] = useState(() => samplePlans(Date.now()));
  const [selected, setSelected] = useState<PlanSummary | null>(null);
  const [chatOpen, setChatOpen] = useState(false);
  const demo = sample === '1';
  return <SafeAreaView style={{ flex: 1, backgroundColor: colors.canvas }}><ScrollView contentContainerStyle={{ padding: 20, paddingTop: 8, gap: 22, paddingBottom: 40 }}>
    <PageHeader title="Chats" notifications={false} trailing={<IconButton label="Back to Plan" onPress={() => router.canGoBack() ? router.back() : router.replace('/(tabs)/plan')}><ChevronLeft size={22} color={colors.text.primary} /></IconButton>} />
    <SegmentedTabs options={['History', 'Past Plans']} value={tab} onChange={setTab} />
    {demo ? <><Text style={[typography.body, { color: colors.unresolved }]}>Local sample history for UI testing. These are not saved chats or plans. No AI was used.</Text>
      {tab === 'History' ? <Button label="Sample chat: plan an afternoon" secondary onPress={() => setChatOpen(true)} /> : samples.past.map(plan => <View key={plan.id} style={{ padding: 18, borderRadius: 22, backgroundColor: colors.surface, gap: 12 }}><Text style={[typography.metadata, { color: colors.text.muted }]}>{new Date(plan.startsAt).toLocaleString()}</Text><Button label={plan.title} secondary onPress={() => setSelected(plan)} /></View>)}
    </> : <View style={{ minHeight: 300, backgroundColor: colors.surface, borderRadius: 26, padding: 24, alignItems: 'center', justifyContent: 'center', gap: 18 }}><History size={28} color={colors.text.muted} /><Text style={[typography.sectionHeading, { color: colors.text.primary, textAlign: 'center' }]}>{tab === 'History' ? 'No saved chats yet' : 'No past plans yet'}</Text><Text style={[typography.body, { color: colors.text.muted, textAlign: 'center' }]}>{tab === 'History' ? 'Saved chat history is not available yet. Current messages last for this session.' : 'Completed plans will appear here when plans are available.'}</Text></View>}
  </ScrollView>
    {selected && <PlanDetails plan={selected} onClose={() => setSelected(null)} />}
    {chatOpen && !selected && <Sheet title="Sample chat" onClose={() => setChatOpen(false)}><Text style={[typography.metadata, { color: colors.unresolved }]}>Local UI sample · not saved · no AI used</Text><Text style={[typography.body, { color: colors.text.primary }]}>Example prompt: Plan a relaxed afternoon.</Text><Text style={[typography.body, { color: colors.text.muted }]}>No AI response was generated. Open the example plan to review the detail layout.</Text><Button label="View sample plan" onPress={() => setSelected(samples.upcoming[0])} /></Sheet>}
  </SafeAreaView>;
}
