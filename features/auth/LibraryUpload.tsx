import { useEffect } from 'react';
import { useLibrary } from '../capture/LibraryProvider';
import { useAuth } from './AuthProvider';
import { uploadLibrary } from './uploadLibrary';

// Serialize refreshes and account transitions, including after a retry.
let queue = Promise.resolve();
export function LibraryUpload() {
  const { session, setUploadStatus } = useAuth();
  const { repository, links } = useLibrary();
  const owner = session?.user.id;
  useEffect(() => {
    if (!owner) return;
    let active = true;
    let retry: ReturnType<typeof setTimeout>;
    function schedule(account: string) {
      queue = queue.then(async () => {
        if (!active) return;
        try {
          const library = await repository.cloudLibrary(account);
          if (!active) return;
          setUploadStatus('Uploading your private library…');
          await uploadLibrary(account, library);
          if (active) setUploadStatus('Private library uploaded.');
        } catch (error) {
          if (active) {
            if (error instanceof Error && error.message === 'This library belongs to another account.') {
              setUploadStatus('Sign in with the original account to back up this library.');
              return;
            }
            setUploadStatus('Upload pending. Sahej will retry automatically.');
            retry = setTimeout(() => schedule(account), 60000);
          }
        }
      });
    }
    schedule(owner);
    return () => { active = false; clearTimeout(retry); };
  }, [owner, repository, links, setUploadStatus]);
  return null;
}
