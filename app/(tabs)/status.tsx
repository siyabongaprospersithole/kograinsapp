import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Modal,
  Image,
  Alert,
  ActivityIndicator,
  TextInput,
  Platform,
  Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Clock, CircleCheck as CheckCircle, CircleAlert as AlertCircle, FileText, Calendar, User, MapPin, Truck, Eye, X, Activity, Upload, Camera, Plus, Search } from 'lucide-react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useAuth } from '@/contexts/AuthContext';
import { API_CONFIG, getApiUrl } from '@/config/api';
import * as ImagePicker from 'expo-image-picker';
import DocumentScanner from 'react-native-document-scanner-plugin';

interface Submission {
  id: number;
  submission_id: string;
  status: 'pending' | 'under_review' | 'approved' | 'rejected';
  workflow_stage: 'initial_documents' | 'pending_po' | 'completed';
  requires_attention: boolean;
  quality_certificate: string | null;
  weight_certificate: string | null;
  quality_analysis: string | null;
  purchase_order: string | null;
  purchase_order_number: string | null;
  quality_certificate_url?: string | null;
  weight_certificate_url?: string | null;
  quality_analysis_url?: string | null;
  purchase_order_url?: string | null;
  notes: string | null;
  submitted_at: string;
  po_requested_at: string | null;
  created_at: string;
  updated_at: string;
  activities?: ActivityItem[];
}

interface ActivityItem {
  id: number;
  activity: string;
  description: string | null;
  created_at: string;
}

