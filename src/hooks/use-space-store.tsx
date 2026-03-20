"use client";
import { createContext, useContext, useState, ReactNode } from "react";
import type { Space } from "@/db/schema";

interface SpaceStore {
  currentSpace: Space | null;
  setCurrentSpace: (s: Space | null) => void;
}

const SpaceCtx = createContext<SpaceStore>({
  currentSpace: null,
  setCurrentSpace: () => {},
});

export function SpaceProvider({ children }: { children: ReactNode }) {
  const [currentSpace, setCurrentSpace] = useState<Space | null>(null);
  return (
    <SpaceCtx.Provider value={{ currentSpace, setCurrentSpace }}>
      {children}
    </SpaceCtx.Provider>
  );
}

export function useSpaceStore() {
  return useContext(SpaceCtx);
}
