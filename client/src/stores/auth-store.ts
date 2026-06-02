'use client';

import { create } from 'zustand';
import { authApi, userApi } from '@/lib/api';

interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string | null;
  targetScore?: number | null;
  examDate?: string | null;
}

interface AuthState {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;

  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (email: string, password: string, name: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  fetchUser: () => Promise<void>;
  setUser: (user: User | null) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isLoading: true,
  isAuthenticated: false,

  login: async (email, password) => {
    const res = await authApi.login({ email, password });
    if (res.success && res.data) {
      set({ user: res.data as User, isAuthenticated: true, isLoading: false });
      return { success: true };
    }
    return { success: false, error: res.error?.message || '登录失败' };
  },

  register: async (email, password, name) => {
    const res = await authApi.register({ email, password, name });
    if (res.success && res.data) {
      set({ user: res.data as User, isAuthenticated: true, isLoading: false });
      return { success: true };
    }
    return { success: false, error: res.error?.message || '注册失败' };
  },

  logout: async () => {
    await authApi.logout();
    set({ user: null, isAuthenticated: false, isLoading: false });
  },

  fetchUser: async () => {
    try {
      set({ isLoading: true });
      const res = await userApi.getMe();
      if (res.success && res.data) {
        set({ user: res.data as User, isAuthenticated: true, isLoading: false });
      } else {
        set({ user: null, isAuthenticated: false, isLoading: false });
      }
    } catch {
      set({ user: null, isAuthenticated: false, isLoading: false });
    }
  },

  setUser: (user) => set({ user, isAuthenticated: !!user, isLoading: false }),
}));
