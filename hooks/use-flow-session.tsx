import React from 'react';

type Signs = {
  stains: boolean;
  excrement: boolean;
  eggs: boolean;
  live: boolean;
};

type FlowSessionState = {
  signs: Signs;
  room: string;
  notes: string;
  interLoc: string;
  interCount: string; // keep as string for TextInput binding
};

type FlowSessionContext = {
  state: FlowSessionState;
  setSigns: (patch: Partial<Signs>) => void;
  setRoom: (v: string) => void;
  setNotes: (v: string) => void;
  setInterLoc: (v: string) => void;
  setInterCount: (v: string) => void;
  reset: () => void;
  getScore: () => number;
};

const defaultState: FlowSessionState = {
  signs: { stains: false, excrement: false, eggs: false, live: false },
  room: 'Bedroom',
  notes: '',
  interLoc: 'Bed legs',
  interCount: '0',
};

const Ctx = React.createContext<FlowSessionContext | undefined>(undefined);

export function FlowSessionProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = React.useState<FlowSessionState>(defaultState);

  const setSigns = (patch: Partial<Signs>) =>
    setState((s) => ({ ...s, signs: { ...s.signs, ...patch } }));
  const setRoom = (v: string) => setState((s) => ({ ...s, room: v }));
  const setNotes = (v: string) => setState((s) => ({ ...s, notes: v }));
  const setInterLoc = (v: string) => setState((s) => ({ ...s, interLoc: v }));
  const setInterCount = (v: string) => setState((s) => ({ ...s, interCount: v }));
  const reset = () => setState(defaultState);
  const getScore = () => Object.values(state.signs).filter(Boolean).length;

  const value = React.useMemo(
    () => ({ state, setSigns, setRoom, setNotes, setInterLoc, setInterCount, reset, getScore }),
    [state]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useFlowSession(): FlowSessionContext {
  const ctx = React.useContext(Ctx);
  if (!ctx) throw new Error('useFlowSession must be used within FlowSessionProvider');
  return ctx;
}

