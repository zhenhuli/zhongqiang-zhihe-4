'use client';

import { useState, useEffect, useCallback } from 'react';
import { User } from '@/types';

export interface AuthState {
  user: User | null;
  loading: boolean;
  isAuthenticated: boolean;
}

export function useCurrentUser(): AuthState & {
  refreshUser: () => Promise<void>;
  logout: () => void;
} {
  const [state, setState] = useState<AuthState>({
    user: null,
    loading: true,
    isAuthenticated: false,
  });

  const fetchCurrentUser = useCallback(async () => {
    try {
      const { getCurrentUser } = await import('@/lib/api');
      const result = await getCurrentUser();
      
      if (result) {
        setState({
          user: result.user,
          loading: false,
          isAuthenticated: true,
        });
      } else {
        setState({
          user: null,
          loading: false,
          isAuthenticated: false,
        });
      }
    } catch (error) {
      console.error('Failed to fetch user:', error);
      setState({
        user: null,
        loading: false,
        isAuthenticated: false,
      });
    }
  }, []);

  const logout = useCallback(() => {
    import('@/lib/api').then(({ logout }) => {
      logout();
    });
    setState({
      user: null,
      loading: false,
      isAuthenticated: false,
    });
  }, []);

  useEffect(() => {
    fetchCurrentUser();
  }, [fetchCurrentUser]);

  return {
    ...state,
    refreshUser: fetchCurrentUser,
    logout,
  };
}
