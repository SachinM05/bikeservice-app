import React, { useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
  RefreshControl
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useBike } from '../context/BikeContext';

const BikeListScreen = ({ navigation }) => {
  const { bikes, deleteBike, loadBikes } = useBike();
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadBikes();
    setRefreshing(false);
  };

  const handleDeleteBike = (bikeId, bikeName) => {
    Alert.alert(
      'Delete Bike',
      `Are you sure you want to delete ${bikeName}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            const result = await deleteBike(bikeId);
            if (result.success) {
              Alert.alert('Success', 'Bike deleted successfully');
            } else {
              Alert.alert('Error', result.error);
            }
          }
        }
      ]
    );
  };

  const getBikeTypeIcon = (type) => {
    switch (type?.toLowerCase()) {
      case 'mountain':
        return 'trail-sign-outline';
      case 'road':
        return 'speedometer-outline';
      case 'hybrid':
        return 'bicycle-outline';
      case 'electric':
        return 'flash-outline';
      default:
        return 'bicycle-outline';
    }
  };

  const getBikeTypeColor = (type) => {
    switch (type?.toLowerCase()) {
      case 'mountain':
        return '#4CAF50';
      case 'road':
        return '#2196F3';
      case 'hybrid':
        return '#FF9800';
      case 'electric':
        return '#9C27B0';
      default:
        return '#007AFF';
    }
  };

  const renderBikeItem = ({ item }) => (
    <View style={styles.bikeCard}>
      <View style={styles.bikeHeader}>
        <View style={styles.bikeInfo}>
          <View style={[styles.bikeTypeIcon, { backgroundColor: getBikeTypeColor(item.type) + '20' }]}>
            <Ionicons 
              name={getBikeTypeIcon(item.type)} 
              size={24} 
              color={getBikeTypeColor(item.type)} 
            />
          </View>
          <View style={styles.bikeDetails}>
            <Text style={styles.bikeName}>{item.name}</Text>
            <Text style={styles.bikeModel}>{item.brand} {item.model}</Text>
            <Text style={styles.bikeType}>{item.type} Bike</Text>
          </View>
        </View>
        <View style={styles.bikeActions}>
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => navigation.navigate('Services', { 
              screen: 'ServiceList', 
              params: { selectedBike: item } 
            })}
          >
            <Ionicons name="build-outline" size={20} color="#007AFF" />
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => handleDeleteBike(item.id, item.name)}
          >
            <Ionicons name="trash-outline" size={20} color="#FF3B30" />
          </TouchableOpacity>
        </View>
      </View>
      
      <View style={styles.bikeSpecs}>
        {item.year && (
          <View style={styles.specItem}>
            <Ionicons name="calendar-outline" size={16} color="#666" />
            <Text style={styles.specText}>{item.year}</Text>
          </View>
        )}
        {item.color && (
          <View style={styles.specItem}>
            <Ionicons name="color-palette-outline" size={16} color="#666" />
            <Text style={styles.specText}>{item.color}</Text>
          </View>
        )}
        {item.frameSize && (
          <View style={styles.specItem}>
            <Ionicons name="resize-outline" size={16} color="#666" />
            <Text style={styles.specText}>{item.frameSize}</Text>
          </View>
        )}
      </View>

      {item.notes && (
        <View style={styles.notesContainer}>
          <Text style={styles.notesLabel}>Notes:</Text>
          <Text style={styles.notesText}>{item.notes}</Text>
        </View>
      )}

      <View style={styles.bikeFooter}>
        <Text style={styles.addedDate}>
          Added: {new Date(item.addedDate).toLocaleDateString()}
        </Text>
        <TouchableOpacity 
          style={styles.serviceButton}
          onPress={() => navigation.navigate('Services', { 
            screen: 'BookService', 
            params: { selectedBike: item } 
          })}
        >
          <Text style={styles.serviceButtonText}>Book Service</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const EmptyState = () => (
    <View style={styles.emptyState}>
      <Ionicons name="bicycle-outline" size={80} color="#ccc" />
      <Text style={styles.emptyTitle}>No Bikes Added</Text>
      <Text style={styles.emptySubtitle}>
        Add your first bike to start booking services
      </Text>
      <TouchableOpacity 
        style={styles.addFirstBikeButton}
        onPress={() => navigation.navigate('AddBike')}
      >
        <Ionicons name="add" size={20} color="white" />
        <Text style={styles.addFirstBikeText}>Add Your First Bike</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Bikes</Text>
        <TouchableOpacity 
          style={styles.addButton}
          onPress={() => navigation.navigate('AddBike')}
        >
          <Ionicons name="add" size={24} color="white" />
        </TouchableOpacity>
      </View>

      {bikes.length > 0 ? (
        <FlatList
          data={bikes}
          renderItem={renderBikeItem}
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
  addButton: {
    backgroundColor: '#007AFF',
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContainer: {
    padding: 15,
  },
  bikeCard: {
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
  bikeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 15,
  },
  bikeInfo: {
    flexDirection: 'row',
    flex: 1,
  },
  bikeTypeIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  bikeDetails: {
    flex: 1,
  },
  bikeName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 2,
  },
  bikeModel: {
    fontSize: 16,
    color: '#666',
    marginBottom: 2,
  },
  bikeType: {
    fontSize: 14,
    color: '#999',
  },
  bikeActions: {
    flexDirection: 'row',
    gap: 10,
  },
  actionButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  bikeSpecs: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 15,
    marginBottom: 10,
  },
  specItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  specText: {
    fontSize: 14,
    color: '#666',
  },
  notesContainer: {
    marginTop: 10,
    padding: 10,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
  },
  notesLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 5,
  },
  notesText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  bikeFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 15,
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  addedDate: {
    fontSize: 12,
    color: '#999',
  },
  serviceButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 6,
  },
  serviceButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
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
  addFirstBikeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#007AFF',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 25,
    gap: 8,
  },
  addFirstBikeText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default BikeListScreen;
