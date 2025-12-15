import createContextHook from '@nkzw/create-context-hook';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useState, useEffect } from 'react';
import type { User } from '@/types';

interface AuthContextValue {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (fullName: string, email: string, password: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  forgotPassword: (email: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AUTH_KEY = '@ecoguard_user';

export const [AuthProvider, useAuth] = createContextHook<AuthContextValue>(() => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const userJson = await AsyncStorage.getItem(AUTH_KEY);
      if (userJson) {
        const userData = JSON.parse(userJson);
        setUser(userData);
      }
    } catch (error) {
      console.error('Failed to load user:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const signIn = async (email: string, password: string) => {
    console.log('Signing in with:', email);
    
    const mockUser: User = {
      id: Math.random().toString(36).substring(7),
      email,
      fullName: 'Test User',
      createdAt: new Date(),
    };

    await AsyncStorage.setItem(AUTH_KEY, JSON.stringify(mockUser));
    setUser(mockUser);
  };

  const signUp = async (fullName: string, email: string, password: string) => {
    console.log('Signing up:', { fullName, email });
    
    const mockUser: User = {
      id: Math.random().toString(36).substring(7),
      email,
      fullName,
      createdAt: new Date(),
    };

    await AsyncStorage.setItem(AUTH_KEY, JSON.stringify(mockUser));
    setUser(mockUser);
  };

  const signInWithGoogle = async () => {
    console.log('Signing in with Google');
    
    const mockUser: User = {
      id: Math.random().toString(36).substring(7),
      email: 'google.user@gmail.com',
      fullName: 'Google User',
      createdAt: new Date(),
    };

    await AsyncStorage.setItem(AUTH_KEY, JSON.stringify(mockUser));
    setUser(mockUser);
  };

  const forgotPassword = async (email: string) => {
    console.log('Password reset requested for:', email);
    await new Promise(resolve => setTimeout(resolve, 1000));
  };

  const signOut = async () => {
    await AsyncStorage.removeItem(AUTH_KEY);
    setUser(null);
  };

  return {
    user,
    isLoading,
    isAuthenticated: !!user,
    signIn,
    signUp,
    signInWithGoogle,
    forgotPassword,
    signOut,
  };
});
