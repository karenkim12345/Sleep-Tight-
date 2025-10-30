import { Ionicons } from '@expo/vector-icons';
import { Link, Stack } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Animated, AppState, BackHandler, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import SafetyBannerTabs from '../../components/safety-banner-tabs';
import { evaluateFinder, type FinderConditions, type FinderResult } from '../../domain/rules';
import { listBedBugProducts } from '../../lib/ppls';
import type { Product } from '../../types/ppls';

type Grouped = {
  hard: { p: Product; r: FinderResult }[];
  caution: { p: Product; r: FinderResult }[];
  allowed: { p: Product; r: FinderResult }[];
};

type Step = 'precheck' | 'who' | 'context' | 'surfaces' | 'results';

export default function FinderScreen() {
  const insets = useSafeAreaInsets();
  const [currentStep, setCurrentStep] = useState<Step>('precheck');
  const fadeAnim = useState(new Animated.Value(1))[0];

  // Condition filters
  const [canRemoveUntilDry, setCanRemoveUntilDry] = useState<boolean | null>(null);
  const [childrenInfants, setChildrenInfants] = useState(false);
  const [olderAdults, setOlderAdults] = useState(false);
  const [asthmaCopd, setAsthmaCopd] = useState(false);
  const [pets, setPets] = useState(false);
  const [cats, setCats] = useState(false);
  const [noneOfTheAbove, setNoneOfTheAbove] = useState(false);
  const [canFullyVacateFogger, setCanFullyVacateFogger] = useState<boolean | null>(null);
  const [treatChildContactSurfaces, setTreatChildContactSurfaces] = useState(false);
  const [treatCrackCrevice, setTreatCrackCrevice] = useState(false);
  const [treatWholeRoom, setTreatWholeRoom] = useState(false);
  const [treatWholeHome, setTreatWholeHome] = useState(false);
  const [treatClosets, setTreatClosets] = useState(false);
  const [isEnclosedUnoccupied, setIsEnclosedUnoccupied] = useState<boolean | null>(null);
  const [canVentilateAndMeetReentry, setCanVentilateAndMeetReentry] = useState<boolean | null>(null);

  // Data state
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState<Product[]>([]);

  // Reset helper for returning to first step (without deleting logs/data)
  const resetFinder = React.useCallback(() => {
    setCurrentStep('precheck');
    setCanRemoveUntilDry(null);
    setChildrenInfants(false);
    setOlderAdults(false);
    setAsthmaCopd(false);
    setPets(false);
    setCats(false);
    setNoneOfTheAbove(false);
    setCanFullyVacateFogger(null);
    setTreatChildContactSurfaces(false);
    setTreatCrackCrevice(false);
    setTreatWholeRoom(false);
    setTreatWholeHome(false);
    setTreatClosets(false);
    setIsEnclosedUnoccupied(null);
    setCanVentilateAndMeetReentry(null);
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        setLoading(true);
        const list = await listBedBugProducts();
        if (!cancelled) setProducts(list);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // On Android, map hardware back to step-wise back when possible
  useEffect(() => {
    const onBack = () => {
      if (currentStep !== 'precheck') {
        goBack();
        return true; // handled
      }
      return false; // let system handle (exit or default)
    };
    const sub = BackHandler.addEventListener('hardwareBackPress', onBack);
    return () => sub.remove();
  }, [currentStep, goBack]);

  // When app resumes from background while Finder is visible, reset to first step
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        resetFinder();
      }
    });
    return () => sub.remove();
  }, [resetFinder]);

  const conditions: FinderConditions = useMemo(() => ({
    childrenInfants,
    olderAdults,
    asthmaCopd,
    pets,
    cats,
    canFullyVacateFogger: canFullyVacateFogger ?? undefined,
    canStayOutUntilDry: canRemoveUntilDry ?? undefined,
    treatChildContactSurfaces,
    treatClosetsWardrobesBins: treatClosets,
    isEnclosedUnoccupied: isEnclosedUnoccupied ?? undefined,
    canVentilateAndMeetReentry: canVentilateAndMeetReentry ?? undefined,
  }), [
    childrenInfants,
    olderAdults,
    asthmaCopd,
    pets,
    cats,
    canFullyVacateFogger,
    canRemoveUntilDry,
    treatChildContactSurfaces,
    treatClosets,
    isEnclosedUnoccupied,
    canVentilateAndMeetReentry,
  ]);

  const grouped: Grouped = useMemo(() => {
    const SITE_SYNONYMS: Record<string, (string | RegExp)[]> = {
      'MATTRESS': ['MATTRESS'],
      'HUMAN BEDDING': ['BEDDING (HUMAN)', /HUMAN.*BEDDING/, /BEDDING.*HUMAN/],
      'FURNITURE (UPHOLSTERED)': ['FURNITURE (UPHOLSTERY)', /UPHOLSTER/],
      'INDOOR': ['INTERIOR', 'ROOM', 'DOMESTIC DWELLINGS', 'APARTMENTS', 'HOTELS', 'MOTELS', 'HOUSEHOLD', 'RESIDENTIAL'],
      'DOMESTIC DWELLINGS': ['RESIDENTIAL', 'HOUSEHOLD', 'HOMES', 'HOUSES', 'APARTMENTS'],
    };
    const siteMatches = (site: string, token: string) => {
      const up = (site || '').toUpperCase();
      if (up.includes(token)) return true;
      const alts = SITE_SYNONYMS[token];
      if (!alts) return false;
      for (const a of alts) {
        if (typeof a === 'string') { if (up.includes(a)) return true; }
        else if (a.test(up)) return true;
      }
      return false;
    };
    const hasSite = (p: Product, token: string) => (p.sites || []).some((s) => siteMatches(s || '', token));
    const allowsChild = (p: Product) => hasSite(p, 'MATTRESS') || hasSite(p, 'HUMAN BEDDING') || hasSite(p, 'FURNITURE (UPHOLSTERED)');
    const allowsCrack = (p: Product) => ['CRACK', 'CREVICE', 'SURFACE', 'VOID', 'SPOT'].some((t) => hasSite(p, t));
    const allowsWholeRoom = (p: Product) => hasSite(p, 'INDOOR');
    const allowsWholeHome = (p: Product) => hasSite(p, 'DOMESTIC DWELLINGS');
    const isPestStrip = (p: Product) => /STRIP/i.test(p.productName || '') || (p.activeIngredients || []).some((ai) => /DICHLORVOS|\bDDVP\b/i.test(ai.activeIng || ''));

    const siteSelected = treatChildContactSurfaces || treatCrackCrevice || treatWholeRoom || treatWholeHome || treatClosets;
    const filtered = products.filter((p) => {
      if (!siteSelected) return true;
      if (treatChildContactSurfaces && !allowsChild(p)) return false;
      if (treatCrackCrevice && !allowsCrack(p)) return false;
      if (treatWholeRoom && !allowsWholeRoom(p)) return false;
      if (treatWholeHome && !allowsWholeHome(p)) return false;
      if (treatClosets && !isPestStrip(p)) return false;
      return true;
    });

    const res: Grouped = { hard: [], caution: [], allowed: [] };
    for (const p of filtered) {
      const r = evaluateFinder(p, conditions);
      if (r.classification === 'HARD_BLOCK') res.hard.push({ p, r });
      else if (r.classification === 'CAUTION') res.caution.push({ p, r });
      else res.allowed.push({ p, r });
    }
    return res;
  }, [products, conditions, treatChildContactSurfaces, treatCrackCrevice, treatWholeRoom, treatWholeHome, treatClosets]);

  const steps: Step[] = React.useMemo(() => ['precheck', 'who', 'context', 'surfaces', 'results'], []);
  const currentStepIndex = steps.indexOf(currentStep);
  const progress = ((currentStepIndex + 1) / steps.length) * 100;
  const stepText = `Step ${currentStepIndex + 1} of ${steps.length}`;

  const goNext = () => {
    const nextIndex = currentStepIndex + 1;
    if (nextIndex < steps.length) {
      Animated.sequence([
        Animated.timing(fadeAnim, { toValue: 0, duration: 150, useNativeDriver: true }),
        Animated.timing(fadeAnim, { toValue: 1, duration: 150, useNativeDriver: true }),
      ]).start();
      setCurrentStep(steps[nextIndex]);
    }
  };

  const goBack = React.useCallback(() => {
    const prevIndex = currentStepIndex - 1;
    if (prevIndex >= 0) {
      Animated.sequence([
        Animated.timing(fadeAnim, { toValue: 0, duration: 150, useNativeDriver: true }),
        Animated.timing(fadeAnim, { toValue: 1, duration: 150, useNativeDriver: true }),
      ]).start();
      setCurrentStep(steps[prevIndex]);
    }
  }, [currentStepIndex, fadeAnim, steps]);

  const disabled = canRemoveUntilDry === false;

  if (loading) {
    return (
      <View style={[styles.container, { paddingTop: Math.max(insets.top, 12)+8, alignItems: 'center', justifyContent: 'center' }]}>
        <ActivityIndicator size="large" color="#3b82f6" />
        <Text style={{ color: '#cbd5e1', marginTop: 12 }}>Loading products…</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: Math.max(insets.top, 12)+8 }]}>
      <View style={styles.finderHeader}>
        <View style={styles.iconCircle}>
          <Ionicons name="search" size={28} color="#10b981" />
        </View>
        <Text style={styles.finderTitle}>Product Finder</Text>
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 20, marginBottom: 12 }}>
        {treatChildContactSurfaces && <View style={styles.chip}><Text style={styles.chipText}>Child-contact</Text></View>}
        {treatCrackCrevice && <View style={styles.chip}><Text style={styles.chipText}>Crack/Crevice</Text></View>}
        {treatWholeRoom && <View style={styles.chip}><Text style={styles.chipText}>Room</Text></View>}
        {treatWholeHome && <View style={styles.chip}><Text style={styles.chipText}>Home</Text></View>}
        {treatClosets && <View style={styles.chip}><Text style={styles.chipText}>Closets/Strips</Text></View>}
      </View>
      <Stack.Screen
        options={{
          title: 'Finder',
          headerShown: false,
          headerBackVisible: true,
          headerTintColor: '#f8fafc',
          headerStyle: { backgroundColor: '#0a0f1e' },
          headerShadowVisible: false,
        }}
      />
      <View style={styles.progressContainer}>
        <View style={styles.progressRow}>
          <Text style={styles.stepText}>{stepText}</Text>
          <Pressable accessibilityLabel="Restart finder" onPress={resetFinder} style={styles.restartBtn}>
            <Ionicons name="refresh" size={20} color="#60a5fa" />
          </Pressable>
        </View>
        <View style={styles.progressBg}>
          <View style={[styles.progressFill, { width: `${progress}%` }]} />
        </View>
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: 100, paddingHorizontal: 16 }} showsVerticalScrollIndicator={false}>
        <Animated.View style={{ opacity: fadeAnim }}>
          {currentStep === 'precheck' && <PrecheckStep value={canRemoveUntilDry} onChange={setCanRemoveUntilDry} onNext={goNext} onBack={goBack} disabled={disabled} showBack={false} />}
          {currentStep === 'who' && <WhoStep values={{ childrenInfants, olderAdults, asthmaCopd, pets, cats, noneOfTheAbove }} setters={{ setChildrenInfants, setOlderAdults, setAsthmaCopd, setPets, setCats, setNoneOfTheAbove }} onNext={goNext} onBack={goBack} />}
          {currentStep === 'context' && <ContextStep values={{ canFullyVacateFogger, canVentilateAndMeetReentry }} setters={{ setCanFullyVacateFogger, setCanVentilateAndMeetReentry }} onNext={goNext} onBack={goBack} />}
          {currentStep === 'surfaces' && <SurfacesStep values={{ treatChildContactSurfaces, treatCrackCrevice, treatWholeRoom, treatWholeHome, treatClosets, isEnclosedUnoccupied }} setters={{ setTreatChildContactSurfaces, setTreatCrackCrevice, setTreatWholeRoom, setTreatWholeHome, setTreatClosets, setIsEnclosedUnoccupied }} onNext={goNext} onBack={goBack} />}
          {currentStep === 'results' && <ResultsStep grouped={grouped} disabled={disabled} onBack={goBack} onRestart={resetFinder} />}
        </Animated.View>
      </ScrollView>
      <SafetyBannerTabs />
    </View>
  );
}

