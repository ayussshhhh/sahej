import { useRef, useState, type ComponentRef } from 'react';
import { router, useIsFocused } from 'expo-router';
import { ArrowUp } from 'lucide-react-native';
import { Keyboard, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppLayout } from '../../lib/theme/layout';
import { PageHeader } from '../../components/PageHeader';
import { SegmentedTabs } from '../../components/SegmentedTabs';
import { ExploreView } from '../../features/explore/ExploreView';
import { useLibrary } from '../../features/capture/LibraryProvider';
import { colors, typography } from '../../lib/theme/tokens';
import { UpcomingPlans } from '../../features/plans/UpcomingPlans';
import { Button } from '../../components/Button';
import { samplePlans } from '../../features/plans/samples';

export default function PlanScreen() {
  const focused = useIsFocused();
  const { profile = { displayName: '', username: '' } } = useLibrary();
  const [draft, setDraft] = useState('');
  const [tab, setTab] = useState<'Chat' | 'Explore'>('Chat');
  const [messages, setMessages] = useState<string[]>([]);
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const [samples] = useState(() => samplePlans(Date.now()));
  const insets = useSafeAreaInsets();
  const { navHeight } = useAppLayout();
  if (!focused) return null;
  const send = () => { if (draft.trim()) { setMessages([...messages, draft.trim()]); setDraft(''); } };
  return <SafeAreaView edges={['top', 'left', 'right']} style={{ flex: 1, backgroundColor: colors.canvas }}>
    <View style={{ paddingHorizontal: 20, paddingTop: 8, gap: 16, flexShrink: 0 }}><PageHeader title="Plan" /><SegmentedTabs options={['Chat', 'Explore']} value={tab} onChange={setTab} /></View>
    {tab === 'Explore' ? <ExploreView /> :
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1, paddingBottom: Math.max(insets.bottom, 16) + navHeight + 12 }}>
      <ScrollView ref={scroll} keyboardShouldPersistTaps="handled" contentContainerStyle={{ flexGrow: 1, padding: 20, paddingTop: 18, gap: 14 }}>
        {!messages.length ? <>
        <UpcomingPlans plans={samples.upcoming} />
        <View style={{ gap: 10 }}>
          <Text style={[typography.sectionHeading, { color: colors.text.primary }]}>{`hey ${profile.displayName || 'there'}, so what are we planning for today?`}</Text>
          <Text style={[typography.metadata, { color: colors.text.muted }]}>A space to begin with an idea.</Text>
        </View>
        </> : <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          <View style={{ flexGrow: 1, flexBasis: 150 }}><Button label="Upcoming plans" secondary onPress={() => router.push('/upcoming-plans')} /></View>
          <View style={{ flexGrow: 1, flexBasis: 150 }}><Button label="New chat" secondary onPress={() => { Keyboard.dismiss(); setMessages([]); setDraft(''); scroll.current?.scrollTo({ y: 0, animated: false }); }} /></View>
        </View>}
        {messages.map((message, index) => <View key={index} style={{ alignSelf: 'flex-end', maxWidth: '90%', backgroundColor: colors.selected, borderRadius: 22, padding: 16 }}><Text style={[typography.body, { color: colors.text.primary }]}>{message}</Text></View>)}
        {!!messages.length && <Text accessibilityLiveRegion="polite" style={[typography.metadata, { color: colors.text.muted }]}>Messages stay in this screen for this session.</Text>}
        <Button label="View chat history" secondary onPress={() => router.push('/chat-history')} />
      </ScrollView>
      <View style={{ marginHorizontal: 16, backgroundColor: colors.surface, borderRadius: 30, padding: 6, paddingLeft: 16, flexDirection: 'row', gap: 8, alignItems: 'center' }}>
        <TextInput accessibilityLabel="Planning message" value={draft} onChangeText={setDraft} onSubmitEditing={send} placeholder="What’s on your mind?" placeholderTextColor={colors.text.muted} style={[typography.body, { flex: 1, minWidth: 0, minHeight: 48, color: colors.text.primary }]} />
        <Pressable accessibilityRole="button" accessibilityLabel="Send planning message" accessibilityState={{ disabled: !draft.trim() }} disabled={!draft.trim()} onPress={send} style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: colors.text.primary, alignItems: 'center', justifyContent: 'center', opacity: draft.trim() ? 1 : 0.4 }}><ArrowUp size={22} color={colors.canvas} /></Pressable>
      </View>
    </KeyboardAvoidingView>}
  </SafeAreaView>;
}
