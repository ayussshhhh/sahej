import { useState } from 'react';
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

export function OnboardingPreview({ onClose, fullScreen = false }: { onClose: () => void; fullScreen?: boolean }) {
  const auth = useAuth();
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [app, setApp] = useState('');
  const [age, setAge] = useState('');
  const [google, setGoogle] = useState(false);
  const validAge = /^\d{1,3}$/.test(age) && Number(age) > 0 && Number(age) <= 120;
  const next = () => setStep(value => value + 1);
  const Container = fullScreen ? OnboardingPage : Sheet;
  return <Container title="Onboarding preview" onClose={onClose}>
    <Text style={[typography.metadata, { color: colors.text.muted }]}>Preview only · {step + 1} of {STEPS.length}</Text>
    <Image source={require('../../icons/1_master_stores/sahej-icon-1024x1024-transparent-squircle.png')} accessibilityLabel="Sahej logo" style={{ width: step === 0 ? 152 : 74, height: step === 0 ? 152 : 74, alignSelf: 'center', marginVertical: 12, borderRadius: 22 }} />
    <Text accessibilityRole="header" style={[typography.screenHeading, { color: colors.text.primary }]}>{STEPS[step]}</Text>
    {step === 0 && <Text style={[typography.body, { color: colors.text.muted }]}>A home for the links, places and little things you want to come back to.</Text>}
    {step === 1 && <Field label="Your name" value={name} onChangeText={setName} autoCapitalize="words" maxLength={80} placeholder="First name or nickname" />}
    {step === 2 && <><Text style={[typography.body, { color: colors.text.muted }]}>Which app do you save from most?</Text><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>{APPS.map(option => <Pressable key={option} accessibilityRole="radio" accessibilityLabel={option} accessibilityState={{ checked: app === option }} onPress={() => setApp(option)} style={{ minHeight: 48, borderRadius: 24, paddingHorizontal: 18, justifyContent: 'center', borderWidth: 1, borderColor: app === option ? colors.text.primary : colors.border, backgroundColor: app === option ? colors.selected : colors.surface }}><Text style={[typography.button, { color: colors.text.primary }]}>{option}</Text></Pressable>)}</View><Text style={[typography.metadata, { color: colors.text.muted }]}>This does not connect or import anything from that app.</Text></>}
    {step === 3 && <><Field label="Your age" value={age} onChangeText={setAge} keyboardType="number-pad" maxLength={3} placeholder="Age in years" /><Text style={[typography.metadata, { color: colors.text.muted }]}>Optional in this preview. Your answer is discarded when you close it. Age eligibility and account rules still need to be defined.</Text>{!!age && !validAge && <Text accessibilityRole="alert" style={[typography.metadata, { color: colors.error }]}>Enter a whole number between 1 and 120, or skip.</Text>}<Button label="Skip age" secondary onPress={next} /></>}
    {step === 4 && <><Text style={[typography.body, { color: colors.text.muted }]}>Keep using Sahej locally, or preview the future account step.</Text><AccountActions />{!auth.configured && <Button label="Preview Google sign-in" secondary onPress={() => setGoogle(true)} />}{!auth.configured && google && <View style={{ padding: 16, backgroundColor: colors.surface, borderRadius: 18, gap: 10 }}><Text accessibilityRole="header" style={[typography.linkTitle, { color: colors.text.primary }]}>Google account step</Text><Text accessibilityLiveRegion="polite" style={[typography.body, { color: colors.text.muted }]}>Google sign-in is not connected. The real flow will let you choose a Google account, review access, and return to Sahej. No account has been created.</Text></View>}</>}
    {step === 5 && <><Text style={[typography.body, { color: colors.text.primary }]}>{`Welcome${name.trim() ? `, ${name.trim()}` : ''}. A few saves can become something worth keeping.`}</Text><Text style={[typography.body, { color: colors.text.muted }]}>Preview complete. These answers have not been saved, and your existing library has not changed.</Text></>}
    <Button label={step === 0 ? 'Get started' : step === 4 ? 'Continue without an account' : step === 5 ? 'Finish preview' : 'Continue'} disabled={(step === 1 && !name.trim()) || (step === 2 && !app) || (step === 3 && !validAge)} onPress={step === 5 ? onClose : next} />
    {step > 0 && <Button label="Back" secondary onPress={() => setStep(value => value - 1)} />}
    {fullScreen && step !== 5 && <Button label="Exit preview" secondary onPress={onClose} />}
  </Container>;
}
