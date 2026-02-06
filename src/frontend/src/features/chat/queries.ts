import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from '../../hooks/useActor';
import { Principal } from '@dfinity/principal';
import type { Message, MessageContent } from '../../backend';

export function useGetConversation(withUser: Principal | null) {
  const { actor } = useActor();

  return useQuery<Message[]>({
    queryKey: ['conversation', withUser?.toString()],
    queryFn: async () => {
      if (!actor || !withUser) return [];
      return actor.getConversation(withUser);
    },
    enabled: !!actor && !!withUser,
    refetchInterval: 3000, // Poll every 3 seconds for new messages
  });
}

export function useSendMessage() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ to, content }: { to: Principal; content: MessageContent }) => {
      if (!actor) throw new Error('Actor not available');
      await actor.sendMessage(to, content);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ 
        queryKey: ['conversation', variables.to.toString()] 
      });
    },
    onError: (error: any) => {
      throw new Error(error.message || 'Failed to send message');
    },
  });
}
