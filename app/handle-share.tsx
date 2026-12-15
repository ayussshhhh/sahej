import { router, useLocalSearchParams } from 'expo-router';
import { clearSharedPayloads, getSharedPayloads } from 'expo-sharing';
import { useMemo } from 'react';
import { Platform, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '../components/Button';
import { ScreenHeading } from '../components/ScreenHeading';
import { CaptureSheet } from '../features/capture/CaptureSheet';
import { linkFromPayloads } from '../features/capture/links';
import { colors, typography } from '../lib/theme/tokens';

export default function HandleShareScreen() {
  const { delivery = 'initial' } = useLocalSearchParams<{ delivery?: string }>();
  // Deliberately avoid useIncomingShare: that hook resolves metadata over the network.
  const incoming = useMemo(() => {
    try {
      if (Platform.OS === 'web') throw new Error('Receive shared links in the installed Android or iOS app.');
      return { delivery, url: linkFromPayloads(getSharedPayloads()), error: null };
    } catch (cause) {
      return { delivery, url: null, error: cause instanceof Error ? cause.message : "Couldn't read this shared link." };
    }
  }, [delivery]);
  function close() {
    if (Platform.OS !== 'web') clearSharedPayloads();
    router.replace('/(tabs)');
  }
  return <SafeAreaView style={{ flex: 1, backgroundColor: colors.canvas }}>
    <View style={{ padding: 24, gap: 24 }}>
      <ScreenHeading>Save to Sahej</ScreenHeading>
      {incoming.error && <><Text accessibilityRole="alert" style={[typography.body, { color: colors.text.muted }]}>{incoming.error}</Text><Button label="Back to Home" onPress={close} /></>}
    </View>
    {incoming.url && <CaptureSheet key={incoming.delivery} source="share" initialUrl={incoming.url} onCaptured={clearSharedPayloads} onClose={close} />}
  </SafeAreaView>;
}
