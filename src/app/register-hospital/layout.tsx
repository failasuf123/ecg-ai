'use client'

import { useState } from 'react'
import Header from '@/components/NavigationBar/Header'
import LeftNavbar from '@/components/NavigationBar/LeftNavbar'
import FooterNavbar from '@/components/NavigationBar/FooterNavbar'

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [isNavbarCollapsed, setIsNavbarCollapsed] = useState(false)

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="flex">
        <LeftNavbar 
          isCollapsed={isNavbarCollapsed} 
          onToggle={() => setIsNavbarCollapsed(!isNavbarCollapsed)} 
        />
        
        <main className={`
          flex-1 min-h-screen transition-all duration-300
          ${isNavbarCollapsed ? 'md:ml-16' : 'md:ml-64'}
          pb-16 md:pb-0
        `}>
          {children}
        </main>
      </div>

      <FooterNavbar />
    </div>
  )
}