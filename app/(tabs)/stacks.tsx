import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Modal,
  TextInput,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import {
  Plus,
  FileText,
  Trash2,
  Upload,
  X,
  CheckCircle,
} from 'lucide-react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useAuth } from '@/contexts/AuthContext';
import { API_CONFIG, getApiUrl } from '@/config/api';
import { router } from 'expo-router';

interface DocumentType {
  name: string;
  description: string;
  required: boolean;
}

interface DocumentStack {
  id: number;
  name: string;
  description: string;
  document_types: DocumentType[];
  submissions_count?: number;
  created_at: string;
}

export default function StacksScreen() {
  const { token } = useAuth();
  const [stacks, setStacks] = useState<DocumentStack[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [creating, setCreating] = useState(false);
  const [newStack, setNewStack] = useState({
    name: '',
    description: '',
    document_types: [
      { name: '', description: '', required: true },
    ] as DocumentType[],
  });

  const loadStacks = useCallback(async () => {
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      const response = await fetch(
        getApiUrl(API_CONFIG.ENDPOINTS.DOCUMENT_STACKS),
        {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      );

      const result = await response.json();

      if (response.ok && result.success) {
        setStacks(result.data);
      } else {
        console.error('Failed to load stacks:', result.message);
      }
    } catch (error) {
      console.error('Error loading stacks:', error);
    } finally {
      setLoading(false);
    }
  }, [token]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadStacks();
    setRefreshing(false);
  }, [loadStacks]);

  useFocusEffect(
    useCallback(() => {
      loadStacks();
    }, [loadStacks])
  );

  const addDocumentType = () => {
    setNewStack((prev) => ({
      ...prev,
      document_types: [
        ...prev.document_types,
        { name: '', description: '', required: true },
      ],
    }));
  };

  const removeDocumentType = (index: number) => {
    if (newStack.document_types.length > 1) {
      setNewStack((prev) => ({
        ...prev,
        document_types: prev.document_types.filter((_, i) => i !== index),
      }));
    }
  };

  const updateDocumentType = (
    index: number,
    field: keyof DocumentType,
    value: string | boolean
  ) => {
    setNewStack((prev) => ({
      ...prev,
      document_types: prev.document_types.map((type, i) =>
        i === index ? { ...type, [field]: value } : type
      ),
    }));
  };

  const createStack = async () => {
    if (!newStack.name.trim()) {
      Alert.alert('Error', 'Please enter a stack name');
      return;
    }

    if (newStack.document_types.some((type) => !type.name.trim())) {
      Alert.alert('Error', 'Please fill in all document type names');
      return;
    }

    setCreating(true);

    try {
      const response = await fetch(
        getApiUrl(API_CONFIG.ENDPOINTS.DOCUMENT_STACKS),
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(newStack),
        }
      );

      const result = await response.json();

      if (response.ok && result.success) {
        Alert.alert('Success', 'Document stack created successfully!');
        setShowCreateModal(false);
        setNewStack({
          name: '',
          description: '',
          document_types: [{ name: '', description: '', required: true }],
        });
        loadStacks();
      } else {
        Alert.alert('Error', result.message || 'Failed to create stack');
      }
    } catch (error) {
      console.error('Error creating stack:', error);
      Alert.alert('Error', 'Network error. Please try again.');
    } finally {
      setCreating(false);
    }
  };

  const deleteStack = (stack: DocumentStack) => {
    Alert.alert(
      'Delete Stack',
      `Are you sure you want to delete "${stack.name}"? This action cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const response = await fetch(
                getApiUrl(`/document-stacks/${stack.id}`),
                {
                  method: 'DELETE',
                  headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json',
                  },
                }
              );

              if (response.ok) {
                loadStacks();
              } else {
                Alert.alert('Error', 'Failed to delete stack');
              }
            } catch (error) {
              Alert.alert('Error', 'Network error. Please try again.');
            }
          },
        },
      ]
    );
  };

  const useStack = (stack: DocumentStack) => {
    // Navigate to view-stack screen with selected stack
    router.push({
      pathname: '/view-stack',
      params: { stackId: stack.id, stackName: stack.name },
    });
  };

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
        <Text style={styles.headerTitle}>Document Stacks</Text>
        <Text style={styles.headerSubtitle}>
          Manage your document processing workflows
        </Text>
      </LinearGradient>

      <View style={styles.content}>
        <View style={styles.actionBar}>
          <Text style={styles.sectionTitle}>Your Stacks</Text>
          <TouchableOpacity
            style={styles.createButton}
            onPress={() => setShowCreateModal(true)}
            activeOpacity={0.8}
          >
            <Plus size={20} color="white" strokeWidth={2} />
            <Text style={styles.createButtonText}>Create Stack</Text>
          </TouchableOpacity>
        </View>

        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#6366F1" />
            <Text style={styles.loadingText}>Loading stacks...</Text>
          </View>
        ) : stacks.length === 0 ? (
          <View style={styles.emptyContainer}>
            <FileText size={48} color="#CCC" strokeWidth={1} />
            <Text style={styles.emptyTitle}>No Document Stacks</Text>
            <Text style={styles.emptyText}>
              Create your first document stack to start processing documents
            </Text>
            <TouchableOpacity
              style={styles.emptyCreateButton}
              onPress={() => setShowCreateModal(true)}
              activeOpacity={0.8}
            >
              <Plus size={20} color="#6366F1" strokeWidth={2} />
              <Text style={styles.emptyCreateButtonText}>
                Create Your First Stack
              </Text>
            </TouchableOpacity>
          </View>
        ) : (
          stacks.map((stack) => (
            <View key={stack.id} style={styles.stackCard}>
              <View style={styles.stackHeader}>
                <View style={styles.stackInfo}>
                  <Text style={styles.stackName}>{stack.name}</Text>
                  <Text style={styles.stackDescription}>
                    {stack.description}
                  </Text>
                </View>
                <View style={styles.stackActions}>
                  <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() => deleteStack(stack)}
                    activeOpacity={0.8}
                  >
                    <Trash2 size={18} color="#EF4444" strokeWidth={2} />
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.documentTypes}>
                <Text style={styles.documentTypesTitle}>Document Types:</Text>
                <View style={styles.documentTypesList}>
                  {stack.document_types.map((type, index) => (
                    <View key={index} style={styles.documentTypeChip}>
                      <Text style={styles.documentTypeText}>{type.name}</Text>
                      {type.required && (
                        <Text style={styles.requiredIndicator}>*</Text>
                      )}
                    </View>
                  ))}
                </View>
              </View>

              <View style={styles.stackStats}>
                <View style={styles.statItem}>
                  <FileText size={16} color="#666" strokeWidth={2} />
                  <Text style={styles.statText}>
                    {stack.document_types.length} document types
                  </Text>
                </View>
                <View style={styles.statItem}>
                  <CheckCircle size={16} color="#666" strokeWidth={2} />
                  <Text style={styles.statText}>
                    {stack.submissions_count || 0} submissions
                  </Text>
                </View>
              </View>

              <TouchableOpacity
                style={styles.useStackButton}
                onPress={() => useStack(stack)}
                activeOpacity={0.8}
              >
                <Upload size={16} color="white" strokeWidth={2} />
                <Text style={styles.useStackButtonText}>Use This Stack</Text>
              </TouchableOpacity>
            </View>
          ))
        )}

        <View style={styles.helpCard}>
          <FileText size={24} color="#6366F1" strokeWidth={2} />
          <View style={styles.helpContent}>
            <Text style={styles.helpTitle}>About Document Stacks</Text>
            <Text style={styles.helpText}>
              Document stacks define the types of documents you need to process
              together. Create different stacks for different workflows like
              invoicing, procurement, or compliance.
            </Text>
          </View>
        </View>
      </View>

      {/* Create Stack Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={showCreateModal}
        onRequestClose={() => setShowCreateModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Create Document Stack</Text>
              <TouchableOpacity
                onPress={() => setShowCreateModal(false)}
                style={styles.closeButton}
              >
                <X size={24} color="#666" strokeWidth={2} />
              </TouchableOpacity>
            </View>

            <ScrollView
              style={styles.modalBody}
              showsVerticalScrollIndicator={false}
            >
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Stack Name *</Text>
                <TextInput
                  style={styles.textInput}
                  value={newStack.name}
                  onChangeText={(text) =>
                    setNewStack((prev) => ({ ...prev, name: text }))
                  }
                  placeholder="e.g., Invoice Processing, Purchase Orders"
                  placeholderTextColor="#999"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Description</Text>
                <TextInput
                  style={[styles.textInput, styles.textArea]}
                  value={newStack.description}
                  onChangeText={(text) =>
                    setNewStack((prev) => ({ ...prev, description: text }))
                  }
                  placeholder="Describe what this stack is used for..."
                  placeholderTextColor="#999"
                  multiline
                  numberOfLines={3}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Document Types *</Text>
                {newStack.document_types.map((type, index) => (
                  <View key={index} style={styles.documentTypeInput}>
                    <View style={styles.documentTypeRow}>
                      <TextInput
                        style={[styles.textInput, styles.typeNameInput]}
                        value={type.name}
                        onChangeText={(text) =>
                          updateDocumentType(index, 'name', text)
                        }
                        placeholder="Document type name"
                        placeholderTextColor="#999"
                      />
                      {newStack.document_types.length > 1 && (
                        <TouchableOpacity
                          style={styles.removeTypeButton}
                          onPress={() => removeDocumentType(index)}
                          activeOpacity={0.8}
                        >
                          <X size={20} color="#EF4444" strokeWidth={2} />
                        </TouchableOpacity>
                      )}
                    </View>
                    <TextInput
                      style={[styles.textInput, styles.typeDescInput]}
                      value={type.description}
                      onChangeText={(text) =>
                        updateDocumentType(index, 'description', text)
                      }
                      placeholder="Description (optional)"
                      placeholderTextColor="#999"
                    />
                  </View>
                ))}

                <TouchableOpacity
                  style={styles.addTypeButton}
                  onPress={addDocumentType}
                  activeOpacity={0.8}
                >
                  <Plus size={16} color="#6366F1" strokeWidth={2} />
                  <Text style={styles.addTypeButtonText}>
                    Add Document Type
                  </Text>
                </TouchableOpacity>
              </View>

              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={styles.cancelButton}
                  onPress={() => setShowCreateModal(false)}
                  activeOpacity={0.8}
                >
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.createStackButton,
                    creating && styles.createStackButtonDisabled,
                  ]}
                  onPress={createStack}
                  disabled={creating}
                  activeOpacity={0.8}
                >
                  {creating ? (
                    <>
                      <ActivityIndicator size="small" color="white" />
                      <Text style={styles.createStackButtonText}>
                        Creating...
                      </Text>
                    </>
                  ) : (
                    <>
                      <CheckCircle size={16} color="white" strokeWidth={2} />
                      <Text style={styles.createStackButtonText}>
                        Create Stack
                      </Text>
                    </>
                  )}
                </TouchableOpacity>
              </View>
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
    color: 'white',
    textAlign: 'center',
    fontWeight: '500',
    opacity: 0.9,
  },
  content: {
    padding: 20,
  },
  actionBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#333',
  },
  createButton: {
    backgroundColor: '#6366F1',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  createButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 6,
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
  emptyCreateButton: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: '#6366F1',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  emptyCreateButtonText: {
    color: '#6366F1',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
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
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  stackInfo: {
    flex: 1,
    marginRight: 12,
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
  stackActions: {
    flexDirection: 'row',
  },
  actionButton: {
    padding: 8,
  },
  documentTypes: {
    marginBottom: 16,
  },
  documentTypesTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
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
  stackStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statText: {
    fontSize: 13,
    color: '#666',
    marginLeft: 6,
  },
  useStackButton: {
    backgroundColor: '#6366F1',
    paddingVertical: 12,
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  useStackButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  helpCard: {
    backgroundColor: '#F0F4FF',
    borderRadius: 16,
    padding: 20,
    flexDirection: 'row',
    marginTop: 24,
  },
  helpContent: {
    marginLeft: 16,
    flex: 1,
  },
  helpTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6366F1',
    marginBottom: 8,
  },
  helpText: {
    fontSize: 13,
    color: '#555',
    lineHeight: 18,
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
    maxHeight: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  closeButton: {
    padding: 4,
  },
  modalBody: {
    padding: 20,
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#333',
    backgroundColor: 'white',
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  documentTypeInput: {
    marginBottom: 12,
  },
  documentTypeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  typeNameInput: {
    flex: 1,
    marginRight: 8,
  },
  removeTypeButton: {
    padding: 8,
  },
  typeDescInput: {
    marginTop: 0,
  },
  addTypeButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#6366F1',
    borderStyle: 'dashed',
    paddingVertical: 12,
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  addTypeButtonText: {
    color: '#6366F1',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 6,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#F3F4F6',
    paddingVertical: 14,
    borderRadius: 12,
    marginRight: 8,
  },
  cancelButtonText: {
    color: '#374151',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  createStackButton: {
    flex: 1,
    backgroundColor: '#6366F1',
    paddingVertical: 14,
    borderRadius: 12,
    marginLeft: 8,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  createStackButtonDisabled: {
    opacity: 0.6,
  },
  createStackButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 6,
  },
});
