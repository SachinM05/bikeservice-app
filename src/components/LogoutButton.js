import React from 'react';
import { TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLogout } from '../utils/logoutUtils';

/**
 * Reusable logout button component
 * @param {Object} props - Component props
 * @param {string} props.size - Icon size (default: 24)
 * @param {string} props.color - Icon color (default: '#FF3B30')
 * @param {Object} props.style - Additional styles
 * @param {string} props.confirmationType - Type of confirmation ('simple', 'detailed', 'custom')
 */
const LogoutButton = ({ 
  size = 24, 
  color = '#FF3B30', 
  style,
  confirmationType = 'detailed'
}) => {
  const { handleLogout } = useLogout();

  const onLogoutPress = () => {
    handleLogout(confirmationType);
  };

  return (
    <TouchableOpacity 
      style={[styles.button, style]} 
      onPress={onLogoutPress}
      activeOpacity={0.7}
    >
      <Ionicons name="log-out-outline" size={size} color={color} />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    padding: 8,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default LogoutButton;
