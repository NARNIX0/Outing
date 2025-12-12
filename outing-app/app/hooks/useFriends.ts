import { useContext, useMemo } from 'react';
import { AppContext } from '../context/AppContext';
import { User } from '../types';

export function useFriends() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useFriends must be used within AppProvider');
  }

  const friends = useMemo(() => {
    if (!context.currentUser) return [];
    return context.allUsers.filter(u => context.currentUser!.friendIds.includes(u.id));
  }, [context.allUsers, context.currentUser?.friendIds]);

  const potentialFriends = useMemo(() => {
    if (!context.currentUser) return [];
    return context.allUsers.filter(
      u => u.id !== context.currentUser!.id && !context.currentUser!.friendIds.includes(u.id)
    );
  }, [context.allUsers, context.currentUser?.friendIds, context.currentUser?.id]);

  const getFriendById = (id: string): User | null => {
    return context.allUsers.find(u => u.id === id) || null;
  };

  return {
    friends,
    potentialFriends,
    allUsers: context.allUsers,
    getFriendById,
    addFriend: context.addFriend,
    removeFriend: context.removeFriend,
  };
}
