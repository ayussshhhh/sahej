import type { ReactNode } from 'react';
import { View } from 'react-native';
import { ScreenHeading } from './ScreenHeading';
import { NotificationButton } from './NotificationButton';

export function PageHeader({ title, leading, trailing, notifications = true }: { title: string; leading?: ReactNode; trailing?: ReactNode; notifications?: boolean }) {
  return <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 48 }}>{leading}<View style={{ flex: 1, minWidth: 0 }}><ScreenHeading>{title}</ScreenHeading></View>{trailing}{notifications && <NotificationButton />}</View>;
}
