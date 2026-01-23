import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Switch
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { useLogout, LogoutUtils } from '../utils/logoutUtils';
import { createTestDoc, createDemoUsers, auth } from '../../config';

const ProfileScreen = ({ navigation }) => {
  const { user, isServiceProvider } = useAuth();
  const { handleLogout } = useLogout();
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [locationEnabled, setLocationEnabled] = useState(true);

  const ProfileOption = ({ icon, title, subtitle, onPress, rightComponent, color = '#007AFF' }) => (
    <TouchableOpacity style={styles.profileOption} onPress={onPress}>
      <View style={[styles.optionIcon, { backgroundColor: color + '20' }]}>
        <Ionicons name={icon} size={20} color={color} />
      </View>
      <View style={styles.optionContent}>
        <Text style={styles.optionTitle}>{title}</Text>
        {subtitle && <Text style={styles.optionSubtitle}>{subtitle}</Text>}
      </View>
      {rightComponent || <Ionicons name="chevron-forward" size={20} color="#ccc" />}
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.content}>
        {/* Profile Header */}
        <View style={styles.profileHeader}>
          <View style={styles.avatarContainer}>
            <Ionicons name="person" size={50} color="white" />
          </View>
          <Text style={styles.userName}>{user?.name || 'User'}</Text>
          <Text style={styles.userEmail}>{user?.email}</Text>
          <Text style={styles.userType}>
            {isServiceProvider ? 'Service Provider' : 'Customer'}
          </Text>
        </View>

        {/* Account Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account</Text>
          
          <ProfileOption
            icon="person-outline"
            title="Edit Profile"
            subtitle="Update your personal information"
            onPress={() => {/* TODO: Navigate to edit profile */}}
          />
          
          <ProfileOption
            icon="call-outline"
            title="Phone"
            subtitle={user?.phone || 'Add phone number'}
            onPress={() => {/* TODO: Edit phone */}}
          />
          
          <ProfileOption
            icon="location-outline"
            title="Address"
            subtitle="Manage your addresses"
            onPress={() => {/* TODO: Manage addresses */}}
          />
        </View>

        {/* Preferences Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Preferences</Text>
          
          <ProfileOption
            icon="notifications-outline"
            title="Notifications"
            subtitle="Push notifications and alerts"
            rightComponent={
              <Switch
                value={notificationsEnabled}
                onValueChange={setNotificationsEnabled}
                trackColor={{ false: '#e0e0e0', true: '#007AFF40' }}
                thumbColor={notificationsEnabled ? '#007AFF' : '#f4f3f4'}
              />
            }
          />
          
          <ProfileOption
            icon="location-outline"
            title="Location Services"
            subtitle="Allow location access"
            rightComponent={
              <Switch
                value={locationEnabled}
                onValueChange={setLocationEnabled}
                trackColor={{ false: '#e0e0e0', true: '#007AFF40' }}
                thumbColor={locationEnabled ? '#007AFF' : '#f4f3f4'}
              />
            }
          />
          
          <ProfileOption
            icon="moon-outline"
            title="Dark Mode"
            subtitle="Coming soon"
            onPress={() => Alert.alert('Coming Soon', 'Dark mode will be available in the next update')}
          />
        </View>

        {/* Support Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Support & Info</Text>
          
          <ProfileOption
            icon="help-circle-outline"
            title="Help & Support"
            subtitle="FAQ and contact support"
            onPress={() => Alert.alert('Help & Support', 'Contact us at support@bikeservice.com')}
            color="#4CAF50"
          />
          
          <ProfileOption
            icon="document-text-outline"
            title="Terms & Conditions"
            subtitle="Read our terms of service"
            onPress={() => Alert.alert('Terms & Conditions', 'Terms and conditions content here')}
            color="#FF9800"
          />
          
          <ProfileOption
            icon="shield-outline"
            title="Privacy Policy"
            subtitle="How we protect your data"
            onPress={() => Alert.alert('Privacy Policy', 'Privacy policy content here')}
            color="#9C27B0"
          />
          
          <ProfileOption
            icon="star-outline"
            title="Rate App"
            subtitle="Rate us on the app store"
            onPress={() => Alert.alert('Rate App', 'Thank you for using our app!')}
            color="#FFD700"
          />
        </View>

        {/* App Info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>App Info</Text>
          
          <ProfileOption
            icon="information-circle-outline"
            title="About"
            subtitle="Version 1.0.0"
            onPress={() => Alert.alert('About', 'BikeService Pro v1.0.0\nBuilt with React Native')}
            color="#666"
          />
          {/* Dev buttons for testing Firestore/Auth (remove in production) */}
          <View style={{ paddingHorizontal: 20, paddingVertical: 10 }}>
            <TouchableOpacity
              style={styles.devButton}
              onPress={async () => {
                try {
                  const res = await createTestDoc();
                  Alert.alert('createTestDoc', JSON.stringify(res));
                } catch (e) {
                  Alert.alert('createTestDoc error', String(e));
                }
              }}
            >
              <Text style={styles.devButtonText}>Create Test Doc</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.devButton, { marginTop: 10 }]}
              onPress={async () => {
                try {
                  const res = await createDemoUsers();
                  Alert.alert('createDemoUsers', JSON.stringify(res));
                } catch (e) {
                  Alert.alert('createDemoUsers error', String(e));
                }
              }}
            >
              <Text style={styles.devButtonText}>Create Demo Users</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.devButton, { marginTop: 10 }]}
              onPress={() => {
                try {
                  const u = auth.currentUser;
                  Alert.alert('Auth.currentUser', JSON.stringify(u || 'null'));
                } catch (e) {
                  Alert.alert('Auth error', String(e));
                }
              }}
            >
              <Text style={styles.devButtonText}>Show Auth State</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Logout */}
        <View style={styles.section}>
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <Ionicons name="log-out-outline" size={20} color="#F44336" />
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  content: {
    flex: 1,
  },
  profileHeader: {
    backgroundColor: 'white',
    alignItems: 'center',
    paddingVertical: 30,
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  avatarContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  userEmail: {
    fontSize: 16,
    color: '#666',
    marginBottom: 5,
  },
  userType: {
    fontSize: 14,
    color: '#007AFF',
    backgroundColor: '#007AFF20',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    overflow: 'hidden',
  },
  section: {
    backgroundColor: 'white',
    marginBottom: 20,
    paddingVertical: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 10,
    marginHorizontal: 20,
  },
  profileOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  optionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  optionContent: {
    flex: 1,
  },
  optionTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    marginBottom: 2,
  },
  optionSubtitle: {
    fontSize: 14,
    color: '#666',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 15,
    paddingHorizontal: 20,
    marginHorizontal: 20,
    borderRadius: 12,
    backgroundColor: '#F4433620',
    borderWidth: 1,
    borderColor: '#F44336',
  },
  logoutText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#F44336',
    marginLeft: 8,
  },
  devButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center'
  },
  devButtonText: {
    color: 'white',
    fontWeight: '600'
  }
});

export default ProfileScreen;
