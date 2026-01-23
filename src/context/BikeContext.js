import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { addBikeData } from '../../config';

const BikeContext = createContext();

export const useBike = () => {
  const context = useContext(BikeContext);
  if (!context) {
    throw new Error('useBike must be used within a BikeProvider');
  }
  return context;
};

export const BikeProvider = ({ children }) => {
  const [bikes, setBikes] = useState([]);
  const [services, setServices] = useState([]);
  const [serviceHistory, setServiceHistory] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    loadBikes();
    loadServices();
    loadServiceHistory();
  }, []);

  const loadBikes = async () => {
    try {
      const bikesData = await AsyncStorage.getItem('bikes');
      if (bikesData) {
        setBikes(JSON.parse(bikesData));
      }
    } catch (error) {
      console.error('Error loading bikes:', error);
    }
  };

  const loadServices = async () => {
    try {
      const servicesData = await AsyncStorage.getItem('services');
      if (servicesData) {
        setServices(JSON.parse(servicesData));
      } else {
        // Initialize with default services
        const defaultServices = [
          {
            id: '1',
            name: 'Basic Service',
            description: 'Basic cleaning, oiling, and minor adjustments',
            price: 299,
            duration: '1-2 hours',
            category: 'maintenance'
          },
          {
            id: '2',
            name: 'Full Service',
            description: 'Complete service including brake adjustment, gear tuning',
            price: 599,
            duration: '2-4 hours',
            category: 'maintenance'
          },
          {
            id: '3',
            name: 'Brake Repair',
            description: 'Brake pad replacement and brake system check',
            price: 199,
            duration: '30-60 minutes',
            category: 'repair'
          },
          {
            id: '4',
            name: 'Tire Replacement',
            description: 'Front or rear tire replacement with tube',
            price: 399,
            duration: '30 minutes',
            category: 'repair'
          }
        ];
        setServices(defaultServices);
        await AsyncStorage.setItem('services', JSON.stringify(defaultServices));
      }
    } catch (error) {
      console.error('Error loading services:', error);
    }
  };

  const loadServiceHistory = async () => {
    try {
      const historyData = await AsyncStorage.getItem('serviceHistory');
      if (historyData) {
        setServiceHistory(JSON.parse(historyData));
      }
    } catch (error) {
      console.error('Error loading service history:', error);
    }
  };

  const addBike = async (bikeData) => {
    try {
      // First write to Firestore
      const result = await addBikeData(bikeData.bikeNumber || bikeData.name || '', bikeData.price || 0, bikeData.available || true);
      if (!result.success) {
        console.error('Failed to add bike to Firestore:', result.error);
        return { success: false, error: result.error || 'Failed to add bike to Firestore' };
      }

      const newBike = {
        id: result.id || Date.now().toString(),
        ...bikeData,
        firestoreId: result.id || null,
        addedDate: new Date().toISOString()
      };

      const updatedBikes = [...bikes, newBike];
      setBikes(updatedBikes);
      await AsyncStorage.setItem('bikes', JSON.stringify(updatedBikes));
      return { success: true, bike: newBike };
    } catch (error) {
      console.error('Error adding bike:', error);
      return { success: false, error: 'Failed to add bike' };
    }
  };

  const updateBike = async (bikeId, updatedData) => {
    try {
      const updatedBikes = bikes.map(bike => 
        bike.id === bikeId ? { ...bike, ...updatedData } : bike
      );
      setBikes(updatedBikes);
      await AsyncStorage.setItem('bikes', JSON.stringify(updatedBikes));
      return { success: true };
    } catch (error) {
      console.error('Error updating bike:', error);
      return { success: false, error: 'Failed to update bike' };
    }
  };

  const deleteBike = async (bikeId) => {
    try {
      const updatedBikes = bikes.filter(bike => bike.id !== bikeId);
      setBikes(updatedBikes);
      await AsyncStorage.setItem('bikes', JSON.stringify(updatedBikes));
      return { success: true };
    } catch (error) {
      console.error('Error deleting bike:', error);
      return { success: false, error: 'Failed to delete bike' };
    }
  };

  const bookService = async (serviceBooking) => {
    try {
      const newBooking = {
        id: Date.now().toString(),
        ...serviceBooking,
        status: 'pending',
        bookingDate: new Date().toISOString()
      };
      
      const updatedHistory = [...serviceHistory, newBooking];
      setServiceHistory(updatedHistory);
      await AsyncStorage.setItem('serviceHistory', JSON.stringify(updatedHistory));
      return { success: true, booking: newBooking };
    } catch (error) {
      console.error('Error booking service:', error);
      return { success: false, error: 'Failed to book service' };
    }
  };

  const updateServiceStatus = async (bookingId, status) => {
    try {
      const updatedHistory = serviceHistory.map(booking => 
        booking.id === bookingId ? { ...booking, status } : booking
      );
      setServiceHistory(updatedHistory);
      await AsyncStorage.setItem('serviceHistory', JSON.stringify(updatedHistory));
      return { success: true };
    } catch (error) {
      console.error('Error updating service status:', error);
      return { success: false, error: 'Failed to update service status' };
    }
  };

  const value = {
    bikes,
    services,
    serviceHistory,
    isLoading,
    addBike,
    updateBike,
    deleteBike,
    bookService,
    updateServiceStatus,
    loadBikes,
    loadServices,
    loadServiceHistory
  };

  return (
    <BikeContext.Provider value={value}>
      {children}
    </BikeContext.Provider>
  );
};
