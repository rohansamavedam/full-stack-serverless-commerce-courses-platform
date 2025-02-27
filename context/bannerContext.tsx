// BannerContext.tsx
import { createContext, useContext, useState, ReactNode } from 'react';

type BannerContextType = {
  isBannerVisible: boolean;
  setBannerVisible: (visible: boolean) => void;
};

const BannerContext = createContext<BannerContextType | undefined>(undefined);

export function BannerProvider({ children }: { children: ReactNode }) {
  const [isBannerVisible, setBannerVisible] = useState(true);

  return (
    <BannerContext.Provider value={{ isBannerVisible, setBannerVisible }}>
      {children}
    </BannerContext.Provider>
  );
}

export function useBanner() {
  const context = useContext(BannerContext);
  if (!context) {
    throw new Error("useBanner must be used within a BannerProvider");
  }
  return context;
}
