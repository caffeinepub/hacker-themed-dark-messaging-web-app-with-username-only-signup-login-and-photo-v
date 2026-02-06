import { useAuthSession } from '../auth/useAuthSession';
import { useGetConversation } from './queries';
import { useInternetIdentity } from '../../hooks/useInternetIdentity';
import MessageList from './MessageList';
import MessageComposer from './MessageComposer';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ArrowLeft, User, Loader2 } from 'lucide-react';
import { Principal } from '@dfinity/principal';

export default function ChatScreen() {
  const { currentChat, setCurrentChat } = useAuthSession();
  const { identity } = useInternetIdentity();

  const recipientPrincipal = currentChat ? Principal.fromText(currentChat.principal) : null;
  
  const { data: messages, isLoading, error } = useGetConversation(recipientPrincipal);

  const handleBack = () => {
    setCurrentChat(null);
  };

  if (!currentChat || !recipientPrincipal) {
    return null;
  }

  const currentUserPrincipal = identity?.getPrincipal().toString();

  return (
    <div className="min-h-screen bg-background flex flex-col relative overflow-hidden">
      {/* Background pattern */}
      <div 
        className="absolute inset-0 opacity-10"
        style={{
          backgroundImage: 'url(/assets/generated/hacker-bg.dim_1920x1080.png)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      />

      <div className="relative z-10 flex flex-col h-screen">
        {/* Header */}
        <header className="border-b border-border/50 bg-card/50 backdrop-blur-sm">
          <div className="container max-w-4xl mx-auto px-4 py-4 flex items-center gap-3">
            <Button
              onClick={handleBack}
              variant="ghost"
              size="icon"
              className="rounded-full"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center border border-primary/30">
              <User className="h-5 w-5 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="font-semibold truncate">{currentChat.username}</h2>
              <p className="text-xs text-muted-foreground">Online</p>
            </div>
          </div>
        </header>

        {/* Messages */}
        <div className="flex-1 overflow-hidden">
          {isLoading ? (
            <div className="h-full flex items-center justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : error ? (
            <div className="h-full flex items-center justify-center p-4">
              <Card className="rounded-3xl p-6 text-center max-w-md">
                <p className="text-destructive">Failed to load messages</p>
                <p className="text-sm text-muted-foreground mt-2">
                  {error instanceof Error ? error.message : 'Unknown error'}
                </p>
              </Card>
            </div>
          ) : (
            <MessageList 
              messages={messages || []} 
              currentUserPrincipal={currentUserPrincipal || ''}
            />
          )}
        </div>

        {/* Composer */}
        <div className="border-t border-border/50 bg-card/50 backdrop-blur-sm">
          <div className="container max-w-4xl mx-auto px-4 py-4">
            <MessageComposer recipientPrincipal={recipientPrincipal} />
          </div>
        </div>
      </div>
    </div>
  );
}
