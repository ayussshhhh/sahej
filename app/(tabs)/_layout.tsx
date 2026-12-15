import { Tabs } from 'expo-router';
import { FloatingTabBar } from '../../components/FloatingTabBar';
import { colors } from '../../lib/theme/tokens';

export default function TabLayout() {
  return <Tabs tabBar={props => <FloatingTabBar {...props} />} screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.canvas }, tabBarHideOnKeyboard: true }}>
    <Tabs.Screen name="index" options={{ title: 'Home' }} />
    <Tabs.Screen name="plan" options={{ title: 'Plan' }} />
    <Tabs.Screen name="map" options={{ title: 'Map' }} />
    <Tabs.Screen name="community" options={{ title: 'Social' }} />
    <Tabs.Screen name="profile" options={{ title: 'Profile' }} />
  </Tabs>;
}