// Precheck Step
function PrecheckStep({ value, onChange, onNext, onBack, disabled, showBack = true }: any) {
  return (
    <View>
      {showBack && (
        <Pressable style={styles.backButton} onPress={onBack}>
          <Ionicons name="chevron-back" size={24} color="#cbd5e1" />
        </Pressable>
      )}

      <Text style={styles.stepTitle}>🛑 Safety Requirement</Text>
      <Text style={styles.stepSubtitle}>This is required by federal law</Text>

      <View style={[styles.modernCard, styles.requiredBorder]}>
        <Text style={styles.cardEmoji}>👥</Text>
        <Text style={styles.questionText}>Can you remove ALL people and pets during application and keep them out until completely dry?</Text>

        <View style={styles.choiceRow}>
          <Pressable style={[styles.choiceCard, value === true && styles.choiceActive]} onPress={() => onChange(true)}>
            <Ionicons name="checkmark-circle" size={32} color={value === true ? '#10b981' : '#475569'} />
            <Text style={[styles.choiceText, value === true && styles.choiceTextActive]}>Yes</Text>
          </Pressable>
          <Pressable style={[styles.choiceCard, value === false && styles.choiceError]} onPress={() => onChange(false)}>
            <Ionicons name="close-circle" size={32} color={value === false ? '#ef4444' : '#475569'} />
            <Text style={[styles.choiceText, value === false && styles.choiceTextError]}>No</Text>
          </Pressable>
        </View>

        {disabled && (
          <View style={styles.errorBanner}>
            <Ionicons name="warning" size={20} color="#fecaca" style={{ marginRight: 8 }} />
            <Text style={styles.errorBannerText}>Cannot proceed. All labels require removal until dry. Use IPM instead.</Text>
          </View>
        )}
      </View>

      <Pressable style={[styles.primaryButton, (!value || disabled) && styles.buttonDisabled]} onPress={onNext} disabled={!value || disabled}>
        <Text style={styles.primaryButtonText}>Continue</Text>
        <Ionicons name="arrow-forward" size={20} color="#fff" />
      </Pressable>
    </View>
  );
}

