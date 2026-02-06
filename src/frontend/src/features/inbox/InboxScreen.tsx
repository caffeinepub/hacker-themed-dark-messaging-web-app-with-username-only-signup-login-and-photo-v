import { useState } from 'react';
import { useInternetIdentity } from '../../hooks/useInternetIdentity';
import { useQueryClient } from '@tanstack/react-query';
import { useAuthSession } from '../auth/useAuthSession';
import { useConversationIndex } from './useConversationIndex';
import NewChatDialog from './NewChatDialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { MessageSquarePlus, LogOut, User, MessageSquare } from 'lucide-react';

export default function InboxScreen() {
  const { clear } = useInternetIdentity();
  const queryClient = useQueryClient();
  const { setCurrentChat } = useAuthSession();
  const { conversations } = useConversationIndex();
  const [showNewChat, setShowNewChat] = useState(false);

  const handleLogout = async () => {
    await clear();
    queryClient.clear();
  };

  const handleOpenChat = (conversation: { principal: string; username: string }) => {
    setCurrentChat(conversation);
  };

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Background pattern */}
      <div 
        className="absolute inset-0 opacity-10"
        style={{
          backgroundImage: 'url(/assets/generated/hacker-bg.dim_1920x1080.png)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      />

      <div className="relative z-10">
        {/* Header */}
        <header className="border-b border-border/50 bg-card/50 backdrop-blur-sm">
          <div className="container max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center border border-primary/30">
                <img 
                  src="/assets/generated/logo-mark.dim_512x512.png" 
                  alt="Logo" 
                  className="w-6 h-6"
                />
              </div>
              <h1 className="text-2xl font-bold tracking-tight">Messages</h1>
            </div>
            <Button
              onClick={handleLogout}
              variant="outline"
              size="sm"
              className="rounded-full"
            >
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </Button>
          </div>
        </header>

        {/* Main content */}
        <main className="container max-w-4xl mx-auto px-4 py-6">
          <div className="mb-4">
            <Button
              onClick={() => setShowNewChat(true)}
              className="w-full rounded-2xl h-14 text-base font-semibold"
            >
              <MessageSquarePlus className="mr-2 h-5 w-5" />
              New Chat
            </Button>
          </div>

          {conversations.length === 0 ? (
            <Card className="rounded-3xl border-2 border-dashed border-border/50">
              <CardContent className="flex flex-col items-center justify-center py-16 text-center">
                <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
                  <MessageSquare className="h-8 w-8 text-muted-foreground" />
                </div>
                <h3 className="text-lg font-semibold mb-2">No conversations yet</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Start a new chat to begin messaging
                </p>
              </CardContent>
            </Card>
          ) : (
            <ScrollArea className="h-[calc(100vh-240px)]">
              <div className="space-y-2">
                {conversations.map((conv) => (
                  <Card
                    key={conv.principal}
                    className="rounded-2xl cursor-pointer hover:bg-accent/50 transition-colors border-border/50"
                    onClick={() => handleOpenChat(conv)}
                  >
                    <CardContent className="flex items-center gap-4 p-4">
                      <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center border border-primary/30">
                        <User className="h-6 w-6 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold truncate">{conv.username}</h3>
                        <p className="text-sm text-muted-foreground truncate">
                          Click to open conversation
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </ScrollArea>
          )}
        </main>

        {/* Footer */}
        <footer className="fixed bottom-0 left-0 right-0 border-t border-border/50 bg-card/50 backdrop-blur-sm py-3">
          <div className="container max-w-4xl mx-auto px-4 text-center text-xs text-muted-foreground">
            © 2026. Built with ❤️ using{' '}
            <a 
              href="https://caffeine.ai" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              caffeine.ai
            </a>
          </div>
        </footer>
      </div>

      <NewChatDialog open={showNewChat} onOpenChange={setShowNewChat} />
    </div>
  );
}
