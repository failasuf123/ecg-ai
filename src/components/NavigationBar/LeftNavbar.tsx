// components/LeftNavbar.tsx
'use client'

import { useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { 
  FaTachometerAlt, 
  FaExchangeAlt, 
  FaBuilding,
  FaChevronLeft,
  FaChevronRight
} from 'react-icons/fa'

interface LeftNavbarProps {
  isCollapsed: boolean
  onToggle: () => void
  onOpenTransactionModal: () => void
}

export default function LeftNavbar({ 
  isCollapsed, 
  onToggle, 
  onOpenTransactionModal 
}: LeftNavbarProps) {
  const router = useRouter()
  const pathname = usePathname()

  const menuItems = [
    { 
      id: 'dashboard', 
      name: 'Dashboard', 
      icon: FaTachometerAlt, 
      path: '/dashboard',
      type: 'link' as const
    },
    { 
      id: 'transaksi', 
      name: 'Buat Transaksi', 
      icon: FaExchangeAlt, 
      type: 'modal' as const
    },
    { 
      id: 'organization', 
      name: 'Organization', 
      icon: FaBuilding, 
      path: '/dashboard/organization',
      type: 'link' as const
    },
  ]

  const handleMenuClick = (item: typeof menuItems[0]) => {
    if (item.type === 'link' && item.path) {
      router.push(item.path)
    } else if (item.type === 'modal') {
      onOpenTransactionModal()
    }
  }

  const isActive = (path?: string) => {
    return pathname === path
  }

  return (
    <div className={`
      bg-white shadow-sm border-r border-blue-200 transition-all duration-300
      ${isCollapsed ? 'w-16' : 'w-64'}
      hidden md:flex flex-col
    `}>
      {/* Toggle Button */}
      <div className="flex justify-end p-4 border-b border-blue-100">
        <button
          onClick={onToggle}
          className="p-1 rounded-lg hover:bg-blue-50 text-blue-800 transition-colors duration-200"
        >
          {isCollapsed ? <FaChevronRight className="w-4 h-4" /> : <FaChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      {/* Menu Items */}
      <nav className="flex-1 p-4 space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon
          const isTransaksi = item.id === 'transaksi'
          const active = item.type === 'link' ? isActive(item.path) : false

          return (
            <button
              key={item.id}
              onClick={() => handleMenuClick(item)}
              className={`
                w-full flex items-center space-x-3 px-3 py-3 rounded-xl transition-all duration-200 font-medium
                ${isTransaksi 
                  ? 'bg-blue-800 text-white hover:bg-blue-900 shadow-lg shadow-blue-800/25' 
                  : active
                    ? 'bg-blue-100 text-blue-800 border border-blue-200'
                    : 'text-gray-700 hover:bg-blue-50 hover:text-blue-800'
                }
                ${isCollapsed ? 'justify-center' : ''}
              `}
            >
              <Icon className={`w-5 h-5 ${isTransaksi ? 'text-white' : ''}`} />
              {!isCollapsed && <span>{item.name}</span>}
            </button>
          )
        })}
      </nav>
    </div>
  )
}