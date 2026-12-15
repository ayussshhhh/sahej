import { Text, TextInput, View, type TextInputProps } from 'react-native';
import { colors, typography } from '../lib/theme/tokens';

export function Field({ label, style, ...props }: TextInputProps & { label: string }) {
  return <View style={{ gap: 8 }}>
    <Text style={[typography.metadata, { color: colors.text.muted }]}>{label}</Text>
    <TextInput {...props} accessibilityLabel={label} placeholderTextColor={colors.text.muted}
      style={[typography.body, { color: colors.text.primary, borderColor: colors.border, borderWidth: 1,
        backgroundColor: colors.surface, borderRadius: 16, padding: 14,
        minHeight: props.multiline ? Math.max(52, (props.numberOfLines ?? 4) * typography.body.lineHeight + 28) : 52,
        textAlignVertical: props.multiline ? 'top' : 'center' }, style]} />
  </View>;
}
