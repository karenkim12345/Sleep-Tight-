import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';

type Props = {
  onBack?: () => void;
  onNext?: () => void;
  nextLabel?: string;
  backLabel?: string;
  disabled?: boolean;
};

export default function StickyFooter({ onBack, onNext, nextLabel = 'Next', backLabel = 'Back', disabled }: Props) {
  return (
    <View style={styles.container}>
      <View style={styles.row}>
        {onBack ? (
          <Pressable style={[styles.btn, styles.btnGhost]} onPress={onBack} accessibilityRole="button">
            <Text style={[styles.btnText, styles.btnGhostText]}>{backLabel}</Text>
          </Pressable>
        ) : <View style={{ flex: 1 }} />}
        {onNext ? (
          <Pressable
            style={[styles.btn, styles.btnPrimary, disabled && styles.btnDisabled]}
            onPress={onNext}
            disabled={!!disabled}
            accessibilityRole="button"
          >
            <Text style={styles.btnText}>{nextLabel}</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#0b1020',
    borderTopWidth: 1,
    borderTopColor: '#1f2937',
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  btn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnPrimary: { backgroundColor: '#3b82f6', marginLeft: 8 },
  btnDisabled: { opacity: 0.5 },
  btnGhost: { backgroundColor: 'transparent', marginRight: 8, borderWidth: 1, borderColor: '#334155' },
  btnText: { color: '#f1f5f9', fontWeight: '700', fontSize: 15 },
  btnGhostText: { color: '#cbd5e1' },
});

