'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  FaEnvelope, 
  FaTimes, 
  FaUser,
  FaUserShield,
  FaUserMd,
  FaUserNurse
} from 'react-icons/fa'
import { usePendingInvitation } from '@/hooks/usePendingInvitation'
import { AcceptInvitationForm } from './AcceptInvitationForm'
import { PendingInvitationsList } from './PendingInvitationList'
import { PendingInvitation } from '@/types/Invitation'



export default function InvitationButtonWithModal() {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedInvitation, setSelectedInvitation] =  useState<PendingInvitation  | null>(null)
  const [invitationCode, setInvitationCode] = useState('')
  
  const { 
    pendingInvitations, 
    loading, 
    error, 
    acceptInvitation,
    refetch 
  } = usePendingInvitation()

  const handleAcceptInvitation = async () => {
    if (!invitationCode.trim()) {
      alert('Harap masukkan kode undangan')
      return
    }

    const result = await acceptInvitation({ invitation_code: invitationCode })
    if (result.success) {
      // Reset state
      setSelectedInvitation(null)
      setInvitationCode('')
      setIsModalOpen(false)
      // Bisa tambahkan toast notification di sini
    } else {
      alert(`Gagal menerima undangan: ${result.error}`)
    }
  }

  const handleInvitationClick = (invitation: PendingInvitation ) => {
    setSelectedInvitation(invitation)
    setInvitationCode('') // Reset kode setiap kali pilih undangan baru
  }

  const handleCloseForm = () => {
    setSelectedInvitation(null)
    setInvitationCode('')
  }

  const getRoleIcon = (role: string) => {
    const roleIcons = {
      dokter: <FaUserMd className="w-4 h-4 text-blue-600" />,
      perawat: <FaUserNurse className="w-4 h-4 text-green-600" />,
      admin_rs: <FaUserShield className="w-4 h-4 text-purple-600" />
    }
    return roleIcons[role as keyof typeof roleIcons] || <FaUser className="w-4 h-4 text-gray-600" />
  }

  const calculateDaysUntilExpiry = (expiresAt: string): number => {
    const now = new Date()
    const expiryDate = new Date(expiresAt)
    const diffTime = expiryDate.getTime() - now.getTime()
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    return diffDays > 0 ? diffDays : 0
  }

  const pendingCount = pendingInvitations.length

  return (
    <>
      {/* Invitation Button */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsModalOpen(true)}
        className="relative bg-blue-600 hover:bg-blue-700 text-white px-4 py-3 rounded-lg shadow-lg flex items-center space-x-2 transition-colors cursor-pointer"
      >
        <FaEnvelope className="w-5 h-5" />
        <span>Undangan</span>
        
        {pendingCount > 0 && (
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full h-6 w-6 flex items-center justify-center font-bold"
          >
            {pendingCount}
          </motion.span>
        )}
      </motion.button>

      {/* Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50  z-50 flex items-center justify-center p-4"
            onClick={() => setIsModalOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              transition={{ type: "spring", damping: 25 }}
              className="bg-white rounded-2xl w-full max-w-md max-h-[90vh] overflow-hidden shadow-xl"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="flex items-center justify-between p-6 border-b">
                <h2 className="text-xl font-bold text-gray-900">
                  {selectedInvitation ? 'Terima Undangan' : 'Undangan Saya'}
                </h2>
                <button
                  onClick={() => {
                    setIsModalOpen(false)
                    handleCloseForm()
                  }}
                  className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                >
                  <FaTimes className="w-5 h-5 text-gray-500" />
                </button>
              </div>

              {/* Content */}
              <div className="max-h-96 overflow-y-auto">
                {selectedInvitation ? (
                  <AcceptInvitationForm
                    invitation={selectedInvitation}
                    invitationCode={invitationCode}
                    setInvitationCode={setInvitationCode}
                    onAccept={handleAcceptInvitation}
                    onBack={handleCloseForm}
                    daysUntilExpiry={calculateDaysUntilExpiry(selectedInvitation.expires_at)}
                    getRoleIcon={getRoleIcon}
                  />
                ) : (
                  <PendingInvitationsList
                    invitations={pendingInvitations}
                    loading={loading}
                    error={error}
                    onInvitationClick={handleInvitationClick}
                    onRetry={refetch}
                    getRoleIcon={getRoleIcon}
                    calculateDaysUntilExpiry={calculateDaysUntilExpiry}
                  />
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}