import { OnboardingPreview } from "../../features/onboarding/OnboardingPreview";
import { expect, jest, test } from '@jest/globals';
import { renderRouter, screen } from 'expo-router/testing-library';
import { Stack } from 'expo-router';
import { fireEvent } from '@testing-library/react-native';
import TabLayout from '../../app/(tabs)/_layout';
import HomeScreen from '../../app/(tabs)/index';
import PlanScreen from '../../app/(tabs)/plan';
import MapScreen from '../../app/(tabs)/map';
import CommunityScreen from '../../app/(tabs)/community';
import ProfileScreen from '../../app/(tabs)/profile';
import OnboardingScreen from '../../app/onboarding';
import SettingsScreen from '../../app/settings';
import ChatHistoryScreen from '../../app/chat-history';
import UpcomingPlansScreen from '../../app/upcoming-plans';

jest.mock('../../features/capture/LibraryProvider', () => ({
  useLibrary: () => ({ links: [], error: null, refresh: jest.fn(), repository: {} }),
}));

test('PLATFORM: floating navigation opens all five pages with selected semantics', async () => {
  await renderRouter({ _layout: TabLayout, index: HomeScreen, plan: PlanScreen, map: MapScreen, community: CommunityScreen, profile: ProfileScreen });
  expect(screen.getByRole('header', { name: 'Sahej' })).toBeTruthy();
  for (const name of ['Plan', 'Map', 'Social', 'Profile', 'Home']) {
    await fireEvent.press(screen.getByRole('tab', { name }));
    expect(screen.getByRole('tab', { name, selected: true })).toBeTruthy();
    expect(screen.getByRole('header', { name: name === 'Home' ? 'Sahej' : name })).toBeTruthy();
  }
});

test('PLAN: switching Explore preserves the chat draft and shows honest empty saved categories', async () => {
  await renderRouter({ _layout: TabLayout, index: HomeScreen, plan: PlanScreen });
  await fireEvent.press(screen.getByRole('tab', { name: 'Plan' }));
  await fireEvent.changeText(screen.getByLabelText('Planning message'), 'A weekend away');
  await fireEvent.press(screen.getByRole('tab', { name: 'Explore' }));
  await fireEvent.press(screen.getByLabelText('Explore Recipes, 0 saves'));
  expect(screen.getByText('Save a link in Recipes to find it here. Explore uses your own library.')).toBeTruthy();
  await fireEvent.press(screen.getByLabelText('Close Recipes'));
  await fireEvent.press(screen.getByRole('tab', { name: 'Chat' }));
  expect(screen.getByDisplayValue('A weekend away')).toBeTruthy();
});

test('PERSONAL: drawer onboarding preview validates age and never claims to create an account', async () => {
  await renderRouter({ _layout: () => <Stack screenOptions={{ headerShown: false }} />, '(tabs)/_layout': TabLayout, '(tabs)/index': HomeScreen, settings: SettingsScreen, onboarding: OnboardingScreen });
  await fireEvent.press(screen.getByLabelText('Open menu'));
  await fireEvent.press(screen.getByRole('button', { name: 'Settings' }));
  expect(screen.queryByRole('button', { name: 'Notifications' })).toBeNull();
  await fireEvent.press(screen.getByRole('button', { name: 'Preview onboarding' }));
  await fireEvent.press(screen.getByRole('button', { name: 'Get started' }));
  expect(screen.getByRole('button', { name: 'Continue', disabled: true })).toBeTruthy();
  await fireEvent.changeText(screen.getByLabelText('Your name'), 'Ayush');
  await fireEvent.press(screen.getByRole('button', { name: 'Continue' }));
  await fireEvent.press(screen.getByRole('checkbox', { name: 'Instagram' }));
  await fireEvent.press(screen.getByRole('button', { name: 'Continue' }));
  await fireEvent.changeText(screen.getByLabelText('Your age'), 'abc');
  expect(screen.getByRole('button', { name: 'Continue', disabled: true })).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: 'Skip age' }));
  expect(screen.getByText(/This preview does not create an account/)).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: 'Continue without an account' }));
  expect(screen.getByText(/Welcome, Ayush/)).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: 'Finish preview' }));
  expect(screen.queryByLabelText('Your name')).toBeNull();
});

