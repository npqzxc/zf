'use client';

import { create } from 'zustand';
import { toast } from 'react-hot-toast';
import { apiClient } from '@/lib/api-client';
import { AuthResponse, LoginInput, RegisterInput, User } from '@/lib/types';

interface AuthState {
  user: User | null;
  loading: boolean;
  initialized: boolean;
  initializeAuth: () => Promise<void>;
  login: (input: LoginInput) => Promise<void>;
  register: (input: RegisterInput) => Promise<void>;
  logout: () => void;
}

interface MeResponse {
  data: User;
}

interface AuthApiResponse {
  data: AuthResponse;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  loading: true,
  initialized: false,

  initializeAuth: async () => {
    if (get().initialized) {
      return;
    }

    const token = localStorage.getItem('token');
    if (!token) {
      set({ user: null, loading: false, initialized: true });
      return;
    }

    try {
      const res = await apiClient.get<MeResponse>('/auth/me');
      set({ user: res.data, loading: false, initialized: true });
    } catch {
      localStorage.removeItem('token');
      set({ user: null, loading: false, initialized: true });
    }
  },

  login: async (input) => {
    try {
      const res = await apiClient.post<AuthApiResponse>('/auth/login', input);
      localStorage.setItem('token', res.data.token);
      set({ user: res.data.user, initialized: true });
      toast.success('登录成功');
    } catch (error) {
      const message = error instanceof Error ? error.message : '登录失败';
      toast.error(message);
      throw error;
    }
  },

  register: async (input) => {
    try {
      const res = await apiClient.post<AuthApiResponse>('/auth/register', input);
      localStorage.setItem('token', res.data.token);
      set({ user: res.data.user, initialized: true });
      toast.success('注册成功');
    } catch (error) {
      const message = error instanceof Error ? error.message : '注册失败';
      toast.error(message);
      throw error;
    }
  },

  logout: () => {
    localStorage.removeItem('token');
    set({ user: null, initialized: true });
    toast.success('已退出登录');
  },
}));

export function useAuth() {
  const user = useAuthStore((state) => state.user);
  const loading = useAuthStore((state) => state.loading);
  const login = useAuthStore((state) => state.login);
  const register = useAuthStore((state) => state.register);
  const logout = useAuthStore((state) => state.logout);
  const initializeAuth = useAuthStore((state) => state.initializeAuth);

  return {
    user,
    loading,
    isLoggedIn: !!user,
    isAdmin: user?.role === 'ADMIN',
    login,
    register,
    logout,
    initializeAuth,
  };
}
