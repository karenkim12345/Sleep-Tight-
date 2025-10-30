import React from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView, TextInput } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import BottomNav from '../../components/BottomNav';
import { useActionPlan } from '../../hooks/use-action-plan';
import { addInspection } from '../../lib/db';

export default function DocumentStep() {
  const router = useRouter();
  const { state, setRoom, setNotes, getSignsCount } = useActionPlan();

  const onContinue = async () => {
    try {
      await addInspection({
        id: `${Date.now()}`,
        occurredAt: Date.now(),
        room: state.room.trim() || 'Bedroom',
        score: getSignsCount(),
        notes: state.notes.trim() || undefined,
      });
    } catch (err) {
      console.error('Failed to save inspection:', err);
    }
    router.push('/action/4-monitor');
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
        <Text style={styles.stepLabel}>Step 3 of 6</Text>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: '50%' }]} />
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.iconCircle}>
          <Ionicons name="clipboard" size={32} color="#8b5cf6" />
        </View>
        <Text style={styles.title}>Document Findings</Text>
        <Text style={styles.subtitle}>
          Record details about where and what you found
        </Text>

        <View style={styles.formSection}>
          <Text style={styles.label}>Room / Location</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g., Master Bedroom, Living Room"
            placeholderTextColor="#64748b"
            value={state.room}
            onChangeText={setRoom}
            returnKeyType="next"
          />

          <Text style={[styles.label, { marginTop: 20 }]}>Detailed Notes</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Describe what you found and where. Be specific: '3 dark spots on mattress seam near headboard, small red stains on pillowcase'"
            placeholderTextColor="#64748b"
            value={state.notes}
            onChangeText={setNotes}
            multiline
            numberOfLines={6}
            textAlignVertical="top"
            returnKeyType="done"
          />

          <View style={styles.tipCard}>
            <Ionicons name="bulb" size={20} color="#f59e0b" />
            <Text style={styles.tipText}>
              Tip: Take photos of any signs you find. This helps track changes over time.
            </Text>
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
    backgroundColor: '#8b5cf6',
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
    backgroundColor: 'rgba(139, 92, 246, 0.1)',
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
  textArea: {
    minHeight: 120,
    paddingTop: 16,
  },
  tipCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    padding: 16,
    backgroundColor: 'rgba(245, 158, 11, 0.1)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.3)',
    marginTop: 12,
  },
  tipText: {
    flex: 1,
    fontSize: 13,
    color: '#fbbf24',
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
    backgroundColor: '#8b5cf6',
    gap: 8,
  },
  nextText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
});
