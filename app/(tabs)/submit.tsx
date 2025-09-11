import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  TextInput,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { 
  Send, 
  CheckCircle, 
  FileText, 
  User,
  MapPin,
  Phone,
  Calendar,
  Truck
} from 'lucide-react-native';

export default function SubmitScreen() {
  const [formData, setFormData] = useState({
    farmerName: '',
    phoneNumber: '',
    location: '',
    deliveryDate: '',
    quantity: '',
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const documents = [
    { name: 'Quality Certificate', status: 'uploaded' },
    { name: 'Weight Certificate', status: 'uploaded' },
    { name: 'Delivery Receipt', status: 'uploaded' },
  ];

  const handleSubmit = () => {
    if (!formData.farmerName || !formData.phoneNumber || !formData.location) {
      Alert.alert('Missing Information', 'Please fill in all required fields');
      return;
    }

    setIsSubmitting(true);
    
    // Simulate API call
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSubmitted(true);
    }, 2000);
  };

  if (isSubmitted) {
    return (
      <View style={styles.container}>
        <LinearGradient
          colors={['#4CAF50', '#66BB6A', '#81C784']}
          style={styles.successContainer}>
          <CheckCircle size={80} color="white" strokeWidth={2} />
          <Text style={styles.successTitle}>Submission Successful!</Text>
          <Text style={styles.successMessage}>
            Your maize procurement documents have been submitted successfully.
          </Text>
          <View style={styles.referenceContainer}>
            <Text style={styles.referenceLabel}>Reference Number:</Text>
            <Text style={styles.referenceNumber}>KO-{Date.now().toString().slice(-6)}</Text>
          </View>
          <Text style={styles.successNote}>
            You will receive a confirmation SMS shortly. Our team will review your documents within 24-48 hours.
          </Text>
          <TouchableOpacity 
            style={styles.doneButton}
            onPress={() => setIsSubmitted(false)}>
            <Text style={styles.doneButtonText}>Done</Text>
          </TouchableOpacity>
        </LinearGradient>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <LinearGradient
        colors={['#2D7D32', '#388E3C', '#4CAF50']}
        style={styles.header}>
        <Text style={styles.headerTitle}>Submit Application</Text>
        <Text style={styles.headerSubtitle}>
          Review your information and submit your procurement application
        </Text>
      </LinearGradient>

      <View style={styles.content}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Documents Summary</Text>
          <View style={styles.documentsGrid}>
            {documents.map((doc, index) => (
              <View key={index} style={styles.documentSummaryCard}>
                <FileText size={20} color="#2D7D32" strokeWidth={2} />
                <Text style={styles.documentSummaryName}>{doc.name}</Text>
                <CheckCircle size={16} color="#4CAF50" strokeWidth={2} />
              </View>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Farmer Information</Text>
          
          <View style={styles.inputContainer}>
            <View style={styles.inputWrapper}>
              <User size={20} color="#666" strokeWidth={2} />
              <TextInput
                style={styles.input}
                placeholder="Full Name *"
                value={formData.farmerName}
                onChangeText={(text) => setFormData({...formData, farmerName: text})}
                placeholderTextColor="#999"
              />
            </View>
          </View>

          <View style={styles.inputContainer}>
            <View style={styles.inputWrapper}>
              <Phone size={20} color="#666" strokeWidth={2} />
              <TextInput
                style={styles.input}
                placeholder="Phone Number *"
                value={formData.phoneNumber}
                onChangeText={(text) => setFormData({...formData, phoneNumber: text})}
                keyboardType="phone-pad"
                placeholderTextColor="#999"
              />
            </View>
          </View>

          <View style={styles.inputContainer}>
            <View style={styles.inputWrapper}>
              <MapPin size={20} color="#666" strokeWidth={2} />
              <TextInput
                style={styles.input}
                placeholder="Farm Location *"
                value={formData.location}
                onChangeText={(text) => setFormData({...formData, location: text})}
                placeholderTextColor="#999"
              />
            </View>
          </View>

          <View style={styles.inputContainer}>
            <View style={styles.inputWrapper}>
              <Calendar size={20} color="#666" strokeWidth={2} />
              <TextInput
                style={styles.input}
                placeholder="Expected Delivery Date"
                value={formData.deliveryDate}
                onChangeText={(text) => setFormData({...formData, deliveryDate: text})}
                placeholderTextColor="#999"
              />
            </View>
          </View>

          <View style={styles.inputContainer}>
            <View style={styles.inputWrapper}>
              <Truck size={20} color="#666" strokeWidth={2} />
              <TextInput
                style={styles.input}
                placeholder="Estimated Quantity (kg)"
                value={formData.quantity}
                onChangeText={(text) => setFormData({...formData, quantity: text})}
                keyboardType="numeric"
                placeholderTextColor="#999"
              />
            </View>
          </View>
        </View>

        <View style={styles.termsContainer}>
          <Text style={styles.termsTitle}>Terms & Conditions</Text>
          <Text style={styles.termsText}>
            By submitting this application, you agree to KO Grains' terms and conditions. 
            All information provided must be accurate and documents must be authentic.
          </Text>
        </View>

        <TouchableOpacity 
          style={[styles.submitButton, isSubmitting && styles.submitButtonDisabled]}
          onPress={handleSubmit}
          disabled={isSubmitting}
          activeOpacity={0.8}>
          {isSubmitting ? (
            <Text style={styles.submitButtonText}>Submitting...</Text>
          ) : (
            <>
              <Send size={20} color="white" strokeWidth={2} />
              <Text style={styles.submitButtonText}>Submit Application</Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  header: {
    paddingTop: 60,
    paddingBottom: 30,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: 'white',
    textAlign: 'center',
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.9)',
    textAlign: 'center',
    fontWeight: '400',
  },
  content: {
    padding: 20,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#2D7D32',
    marginBottom: 16,
  },
  documentsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  documentSummaryCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    flex: 1,
    marginHorizontal: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  documentSummaryName: {
    fontSize: 12,
    fontWeight: '500',
    color: '#333',
    textAlign: 'center',
    marginVertical: 8,
  },
  inputContainer: {
    marginBottom: 16,
  },
  inputWrapper: {
    backgroundColor: 'white',
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: '#333',
    marginLeft: 12,
    paddingVertical: 16,
  },
  termsContainer: {
    backgroundColor: '#FFF3E0',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    borderLeftWidth: 4,
    borderLeftColor: '#FFB300',
  },
  termsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#F57C00',
    marginBottom: 8,
  },
  termsText: {
    fontSize: 14,
    color: '#BF360C',
    lineHeight: 20,
  },
  submitButton: {
    backgroundColor: '#2D7D32',
    borderRadius: 16,
    paddingVertical: 18,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#2D7D32',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  submitButtonDisabled: {
    backgroundColor: '#A5D6A7',
    shadowOpacity: 0.1,
  },
  submitButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
    marginLeft: 8,
  },
  successContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  successTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: 'white',
    textAlign: 'center',
    marginTop: 24,
    marginBottom: 16,
  },
  successMessage: {
    fontSize: 16,
    color: 'white',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 32,
  },
  referenceContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    marginBottom: 24,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  referenceLabel: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    marginBottom: 8,
  },
  referenceNumber: {
    fontSize: 24,
    fontWeight: '700',
    color: 'white',
    letterSpacing: 2,
  },
  successNote: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.9)',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 32,
  },
  doneButton: {
    backgroundColor: 'white',
    borderRadius: 16,
    paddingHorizontal: 32,
    paddingVertical: 16,
  },
  doneButtonText: {
    color: '#4CAF50',
    fontSize: 16,
    fontWeight: '600',
  },
});