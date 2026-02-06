import { useEffect, useState } from 'react';
import { Card } from '@/components/ui/card';
import type { Message } from '../../backend';
import { createBlobUrl } from './media';

interface MessageBubbleProps {
  message: Message;
  isOwnMessage: boolean;
}

export default function MessageBubble({ message, isOwnMessage }: MessageBubbleProps) {
  const [mediaUrl, setMediaUrl] = useState<string | null>(null);

  useEffect(() => {
    let url: string | null = null;

    if (message.content.__kind__ === 'photo') {
      url = createBlobUrl(message.content.photo, 'image/jpeg');
      setMediaUrl(url);
    } else if (message.content.__kind__ === 'voice') {
      url = createBlobUrl(message.content.voice, 'audio/webm');
      setMediaUrl(url);
    }

    return () => {
      if (url) {
        URL.revokeObjectURL(url);
      }
    };
  }, [message.content]);

  const timestamp = new Date(Number(message.timestamp) / 1000000).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'}`}>
      <div className={`max-w-[70%] ${isOwnMessage ? 'items-end' : 'items-start'} flex flex-col gap-1`}>
        <Card
          className={`rounded-3xl p-4 ${
            isOwnMessage
              ? 'bg-primary text-primary-foreground'
              : 'bg-card'
          }`}
        >
          {message.content.__kind__ === 'text' && (
            <p className="break-words">{message.content.text}</p>
          )}

          {message.content.__kind__ === 'photo' && mediaUrl && (
            <img
              src={mediaUrl}
              alt="Shared photo"
              className="rounded-2xl max-w-full h-auto"
            />
          )}

          {message.content.__kind__ === 'voice' && mediaUrl && (
            <audio
              controls
              src={mediaUrl}
              className="w-full rounded-2xl"
            />
          )}
        </Card>
        <span className="text-xs text-muted-foreground px-2">{timestamp}</span>
      </div>
    </div>
  );
}
