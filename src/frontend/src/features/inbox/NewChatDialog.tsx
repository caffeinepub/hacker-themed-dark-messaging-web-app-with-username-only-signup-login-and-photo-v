import { useState } from 'react';
import { useGetUserByUsername } from '../auth/queries';
import { useAuthSession } from '../auth/useAuthSession';
import { useConversationIndex } from './useConversationIndex';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, Terminal } from 'lucide-react';

interface NewChatDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function NewChatDialog({ open, onOpenChange }: NewChatDialogProps) {
  const [username, setUsername] = useState('');
  const [error, setError] = useState('');
  const getUserByUsername = useGetUserByUsername();
  const { setCurrentChat } = useAuthSession();
  const { addConversation } = useConversationIndex();

  const handleSubmit = async () => {
    if (!username.trim()) {
      setError('Please enter a username');
      return;
    }

    setError('');
    try {
      const principal = await getUserByUsername.mutateAsync(username.trim());
      
      if (!principal) {
        setError('User not found');
        return;
      }

      // Add to conversation index
      addConversation({
        principal: principal.toString(),
        username: username.trim(),
      });

      // Open the chat
      setCurrentChat({
        principal: principal.toString(),
        username: username.trim(),
      });

      // Close dialog and reset
      onOpenChange(false);
      setUsername('');
      setError('');
    } catch (err: any) {
      setError(err.message || 'Failed to find user');
    }
  };

  const handleClose = () => {
    onOpenChange(false);
    setUsername('');
    setError('');
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="rounded-3xl">
        <DialogHeader>
          <DialogTitle>Start New Chat</DialogTitle>
          <DialogDescription>
            Enter the username of the person you want to message
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {error && (
            <Alert variant="destructive" className="rounded-2xl">
              <Terminal className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="space-y-2">
            <Label htmlFor="recipient-username">Username</Label>
            <Input
              id="recipient-username"
              placeholder="Enter username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
              disabled={getUserByUsername.isPending}
              className="rounded-2xl h-12"
            />
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={handleClose}
            className="rounded-2xl"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={getUserByUsername.isPending}
            className="rounded-2xl"
          >
            {getUserByUsername.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Finding...
              </>
            ) : (
              'Start Chat'
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
