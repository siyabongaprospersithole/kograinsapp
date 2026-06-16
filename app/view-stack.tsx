import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  RefreshControl,
  Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import {
  ArrowLeft,
  FileText,
  Upload,
  CheckCircle,
  Clock,
  AlertCircle,
  Download,
  Eye,
  Trash2,
  Plus,
} from 'lucide-react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';
import { API_CONFIG, getApiUrl } from '@/config/api';

interface DocumentSubmission {
  id: number;
  document_type: string;
  file_name: string;
  file_path: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  created_at: string;
  processed_at?: string;
  extracted_data?: any;
}

interface StackDetails {
  id: number;
  name: string;
  description: string;
  document_types: Array<{
    name: string;
    description: string;
    required: boolean;
  }>;
  submissions: DocumentSubmission[];
}

export default function ViewStackScreen() {
  const { token } = useAuth();
  const { stackId, stackName } = useLocalSearchParams();
  const [stack, setStack] = useState<StackDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [uploading, setUploading] = useState(false);

  const loadStackDetails = async () => {
    if (!token || !stackId) {
      setLoading(false);
      return;
    }

    try {
      const response = await fetch(getApiUrl(`/document-stacks/${stackId}`), {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      const result = await response.json();

      if (response.ok && result.success) {
        setStack(result.data);
      } else {
        console.error('Failed to load stack details:', result.message);
        Alert.alert('Error', 'Failed to load stack details');
      }
    } catch (error) {
      console.error('Error loading stack details:', error);
      Alert.alert('Error', 'Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadStackDetails();
    setRefreshing(false);
  }, [stackId, token]);

  useEffect(() => {
    loadStackDetails();
  }, [stackId, token]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return '#10B981';
      case 'processing':
        return '#F59E0B';
      case 'failed':
        return '#EF4444';
      default:
        return '#6B7280';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return CheckCircle;
      case 'processing':
        return Clock;
      case 'failed':
        return AlertCircle;
      default:
        return FileText;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const uploadDocument = () => {
    // Navigate to document upload screen
    router.push({
      pathname: '/documents',
      params: { stackId, stackName },
    });
  };

  const viewDocument = (submission: DocumentSubmission) => {
    Alert.alert(
      'Document Details',
      `File: ${submission.file_name}\nStatus: ${
        submission.status
      }\nUploaded: ${formatDate(submission.created_at)}`,
      [{ text: 'OK', style: 'default' }]
    );
  };

  const deleteSubmission = (submission: DocumentSubmission) => {
    Alert.alert(
      'Delete Document',
      `Are you sure you want to delete "${submission.file_name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const response = await fetch(
                getApiUrl(`/submissions/${submission.id}`),
                {
                  method: 'DELETE',
                  headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json',
                  },
                }
              );

              if (response.ok) {
                loadStackDetails();
              } else {
                Alert.alert('Error', 'Failed to delete document');
              }
            } catch (error) {
              Alert.alert('Error', 'Network error. Please try again.');
            }
          },
        },
      ]
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#6366F1" />
        <Text style={styles.loadingText}>Loading stack details...</Text>
      </View>
    );
  }

  if (!stack) {
    return (
      <View style={styles.errorContainer}>
        <AlertCircle size={48} color="#EF4444" strokeWidth={1} />
        <Text style={styles.errorTitle}>Stack Not Found</Text>
        <Text style={styles.errorText}>
          The requested document stack could not be found.
        </Text>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
          activeOpacity={0.8}
        >
          <ArrowLeft size={20} color="#6366F1" strokeWidth={2} />
          <Text style={styles.backButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <LinearGradient
        colors={['#6366F1', '#8B5CF6', '#A855F7']}
        style={styles.header}
      >
        <View style={styles.headerTop}>
          <TouchableOpacity
            style={styles.headerBackButton}
            onPress={() => router.back()}
            activeOpacity={0.8}
          >
            <ArrowLeft size={24} color="white" strokeWidth={2} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{stack.name}</Text>
          <View style={styles.headerSpacer} />
        </View>
        <Text style={styles.headerSubtitle}>{stack.description}</Text>
      </LinearGradient>

      <View style={styles.content}>
        {/* Quick Stats */}
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <FileText size={24} color="#6366F1" strokeWidth={2} />
            <Text style={styles.statNumber}>{stack.document_types.length}</Text>
            <Text style={styles.statLabel}>Document Types</Text>
          </View>
          <View style={styles.statCard}>
            <Upload size={24} color="#10B981" strokeWidth={2} />
            <Text style={styles.statNumber}>{stack.submissions.length}</Text>
            <Text style={styles.statLabel}>Total Submissions</Text>
          </View>
          <View style={styles.statCard}>
            <CheckCircle size={24} color="#F59E0B" strokeWidth={2} />
            <Text style={styles.statNumber}>
              {stack.submissions.filter((s) => s.status === 'completed').length}
            </Text>
            <Text style={styles.statLabel}>Completed</Text>
          </View>
        </View>

        {/* Document Types */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Required Document Types</Text>
          <View style={styles.documentTypesGrid}>
            {stack.document_types.map((type, index) => (
              <View key={index} style={styles.documentTypeCard}>
                <FileText size={20} color="#6366F1" strokeWidth={2} />
                <View style={styles.documentTypeInfo}>
                  <Text style={styles.documentTypeName}>{type.name}</Text>
                  {type.description && (
                    <Text style={styles.documentTypeDesc}>
                      {type.description}
                    </Text>
                  )}
                  {type.required && (
                    <Text style={styles.requiredBadge}>Required</Text>
                  )}
                </View>
              </View>
            ))}
          </View>
        </View>

        {/* Upload Action */}
        <TouchableOpacity
          style={styles.uploadButton}
          onPress={uploadDocument}
          activeOpacity={0.8}
        >
          <LinearGradient
            colors={['#6366F1', '#8B5CF6']}
            style={styles.uploadButtonGradient}
          >
            <Plus size={20} color="white" strokeWidth={2} />
            <Text style={styles.uploadButtonText}>Upload Documents</Text>
          </LinearGradient>
        </TouchableOpacity>

        {/* Recent Submissions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Submissions</Text>
          {stack.submissions.length === 0 ? (
            <View style={styles.emptySubmissions}>
              <FileText size={48} color="#CCC" strokeWidth={1} />
              <Text style={styles.emptyTitle}>No Submissions Yet</Text>
              <Text style={styles.emptyText}>
                Upload your first document to get started with this stack.
              </Text>
            </View>
          ) : (
            <View style={styles.submissionsList}>
              {stack.submissions.map((submission) => {
                const StatusIcon = getStatusIcon(submission.status);
                return (
                  <View key={submission.id} style={styles.submissionCard}>
                    <View style={styles.submissionHeader}>
                      <View style={styles.submissionInfo}>
                        <Text style={styles.submissionFileName}>
                          {submission.file_name}
                        </Text>
                        <Text style={styles.submissionType}>
                          {submission.document_type}
                        </Text>
                        <Text style={styles.submissionDate}>
                          {formatDate(submission.created_at)}
                        </Text>
                      </View>
                      <View style={styles.submissionActions}>
                        <View
                          style={[
                            styles.statusBadge,
                            {
                              backgroundColor:
                                getStatusColor(submission.status) + '20',
                            },
                          ]}
                        >
                          <StatusIcon
                            size={14}
                            color={getStatusColor(submission.status)}
                            strokeWidth={2}
                          />
                          <Text
                            style={[
                              styles.statusText,
                              { color: getStatusColor(submission.status) },
                            ]}
                          >
                            {submission.status.charAt(0).toUpperCase() +
                              submission.status.slice(1)}
                          </Text>
                        </View>
                      </View>
                    </View>

                    <View style={styles.submissionFooter}>
                      <TouchableOpacity
                        style={styles.actionBtn}
                        onPress={() => viewDocument(submission)}
                        activeOpacity={0.8}
                      >
                        <Eye size={16} color="#6366F1" strokeWidth={2} />
                        <Text style={styles.actionBtnText}>View</Text>
                      </TouchableOpacity>

                      {submission.status === 'completed' && (
                        <TouchableOpacity
                          style={styles.actionBtn}
                          onPress={() => {
                            /* Download logic */
                          }}
                          activeOpacity={0.8}
                        >
                          <Download size={16} color="#10B981" strokeWidth={2} />
                          <Text
                            style={[styles.actionBtnText, { color: '#10B981' }]}
                          >
                            Download
                          </Text>
                        </TouchableOpacity>
                      )}

                      <TouchableOpacity
                        style={styles.actionBtn}
                        onPress={() => deleteSubmission(submission)}
                        activeOpacity={0.8}
                      >
                        <Trash2 size={16} color="#EF4444" strokeWidth={2} />
                        <Text
                          style={[styles.actionBtnText, { color: '#EF4444' }]}
                        >
                          Delete
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                );
              })}
            </View>
          )}
        </View>
      </View>
    </ScrollView>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
    marginTop: 12,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
    padding: 40,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    marginTop: 16,
    marginBottom: 8,
  },
  errorText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 24,
  },
  backButton: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: '#6366F1',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButtonText: {
    color: '#6366F1',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  header: {
    paddingTop: 60,
    paddingBottom: 30,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  headerBackButton: {
    padding: 8,
    marginRight: 8,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: 'white',
    flex: 1,
    textAlign: 'center',
  },
  headerSpacer: {
    width: 40,
  },
  headerSubtitle: {
    fontSize: 16,
    color: 'white',
    textAlign: 'center',
    fontWeight: '500',
    opacity: 0.9,
  },
  content: {
    padding: 20,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  statCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    flex: 1,
    marginHorizontal: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: '700',
    color: '#333',
    marginTop: 8,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    fontWeight: '500',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#333',
    marginBottom: 16,
  },
  documentTypesGrid: {
    gap: 12,
  },
  documentTypeCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  documentTypeInfo: {
    marginLeft: 12,
    flex: 1,
  },
  documentTypeName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  documentTypeDesc: {
    fontSize: 13,
    color: '#666',
    lineHeight: 18,
    marginBottom: 6,
  },
  requiredBadge: {
    fontSize: 11,
    color: '#EF4444',
    fontWeight: '600',
    backgroundColor: '#FEF2F2',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  uploadButton: {
    marginBottom: 24,
    borderRadius: 16,
    overflow: 'hidden',
  },
  uploadButtonGradient: {
    paddingVertical: 16,
    paddingHorizontal: 24,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  uploadButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
    marginLeft: 8,
  },
  emptySubmissions: {
    alignItems: 'center',
    padding: 40,
    backgroundColor: 'white',
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  emptyTitle: {
    fontSize: 18,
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
  },
  submissionsList: {
    gap: 12,
  },
  submissionCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  submissionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  submissionInfo: {
    flex: 1,
    marginRight: 12,
  },
  submissionFileName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  submissionType: {
    fontSize: 13,
    color: '#6366F1',
    fontWeight: '500',
    marginBottom: 2,
  },
  submissionDate: {
    fontSize: 12,
    color: '#666',
  },
  submissionActions: {
    alignItems: 'flex-end',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  submissionFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  actionBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6366F1',
    marginLeft: 4,
  },
});
