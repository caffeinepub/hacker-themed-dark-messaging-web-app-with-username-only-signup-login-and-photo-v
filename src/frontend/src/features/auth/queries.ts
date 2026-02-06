import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from '../../hooks/useActor';
import { Principal } from '@dfinity/principal';
import type { UserProfile } from '../../backend';

export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();

  const query = useQuery<UserProfile | null>({
    queryKey: ['currentUserProfile'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useSaveCallerUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error('Actor not available');
      await actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
    },
    onError: (error: any) => {
      throw new Error(error.message || 'Failed to save profile');
    },
  });
}

export function useGetUserByUsername() {
  const { actor } = useActor();

  return useMutation({
    mutationFn: async (username: string): Promise<Principal | null> => {
      if (!actor) throw new Error('Actor not available');
      return actor.getUserByUsername(username);
    },
  });
}

export function useGetUserProfile() {
  const { actor } = useActor();

  return useMutation({
    mutationFn: async (principal: Principal): Promise<UserProfile | null> => {
      if (!actor) throw new Error('Actor not available');
      return actor.getUserProfile(principal);
    },
  });
}
