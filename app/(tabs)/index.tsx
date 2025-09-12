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
import { Wheat, FileCheck, TrendingUp, Award } from 'lucide-react-native';
import { API_CONFIG, getApiUrl } from '../../config/api';
import { useAuth } from '../../contexts/AuthContext';

interface StatsData {
  total_submissions: number;
  farmers_served: number;
  approved_submissions: number;
  approval_percentage: number;
}

export default function HomeScreen() {
  const { token } = useAuth();
  const [stats, setStats] = useState([
    { label: 'Number of Submissions', value: '0', icon: FileCheck },
    { label: 'Farmers Served', value: '0', icon: TrendingUp },
    { label: 'Approved Submissions', value: '0%', icon: Award },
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
      const response = await fetch(getApiUrl(API_CONFIG.ENDPOINTS.STATS), {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
      });

      const result = await response.json();
      
      if (result.success) {
        const data: StatsData = result.data;
        setStats([
          {
            label: 'Number of Submissions',
            value: data.total_submissions.toLocaleString(),
            icon: FileCheck
          },
          {
            label: 'Farmers Served',
            value: data.farmers_served.toLocaleString(),
            icon: TrendingUp
          },
          {
            label: 'Approved Submissions',
            value: `${data.approval_percentage}%`,
            icon: Award
          },
        ]);
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const quickActions = [
    { 
      title: 'Scan Documents', 
      subtitle: 'Upload quality certificates', 
      color: '#4CAF50',
      onPress: () => router.push('/documents')
    },
    { 
      title: 'Track Status', 
      subtitle: 'Check submission progress', 
      color: '#FF9800',
      onPress: () => router.push('/status')
    },
    { 
      title: 'View History', 
      subtitle: 'Past submissions', 
      color: '#2196F3',
      onPress: () => router.push('/profile')
    },
  ];

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <LinearGradient
        colors={['#2D7D32', '#388E3C', '#4CAF50']}
        style={styles.header}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}>
        <View style={styles.headerContent}>
          <View style={styles.logoPlaceholder}>
             <Image
                source={require("../../assets/images/KO_Round-LOGO.png")}
                style={styles.logo}
                resizeMode="contain"
              />
          </View>
          <Text style={styles.welcomeText}>Welcome to</Text>
          <Text style={styles.brandText}>KO Grains</Text>
          <Text style={styles.subtitle}>Maize Procurement Made Simple</Text>
        </View>
        <View style={styles.headerIcon}>
          <Wheat size={80} color="rgba(255, 179, 0, 0.3)" strokeWidth={1.5} />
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
          {quickActions.map((action, index) => (
            <TouchableOpacity 
              key={index} 
              style={styles.actionCard} 
              activeOpacity={0.8}
              onPress={action.onPress}>
              <View style={[styles.actionIcon, { backgroundColor: action.color }]}>
                <FileCheck size={24} color="white" strokeWidth={2} />
              </View>
              <View style={styles.actionContent}>
                <Text style={styles.actionTitle}>{action.title}</Text>
                <Text style={styles.actionSubtitle}>{action.subtitle}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>Document Requirements</Text>
          <Text style={styles.infoText}>
            For maize procurement, please ensure you have the following 3 documents ready:
          </Text>
          <View style={styles.requirementsList}>
            <Text style={styles.requirement}>• Quality Certificate</Text>
            <Text style={styles.requirement}>• Weight Certificate</Text>
            <Text style={styles.requirement}>• Delivery Receipt</Text>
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
    color: '#FFB300',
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
    backgroundColor: 'rgba(255, 179, 0, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 2,
    borderColor: '#FFB300',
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