test('PLATFORM: only Home, Plan, Map, and Community have notification inboxes', async () => {
  await renderRouter({ _layout: TabLayout, index: HomeScreen, plan: PlanScreen, map: MapScreen, community: CommunityScreen, profile: ProfileScreen });
  for (const name of ['Home', 'Plan', 'Map', 'Social']) {
    await fireEvent.press(screen.getByRole('tab', { name }));
    await fireEvent.press(screen.getByRole('button', { name: 'Notifications' }));
    expect(screen.getByText('No notifications right now')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Close Notifications'));
  }
  await fireEvent.press(screen.getByRole('tab', { name: 'Profile' }));
  expect(screen.queryByRole('button', { name: 'Notifications' })).toBeNull();
});

test('PLAN: history and past-plan screens are reachable without inventing saved chats or plans', async () => {
  await renderRouter({ _layout: () => <Stack screenOptions={{ headerShown: false }} />, '(tabs)/_layout': TabLayout, '(tabs)/index': HomeScreen, '(tabs)/plan': PlanScreen, 'chat-history': ChatHistoryScreen });
  await fireEvent.press(screen.getByRole('tab', { name: 'Plan' }));
  await fireEvent.press(screen.getByRole('button', { name: 'View chat history' }));
  expect(screen.getByText('No saved chats yet')).toBeTruthy();
  expect(screen.queryByRole('button', { name: 'Notifications' })).toBeNull();
  await fireEvent.press(screen.getByRole('tab', { name: 'Past Plans' }));
  expect(screen.getByText('No past plans yet')).toBeTruthy();
});

test('PLAN: chat hides upcoming tiles, opens the plans page without resetting chat, and New chat restores the greeting', async () => {
  await renderRouter({ _layout: () => <Stack screenOptions={{ headerShown: false }} />, '(tabs)/_layout': TabLayout, '(tabs)/index': HomeScreen, '(tabs)/plan': PlanScreen, 'upcoming-plans': UpcomingPlansScreen });
  await fireEvent.press(screen.getByRole('tab', { name: 'Plan' }));
  const greeting = 'hey there, so what are we planning for today?';
  expect(screen.getByText(greeting)).toBeTruthy();
  expect(screen.queryByText(/Local UI samples|AI planning is not connected/)).toBeNull();
  await fireEvent.press(screen.getByRole('button', { name: 'View plan City afternoon' }));
  expect(screen.getByRole('alert')).toHaveTextContent(/This is not a saved plan. AI is not connected/);
  await fireEvent.press(screen.getByLabelText('Close Sample: City afternoon'));
  await fireEvent.changeText(screen.getByLabelText('Planning message'), 'A day at the coast');
  await fireEvent.press(screen.getByRole('button', { name: 'Send planning message' }));
  expect(screen.queryByText(greeting)).toBeNull(); expect(screen.queryByRole('button', { name: 'View plan City afternoon' })).toBeNull();
  expect(screen.getByText('A day at the coast')).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: 'Upcoming plans' }));
  expect(screen.getByRole('header', { name: 'Upcoming plans' })).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: 'Back to chat' }));
  expect(screen.getByText('A day at the coast')).toBeTruthy();
  await fireEvent.changeText(screen.getByLabelText('Planning message'), 'Another unsent thought');
  await fireEvent.press(screen.getByRole('button', { name: 'New chat' }));
  expect(screen.getByText(greeting)).toBeTruthy(); expect(screen.getByRole('button', { name: 'View plan City afternoon' })).toBeTruthy();
  expect(screen.queryByText('A day at the coast')).toBeNull(); expect(screen.getByLabelText('Planning message')).toHaveProp('value', '');
});

test('SHARE: Profile privacy guidelines do not enable publication while the audience decision is open', async () => {
  await renderRouter({ _layout: TabLayout, index: HomeScreen, profile: ProfileScreen });
  await fireEvent.press(screen.getByRole('tab', { name: 'Profile' }));
  await fireEvent.press(screen.getByLabelText('Account privacy'));
  expect(screen.getByText('Private · on this device')).toBeTruthy();
  expect(screen.queryByRole('switch')).toBeNull();
});

test('PLATFORM: full-screen onboarding entry exits into Home without changing the normal entry', async () => {
  await renderRouter({ _layout: () => <Stack screenOptions={{ headerShown: false }} />, '(tabs)/_layout': TabLayout, '(tabs)/index': HomeScreen, onboarding: OnboardingScreen }, { initialUrl: '/onboarding' });
  expect(screen.getByRole('header', { name: 'Welcome to Sahej' })).toBeTruthy();
  expect(screen.queryByRole('dialog')).toBeNull();
  await fireEvent.press(screen.getByRole('button', { name: 'Exit preview' }));
  expect(screen.getByRole('header', { name: 'Sahej' })).toBeTruthy();
  expect(screen.queryByText('Welcome to Sahej')).toBeNull();
});

test('PLATFORM: first-run setup requires an explicit mode and supports multiple app preferences', async () => {
  const finish = jest.fn(async (_mode: string, _name: string, _apps: string[]) => {});
  await renderRouter({ index: () => <OnboardingPreview onClose={() => {}} fullScreen onFinish={finish} /> });
  expect(screen.queryByRole('button', { name: 'Exit preview' })).toBeNull();
  expect(screen.getByRole('button', { name: 'Log in with email', disabled: true })).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: 'Set up locally' }));
  await fireEvent.changeText(screen.getByLabelText('Your name'), 'Ayush');
  await fireEvent.press(screen.getByRole('button', { name: 'Continue' }));
  for (const name of ['Instagram', 'YouTube']) await fireEvent.press(screen.getByRole('checkbox', { name }));
  await fireEvent.press(screen.getByRole('button', { name: 'Continue' }));
  await fireEvent.press(screen.getByRole('button', { name: 'Skip age' }));
  expect(finish).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByRole('button', { name: 'Open Sahej' }));
  expect(finish).toHaveBeenCalledWith('local', 'Ayush', ['Instagram', 'YouTube']);
});
