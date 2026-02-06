import { useInternetIdentity } from './hooks/useInternetIdentity';
import { useGetCallerUserProfile } from './features/auth/queries';
import AuthScreen from './features/auth/AuthScreen';
import InboxScreen from './features/inbox/InboxScreen';
import ChatScreen from './features/chat/ChatScreen';
import { useAuthSession } from './features/auth/useAuthSession';
import { Loader2 } from 'lucide-react';

export default function App() {
  const { identity, isInitializing } = useInternetIdentity();
  const { data: userProfile, isLoading: profileLoading, isFetched } = useGetCallerUserProfile();
  const { currentChat } = useAuthSession();

  const isAuthenticated = !!identity;

  // Show loading state while initializing
  if (isInitializing || (isAuthenticated && profileLoading && !isFetched)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  // Show auth screen if not authenticated or no profile
  if (!isAuthenticated || !userProfile) {
    return <AuthScreen />;
  }

  // Show chat screen if a conversation is selected
  if (currentChat) {
    return <ChatScreen />;
  }

  // Show inbox by default
  return <InboxScreen />;
}
