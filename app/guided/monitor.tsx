import React from 'react';
import { View, Text, StyleSheet, TextInput } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import StepperHeader from '../../components/ui/stepper-header';
import StickyFooter from '../../components/ui/sticky-footer';
import BottomNav from '../../components/BottomNav';
import { useFlowSession } from '../../hooks/use-flow-session';
import { addInterceptorLog } from '../../lib/db';
import { scheduleReminder } from '../../lib/reminders';
import { ONE_WEEK_MS } from '../../constants/time';

export default function GuidedMonitor() {
  const router = useRouter();
  const { state, setInterLoc, setInterCount, reset } = useFlowSession();
  const steps = ['Signs', 'Document', 'Monitor'];

  const onFinish = async () => {
    const loc = (state.interLoc || '').trim();
    const c = parseInt((state.interCount || '0').trim(), 10);
    if (loc && !Number.isNaN(c) && c >= 0) {
      try {
        await addInterceptorLog({ id: `${Date.now()}`, occurredAt: Date.now(), location: loc, count: c });
        await scheduleReminder(new Date(Date.now() + ONE_WEEK_MS), 'Check interceptors', 'Inspect interceptors and record counts.', true);
      } catch {}
    }
    reset();
    router.replace('/');
  };

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: true, headerStyle: { backgroundColor: '#0a0f1e' }, headerShadowVisible: false, headerTintColor: '#f8fafc', title: 'Monitor' }} />
      <StepperHeader steps={steps} current={2} percent={100} />
      <View style={styles.content}>
        <Text style={styles.label}>Interceptor Location</Text>
        <TextInput
          value={state.interLoc}
          onChangeText={setInterLoc}
          placeholder="e.g., bed legs, couch legs"
          placeholderTextColor="#64748b"
          style={styles.input}
          returnKeyType="next"
        />
        <Text style={[styles.label, { marginTop: 12 }]}>Count Caught</Text>
        <TextInput
          value={state.interCount}
          onChangeText={setInterCount}
          placeholder="0"
          keyboardType="number-pad"
          placeholderTextColor="#64748b"
          style={styles.input}
          returnKeyType="done"
        />
        <Text style={styles.hint}>A weekly reminder will be scheduled to check interceptors.</Text>
      </View>
      <StickyFooter onBack={() => router.back()} onNext={onFinish} nextLabel="Finish" />
      <BottomNav />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0a0f1e' },
  content: { paddingHorizontal: 16, paddingVertical: 12, paddingBottom: 80 },
  label: { color: '#94a3b8', marginBottom: 6, fontWeight: '700' },
  input: { backgroundColor: '#1e293b', color: '#f1f5f9', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10 },
  hint: { marginTop: 8, color: '#64748b', fontSize: 12 },
});