// Who Step
function WhoStep({ values, setters, onNext, onBack }: any) {
  const { childrenInfants, olderAdults, asthmaCopd, pets, cats, noneOfTheAbove } = values;
  const { setChildrenInfants, setOlderAdults, setAsthmaCopd, setPets, setCats, setNoneOfTheAbove } = setters;

  const handleNoneChange = (newValue: boolean) => {
    if (newValue) {
      // If selecting "none", uncheck all others
      setChildrenInfants(false);
      setOlderAdults(false);
      setAsthmaCopd(false);
      setPets(false);
      setCats(false);
    }
    setNoneOfTheAbove(newValue);
  };

  const handleVulnerableGroupChange = (setter: (v: boolean) => void, newValue: boolean) => {
    if (newValue) {
      // If selecting a vulnerable group, uncheck "none"
      setNoneOfTheAbove(false);
    }
    setter(newValue);
  };

  return (
    <View>
      <Pressable style={styles.backButton} onPress={onBack}>
        <Ionicons name="chevron-back" size={24} color="#cbd5e1" />
      </Pressable>

      <Text style={styles.stepTitle}>👨‍👩‍👧‍👦 Who’s Present?</Text>
      <Text style={styles.stepSubtitle}>Vulnerable groups need extra protection</Text>

      <View style={styles.modernCard}>
        <OptionRow icon="👶" label="Children/Infants" value={childrenInfants} onChange={(v: boolean) => handleVulnerableGroupChange(setChildrenInfants, v)} />
        <OptionRow icon="👴" label="Older Adults" value={olderAdults} onChange={(v: boolean) => handleVulnerableGroupChange(setOlderAdults, v)} />
        <OptionRow icon="🫁" label="People with Asthma/COPD" value={asthmaCopd} onChange={(v: boolean) => handleVulnerableGroupChange(setAsthmaCopd, v)} />
        <OptionRow icon="🐕" label="Pets" value={pets} onChange={(v: boolean) => handleVulnerableGroupChange(setPets, v)} />
        <OptionRow icon="🐱" label="Cats (sensitive to some chemicals)" value={cats} onChange={(v: boolean) => handleVulnerableGroupChange(setCats, v)} />
        <View style={styles.divider} />
        <OptionRow icon="✅" label="None of the above" value={noneOfTheAbove} onChange={handleNoneChange} />
      </View>

      <Pressable style={styles.primaryButton} onPress={onNext}>
        <Text style={styles.primaryButtonText}>Next</Text>
        <Ionicons name="arrow-forward" size={20} color="#fff" />
      </Pressable>
    </View>
  );
}

