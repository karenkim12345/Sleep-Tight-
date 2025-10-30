import React from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView } from 'react-native';
import { Stack, useRouter, Link } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import BottomNav from '../../components/BottomNav';
import { useActionPlan } from '../../hooks/use-action-plan';

export default function TreatStep() {
  const router = useRouter();
  const { getRiskLevel } = useActionPlan();
  const risk = getRiskLevel();

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          headerShown: true,
          headerStyle: { backgroundColor: '#0a0f1e' },
          headerShadowVisible: false,
          headerTintColor: '#f8fafc',
          title: 'Action Plan',
        }}
      />

      <View style={styles.progressHeader}>
        <Text style={styles.stepLabel}>Step 5 of 6</Text>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: '83%' }]} />
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.iconCircle}>
          <Ionicons name="flask" size={32} color="#f59e0b" />
        </View>
        <Text style={styles.title}>Find Treatment</Text>
        <Text style={styles.subtitle}>
          Choose safe, effective products for your situation
        </Text>

        <View style={[
          styles.recommendCard,
          risk === 'High' ? styles.riskHigh : risk === 'Moderate' ? styles.riskMod : styles.riskLow
        ]}>
          <Ionicons
            name={risk === 'High' ? 'warning' : risk === 'Moderate' ? 'alert-circle' : 'information-circle'}
            size={32}
            color={risk === 'High' ? '#ef4444' : risk === 'Moderate' ? '#f59e0b' : '#3b82f6'}
          />
          <Text style={styles.recommendTitle}>
            {risk === 'High'
              ? 'Professional Help Recommended'
              : risk === 'Moderate'
              ? 'Careful Treatment Needed'
              : 'Prevention Focus'}
          </Text>
          <Text style={styles.recommendText}>
            {risk === 'High'
              ? 'With multiple signs detected, consider contacting a licensed pest control professional. If you choose to self-treat, use the Product Finder to find appropriate products and follow all safety instructions carefully.'
              : risk === 'Moderate'
              ? 'You can treat this yourself with the right products. Use our Product Finder to select safe, effective treatments based on your specific situation.'
              : 'Few signs detected. Focus on prevention and monitoring. Light treatment may help prevent future issues.'}
          </Text>
        </View>

        <View style={styles.safetyCard}>
          <View style={styles.safetyHeader}>
            <Ionicons name="shield-checkmark" size={24} color="#10b981" />
            <Text style={styles.safetyTitle}>Safety Requirements</Text>
          </View>
          <View style={styles.safetyList}>
            <View style={styles.safetyItem}>
              <Ionicons name="people" size={18} color="#64748b" />
              <Text style={styles.safetyText}>
                Remove ALL people and pets until product is completely dry
              </Text>
            </View>
            <View style={styles.safetyItem}>
              <Ionicons name="document-text" size={18} color="#64748b" />
              <Text style={styles.safetyText}>
                Always follow product label directions exactly
              </Text>
            </View>
            <View style={styles.safetyItem}>
              <Ionicons name="time" size={18} color="#64748b" />
              <Text style={styles.safetyText}>
                Wait for full reentry time before returning
              </Text>
            </View>
          </View>
        </View>

        <Link href="/finder" asChild>
          <Pressable style={styles.finderButton}>
            <Ionicons name="search" size={24} color="#fff" />
            <View style={styles.finderContent}>
              <Text style={styles.finderTitle}>Open Product Finder</Text>
              <Text style={styles.finderSubtitle}>
                Find safe products matched to your situation
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={24} color="#fff" />
          </Pressable>
        </Link>

        <View style={styles.alternativeCard}>
          <Text style={styles.alternativeTitle}>Not ready to treat?</Text>
          <Text style={styles.alternativeText}>
            You can skip treatment for now and focus on monitoring. Continue to track interceptor
            counts weekly to see if the problem worsens.
          </Text>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={24} color="#94a3b8" />
          <Text style={styles.backText}>Back</Text>
        </Pressable>
        <Pressable style={styles.nextButton} onPress={() => router.push('/action/6-followup')}>
          <Text style={styles.nextText}>Continue</Text>
          <Ionicons name="arrow-forward" size={20} color="#fff" />
        </Pressable>
      </View>

      <BottomNav />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0a0f1e' },
  progressHeader: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#1e293b',
  },
  stepLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#64748b',
    marginBottom: 8,
  },
  progressBar: {
    height: 4,
    backgroundColor: '#1e293b',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#f59e0b',
    borderRadius: 4,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 180,
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(245, 158, 11, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    alignSelf: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#f1f5f9',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#94a3b8',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 20,
  },
  recommendCard: {
    alignItems: 'center',
    padding: 20,
    borderRadius: 12,
    borderWidth: 2,
    marginBottom: 20,
  },
  riskHigh: {
    borderColor: '#ef4444',
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
  },
  riskMod: {
    borderColor: '#f59e0b',
    backgroundColor: 'rgba(245, 158, 11, 0.1)',
  },
  riskLow: {
    borderColor: '#3b82f6',
    backgroundColor: 'rgba(59, 130, 246, 0.1)',
  },
  recommendTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#f1f5f9',
    marginTop: 12,
    marginBottom: 8,
  },
  recommendText: {
    fontSize: 14,
    color: '#cbd5e1',
    textAlign: 'center',
    lineHeight: 20,
  },
  safetyCard: {
    backgroundColor: '#1e293b',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
  },
  safetyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 16,
  },
  safetyTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#f1f5f9',
  },
  safetyList: {
    gap: 12,
  },
  safetyItem: {
    flexDirection: 'row',
    gap: 12,
  },
  safetyText: {
    flex: 1,
    fontSize: 14,
    color: '#94a3b8',
    lineHeight: 20,
  },
  finderButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#f59e0b',
    borderRadius: 12,
    gap: 12,
    marginBottom: 20,
  },
  finderContent: {
    flex: 1,
  },
  finderTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 4,
  },
  finderSubtitle: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  alternativeCard: {
    padding: 16,
    backgroundColor: 'rgba(100, 116, 139, 0.1)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(100, 116, 139, 0.3)',
  },
  alternativeTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#cbd5e1',
    marginBottom: 8,
  },
  alternativeText: {
    fontSize: 13,
    color: '#94a3b8',
    lineHeight: 18,
  },
  footer: {
    position: 'absolute',
    bottom: 90,
    left: 0,
    right: 0,
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#0a0f1e',
    borderTopWidth: 1,
    borderTopColor: '#1e293b',
    gap: 12,
  },
  backButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: '#1e293b',
  },
  backText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#94a3b8',
    marginLeft: 4,
  },
  nextButton: {
    flex: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: '#f59e0b',
    gap: 8,
  },
  nextText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
});
