import { NativePressable as Pressable } from './NativePressable';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { House, LayoutGrid, Globe2, UsersRound, CircleUserRound } from 'lucide-react-native';
import { Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ProfileAvatar } from './ProfileAvatar';
import { useLibrary } from '../features/capture/LibraryProvider';
import { colors } from '../lib/theme/tokens';
import { useAppLayout } from '../lib/theme/layout';

const icons = [House, LayoutGrid, Globe2, UsersRound, CircleUserRound];

export function FloatingTabBar({ state, descriptors, emitter, navigateToTab }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const { profile } = useLibrary();
  const { width } = useWindowDimensions();
  const { compact } = useAppLayout();
  return <View pointerEvents="box-none" style={{ position: 'absolute', left: 16, right: 16, bottom: Math.max(insets.bottom, 16), alignItems: 'center' }}>
    <View accessibilityRole="tablist" style={{ flexDirection: 'row', width: '100%', maxWidth: 450, borderRadius: 44, padding: 5,
      backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, boxShadow: '0 8px 28px #00000066' }}>
      {state.routes.map((route, index) => {
        const selected = state.index === index;
        const Icon = icons[index];
        const label = descriptors[route.key].options.title ?? route.name;
        return <Pressable key={route.key} accessibilityRole="tab" accessibilityLabel={label} accessibilityState={{ selected }}
          onPress={() => {
            const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
            if (!selected && !event.defaultPrevented) navigateToTab(route.key);
          }}
          onLongPress={() => emitter.emit({ type: 'tabLongPress', target: route.key })}
          style={({ pressed }) => ({ flex: 1, minHeight: compact ? 48 : 64, paddingVertical: compact ? 3 : 6, paddingHorizontal: 1, gap: compact ? 2 : 3, borderRadius: 36,
            alignItems: 'center', justifyContent: 'center', backgroundColor: selected ? colors.selected : 'transparent', opacity: pressed ? 0.65 : 1 })}>
          {index === 4 && (profile?.avatarData || profile?.avatarEmoji) ? <ProfileAvatar imageData={profile.avatarData} emoji={profile.avatarEmoji} backgroundColor={profile.avatarColor} name={profile.displayName} size={24} /> : <Icon size={24} color={selected ? colors.text.primary : colors.text.muted} strokeWidth={selected ? 2.6 : 1.8} fill={selected && index === 0 ? colors.text.primary : 'none'} />}
          <Text maxFontSizeMultiplier={1.25} style={{ fontFamily: 'BitcountGridSingle_600SemiBold', fontSize: width < 360 && label.length > 7 ? 9 : 11, lineHeight: 14, textAlign: 'center', width: '100%', color: selected ? colors.text.primary : colors.text.muted }}>{label}</Text>
        </Pressable>;
      })}
    </View>
  </View>;
}
