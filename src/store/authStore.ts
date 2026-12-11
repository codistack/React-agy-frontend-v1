import { create } from 'zustand';
import type { UserDto, LoginRequest, UserCreateDto } from '../types';
import { authService, userService } from '../services/api';

const SESSION_HINT_KEY = 'auth-session-hint';

function hasSessionHint(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(SESSION_HINT_KEY) === '1';
  } catch {
    return false;
  }
}

function setSessionHint(active: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    if (active) {
      window.localStorage.setItem(SESSION_HINT_KEY, '1');
    } else {
      window.localStorage.removeItem(SESSION_HINT_KEY);
    }
  } catch {
    // Ignore storage errors (e.g. restricted browsing modes)
  }
}

interface AuthState {
  user: UserDto | null;
  loading: boolean;
  login: (credentials: LoginRequest) => Promise<UserDto>;
  register: (userData: UserCreateDto) => Promise<UserDto>;
  logout: () => Promise<void>;
  checkSession: () => Promise<void>;
  hasRole: (role: string) => boolean;
}

export function hasUserRole(user: UserDto | null, role: string): boolean {
  if (!user || !user.roles) return false;
  return user.roles.split(',').some((r) => r.trim() === role);
}

export const selectIsAdmin = (state: AuthState): boolean => hasUserRole(state.user, 'ROLE_ADMIN');

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  loading: hasSessionHint(),

  checkSession: async () => {
    // Skip /api/auth/me when there is no prior session hint to avoid unauthenticated 403 console errors
    if (!hasSessionHint()) {
      if (get().user !== null || get().loading) {
        set({ user: null, loading: false });
      }
      return;
    }

    set({ loading: true });
    try {
      const userData = await authService.getMe();
      set({ user: userData });
    } catch {
      setSessionHint(false);
      set({ user: null });
    } finally {
      set({ loading: false });
    }
  },

  login: async (credentials: LoginRequest): Promise<UserDto> => {
    set({ loading: true });
    try {
      const userData = await authService.login(credentials);
      setSessionHint(true);
      set({ user: userData });
      return userData;
    } catch (error) {
      setSessionHint(false);
      set({ user: null });
      throw error;
    } finally {
      set({ loading: false });
    }
  },

  register: async (userData: UserCreateDto): Promise<UserDto> => {
    return userService.register(userData);
  },

  logout: async (): Promise<void> => {
    set({ loading: true });
    try {
      await authService.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      setSessionHint(false);
      set({ user: null, loading: false });
    }
  },

  hasRole: (role: string): boolean => {
    return hasUserRole(get().user, role);
  },
}));
