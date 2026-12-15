export function authCallbackCode(input: string, expected: string): string {
  const url = new URL(input); const target = new URL(expected);
  if (url.protocol !== target.protocol || url.host !== target.host || url.pathname !== target.pathname) throw new Error('Unexpected sign-in callback.');
  if (url.searchParams.has('error')) throw new Error('Google sign-in was declined or could not finish. Try again.');
  const code = url.searchParams.get('code');
  if (!code) throw new Error('The sign-in response did not include an authorization code.');
  return code;
}
