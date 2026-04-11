'use client';

import { usePathname } from 'next/navigation';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import { useLayout } from '@/context/LayoutContext';

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { sidebarWidth } = useLayout();
  const isLanding = pathname === '/' || pathname === '/auth';

  if (isLanding) {
    return <>{children}</>;
  }

  return (
    <div className="app-shell relative">
      {/* Translucent overlay to dim the active 3D background behind content */}
      <div className="fixed inset-0 bg-slate-950/45 backdrop-blur-[2px] pointer-events-none z-0" />
      
      <div className="relative z-10 flex w-full h-full">
        <Sidebar />
        <div
        className="app-main"
        style={{
          marginLeft: sidebarWidth,
          transition: 'margin-left 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        }}
      >
        <Navbar />
          <main className="app-content relative z-10">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
