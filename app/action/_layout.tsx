import { Stack } from 'expo-router';
import React from 'react';
import { ActionPlanProvider } from '../../hooks/use-action-plan';

export default function ActionLayout() {
  return (
    <ActionPlanProvider>
      <Stack screenOptions={{ headerShown: false }} />
    </ActionPlanProvider>
  );
}
