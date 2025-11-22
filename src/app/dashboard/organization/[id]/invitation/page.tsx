'use client'

import { useState } from 'react'
import { useParams } from 'next/navigation'
import CreateInvitationModal from './_components/CreateInvitationModal'
import InvitationList from './_components/InvitationList'
import { useHospitalInvitation } from '@/hooks/useHospitalInvitation'

export default function Page() {
  const params = useParams()
  const hospitalId = params.id as string
  const [isModalOpen, setIsModalOpen] = useState(false)

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Management Undangan</h1>
              <p className="mt-1 text-sm text-gray-600">
                Kelola undangan untuk bergabung dengan rumah sakit
              </p>
            </div>
            <button
              onClick={() => setIsModalOpen(true)}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              <svg className="-ml-1 mr-2 h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Undang Pengguna
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-3">
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="px-4 py-5 sm:p-6">
              <dt className="text-sm font-medium text-gray-500 truncate">Total Undangan</dt>
              <dd className="mt-1 text-3xl font-semibold text-gray-900">
                <InvitationStats hospitalId={hospitalId} />
              </dd>
            </div>
          </div>
        </div>

        {/* Invitation List */}
        <div className="bg-white shadow rounded-lg">
          <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
            <h3 className="text-lg leading-6 font-medium text-gray-900">
              Daftar Undangan
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              Semua undangan yang telah dikirim untuk rumah sakit ini
            </p>
          </div>
          <div className="p-6">
            <InvitationList hospitalId={hospitalId} />
          </div>
        </div>

        {/* Create Invitation Modal */}
        <CreateInvitationModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          hospitalId={hospitalId}
        />
      </div>
    </div>
  )
}

// Component untuk menampilkan stats
function InvitationStats({ hospitalId }: { hospitalId: string }) {
  const { invitations, loading } = useHospitalInvitation(hospitalId)
  
  if (loading) {
    return <div className="animate-pulse">...</div>
  }

  const pendingCount = invitations.filter(inv => inv.status === 'pending').length
  const acceptedCount = invitations.filter(inv => inv.status === 'accepted').length
  const expiredCount = invitations.filter(inv => inv.status === 'expired').length

  return (
    <div className="space-y-4">
      <div className="flex justify-between">
        <span>Total: {invitations.length}</span>
      </div>
      <div className="flex space-x-4 text-sm">
        <span className="text-yellow-600">Menunggu: {pendingCount}</span>
        <span className="text-green-600">Diterima: {acceptedCount}</span>
        <span className="text-red-600">Kadaluarsa: {expiredCount}</span>
      </div>
    </div>
  )
}