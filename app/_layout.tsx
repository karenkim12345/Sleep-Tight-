import { Stack } from 'expo-router';
import React, { useEffect } from 'react';
import { InteractionManager, Text, TextInput } from 'react-native';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { loadCsvProductsIfAvailable } from '../lib/csv';
import { getMeta, initializeDatabase, loadProduct, saveProduct, setMeta } from '../lib/db';

export default function RootLayout() {
  // Cap system font scaling to keep layout compact on very large displays
  if ((Text as any)?.defaultProps == null) (Text as any).defaultProps = {} as any;
  if ((TextInput as any)?.defaultProps == null) (TextInput as any).defaultProps = {} as any;
  ((Text as any).defaultProps as any).maxFontSizeMultiplier = 1.2;
  ((TextInput as any).defaultProps as any).maxFontSizeMultiplier = 1.2;

  // Initialise database and seed data after initial interactions
  useEffect(() => {
    async function init() {
      await initializeDatabase();
      try {
        const checked = await getMeta('csv_checked');
        if (!checked) {
          const { imported } = await loadCsvProductsIfAvailable();
          if (imported > 0) {
            console.log(`Imported ${imported} curated CSV products`);
          }
          await setMeta('csv_checked', '1');
        }
      } catch {
      }
      const seeded = await getMeta('seed_done');
      if (!seeded) {
        const { default: seedProducts } = await import('../assets/seed_products.json');
        for (const raw of (seedProducts as any[])) {
          const existing = await loadProduct(raw.epaRegNo);
          if (!existing) {
            await saveProduct(raw as any);
          }
        }
        await setMeta('seed_done', '1');
      }
    }
    const timer = setTimeout(() => {
      const task = InteractionManager.runAfterInteractions(() => {
        init().catch((err) => console.error(err));
      });
      return () => task.cancel();
    }, 1000);
    return () => clearTimeout(timer);
  }, []);
  return (
    <ErrorBoundary>
      <Stack screenOptions={{
        headerShown: false,
        headerTitleStyle: { fontSize: 16, fontWeight: '700' },
      }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      </Stack>
    </ErrorBoundary>
  );
}
