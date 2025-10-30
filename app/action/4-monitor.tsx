import React from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView, TextInput } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import BottomNav from '../../components/BottomNav';
import { useActionPlan } from '../../hooks/use-action-plan';
import { addInterceptorLog } from '../../lib/db';

export default function MonitorStep() {
  const router = useRouter();
  const { state, setInterceptorLocation, setInterceptorCount } = useActionPlan();

  const onContinue = async () => {
    const location = state.interceptorLocation.trim();
    const count = parseInt(state.interceptorCount.trim() || '0', 10);

    if (location && !isNaN(count) && count >= 0) {
      try {
        await addInterceptorLog({
          id: `${Date.now()}`,
          occurredAt: Date.now(),
          location,
          count,
        });
      } catch (err) {
        console.error('Failed to save interceptor log:', err);
      }
    }

    router.push('/action/5-treat');
  };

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
        <Text style={styles.stepLabel}>Step 4 of 6</Text>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: '67%' }]} />
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.iconCircle}>
          <Ionicons name="analytics" size={32} color="#22c55e" />
        </View>
        <Text style={styles.title}>Set Up Monitoring</Text>
        <Text style={styles.subtitle}>
          Place interceptors to track bed bug activity over time
        </Text>

        <View style={styles.infoCard}>
          <Ionicons name="information-circle" size={24} color="#3b82f6" />
          <View style={styles.infoContent}>
            <Text style={styles.infoTitle}>What are interceptors?</Text>
            <Text style={styles.infoText}>
              Interceptors are small traps placed under furniture legs. They catch bed bugs trying to
              climb up or down, helping you monitor activity levels.
            </Text>
          </View>
        </View>

        <View style={styles.formSection}>
          <Text style={styles.label}>Interceptor Location</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g., All 4 bed legs, Living room couch"
            placeholderTextColor="#64748b"
            value={state.interceptorLocation}
            onChangeText={setInterceptorLocation}
            returnKeyType="next"
          />

          <Text style={[styles.label, { marginTop: 16 }]}>Initial Count</Text>
          <TextInput
            style={styles.input}
            placeholder="0"
            placeholderTextColor="#64748b"
            value={state.interceptorCount}
            onChangeText={setInterceptorCount}
            keyboardType="number-pad"
            returnKeyType="done"
          />

          <View style={styles.tipsSection}>
            <Text style={styles.tipsTitle}>Monitoring Tips:</Text>
            <View style={styles.tip}>
              <Ionicons name="checkmark-circle" size={16} color="#22c55e" />
              <Text style={styles.tipText}>Check interceptors weekly</Text>
            </View>
            <View style={styles.tip}>
              <Ionicons name="checkmark-circle" size={16} color="#22c55e" />
              <Text style={styles.tipText}>Record counts in Activity → Evidence</Text>
            </View>
            <View style={styles.tip}>
              <Ionicons name="checkmark-circle" size={16} color="#22c55e" />
              <Text style={styles.tipText}>Decreasing counts = treatment is working</Text>
            </View>
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={24} color="#94a3b8" />
          <Text style={styles.backText}>Back</Text>
        </Pressable>
        <Pressable style={styles.nextButton} onPress={onContinue}>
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
    backgroundColor: '#22c55e',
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
    backgroundColor: 'rgba(34, 197, 94, 0.1)',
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
  infoCard: {
    flexDirection: 'row',
    gap: 12,
    padding: 16,
    backgroundColor: 'rgba(59, 130, 246, 0.1)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(59, 130, 246, 0.3)',
    marginBottom: 24,
  },
  infoContent: {
    flex: 1,
  },
  infoTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#60a5fa',
    marginBottom: 6,
  },
  infoText: {
    fontSize: 13,
    color: '#94a3b8',
    lineHeight: 18,
  },
  formSection: {
    gap: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#cbd5e1',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#1e293b',
    borderRadius: 12,
    padding: 16,
    fontSize: 15,
    color: '#f1f5f9',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  tipsSection: {
    marginTop: 20,
    padding: 16,
    backgroundColor: '#1e293b',
    borderRadius: 12,
  },
  tipsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#cbd5e1',
    marginBottom: 12,
  },
  tip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  tipText: {
    fontSize: 14,
    color: '#94a3b8',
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
    backgroundColor: '#22c55e',
    gap: 8,
  },
  nextText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
});
