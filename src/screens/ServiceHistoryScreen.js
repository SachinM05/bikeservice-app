import React, { useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useBike } from '../context/BikeContext';
import { useAuth } from '../context/AuthContext';

const ServiceHistoryScreen = ({ navigation }) => {
  const { serviceHistory, updateServiceStatus, loadServiceHistory } = useBike();
  const { isServiceProvider } = useAuth();
  const [refreshing, setRefreshing] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState('all');

  const filterOptions = [
    { id: 'all', name: 'All', icon: 'list-outline' },
    { id: 'pending', name: 'Pending', icon: 'time-outline' },
    { id: 'confirmed', name: 'Confirmed', icon: 'checkmark-outline' },
    { id: 'in-progress', name: 'In Progress', icon: 'build-outline' },
    { id: 'completed', name: 'Completed', icon: 'checkmark-circle-outline' },
    { id: 'cancelled', name: 'Cancelled', icon: 'close-circle-outline' }
  ];

  const onRefresh = async () => {
    setRefreshing(true);
    await loadServiceHistory();
    setRefreshing(false);
  };

  const filteredHistory = serviceHistory.filter(service => 
    selectedFilter === 'all' || service.status === selectedFilter
  );

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return '#FF9800';
      case 'confirmed': return '#2196F3';
      case 'in-progress': return '#9C27B0';
      case 'completed': return '#4CAF50';
      case 'cancelled': return '#F44336';
      default: return '#666';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending': return 'time-outline';
      case 'confirmed': return 'checkmark-outline';
      case 'in-progress': return 'build-outline';
      case 'completed': return 'checkmark-circle-outline';
      case 'cancelled': return 'close-circle-outline';
      default: return 'help-outline';
    }
  };

  const handleStatusUpdate = (bookingId, currentStatus) => {
    if (!isServiceProvider) return;

    const statusOptions = [
      { id: 'confirmed', name: 'Confirm Booking' },
      { id: 'in-progress', name: 'Start Service' },
      { id: 'completed', name: 'Mark Completed' },
      { id: 'cancelled', name: 'Cancel Booking' }
    ];

    const availableOptions = statusOptions.filter(option => {
      if (currentStatus === 'pending') return ['confirmed', 'cancelled'].includes(option.id);
      if (currentStatus === 'confirmed') return ['in-progress', 'cancelled'].includes(option.id);
      if (currentStatus === 'in-progress') return ['completed'].includes(option.id);
      return false;
    });

    if (availableOptions.length === 0) return;

    Alert.alert(
      'Update Status',
      'Select new status for this booking:',
      [
        ...availableOptions.map(option => ({
          text: option.name,
          onPress: () => updateStatus(bookingId, option.id)
        })),
        { text: 'Cancel', style: 'cancel' }
      ]
    );
  };

  const updateStatus = async (bookingId, newStatus) => {
    const result = await updateServiceStatus(bookingId, newStatus);
    if (result.success) {
      Alert.alert('Success', 'Status updated successfully');
    } else {
      Alert.alert('Error', result.error);
    }
  };

  const renderServiceItem = ({ item }) => (
    <View style={styles.serviceCard}>
      <View style={styles.serviceHeader}>
        <View style={styles.serviceInfo}>
          <Text style={styles.serviceName}>{item.serviceName}</Text>
          <Text style={styles.bikeName}>{item.bikeName}</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) + '20' }]}>
          <Ionicons 
            name={getStatusIcon(item.status)} 
            size={16} 
            color={getStatusColor(item.status)} 
          />
          <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
            {item.status.charAt(0).toUpperCase() + item.status.slice(1).replace('-', ' ')}
          </Text>
        </View>
      </View>

      <View style={styles.serviceDetails}>
        <View style={styles.detailRow}>
          <Ionicons name="calendar-outline" size={16} color="#666" />
          <Text style={styles.detailText}>
            {item.date} at {item.timeSlot ? 
              new Date(`1970-01-01T${item.timeSlot}`).toLocaleTimeString('en-US', { 
                hour: 'numeric', 
                minute: '2-digit', 
                hour12: true 
              }) : 'Time TBD'
            }
          </Text>
        </View>
        
        <View style={styles.detailRow}>
          <Ionicons name="cash-outline" size={16} color="#666" />
          <Text style={styles.detailText}>₹{item.servicePrice}</Text>
        </View>

        {item.urgency && item.urgency !== 'normal' && (
          <View style={styles.detailRow}>
            <Ionicons 
              name="warning-outline" 
              size={16} 
              color={item.urgency === 'emergency' ? '#F44336' : '#FF9800'} 
            />
            <Text style={[
              styles.detailText, 
              { color: item.urgency === 'emergency' ? '#F44336' : '#FF9800' }
            ]}>
              {item.urgency.charAt(0).toUpperCase() + item.urgency.slice(1)}
            </Text>
          </View>
        )}

        {isServiceProvider && (
          <View style={styles.detailRow}>
            <Ionicons name="person-outline" size={16} color="#666" />
            <Text style={styles.detailText}>
              {item.customerName} • {item.customerPhone}
            </Text>
          </View>
        )}
      </View>

      {item.notes && (
        <View style={styles.notesContainer}>
          <Text style={styles.notesLabel}>Notes:</Text>
          <Text style={styles.notesText}>{item.notes}</Text>
        </View>
      )}

      <View style={styles.serviceFooter}>
        <Text style={styles.bookingDate}>
          Booked: {new Date(item.bookingDate).toLocaleDateString()}
        </Text>
        
        <View style={styles.actionButtons}>
          {isServiceProvider && ['pending', 'confirmed', 'in-progress'].includes(item.status) && (
            <TouchableOpacity 
              style={styles.actionButton}
              onPress={() => handleStatusUpdate(item.id, item.status)}
            >
              <Ionicons name="build-outline" size={16} color="#007AFF" />
              <Text style={styles.actionButtonText}>Update</Text>
            </TouchableOpacity>
          )}
          
          {!isServiceProvider && item.status === 'pending' && (
            <TouchableOpacity 
              style={[styles.actionButton, styles.cancelButton]}
              onPress={() => updateStatus(item.id, 'cancelled')}
            >
              <Ionicons name="close-outline" size={16} color="#F44336" />
              <Text style={[styles.actionButtonText, { color: '#F44336' }]}>Cancel</Text>
            </TouchableOpacity>
          )}

          {item.status === 'completed' && (
            <TouchableOpacity 
              style={styles.actionButton}
              onPress={() => {/* TODO: Show rating modal */}}
            >
              <Ionicons name="star-outline" size={16} color="#FFD700" />
              <Text style={styles.actionButtonText}>Rate</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );

  const FilterBar = () => (
    <View style={styles.filterContainer}>
      <FlatList
        horizontal
        data={filterOptions}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[
              styles.filterButton,
              selectedFilter === item.id && styles.filterButtonActive
            ]}
            onPress={() => setSelectedFilter(item.id)}
          >
            <Ionicons 
              name={item.icon} 
              size={16} 
              color={selectedFilter === item.id ? 'white' : '#666'} 
            />
            <Text style={[
              styles.filterButtonText,
              selectedFilter === item.id && styles.filterButtonTextActive
            ]}>
              {item.name}
            </Text>
          </TouchableOpacity>
        )}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterList}
      />
    </View>
  );

  const EmptyState = () => (
    <View style={styles.emptyState}>
      <Ionicons name="time-outline" size={80} color="#ccc" />
      <Text style={styles.emptyTitle}>
        {selectedFilter === 'all' ? 'No Service History' : `No ${selectedFilter} Services`}
      </Text>
      <Text style={styles.emptySubtitle}>
        {selectedFilter === 'all' 
          ? 'Your service bookings will appear here' 
          : `No services with ${selectedFilter} status found`
        }
      </Text>
      {selectedFilter === 'all' && !isServiceProvider && (
        <TouchableOpacity 
          style={styles.bookServiceButton}
          onPress={() => navigation.navigate('Services')}
        >
          <Ionicons name="add" size={20} color="white" />
          <Text style={styles.bookServiceText}>Book Your First Service</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>
          {isServiceProvider ? 'Service Bookings' : 'Service History'}
        </Text>
        <View style={styles.headerStats}>
          <Text style={styles.headerStatsText}>
            {filteredHistory.length} {selectedFilter === 'all' ? 'Total' : selectedFilter}
          </Text>
        </View>
      </View>

      <FilterBar />

      {filteredHistory.length > 0 ? (
        <FlatList
          data={filteredHistory}
          renderItem={renderServiceItem}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.listContainer}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          showsVerticalScrollIndicator={false}
        />
      ) : (
        <EmptyState />
      )}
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
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  headerStats: {
    backgroundColor: '#007AFF20',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
  },
  headerStatsText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#007AFF',
  },
  filterContainer: {
    backgroundColor: 'white',
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  filterList: {
    paddingHorizontal: 20,
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingVertical: 8,
    marginRight: 10,
    borderRadius: 20,
    backgroundColor: '#f0f0f0',
  },
  filterButtonActive: {
    backgroundColor: '#007AFF',
  },
  filterButtonText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 5,
  },
  filterButtonTextActive: {
    color: 'white',
  },
  listContainer: {
    padding: 15,
  },
  serviceCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  serviceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  serviceInfo: {
    flex: 1,
    marginRight: 10,
  },
  serviceName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 2,
  },
  bikeName: {
    fontSize: 14,
    color: '#666',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  serviceDetails: {
    gap: 8,
    marginBottom: 12,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  detailText: {
    fontSize: 14,
    color: '#666',
  },
  notesContainer: {
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    padding: 10,
    marginBottom: 12,
  },
  notesLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  notesText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  serviceFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  bookingDate: {
    fontSize: 12,
    color: '#999',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: '#f0f0f0',
    gap: 4,
  },
  cancelButton: {
    backgroundColor: '#FF343420',
  },
  actionButtonText: {
    fontSize: 12,
    color: '#007AFF',
    fontWeight: '500',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 20,
    marginBottom: 10,
  },
  emptySubtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 30,
  },
  bookServiceButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#007AFF',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 25,
    gap: 8,
  },
  bookServiceText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default ServiceHistoryScreen;
