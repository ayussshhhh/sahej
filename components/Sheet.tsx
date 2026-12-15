import type { ReactNode } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { X } from 'lucide-react-native';
import { colors, typography } from '../lib/theme/tokens';
import { ModalFrame } from './ModalFrame';

export function Sheet({ title, children, onClose, half = false }: { title: string; children: ReactNode; onClose: () => void; half?: boolean }) {
  const insets = useSafeAreaInsets();
  return <ModalFrame label={title} onClose={onClose} half={half}>
        <View style={{ alignSelf: 'center', width: 36, height: 4, borderRadius: 2, backgroundColor: colors.selected, marginTop: 10 }} />
        <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, gap: 8 }}>
          <Text accessibilityRole="header" style={[typography.sectionHeading, { color: colors.text.primary, flex: 1 }]}>{title}</Text>
          <Pressable accessibilityRole="button" accessibilityLabel={`Close ${title}`} onPress={onClose} style={{ minWidth: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center' }}><X size={20} color={colors.text.primary} /></Pressable>
        </View>
        <ScrollView style={{ flexShrink: 1 }} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: Math.max(insets.bottom, 20), gap: 18 }}>{children}</ScrollView>
  </ModalFrame>;
}
