import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import StepperHeader from '../../components/ui/stepper-header';
import StickyFooter from '../../components/ui/sticky-footer';
import BottomNav from '../../components/BottomNav';
import { useFlowSession } from '../../hooks/use-flow-session';

export default function GuidedSigns() {
  const router = useRouter();
  const { state, setSigns } = useFlowSession();
  const total = Object.values(state.signs).filter(Boolean).length;
  const risk = total >= 3 ? 'High' : total >= 1 ? 'Moderate' : 'Low';
  const steps = ['Signs', 'Document', 'Monitor'];

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: true, headerStyle: { backgroundColor: '#0a0f1e' }, headerShadowVisible: false, headerTintColor: '#f8fafc', title: 'Guided Inspection' }} />
      <StepperHeader steps={steps} current={0} percent={(total > 0 ? 33 : 0)} />
      <View style={styles.content}>
        <Text style={styles.sectionTitle}>Check all signs you found</Text>
        <Check label="Rusty/red stains on sheets or mattress" value={state.signs.stains} onToggle={() => setSigns({ stains: !state.signs.stains })} />
        <Check label="Dark excrement spots (bleed on fabric)" value={state.signs.excrement} onToggle={() => setSigns({ excrement: !state.signs.excrement })} />
        <Check label="Tiny pale yellow eggshells (~1mm)" value={state.signs.eggs} onToggle={() => setSigns({ eggs: !state.signs.eggs })} />
        <Check label="Live bed bugs (credit card width)" value={state.signs.live} onToggle={() => setSigns({ live: !state.signs.live })} />

        {total > 0 ? (
          <View style={[styles.riskCard, risk === 'High' ? styles.riskHigh : styles.riskMod]}>
            <Text style={styles.riskTitle}>Assessment</Text>
            <Text style={styles.riskLevel}>{risk} Risk</Text>
            <Text style={styles.riskDesc}>
              {risk === 'High' ? 'Multiple signs detected. Consider contacting a professional promptly.' : 'Some signs detected. Monitor closely and document your findings.'}
            </Text>
          </View>
        ) : null}
      </View>
      <StickyFooter onBack={() => router.back()} onNext={() => router.push('/guided/document')} nextLabel="Save & Continue" disabled={false} />
      <BottomNav />
    </View>
  );
}

function Check({ label, value, onToggle }: { label: string; value: boolean; onToggle: () => void }) {
  return (
    <Pressable onPress={onToggle} style={[styles.checkRow, value && styles.checkRowActive]} accessibilityRole="checkbox" accessibilityState={{ checked: value }}>
      <Text style={styles.checkbox}>{value ? '☑' : '☐'}</Text>
      <Text style={styles.checkLabel}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0a0f1e' },
  content: { paddingHorizontal: 12, paddingTop: 12, paddingBottom: 60 },
  sectionTitle: { color: '#cbd5e1', fontWeight: '700', marginBottom: 10, fontSize: 14 },
  checkRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#1e293b', borderRadius: 10, padding: 12, marginBottom: 8 },
  checkRowActive: { borderWidth: 1, borderColor: '#3b82f6' },
  checkbox: { color: '#60a5fa', marginRight: 10, fontSize: 16 },
  checkLabel: { color: '#e2e8f0', flex: 1, fontSize: 14 },
  riskCard: { marginTop: 12, borderRadius: 10, padding: 12, borderWidth: 1 },
  riskHigh: { borderColor: '#ef4444', backgroundColor: 'rgba(239,68,68,0.1)' },
  riskMod: { borderColor: '#f59e0b', backgroundColor: 'rgba(245,158,11,0.1)' },
  riskTitle: { color: '#cbd5e1', fontWeight: '700', fontSize: 13 },
  riskLevel: { color: '#f1f5f9', fontWeight: '700', marginTop: 4, fontSize: 15 },
  riskDesc: { color: '#cbd5e1', marginTop: 6, lineHeight: 18, fontSize: 13 },
});

