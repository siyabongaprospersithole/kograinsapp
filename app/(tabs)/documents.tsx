import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { 
  Camera, 
  FileText, 
  CheckCircle, 
  Upload,
  AlertCircle,
  Plus
} from 'lucide-react-native';

interface Document {
  id: string;
  name: string;
  description: string;
  status: 'pending' | 'uploaded' | 'verified';
  uploadDate?: string;
}

export default function DocumentsScreen() {
  const [documents, setDocuments] = useState<Document[]>([
    {
      id: '1',
      name: 'Quality Certificate',
      description: 'Certificate verifying maize quality standards',
      status: 'pending',
    },
    {
      id: '2',
      name: 'Weight Certificate',
      description: 'Official weight measurement document',
      status: 'pending',
    },
    {
      id: '3',
      name: 'Delivery Receipt',
      description: 'Proof of delivery and receipt confirmation',
      status: 'pending',
    },
  ]);

  const handleDocumentScan = (docId: string) => {
    Alert.alert(
      'Scan Document',
      'Choose how you want to add the document:',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Camera', 
          onPress: () => {
            setDocuments(docs => 
              docs.map(doc => 
                doc.id === docId 
                  ? { ...doc, status: 'uploaded', uploadDate: new Date().toLocaleDateString() }
                  : doc
              )
            );
          }
        },
        { 
          text: 'Gallery', 
          onPress: () => {
            setDocuments(docs => 
              docs.map(doc => 
                doc.id === docId 
                  ? { ...doc, status: 'uploaded', uploadDate: new Date().toLocaleDateString() }
                  : doc
              )
            );
          }
        },
      ]
    );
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

  const uploadedCount = documents.filter(doc => doc.status !== 'pending').length;
  const progress = (uploadedCount / documents.length) * 100;

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <LinearGradient
        colors={['#FFB300', '#FFC107', '#FFD54F']}
        style={styles.header}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}>
        <Text style={styles.headerTitle}>Document Upload</Text>
        <Text style={styles.headerSubtitle}>
          {uploadedCount} of {documents.length} documents uploaded
        </Text>
        <View style={styles.progressContainer}>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${progress}%` }]} />
          </View>
          <Text style={styles.progressText}>{Math.round(progress)}%</Text>
        </View>
      </LinearGradient>

      <View style={styles.content}>
        <Text style={styles.sectionTitle}>Required Documents</Text>
        <Text style={styles.sectionSubtitle}>
          Please upload all 3 documents to proceed with your maize procurement
        </Text>

        <View style={styles.documentsContainer}>
          {documents.map((document, index) => (
            <View key={document.id} style={styles.documentCard}>
              <View style={styles.documentHeader}>
                <View style={styles.documentInfo}>
                  <Text style={styles.documentName}>{document.name}</Text>
                  <Text style={styles.documentDescription}>{document.description}</Text>
                  {document.uploadDate && (
                    <Text style={styles.uploadDate}>Uploaded: {document.uploadDate}</Text>
                  )}
                </View>
                <View style={styles.statusContainer}>
                  {getStatusIcon(document.status)}
                </View>
              </View>

              <View style={styles.documentActions}>
                <View 
                  style={[
                    styles.statusBadge, 
                    { backgroundColor: getStatusColor(document.status) }
                  ]}>
                  <Text style={styles.statusText}>
                    {document.status === 'pending' ? 'Required' : 
                     document.status === 'uploaded' ? 'Uploaded' : 'Verified'}
                  </Text>
                </View>

                {document.status === 'pending' && (
                  <TouchableOpacity 
                    style={styles.uploadButton}
                    onPress={() => handleDocumentScan(document.id)}
                    activeOpacity={0.8}>
                    <Camera size={16} color="white" strokeWidth={2} />
                    <Text style={styles.uploadButtonText}>Scan</Text>
                  </TouchableOpacity>
                )}

                {document.status === 'uploaded' && (
                  <TouchableOpacity 
                    style={styles.retakeButton}
                    onPress={() => handleDocumentScan(document.id)}
                    activeOpacity={0.8}>
                    <Upload size={16} color="#2D7D32" strokeWidth={2} />
                    <Text style={styles.retakeButtonText}>Retake</Text>
                  </TouchableOpacity>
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
              • Ensure documents are clear and readable{'\n'}
              • All text should be visible without blur{'\n'}
              • Use good lighting for scanning{'\n'}
              • Avoid shadows and reflections
            </Text>
          </View>
        </View>

        {uploadedCount === documents.length && (
          <TouchableOpacity style={styles.nextButton} activeOpacity={0.8}>
            <Text style={styles.nextButtonText}>Proceed to Submit</Text>
            <Plus size={20} color="white" strokeWidth={2} />
          </TouchableOpacity>
        )}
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
    color: '#2D7D32',
    textAlign: 'center',
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#2D7D32',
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
    backgroundColor: 'rgba(45, 125, 50, 0.2)',
    borderRadius: 4,
    overflow: 'hidden',
    marginRight: 12,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#2D7D32',
    borderRadius: 4,
  },
  progressText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2D7D32',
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
});