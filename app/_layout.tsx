import '../global.css';
import { BitcountGridDouble_400Regular } from '@expo-google-fonts/bitcount-grid-double/400Regular';
import { BitcountGridSingle_400Regular } from '@expo-google-fonts/bitcount-grid-single/400Regular';
import { BitcountGridSingle_500Medium } from '@expo-google-fonts/bitcount-grid-single/500Medium';
import { BitcountGridSingle_600SemiBold } from '@expo-google-fonts/bitcount-grid-single/600SemiBold';
import { useFonts } from 'expo-font';
import { SQLiteProvider } from 'expo-sqlite';
import { useState } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Text, View } from 'react-native';
import { APP_MAX_WIDTH } from '../lib/theme/layout';
import { colors, typography } from '../lib/theme/tokens';
import { migrateDatabase } from '../lib/db/schema';
import { LibraryProvider } from '../features/capture/LibraryProvider';
import { Button } from '../components/Button';
import { AuthProvider } from '../features/auth/AuthProvider';

import { LibraryUpload } from '../features/auth/LibraryUpload';
import { SetupGate } from '../features/onboarding/SetupGate';

export default function RootLayout() {
  const [databaseError, setDatabaseError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [loaded, error] = useFonts({
    BitcountGridDouble_400Regular,
    BitcountGridSingle_400Regular,
    BitcountGridSingle_500Medium,
    BitcountGridSingle_600SemiBold,
  });

  if (!loaded && !error) return null;

  return (
    <View style={{ flex: 1, backgroundColor: colors.canvas }}>
      <StatusBar style="light" />
      <View style={{ flex: 1, width: '100%', maxWidth: APP_MAX_WIDTH, alignSelf: 'center' }}>
        {databaseError ? <View style={{ flex: 1, justifyContent: 'center', padding: 24, gap: 20 }}>
          <Text accessibilityRole="alert" style={[typography.body, { color: colors.text.primary }]}>{"Couldn't open local storage. Your saved data has not been deleted."}</Text>
          <Button label="Try again" onPress={() => { setDatabaseError(false); setAttempt(value => value + 1); }} />
        </View> : <SQLiteProvider key={attempt} databaseName="sahej.db" onInit={migrateDatabase} onError={() => setDatabaseError(true)}>
          <LibraryProvider><AuthProvider><LibraryUpload /><SetupGate>
            <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.canvas } }}>
              <Stack.Screen name="(tabs)" />
              <Stack.Screen name="handle-share" />
              <Stack.Screen name="onboarding" />
            </Stack>
          </SetupGate></AuthProvider></LibraryProvider>
        </SQLiteProvider>}
      </View>
    </View>
  );
}
