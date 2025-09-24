'use client';

import { ReactNode, useState } from 'react';
import NavbarePage from '../components/navbarePage';
import Sidebar from '../components/sidebare';

interface OperateurLayoutProps {
  children: ReactNode;
}

export default function OperateurLayout({ children }: OperateurLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <Sidebar 
        userRole="OPERATOR" 
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />
      
      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Navbar */}
        <NavbarePage onMenuClick={() => setSidebarOpen(true)} />
        
        {/* Page content */}
        <main className="flex-1 overflow-x-hidden overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
