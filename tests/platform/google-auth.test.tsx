import { beforeEach, expect, jest, test } from '@jest/globals';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import type { Session } from '@supabase/supabase-js';
import { AuthProvider } from '../../features/auth/AuthProvider';
import { AccountActions } from '../../features/auth/AccountActions';

const session: Session = { access_token:'test-access',refresh_token:'test-refresh',expires_in:3600,token_type:'bearer',user:{id:'test-user',aud:'authenticated',app_metadata:{},user_metadata:{},created_at:'',email:'tester@example.com'} };
const mockBrowser = jest.fn<() => Promise<{ type: string; url?: string }>>();
const mockClient = { auth: {
  getSession: jest.fn(async()=>({data:{session:null},error:null})),
  onAuthStateChange:()=>({data:{subscription:{unsubscribe:()=>{}}}}),
  startAutoRefresh:()=>{},stopAutoRefresh:()=>{},
  signInWithOAuth:jest.fn(async()=>({data:{url:'https://project.example/authorize',flowId:'test-flow-123456'},error:null})),
  exchangeCodeForSession:jest.fn<(code:string,options?:{flowId?:string})=>Promise<{data:{session:Session};error:null}>>(),
  signOut:jest.fn(async()=>({error:null})),
} };
jest.mock('../../lib/auth/client',()=>({get supabase(){return mockClient},authConfigurationError:null}));
jest.mock('expo-web-browser',()=>({maybeCompleteAuthSession:()=>{},openAuthSessionAsync:()=>mockBrowser()}));
beforeEach(()=>{jest.clearAllMocks();mockClient.auth.exchangeCodeForSession.mockResolvedValue({data:{session},error:null});});

test('PLATFORM: cancelling Google sign-in does not exchange a code or create a signed-in state',async()=>{
  mockBrowser.mockResolvedValue({type:'cancel'});
  await render(<AuthProvider><AccountActions /></AuthProvider>);
  await fireEvent.press(screen.getByRole('button',{name:'Continue with Google'}));
  await waitFor(()=>expect(screen.getByText(/Sign-in cancelled/)).toBeTruthy());
  expect(mockClient.auth.exchangeCodeForSession).not.toHaveBeenCalled();
  expect(screen.queryByText(/Signed in as/)).toBeNull();
});
test('PLATFORM: valid native OAuth callback exchanges the matching PKCE flow and sign-out preserves local-mode availability',async()=>{
  mockBrowser.mockResolvedValue({type:'success',url:'sahej://auth/callback?code=test-code'});
  await render(<AuthProvider><AccountActions /></AuthProvider>);
  await fireEvent.press(screen.getByRole('button',{name:'Continue with Google'}));
  await waitFor(()=>expect(screen.getByText('Signed in as tester@example.com.')).toBeTruthy());
  expect(mockClient.auth.exchangeCodeForSession).toHaveBeenCalledWith('test-code',{flowId:'test-flow-123456'});
  await fireEvent.press(screen.getByRole('button',{name:'Sign out on this device'}));
  await waitFor(()=>expect(screen.getByRole('button',{name:'Continue with Google'})).toBeTruthy());
});
test('PLATFORM: an unexpected OAuth callback never exchanges its code',async()=>{
  mockBrowser.mockResolvedValue({type:'success',url:'https://untrusted.example/callback?code=bad'});
  await render(<AuthProvider><AccountActions /></AuthProvider>);
  await fireEvent.press(screen.getByRole('button',{name:'Continue with Google'}));
  await waitFor(()=>expect(screen.getByText('Unexpected sign-in callback.')).toBeTruthy());
  expect(mockClient.auth.exchangeCodeForSession).not.toHaveBeenCalled();
});
test('PLATFORM: offline Google startup returns to a usable signed-out state without inventing a session',async()=>{
  mockClient.auth.signInWithOAuth.mockRejectedValueOnce(new Error('Network unavailable'));
  await render(<AuthProvider><AccountActions /></AuthProvider>);
  await fireEvent.press(screen.getByRole('button',{name:'Continue with Google'}));
  await waitFor(()=>expect(screen.getByText('Network unavailable')).toBeTruthy());
  expect(screen.getByRole('button',{name:'Continue with Google',disabled:false})).toBeTruthy();
  expect(mockClient.auth.exchangeCodeForSession).not.toHaveBeenCalled();
});