// Context Step
function ContextStep({ values, setters, onNext, onBack }: any) {
  const { canFullyVacateFogger, canVentilateAndMeetReentry } = values;
  const { setCanFullyVacateFogger, setCanVentilateAndMeetReentry } = setters;

  const canProceed = canFullyVacateFogger !== null && canVentilateAndMeetReentry !== null;

  return (
    <View>
      <Pressable style={styles.backButton} onPress={onBack}>
        <Ionicons name="chevron-back" size={24} color="#cbd5e1" />
      </Pressable>

      <Text style={styles.stepTitle}>⚙️ Treatment Context</Text>
      <Text style={styles.stepSubtitle}>Critical safety requirements</Text>

      <View style={styles.modernCard}>
        <Text style={styles.questionText}>Can everyone fully vacate for the entire fogger interval?</Text>
        <YesNoToggle value={canFullyVacateFogger} onChange={setCanFullyVacateFogger} />
        {canFullyVacateFogger === false && (
          <View style={styles.warningBanner}>
            <Ionicons name="warning-outline" size={18} color="#fbbf24" style={{ marginRight: 6 }} />
            <Text style={styles.warningBannerText}>Fogger misuse causes hundreds of incidents yearly</Text>
          </View>
        )}
      </View>

      <View style={styles.modernCard}>
        <Text style={styles.questionText}>Can you ventilate as directed and meet reentry time?</Text>
        <YesNoToggle value={canVentilateAndMeetReentry} onChange={setCanVentilateAndMeetReentry} />
      </View>

      <Pressable style={[styles.primaryButton, !canProceed && styles.buttonDisabled]} onPress={onNext} disabled={!canProceed}>
        <Text style={styles.primaryButtonText}>Next</Text>
        <Ionicons name="arrow-forward" size={20} color="#fff" />
      </Pressable>
    </View>
  );
}

