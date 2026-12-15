import { expect, jest, test } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { UpcomingPlans } from '../../features/plans/UpcomingPlans';
import { PlanDetails } from '../../features/plans/PlanDetails';
import type { PlanSummary } from '../../features/plans/presentation';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { samplePlans } from '../../features/plans/samples';
const metrics = { frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 0, bottom: 0, left: 0, right: 0 } };

jest.mock('../../features/capture/LibraryProvider', () => ({ useLibrary: () => ({ links: [{ id: 'link', title: 'Saved café', url: 'https://example.com/cafe', category: 'Cafés', tags: ['coffee'], capturedAt: '' }] }) }));
const plan: PlanSummary = { id: 'plan', title: 'Coffee walk', startsAt: '2099-12-13T08:00:00Z', location: 'Saved neighbourhood', linkIds: ['link'], activities: ['Morning coffee'] };

test('PLAN: a plan tile opens details and reuses the Home saved-link preview', async () => {
  await render(<SafeAreaProvider initialMetrics={metrics}><UpcomingPlans plans={[plan]} /></SafeAreaProvider>);
  await fireEvent.press(screen.getByLabelText('View plan Coffee walk'));
  expect(screen.getByText('Saved neighbourhood · 1 spot · 1 activity')).toBeTruthy();
  await fireEvent.press(screen.getByLabelText('View details Saved café'));
  expect(screen.getByRole('header', { name: 'Link preview' })).toBeTruthy();
  expect(screen.getByText('https://example.com/cafe')).toBeTruthy();
});

test('PLAN: a missing saved item cannot open stale personal details', async () => {
  await render(<SafeAreaProvider initialMetrics={metrics}><PlanDetails plan={{ ...plan, linkIds: ['deleted'] }} onClose={() => {}} /></SafeAreaProvider>);
  expect(screen.getByText('Saved item unavailable')).toBeTruthy();
  expect(screen.queryByRole('button', { name: /View details/ })).toBeNull();
});

test('PLAN: local samples are labelled and cannot edit a synthetic item as a saved record', async () => {
  const sample = samplePlans(Date.now()).upcoming[0];
  await render(<SafeAreaProvider initialMetrics={metrics}><PlanDetails plan={sample} onClose={() => {}} /></SafeAreaProvider>);
  expect(screen.getByText(/Local sample for UI testing/)).toBeTruthy();
  await fireEvent.press(screen.getByLabelText('View details Sample spot'));
  expect(screen.getByText('Local sample item · not saved · no AI used')).toBeTruthy();
  expect(screen.queryByRole('button', { name: 'Edit details' })).toBeNull();
});
