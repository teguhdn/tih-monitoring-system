import { create } from 'zustand';

interface User {
  id: number;
  username: string;
  role: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  setAuth: (user: User, token: string) => void;
  logout: () => void;
  isAuthenticated: boolean;
}

export const useAuthStore = create<AuthState>((set) => {
  const token = localStorage.getItem('tih_token');
  let isValid = false;
  let user = null;

  if (token) {
    try {
      const parts = token.split('.');
      if (parts.length === 3) {
        const base64Url = parts[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(
          atob(base64)
            .split('')
            .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
            .join('')
        );
        const payload = JSON.parse(jsonPayload);
        const exp = payload.exp * 1000;
        if (Date.now() < exp) {
          isValid = true;
          user = JSON.parse(localStorage.getItem('tih_user') || 'null');
        }
      }
    } catch (e) {
      console.warn('Failed to parse active token, logging out', e);
    }
  }

  if (token && !isValid) {
    localStorage.removeItem('tih_user');
    localStorage.removeItem('tih_token');
  }

  return {
    user: isValid ? user : null,
    token: isValid ? token : null,
    isAuthenticated: isValid,
    setAuth: (user, token) => {
      localStorage.setItem('tih_user', JSON.stringify(user));
      localStorage.setItem('tih_token', token);
      set({ user, token, isAuthenticated: true });
    },
    logout: () => {
      localStorage.removeItem('tih_user');
      localStorage.removeItem('tih_token');
      set({ user: null, token: null, isAuthenticated: false });
    },
  };
});
