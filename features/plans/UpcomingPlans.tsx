import { useEffect, useState } from 'react';
import { AppState, Pressable, Text, View, useWindowDimensions } from 'react-native';
import { CalendarDays, MapPin } from 'lucide-react-native';
import { upcomingPlans, type PlanSummary } from './presentation';
import { PlanDetails } from './PlanDetails';
import { GlobeArtwork } from '../../components/GlobeArtwork';
import { colors, typography } from '../../lib/theme/tokens';

export function UpcomingPlans({ plans }: { plans: PlanSummary[] }) {
  const [now, setNow] = useState(Date.now);
  const { width, fontScale } = useWindowDimensions();
  const stacked = width < 280 || fontScale > 1.5;
  const [selected, setSelected] = useState<PlanSummary | null>(null);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30_000);
    const listener = AppState.addEventListener('change', state => { if (state === 'active') setNow(Date.now()); });
    return () => { clearInterval(timer); listener.remove(); };
  }, []);
  const plansToShow = upcomingPlans(plans, now);
  const title = (plan: PlanSummary) => plan.sample ? plan.title.replace(/^Sample:\s*/, '') : plan.title;
  return <View style={{ gap: 12 }}><Text accessibilityRole="header" style={[typography.sectionHeading, { color: colors.text.primary }]}>Coming up</Text>
    {!plansToShow.length ? <View style={{ backgroundColor: colors.surface, borderRadius: 22, padding: 18, gap: 10 }}><CalendarDays size={24} color={colors.text.muted} /><Text style={[typography.linkTitle, { color: colors.text.primary }]}>No upcoming plans yet</Text><Text style={[typography.metadata, { color: colors.text.muted }]}>Your two closest upcoming plans will appear here once plans are available.</Text></View> : <View style={{ flexDirection: stacked ? 'column' : 'row', gap: 12 }}>{plansToShow.map((plan, index) => <Pressable key={plan.id} accessibilityRole="button" accessibilityLabel={`View plan ${title(plan)}`} onPress={() => setSelected(plan)} style={{ flex: 1, minWidth: 0, minHeight: 170, overflow: 'hidden', backgroundColor: index === 0 ? '#183A50' : '#254333', borderRadius: 22, padding: 14, gap: 8 }}><View pointerEvents="none" style={{ position: 'absolute', right: -50, top: -25, opacity: 0.45 }}><GlobeArtwork size={170} longitude={index ? -20 : 65} /></View><Text numberOfLines={2} style={[typography.linkTitle, { color: colors.text.primary }]}>{title(plan)}</Text><Text style={[typography.metadata, { color: colors.text.muted }]}>{new Date(plan.startsAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}{' · '}{new Date(plan.startsAt).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })}</Text><View style={{ flexDirection: 'row', gap: 6 }}><MapPin size={15} color={colors.text.muted} /><Text style={[typography.metadata, { color: colors.text.muted, flex: 1 }]}>{plan.location} · {plan.linkIds.length} {plan.linkIds.length === 1 ? 'spot' : 'spots'}</Text></View></Pressable>)}</View>}
    {selected && <PlanDetails plan={selected} onClose={() => setSelected(null)} />}
  </View>;
}
