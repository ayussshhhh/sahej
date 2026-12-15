import { createElement } from 'react';
import { Pressable, type PressableProps } from 'react-native';

// NativeWind 4's native JSX wrapper flattens style callbacks before Pressable
// can evaluate them. Render the RN control directly so pressed-state styles,
// layout, disabled feedback and touch targets survive in standalone builds.
// The explicit opt-out is necessary: its Babel plugin also rewrites createElement.
// Keep NativeWind enabled for components that use className.
export function NativePressable(props: PressableProps) {
  const nativeProps: PressableProps & { cssInterop: false } = { ...props, cssInterop: false };
  return createElement(Pressable, nativeProps);
}
