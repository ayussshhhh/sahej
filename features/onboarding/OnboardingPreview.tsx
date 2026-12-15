import { useEffect, useState } from 'react';
import { Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View, type ViewProps } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Sheet } from '../../components/Sheet';
import { Button } from '../../components/Button';
import { Field } from '../../components/Field';
import { AccountActions } from '../auth/AccountActions';
import { useAuth } from '../auth/AuthProvider';
import { colors, typography } from '../../lib/theme/tokens';

const APPS = ['Instagram', 'YouTube', 'Pinterest', 'TikTok', 'Browser', 'Other'];
const STEPS = ['Welcome to Sahej', 'What should we call you?', 'Where do you find your favourites?', 'A little about you', 'Make it yours', 'You’re ready to explore'];
function OnboardingPage({ children }: ViewProps) {
  return <SafeAreaView style={{ flex: 1, backgroundColor: colors.canvas }}><KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}><ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: 24, gap: 18 }}>{children}</ScrollView></KeyboardAvoidingView></SafeAreaView>;
}

export function OnboardingPreview({ onClose, fullScreen = false, onFinish }: { onClose: () => void; fullScreen?: boolean; onFinish?: (mode: string, name: string, apps: string[]) => Promise<void> }) {
  const auth = useAuth();
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [apps, setApps] = useState<string[]>([]);
  const [mode, setMode] = useState('local');
  const [saving, setSaving] = useState(false);
  const [failure, setFailure] = useState(false);
  useEffect(() => {
    if (onFinish && auth.session && step === 0) { setMode(auth.session.user.id); setStep(1); }
  }, [auth.session, onFinish, step]);
  const [age, setAge] = useState('');
  const validAge = /^\d{1,3}$/.test(age) && Number(age) > 0 && Number(age) <= 120;
  const next = () => setStep(value => onFinish && value === 3 ? 5 : value + 1);
  const Container = fullScreen ? OnboardingPage : Sheet;
  return <Container title="Onboarding preview" onClose={onClose}>
    <Text style={[typography.metadata, { color: colors.text.muted }]}>{onFinish ? 'Set up Sahej' : 'Preview only'} · {onFinish && step === 5 ? 5 : step + 1} of {onFinish ? 5 : STEPS.length}</Text>
    <Image source={require('../../icons/1_master_stores/sahej-icon-1024x1024-transparent-squircle.png')} accessibilityLabel="Sahej logo" style={{ width: step === 0 ? 152 : 74, height: step === 0 ? 152 : 74, alignSelf: 'center', marginVertical: 12, borderRadius: 22 }} />
    <Text accessibilityRole="header" style={[typography.screenHeading, { color: colors.text.primary }]}>{STEPS[step]}</Text>
    {step === 0 && <Text style={[typography.body, { color: colors.text.muted }]}>A home for the links, places and little things you want to come back to.</Text>}
    {step === 1 && <Field label="Your name" value={name} onChangeText={setName} autoCapitalize="words" maxLength={80} placeholder="First name or nickname" />}
    {step === 2 && <><Text style={[typography.body, { color: colors.text.muted }]}>Which apps do you save from most? Select all that apply.</Text><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>{APPS.map(option => <Pressable key={option} accessibilityRole="checkbox" accessibilityLabel={option} accessibilityState={{ checked: apps.includes(option) }} onPress={() => setApps(current => current.includes(option) ? current.filter(item => item !== option) : [...current, option])} style={{ minHeight: 48, borderRadius: 24, paddingHorizontal: 18, justifyContent: 'center', borderWidth: 1, borderColor: apps.includes(option) ? colors.text.primary : colors.border, backgroundColor: apps.includes(option) ? colors.selected : colors.surface }}><Text style={[typography.button, { color: colors.text.primary }]}>{option}</Text></Pressable>)}</View><Text style={[typography.metadata, { color: colors.text.muted }]}>This does not connect or import anything from that app.</Text></>}
    {step === 3 && <><Field label="Your age" value={age} onChangeText={setAge} keyboardType="number-pad" maxLength={3} placeholder="Age in years" /><Text style={[typography.metadata, { color: colors.text.muted }]}>Optional. Your age is not stored.</Text>{!!age && !validAge && <Text accessibilityRole="alert" style={[typography.metadata, { color: colors.error }]}>Enter a whole number between 1 and 120, or skip.</Text>}<Button label="Skip age" secondary onPress={next} /></>}
    {step === 4 && <Text style={[typography.body, { color: colors.text.muted }]}>Choose email login to back up your library, or set up locally. This preview does not create an account.</Text>}
    {step === 5 && <><Text style={[typography.body, { color: colors.text.primary }]}>{`Welcome${name.trim() ? `, ${name.trim()}` : ''}. A few saves can become something worth keeping.`}</Text><Text style={[typography.body, { color: colors.text.muted }]}>{onFinish ? 'Your name and app preferences will be saved on this device.' : 'Preview complete. These answers have not been saved.'}</Text></>}
    {onFinish && step === 0 && <><AccountActions /><Text style={[typography.body, { color: colors.text.muted }]}>Local setup has limited features. Your library stays on this device and is unavailable on other devices.</Text></>}
    {failure && <Text accessibilityRole="alert" style={{color: colors.error}}>Couldn’t finish setup. Please try again.</Text>}
    <Button label={onFinish && step === 0 ? 'Set up locally' : onFinish && step === 5 ? 'Open Sahej' : step === 0 ? 'Get started' : step === 4 ? 'Continue without an account' : step === 5 ? 'Finish preview' : 'Continue'} disabled={saving || (step === 1 && !name.trim()) || (step === 2 && !apps.length) || (step === 3 && !validAge)} onPress={async () => {
      if (step !== 5) { if (step === 0) setMode('local'); next(); return; }
      if (!onFinish) { onClose(); return; }
      setSaving(true); setFailure(false);
      try { await onFinish(mode, name.trim(), apps); } catch { setFailure(true); } finally { setSaving(false); }
    }} />
    {step > 0 && !saving && <Button label="Back" secondary onPress={() => setStep(value => onFinish && value === 5 ? 3 : value - 1)} />}
    {fullScreen && !onFinish && step !== 5 && <Button label="Exit preview" secondary onPress={onClose} />}
  </Container>;
}
