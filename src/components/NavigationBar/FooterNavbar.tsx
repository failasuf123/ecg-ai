// components/FooterNavbar.tsx
'use client'

import { useRouter, usePathname } from 'next/navigation'
import { 
  FaBuilding 
} from 'react-icons/fa'

import { MdSpaceDashboard } from "react-icons/md";


import { BsFillHeartPulseFill } from "react-icons/bs";


interface FooterNavbarProps {
  onOpenTransactionModal: () => void
}

export default function FooterNavbar({ onOpenTransactionModal }: FooterNavbarProps) {
  const router = useRouter()
  const pathname = usePathname()

  const menuItems = [
    { 
      id: 'dashboard', 
      name: 'Dashboard', 
      icon: MdSpaceDashboard, 
      path: '/dashboard',
      type: 'link' as const
    },
    { 
      id: 'transaksi', 
      name: 'Transaksi', 
      icon: BsFillHeartPulseFill, 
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
    <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-blue-200 shadow-lg z-40">
      <div className="flex justify-around items-center">
        {menuItems.map((item) => {
          const Icon = item.icon
          const isTransaksi = item.id === 'transaksi'
          const active = item.type === 'link' ? isActive(item.path) : false

          return (
            <button
              key={item.id}
              onClick={() => handleMenuClick(item)}
              className={`
                relative flex flex-col items-center py-3 px-4 transition-all duration-200 flex-1
                ${active ? 'text-blue-800' : 'text-gray-600'}
              `}
            >
              {/* Special indicator for Transaksi */}
              {isTransaksi && (
                <div className="absolute -top-2 w-12 h-12 bg-blue-800 rounded-full flex items-center justify-center shadow-lg shadow-blue-800/25">
                  <Icon className="w-6 h-6 text-white" />
                </div>
              )}

              {/* Regular menu items */}
              {!isTransaksi && (
                <>
                  <Icon className={`w-6 h-6 ${active ? 'text-blue-800' : 'text-gray-500'}`} />
                  <span className={`text-xs mt-1 ${active ? 'text-blue-800 font-medium' : 'text-gray-600'}`}>
                    {item.name}
                  </span>
                </>
              )}

              {/* Transaksi label positioning */}
              {isTransaksi && (
                <span className="text-xs mt-8 text-blue-800 font-medium">
                  {item.name}
                </span>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}