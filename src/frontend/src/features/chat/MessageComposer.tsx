import { useState } from 'react';
import { useSendMessage } from './queries';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Send, Loader2, Terminal } from 'lucide-react';
import PhotoAttachButton from './PhotoAttachButton';
import VoiceMessageControl from './VoiceMessageControl';
import { Principal } from '@dfinity/principal';

interface MessageComposerProps {
  recipientPrincipal: Principal;
}

export default function MessageComposer({ recipientPrincipal }: MessageComposerProps) {
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const sendMessage = useSendMessage();

  const handleSendText = async () => {
    if (!text.trim()) {
      setError('Please enter a message');
      return;
    }

    setError('');
    try {
      await sendMessage.mutateAsync({
        to: recipientPrincipal,
        content: { __kind__: 'text', text: text.trim() },
      });
      setText('');
    } catch (err: any) {
      setError(err.message || 'Failed to send message');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendText();
    }
  };

  return (
    <div className="space-y-2">
      {error && (
        <Alert variant="destructive" className="rounded-2xl">
          <Terminal className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div className="flex gap-2">
        <PhotoAttachButton 
          recipientPrincipal={recipientPrincipal}
          onError={setError}
        />
        <VoiceMessageControl
          recipientPrincipal={recipientPrincipal}
          onError={setError}
        />
        <Input
          placeholder="Type a message..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={sendMessage.isPending}
          className="rounded-full h-12 flex-1"
        />
        <Button
          onClick={handleSendText}
          disabled={sendMessage.isPending || !text.trim()}
          size="icon"
          className="rounded-full h-12 w-12"
        >
          {sendMessage.isPending ? (
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : (
            <Send className="h-5 w-5" />
          )}
        </Button>
      </div>
    </div>
  );
}
