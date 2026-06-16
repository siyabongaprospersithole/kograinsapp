import React from 'react';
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
  User,
  Phone,
  MapPin,
  FileText,
  Clock,
  Bell,
  Settings,
  HelpCircle,
  LogOut,
  ChevronRight
} from 'lucide-react-native';
import { useAuth } from '@/contexts/AuthContext';

export default function ProfileScreen() {
  const { user, logout } = useAuth();
  
  const userInfo = {
    name: user ? `${user.first_name} ${user.last_name}` : 'Loading...',
    email: user?.email_address || 'Loading...',
    location: 'South Africa', // This could be added to the user model later
    memberSince:  user?.created_at, // This could be calculated from created_at date
  };

  const handleLogout = async () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: async () => {
            await logout();
          },
        },
      ]
    );
  };

  const stats = [
    { label: 'Applications', value: '12', icon: FileText },
    { label: 'Approved', value: '8', icon: Clock },
    { label: 'In Review', value: '3', icon: Bell },
  ];

  const menuItems = [
    { icon: Bell, title: 'Notifications', subtitle: 'Manage your alerts' },
    { icon: FileText, title: 'Application History', subtitle: 'View past submissions' },
    { icon: Settings, title: 'Settings', subtitle: 'App preferences' },
    { icon: HelpCircle, title: 'Help & Support', subtitle: 'Get assistance' },
  ];

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <LinearGradient
        colors={['#2D7D32', '#388E3C', '#4CAF50']}
        style={styles.header}>
        <View style={styles.profileContainer}>
          <View style={styles.avatar}>
            <User size={40} color="white" strokeWidth={2} />
          </View>
          <Text style={styles.userName}>{userInfo.name}</Text>
          <Text style={styles.userDetails}>
            <Phone size={14} color="rgba(255, 255, 255, 0.8)" strokeWidth={2} />
            {' '}{userInfo.email}
          </Text>
          <Text style={styles.userDetails}>
            <MapPin size={14} color="rgba(255, 255, 255, 0.8)" strokeWidth={2} />
            {' '}{userInfo.location}
          </Text>
          <Text style={styles.memberSince}>
            Member since {userInfo.memberSince?.split('T')[0]}
          
            </Text>
        </View>
      </LinearGradient>

      <View style={styles.content}>
        
{/* 
        <View style={styles.menuSection}>
          <Text style={styles.sectionTitle}>Account</Text>
          {menuItems.map((item, index) => {
            const IconComponent = item.icon;
            return (
              <TouchableOpacity key={index} style={styles.menuItem} activeOpacity={0.7}>
                <View style={styles.menuIcon}>
                  <IconComponent size={22} color="#2D7D32" strokeWidth={2} />
                </View>
                <View style={styles.menuContent}>
                  <Text style={styles.menuTitle}>{item.title}</Text>
                  <Text style={styles.menuSubtitle}>{item.subtitle}</Text>
                </View>
                <ChevronRight size={20} color="#999" strokeWidth={2} />
              </TouchableOpacity>
            );
          })}
        </View> */}

        <View style={styles.aboutSection}>
          <Text style={styles.sectionTitle}>About KO Grains</Text>
          <View style={styles.aboutCard}>
            <Text style={styles.aboutText}>
              KO Grains is committed to supporting farmers through streamlined 
              procurement processes. Our platform makes it easy to submit 
              documentation and track your applications.
            </Text>
            <Text style={styles.versionText}>Version 1.0.0</Text>
          </View>
        </View>

        <TouchableOpacity style={styles.logoutButton} activeOpacity={0.8} onPress={handleLogout}>
          <LogOut size={20} color="#FF5252" strokeWidth={2} />
          <Text style={styles.logoutText}>Sign Out</Text>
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
    paddingBottom: 40,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  profileContainer: {
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 3,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  userName: {
    fontSize: 24,
    fontWeight: '700',
    color: 'white',
    marginBottom: 8,
  },
  userDetails: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.9)',
    marginBottom: 4,
    flexDirection: 'row',
    alignItems: 'center',
  },
  memberSince: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.7)',
    marginTop: 8,
    fontWeight: '500',
  },
  content: {
    padding: 20,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 32,
    marginTop: -20,
  },
  statCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    flex: 1,
    marginHorizontal: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  statValue: {
    fontSize: 24,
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
  menuSection: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#2D7D32',
    marginBottom: 16,
  },
  menuItem: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  menuIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#E8F5E8',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  menuContent: {
    flex: 1,
  },
  menuTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  menuSubtitle: {
    fontSize: 13,
    color: '#666',
  },
  aboutSection: {
    marginBottom: 32,
  },
  aboutCard: {
    backgroundColor: '#E8F5E8',
    borderRadius: 16,
    padding: 20,
    borderLeftWidth: 4,
    borderLeftColor: '#2D7D32',
  },
  aboutText: {
    fontSize: 14,
    color: '#555',
    lineHeight: 20,
    marginBottom: 12,
  },
  versionText: {
    fontSize: 12,
    color: '#2D7D32',
    fontWeight: '500',
  },
  logoutButton: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#FFCDD2',
    marginBottom: 20,
  },
  logoutText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FF5252',
    marginLeft: 8,
  },
});