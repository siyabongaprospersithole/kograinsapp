import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Clock, CircleCheck as CheckCircle, CircleAlert as AlertCircle, FileText, Calendar, User, MapPin, Truck, Eye } from 'lucide-react-native';

interface Application {
  id: string;
  referenceNumber: string;
  status: 'submitted' | 'under_review' | 'approved' | 'rejected';
  submissionDate: string;
  farmerName: string;
  location: string;
  quantity: string;
  documents: string[];
}

export default function StatusScreen() {
  const applications: Application[] = [
    {
      id: '1',
      referenceNumber: 'KO-234567',
      status: 'under_review',
      submissionDate: '2024-01-15',
      farmerName: 'John Mwangi',
      location: 'Nakuru, Kenya',
      quantity: '2,500 kg',
      documents: ['Quality Certificate', 'Weight Certificate', 'Delivery Receipt']
    },
    {
      id: '2',
      referenceNumber: 'KO-234566',
      status: 'approved',
      submissionDate: '2024-01-10',
      farmerName: 'John Mwangi',
      location: 'Nakuru, Kenya',
      quantity: '1,800 kg',
      documents: ['Quality Certificate', 'Weight Certificate', 'Delivery Receipt']
    },
    {
      id: '3',
      referenceNumber: 'KO-234565',
      status: 'submitted',
      submissionDate: '2024-01-20',
      farmerName: 'John Mwangi',
      location: 'Nakuru, Kenya',
      quantity: '3,200 kg',
      documents: ['Quality Certificate', 'Weight Certificate', 'Delivery Receipt']
    }
  ];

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

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <LinearGradient
        colors={['#FF9800', '#FFA726', '#FFB74D']}
        style={styles.header}>
        <Text style={styles.headerTitle}>Track Status</Text>
        <Text style={styles.headerSubtitle}>
          Monitor your maize procurement applications
        </Text>
      </LinearGradient>

      <View style={styles.content}>
        <Text style={styles.sectionTitle}>Your Applications</Text>
        
        {applications.map((application) => (
          <View key={application.id} style={styles.applicationCard}>
            <View style={styles.applicationHeader}>
              <View style={styles.referenceContainer}>
                <Text style={styles.referenceNumber}>{application.referenceNumber}</Text>
                <Text style={styles.submissionDate}>
                  Submitted: {new Date(application.submissionDate).toLocaleDateString()}
                </Text>
              </View>
              <View style={styles.statusContainer}>
                {getStatusIcon(application.status)}
              </View>
            </View>

            <View style={styles.statusBadgeContainer}>
              <View 
                style={[
                  styles.statusBadge, 
                  { backgroundColor: getStatusColor(application.status) }
                ]}>
                <Text style={styles.statusText}>{getStatusText(application.status)}</Text>
              </View>
            </View>

            <Text style={styles.statusDescription}>
              {getStatusDescription(application.status)}
            </Text>

            <View style={styles.applicationDetails}>
              <View style={styles.detailRow}>
                <User size={16} color="#666" strokeWidth={2} />
                <Text style={styles.detailText}>{application.farmerName}</Text>
              </View>
              <View style={styles.detailRow}>
                <MapPin size={16} color="#666" strokeWidth={2} />
                <Text style={styles.detailText}>{application.location}</Text>
              </View>
              <View style={styles.detailRow}>
                <Truck size={16} color="#666" strokeWidth={2} />
                <Text style={styles.detailText}>{application.quantity}</Text>
              </View>
            </View>

            <View style={styles.documentsSection}>
              <Text style={styles.documentsTitle}>Documents Submitted:</Text>
              <View style={styles.documentsList}>
                {application.documents.map((doc, index) => (
                  <View key={index} style={styles.documentItem}>
                    <FileText size={14} color="#4CAF50" strokeWidth={2} />
                    <Text style={styles.documentName}>{doc}</Text>
                  </View>
                ))}
              </View>
            </View>

            <TouchableOpacity style={styles.viewButton} activeOpacity={0.8}>
              <Eye size={16} color="#2D7D32" strokeWidth={2} />
              <Text style={styles.viewButtonText}>View Details</Text>
            </TouchableOpacity>
          </View>
        ))}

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
});