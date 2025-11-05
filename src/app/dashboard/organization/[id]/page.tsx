// src/app/dashboard/organization/[id]/page.tsx
'use client'
import { MdOutlineLock } from 'react-icons/md'
import { useHospitalDetail } from '@/hooks/useOrganization'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { useEffect, useState } from 'react'

export default function OrganizationDetailPage() {
  const params = useParams()
  const hospitalId = params.id as string
  const { hospital, loading, error } = useHospitalDetail(hospitalId)

  // Simulasi role user (bisa diganti dari context auth)
  const [userRole, setUserRole] = useState('admin_rs')

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-4"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="h-40 bg-gray-200 rounded"></div>
            <div className="h-40 bg-gray-200 rounded"></div>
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
          <Link
            href="/dashboard/organization"
            className="inline-block mt-2 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
          >
            Back to Organizations
          </Link>
        </div>
      </div>
    )
  }

  if (!hospital) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Organization Not Found
          </h2>
          <Link
            href="/dashboard/organization"
            className="inline-block px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Back to Organizations
          </Link>
        </div>
      </div>
    )
  }

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text)
  }

  const isInactive = !hospital.is_active
  const isNotAdmin = userRole !== 'admin_rs'

  return (
    <div className="p-6">
      <div className="mb-6">
        <Link
          href="/dashboard/organization"
          className="inline-flex items-center text-sm text-blue-600 hover:text-blue-800 mb-4"
        >
          ← Back to Organizations
        </Link>

        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              {hospital.name}
            </h1>
            <p className="text-gray-600 mt-1">{hospital.address}</p>
          </div>
          {hospital.is_active ? (
            <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
              Active
            </span>
          ) : (
            <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-800">
              Inactive
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Hospital Information */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              Hospital Information
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-500">
                  System URL
                </label>
                <p className="text-gray-900">{hospital.system_url}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">
                  Phone Number
                </label>
                <p className="text-gray-900">{hospital.phone_number || '-'}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">
                  Kecamatan
                </label>
                <p className="text-gray-900">{hospital.kecamatan}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">
                  Kabupaten
                </label>
                <p className="text-gray-900">{hospital.kabupaten}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">
                  Province
                </label>
                <p className="text-gray-900">{hospital.province}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">
                  Created At
                </label>
                <p className="text-gray-900">
                  {new Date(hospital.created_at).toLocaleDateString('id-ID')}
                </p>
              </div>
            </div>
          </div>

          {/* Hospital Users */}
          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-gray-900">
                Team Members
              </h2>
              <span className="text-sm text-gray-500">
                {hospital.total_users} member
                {hospital.total_users !== 1 ? 's' : ''}
              </span>
            </div>

            <div className="space-y-3">
              {hospital.hospital_users.map((user) => (
                <div
                  key={user.id_hospital_user}
                  className="flex items-center justify-between p-3 border border-gray-100 rounded-lg"
                >
                  <div>
                    <p className="font-medium text-gray-900">{user.user_name}</p>
                    <p className="text-sm text-gray-500">{user.user_email}</p>
                  </div>
                  <div className="text-right">
                    <span className="inline-block px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded capitalize">
                      {user.role}
                    </span>
                    <p className="text-xs text-gray-500 mt-1">
                      Joined {new Date(user.joined_at).toLocaleDateString('id-ID')}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar Manage Organization */}
        <div className="space-y-6 flex flex-col gap-5">
          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Quick Actions
            </h3>
            <div className="space-y-2">
              {/* Edit Organization */}
              <button
                disabled={isInactive || isNotAdmin}
                className={`w-full text-left px-3 py-2 text-sm rounded flex items-center justify-between ${
                  isInactive || isNotAdmin
                    ? 'text-gray-400 cursor-not-allowed bg-gray-50'
                    : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                Edit Organization
                {(isInactive || isNotAdmin) && <MdOutlineLock size={16} />}
              </button>

              {/* Manage Members */}
              <button
                disabled={isInactive || isNotAdmin}
                className={`w-full text-left px-3 py-2 text-sm rounded flex items-center justify-between ${
                  isInactive || isNotAdmin
                    ? 'text-gray-400 cursor-not-allowed bg-gray-50'
                    : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                Manage Members
                {(isInactive || isNotAdmin) && <MdOutlineLock size={16} />}
              </button>

                {/* View Reports */}
              <button
                disabled={isInactive || isNotAdmin}
                className={`w-full text-left px-3 py-2 text-sm rounded flex items-center justify-between ${
                  isInactive || isNotAdmin
                    ? 'text-gray-400 cursor-not-allowed bg-gray-50'
                    : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                View Reports
                {(isInactive || isNotAdmin) && <MdOutlineLock size={16} />}
              </button>


            </div>
          </div>

          {/* Container muncul jika organisasi belum diverifikasi */}
          {!hospital.is_active && (
            <div className="bg-white border border-gray-200 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-red-600 mb-1">
                Organisasi belum diverifikasi
              </h3>
              <p className="text-sm text-gray-600 mb-4">
                *Mohon menghubungi admin untuk melanjutkan
              </p>

              <div className="space-y-3">
                <div>
                  <p className="text-gray-800 text-sm">
                    Nama: <span className="font-medium">Failasuf Indi Marsendy</span>
                  </p>
                  <p className="text-gray-800 text-sm">WhatsApp: 082223278363</p>
                  <div className="flex gap-2 mt-1">
                    <button
                      onClick={() => handleCopy('082223278363')}
                      className="text-xs px-2 py-1 bg-gray-100 rounded hover:bg-gray-200"
                    >
                      Copy
                    </button>
                    <a
                      href="https://wa.me/6282223278363"
                      target="_blank"
                      className="text-xs px-2 py-1 bg-green-100 text-green-800 rounded hover:bg-green-200"
                    >
                      Open WA
                    </a>
                  </div>
                </div>

                <div>
                  <p className="text-gray-800 text-sm">
                    Email: <span className="font-medium">failasufindi123@gmail.com</span>
                  </p>
                  <div className="flex gap-2 mt-1">
                    <button
                      onClick={() => handleCopy('failasufindi123@gmail.com')}
                      className="text-xs px-2 py-1 bg-gray-100 rounded hover:bg-gray-200"
                    >
                      Copy
                    </button>
                    <a
                      href="mailto:failasufindi123@gmail.com"
                      className="text-xs px-2 py-1 bg-blue-100 text-blue-800 rounded hover:bg-blue-200"
                    >
                      Send Email
                    </a>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
