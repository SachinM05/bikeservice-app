import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { auth, signIn as signInWithConfig, signUp as signUpWithConfig } from '../../config';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      const userData = await AsyncStorage.getItem('userData');
      if (userData) {
        setUser(JSON.parse(userData));
      }
    } catch (error) {
      console.error('Error checking auth status:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (email, password) => {
    try {
      // Use centralized signIn from config to ensure single Auth instance
      const res = await signInWithConfig(email, password);
      if (!res.success) {
        console.error('Login failed:', res.code, res.error);
        return { success: false, error: res.error, code: res.code };
      }
      const userCredential = res.user;
      const userData = {
        id: userCredential.uid,
        email: userCredential.email,
        name: userCredential.displayName || '',
        phone: userCredential.phoneNumber || '',
        isServiceProvider: email.includes('provider')
      };
      await AsyncStorage.setItem('userData', JSON.stringify(userData));
      setUser(userData);
      return { success: true };
    } catch (error) {
      console.error('Login error (unexpected):', error);
      return { success: false, error: 'Login failed' };
    }
  };

  const register = async (userData) => {
    try {
      // Use centralized signUp from config
      const res = await signUpWithConfig(userData.email, userData.password);
      if (!res.success) {
        console.error('Register failed:', res.code, res.error);
        return { success: false, error: res.error, code: res.code };
      }
      // Ensure signed in (config.signUp returns user but may not ensure auth state)
      const signInRes = await signInWithConfig(userData.email, userData.password);
      if (!signInRes.success) {
        console.warn('Sign-in after registration failed:', signInRes.code, signInRes.error);
      }
      const newUser = {
        id: res.user.uid,
        email: res.user.email,
        name: userData.name,
        phone: userData.phone,
        isServiceProvider: userData.userType === 'provider'
      };
      await AsyncStorage.setItem('userData', JSON.stringify(newUser));
      setUser(newUser);
      return { success: true };
    } catch (error) {
      console.error('Register error (unexpected):', error);
      return { success: false, error: 'Registration failed' };
    }
  };

  const logout = async () => {
    try {
      // Clear user data
      await AsyncStorage.removeItem('userData');
      
      // Clear all app data for a fresh start
      await AsyncStorage.removeItem('bikes');
      await AsyncStorage.removeItem('services');
      await AsyncStorage.removeItem('serviceHistory');
      
      setUser(null);
      return { success: true };
    } catch (error) {
      console.error('Logout error:', error);
      return { success: false, error: 'Failed to logout' };
    }
  };

  const updateProfile = async (updatedData) => {
    try {
      const updatedUser = { ...user, ...updatedData };
      await AsyncStorage.setItem('userData', JSON.stringify(updatedUser));
      setUser(updatedUser);
      return { success: true };
    } catch (error) {
      console.error('Update profile error:', error);
      return { success: false, error: 'Profile update failed' };
    }
  };

  const value = {
    user,
    isLoading,
    login,
    register,
    logout,
    updateProfile,
    isAuthenticated: !!user,
    isServiceProvider: user?.isServiceProvider || false
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
