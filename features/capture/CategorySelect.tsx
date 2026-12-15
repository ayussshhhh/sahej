import { Check, ChevronDown } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { colors, typography } from '../../lib/theme/tokens';
import { CATEGORIES, CATEGORY_GROUPS } from './categories';

export function CategorySelect({ value, onChange, legacy = [] }: { value: string; onChange: (value: string) => void; legacy?: string[] }) {
  const [expanded, setExpanded] = useState(false);
  const [query, setQuery] = useState('');
  const custom = [...new Set([...legacy, value])].filter(label => label && !CATEGORIES.includes(label));
  const groups = [...CATEGORY_GROUPS, { label: 'Your existing categories', options: custom }];
  function choose(next: string) { onChange(next); setExpanded(false); setQuery(''); }
  return <View style={{ gap: 8 }}>
    <Text style={[typography.metadata, { color: colors.text.muted }]}>Category (optional)</Text>
    <Pressable accessibilityRole="combobox" accessibilityLabel="Category" accessibilityValue={{ text: value || 'Unresolved' }} accessibilityState={{ expanded }}
      onPress={() => setExpanded(!expanded)} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 52, padding: 14, borderRadius: 16, borderWidth: 1, borderColor: expanded ? colors.text.primary : colors.border, backgroundColor: colors.surface }}>
      <Text style={[typography.body, { flex: 1, color: value ? colors.text.primary : colors.text.muted }]}>{value || 'Choose a category'}</Text><ChevronDown size={18} color={colors.text.muted} />
    </Pressable>
    {expanded && <View style={{ backgroundColor: colors.surface, borderRadius: 16, padding: 12, borderWidth: 1, borderColor: colors.border }}>
      <TextInput accessibilityLabel="Search categories" value={query} onChangeText={setQuery} placeholder="Search categories…" placeholderTextColor={colors.text.muted}
        style={[typography.body, { color: colors.text.primary, padding: 10, minHeight: 48, borderBottomWidth: 1, borderColor: colors.border }]} />
      <ScrollView nestedScrollEnabled style={{ maxHeight: 235 }} keyboardShouldPersistTaps="handled">
        <Pressable accessibilityRole="button" accessibilityLabel="Leave unresolved" onPress={() => choose('')} style={{ minHeight: 48, justifyContent: 'center' }}><Text style={[typography.body, { color: colors.text.muted }]}>Leave unresolved</Text></Pressable>
        {groups.map(group => {
          const options = group.options.filter(option => option.toLowerCase().includes(query.toLowerCase().trim()));
          return options.length ? <View key={group.label}>
            <Text style={[typography.metadata, { color: colors.text.muted, paddingVertical: 8 }]}>{group.label}</Text>
            {options.map(option => <Pressable key={option} accessibilityRole="button" accessibilityLabel={`Choose ${option}`} accessibilityState={{ selected: value === option }} onPress={() => choose(option)} style={{ flexDirection: 'row', gap: 8, alignItems: 'center', minHeight: 48 }}>
              <Text style={[typography.body, { color: colors.text.primary, flex: 1 }]}>{option}</Text>{value === option && <Check size={18} color={colors.text.primary} />}
            </Pressable>)}
          </View> : null;
        })}
      </ScrollView>
    </View>}
  </View>;
}
