import type { SavedLink } from '../capture/links';
// Presentation contract only; sample content never enters the user's database.
export type PlanSummary = { id: string; title: string; startsAt: string; endsAt?: string; location: string; linkIds: string[]; activities: string[]; sample?: boolean; sampleLinks?: SavedLink[] };
export function upcomingPlans(plans: PlanSummary[], now: number): PlanSummary[] {
  return plans.filter(plan => Number.isFinite(Date.parse(plan.startsAt)) && Date.parse(plan.endsAt || plan.startsAt) >= now)
    .sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt) || a.id.localeCompare(b.id)).slice(0, 2);
}
export function pastPlans(plans: PlanSummary[], now: number): PlanSummary[] {
  return plans.filter(plan => Number.isFinite(Date.parse(plan.startsAt)) && Date.parse(plan.endsAt || plan.startsAt) < now)
    .sort((a, b) => Date.parse(b.endsAt || b.startsAt) - Date.parse(a.endsAt || a.startsAt));
}
