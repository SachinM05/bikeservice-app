import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Modal
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useBike } from '../context/BikeContext';
import { useAuth } from '../context/AuthContext';

const BookServiceScreen = ({ navigation, route }) => {
  const { service, selectedBike } = route.params || {};
  const { bikes, bookService } = useBike();
  const { user } = useAuth();
  
  const [bookingData, setBookingData] = useState({
    bikeId: selectedBike?.id || '',
    serviceId: service?.id || '',
    date: '',
    timeSlot: '',
    urgency: 'normal',
    notes: ''
  });
  
  const [showBikeModal, setShowBikeModal] = useState(false);
  const [showDateModal, setShowDateModal] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Generate available dates (next 14 days)
  const getAvailableDates = () => {
    const dates = [];
    const today = new Date();
    
    for (let i = 1; i <= 14; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      
      // Skip Sundays
      if (date.getDay() !== 0) {
        dates.push({
          date: date.toISOString().split('T')[0],
          display: date.toLocaleDateString('en-US', { 
            weekday: 'short', 
            month: 'short', 
            day: 'numeric' 
          }),
          dayName: date.toLocaleDateString('en-US', { weekday: 'long' })
        });
      }
    }
    return dates;
  };

  const timeSlots = [
    { id: '09:00', display: '9:00 AM', available: true },
    { id: '10:00', display: '10:00 AM', available: true },
    { id: '11:00', display: '11:00 AM', available: false },
    { id: '14:00', display: '2:00 PM', available: true },
    { id: '15:00', display: '3:00 PM', available: true },
    { id: '16:00', display: '4:00 PM', available: true },
    { id: '17:00', display: '5:00 PM', available: false }
  ];

  const urgencyLevels = [
    { id: 'normal', name: 'Normal', description: 'Within 3-5 days', color: '#4CAF50' },
    { id: 'urgent', name: 'Urgent', description: 'Within 1-2 days', color: '#FF9800' },
    { id: 'emergency', name: 'Emergency', description: 'Same day service', color: '#F44336' }
  ];

  const selectedBikeData = bikes.find(bike => bike.id === bookingData.bikeId);
  const availableDates = getAvailableDates();

  const handleBooking = async () => {
    // Validation
    if (!bookingData.bikeId) {
      Alert.alert('Error', 'Please select a bike');
      return;
    }
    
    if (!bookingData.date) {
      Alert.alert('Error', 'Please select a date');
      return;
    }
    
    if (!bookingData.timeSlot) {
      Alert.alert('Error', 'Please select a time slot');
      return;
    }

    setIsLoading(true);
    
    const booking = {
      ...bookingData,
      serviceName: service.name,
      servicePrice: service.price,
      bikeName: selectedBikeData.name,
      customerName: user.name,
      customerPhone: user.phone,
      status: 'pending'
    };

    const result = await bookService(booking);
    
    if (result.success) {
      Alert.alert(
        'Booking Confirmed!', 
        `Your service has been booked for ${bookingData.date} at ${timeSlots.find(t => t.id === bookingData.timeSlot)?.display}`,
        [
          { 
            text: 'OK', 
            onPress: () => navigation.navigate('History')
          }
        ]
      );
    } else {
      Alert.alert('Error', result.error || 'Failed to book service');
    }
    
    setIsLoading(false);
  };

  const BikeSelector = () => (
    <Modal visible={showBikeModal} animationType="slide" presentationStyle="pageSheet">
      <SafeAreaView style={styles.modalContainer}>
        <View style={styles.modalHeader}>
          <Text style={styles.modalTitle}>Select Bike</Text>
          <TouchableOpacity onPress={() => setShowBikeModal(false)}>
            <Ionicons name="close" size={24} color="#333" />
          </TouchableOpacity>
        </View>
        
        <ScrollView style={styles.modalContent}>
          {bikes.map((bike) => (
            <TouchableOpacity
              key={bike.id}
              style={[
                styles.bikeOption,
                bookingData.bikeId === bike.id && styles.bikeOptionSelected
              ]}
              onPress={() => {
                setBookingData(prev => ({ ...prev, bikeId: bike.id }));
                setShowBikeModal(false);
              }}
            >
              <View style={styles.bikeOptionInfo}>
                <Text style={styles.bikeOptionName}>{bike.name}</Text>
                <Text style={styles.bikeOptionDetails}>
                  {bike.brand} {bike.model} • {bike.type}
                </Text>
              </View>
              {bookingData.bikeId === bike.id && (
                <Ionicons name="checkmark-circle" size={24} color="#007AFF" />
              )}
            </TouchableOpacity>
          ))}
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );

  const DateSelector = () => (
    <Modal visible={showDateModal} animationType="slide" presentationStyle="pageSheet">
      <SafeAreaView style={styles.modalContainer}>
        <View style={styles.modalHeader}>
          <Text style={styles.modalTitle}>Select Date</Text>
          <TouchableOpacity onPress={() => setShowDateModal(false)}>
            <Ionicons name="close" size={24} color="#333" />
          </TouchableOpacity>
        </View>
        
        <ScrollView style={styles.modalContent}>
          {availableDates.map((dateOption) => (
            <TouchableOpacity
              key={dateOption.date}
              style={[
                styles.dateOption,
                bookingData.date === dateOption.date && styles.dateOptionSelected
              ]}
              onPress={() => {
                setBookingData(prev => ({ ...prev, date: dateOption.date }));
                setShowDateModal(false);
              }}
            >
              <View>
                <Text style={styles.dateOptionDay}>{dateOption.dayName}</Text>
                <Text style={styles.dateOptionDate}>{dateOption.display}</Text>
              </View>
              {bookingData.date === dateOption.date && (
                <Ionicons name="checkmark-circle" size={24} color="#007AFF" />
              )}
            </TouchableOpacity>
          ))}
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Book Service</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.content}>
        {/* Service Details */}
        <View style={styles.serviceCard}>
          <Text style={styles.serviceName}>{service?.name}</Text>
          <Text style={styles.serviceDescription}>{service?.description}</Text>
          <View style={styles.serviceDetails}>
            <View style={styles.serviceDetailItem}>
              <Ionicons name="cash-outline" size={20} color="#666" />
              <Text style={styles.serviceDetailText}>₹{service?.price}</Text>
            </View>
            <View style={styles.serviceDetailItem}>
              <Ionicons name="time-outline" size={20} color="#666" />
              <Text style={styles.serviceDetailText}>{service?.duration}</Text>
            </View>
          </View>
        </View>

        {/* Bike Selection */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Select Bike</Text>
          <TouchableOpacity 
            style={styles.selector}
            onPress={() => setShowBikeModal(true)}
          >
            <View style={styles.selectorContent}>
              {selectedBikeData ? (
                <View>
                  <Text style={styles.selectorText}>{selectedBikeData.name}</Text>
                  <Text style={styles.selectorSubtext}>
                    {selectedBikeData.brand} {selectedBikeData.model}
                  </Text>
                </View>
              ) : (
                <Text style={styles.selectorPlaceholder}>Choose your bike</Text>
              )}
            </View>
            <Ionicons name="chevron-forward" size={20} color="#666" />
          </TouchableOpacity>
        </View>

        {/* Date Selection */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Select Date</Text>
          <TouchableOpacity 
            style={styles.selector}
            onPress={() => setShowDateModal(true)}
          >
            <View style={styles.selectorContent}>
              {bookingData.date ? (
                <View>
                  <Text style={styles.selectorText}>
                    {availableDates.find(d => d.date === bookingData.date)?.dayName}
                  </Text>
                  <Text style={styles.selectorSubtext}>
                    {availableDates.find(d => d.date === bookingData.date)?.display}
                  </Text>
                </View>
              ) : (
                <Text style={styles.selectorPlaceholder}>Choose date</Text>
              )}
            </View>
            <Ionicons name="chevron-forward" size={20} color="#666" />
          </TouchableOpacity>
        </View>

        {/* Time Slot Selection */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Select Time</Text>
          <View style={styles.timeSlotGrid}>
            {timeSlots.map((slot) => (
              <TouchableOpacity
                key={slot.id}
                style={[
                  styles.timeSlot,
                  !slot.available && styles.timeSlotDisabled,
                  bookingData.timeSlot === slot.id && styles.timeSlotSelected
                ]}
                onPress={() => slot.available && setBookingData(prev => ({ ...prev, timeSlot: slot.id }))}
                disabled={!slot.available}
              >
                <Text style={[
                  styles.timeSlotText,
                  !slot.available && styles.timeSlotTextDisabled,
                  bookingData.timeSlot === slot.id && styles.timeSlotTextSelected
                ]}>
                  {slot.display}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Urgency Selection */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Service Urgency</Text>
          {urgencyLevels.map((level) => (
            <TouchableOpacity
              key={level.id}
              style={[
                styles.urgencyOption,
                bookingData.urgency === level.id && { borderColor: level.color }
              ]}
              onPress={() => setBookingData(prev => ({ ...prev, urgency: level.id }))}
            >
              <View style={styles.urgencyInfo}>
                <Text style={styles.urgencyName}>{level.name}</Text>
                <Text style={styles.urgencyDescription}>{level.description}</Text>
              </View>
              <View style={[
                styles.urgencyIndicator,
                bookingData.urgency === level.id && { backgroundColor: level.color }
              ]} />
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      {/* Footer */}
      <View style={styles.footer}>
        <View style={styles.totalContainer}>
          <Text style={styles.totalLabel}>Total Amount</Text>
          <Text style={styles.totalAmount}>₹{service?.price}</Text>
        </View>
        <TouchableOpacity
          style={[styles.bookButton, isLoading && styles.disabledButton]}
          onPress={handleBooking}
          disabled={isLoading}
        >
          <Text style={styles.bookButtonText}>
            {isLoading ? 'Booking...' : 'Confirm Booking'}
          </Text>
        </TouchableOpacity>
      </View>

      <BikeSelector />
      <DateSelector />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  serviceCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  serviceName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  serviceDescription: {
    fontSize: 16,
    color: '#666',
    lineHeight: 22,
    marginBottom: 15,
  },
  serviceDetails: {
    flexDirection: 'row',
    gap: 20,
  },
  serviceDetailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  serviceDetailText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  section: {
    marginBottom: 25,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  selector: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 15,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  selectorContent: {
    flex: 1,
  },
  selectorText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
  },
  selectorSubtext: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  selectorPlaceholder: {
    fontSize: 16,
    color: '#999',
  },
  timeSlotGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  timeSlot: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 15,
    minWidth: '30%',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#e0e0e0',
  },
  timeSlotSelected: {
    borderColor: '#007AFF',
    backgroundColor: '#007AFF20',
  },
  timeSlotDisabled: {
    backgroundColor: '#f5f5f5',
    borderColor: '#e0e0e0',
  },
  timeSlotText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
  },
  timeSlotTextSelected: {
    color: '#007AFF',
    fontWeight: '600',
  },
  timeSlotTextDisabled: {
    color: '#999',
  },
  urgencyOption: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 15,
    marginBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#e0e0e0',
  },
  urgencyInfo: {
    flex: 1,
  },
  urgencyName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  urgencyDescription: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  urgencyIndicator: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#e0e0e0',
  },
  footer: {
    backgroundColor: 'white',
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  totalContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  totalLabel: {
    fontSize: 16,
    color: '#666',
  },
  totalAmount: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  bookButton: {
    backgroundColor: '#007AFF',
    borderRadius: 12,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
  },
  disabledButton: {
    opacity: 0.7,
  },
  bookButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  modalContent: {
    flex: 1,
    padding: 20,
  },
  bikeOption: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 15,
    marginBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  bikeOptionSelected: {
    borderWidth: 2,
    borderColor: '#007AFF',
  },
  bikeOptionInfo: {
    flex: 1,
  },
  bikeOptionName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  bikeOptionDetails: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  dateOption: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 15,
    marginBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  dateOptionSelected: {
    borderWidth: 2,
    borderColor: '#007AFF',
  },
  dateOptionDay: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  dateOptionDate: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
});

export default BookServiceScreen;
