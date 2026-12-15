import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { ArrowUpRight } from 'lucide-react-native';
import { Sheet } from '../../components/Sheet';
import { useLibrary } from '../capture/LibraryProvider';
import { CaptureSheet } from '../capture/CaptureSheet';
import type { SavedLink } from '../capture/links';
import { LinkPreview } from '../library/LinkPreview';
import type { PlanSummary } from './presentation';
import { colors, typography } from '../../lib/theme/tokens';

export function PlanDetails({ plan, onClose }: { plan: PlanSummary; onClose: () => void }) {
  const { links } = useLibrary();
  const [preview, setPreview] = useState<SavedLink | null>(null);
  const [editing, setEditing] = useState<SavedLink | null>(null);
  const displayLinks = plan.sample ? plan.sampleLinks || [] : links;
  if (preview) return <LinkPreview link={preview} sample={plan.sample} onClose={() => setPreview(null)} onEdit={() => { setEditing(preview); setPreview(null); }} />;
  if (editing) return <CaptureSheet source="manual" initialSaved={editing} onClose={() => setEditing(null)} />;
  return <Sheet title={plan.title} onClose={onClose}>
    {plan.sample && <Text accessibilityRole="alert" style={[typography.body, { color: colors.unresolved }]}>Local sample for UI testing. This is not a saved plan. AI is not connected and no plan was generated. Dates and places are examples.</Text>}
    <Text style={[typography.body, { color: colors.text.primary }]}>{new Date(plan.startsAt).toLocaleString()}{plan.endsAt ? ` – ${new Date(plan.endsAt).toLocaleString()}` : ''}</Text>
    <Text style={[typography.body, { color: colors.text.muted }]}>{plan.location} · {plan.linkIds.length} {plan.linkIds.length === 1 ? 'spot' : 'spots'} · {plan.activities.length} {plan.activities.length === 1 ? 'activity' : 'activities'}</Text>
    {plan.activities.map((activity, index) => <Text key={index} style={[typography.body, { color: colors.text.primary }]}>{activity}</Text>)}
    {plan.linkIds.map((id, index) => { const link = displayLinks.find(item => item.id === id); return <View key={`${id}-${index}`} style={{ backgroundColor: colors.surface, padding: 16, borderRadius: 18, gap: 10 }}><Text style={[typography.linkTitle, { color: colors.text.primary }]}>{link?.title || link?.url || 'Saved item unavailable'}</Text>{link && <Pressable accessibilityRole="button" accessibilityLabel={`View details ${link.title || link.url}`} onPress={() => setPreview(link)} style={{ minHeight: 48, flexDirection: 'row', gap: 8, alignItems: 'center' }}><Text style={[typography.button, { color: colors.text.primary }]}>View details</Text><ArrowUpRight size={18} color={colors.text.primary} /></Pressable>}</View>; })}
  </Sheet>;
}
