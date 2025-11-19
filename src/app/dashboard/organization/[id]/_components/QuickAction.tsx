'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { 
  MdEditDocument, 
  MdManageAccounts, 
  MdFactCheck, 
  MdReceiptLong,
  MdLock
} from 'react-icons/md'
import VerificationModal from './VerificationModal'

interface QuickActionsProps {
  hospitalId: string
  isInactive: boolean
  userRole: string
}

export default function QuickActions({ hospitalId, isInactive, userRole }: QuickActionsProps) {
  const router = useRouter()
  const [showModal, setShowModal] = useState(false)

  // Definisi Menu
  const actions = [
    {
      label: 'Edit Organisasi',
      icon: MdEditDocument,
      path: `/dashboard/access/edit-organization?id=${hospitalId}`,
      adminOnly: true,
      color: 'text-blue-600',
      bg: 'bg-blue-50 hover:bg-blue-100'
    },
    {
      label: 'Manage Members',
      icon: MdManageAccounts,
      path: `/dashboard/access/manage-members?id=${hospitalId}`,
      adminOnly: true,
      color: 'text-indigo-600',
      bg: 'bg-indigo-50 hover:bg-indigo-100'
    },
    {
      label: 'Validation',
      icon: MdFactCheck,
      path: `/dashboard/validation-ai?id=${hospitalId}`,
      adminOnly: false,
      color: 'text-teal-600',
      bg: 'bg-teal-50 hover:bg-teal-100'
    },
    {
      label: 'Transaksi',
      icon: MdReceiptLong,
      path: `/dashboard/organization-transaction?id=${hospitalId}`,
      adminOnly: false,
      color: 'text-orange-600',
      bg: 'bg-orange-50 hover:bg-orange-100'
    }
  ]

  // Filter menu berdasarkan role
  const visibleActions = actions.filter(action => {
    if (action.adminOnly && userRole !== 'admin_rs') return false
    return true
  })

  const handleActionClick = (path: string) => {
    if (isInactive) {
      setShowModal(true)
    } else {
      router.push(path)
    }
  }

  return (
    <>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 mb-2">
        {visibleActions.map((action, idx) => (
          <button
            key={idx}
            onClick={() => handleActionClick(action.path)}
            className={`
              relative group flex flex-col items-center justify-center p-4 rounded-xl border border-transparent transition-all duration-200
              ${action.bg}
              ${isInactive ? 'opacity-75 cursor-not-allowed' : 'cursor-pointer'}
            `}
          >
            {/* Icon Container */}
            <div className={`p-2 rounded-full bg-white shadow-sm mb-3 ${action.color}`}>
              <action.icon size={24} />
            </div>
            
            {/* Label */}
            <span className={`text-sm font-semibold text-gray-800 text-center`}>
              {action.label}
            </span>

            {/* Lock Icon for Inactive State */}
            {isInactive && (
              <div className="absolute top-2 right-2 text-gray-400">
                <MdLock size={16} />
              </div>
            )}
          </button>
        ))}
      </div>

      {/* Modal Warning jika Inactive */}
      <VerificationModal 
        isOpen={showModal} 
        onClose={() => setShowModal(false)} 
      />
    </>
  )
}