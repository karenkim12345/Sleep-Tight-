import React, { createContext, useContext, useState } from 'react';

type Signs = {
  stains: boolean;
  excrement: boolean;
  eggs: boolean;
  live: boolean;
};

type Preparation = {
  clutter: boolean;
  wash: boolean;
  encasements: boolean;
  vacuum: boolean;
};

type ActionPlanState = {
  // Step 1: Signs
  signs: Signs;

  // Step 2: Prepare
  preparation: Preparation;

  // Step 3: Document
  room: string;
  notes: string;

  // Step 4: Monitor
  interceptorLocation: string;
  interceptorCount: string;

  // Step 5: Treat (tracked, no state needed)
  // Step 6: Follow-up
  reminderDays: number;
};

type ActionPlanContextType = {
  state: ActionPlanState;
  setSigns: (signs: Partial<Signs>) => void;
  setPreparation: (prep: Partial<Preparation>) => void;
  setRoom: (room: string) => void;
  setNotes: (notes: string) => void;
  setInterceptorLocation: (loc: string) => void;
  setInterceptorCount: (count: string) => void;
  setReminderDays: (days: number) => void;
  getSignsCount: () => number;
  getPreparationCount: () => number;
  getRiskLevel: () => 'Low' | 'Moderate' | 'High';
  reset: () => void;
};

const initialState: ActionPlanState = {
  signs: { stains: false, excrement: false, eggs: false, live: false },
  preparation: { clutter: false, wash: false, encasements: false, vacuum: false },
  room: '',
  notes: '',
  interceptorLocation: '',
  interceptorCount: '',
  reminderDays: 7,
};

const ActionPlanContext = createContext<ActionPlanContextType | null>(null);

export function ActionPlanProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<ActionPlanState>(initialState);

  const setSigns = (signs: Partial<Signs>) => {
    setState((prev) => ({ ...prev, signs: { ...prev.signs, ...signs } }));
  };

  const setPreparation = (prep: Partial<Preparation>) => {
    setState((prev) => ({ ...prev, preparation: { ...prev.preparation, ...prep } }));
  };

  const setRoom = (room: string) => setState((prev) => ({ ...prev, room }));
  const setNotes = (notes: string) => setState((prev) => ({ ...prev, notes }));
  const setInterceptorLocation = (loc: string) => setState((prev) => ({ ...prev, interceptorLocation: loc }));
  const setInterceptorCount = (count: string) => setState((prev) => ({ ...prev, interceptorCount: count }));
  const setReminderDays = (days: number) => setState((prev) => ({ ...prev, reminderDays: days }));

  const getSignsCount = () => Object.values(state.signs).filter(Boolean).length;
  const getPreparationCount = () => Object.values(state.preparation).filter(Boolean).length;

  const getRiskLevel = (): 'Low' | 'Moderate' | 'High' => {
    const count = getSignsCount();
    if (count >= 3) return 'High';
    if (count >= 1) return 'Moderate';
    return 'Low';
  };

  const reset = () => setState(initialState);

  return (
    <ActionPlanContext.Provider
      value={{
        state,
        setSigns,
        setPreparation,
        setRoom,
        setNotes,
        setInterceptorLocation,
        setInterceptorCount,
        setReminderDays,
        getSignsCount,
        getPreparationCount,
        getRiskLevel,
        reset,
      }}
    >
      {children}
    </ActionPlanContext.Provider>
  );
}

export function useActionPlan() {
  const context = useContext(ActionPlanContext);
  if (!context) {
    throw new Error('useActionPlan must be used within ActionPlanProvider');
  }
  return context;
}
