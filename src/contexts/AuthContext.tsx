import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { 
  getAuthState, 
  registerUser as register, 
  loginUser as login, 
  logoutUser as logout,
  User,
  AuthState
} from '@/lib/auth';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  register: (email: string, password: string, name: string, role: 'patient' | 'doctor') => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [authState, setAuthState] = useState<AuthState>({ user: null, token: null });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Initialize auth state from localStorage
  useEffect(() => {
    const initializeAuth = () => {
      try {
        const state = getAuthState();
        setAuthState(state);
      } catch (err) {
        console.error('Failed to initialize auth state', err);
      } finally {
        setIsLoading(false);
      }
    };
    
    initializeAuth();
  }, []);
  
  // Registration handler
  const handleRegister = async (email: string, password: string, name: string, role: 'patient' | 'doctor') => {
    setIsLoading(true);
    setError(null);
    
    try {
      const auth = register(email, password, name, role);
      setAuthState(auth);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Registration failed');
      throw err;
    } finally {
      setIsLoading(false);
    }
  };
  
  // Login handler
  const handleLogin = async (email: string, password: string) => {
    setIsLoading(true);
    setError(null);
    
    try {
      const auth = login(email, password);
      setAuthState(auth);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Login failed');
      throw err;
    } finally {
      setIsLoading(false);
    }
  };
  
  // Logout handler
  const handleLogout = () => {
    try {
      logout();
      setAuthState({ user: null, token: null });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Logout failed');
    }
  };
  
  const value = {
    user: authState.user,
    token: authState.token,
    isAuthenticated: !!authState.token && !!authState.user,
    isLoading,
    error,
    register: handleRegister,
    login: handleLogin,
    logout: handleLogout,
  };
  
  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  
  return context;
};