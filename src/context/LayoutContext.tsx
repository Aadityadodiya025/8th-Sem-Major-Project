'use client';

import { createContext, useContext, useState, ReactNode } from 'react';

interface LayoutContextType {
  collapsed: boolean;
  setCollapsed: (v: boolean) => void;
  sidebarWidth: string;
}

const LayoutContext = createContext<LayoutContextType>({
  collapsed: false,
  setCollapsed: () => {},
  sidebarWidth: '260px',
});

export function LayoutProvider({ children }: { children: ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const sidebarWidth = collapsed ? '78px' : '260px';

  return (
    <LayoutContext.Provider value={{ collapsed, setCollapsed, sidebarWidth }}>
      <div
        className="w-full min-h-screen"
        style={{ '--sidebar-w': sidebarWidth } as React.CSSProperties}
      >
        {children}
      </div>
    </LayoutContext.Provider>
  );
}

export function useLayout() {
  return useContext(LayoutContext);
}