// Surfaces Step
function SurfacesStep({ values, setters, onNext, onBack }: any) {
  const { treatChildContactSurfaces, treatCrackCrevice, treatWholeRoom, treatWholeHome, treatClosets, isEnclosedUnoccupied } = values;
  const { setTreatChildContactSurfaces, setTreatCrackCrevice, setTreatWholeRoom, setTreatWholeHome, setTreatClosets, setIsEnclosedUnoccupied } = setters;

  const canProceed = !treatClosets || isEnclosedUnoccupied !== null;

  return (
    <View>
      <Pressable style={styles.backButton} onPress={onBack}>
        <Ionicons name="chevron-back" size={24} color="#cbd5e1" />
      </Pressable>

      <Text style={styles.stepTitle}>🎯 Surfaces to Treat</Text>
      <Text style={styles.stepSubtitle}>Labels specify exactly what’s allowed</Text>

      <View style={styles.modernCard}>
        <OptionRow icon="🛏️" label="Mattresses/Sofas/Upholstery" value={treatChildContactSurfaces} onChange={setTreatChildContactSurfaces} />
        <OptionRow icon="🔍" label="Cracks/Crevices/Voids" value={treatCrackCrevice} onChange={setTreatCrackCrevice} />
        <OptionRow icon="🏠" label="Whole Room (indoor space)" value={treatWholeRoom} onChange={setTreatWholeRoom} />
        <OptionRow icon="🏡" label="Whole Home (residential)" value={treatWholeHome} onChange={setTreatWholeHome} />
        <OptionRow icon="🚪" label="Closets/Wardrobes (pest strips)" value={treatClosets} onChange={setTreatClosets} />
        {treatClosets && (
          <View style={{ marginTop: 12, marginLeft: 8 }}>
            <Text style={styles.subQuestionText}>Is the space fully enclosed and unoccupied?</Text>
            <YesNoToggle value={isEnclosedUnoccupied} onChange={setIsEnclosedUnoccupied} />
          </View>
        )}
      </View>

      <Pressable style={[styles.primaryButton, !canProceed && styles.buttonDisabled]} onPress={onNext} disabled={!canProceed}>
        <Text style={styles.primaryButtonText}>See Results</Text>
        <Ionicons name="checkmark" size={20} color="#fff" />
      </Pressable>
    </View>
  );
}

