import { useRef } from 'react';
import { useSendMessage } from './queries';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Image, Loader2 } from 'lucide-react';
import { validateImageFile, fileToUint8Array, MAX_IMAGE_SIZE } from './media';
import { Principal } from '@dfinity/principal';

interface PhotoAttachButtonProps {
  recipientPrincipal: Principal;
  onError: (error: string) => void;
}

export default function PhotoAttachButton({ recipientPrincipal, onError }: PhotoAttachButtonProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const sendMessage = useSendMessage();

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    onError('');

    // Validate file
    const validation = validateImageFile(file);
    if (!validation.valid) {
      onError(validation.error || 'Invalid file');
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    try {
      const bytes = await fileToUint8Array(file);
      await sendMessage.mutateAsync({
        to: recipientPrincipal,
        content: { __kind__: 'photo', photo: bytes },
      });
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch (err: any) {
      onError(err.message || 'Failed to send photo');
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="rounded-full h-12 w-12"
            disabled={sendMessage.isPending}
            onClick={() => fileInputRef.current?.click()}
          >
            {sendMessage.isPending ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <Image className="h-5 w-5" />
            )}
          </Button>
        </TooltipTrigger>
        <TooltipContent>
          <p>Send photo (max {MAX_IMAGE_SIZE / 1024 / 1024}MB)</p>
        </TooltipContent>
      </Tooltip>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/gif,image/webp"
        onChange={handleFileSelect}
        className="hidden"
      />
    </TooltipProvider>
  );
}
