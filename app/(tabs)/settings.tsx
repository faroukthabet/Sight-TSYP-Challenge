import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Switch, TouchableOpacity } from 'react-native';
import { Bell, User, Shield, Moon, Globe, LogOut } from 'lucide-react-native';
import Colors from '@/constants/colors';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'expo-router';

export default function SettingsScreen() {
  const { signOut, user } = useAuth();
  const router = useRouter();
  const [settings, setSettings] = useState({
    notificationsEnabled: true,
    emailAlerts: true,
    pushNotifications: true,
    darkMode: false,
    language: 'en',
  });

  const handleToggle = (key: keyof typeof settings) => {
    setSettings(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSignOut = async () => {
    try {
      await signOut();
      router.replace('/welcome');
    } catch (error) {
      console.error('Failed to sign out:', error);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      {/* Profile Section */}
      <View style={styles.profileSection}>
        <View style={styles.profileIcon}>
          <User size={24} color={Colors.white} />
        </View>
        <View style={styles.profileInfo}>
          <Text style={styles.profileName}>{user?.email || 'User'}</Text>
          <Text style={styles.profileEmail}>{user?.email || 'user@example.com'}</Text>
        </View>
      </View>

      {/* Settings Sections */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Notifications</Text>
        
        <View style={styles.settingItem}>
          <View style={styles.settingLeft}>
            <Bell size={20} color={Colors.blue} />
            <Text style={styles.settingLabel}>Enable Notifications</Text>
          </View>
          <Switch
            value={settings.notificationsEnabled}
            onValueChange={() => handleToggle('notificationsEnabled')}
            trackColor={{ false: Colors.lightGray, true: Colors.blue }}
            thumbColor={Colors.white}
          />
        </View>

        <View style={styles.settingItem}>
          <View style={styles.settingLeft}>
            <Bell size={20} color={Colors.blue} />
            <Text style={styles.settingLabel}>Email Alerts</Text>
          </View>
          <Switch
            value={settings.emailAlerts}
            onValueChange={() => handleToggle('emailAlerts')}
            trackColor={{ false: Colors.lightGray, true: Colors.blue }}
            thumbColor={Colors.white}
          />
        </View>

        <View style={styles.settingItem}>
          <View style={styles.settingLeft}>
            <Bell size={20} color={Colors.blue} />
            <Text style={styles.settingLabel}>Push Notifications</Text>
          </View>
          <Switch
            value={settings.pushNotifications}
            onValueChange={() => handleToggle('pushNotifications')}
            trackColor={{ false: Colors.lightGray, true: Colors.blue }}
            thumbColor={Colors.white}
          />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Appearance</Text>
        
        <View style={styles.settingItem}>
          <View style={styles.settingLeft}>
            <Moon size={20} color={Colors.blue} />
            <Text style={styles.settingLabel}>Dark Mode</Text>
          </View>
          <Switch
            value={settings.darkMode}
            onValueChange={() => handleToggle('darkMode')}
            trackColor={{ false: Colors.lightGray, true: Colors.blue }}
            thumbColor={Colors.white}
          />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Language</Text>
        
        <View style={styles.settingItem}>
          <View style={styles.settingLeft}>
            <Globe size={20} color={Colors.blue} />
            <Text style={styles.settingLabel}>Language</Text>
          </View>
          <Text style={styles.settingValue}>English</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Privacy & Security</Text>
        
        <TouchableOpacity style={styles.settingItem}>
          <View style={styles.settingLeft}>
            <Shield size={20} color={Colors.blue} />
            <Text style={styles.settingLabel}>Privacy Policy</Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity style={styles.settingItem}>
          <View style={styles.settingLeft}>
            <Shield size={20} color={Colors.blue} />
            <Text style={styles.settingLabel}>Terms of Service</Text>
          </View>
        </TouchableOpacity>
      </View>

      {/* Sign Out Button */}
      <TouchableOpacity style={styles.signOutButton} onPress={handleSignOut}>
        <LogOut size={20} color={Colors.red} />
        <Text style={styles.signOutText}>Sign Out</Text>
      </TouchableOpacity>

      <Text style={styles.versionText}>EcoGuard v1.0.0</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  scrollContent: {
    padding: 16,
    paddingTop: 60,
    paddingBottom: 120,
  },
  profileSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 32,
    backgroundColor: Colors.white,
    padding: 16,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  profileIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: Colors.blue,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontSize: 18,
    fontFamily: 'Poppins-SemiBold',
    color: Colors.blue,
    marginBottom: 4,
  },
  profileEmail: {
    fontSize: 14,
    color: Colors.gray,
    fontFamily: 'Poppins-Regular',
  },
  section: {
    backgroundColor: Colors.white,
    borderRadius: 20,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: 'Poppins-SemiBold',
    color: Colors.blue,
    marginBottom: 16,
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.inputBorder,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingLabel: {
    fontSize: 14,
    fontFamily: 'Poppins-Regular',
    color: Colors.blue,
    marginLeft: 12,
  },
  settingValue: {
    fontSize: 14,
    color: Colors.gray,
    fontFamily: 'Poppins-Regular',
  },
  signOutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.white,
    padding: 16,
    borderRadius: 20,
    marginTop: 16,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  signOutText: {
    fontSize: 16,
    fontFamily: 'Poppins-SemiBold',
    color: Colors.red,
    marginLeft: 8,
  },
  versionText: {
    fontSize: 12,
    color: Colors.gray,
    fontFamily: 'Poppins-Regular',
    textAlign: 'center',
    marginTop: 8,
  },
});