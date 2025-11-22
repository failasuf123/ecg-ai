import { PendingInvitation  } from '@/types/Invitation'
import { motion } from 'framer-motion'
import { JSX } from 'react'
import { FaExclamationTriangle, FaCalendarDay, FaUser, FaClock, FaArrowRight } from 'react-icons/fa'


interface PendingInvitationsListProps {
  invitations: PendingInvitation []
  loading: boolean
  error: string | null
  onInvitationClick: (invitation: PendingInvitation ) => void
  onRetry: () => void
  getRoleIcon: (role: string) => JSX.Element
  calculateDaysUntilExpiry: (expiresAt: string) => number
}

export function PendingInvitationsList({
  invitations,
  loading,
  error,
  onInvitationClick,
  onRetry,
  getRoleIcon,
  calculateDaysUntilExpiry
}: PendingInvitationsListProps) {
  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full"
        />
      </div>
    )
  }

  if (error) {
    return (
      <div className="p-6 text-center">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
          <p className="text-red-700 text-sm">{error}</p>
        </div>
        <button
          onClick={onRetry}
          className="text-blue-600 hover:text-blue-700 text-sm font-medium"
        >
          Coba Lagi
        </button>
      </div>
    )
  }

  if (invitations.length === 0) {
    return (
      <div className="p-6 text-center">
        <FaCalendarDay className="mx-auto w-12 h-12 text-gray-400 mb-3" />
        <h3 className="text-lg font-medium text-gray-900 mb-1">
          Tidak ada undangan
        </h3>
        <p className="text-gray-500 text-sm">
          Semua undangan yang diterima akan muncul di sini
        </p>
      </div>
    )
  }

  const getDaysUntilExpiryBadge = (days: number) => {
    if (days === 0) {
      return (
        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800 border border-red-200">
          <FaExclamationTriangle className="w-3 h-3 mr-1" />
          Kadaluarsa hari ini
        </span>
      )
    }
    if (days <= 3) {
      return (
        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-orange-100 text-orange-800 border border-orange-200">
          <FaExclamationTriangle className="w-3 h-3 mr-1" />
          {days} hari lagi
        </span>
      )
    }
    return (
      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 border border-blue-200">
        <FaClock className="w-3 h-3 mr-1" />
        {days} hari lagi
      </span>
    )
  }

  return (
    <div className="p-4 space-y-3">
      {invitations.map((invitation, index) => {
        const daysUntilExpiry = calculateDaysUntilExpiry(invitation.expires_at)
        
        return (
          <motion.div
            key={invitation.id_invitation}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            onClick={() => onInvitationClick(invitation)}
            className="bg-gray-50 rounded-lg p-4 border border-gray-200 hover:border-blue-300 hover:shadow-md transition-all cursor-pointer"
          >
            <div className="flex items-start space-x-3">
              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                <FaCalendarDay className="w-5 h-5 text-blue-600" />
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-semibold text-gray-900 text-sm truncate">
                    {invitation.hospital_name}
                  </h4>
                  {getDaysUntilExpiryBadge(daysUntilExpiry)}
                </div>
                
                <div className="space-y-1 text-xs text-gray-600">
                  <div className="flex items-center space-x-2">
                    {getRoleIcon(invitation.role)}
                    <span className="capitalize">{invitation.role}</span>
                  </div>
                  
                  <div className="flex items-center space-x-1">
                    <FaUser className="w-3 h-3 text-gray-400" />
                    <span>Diundang oleh: {invitation.invited_by_name}</span>
                  </div>

                  <div className="flex items-center space-x-1">
                    <FaCalendarDay className="w-3 h-3 text-gray-400" />
                    <span>Kadaluarsa: {new Date(invitation.expires_at).toLocaleDateString('id-ID')}</span>
                  </div>
                </div>
              </div>

              <div className="flex-shrink-0 flex items-center">
                <motion.div
                  whileHover={{ scale: 1.1 }}
                  className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center"
                >
                  <FaArrowRight className="w-3 h-3 text-white" />
                </motion.div>
              </div>
            </div>
          </motion.div>
        )
      })}
    </div>
  )
}