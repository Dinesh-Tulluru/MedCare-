import { v4 as uuidv4 } from 'uuid';

export interface User {
  id: string;
  email: string;
  password: string;
  name: string;
  role: 'patient' | 'doctor';
  createdAt: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
}

// Initialize auth state from localStorage
export const getAuthState = (): AuthState => {
  if (typeof window === 'undefined') return { user: null, token: null };
  
  try {
    const user = localStorage.getItem('medcare-user');
    const token = localStorage.getItem('medcare-token');
    return {
      user: user ? JSON.parse(user) : null,
      token: token || null,
    };
  } catch (error) {
    console.error('Failed to parse auth state from localStorage', error);
    return { user: null, token: null };
  }
};

// Generate a JWT-like token (simplified for localStorage implementation)
const generateToken = (user: User): string => {
  const payload = {
    id: user.id,
    email: user.email,
    role: user.role,
    exp: Date.now() + 24 * 60 * 60 * 1000, // 24 hours expiry
  };
  
  return btoa(JSON.stringify(payload));
};

// Register a new user
export const registerUser = (
  email: string, 
  password: string, 
  name: string, 
  role: 'patient' | 'doctor'
): AuthState => {
  try {
    // Check if user already exists
    const users = JSON.parse(localStorage.getItem('medcare-users') || '[]');
    if (users.find((u: User) => u.email === email)) {
      throw new Error('User already exists');
    }
    
    // Create new user
    const newUser: User = {
      id: uuidv4(),
      email,
      password, // In a real app, this should be hashed
      name,
      role,
      createdAt: new Date().toISOString(),
    };
    
    // Save to localStorage
    users.push(newUser);
    localStorage.setItem('medcare-users', JSON.stringify(users));
    
    // Generate token
    const token = generateToken(newUser);
    
    // Set current user
    localStorage.setItem('medcare-user', JSON.stringify(newUser));
    localStorage.setItem('medcare-token', token);
    
    return { user: newUser, token };
  } catch (error) {
    console.error('Registration failed', error);
    throw error;
  }
};

// Login user
export const loginUser = (email: string, password: string): AuthState => {
  try {
    const users = JSON.parse(localStorage.getItem('medcare-users') || '[]');
    const user = users.find((u: User) => u.email === email && u.password === password);
    
    if (!user) {
      throw new Error('Invalid email or password');
    }
    
    // Generate token
    const token = generateToken(user);
    
    // Set current user
    localStorage.setItem('medcare-user', JSON.stringify(user));
    localStorage.setItem('medcare-token', token);
    
    return { user, token };
  } catch (error) {
    console.error('Login failed', error);
    throw error;
  }
};

// Logout user
export const logoutUser = () => {
  try {
    localStorage.removeItem('medcare-user');
    localStorage.removeItem('medcare-token');
    return { user: null, token: null };
  } catch (error) {
    console.error('Logout failed', error);
    throw error;
  }
};

// Check if token is valid
export const isTokenValid = (token: string): boolean => {
  try {
    const payload = JSON.parse(atob(token));
    return payload.exp > Date.now();
  } catch {
    return false;
  }
};

// Generate one-time access token for doctors
export const generateOneTimeToken = (patientId: string, doctorId: string): string => {
  const token = {
    id: uuidv4(),
    patientId,
    doctorId,
    createdAt: Date.now(),
    expires: Date.now() + 24 * 60 * 60 * 1000, // 24 hours
    used: false,
  };
  
  // Store token in localStorage
  const tokens = JSON.parse(localStorage.getItem('medcare-access-tokens') || '[]');
  tokens.push(token);
  localStorage.setItem('medcare-access-tokens', JSON.stringify(tokens));
  
  // Return token ID which will be shared with the doctor
  return token.id;
};

// Validate one-time access token
export const validateAccessToken = (tokenId: string, doctorId: string): boolean => {
  try {
    const tokens = JSON.parse(localStorage.getItem('medcare-access-tokens') || '[]');
    const tokenIndex = tokens.findIndex((t: { id: string; doctorId: string }) => t.id === tokenId && t.doctorId === doctorId);
    
    if (tokenIndex === -1) return false;
    
    const token = tokens[tokenIndex];
    
    // Check if token is expired or already used
    if (token.used || token.expires < Date.now()) {
      return false;
    }
    
    // Mark token as used
    tokens[tokenIndex].used = true;
    localStorage.setItem('medcare-access-tokens', JSON.stringify(tokens));
    
    // Log access
    const now = Date.now();
    const accessLogs = JSON.parse(localStorage.getItem('medcare-access-logs') || '[]');
    accessLogs.push({
      id: uuidv4(),
      patientId: token.patientId as string,
      doctorId,
      timestamp: now,
      tokenId,
    });
    localStorage.setItem('medcare-access-logs', JSON.stringify(accessLogs));
    
    return true;
  } catch {
    return false;
  }
};

// Get all access logs for a patient
export const getAccessLogs = (patientId: string) => {
  try {
    const logs = JSON.parse(localStorage.getItem('medcare-access-logs') || '[]');
    return logs.filter((log: { patientId: string }) => log.patientId === patientId);
  } catch {
    return [];
  }
};