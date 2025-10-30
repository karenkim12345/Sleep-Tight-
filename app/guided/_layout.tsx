import { Stack } from 'expo-router';
import React from 'react';
import { FlowSessionProvider } from '../../hooks/use-flow-session';

export default function GuidedLayout() {
  return (
    <FlowSessionProvider>
      <Stack screenOptions={{ headerShown: false }} />
    </FlowSessionProvider>
  );
}

