import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Image,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import {
  Camera,
  FileText,
  CheckCircle,
  Upload,
  AlertCircle,
  Plus,
  Eye,
  ArrowLeft,
  Layers,
} from 'lucide-react-native';

import { router, useLocalSearchParams } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import DocumentScanner from 'react-native-document-scanner-plugin';
import { useAuth } from '@/contexts/AuthContext';
import { API_CONFIG, getApiUrl } from '@/config/api';

interface Document {
  id: string;
  name: string;
  description: string;
  status: 'pending' | 'uploaded' | 'verified';
  uploadDate?: string;
  imageUri?: string;
  required?: boolean;
}

interface DocumentStack {
  id: number;
  name: string;
  description: string;
  document_types: Array<{
    name: string;
    description: string;
    required: boolean;
  }>;
}

export default function DocumentsScreen() {
  const { token } = useAuth();
  const params = useLocalSearchParams();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentStep, setCurrentStep] = useState<
    'select_stack' | 'upload_docs'
  >('select_stack');
  const [selectedStack, setSelectedStack] = useState<DocumentStack | null>(
    null
  );
  const [availableStacks, setAvailableStacks] = useState<DocumentStack[]>([]);
  const [loadingStacks, setLoadingStacks] = useState(false);
  const [documents, setDocuments] = useState<Document[]>([]);

  // Load available document stacks
  const loadStacks = useCallback(async () => {
    if (!token) return;

    setLoadingStacks(true);
    try {
      const response = await fetch(
        getApiUrl(API_CONFIG.ENDPOINTS.DOCUMENT_STACKS),
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      );

      // Check if response is ok and content-type is JSON
      if (!response.ok) {
        console.error('API Error:', response.status, response.statusText);
        return;
      }

      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        console.error('API returned non-JSON response:', contentType);
        const text = await response.text();
        console.error('Response body:', text);
        return;
      }

      const result = await response.json();

      if (result.success) {
        setAvailableStacks(result.data);
      } else {
        console.error('API Error:', result.message);
      }
    } catch (error) {
      console.error('Error loading stacks:', error);
    } finally {
      setLoadingStacks(false);
    }
  }, [token]);

  // Initialize screen
  useEffect(() => {
    if (token) {
      loadStacks();
    }
  }, [token]);

  // Handle pre-selected stack from params
  useEffect(() => {
    if (params.stackId && params.stackName) {
      const preSelectedStack = {
        id: parseInt(params.stackId as string),
        name: params.stackName as string,
        description: '',
        document_types: [],
      };
      setSelectedStack(preSelectedStack);
      setCurrentStep('upload_docs');
    }
  }, [params.stackId, params.stackName]);

  // Update documents when stack is selected
  useEffect(() => {
    if (selectedStack && selectedStack.document_types) {
      const stackDocuments = selectedStack.document_types.map((type) => ({
        id: type.name.toLowerCase().replace(/\s+/g, '_'),
        name: type.name,
        description:
          type.description || `Upload your ${type.name.toLowerCase()}`,
        status: 'pending' as const,
        required: type.required,
      }));
      setDocuments(stackDocuments);
    }
  }, [selectedStack]);

  const selectStack = (stack: DocumentStack) => {
    setSelectedStack(stack);
    setCurrentStep('upload_docs');
  };

  const requestPermissions = async () => {
    if (Platform.OS !== 'web') {
      const { status } =
        await ImagePicker.requestMediaLibraryPermissionsAsync();
      const cameraStatus = await ImagePicker.requestCameraPermissionsAsync();

      if (status !== 'granted' || cameraStatus.status !== 'granted') {
        Alert.alert(
          'Permissions Required',
          'Camera and gallery permissions are required to scan documents.'
        );
        return false;
      }
    }
    return true;
  };

  const scanDocumentWithCamera = async (docId: string) => {
    try {
      const hasPermission = await requestPermissions();
      if (!hasPermission) return;

      // Use document scanner plugin for better document scanning
      const { scannedImages } = await DocumentScanner.scanDocument({
        maxNumDocuments: 1,
        croppedImageQuality: 100,
      });

      if (scannedImages && scannedImages.length > 0) {
        const scannedImageUri = scannedImages[0];
        updateDocumentStatus(docId, scannedImageUri);
      }
    } catch (error) {
      console.error('Document scanning error:', error);

      // Fallback to regular camera if document scanner fails
      try {
        const result = await ImagePicker.launchCameraAsync({
          mediaTypes: ['images'],
          allowsEditing: true,
          aspect: [4, 3],
          quality: 0.8,
        });

        if (!result.canceled && result.assets[0]) {
          updateDocumentStatus(docId, result.assets[0].uri);
        }
      } catch (fallbackError) {
        Alert.alert('Error', 'Failed to scan document. Please try again.');
      }
    }
  };

  const pickImageFromGallery = async (docId: string) => {
    try {
      const hasPermission = await requestPermissions();
      if (!hasPermission) return;

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        updateDocumentStatus(docId, result.assets[0].uri);
      }
    } catch (error) {
      console.error('Gallery picker error:', error);
      Alert.alert(
        'Error',
        'Failed to pick image from gallery. Please try again.'
      );
    }
  };

  const submitDocuments = async () => {
    if (!token || !selectedStack) {
      Alert.alert('Error', 'Please select a document stack first.');
      return;
    }

    // Check if all required documents are uploaded
    const requiredDocs = documents.filter((doc) => doc.required);
    const uploadedRequiredDocs = requiredDocs.filter(
      (doc) => doc.status === 'uploaded'
    );

    if (uploadedRequiredDocs.length < requiredDocs.length) {
      Alert.alert(
        'Error',
        'Please upload all required documents before submitting.'
      );
      return;
    }

    setIsSubmitting(true);

    try {
      // Prepare FormData
      const formData = new FormData();

      // Add document stack ID
      formData.append('document_stack_id', selectedStack.id.toString());

      // Add each document file to FormData
      const documentsData: any = {};
      for (const doc of documents) {
        if (doc.imageUri) {
          const filename = `${doc.id}.jpg`;
          const file = {
            uri: doc.imageUri,
            type: 'image/jpeg',
            name: filename,
          } as any;

          formData.append(`documents[${doc.id}]`, file);
          documentsData[doc.id] = filename;
        }
      }

      const apiUrl = getApiUrl(API_CONFIG.ENDPOINTS.DOCUMENT_SUBMISSIONS);
      console.log('Submitting to URL:', apiUrl);

      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const result = await response.json();

      if (response.ok && result.success) {
        Alert.alert(
          'Submission Completed!',
          `Your documents have been submitted successfully for processing. Reference: ${result.data.submission_id}. You'll receive an email with a review link once processing is complete.`,
          [
            {
              text: 'View Status',
              onPress: () => router.push('/status'),
            },
            {
              text: 'OK',
              style: 'default',
            },
          ]
        );

        // Reset for next submission
        setCurrentStep('select_stack');
        setSelectedStack(null);
        setDocuments([]);
      } else {
        const errorMessage =
          result.message || result.error || 'Failed to submit documents';
        console.error('API Error:', result);
        Alert.alert('Submission Failed', errorMessage);
      }
    } catch (error) {
      console.error('Submission error:', error);
      Alert.alert('Error', 'An unexpected error occurred. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const updateDocumentStatus = (docId: string, imageUri: string) => {
    setDocuments((docs) =>
      docs.map((doc) =>
        doc.id === docId
          ? {
              ...doc,
              status: 'uploaded',
              uploadDate: new Date().toLocaleDateString(),
              imageUri,
            }
          : doc
      )
    );
  };

  const handleDocumentScan = (docId: string) => {
    Alert.alert('Scan Document', 'Choose how you want to add the document:', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Document Scanner',
        onPress: () => scanDocumentWithCamera(docId),
      },
      {
        text: 'Gallery',
        onPress: () => pickImageFromGallery(docId),
      },
    ]);
  };

  const previewDocument = (document: Document) => {
    if (document.imageUri) {
      Alert.alert(
        document.name,
        `Document uploaded on ${document.uploadDate}`,
        [
          { text: 'OK', style: 'default' },
          { text: 'Retake', onPress: () => handleDocumentScan(document.id) },
        ]
      );
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'uploaded':
        return <CheckCircle size={24} color="#4CAF50" strokeWidth={2} />;
      case 'verified':
        return <CheckCircle size={24} color="#2D7D32" strokeWidth={2} />;
      default:
        return <AlertCircle size={24} color="#FF9800" strokeWidth={2} />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'uploaded':
        return '#4CAF50';
      case 'verified':
        return '#2D7D32';
      default:
        return '#FF9800';
    }
  };

  const renderStackSelection = () => (
    <View style={styles.content}>
      <Text style={styles.sectionTitle}>Select Document Stack</Text>
      <Text style={styles.sectionSubtitle}>
        Choose a document stack to define what types of documents you want to
        process together.
      </Text>

      {loadingStacks ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#6366F1" />
          <Text style={styles.loadingText}>Loading stacks...</Text>
        </View>
      ) : availableStacks.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Layers size={48} color="#CCC" strokeWidth={1} />
          <Text style={styles.emptyTitle}>No Document Stacks Available</Text>
          <Text style={styles.emptyText}>
            You need to create a document stack first to upload documents.
            Document stacks define what types of documents you want to process
            together.
          </Text>
          <TouchableOpacity
            style={styles.createStackButton}
            onPress={() => router.push('/stacks')}
            activeOpacity={0.8}
          >
            <Plus size={20} color="#6366F1" strokeWidth={2} />
            <Text style={styles.createStackButtonText}>
              Create Document Stack
            </Text>
          </TouchableOpacity>

          <View style={styles.helpCard}>
            <FileText size={24} color="#6366F1" strokeWidth={2} />
            <View style={styles.helpContent}>
              <Text style={styles.helpTitle}>How it works</Text>
              <Text style={styles.helpText}>
                1. Create a document stack in the Stacks tab{'\n'}
                2. Define what document types you need{'\n'}
                3. Come back here to upload your documents{'\n'}
                4. Track processing in the Status tab
              </Text>
            </View>
          </View>
        </View>
      ) : (
        <View style={styles.stacksList}>
          <View style={styles.instructionCard}>
            <Upload size={24} color="#6366F1" strokeWidth={2} />
            <View style={styles.instructionContent}>
              <Text style={styles.instructionTitle}>Ready to Upload?</Text>
              <Text style={styles.instructionText}>
                Select a document stack below to start uploading your documents.
                Each stack defines the types of documents needed for processing.
              </Text>
            </View>
          </View>

          {availableStacks.map((stack) => (
            <TouchableOpacity
              key={stack.id}
              style={styles.stackCard}
              onPress={() => selectStack(stack)}
              activeOpacity={0.8}
            >
              <View style={styles.stackHeader}>
                <Layers size={24} color="#6366F1" strokeWidth={2} />
                <View style={styles.stackInfo}>
                  <Text style={styles.stackName}>{stack.name}</Text>
                  <Text style={styles.stackDescription}>
                    {stack.description}
                  </Text>
                </View>
                <View style={styles.selectStackButton}>
                  <Text style={styles.selectStackButtonText}>Select</Text>
                </View>
              </View>
              <View style={styles.documentTypesList}>
                <Text style={styles.documentTypesLabel}>
                  Required documents:
                </Text>
                {stack.document_types.map((type, index) => (
                  <View key={index} style={styles.documentTypeChip}>
                    <Text style={styles.documentTypeText}>{type.name}</Text>
                    {type.required && (
                      <Text style={styles.requiredIndicator}>*</Text>
                    )}
                  </View>
                ))}
              </View>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );

  const renderDocumentUpload = () => (
    <View style={styles.content}>
      {selectedStack && (
        <View style={styles.selectedStackContainer}>
          <View style={styles.selectedStackHeader}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => {
                setCurrentStep('select_stack');
                setSelectedStack(null);
                setDocuments([]);
              }}
              activeOpacity={0.8}
            >
              <ArrowLeft size={20} color="#6366F1" strokeWidth={2} />
            </TouchableOpacity>
            <View style={styles.selectedStackInfo}>
              <Text style={styles.selectedStackName}>{selectedStack.name}</Text>
              <Text style={styles.selectedStackDescription}>
                {selectedStack.description}
              </Text>
            </View>
          </View>
        </View>
      )}

      <Text style={styles.sectionTitle}>Upload Documents</Text>
      <Text style={styles.sectionSubtitle}>
        Upload all required documents for processing. Documents marked with *
        are required.
      </Text>

      <View style={styles.documentsContainer}>
        {documents.map((document) => (
          <View key={document.id} style={styles.documentCard}>
            <View style={styles.documentHeader}>
              <View style={styles.documentInfo}>
                <Text style={styles.documentName}>{document.name}</Text>
                <Text style={styles.documentDescription}>
                  {document.description}
                </Text>
                {document.uploadDate && (
                  <Text style={styles.uploadDate}>
                    Uploaded: {document.uploadDate}
                  </Text>
                )}
              </View>
              <View style={styles.statusContainer}>
                {getStatusIcon(document.status)}
              </View>
            </View>

            {document.imageUri && (
              <View style={styles.imageContainer}>
                <Image
                  source={{ uri: document.imageUri }}
                  style={styles.documentImage}
                />
                <TouchableOpacity
                  style={styles.previewButton}
                  onPress={() => previewDocument(document)}
                  activeOpacity={0.8}
                >
                  <Eye size={16} color="white" strokeWidth={2} />
                </TouchableOpacity>
              </View>
            )}

            <View style={styles.documentActions}>
              <View
                style={[
                  styles.statusBadge,
                  { backgroundColor: getStatusColor(document.status) },
                ]}
              >
                <Text style={styles.statusText}>
                  {document.status === 'pending'
                    ? 'Required'
                    : document.status === 'uploaded'
                    ? 'Uploaded'
                    : 'Verified'}
                </Text>
              </View>

              {document.status === 'pending' && (
                <TouchableOpacity
                  style={styles.uploadButton}
                  onPress={() => handleDocumentScan(document.id)}
                  activeOpacity={0.8}
                >
                  <Camera size={16} color="white" strokeWidth={2} />
                  <Text style={styles.uploadButtonText}>Scan</Text>
                </TouchableOpacity>
              )}

              {document.status === 'uploaded' && (
                <View style={styles.uploadedActions}>
                  <TouchableOpacity
                    style={styles.retakeButton}
                    onPress={() => handleDocumentScan(document.id)}
                    activeOpacity={0.8}
                  >
                    <Upload size={16} color="#2D7D32" strokeWidth={2} />
                    <Text style={styles.retakeButtonText}>Retake</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          </View>
        ))}
      </View>

      <View style={styles.helpCard}>
        <FileText size={24} color="#2D7D32" strokeWidth={2} />
        <View style={styles.helpContent}>
          <Text style={styles.helpTitle}>Document Guidelines</Text>
          <Text style={styles.helpText}>
            • Ensure documents are clear and readable{'\n'}• All text should be
            visible without blur{'\n'}• Use good lighting for scanning{'\n'}•
            Avoid shadows and reflections
          </Text>
        </View>
      </View>

      {uploadedCount === documents.length && (
        <TouchableOpacity
          style={[styles.nextButton, isSubmitting && styles.nextButtonDisabled]}
          activeOpacity={0.8}
          onPress={submitDocuments}
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <>
              <ActivityIndicator size="small" color="white" />
              <Text style={styles.nextButtonText}>Submitting...</Text>
            </>
          ) : (
            <>
              <Text style={styles.nextButtonText}>Complete Submission</Text>
              <Plus size={20} color="white" strokeWidth={2} />
            </>
          )}
        </TouchableOpacity>
      )}
    </View>
  );

  const uploadedCount = documents.filter(
    (doc) => doc.status !== 'pending'
  ).length;
  const progress =
    documents.length > 0 ? (uploadedCount / documents.length) * 100 : 0;

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <LinearGradient
        colors={['#6366F1', '#8B5CF6', '#A855F7']}
        style={styles.header}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <Text style={styles.headerTitle}>Cribnote Snapper</Text>
        <Text style={styles.headerSubtitle}>
          {currentStep === 'select_stack'
            ? 'Select your document processing workflow'
            : `Upload Documents (${uploadedCount} of ${documents.length})`}
        </Text>
        {currentStep === 'upload_docs' && documents.length > 0 && (
          <View style={styles.progressContainer}>
            <View style={styles.progressBar}>
              <View style={[styles.progressFill, { width: `${progress}%` }]} />
            </View>
            <Text style={styles.progressText}>{Math.round(progress)}%</Text>
          </View>
        )}
      </LinearGradient>

      {currentStep === 'select_stack'
        ? renderStackSelection()
        : renderDocumentUpload()}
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
    color: 'white',
    textAlign: 'center',
    fontWeight: '500',
    marginBottom: 20,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  progressBar: {
    flex: 1,
    height: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 4,
    overflow: 'hidden',
    marginRight: 12,
  },
  progressFill: {
    height: '100%',
    backgroundColor: 'white',
    borderRadius: 4,
  },
  progressText: {
    fontSize: 14,
    fontWeight: '600',
    color: 'white',
    minWidth: 35,
  },
  content: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#2D7D32',
    marginBottom: 8,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: 24,
  },
  documentsContainer: {
    marginBottom: 24,
  },
  documentCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  documentHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  documentInfo: {
    flex: 1,
    marginRight: 12,
  },
  documentName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  documentDescription: {
    fontSize: 13,
    color: '#666',
    lineHeight: 18,
  },
  uploadDate: {
    fontSize: 12,
    color: '#4CAF50',
    fontWeight: '500',
    marginTop: 4,
  },
  statusContainer: {
    alignItems: 'center',
  },
  documentActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    flex: 1,
    marginRight: 12,
  },
  statusText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
  },
  uploadButton: {
    backgroundColor: '#2D7D32',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
  },
  uploadButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 6,
  },
  retakeButton: {
    backgroundColor: 'transparent',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#2D7D32',
    flexDirection: 'row',
    alignItems: 'center',
  },
  retakeButtonText: {
    color: '#2D7D32',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 6,
  },
  helpCard: {
    backgroundColor: '#E8F5E8',
    borderRadius: 16,
    padding: 20,
    flexDirection: 'row',
    marginBottom: 24,
  },
  helpContent: {
    marginLeft: 16,
    flex: 1,
  },
  helpTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2D7D32',
    marginBottom: 8,
  },
  helpText: {
    fontSize: 13,
    color: '#555',
    lineHeight: 18,
  },
  nextButton: {
    backgroundColor: '#2D7D32',
    borderRadius: 16,
    paddingVertical: 16,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#2D7D32',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  nextButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    marginRight: 8,
  },
  nextButtonDisabled: {
    opacity: 0.6,
  },
  imageContainer: {
    position: 'relative',
    marginBottom: 16,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#f5f5f5',
  },
  documentImage: {
    width: '100%',
    height: 200,
    resizeMode: 'cover',
  },
  previewButton: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: 'rgba(45, 125, 50, 0.8)',
    padding: 8,
    borderRadius: 20,
  },
  uploadedActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  infoCard: {
    backgroundColor: '#E3F2FD',
    borderRadius: 16,
    padding: 20,
    marginTop: 16,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1976D2',
    marginBottom: 8,
  },
  infoText: {
    fontSize: 14,
    color: '#1565C0',
    lineHeight: 20,
  },
  searchContainer: {
    marginBottom: 20,
  },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    marginLeft: 12,
    color: '#333',
  },
  searchResults: {
    backgroundColor: 'white',
    borderRadius: 12,
    maxHeight: 300,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  purchaseOrderItem: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  poHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  poNumber: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2D7D32',
    marginLeft: 8,
  },
  poSupplier: {
    fontSize: 14,
    color: '#333',
    marginBottom: 2,
  },
  poDate: {
    fontSize: 12,
    color: '#666',
  },
  noResults: {
    alignItems: 'center',
    padding: 40,
    backgroundColor: 'white',
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  noResultsText: {
    fontSize: 14,
    color: '#666',
    marginTop: 8,
  },
  selectedPoContainer: {
    marginBottom: 24,
  },
  selectedPoLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    marginBottom: 8,
  },
  selectedPoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F5E8',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#2D7D32',
  },
  selectedPoInfo: {
    flex: 1,
    marginLeft: 12,
  },
  selectedPoNumber: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2D7D32',
  },
  selectedPoSupplier: {
    fontSize: 14,
    color: '#555',
  },
  changePoButton: {
    backgroundColor: '#2D7D32',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  changePoText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  optionalPoContainer: {
    marginBottom: 24,
    backgroundColor: '#F0F8F0',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  optionalPoLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2D7D32',
    marginBottom: 4,
  },
  optionalPoDescription: {
    fontSize: 13,
    color: '#666',
    lineHeight: 18,
    marginBottom: 12,
  },
  selectPoButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#2D7D32',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  selectPoButtonText: {
    color: '#2D7D32',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 6,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: 'white',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  modalBody: {
    padding: 20,
  },
  loadingContainer: {
    alignItems: 'center',
    padding: 40,
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
    marginTop: 12,
  },
  emptyContainer: {
    alignItems: 'center',
    padding: 40,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 24,
  },
  createStackButton: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: '#6366F1',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  createStackButtonText: {
    color: '#6366F1',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  stacksList: {
    marginTop: 16,
  },
  stackCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  stackHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  stackInfo: {
    flex: 1,
    marginLeft: 12,
  },
  stackName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  stackDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  documentTypesList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  documentTypeChip: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  documentTypeText: {
    fontSize: 12,
    color: '#374151',
    fontWeight: '500',
  },
  requiredIndicator: {
    fontSize: 12,
    color: '#EF4444',
    fontWeight: '600',
    marginLeft: 2,
  },
  selectedStackContainer: {
    marginBottom: 24,
  },
  selectedStackHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0F4FF',
    borderRadius: 12,
    padding: 16,
  },
  backButton: {
    padding: 8,
    marginRight: 8,
  },
  selectedStackInfo: {
    flex: 1,
  },
  selectedStackName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6366F1',
    marginBottom: 2,
  },
  selectedStackDescription: {
    fontSize: 14,
    color: '#555',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  closeButton: {
    padding: 4,
  },
  instructionCard: {
    backgroundColor: '#F0F4FF',
    borderRadius: 16,
    padding: 20,
    flexDirection: 'row',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#E0E7FF',
  },
  instructionContent: {
    marginLeft: 16,
    flex: 1,
  },
  instructionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6366F1',
    marginBottom: 8,
  },
  instructionText: {
    fontSize: 14,
    color: '#555',
    lineHeight: 20,
  },
  selectStackButton: {
    backgroundColor: '#6366F1',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  selectStackButtonText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  documentTypesLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
    marginBottom: 8,
  },
});
