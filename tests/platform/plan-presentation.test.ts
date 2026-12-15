import { expect, test } from '@jest/globals';
import { pastPlans, upcomingPlans, type PlanSummary } from '../../features/plans/presentation';

const plan = (id: string, startsAt: string, endsAt?: string): PlanSummary => ({ id, title: id, startsAt, endsAt, location: 'Saved location', linkIds: [], activities: [] });

test('PLAN: closest two plans compare absolute instants across timezones and include ongoing plans', () => {
  const now = Date.parse('2026-12-13T12:00:00+05:30');
  const plans = [plan('later', '2026-12-15T10:00:00+05:30'), plan('past', '2026-12-12T10:00:00+05:30'), plan('next', '2026-12-13T08:00:00Z'), plan('ongoing', '2026-12-13T06:00:00Z', '2026-12-13T07:00:00Z'), plan('bad', 'invalid')];
  expect(upcomingPlans(plans, now).map(item => item.id)).toEqual(['ongoing', 'next']);
  expect(pastPlans(plans, now).map(item => item.id)).toEqual(['past']);
  expect(upcomingPlans([], now)).toEqual([]);
});
