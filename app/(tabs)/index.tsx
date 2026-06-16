import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ImageBackground,
  Image,
  ActivityIndicator,
} from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { FileText, Layers, TrendingUp, Award, Camera, Clock, User } from 'lucide-react-native';
import { API_CONFIG, getApiUrl } from '../../config/api';
import { useAuth } from '../../contexts/AuthContext';

interface StatsData {
  total_stacks: number;
  total_submissions: number;
  processing_submissions: number;
  completed_submissions: number;
}

export default function HomeScreen() {
  const { token } = useAuth();
  const [stats, setStats] = useState([
    { label: 'Document Stacks', value: '0', icon: Layers },
    { label: 'Total Submissions', value: '0', icon: FileText },
    { label: 'Completed', value: '0', icon: Award },
  ]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      // For now, we'll use mock data since we don't have a stats endpoint yet
      // In production, you'd fetch from API_CONFIG.ENDPOINTS.DOCUMENT_STACKS and DOCUMENT_SUBMISSIONS
      setStats([
        {
          label: 'Document Stacks',
          value: '3',
          icon: Layers
        },
        {
          label: 'Total Submissions',
          value: '12',
          icon: FileText
        },
        {
          label: 'Completed',
          value: '8',
          icon: Award
        },
      ]);
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const quickActions = [
    { 
      title: 'Create Stack', 
      subtitle: 'Set up document workflows', 
      color: '#6366F1',
      icon: Layers,
      onPress: () => router.push('/stacks')
    },
    { 
      title: 'Snap Documents', 
      subtitle: 'Upload and process documents', 
      color: '#10B981',
      icon: Camera,
      onPress: () => router.push('/documents')
    },
    { 
      title: 'Track Status', 
      subtitle: 'Check processing progress', 
      color: '#F59E0B',
      icon: Clock,
      onPress: () => router.push('/status')
    },
    { 
      title: 'View Profile', 
      subtitle: 'Account settings', 
      color: '#8B5CF6',
      icon: User,
      onPress: () => router.push('/profile')
    },
  ];

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <LinearGradient
        colors={['#6366F1', '#8B5CF6', '#A855F7']}
        style={styles.header}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}>
        <View style={styles.headerContent}>
          <View style={styles.logoPlaceholder}>
             <FileText size={40} color="#FFFFFF" strokeWidth={2} />
          </View>
          <Text style={styles.welcomeText}>Welcome to</Text>
          <Text style={styles.brandText}>Cribnote Snapper</Text>
          <Text style={styles.subtitle}>Document Processing Made Simple</Text>
        </View>
        <View style={styles.headerIcon}>
          <Layers size={80} color="rgba(255, 255, 255, 0.2)" strokeWidth={1.5} />
        </View>
      </LinearGradient>

      <View style={styles.content}>
        <Text style={styles.sectionTitle}>Quick Stats</Text>
        <View style={styles.statsContainer}>
          {loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#2D7D32" />
              <Text style={styles.loadingText}>Loading stats...</Text>
            </View>
          ) : (
            stats.map((stat, index) => {
              const IconComponent = stat.icon;
              return (
                <View key={index} style={styles.statCard}>
                  <IconComponent size={24} color="#2D7D32" strokeWidth={2} />
                  <Text style={styles.statValue}>{stat.value}</Text>
                  <Text style={styles.statLabel}>{stat.label}</Text>
                </View>
              );
            })
          )}
        </View>

        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.actionsContainer}>
          {quickActions.map((action, index) => {
            const IconComponent = action.icon;
            return (
              <TouchableOpacity 
                key={index} 
                style={styles.actionCard} 
                activeOpacity={0.8}
                onPress={action.onPress}>
                <View style={[styles.actionIcon, { backgroundColor: action.color }]}>
                  <IconComponent size={24} color="white" strokeWidth={2} />
                </View>
                <View style={styles.actionContent}>
                  <Text style={styles.actionTitle}>{action.title}</Text>
                  <Text style={styles.actionSubtitle}>{action.subtitle}</Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>How Cribnote Snapper Works</Text>
          <Text style={styles.infoText}>
            Process any type of documents with our flexible workflow system:
          </Text>
          <View style={styles.requirementsList}>
            <Text style={styles.requirement}>• Create document stacks for different workflows</Text>
            <Text style={styles.requirement}>• Upload documents using your camera or gallery</Text>
            <Text style={styles.requirement}>• Get extracted data in consolidated Excel files</Text>
            <Text style={styles.requirement}>• Review and customize field selections</Text>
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
    height: 280,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    overflow: 'hidden',
    position: 'relative',
  },
  headerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
    zIndex: 2,
  },
  headerIcon: {
    position: 'absolute',
    top: -20,
    right: -20,
    zIndex: 1,
  },
  logo: {
    width: 80,
    height: 80,
    marginBottom: 0,
  },
  welcomeText: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.9)',
    fontWeight: '400',
  },
  brandText: {
    fontSize: 32,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 8,
    textShadowColor: 'rgba(0, 0, 0, 0.1)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  subtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.8)',
    fontWeight: '500',
  },
  content: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#2D7D32',
    marginBottom: 16,
    marginTop: 8,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 32,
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
  statValue: {
    fontSize: 20,
    fontWeight: '700',
    color: '#2D7D32',
    marginTop: 8,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    fontWeight: '500',
  },
  logoPlaceholder: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  actionsContainer: {
    marginBottom: 32,
  },
  actionCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  actionIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  actionContent: {
    flex: 1,
  },
  actionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  actionSubtitle: {
    fontSize: 14,
    color: '#666',
    fontWeight: '400',
  },
  infoCard: {
    backgroundColor: '#E8F5E8',
    borderRadius: 16,
    padding: 20,
    borderLeftWidth: 4,
    borderLeftColor: '#2D7D32',
  },
  infoTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2D7D32',
    marginBottom: 12,
  },
  infoText: {
    fontSize: 14,
    color: '#555',
    lineHeight: 20,
    marginBottom: 12,
  },
  requirementsList: {
    marginTop: 8,
  },
  requirement: {
    fontSize: 14,
    color: '#2D7D32',
    fontWeight: '500',
    marginBottom: 6,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
    marginTop: 12,
    fontWeight: '500',
  },
});