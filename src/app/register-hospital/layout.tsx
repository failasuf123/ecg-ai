// app/dashboard/layout.tsx
'use client'

import { useState } from 'react'
import LeftNavbar from '@/components/NavigationBar/LeftNavbar'
import FooterNavbar from '@/components/NavigationBar/FooterNavbar'
import TransactionModal from '@/components/NavigationBar/TransactionModal'
import Header from '@/components/NavigationBar/Header'

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [isLeftNavbarCollapsed, setIsLeftNavbarCollapsed] = useState(false)
  const [isTransactionModalOpen, setIsTransactionModalOpen] = useState(false)

  const handleToggleLeftNavbar = () => {
    setIsLeftNavbarCollapsed(prev => !prev)
  }

  const handleOpenTransactionModal = () => {
    setIsTransactionModalOpen(true)
  }

  const handleCloseTransactionModal = () => {
    setIsTransactionModalOpen(false)
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <LeftNavbar 
        isCollapsed={isLeftNavbarCollapsed}
        onToggle={handleToggleLeftNavbar}
        onOpenTransactionModal={handleOpenTransactionModal}
      />
      
      <main className={`flex-1 transition-all duration-300 ${
        isLeftNavbarCollapsed ? 'md:ml-5' : 'md:ml-2'
      }`}>
        <Header/>
        <div className="p-1 md:p-6 pb-20 md:pb-6">
          {children}
        </div>
      </main>

      <FooterNavbar onOpenTransactionModal={handleOpenTransactionModal} />
      
      <TransactionModal 
        isOpen={isTransactionModalOpen}
        onClose={handleCloseTransactionModal}
      />
    </div>
  )
}