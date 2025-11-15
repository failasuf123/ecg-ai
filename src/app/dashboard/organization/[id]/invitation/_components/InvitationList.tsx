'use client'

import { useState } from 'react'
import { useHospitalInvitation } from '@/hooks/useHospitalInvitation'
import { calculateDaysUntilExpiry, formatDate } from '@/lib/date-utils'
import { 
  FaUser, 
  FaClock, 
  FaCheck, 
  FaTimes, 
  FaCopy,
  FaExclamationTriangle,
  FaCalendarDay,
  FaEnvelope,
  FaUserShield,
  FaUserMd,
  FaUserNurse
} from 'react-icons/fa'

interface InvitationListProps {
  hospitalId: string
}

export default function InvitationList({ hospitalId }: InvitationListProps) {
  const { invitations, loading, error, revokeInvitation, refetch } = useHospitalInvitation(hospitalId)
  const [copiedCode, setCopiedCode] = useState<string | null>(null)

  const handleRevoke = async (invitationId: string, email: string) => {
    if (!confirm(`Apakah Anda yakin ingin mencabut undangan untuk ${email}?`)) {
      return
    }

    const result = await revokeInvitation(invitationId)
    if (!result.success) {
      alert(`Gagal mencabut undangan: ${result.error}`)
    }
  }

  const copyToClipboard = async (text: string, invitationId: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedCode(invitationId)
      setTimeout(() => setCopiedCode(null), 2000)
    } catch (err) {
      console.error('Failed to copy text: ', err)
    }
  }

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      pending: { 
        color: 'bg-yellow-100 text-yellow-800 border-yellow-200', 
        label: 'Menunggu',
        icon: <FaClock className="w-3 h-3 mr-1" />
      },
      accepted: { 
        color: 'bg-green-100 text-green-800 border-green-200', 
        label: 'Diterima',
        icon: <FaCheck className="w-3 h-3 mr-1" />
      },
      expired: { 
        color: 'bg-red-100 text-red-800 border-red-200', 
        label: 'Kadaluarsa',
        icon: <FaTimes className="w-3 h-3 mr-1" />
      }
    }

    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.pending

    return (
      <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${config.color}`}>
        {config.icon}
        {config.label}
      </span>
    )
  }

  const getRoleIcon = (role: string) => {
    const roleIcons = {
      dokter: <FaUserMd className="w-4 h-4 text-blue-600" />,
      perawat: <FaUserNurse className="w-4 h-4 text-green-600" />,
      admin_rs: <FaUserShield className="w-4 h-4 text-purple-600" />
    }
    return roleIcons[role as keyof typeof roleIcons] || <FaUser className="w-4 h-4 text-gray-600" />
  }

  const getDaysUntilExpiryBadge = (days: number) => {
    if (days === 0) {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800 border border-red-200">
          <FaExclamationTriangle className="w-3 h-3 mr-1" />
          Hari ini
        </span>
      )
    }
    if (days <= 3) {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-orange-100 text-orange-800 border border-orange-200">
          <FaExclamationTriangle className="w-3 h-3 mr-1" />
          {days} hari
        </span>
      )
    }
    return (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 border border-blue-200">
        <FaCalendarDay className="w-3 h-3 mr-1" />
        {days} hari
      </span>
    )
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6">
        <div className="flex items-start">
          <FaTimes className="h-5 w-5 text-red-400 mt-0.5 flex-shrink-0" />
          <div className="ml-3">
            <h3 className="text-sm font-medium text-red-800">Error</h3>
            <p className="text-sm text-red-700 mt-1">{error}</p>
            <button
              onClick={() => refetch()}
              className="mt-2 text-sm text-red-800 hover:text-red-900 underline flex items-center"
            >
              Coba lagi
            </button>
          </div>
        </div>
      </div>
    )
  }

  if (invitations.length === 0) {
    return (
      <div className="text-center py-12">
        <FaEnvelope className="mx-auto h-12 w-12 text-gray-400 mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">Tidak ada undangan</h3>
        <p className="text-gray-500">Belum ada undangan yang dikirim untuk rumah sakit ini.</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {invitations.map((invitation) => {
        const daysUntilExpiry = calculateDaysUntilExpiry(invitation.expires_at)
        
        return (
          <div key={invitation.id_invitation} className="bg-white border border-gray-200 rounded-lg shadow-sm hover:shadow-md transition-shadow">
            <div className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex items-start space-x-4">
                  <div className="flex-shrink-0">
                    <div className="h-12 w-12 rounded-full bg-blue-100 flex items-center justify-center">
                      <FaUser className="h-6 w-6 text-blue-600" />
                    </div>
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-3 mb-2">
                      <h4 className="text-lg font-medium text-gray-900 truncate">
                        {invitation.email}
                      </h4>
                      {getStatusBadge(invitation.status)}
                    </div>
                    
                    <div className="space-y-2 text-sm text-gray-600">
                      <div className="flex items-center space-x-4">
                        <div className="flex items-center space-x-1">
                          {getRoleIcon(invitation.role)}
                          <span className="capitalize">{invitation.role}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <FaUser className="w-3 h-3 text-gray-400" />
                          <span>Diundang oleh: {invitation.invited_by_name}</span>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-4">
                        <div className="flex items-center space-x-1">
                          <FaCalendarDay className="w-3 h-3 text-gray-400" />
                          <span>Dibuat: {formatDate(invitation.created_at)}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <FaClock className="w-3 h-3 text-gray-400" />
                          <span>Kadaluarsa: {formatDate(invitation.expires_at)}</span>
                        </div>
                      </div>

                      {invitation.status === 'pending' && daysUntilExpiry > 0 && (
                        <div className="flex items-center space-x-2">
                          <span className="font-medium text-gray-700">Sisa waktu:</span>
                          {getDaysUntilExpiryBadge(daysUntilExpiry)}
                        </div>
                      )}
                      
                      {invitation.invitation_code && (
                        <div className="flex items-center space-x-2">
                          <span className="font-medium text-gray-700">Kode Undangan:</span>
                          <div className="flex items-center space-x-2 bg-gray-50 rounded-lg px-3 py-1 border">
                            <code className="text-sm font-mono text-gray-800">
                              {invitation.invitation_code}
                            </code>
                            <button
                              onClick={() => copyToClipboard(invitation.invitation_code, invitation.id_invitation)}
                              className="flex items-center space-x-1 text-gray-500 hover:text-blue-600 transition-colors"
                              title="Salin kode"
                            >
                              <FaCopy className="w-3 h-3" />
                              <span className="text-xs">
                                {copiedCode === invitation.id_invitation ? 'Tersalin!' : 'Salin'}
                              </span>
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  {invitation.status === 'pending' && (
                    <button
                      onClick={() => handleRevoke(invitation.id_invitation, invitation.email)}
                      className="inline-flex items-center px-3 py-2 border border-transparent text-sm font-medium rounded-md text-red-700 bg-red-50 hover:bg-red-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-colors"
                    >
                      <FaTimes className="w-4 h-4 mr-1" />
                      Cabut
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}