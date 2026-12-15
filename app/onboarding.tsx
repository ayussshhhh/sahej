import { router } from 'expo-router';
import { OnboardingPreview } from '../features/onboarding/OnboardingPreview';

export default function OnboardingScreen() {
  return <OnboardingPreview fullScreen onClose={() => router.replace('/(tabs)')} />;
}
