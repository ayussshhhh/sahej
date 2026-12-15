import { Text, View } from 'react-native';
import { Button } from '../../components/Button';
import { useAuth } from './AuthProvider';
import { colors, typography } from '../../lib/theme/tokens';

export function AccountActions() {
  const auth = useAuth();
  return <View style={{ gap: 12 }}><Text style={[typography.body, { color: colors.text.muted }]}>{auth.session ? `Signed in as ${auth.session.user.email || 'your Google account'}.` : auth.configured ? 'Sign in with Google, or keep using Sahej locally.' : 'Google sign-in needs the Supabase project configuration. Local saving remains available.'}</Text>
    <Button label={auth.busy ? 'Please wait…' : auth.session ? 'Sign out on this device' : 'Continue with Google'} disabled={auth.busy || !auth.configured} onPress={() => { void (auth.session ? auth.signOut() : auth.signIn()); }} />
    <Text style={[typography.metadata, { color: colors.text.muted }]}>Signing in does not upload, publish, or assign this device’s local library to the account. Cloud sync is not enabled.</Text>
    {auth.error && <Text accessibilityRole="alert" style={[typography.metadata, { color: colors.error }]}>{auth.error}</Text>}
  </View>;
}
