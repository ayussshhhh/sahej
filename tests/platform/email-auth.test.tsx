import { beforeEach, expect, jest, test } from '@jest/globals';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import type { Session } from '@supabase/supabase-js';
import { AuthProvider } from '../../features/auth/AuthProvider';
import { AccountActions } from '../../features/auth/AccountActions';

const session: Session = { access_token:'test-access',refresh_token:'test-refresh',expires_in:3600,token_type:'bearer',user:{id:'test-user',aud:'authenticated',app_metadata:{},user_metadata:{},created_at:'',email:'tester@example.com'} };
const mockClient = { auth: {
  getSession: jest.fn(async()=>({data:{session:null},error:null})),
  onAuthStateChange:()=>({data:{subscription:{unsubscribe:()=>{}}}}),
  startAutoRefresh:()=>{},stopAutoRefresh:()=>{},
  signInWithPassword:jest.fn(async (_credentials: {email:string;password:string})=>({data:{session},error:null})),
  signUp:jest.fn(async ()=>({data:{session:null},error:null})),
  signOut:jest.fn(async()=>({error:null})),
} };
jest.mock('../../lib/auth/client',()=>({get supabase(){return mockClient},authConfigurationError:null}));
beforeEach(()=>{jest.clearAllMocks();});
async function form() {
  await render(<AuthProvider><AccountActions /></AuthProvider>);
  await fireEvent.changeText(screen.getByLabelText('Email address'),'tester@example.com');
  await fireEvent.changeText(screen.getByLabelText('Password'),'example-password');
}
test('PLATFORM: email login establishes a session',async()=>{
  await form();
  await fireEvent.press(screen.getByRole('button',{name:'Log in with email'}));
  await waitFor(()=>expect(screen.getByText('Signed in as tester@example.com.')).toBeTruthy());
  expect(mockClient.auth.signInWithPassword).toHaveBeenCalledWith({email:'tester@example.com',password:'example-password'});
});
test('PLATFORM: unconfirmed registration prompts email verification',async()=>{
  await form();
  await fireEvent.press(screen.getByRole('button',{name:'Create an account'}));
  await fireEvent.press(screen.getByRole('button',{name:'Create account'}));
  await waitFor(()=>expect(screen.getByText(/Check your inbox/)).toBeTruthy());
  expect(screen.queryByText(/Signed in as/)).toBeNull();
});
test('PLATFORM: offline email login allows retry',async()=>{
  mockClient.auth.signInWithPassword.mockRejectedValueOnce(new Error('Network unavailable'));
  await form();
  await fireEvent.press(screen.getByRole('button',{name:'Log in with email'}));
  await waitFor(()=>expect(screen.getByText('Network unavailable')).toBeTruthy());
  expect(screen.queryByText(/Signed in as/)).toBeNull();
});
