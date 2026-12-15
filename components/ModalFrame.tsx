import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../lib/theme/tokens';

export function ModalFrame({ children, onClose, label, half = false }: { children: ReactNode; onClose: () => void; label: string; half?: boolean }) {
  const insets = useSafeAreaInsets();
  return <Modal visible transparent animationType="slide" onRequestClose={onClose} supportedOrientations={['portrait', 'portrait-upside-down', 'landscape-left', 'landscape-right']} accessibilityViewIsModal>
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1, backgroundColor: '#00000099', justifyContent: 'flex-end', alignItems: 'center', paddingTop: insets.top + 12 }}>
      <Pressable accessible={false} tabIndex={-1} onPress={onClose} style={{ position: 'absolute', inset: 0 }} />
      <Pressable accessibilityRole="button" accessibilityLabel={`Dismiss ${label}`} onPress={onClose} style={{ flex: 1, width: '100%', minHeight: 12 }} />
      <View style={{ width: '100%', maxWidth: 640, maxHeight: half ? '55%' : '96%', minHeight: half ? '45%' : undefined, flexShrink: 1, backgroundColor: colors.canvas, borderTopLeftRadius: 28, borderTopRightRadius: 28, borderWidth: 1, borderColor: colors.border }}>
        {children}
      </View>
    </KeyboardAvoidingView>
  </Modal>;
}
