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
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Clock, CircleCheck as CheckCircle, CircleAlert as AlertCircle, FileText, Calendar, User, MapPin, Truck, Eye, X, Activity } from 'lucide-react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useAuth } from '@/contexts/AuthContext';
import { API_CONFIG, getApiUrl } from '@/config/api';

interface Submission {
  id: number;
  submission_id: string;
  status: 'pending' | 'under_review' | 'approved' | 'rejected';
  quality_certificate: string | null;
  weight_certificate: string | null;
  purchase_order: string | null;
  quality_certificate_url?: string | null;
  weight_certificate_url?: string | null;
  purchase_order_url?: string | null;
  notes: string | null;
  submitted_at: string;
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

  const loadSubmissions = async () => {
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
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadSubmissions();
    setRefreshing(false);
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadSubmissions();
    }, [token])
  );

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

  const getStatusIcon = (status: string) => {
    switch (status) {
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

  const getStatusText = (status: string) => {
    switch (status) {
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

  const getStatusDescription = (status: string) => {
    switch (status) {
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
              submission.purchase_order
            ].filter(Boolean).length;

            return (
              <View key={submission.id} style={styles.applicationCard}>
                <View style={styles.applicationHeader}>
                  <View style={styles.referenceContainer}>
                    <Text style={styles.referenceNumber}>{submission.submission_id}</Text>
                    <Text style={styles.submissionDate}>
                      Submitted: {new Date(submission.submitted_at).toLocaleDateString()}
                    </Text>
                  </View>
                  <View style={styles.statusContainer}>
                    {getStatusIcon(submission.status)}
                  </View>
                </View>

                <View style={styles.statusBadgeContainer}>
                  <View
                    style={[
                      styles.statusBadge,
                      { backgroundColor: getStatusColor(submission.status) }
                    ]}>
                    <Text style={styles.statusText}>{getStatusText(submission.status)}</Text>
                  </View>
                </View>

                <Text style={styles.statusDescription}>
                  {getStatusDescription(submission.status)}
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
                        <Text style={styles.documentName}>Quality Certificate</Text>
                      </View>
                    )}
                    {submission.weight_certificate && (
                      <View style={styles.documentItem}>
                        <FileText size={14} color="#4CAF50" strokeWidth={2} />
                        <Text style={styles.documentName}>Weight Certificate</Text>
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
              </View>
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
                    <Text style={styles.statusText}>{getStatusText(selectedSubmission.status)}</Text>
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
                        <Text style={styles.documentName}>Quality Certificate</Text>
                        <Text style={styles.documentDescription}>Certificate verifying maize quality standards</Text>
                      </View>
                      <Image source={{ uri: selectedSubmission.quality_certificate_url }} style={styles.documentImage} />
                    </View>
                  )}

                  {selectedSubmission.weight_certificate_url && (
                    <View style={styles.documentDetailCard}>
                      <View style={styles.documentHeader}>
                        <Text style={styles.documentName}>Weight Certificate</Text>
                        <Text style={styles.documentDescription}>Official weight measurement document</Text>
                      </View>
                      <Image source={{ uri: selectedSubmission.weight_certificate_url }} style={styles.documentImage} />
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
});