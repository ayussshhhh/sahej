import type { SavedLink } from '../capture/links';
import type { PlanSummary } from './presentation';

export function samplePlans(now: number): { upcoming: PlanSummary[]; past: PlanSummary[] } {
  const date = (days: number, hour: number) => { const value = new Date(now); value.setDate(value.getDate() + days); value.setHours(hour, 0, 0, 0); return value.toISOString(); };
  const links: SavedLink[] = [
    { id: 'sample-spot', title: 'Sample spot', url: 'https://example.com/', category: 'Places', tags: ['sample'], capturedAt: new Date(now).toISOString() },
    { id: 'sample-activity', title: 'Sample activity', url: 'https://example.org/', category: 'Events', tags: ['sample'], capturedAt: new Date(now).toISOString() },
  ];
  const plan = (id: string, title: string, days: number): PlanSummary => ({ id, title, startsAt: date(days, 10), endsAt: date(days, 16), location: 'Example city · sample location', linkIds: links.map(link => link.id), activities: ['Sample walk', 'Sample coffee break'], sample: true, sampleLinks: links });
  return { upcoming: [plan('sample-next', 'Sample: City afternoon', 1), plan('sample-later', 'Sample: A day outside', 2)], past: [plan('sample-past', 'Sample: Previous outing', -2)] };
}
