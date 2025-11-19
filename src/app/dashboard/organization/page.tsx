// src/app/dashboard/organization/page.tsx
'use client'

import InvitationButtonWithModal from '@/components/Invitation/InvitationButtonWithModal'
import {
  useOrganization,
  useUnverifiedOrganization,
} from '@/hooks/useOrganization'
import Link from 'next/link'

export default function OrganizationListPage() {
  const { hospitals, loading, error, refetch } = useOrganization()
  const {
    hospitalsUnverified,
    loadingUnverified,
    errorUnverified,
    refetchUnverified,
  } = useUnverifiedOrganization()

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-20 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="p-6">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <h2 className="text-red-800 font-semibold">Error</h2>
          <p className="text-red-600">{error}</p>
          <button
            onClick={refetch}
            className="mt-2 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
          >
            Try Again
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="p-2">
      {hospitalsUnverified.length > 0 && (
        <div className="mb-3 bg-red-200 rounded-lg px-5 py-2 flex flex-row items-center justify-between">
          <div className="flex flex-col items-start  gap-1 ">
            <div className="font-bold">
              {hospitalsUnverified.length} Organisasi belum terverifikasi
            </div>
            <div className="text-sm text-gray-700">
              * menunggu persetujuan admin
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <Link href={'/dashboard/organization/unverified'}>
              <div className="relative bg-red-600 hover:bg-red-700 text-white px-3 py-2 rounded-lg shadow-lg flex items-center space-x-2 transition-colorspx-2 py-1 hover:scale-105">
                Lihat
              </div>
            </Link>
          </div>
        </div>
      )}
      <div className="flex justify-between items-center mb-6">
        <div className="flex flex-col gap-2 ">
          <h1 className="text-3xl font-bold text-gray-900">Organisasi</h1>

          <span className="text-sm text-gray-500">
            {hospitals.length} organization{hospitals.length !== 1 ? 's' : ''}
          </span>
        </div>

        <div className="flex flex-row gap-1 md:gap-3 items-center justify-center">
          <div className="flex flex-row gap-2 items-center jusitify-center">
            <InvitationButtonWithModal />
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {hospitals.map((hospital) => (
          <Link
            key={hospital.id_hospital}
            href={`/dashboard/organization/${hospital.id_hospital}`}
            className="block p-6 border border-gray-200 rounded-lg hover:border-blue-500 hover:shadow-md transition-all duration-200"
          >
            <div className="flex items-start justify-between mb-3">
              <h3 className="text-lg font-semibold text-gray-900 truncate">
                {hospital.name}
              </h3>
              {hospital.is_active ? (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                  Active
                </span>
              ) : (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                  Inactive
                </span>
              )}
            </div>

            <p className="text-sm text-gray-600 mb-2">{hospital.address}</p>

            <div className="flex items-center justify-between text-sm text-gray-500">
              <span>
                {hospital.kabupaten}, {hospital.province}
              </span>
              <span className="capitalize">{hospital.user_role}</span>
            </div>
          </Link>
        ))}
      </div>

      {hospitals.length === 0 && (
        <div className="text-center py-12 md:mt-10">
          <div className="text-gray-400 mb-4">
            <svg
              className="mx-auto h-12 w-12"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1}
                d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
              />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            Tidak ada Organisasi
          </h3>
          <p className="text-gray-500">Kamu belum bergabung ke Organisasi</p>
        </div>
      )}
    </div>
  )
}
