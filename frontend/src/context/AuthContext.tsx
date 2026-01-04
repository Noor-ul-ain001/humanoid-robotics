/**
 * Authentication context for managing user authentication state.
 * Uses httpOnly cookies for secure token storage (no localStorage).
 */
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { authService, User, UserProfile } from '../services/authService';

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, softwareBackground: string[], hardwareBackground: string[]) => Promise<void>;
  logout: () => Promise<void>;
  logoutAll: () => Promise<void>;
  fetchProfile: () => Promise<void>;
  updateProfile: (profileData: Partial<UserProfile>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is authenticated on initial load
    const checkAuthStatus = async () => {
      try {
        // Try to fetch profile (cookies sent automatically)
        const profileData = await authService.getProfile();
        setProfile(profileData);

        // Set user from profile data
        setUser({
          id: profileData.user_id,
          email: profileData.email,
          created_at: profileData.created_at,
        });
      } catch (error) {
        // Not authenticated or session expired
        setUser(null);
        setProfile(null);
      } finally {
        setLoading(false);
      }
    };

    checkAuthStatus();
  }, []);

  const fetchProfile = async () => {
    try {
      const profileData = await authService.getProfile();
      setProfile(profileData);
    } catch (error) {
      console.error('Failed to fetch profile:', error);
      throw error;
    }
  };

  const login = async (email: string, password: string) => {
    try {
      const response = await authService.login({ email, password });
      setUser(response.user);
      await fetchProfile();
    } catch (error) {
      throw error;
    }
  };

  const register = async (email: string, password: string, softwareBackground: string[], hardwareBackground: string[]) => {
    try {
      // Backend auto-logs user in and sets cookies
      const response = await authService.register({
        email,
        password,
        software_background: softwareBackground,
        hardware_background: hardwareBackground,
      });

      // Set user from registration response
      setUser(response.user);

      // Fetch profile to get full user data
      await fetchProfile();
    } catch (error) {
      throw error;
    }
  };

  const logout = async () => {
    await authService.logout();
    setUser(null);
    setProfile(null);
  };

  const logoutAll = async () => {
    await authService.logoutAll();
    setUser(null);
    setProfile(null);
  };

  const updateProfile = async (profileData: Partial<UserProfile>) => {
    try {
      const updatedProfile = await authService.updateProfile(profileData);
      setProfile(updatedProfile);
    } catch (error) {
      throw error;
    }
  };

  const value = {
    user,
    profile,
    loading,
    isAuthenticated: !!user,
    login,
    register,
    logout,
    logoutAll,
    fetchProfile,
    updateProfile,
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
