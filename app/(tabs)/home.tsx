import { Ionicons } from '@expo/vector-icons';
import { Link, Stack } from 'expo-router';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const topPad = Math.max(insets.top, 12);

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Hero Section */}
        <View style={[styles.hero, { paddingTop: topPad }]}>
          <View style={styles.heroIconContainer}>
            <Text style={styles.heroEmoji}>🛏️</Text>
          </View>
          <Text style={styles.heroTitle}>Sleep Tight!</Text>
          <Text style={styles.heroSubtitle}>Bed Bug Identification & Safe Treatment</Text>
        </View>

        {/* Primary Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>GET STARTED</Text>

          <Link href="/action" asChild>
            <Pressable style={styles.actionCard}>
              <View style={styles.actionIconContainer}>
                <Ionicons name="checkmark-circle" size={28} color="#10b981" />
              </View>
              <View style={styles.actionContent}>
                <Text style={styles.actionTitle}>Complete Action Plan</Text>
                <Text style={styles.actionDesc}>6-step guide: Identify → Prepare → Document → Monitor → Treat → Follow-up</Text>
              </View>
              <Ionicons name="chevron-forward" size={24} color="#10b981" />
            </Pressable>
          </Link>

          <Link href="/finder" asChild>
            <Pressable style={styles.actionCard}>
              <View style={styles.actionIconContainer}>
                <Ionicons name="flask" size={28} color="#f59e0b" />
              </View>
              <View style={styles.actionContent}>
                <Text style={styles.actionTitle}>Find Products</Text>
                <Text style={styles.actionDesc}>Smart finder with safety rules</Text>
              </View>
              <Ionicons name="chevron-forward" size={24} color="#64748b" />
            </Pressable>
          </Link>
        </View>

        {/* Quick Tools */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>QUICK TOOLS</Text>

          <View style={styles.toolsGrid}>
            <Link href="/plan" asChild>
              <Pressable style={styles.toolCard}>
                <View style={[styles.toolIconBg, { backgroundColor: 'rgba(139, 92, 246, 0.1)' }]}>
                  <Ionicons name="calendar" size={28} color="#8b5cf6" />
                </View>
                <Text style={styles.toolLabel}>Reminders</Text>
              </Pressable>
            </Link>

            <Link href={{ pathname: '/activity', params: { tab: 'saved' } } as any} asChild>
              <Pressable style={styles.toolCard}>
                <View style={[styles.toolIconBg, { backgroundColor: 'rgba(236, 72, 153, 0.1)' }]}>
                  <Ionicons name="heart" size={28} color="#ec4899" />
                </View>
                <Text style={styles.toolLabel}>My Activity</Text>
              </Pressable>
            </Link>

            <Link href="/resources" asChild>
              <Pressable style={styles.toolCard}>
                <View style={[styles.toolIconBg, { backgroundColor: 'rgba(59, 130, 246, 0.1)' }]}>
                  <Ionicons name="book" size={28} color="#3b82f6" />
                </View>
                <Text style={styles.toolLabel}>Resources</Text>
              </Pressable>
            </Link>

            <Link href="/settings" asChild>
              <Pressable style={styles.toolCard}>
                <View style={[styles.toolIconBg, { backgroundColor: 'rgba(100, 116, 139, 0.1)' }]}>
                  <Ionicons name="settings" size={28} color="#10b981" />
                </View>
                <Text style={styles.toolLabel}>Settings</Text>
              </Pressable>
            </Link>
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
    paddingBottom: 0,
  },
  hero: {
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 20,
    marginBottom: 25,
  },
  heroIconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  heroEmoji: {
    fontSize: 32,
  },
  heroTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#f1f5f9',
    marginBottom: 4,
    letterSpacing: -0.5,
  },
  heroSubtitle: {
    fontSize: 14,
    color: '#94a3b8',
    textAlign: 'center',
    lineHeight: 18,
  },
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

  // Action Cards
  actionCard: {
    backgroundColor: '#1e293b',
    borderRadius: 16,
    padding: 16,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: 'rgba(59, 130, 246, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  featuredCard: {
    backgroundColor: 'rgba(16, 185, 129, 0.05)',
    borderWidth: 2,
    borderColor: 'rgba(16, 185, 129, 0.3)',
  },
  featuredIcon: {
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    width: 56,
    height: 56,
    borderRadius: 14,
  },
  featuredTitle: {
    fontSize: 17,
    color: '#10b981',
  },
  actionContent: {
    flex: 1,
  },
  actionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#f1f5f9',
    marginBottom: 2,
  },
  actionDesc: {
    fontSize: 13,
    color: '#94a3b8',
    lineHeight: 16,
  },

  // Tools Grid
  toolsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  toolCard: {
    width: '48%',
    backgroundColor: '#1e293b',
    borderRadius: 16,
    padding: 14,
    alignItems: 'center',
    marginBottom: 14,
  },
  toolIconBg: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  toolLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#e2e8f0',
  },
});
