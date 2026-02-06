import { useState } from 'react';
import { useSendMessage } from './queries';
import { useAudioRecorder } from './useAudioRecorder';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Mic, Square, Loader2 } from 'lucide-react';
import { fileToUint8Array } from './media';
import { Principal } from '@dfinity/principal';

interface VoiceMessageControlProps {
  recipientPrincipal: Principal;
  onError: (error: string) => void;
}

export default function VoiceMessageControl({ recipientPrincipal, onError }: VoiceMessageControlProps) {
  const sendMessage = useSendMessage();
  const { isRecording, startRecording, stopRecording, error: recorderError } = useAudioRecorder();
  const [isSending, setIsSending] = useState(false);

  const handleToggleRecording = async () => {
    onError('');

    if (isRecording) {
      // Stop recording and send
      const audioBlob = await stopRecording();
      if (!audioBlob) {
        onError('Failed to record audio');
        return;
      }

      setIsSending(true);
      try {
        const bytes = await fileToUint8Array(audioBlob);
        await sendMessage.mutateAsync({
          to: recipientPrincipal,
          content: { __kind__: 'voice', voice: bytes },
        });
      } catch (err: any) {
        onError(err.message || 'Failed to send voice message');
      } finally {
        setIsSending(false);
      }
    } else {
      // Start recording
      const success = await startRecording();
      if (!success) {
        onError(recorderError || 'Failed to start recording');
      }
    }
  };

  const isDisabled = sendMessage.isPending || isSending;

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            type="button"
            variant={isRecording ? 'destructive' : 'outline'}
            size="icon"
            className="rounded-full h-12 w-12"
            disabled={isDisabled}
            onClick={handleToggleRecording}
          >
            {isSending ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : isRecording ? (
              <Square className="h-5 w-5" />
            ) : (
              <Mic className="h-5 w-5" />
            )}
          </Button>
        </TooltipTrigger>
        <TooltipContent>
          <p>{isRecording ? 'Stop recording' : 'Record voice message'}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