export default function StatusScreen() {
  const { token } = useAuth();
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSubmission, setSelectedSubmission] = useState<Submission | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [uploadingPO, setUploadingPO] = useState(false);
  const [poModalVisible, setPOModalVisible] = useState(false);
  const [selectedPOSubmission, setSelectedPOSubmission] = useState<Submission | null>(null);
  const [purchaseOrderNumber, setPurchaseOrderNumber] = useState('');
  const [purchaseOrderImage, setPurchaseOrderImage] = useState<string | null>(null);
  const [blinkAnim] = useState(new Animated.Value(1));
  const [linkPOModalVisible, setLinkPOModalVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  const loadSubmissions = useCallback(async () => {
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      const response = await fetch(getApiUrl(API_CONFIG.ENDPOINTS.SUBMISSIONS), {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      const result = await response.json();

      if (response.ok && result.success) {
        setSubmissions(result.data);
      } else {
        console.error('Failed to load submissions:', result.message);
      }
    } catch (error) {
      console.error('Error loading submissions:', error);
    } finally {
      setLoading(false);
    }
  }, [token]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadSubmissions();
    setRefreshing(false);
  }, [loadSubmissions]);

  useFocusEffect(
    useCallback(() => {
      loadSubmissions();
    }, [loadSubmissions])
  );

  // Blinking animation for pending submissions
  useEffect(() => {
    const animate = () => {
      Animated.sequence([
        Animated.timing(blinkAnim, {
          toValue: 0.3,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(blinkAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ]).start(() => animate());
    };
    animate();
  }, []);

  const loadSubmissionDetails = async (submissionId: number) => {
    if (!token) return;

    setLoadingDetails(true);
    try {
      const response = await fetch(getApiUrl(API_CONFIG.ENDPOINTS.SUBMISSION_DETAIL(submissionId)), {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      const result = await response.json();

      if (response.ok && result.success) {
        setSelectedSubmission(result.data);
        setModalVisible(true);
      } else {
        Alert.alert('Error', 'Failed to load submission details');
      }
    } catch (error) {
      console.error('Error loading submission details:', error);
      Alert.alert('Error', 'Network error. Please try again.');
    } finally {
      setLoadingDetails(false);
    }
  };

  const requestPermissions = async () => {
    if (Platform.OS !== 'web') {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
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

  const scanPurchaseOrder = async () => {
    try {
      const hasPermission = await requestPermissions();
      if (!hasPermission) return;

      // Use document scanner plugin for better document scanning
      const { scannedImages } = await DocumentScanner.scanDocument({
        maxNumDocuments: 1,
        croppedImageQuality: 100,
      });

      if (scannedImages && scannedImages.length > 0) {
        setPurchaseOrderImage(scannedImages[0]);
      }
    } catch (error) {
      console.error('Document scanning error:', error);
      
      // Fallback to regular camera if document scanner fails
      try {
        const result = await ImagePicker.launchCameraAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          allowsEditing: true,
          aspect: [4, 3],
          quality: 0.8,
        });

        if (!result.canceled && result.assets[0]) {
          setPurchaseOrderImage(result.assets[0].uri);
        }
      } catch (fallbackError) {
        Alert.alert('Error', 'Failed to scan document. Please try again.');
      }
    }
  };

  const pickPOFromGallery = async () => {
    try {
      const hasPermission = await requestPermissions();
      if (!hasPermission) return;

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setPurchaseOrderImage(result.assets[0].uri);
      }
    } catch (error) {
      console.error('Gallery picker error:', error);
      Alert.alert('Error', 'Failed to pick image from gallery. Please try again.');
    }
  };

  const handlePOUpload = (submission: Submission) => {
    setSelectedPOSubmission(submission);
    setPurchaseOrderNumber('');
    setPurchaseOrderImage(null);
    setPOModalVisible(true);
  };

  const handleLinkExistingPO = (submission: Submission) => {
    setSelectedPOSubmission(submission);
    setSearchQuery('');
    setSearchResults([]);
    setLinkPOModalVisible(true);
  };

  // Search purchase orders
  const searchPurchaseOrders = async (query: string) => {
    if (!token || query.length < 2) {
      setSearchResults([]);
      return;
    }

    setIsSearching(true);
    try {
      const apiUrl = getApiUrl('/purchase-orders/search');
      const response = await fetch(`${apiUrl}?q=${encodeURIComponent(query)}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      const result = await response.json();
    
      if (result.success) {
        setSearchResults(result.data);
      }
    } catch (error) {
      console.error('Search error:', error);
    } finally {
      setIsSearching(false);
    }
  };

  // Handle search input change
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      searchPurchaseOrders(searchQuery);
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [searchQuery, token]);

  const linkExistingPurchaseOrder = async (purchaseOrderId: number) => {
    if (!selectedPOSubmission || !token) return;
    
    setUploadingPO(true);
    
    try {
      const response = await fetch(getApiUrl(API_CONFIG.ENDPOINTS.SUBMISSION_LINK_PURCHASE_ORDER(selectedPOSubmission.id)), {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          purchase_order_id: purchaseOrderId
        }),
      });

      const result = await response.json();

      if (response.ok && result.success) {
        Alert.alert(
          'Purchase Order Linked!',
          'The existing Purchase Order has been linked successfully. Your submission is now complete and under review.',
          [
            {
              text: 'OK',
              onPress: () => {
                setLinkPOModalVisible(false);
                loadSubmissions(); // Refresh submissions
              }
            }
          ]
        );
      } else {
        const errorMessage = result.message || 'Failed to link Purchase Order';
        Alert.alert('Link Failed', errorMessage);
      }

    } catch (error) {
      console.error('PO linking error:', error);
      Alert.alert('Error', 'Network error. Please check your connection and try again.');
    } finally {
      setUploadingPO(false);
    }
  };

  const submitPurchaseOrder = async () => {
    if (!selectedPOSubmission || !token) return;
    
    if (!purchaseOrderNumber.trim()) {
      Alert.alert('Error', 'Please enter the Purchase Order number.');
      return;
    }
    
    if (!purchaseOrderImage) {
      Alert.alert('Error', 'Please capture or select the Purchase Order document.');
      return;
    }

    setUploadingPO(true);
    
    try {
      // Prepare FormData
      const formData = new FormData();
      
      const filename = `purchase_order.jpg`;
      const file = {
        uri: purchaseOrderImage,
        type: 'image/jpeg',
        name: filename,
      } as any;
      
      formData.append('purchase_order', file);
      formData.append('purchase_order_number', purchaseOrderNumber);

      // Submit to API
      const response = await fetch(getApiUrl(API_CONFIG.ENDPOINTS.SUBMISSION_PURCHASE_ORDER(selectedPOSubmission.id)), {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'multipart/form-data',
        },
        body: formData,
      });

      const result = await response.json();

      if (response.ok && result.success) {
        Alert.alert(
          'Purchase Order Uploaded!',
          `Purchase Order #${purchaseOrderNumber} has been submitted successfully. Your submission is now complete and under review.`,
          [
            {
              text: 'OK',
              onPress: () => {
                setPOModalVisible(false);
                loadSubmissions(); // Refresh submissions
              }
            }
          ]
        );
      } else {
        const errorMessage = result.message || 'Failed to upload Purchase Order';
        Alert.alert('Upload Failed', errorMessage);
      }

    } catch (error) {
      console.error('PO upload error:', error);
      Alert.alert('Error', 'Network error. Please check your connection and try again.');
    } finally {
      setUploadingPO(false);
    }
  };

  const handleDocumentScan = () => {
    Alert.alert(
      'Upload Purchase Order',
      'Choose how you want to add the document:',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Document Scanner',
          onPress: () => scanPurchaseOrder()
        },
        {
          text: 'Gallery',
          onPress: () => pickPOFromGallery()
        },
      ]
    );
  };

  const getStatusIcon = (submission: Submission) => {
    if (submission.requires_attention && submission.workflow_stage === 'pending_po') {
      return <AlertCircle size={24} color="#FF5722" strokeWidth={2} />;
    }
    
    switch (submission.status) {
      case 'approved':
        return <CheckCircle size={24} color="#4CAF50" strokeWidth={2} />;
      case 'rejected':
        return <AlertCircle size={24} color="#F44336" strokeWidth={2} />;
      case 'under_review':
        return <Clock size={24} color="#FF9800" strokeWidth={2} />;
      default:
        return <FileText size={24} color="#2196F3" strokeWidth={2} />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
        return '#4CAF50';
      case 'rejected':
        return '#F44336';
      case 'under_review':
        return '#FF9800';
      default:
        return '#2196F3';
    }
  };

  const getStatusText = (submission: Submission) => {
    if (submission.workflow_stage === 'pending_po') {
      return 'Awaiting Purchase Order';
    }
    
    switch (submission.status) {
      case 'approved':
        return 'Approved';
      case 'rejected':
        return 'Rejected';
      case 'under_review':
        return 'Under Review';
      default:
        return 'Submitted';
    }
  };

  const getStatusDescription = (submission: Submission) => {
    if (submission.workflow_stage === 'pending_po') {
      return 'Please upload your Purchase Order document to complete your submission.';
    }
    
    switch (submission.status) {
      case 'approved':
        return 'Your application has been approved. Proceed with delivery.';
      case 'rejected':
        return 'Application needs revision. Check requirements.';
      case 'under_review':
        return 'Our team is reviewing your documents.';
      default:
        return 'Application received and queued for review.';
    }
  };

  const viewSubmissionDetails = (submission: Submission) => {
    loadSubmissionDetails(submission.id);
  };

  const closeModal = () => {
    setModalVisible(false);
    setSelectedSubmission(null);
  };

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }>
      <LinearGradient
        colors={['#FF9800', '#FFA726', '#FFB74D']}
        style={styles.header}>
        <Text style={styles.headerTitle}>Track Status</Text>
        <Text style={styles.headerSubtitle}>
          Monitor your maize procurement applications
        </Text>
      </LinearGradient>

      <View style={styles.content}>
        <Text style={styles.sectionTitle}>Your Submissions</Text>

        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#2D7D32" />
            <Text style={styles.loadingText}>Loading submissions...</Text>
          </View>
        ) : submissions.length === 0 ? (
          <View style={styles.emptyContainer}>
            <FileText size={48} color="#CCC" strokeWidth={1} />
            <Text style={styles.emptyTitle}>No Submissions Yet</Text>
            <Text style={styles.emptyText}>
              Submit your documents from the Documents tab to track their status here.
            </Text>
          </View>
        ) : (
          submissions.map((submission) => {
            const documentCount = [
              submission.quality_certificate,
              submission.weight_certificate,
              submission.quality_analysis,
              submission.purchase_order
            ].filter(Boolean).length;

            // Create wrapper for blinking animation
            const StatusCard = submission.requires_attention && submission.workflow_stage === 'pending_po'
              ? Animated.View
              : View;

            return (
              <StatusCard
                key={submission.id}
                style={[
                  styles.applicationCard,
                  submission.requires_attention && submission.workflow_stage === 'pending_po'
                    ? { opacity: blinkAnim }
                    : {}
                ]}>
                <View style={styles.applicationHeader}>
                  <View style={styles.referenceContainer}>
                    <Text style={styles.referenceNumber}>{submission.submission_id}</Text>
                    <Text style={styles.submissionDate}>
                      Submitted: {new Date(submission.submitted_at).toLocaleDateString()}
                    </Text>
                  </View>
                  <View style={styles.statusContainer}>
                    {getStatusIcon(submission)}
                  </View>
                </View>

                <View style={styles.statusBadgeContainer}>
                  <View
                    style={[
                      styles.statusBadge,
                      { backgroundColor: getStatusColor(submission.status) }
                    ]}>
                    <Text style={styles.statusText}>{getStatusText(submission)}</Text>
                  </View>
                </View>

                <Text style={styles.statusDescription}>
                  {getStatusDescription(submission)}
                </Text>

                <View style={styles.applicationDetails}>
                  <View style={styles.detailRow}>
                    <FileText size={16} color="#666" strokeWidth={2} />
                    <Text style={styles.detailText}>
                      {documentCount} of 3 documents submitted
                    </Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Calendar size={16} color="#666" strokeWidth={2} />
                    <Text style={styles.detailText}>
                      {new Date(submission.submitted_at).toLocaleDateString()}
                    </Text>
                  </View>
                </View>

                <View style={styles.documentsSection}>
                  <Text style={styles.documentsTitle}>Documents Submitted:</Text>
                  <View style={styles.documentsList}>
                    {submission.quality_certificate && (
                      <View style={styles.documentItem}>
                        <FileText size={14} color="#4CAF50" strokeWidth={2} />
                        <Text style={styles.documentName}>Ticket Document</Text>
                      </View>
                    )}
                    {submission.weight_certificate && (
                      <View style={styles.documentItem}>
                        <FileText size={14} color="#4CAF50" strokeWidth={2} />
                        <Text style={styles.documentName}>WeighBridge Report</Text>
                      </View>
                    )}
                    {submission.quality_analysis && (
                      <View style={styles.documentItem}>
                        <FileText size={14} color="#4CAF50" strokeWidth={2} />
                        <Text style={styles.documentName}>Quality Analysis</Text>
                      </View>
                    )}
                    {submission.purchase_order && (
                      <View style={styles.documentItem}>
                        <FileText size={14} color="#4CAF50" strokeWidth={2} />
                        <Text style={styles.documentName}>Purchase Order</Text>
                      </View>
                    )}
                  </View>
                </View>

                {submission.workflow_stage === 'pending_po' && (
                  <View style={styles.poActionsContainer}>
                    <TouchableOpacity
                      style={styles.uploadPOButton}
                      activeOpacity={0.8}
                      onPress={() => handlePOUpload(submission)}>
                     
                      <Text style={styles.uploadPOButtonText}>

                      <Upload size={16}  color="white" strokeWidth={2} />

                        <Text style={styles.uploadPOButtonTextt}> Upload New PO</Text>
                        </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.linkPOButton}
                      activeOpacity={0.8}
                      onPress={() => handleLinkExistingPO(submission)}>
                      <Text style={styles.linkPOButtonText}>Link Existing PO</Text>
                    </TouchableOpacity>
                  </View>
                )}

                <TouchableOpacity
                  style={[styles.viewButton, loadingDetails && styles.viewButtonDisabled]}
                  activeOpacity={0.8}
                  onPress={() => viewSubmissionDetails(submission)}
                  disabled={loadingDetails}>
                  {loadingDetails ? (
                    <>
                      <ActivityIndicator size={16} color="#2D7D32" />
                      <Text style={styles.viewButtonText}>Loading...</Text>
                    </>
                  ) : (
                    <>
                      <Eye size={16} color="#2D7D32" strokeWidth={2} />
                      <Text style={styles.viewButtonText}>View Details</Text>
                    </>
                  )}
                </TouchableOpacity>
              </StatusCard>
            );
          })
        )}

        <View style={styles.helpCard}>
          <Clock size={24} color="#FF9800" strokeWidth={2} />
          <View style={styles.helpContent}>
            <Text style={styles.helpTitle}>Processing Times</Text>
            <Text style={styles.helpText}>
              • Initial Review: 24-48 hours{'\n'}
              • Document Verification: 2-3 business days{'\n'}
              • Final Approval: 1-2 business days
            </Text>
          </View>
        </View>
      </View>

      {/* Submission Details Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={closeModal}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Submission Details</Text>
              <TouchableOpacity onPress={closeModal} style={styles.closeButton}>
                <X size={24} color="#666" strokeWidth={2} />
              </TouchableOpacity>
            </View>

            {selectedSubmission && (
              <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={false}>
                {/* Submission Info */}
                <View style={styles.submissionInfo}>
                  <Text style={styles.submissionId}>{selectedSubmission.submission_id}</Text>
                  <Text style={styles.submissionDate}>
                    Submitted: {new Date(selectedSubmission.submitted_at).toLocaleString()}
                  </Text>
                  <View style={[styles.statusBadge, { backgroundColor: getStatusColor(selectedSubmission.status) }]}>
                    <Text style={styles.statusText}>{getStatusText(selectedSubmission)}</Text>
                  </View>
                  {selectedSubmission.notes && (
                    <View style={styles.notesSection}>
                      <Text style={styles.notesTitle}>Notes:</Text>
                      <Text style={styles.notesText}>{selectedSubmission.notes}</Text>
                    </View>
                  )}
                </View>

                {/* Documents */}
                <View style={styles.documentsSection}>
                  <Text style={styles.sectionTitle}>Submitted Documents</Text>
                  
                  {selectedSubmission.quality_certificate_url && (
                    <View style={styles.documentDetailCard}>
                      <View style={styles.documentHeader}>
                        <Text style={styles.documentName}>Ticket Document</Text>
                        <Text style={styles.documentDescription}>Transport ticket with haulier and vehicle registration</Text>
                      </View>
                      <Image source={{ uri: selectedSubmission.quality_certificate_url }} style={styles.documentImage} />
                    </View>
                  )}

                  {selectedSubmission.weight_certificate_url && (
                    <View style={styles.documentDetailCard}>
                      <View style={styles.documentHeader}>
                        <Text style={styles.documentName}>WeighBridge Report Certificate</Text>
                        <Text style={styles.documentDescription}>Official weight measurement document</Text>
                      </View>
                      <Image source={{ uri: selectedSubmission.weight_certificate_url }} style={styles.documentImage} />
                    </View>
                  )}

                  {selectedSubmission.quality_analysis_url && (
                    <View style={styles.documentDetailCard}>
                      <View style={styles.documentHeader}>
                        <Text style={styles.documentName}>Quality Analysis Report</Text>
                        <Text style={styles.documentDescription}>Laboratory quality analysis and grading report</Text>
                      </View>
                      <Image source={{ uri: selectedSubmission.quality_analysis_url }} style={styles.documentImage} />
                    </View>
                  )}

                  {selectedSubmission.purchase_order_url && (
                    <View style={styles.documentDetailCard}>
                      <View style={styles.documentHeader}>
                        <Text style={styles.documentName}>Purchase Order</Text>
                        <Text style={styles.documentDescription}>Proof of Purchase Order</Text>
                      </View>
                      <Image source={{ uri: selectedSubmission.purchase_order_url }} style={styles.documentImage} />
                    </View>
                  )}
                </View>

                {/* Activity History */}
                {selectedSubmission.activities && selectedSubmission.activities.length > 0 && (
                  <View style={styles.activitySection}>
                    <Text style={styles.sectionTitle}>Activity History</Text>
                    {selectedSubmission.activities.map((activity) => (
                      <View key={activity.id} style={styles.activityItem}>
                        <View style={styles.activityIcon}>
                          <Activity size={16} color="#2D7D32" strokeWidth={2} />
                        </View>
                        <View style={styles.activityContent}>
                          <Text style={styles.activityTitle}>{activity.activity.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}</Text>
                          <Text style={styles.activityDescription}>{activity.description || 'No additional details'}</Text>
                          <Text style={styles.activityTime}>
                            {new Date(activity.created_at).toLocaleString()}
                          </Text>
                        </View>
                      </View>
                    ))}
                  </View>
                )}
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>

      {/* Purchase Order Upload Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={poModalVisible}
        onRequestClose={() => setPOModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Upload Purchase Order</Text>
              <TouchableOpacity onPress={() => setPOModalVisible(false)} style={styles.closeButton}>
                <X size={24} color="#666" strokeWidth={2} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={false}>
              {selectedPOSubmission && (
                <>
                  <Text style={styles.submissionId}>
                    {selectedPOSubmission.submission_id}
                  </Text>
                  <Text style={styles.poInstructions}>
                    Please upload your Purchase Order document and enter the PO number to complete your submission.
                  </Text>

                  <View style={styles.inputSection}>
                    <Text style={styles.inputLabel}>Purchase Order Number *</Text>
                    <TextInput
                      style={styles.textInput}
                      value={purchaseOrderNumber}
                      onChangeText={setPurchaseOrderNumber}
                      placeholder="Enter PO number (e.g., PO-2024-001)"
                      placeholderTextColor="#999"
                    />
                  </View>

                  <View style={styles.uploadSection}>
                    <Text style={styles.inputLabel}>Purchase Order Document *</Text>
                    
                    {purchaseOrderImage ? (
                      <View style={styles.imagePreview}>
                        <Image source={{ uri: purchaseOrderImage }} style={styles.previewImage} />
                        <TouchableOpacity
                          style={styles.retakeButton}
                          onPress={handleDocumentScan}
                          activeOpacity={0.8}>
                          <Upload size={16} color="#2D7D32" strokeWidth={2} />
                          <Text style={styles.retakeButtonText}>Retake</Text>
                        </TouchableOpacity>
                      </View>
                    ) : (
                      <TouchableOpacity
                        style={styles.scanButton}
                        onPress={handleDocumentScan}
                        activeOpacity={0.8}>
                        <Camera size={24} color="white" strokeWidth={2} />
                        <Text style={styles.scanButtonText}>Capture Document</Text>
                      </TouchableOpacity>
                    )}
                  </View>

                  <TouchableOpacity
                    style={[
                      styles.submitPOButton,
                      (!purchaseOrderNumber.trim() || !purchaseOrderImage || uploadingPO)
                        ? styles.submitPOButtonDisabled
                        : {}
                    ]}
                    activeOpacity={0.8}
                    onPress={submitPurchaseOrder}
                    disabled={!purchaseOrderNumber.trim() || !purchaseOrderImage || uploadingPO}>
                    {uploadingPO ? (
                      <>
                        <ActivityIndicator size="small" color="white" />
                        <Text style={styles.submitPOButtonText}>Uploading...</Text>
                      </>
                    ) : (
                      <>
                        <Plus size={20} color="white" strokeWidth={2} />
                        <Text style={styles.submitPOButtonText}>Complete Submission</Text>
                      </>
                    )}
                  </TouchableOpacity>
                </>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Link Existing Purchase Order Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={linkPOModalVisible}
        onRequestClose={() => setLinkPOModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Link Existing Purchase Order</Text>
              <TouchableOpacity onPress={() => setLinkPOModalVisible(false)} style={styles.closeButton}>
                <X size={24} color="#666" strokeWidth={2} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={false}>
              {selectedPOSubmission && (
                <>
                  <Text style={styles.submissionId}>
                    {selectedPOSubmission.submission_id}
                  </Text>
                  <Text style={styles.poInstructions}>
                    Search and select an existing Purchase Order to link to this submission.
                  </Text>

                  <View style={styles.searchContainer}>
                    <View style={styles.searchInputContainer}>
                      <Text style={styles.inputLabel}>Search Purchase Orders</Text>
                      <TextInput
                        style={styles.textInput}
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                        placeholder="Enter PO number to search..."
                        placeholderTextColor="#999"
                      />
                      {isSearching && (
                        <ActivityIndicator size="small" color="#2D7D32" style={styles.searchLoader} />
                      )}
                    </View>
                  </View>

                  {searchResults.length > 0 && (
                    <View style={styles.searchResultsContainer}>
                      <Text style={styles.resultsTitle}>Available Purchase Orders:</Text>
                      {searchResults.map((po) => (
                        <TouchableOpacity
                          key={po.id}
                          style={styles.poResultItem}
                          onPress={() => linkExistingPurchaseOrder(po.id)}
                          disabled={uploadingPO}
                          activeOpacity={0.8}>
                          <View style={styles.poResultHeader}>
                            <Text style={styles.poResultNumber}>#{po.purchase_order_number}</Text>
                            <Text style={styles.poResultSupplier}>{po.supplier_name}</Text>
                          </View>
                          <Text style={styles.poResultDate}>{po.date}</Text>
                          {uploadingPO && (
                            <ActivityIndicator size="small" color="#2D7D32" />
                          )}
                        </TouchableOpacity>
                      ))}
                    </View>
                  )}

                  {searchQuery.length >= 2 && searchResults.length === 0 && !isSearching && (
                    <View style={styles.noResultsContainer}>
                      <Text style={styles.noResultsText}>No purchase orders found matching "{searchQuery}"</Text>
                    </View>
                  )}
                </>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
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
  sectionTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#2D7D32',
    marginBottom: 16,
  },
  applicationCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  applicationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  referenceContainer: {
    flex: 1,
  },
  referenceNumber: {
    fontSize: 18,
    fontWeight: '700',
    color: '#2D7D32',
    marginBottom: 4,
  },
  submissionDate: {
    fontSize: 13,
    color: '#666',
    fontWeight: '500',
  },
  statusContainer: {
    alignItems: 'center',
  },
  statusBadgeContainer: {
    marginBottom: 12,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    alignSelf: 'flex-start',
  },
  statusText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  statusDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: 16,
  },
  applicationDetails: {
    marginBottom: 16,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  detailText: {
    fontSize: 14,
    color: '#333',
    marginLeft: 8,
    fontWeight: '500',
  },
  documentsSection: {
    marginBottom: 16,
  },
  documentsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2D7D32',
    marginBottom: 8,
  },
  documentsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  documentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F5E8',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 8,
    marginBottom: 4,
  },
  documentName: {
    fontSize: 12,
    color: '#2D7D32',
    marginLeft: 4,
    fontWeight: '500',
  },
  viewButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#2D7D32',
    borderRadius: 12,
    paddingVertical: 12,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  viewButtonText: {
    color: '#2D7D32',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 6,
  },
  helpCard: {
    backgroundColor: '#FFF3E0',
    borderRadius: 16,
    padding: 20,
    flexDirection: 'row',
    marginTop: 16,
  },
  helpContent: {
    marginLeft: 16,
    flex: 1,
  },
  helpTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#F57C00',
    marginBottom: 8,
  },
  helpText: {
    fontSize: 13,
    color: '#BF360C',
    lineHeight: 18,
  },
  loadingContainer: {
    padding: 40,
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
    fontWeight: '500',
  },
  emptyContainer: {
    padding: 40,
    alignItems: 'center',
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2D7D32',
    marginTop: 16,
    marginBottom: 8,
  },
  viewButtonDisabled: {
    opacity: 0.6,
  },
  notesSection: {
    marginTop: 12,
    padding: 12,
    backgroundColor: '#FFF3E0',
    borderRadius: 8,
  },
  notesTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#F57C00',
    marginBottom: 4,
  },
  notesText: {
    fontSize: 14,
    color: '#BF360C',
    lineHeight: 20,
  },
  emptyText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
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
    minHeight: '60%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#2D7D32',
  },
  closeButton: {
    padding: 4,
  },
  modalBody: {
    padding: 20,
  },
  submissionInfo: {
    marginBottom: 24,
  },
  submissionId: {
    fontSize: 18,
    fontWeight: '700',
    color: '#2D7D32',
    marginBottom: 4,
  },
  documentDetailCard: {
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  documentHeader: {
    marginBottom: 8,
  },
  documentDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  uploadDate: {
    fontSize: 12,
    color: '#4CAF50',
    fontWeight: '500',
    marginTop: 4,
  },
  documentImage: {
    width: '100%',
    height: 200,
    borderRadius: 8,
    marginTop: 12,
    marginBottom: 8,
  },
  activitySection: {
    marginTop: 24,
  },
  activityItem: {
    flexDirection: 'row',
    marginBottom: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  activityIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#E8F5E8',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  activityContent: {
    flex: 1,
  },
  activityTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2D7D32',
    marginBottom: 4,
  },
  activityDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: 4,
  },
  activityTime: {
    fontSize: 12,
    color: '#999',
    fontWeight: '500',
  },
  uploadPOButton: {
    backgroundColor: '#FF5722',
    borderRadius: 12,
    paddingVertical: 12,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    shadowColor: '#FF5722',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  uploadPOButtonTextt: {
    marginLeft: 3,
  },
  uploadPOButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 10,
    paddingLeft: 3,
    width: 130
  },
  poInstructions: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: 20,
    textAlign: 'center',
  },
  inputSection: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2D7D32',
    marginBottom: 8,
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    backgroundColor: 'white',
  },
  uploadSection: {
    marginBottom: 20,
  },
  imagePreview: {
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#F5F5F5',
    position: 'relative',
  },
  previewImage: {
    width: '100%',
    height: 200,
    resizeMode: 'cover',
  },
  scanButton: {
    backgroundColor: '#2D7D32',
    borderRadius: 12,
    paddingVertical: 16,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  scanButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  retakeButton: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
  },
  retakeButtonText: {
    color: '#2D7D32',
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  submitPOButton: {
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
    marginBottom: 40
  },
  submitPOButtonDisabled: {
    opacity: 0.6,
  },
  submitPOButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8
  },
  poActionsContainer: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  linkPOButton: {
    backgroundColor: '#FF5722',
    borderRadius: 12,
    paddingVertical: 12,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    shadowColor: '#FF5722',
    shadowOffset: { width: 300, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  linkPOButtonText: {
    color: '#2D7D32',
    fontSize: 14,
    fontWeight: '600',
    width: 120,
    marginLeft: 13
  },
  searchContainer: {
    marginBottom: 20,
  },
  searchInputContainer: {
    position: 'relative',
  },
  searchLoader: {
    position: 'absolute',
    right: 12,
    top: 40,
  },
  searchResultsContainer: {
    marginBottom: 20,
  },
  resultsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2D7D32',
    marginBottom: 12,
  },
  poResultItem: {
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  poResultHeader: {
    flex: 1,
  },
  poResultNumber: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2D7D32',
    marginBottom: 2,
  },
  poResultSupplier: {
    fontSize: 14,
    color: '#666',
    marginBottom: 2,
  },
  poResultDate: {
    fontSize: 12,
    color: '#999',
  },
  noResultsContainer: {
    padding: 20,
    alignItems: 'center',
  },
  noResultsText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
});