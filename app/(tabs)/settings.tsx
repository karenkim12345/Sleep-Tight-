import { Ionicons } from '@expo/vector-icons';
import * as FileSystem from 'expo-file-system/legacy';
import { Stack } from 'expo-router';
import React from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { clearAllData } from '../../lib/db';

/**
 * Settings screen offers various housekeeping actions. Users can clear cached
 * data including downloaded PDFs and the local database. Multi-language
 * selection would go here in a future version.
 */
export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const topPad = Math.max(insets.top, 12);

  const clearCache = async () => {
    try {
      const base = FileSystem.documentDirectory || '';
      const labelsPath = base + 'labels';
      const sqliteDir = base + 'SQLite';
      if (labelsPath) {
        const info = await FileSystem.getInfoAsync(labelsPath);
        if (info.exists) {
          await FileSystem.deleteAsync(labelsPath, { idempotent: true });
        }
      }
      if (sqliteDir) {
        const infoDb = await FileSystem.getInfoAsync(sqliteDir);
        if (infoDb.exists) {
          // Remove the entire SQLite folder to drop cached DB files
          await FileSystem.deleteAsync(sqliteDir, { idempotent: true });
        }
      }
    } catch (err) {
      console.warn('Failed to delete labels directory (may not exist):', err);
    }
    try {
      await clearAllData();
    } finally {
      Alert.alert('Cache cleared', 'All cached data has been removed');
    }
  };

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          title: 'Settings',
          headerShown: false,
          headerBackVisible: true,
          headerTintColor: '#f8fafc',
          headerStyle: { backgroundColor: '#0a0f1e' },
          headerShadowVisible: false,
        }}
      />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={[styles.header, { paddingTop: 12 + topPad }]}>
          <View style={styles.iconCircle}>
            <Ionicons name="settings" size={32} color="#10b981" />
          </View>
          <Text style={styles.title}>Settings</Text>
          <Text style={styles.subtitle}>Manage app data</Text>
        </View>

        {/* Storage Section */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>STORAGE</Text>
          <Pressable style={styles.settingCard} onPress={clearCache}>
            <View style={styles.settingIconContainer}>
              <Ionicons name="trash" size={24} color="#ef4444" />
            </View>
            <View style={styles.settingContent}>
              <Text style={styles.settingTitle}>Clear Cached Data</Text>
              <Text style={styles.settingDesc}>
                Remove downloaded labels and product database
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={24} color="#64748b" />
          </Pressable>
        </View>

        {/* About Section */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>ABOUT</Text>
          <View style={styles.infoCard}>
            <View style={styles.infoIconContainer}>
              <Ionicons name="shield-checkmark" size={24} color="#10b981" />
            </View>
            <Text style={styles.infoText}>
              Sleep Tight! helps you identify and manage bed bug infestations using EPA-approved products.
            </Text>
            <Text style={[styles.infoText, { marginTop: 12 }]}>
              Always follow pesticide labels. The label is the law.
            </Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0f1e',
  },
  content: {
    paddingBottom: 100,
  },

  // Header
  header: {
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  iconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#f1f5f9',
    marginBottom: 4,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 13,
    color: '#94a3b8',
    textAlign: 'center',
    lineHeight: 18,
  },

  // Sections
  section: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#64748b',
    letterSpacing: 1,
    marginBottom: 16,
  },

  // Setting Card
  settingCard: {
    backgroundColor: '#1e293b',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  settingIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  settingContent: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#f1f5f9',
    marginBottom: 4,
    lineHeight: 22,
  },
  settingDesc: {
    fontSize: 13,
    color: '#64748b',
    lineHeight: 18,
  },

  // Info Card
  infoCard: {
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.2)',
  },
  infoIconContainer: {
    marginBottom: 12,
  },
  infoText: {
    fontSize: 14,
    color: '#6ee7b7',
    lineHeight: 20,
  },
});
