import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';

// Import screens
import LoginScreen from '../screens/auth/LoginScreen';
import RegisterScreen from '../screens/auth/RegisterScreen';
import HomeScreen from '../screens/HomeScreen';
import BikeListScreen from '../screens/BikeListScreen';
import AddBikeScreen from '../screens/AddBikeScreen';
import ServiceScreen from '../screens/ServiceScreen';
import BookServiceScreen from '../screens/BookServiceScreen';
import ServiceHistoryScreen from '../screens/ServiceHistoryScreen';
import ProfileScreen from '../screens/ProfileScreen';
import ProviderDashboardScreen from '../screens/provider/ProviderDashboardScreen';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

const AuthStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="Login" component={LoginScreen} />
    <Stack.Screen name="Register" component={RegisterScreen} />
  </Stack.Navigator>
);

const CustomerTabs = () => (
  <Tab.Navigator
    screenOptions={({ route }) => ({
      tabBarIcon: ({ focused, color, size }) => {
        let iconName;
        switch (route.name) {
          case 'Home':
            iconName = focused ? 'home' : 'home-outline';
            break;
          case 'Bikes':
            iconName = focused ? 'bicycle' : 'bicycle-outline';
            break;
          case 'Services':
            iconName = focused ? 'build' : 'build-outline';
            break;
          case 'History':
            iconName = focused ? 'time' : 'time-outline';
            break;
          case 'Profile':
            iconName = focused ? 'person' : 'person-outline';
            break;
          default:
            iconName = 'circle';
        }
        return <Ionicons name={iconName} size={size} color={color} />;
      },
      tabBarActiveTintColor: '#007AFF',
      tabBarInactiveTintColor: 'gray',
      headerShown: false
    })}
  >
    <Tab.Screen name="Home" component={HomeScreen} />
    <Tab.Screen name="Bikes" component={BikeStack} />
    <Tab.Screen name="Services" component={ServiceStack} />
    <Tab.Screen name="History" component={ServiceHistoryScreen} />
    <Tab.Screen name="Profile" component={ProfileScreen} />
  </Tab.Navigator>
);

const ProviderTabs = () => (
  <Tab.Navigator
    screenOptions={({ route }) => ({
      tabBarIcon: ({ focused, color, size }) => {
        let iconName;
        switch (route.name) {
          case 'Dashboard':
            iconName = focused ? 'apps' : 'apps-outline';
            break;
          case 'Services':
            iconName = focused ? 'build' : 'build-outline';
            break;
          case 'Bookings':
            iconName = focused ? 'calendar' : 'calendar-outline';
            break;
          case 'Profile':
            iconName = focused ? 'person' : 'person-outline';
            break;
          default:
            iconName = 'circle';
        }
        return <Ionicons name={iconName} size={size} color={color} />;
      },
      tabBarActiveTintColor: '#007AFF',
      tabBarInactiveTintColor: 'gray',
      headerShown: false
    })}
  >
    <Tab.Screen name="Dashboard" component={ProviderDashboardScreen} />
    <Tab.Screen name="Services" component={ServiceStack} />
    <Tab.Screen name="Bookings" component={ServiceHistoryScreen} />
    <Tab.Screen name="Profile" component={ProfileScreen} />
  </Tab.Navigator>
);

const BikeStack = () => (
  <Stack.Navigator>
    <Stack.Screen 
      name="BikeList" 
      component={BikeListScreen} 
      options={{ title: 'My Bikes' }}
    />
    <Stack.Screen 
      name="AddBike" 
      component={AddBikeScreen} 
      options={{ title: 'Add New Bike' }}
    />
  </Stack.Navigator>
);

const ServiceStack = () => (
  <Stack.Navigator>
    <Stack.Screen 
      name="ServiceList" 
      component={ServiceScreen} 
      options={{ title: 'Services' }}
    />
    <Stack.Screen 
      name="BookService" 
      component={BookServiceScreen} 
      options={{ title: 'Book Service' }}
    />
  </Stack.Navigator>
);

const MainNavigator = () => {
  const { isAuthenticated, isServiceProvider } = useAuth();

  if (!isAuthenticated) {
    return <AuthStack />;
  }

  return isServiceProvider ? <ProviderTabs /> : <CustomerTabs />;
};

export default MainNavigator;
