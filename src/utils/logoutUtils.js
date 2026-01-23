import React from 'react';
import { Alert } from 'react-native';
import { useAuth } from '../context/AuthContext';

/**
 * Custom hook for logout functionality with confirmation
 */
export const useLogout = () => {
  const { logout } = useAuth();

  const confirmLogout = (options = {}) => {
    const {
      title = 'Logout',
      message = 'Are you sure you want to logout? This will clear all your local data.',
      confirmText = 'Logout',
      cancelText = 'Cancel',
      onSuccess,
      onError
    } = options;

    Alert.alert(
      title,
      message,
      [
        { text: cancelText, style: 'cancel' },
        { 
          text: confirmText, 
          style: 'destructive',
          onPress: async () => {
            try {
              const result = await logout();
              if (result.success) {
                onSuccess?.();
              } else {
                throw new Error(result.error || 'Logout failed');
              }
            } catch (error) {
              console.error('Logout error:', error);
              onError?.(error.message);
              Alert.alert('Error', 'Failed to logout. Please try again.');
            }
          }
        }
      ]
    );
  };

  const quickLogout = async () => {
    try {
      const result = await logout();
      if (!result.success) {
        throw new Error(result.error || 'Logout failed');
      }
    } catch (error) {
      console.error('Quick logout error:', error);
      Alert.alert('Error', 'Failed to logout. Please try again.');
    }
  };

  const handleLogout = (type = 'detailed') => {
    switch (type) {
      case 'simple':
        confirmLogout({
          title: 'Logout',
          message: 'Are you sure you want to logout?'
        });
        break;
      case 'detailed':
        confirmLogout({
          title: 'Logout',
          message: 'Are you sure you want to logout? This will clear all your local data including bikes, bookings, and preferences.',
          confirmText: 'Yes, Logout'
        });
        break;
      case 'quick':
        quickLogout();
        break;
      default:
        confirmLogout();
    }
  };

  return {
    handleLogout,
    confirmLogout,
    quickLogout
  };
};

/**
 * Utility function for logout with different confirmation styles
 */
export const LogoutUtils = {
  // Standard logout confirmation
  standard: (logout) => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Logout', 
          style: 'destructive',
          onPress: logout 
        }
      ]
    );
  },

  // Logout with data warning
  withDataWarning: (logout) => {
    Alert.alert(
      'Logout',
      'Logging out will clear all your local data including bikes, bookings, and preferences. This action cannot be undone.\n\nDo you want to continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Yes, Logout', 
          style: 'destructive',
          onPress: logout 
        }
      ]
    );
  },

  // Quick logout for provider switching
  switchAccount: (logout) => {
    Alert.alert(
      'Switch Account',
      'This will log you out so you can sign in with a different account.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Switch Account', 
          style: 'default',
          onPress: logout 
        }
      ]
    );
  }
};