// Results Step
function ResultsStep({ grouped, disabled, onBack, onRestart }: any) {
  return (
    <View>
      <Text style={styles.stepTitle}>📊 Your Results</Text>
      <Text style={styles.stepSubtitle}>Products matched to your situation</Text>

      <View style={styles.resultSummary}>
        <ResultCount count={grouped.allowed.length} label="Allowed" color="#10b981" />
        <ResultCount count={grouped.caution.length} label="Caution" color="#f59e0b" />
        <ResultCount count={grouped.hard.length} label="Blocked" color="#ef4444" />
      </View>

      {disabled ? (
        <View style={styles.errorBanner}>
          <Text style={styles.errorBannerText}>Cannot show results: people/pets removal requirement not met</Text>
        </View>
      ) : (
        <>
          <ResultGroup title="✅ Allowed" items={grouped.allowed} kind="allowed" />
          <ResultGroup title="⚠️ Use with Caution" items={grouped.caution} kind="caution" />
          <ResultGroup title="🚫 Hard Block" items={grouped.hard} kind="hard" />
          <Pressable style={[styles.primaryButton, { alignSelf: 'center', marginTop: 8 }]} onPress={onRestart}>
            <Text style={styles.primaryButtonText}>Start Over</Text>
          </Pressable>
        </>
      )}
    </View>
  );
}

function OptionRow({ icon, label, value, onChange }: any) {
  return (
    <Pressable style={styles.optionRow} onPress={() => onChange(!value)}>
      <View style={styles.optionLeft}>
        <Text style={styles.optionIcon}>{icon}</Text>
        <Text style={styles.optionLabel}>{label}</Text>
      </View>
      <View style={[styles.checkbox, value && styles.checkboxActive]}>
        {value && <Ionicons name="checkmark" size={16} color="#fff" />}
      </View>
    </Pressable>
  );
}

function YesNoToggle({ value, onChange }: { value: boolean | null; onChange: (v: boolean) => void }) {
  return (
    <View style={styles.toggleRow}>
      <Pressable style={[styles.toggleButton, value === true && styles.toggleActive]} onPress={() => onChange(true)}>
        <Text style={[styles.toggleText, value === true && styles.toggleTextActive]}>Yes</Text>
      </Pressable>
      <Pressable style={[styles.toggleButton, value === false && styles.toggleError]} onPress={() => onChange(false)}>
        <Text style={[styles.toggleText, value === false && styles.toggleTextError]}>No</Text>
      </Pressable>
    </View>
  );
}

