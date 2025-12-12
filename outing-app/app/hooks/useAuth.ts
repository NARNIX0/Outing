import { useContext } from 'react';
import { AppContext } from '../context/AppContext';

export function useAuth() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAuth must be used within AppProvider');
  }

  return {
    user: context.currentUser,
    isLoading: context.isLoading,
    error: context.error,
    signUp: context.signUp,
    signIn: context.signIn,
    signOut: context.signOut,
    updateProfile: context.updateUserProfile,
  };
}
