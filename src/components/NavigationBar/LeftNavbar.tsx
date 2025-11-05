// components/LeftNavbar.tsx
'use client'

import { useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { 
  FaTachometerAlt, 
  FaExchangeAlt, 
  FaBuilding,
  FaChevronLeft,
  FaChevronRight,
  FaList,
  FaPlus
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
      path: '/dashboard'
    },
    { 
      id: 'all-transactions', 
      name: 'Semua Transaksi', 
      icon: FaList, 
      path: '/dashboard/transactions'
    },
    { 
      id: 'organization', 
      name: 'Organization', 
      icon: FaBuilding, 
      path: '/dashboard/organization'
    },
  ]

  const handleMenuClick = (item: typeof menuItems[0]) => {
    if (item.path) {
      router.push(item.path)
    }
  }

  const isActive = (path?: string) => {
    return pathname === path
  }

  return (
    <div className={`
      bg-gradient-to-b from-white to-blue-50/30 shadow-lg border-r border-blue-100 transition-all duration-300
      ${isCollapsed ? 'w-16' : 'w-64'}
      hidden md:flex flex-col
    `}>
      {/* Header dengan Logo dan Toggle */}
      <div className="flex items-center justify-between p-4 border-b border-blue-100 bg-white/80 backdrop-blur-sm">
        {!isCollapsed && (
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-blue-800 rounded-lg flex items-center justify-center">
              <FaExchangeAlt className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-lg bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent">
              FinApp
            </span>
          </div>
        )}
        <button
          onClick={onToggle}
          className="p-2 rounded-xl bg-white border border-blue-200 shadow-sm hover:shadow-md hover:bg-blue-50 text-blue-700 transition-all duration-200"
        >
          {isCollapsed ? <FaChevronRight className="w-3 h-3" /> : <FaChevronLeft className="w-3 h-3" />}
        </button>
      </div>

      {/* Buat Transaksi Button - Paling Atas */}
      <div className="p-4 border-b border-blue-100 bg-white/50">
        <button
          onClick={onOpenTransactionModal}
          className={`
            w-full transition-all duration-300 font-semibold
            ${isCollapsed 
              ? 'aspect-square flex items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white shadow-lg shadow-blue-500/25 hover:shadow-xl hover:shadow-blue-500/30' 
              : 'flex items-center justify-center space-x-3 px-4 py-4 rounded-xl bg-gradient-to-br from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white shadow-lg shadow-blue-500/25 hover:shadow-xl hover:shadow-blue-500/30'
            }
          `}
        >
          {isCollapsed ? (
            <FaPlus className="w-5 h-5 text-white" />
          ) : (
            <>
              <FaPlus className="w-5 h-5 text-white" />
              <span>Buat Transaksi</span>
            </>
          )}
        </button>
      </div>

      {/* Menu Items */}
      <nav className="flex-1 p-4 space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon
          const active = isActive(item.path)

          return (
            <button
              key={item.id}
              onClick={() => handleMenuClick(item)}
              className={`
                w-full flex items-center space-x-3 px-3 py-3 rounded-xl transition-all duration-200 font-medium group relative overflow-hidden
                ${active
                  ? 'bg-blue-100 text-blue-800 border border-blue-200 shadow-sm'
                  : 'text-gray-600 hover:bg-white hover:text-blue-700 hover:shadow-md hover:border hover:border-blue-100'
                }
                ${isCollapsed ? 'justify-center' : ''}
              `}
            >
              {/* Active Indicator */}
              {active && (
                <div className="absolute left-0 top-1/2 transform -translate-y-1/2 w-1 h-6 bg-blue-600 rounded-r-full" />
              )}
              
              <Icon className={`
                w-5 h-5 transition-colors duration-200
                ${active ? 'text-blue-700' : 'text-gray-500 group-hover:text-blue-600'}
              `} />
              
              {!isCollapsed && (
                <span className="transition-all duration-200">{item.name}</span>
              )}

              {/* Hover effect */}
              <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
            </button>
          )
        })}
      </nav>

      {/* Footer dengan User Info (opsional) */}
      {!isCollapsed && (
        <div className="p-4 border-t border-blue-100 bg-white/50 mt-auto">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-gradient-to-br from-gray-400 to-gray-600 rounded-full flex items-center justify-center">
              <span className="text-white text-sm font-bold">U</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">User Name</p>
              <p className="text-xs text-gray-500 truncate">user@example.com</p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}