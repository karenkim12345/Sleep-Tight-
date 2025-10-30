import * as Linking from 'expo-linking';
import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

export default function SafetyBannerTabs() {
  const tabBarHeight = 0;
  const onPress = async () => {
    try {
      const url = 'https://www.epa.gov/pesticide-labels';
      if (await Linking.canOpenURL(url)) await Linking.openURL(url);
    } catch {}
  };
  return (
    <Pressable onPress={onPress} style={[styles.banner, { bottom: tabBarHeight }]}>
      <Text style={styles.text}>Always follow product label directions.</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  banner: {
    position: 'absolute',
    left: 0,
    right: 0,
    paddingVertical: 8,
    paddingHorizontal: 16,
    backgroundColor: '#422006',
    borderTopWidth: 1,
    borderTopColor: '#78350f',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 0,
    zIndex: 10,
  },
  text: {
    fontSize: 12,
    color: '#fef3c7',
    textAlign: 'center',
    fontWeight: '600',
  },
});

