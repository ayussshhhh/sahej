import { useState } from 'react';
import { Text, View } from 'react-native';
import { Button } from '../../components/Button';
import { Field } from '../../components/Field';
import { useAuth } from './AuthProvider';
import { colors, typography } from '../../lib/theme/tokens';

export function AccountActions() {
  const auth = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [register, setRegister] = useState(false);
  const [notice, setNotice] = useState('');
  const body = [typography.body, { color: colors.text.primary }];
  async function submit() {
    setNotice('');
    const result = await auth.signIn(email, password, register);
    if (result) setPassword('');
    if (result === 'pending') {
      setRegister(false);
      setNotice('Check your inbox for a confirmation email. After confirming, return here to log in.');
    }
  }
  return <View style={{ gap: 12 }}>
    {auth.session ? <>
      <Text style={body}>Signed in as {auth.session.user.email || 'your account'}.</Text>
      <Button label="Sign out on this device" disabled={auth.busy} onPress={() => void auth.signOut()} />
    </> : <>
      <Text accessibilityRole="header" style={body}>{register ? 'Create an account' : 'Email login'}</Text>
      <Field label="Email address" value={email} onChangeText={setEmail} autoCapitalize="none" autoCorrect={false} autoComplete="email" keyboardType="email-address" />
      <Field label="Password" value={password} onChangeText={setPassword} secureTextEntry autoCapitalize="none" autoCorrect={false} autoComplete={register ? 'new-password' : 'current-password'} />
      <Button label={auth.busy ? 'Please wait…' : register ? 'Create account' : 'Log in with email'} disabled={!auth.configured || auth.busy || !email.trim() || !password} onPress={() => void submit()} />
      <Button secondary label={register ? 'Already registered? Log in' : 'Create an account'} disabled={auth.busy} onPress={() => { setRegister(!register); setNotice(''); }} />
      {!auth.configured && <Text style={body}>Email login is unavailable on this build. Local setup is available.</Text>}
      {!!notice && <Text accessibilityLiveRegion="polite" style={body}>{notice}</Text>}
    </>}
    <Text style={[typography.metadata, { color: colors.text.muted }]}>{auth.session ? auth.uploadStatus : 'Logging in automatically backs up your saved links, folders, tags and private notes to your account.'}</Text>
    {auth.error && <Text accessibilityRole="alert" style={[typography.metadata, { color: colors.error }]}>{auth.error}</Text>}
  </View>;
}
