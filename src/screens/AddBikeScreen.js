import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useBike } from '../context/BikeContext';

const AddBikeScreen = ({ navigation }) => {
  const [bikeData, setBikeData] = useState({
    bikeNumber: '',
    brand: '',
    model: '',
    type: '',
    year: '',
    color: '',
    frameSize: '',
    notes: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const { addBike } = useBike();

  const bikeTypes = [
    { id: 'mountain', name: 'Mountain Bike', icon: 'trail-sign-outline', color: '#4CAF50' },
    { id: 'road', name: 'Road Bike', icon: 'speedometer-outline', color: '#2196F3' },
    { id: 'hybrid', name: 'Hybrid Bike', icon: 'bicycle-outline', color: '#FF9800' },
    { id: 'electric', name: 'Electric Bike', icon: 'flash-outline', color: '#9C27B0' },
    { id: 'bmx', name: 'BMX', icon: 'bicycle-outline', color: '#F44336' },
    { id: 'folding', name: 'Folding Bike', icon: 'swap-horizontal-outline', color: '#607D8B' }
  ];

  const handleInputChange = (field, value) => {
    setBikeData(prev => ({ ...prev, [field]: value }));
  };

  const validateForm = () => {
    const { bikeNumber, brand, model, type } = bikeData;
    
    if (!bikeNumber.trim()) {
      Alert.alert('Error', 'Please enter a bike number');
      return false;
    }
    
    if (!brand.trim()) {
      Alert.alert('Error', 'Please enter the brand');
      return false;
    }
    
    if (!model.trim()) {
      Alert.alert('Error', 'Please enter the model');
      return false;
    }
    
    if (!type) {
      Alert.alert('Error', 'Please select a bike type');
      return false;
    }
    
    return true;
  };

  const handleAddBike = async () => {
    if (!validateForm()) return;

    setIsLoading(true);
    const result = await addBike(bikeData);
    
    if (result.success) {
      Alert.alert('Success', 'Bike added successfully!', [
        { text: 'OK', onPress: () => navigation.goBack() }
      ]);
    } else {
      Alert.alert('Error', result.error || 'Failed to add bike');
    }
    setIsLoading(false);
  };

  const BikeTypeSelector = () => (
    <View style={styles.bikeTypeContainer}>
      <Text style={styles.label}>Bike Type *</Text>
      <View style={styles.bikeTypeGrid}>
        {bikeTypes.map((type) => (
          <TouchableOpacity
            key={type.id}
            style={[
              styles.bikeTypeOption,
              bikeData.type === type.id && { 
                backgroundColor: type.color + '20',
                borderColor: type.color 
              }
            ]}
            onPress={() => handleInputChange('type', type.id)}
          >
            <Ionicons 
              name={type.icon} 
              size={24} 
              color={bikeData.type === type.id ? type.color : '#666'} 
            />
            <Text style={[
              styles.bikeTypeText,
              bikeData.type === type.id && { color: type.color, fontWeight: '600' }
            ]}>
              {type.name}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const InputField = ({ label, placeholder, value, onChangeText, required = false, ...props }) => (
    <View style={styles.inputContainer}>
      <Text style={styles.label}>
        {label} {required && <Text style={styles.required}>*</Text>}
      </Text>
      <TextInput
        style={styles.input}
        placeholder={placeholder}
        value={value}
        onChangeText={onChangeText}
        {...props}
      />
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color="#333" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Add New Bike</Text>
          <View style={{ width: 24 }} />
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          <InputField
            label="Bike Number"
            placeholder="e.g., B001, BK-2024-001"
            value={bikeData.bikeNumber}
            onChangeText={(value) => handleInputChange('bikeNumber', value)}
            required
          />

          <InputField
            label="Brand"
            placeholder="e.g., Trek, Specialized, Giant"
            value={bikeData.brand}
            onChangeText={(value) => handleInputChange('brand', value)}
            required
          />

          <InputField
            label="Model"
            placeholder="e.g., Domane SL 5"
            value={bikeData.model}
            onChangeText={(value) => handleInputChange('model', value)}
            required
          />

          <BikeTypeSelector />

          <View style={styles.row}>
            <View style={[styles.inputContainer, { flex: 1, marginRight: 10 }]}>
              <Text style={styles.label}>Year</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g., 2023"
                value={bikeData.year}
                onChangeText={(value) => handleInputChange('year', value)}
                keyboardType="numeric"
                maxLength={4}
              />
            </View>

            <View style={[styles.inputContainer, { flex: 1, marginLeft: 10 }]}>
              <Text style={styles.label}>Color</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g., Red"
                value={bikeData.color}
                onChangeText={(value) => handleInputChange('color', value)}
              />
            </View>
          </View>

          <InputField
            label="Frame Size"
            placeholder="e.g., Medium, 54cm, XL"
            value={bikeData.frameSize}
            onChangeText={(value) => handleInputChange('frameSize', value)}
          />

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Notes</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Any additional information about your bike..."
              value={bikeData.notes}
              onChangeText={(value) => handleInputChange('notes', value)}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <TouchableOpacity
            style={[styles.addButton, isLoading && styles.disabledButton]}
            onPress={handleAddBike}
            disabled={isLoading}
          >
            <Ionicons name="add" size={20} color="white" />
            <Text style={styles.addButtonText}>
              {isLoading ? 'Adding Bike...' : 'Add Bike'}
            </Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  keyboardView: {
    flex: 1,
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
  inputContainer: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  required: {
    color: '#FF3B30',
  },
  input: {
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 15,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  textArea: {
    height: 100,
    paddingTop: 15,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  bikeTypeContainer: {
    marginBottom: 20,
  },
  bikeTypeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  bikeTypeOption: {
    width: '48%',
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 15,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#e0e0e0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  bikeTypeText: {
    fontSize: 14,
    color: '#666',
    marginTop: 8,
    textAlign: 'center',
  },
  footer: {
    padding: 20,
    paddingTop: 10,
    backgroundColor: 'white',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  addButton: {
    flexDirection: 'row',
    backgroundColor: '#007AFF',
    borderRadius: 10,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  disabledButton: {
    opacity: 0.7,
  },
  addButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
    marginLeft: 8,
  },
});

export default AddBikeScreen;
