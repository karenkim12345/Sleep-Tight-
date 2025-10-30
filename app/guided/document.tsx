import React from 'react';
import { View, Text, StyleSheet, TextInput, Pressable } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import StepperHeader from '../../components/ui/stepper-header';
import StickyFooter from '../../components/ui/sticky-footer';
import BottomNav from '../../components/BottomNav';
import { useFlowSession } from '../../hooks/use-flow-session';
import { addInspection, type Inspection } from '../../lib/db';

export default function GuidedDocument() {
  const router = useRouter();
  const { state, setRoom, setNotes, getScore } = useFlowSession();
  const steps = ['Signs', 'Document', 'Monitor'];

  const onSaveNext = async () => {
    try {
      const i: Inspection = {
        id: `${Date.now()}`,
        occurredAt: Date.now(),
        room: (state.room || '').trim() || 'Bedroom',
        score: getScore(),
        notes: state.notes.trim() || undefined,
      };
      await addInspection(i);
      router.push('/guided/monitor');
    } catch {
      // non-fatal: keep user on the page
    }
  };

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: true, headerStyle: { backgroundColor: '#0a0f1e' }, headerShadowVisible: false, headerTintColor: '#f8fafc', title: 'Document Inspection' }} />
      <StepperHeader steps={steps} current={1} percent={66} />
      <View style={styles.content}>
        <Text style={styles.label}>Room / Area</Text>
        <TextInput
          value={state.room}
          onChangeText={setRoom}
          placeholder="e.g., Master Bedroom"
          placeholderTextColor="#64748b"
          style={styles.input}
          returnKeyType="next"
        />
        <Text style={[styles.label, { marginTop: 12 }]}>Notes (optional)</Text>
        <TextInput
          value={state.notes}
          onChangeText={setNotes}
          placeholder="Describe what you found and where"
          placeholderTextColor="#64748b"
          style={[styles.input, styles.textArea]}
          multiline
          numberOfLines={4}
          textAlignVertical="top"
          returnKeyType="done"
        />
        <Pressable style={styles.hint}>
          <Text style={styles.hintText}>Tip: Be specific. “3 dark spots on mattress seam near headboard”.</Text>
        </Pressable>
      </View>
      <StickyFooter onBack={() => router.back()} onNext={onSaveNext} nextLabel="Save & Continue" />
      <BottomNav />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0a0f1e' },
  content: { paddingHorizontal: 16, paddingVertical: 12, paddingBottom: 80 },
  label: { color: '#94a3b8', marginBottom: 6, fontWeight: '700' },
  input: { backgroundColor: '#1e293b', color: '#f1f5f9', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10 },
  textArea: { minHeight: 100 },
  hint: { marginTop: 8 },
  hintText: { color: '#64748b', fontSize: 12 },
});
