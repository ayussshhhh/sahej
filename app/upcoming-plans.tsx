import { useState } from 'react';
import { router } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import { ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PageHeader } from '../components/PageHeader';
import { IconButton } from '../components/IconButton';
import { UpcomingPlans } from '../features/plans/UpcomingPlans';
import { samplePlans } from '../features/plans/samples';
import { colors } from '../lib/theme/tokens';

export default function UpcomingPlansScreen() {
  const [samples] = useState(() => samplePlans(Date.now()));
  return <SafeAreaView style={{ flex: 1, backgroundColor: colors.canvas }}>
    <ScrollView contentContainerStyle={{ padding: 20, paddingTop: 8, paddingBottom: 40, gap: 20 }}>
      <PageHeader title="Upcoming plans" notifications={false} trailing={<IconButton label="Back to chat" onPress={() => router.canGoBack() ? router.back() : router.replace('/(tabs)/plan')}><ChevronLeft size={22} color={colors.text.primary} /></IconButton>} />
      <UpcomingPlans plans={samples.upcoming} />
    </ScrollView>
  </SafeAreaView>;
}