function ResultCount({ count, label, color }: { count: number; label: string; color: string }) {
  return (
    <View style={styles.countCard}>
      <Text style={[styles.countNumber, { color }]}>{count}</Text>
      <Text style={styles.countLabel}>{label}</Text>
    </View>
  );
}

function ResultGroup({ title, items, kind }: { title: string; items: { p: Product; r: FinderResult }[]; kind: 'hard' | 'caution' | 'allowed' }) {
  if (items.length === 0) return null;

  const borderColor = kind === 'allowed' ? '#16a34a' : kind === 'caution' ? '#f59e0b' : '#ef4444';
  const bgColor = kind === 'allowed' ? 'rgba(22, 163, 74, 0.1)' : kind === 'caution' ? 'rgba(245, 158, 11, 0.1)' : 'rgba(239, 68, 68, 0.1)';

  return (
    <View style={[styles.resultGroup, { borderColor, backgroundColor: bgColor }]}>
      <Text style={styles.resultGroupTitle}>{title}</Text>
      {items.map(({ p, r }) => (
        <Link key={p.epaRegNo} href={{ pathname: '/product/[epaRegNo]', params: { epaRegNo: p.epaRegNo } } as any} asChild>
          <Pressable style={styles.resultItem}>
            <View style={{ flex: 1 }}>
              <Text style={styles.resultItemName}>{p.productName}</Text>
              {r.reasons.slice(0, 2).map((why, i) => (
                <Text key={i} style={styles.resultItemReason}>• {why}</Text>
              ))}
              {r.reasons.length > 2 && <Text style={styles.resultItemMore}>+{r.reasons.length - 2} more</Text>}
            </View>
            <Ionicons name="chevron-forward" size={20} color="#64748b" />
          </Pressable>
        </Link>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0a0f1e' },

  finderHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  finderTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#f1f5f9',
    letterSpacing: -0.5,
  },

  progressContainer: { paddingHorizontal: 16, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#1f2937' },
  progressRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 },
  stepText: { color: '#cbd5e1', fontWeight: '700', fontSize: 13 },
  progressBg: { height: 4, backgroundColor: '#1e293b', borderRadius: 4, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: '#10b981', borderRadius: 4 },
  restartBtn: {
    padding: 8,
    backgroundColor: 'rgba(59, 130, 246, 0.1)',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(59, 130, 246, 0.2)',
  },

  stepTitle: { fontSize: 20, fontWeight: '700', color: '#f1f5f9', marginBottom: 6 },
  stepSubtitle: { fontSize: 14, color: '#94a3b8', marginBottom: 16 },

  modernCard: {
    backgroundColor: '#1e293b',
    borderRadius: 14,
    padding: 16,
    marginBottom: 16,
  },
  requiredBorder: { borderWidth: 2, borderColor: '#dc2626' },
  cardEmoji: { fontSize: 32, marginBottom: 12 },
  cardTitle: { fontSize: 17, fontWeight: '700', color: '#f1f5f9', marginBottom: 12 },

  bulletList: { marginBottom: 16 },
  bulletItem: { flexDirection: 'row', marginBottom: 12, alignItems: 'flex-start' },
  bulletDot: { color: '#10b981', fontSize: 16, marginRight: 12, lineHeight: 22 },
  bulletText: { flex: 1, color: '#cbd5e1', fontSize: 15, lineHeight: 22 },

  primaryButton: {
    backgroundColor: '#10b981',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonText: { color: '#fff', fontSize: 15, fontWeight: '600', marginRight: 8 },
  buttonDisabled: { backgroundColor: '#334155' },
  backButton: { marginBottom: 12, alignSelf: 'flex-start' },
  linkButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 12 },
  linkButtonText: { color: '#10b981', fontSize: 15, fontWeight: '600', marginRight: 8 },
  textButton: { paddingVertical: 12, alignItems: 'center', marginTop: 8 },
  textButtonText: { color: '#60a5fa', fontSize: 15 },
  buttonRow: { flexDirection: 'row', gap: 12, marginBottom: 12 },

  infoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(59, 130, 246, 0.1)',
    borderColor: '#3b82f6',
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
  },
  infoBoxText: { flex: 1, color: '#93c5fd', fontSize: 14, lineHeight: 20 },
  warningBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(251, 191, 36, 0.1)',
    borderRadius: 8,
    padding: 12,
    marginTop: 12,
  },
  warningBannerText: { flex: 1, color: '#fbbf24', fontSize: 13, lineHeight: 18 },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    borderColor: '#ef4444',
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    marginTop: 12,
  },
  errorBannerText: { flex: 1, color: '#fca5a5', fontSize: 13, lineHeight: 18 },

  questionText: { fontSize: 17, color: '#e2e8f0', lineHeight: 24, marginBottom: 16, fontWeight: '500' },
  subQuestionText: { fontSize: 15, color: '#94a3b8', marginBottom: 12 },

  choiceRow: { flexDirection: 'row', gap: 10 },
  choiceCard: {
    flex: 1,
    backgroundColor: '#0f172a',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#334155',
  },
  choiceActive: { borderColor: '#10b981', backgroundColor: 'rgba(16, 185, 129, 0.1)' },
  choiceError: { borderColor: '#ef4444', backgroundColor: 'rgba(239, 68, 68, 0.1)' },
  choiceText: { color: '#94a3b8', fontSize: 15, fontWeight: '600', marginTop: 10 },
  choiceTextActive: { color: '#10b981' },
  choiceTextError: { color: '#ef4444' },

  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
  },
  optionLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  optionIcon: { fontSize: 20, marginRight: 10 },
  optionLabel: { color: '#e2e8f0', fontSize: 15 },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#475569',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxActive: { backgroundColor: '#10b981', borderColor: '#10b981' },

  divider: {
    height: 1,
    backgroundColor: '#475569',
    marginVertical: 12,
  },

  toggleRow: { flexDirection: 'row', gap: 12 },
  toggleButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: '#0f172a',
    borderWidth: 2,
    borderColor: '#334155',
    alignItems: 'center',
  },
  toggleActive: { borderColor: '#10b981', backgroundColor: 'rgba(16, 185, 129, 0.1)' },
  toggleError: { borderColor: '#ef4444', backgroundColor: 'rgba(239, 68, 68, 0.1)' },
  toggleText: { color: '#94a3b8', fontSize: 16, fontWeight: '600' },
  toggleTextActive: { color: '#10b981' },
  toggleTextError: { color: '#ef4444' },

  chip: { backgroundColor: '#1e293b', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 12, marginRight: 6, marginBottom: 6 },
  chipText: { color: '#94a3b8', fontWeight: '600', fontSize: 12 },

  resultSummary: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 16,
  },
  countCard: {
    flex: 1,
    backgroundColor: '#1e293b',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
  },
  countNumber: { fontSize: 24, fontWeight: '700', marginBottom: 2 },
  countLabel: { color: '#94a3b8', fontSize: 12 },
  resultGroup: {
    borderRadius: 12,
    borderWidth: 2,
    padding: 12,
    marginBottom: 12,
  },
  resultGroupTitle: { fontSize: 16, fontWeight: '700', color: '#f1f5f9', marginBottom: 10 },
  resultItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.05)',
  },
  resultItemName: { color: '#f1f5f9', fontSize: 15, fontWeight: '600', marginBottom: 3 },
  resultItemReason: { color: '#94a3b8', fontSize: 12, lineHeight: 16 },
  resultItemMore: { color: '#60a5fa', fontSize: 11, marginTop: 3 },
  incidentText: { color: '#fca5a5', fontSize: 12, marginTop: 6 },
  contactText: { color: '#93c5fd', fontSize: 12, marginTop: 4 },
  resultExtra: { paddingHorizontal: 16, paddingBottom: 12 },
  detailsBtn: { alignSelf: 'flex-start', marginTop: 8, paddingVertical: 6, paddingHorizontal: 10, borderRadius: 8, borderWidth: 1, borderColor: '#3b82f6' },
  detailsBtnText: { color: '#60a5fa', fontWeight: '700' },
});
