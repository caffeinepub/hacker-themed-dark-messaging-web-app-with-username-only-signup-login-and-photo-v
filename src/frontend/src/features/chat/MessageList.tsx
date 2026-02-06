import { useEffect, useRef } from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';
import MessageBubble from './MessageBubble';
import type { Message } from '../../backend';

interface MessageListProps {
  messages: Message[];
  currentUserPrincipal: string;
}

export default function MessageList({ messages, currentUserPrincipal }: MessageListProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  if (messages.length === 0) {
    return (
      <div className="h-full flex items-center justify-center p-4">
        <div className="text-center">
          <p className="text-muted-foreground">No messages yet</p>
          <p className="text-sm text-muted-foreground mt-1">
            Send a message to start the conversation
          </p>
        </div>
      </div>
    );
  }

  return (
    <ScrollArea className="h-full">
      <div ref={scrollRef} className="container max-w-4xl mx-auto px-4 py-6 space-y-4">
        {messages.map((message, index) => {
          const isOwnMessage = message.sender.toString() === currentUserPrincipal;
          return (
            <MessageBubble
              key={index}
              message={message}
              isOwnMessage={isOwnMessage}
            />
          );
        })}
      </div>
    </ScrollArea>
  );
}
