import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import api from '@/lib/api';

/**
 * User interface
 */
export interface User {
  id: string;
  name: string;
  email: string;
  createdAt: string;
}

/**
 * Auth store state interface
 */
interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
}

/**
 * Auth store actions interface
 */
interface AuthActions {
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  fetchMe: () => Promise<void>;
  setAuth: (token: string, user: User) => void;
}

/**
 * Auth store combining state and actions
 */
export type AuthStore = AuthState & AuthActions;

/**
 * Zustand auth store with persistence
 * Persists token and user to localStorage
 */
export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      // Initial state
      user: null,
      token: null,
      isLoading: false,

      /**
       * Login user with credentials
       * @param email - User email
       * @param password - User password
       */
      login: async (email: string, password: string) => {
        set({ isLoading: true });
        try {
          const response = await api.post('/auth/login', { email, password });
          const { token, user } = response.data;
          
          localStorage.setItem('token', token);
          set({ token, user, isLoading: false });
        } catch (error) {
          set({ isLoading: false });
          throw error;
        }
      },

      /**
       * Register new user
       * @param name - User name
       * @param email - User email
       * @param password - User password
       */
      register: async (name: string, email: string, password: string) => {
        set({ isLoading: true });
        try {
          const response = await api.post('/auth/register', { name, email, password });
          const { token, user } = response.data;
          
          localStorage.setItem('token', token);
          set({ token, user, isLoading: false });
        } catch (error) {
          set({ isLoading: false });
          throw error;
        }
      },

      /**
       * Logout user and clear state
       */
      logout: () => {
        localStorage.removeItem('token');
        set({ user: null, token: null, isLoading: false });
      },

      /**
       * Fetch current user profile
       */
      fetchMe: async () => {
        const { token } = get();
        if (!token) return;

        set({ isLoading: true });
        try {
          const response = await api.get('/auth/me');
          set({ user: response.data.user, isLoading: false });
        } catch (error) {
          set({ isLoading: false });
          throw error;
        }
      },

      /**
       * Manually set auth state (for external auth flows)
       * @param token - JWT token
       * @param user - User object
       */
      setAuth: (token: string, user: User) => {
        localStorage.setItem('token', token);
        set({ token, user });
      },
    }),
    {
      name: 'auth-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ token: state.token, user: state.user }),
    }
  )
);
