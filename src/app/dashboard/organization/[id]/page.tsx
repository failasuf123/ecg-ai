// src/app/dashboard/organization/[id]/page.tsx
'use client'

import { useHospitalDetail } from '@/hooks/useOrganization'
import { useParams } from 'next/navigation'
import Link from 'next/link'

export default function OrganizationDetailPage() {
  const params = useParams()
  const hospitalId = params.id as string
  const { hospital, loading, error } = useHospitalDetail(hospitalId)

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
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Organization Not Found</h2>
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
            <h1 className="text-3xl font-bold text-gray-900">{hospital.name}</h1>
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
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Hospital Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-500">System URL</label>
                <p className="text-gray-900">{hospital.system_url}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Phone Number</label>
                <p className="text-gray-900">{hospital.phone_number || '-'}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Kecamatan</label>
                <p className="text-gray-900">{hospital.kecamatan}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Kabupaten</label>
                <p className="text-gray-900">{hospital.kabupaten}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Province</label>
                <p className="text-gray-900">{hospital.province}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Created At</label>
                <p className="text-gray-900">
                  {new Date(hospital.created_at).toLocaleDateString('id-ID')}
                </p>
              </div>
            </div>
          </div>

          {/* Hospital Users */}
          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-gray-900">Team Members</h2>
              <span className="text-sm text-gray-500">
                {hospital.total_users} member{hospital.total_users !== 1 ? 's' : ''}
              </span>
            </div>
            
            <div className="space-y-3">
              {hospital.hospital_users.map((user) => (
                <div key={user.id_hospital_user} className="flex items-center justify-between p-3 border border-gray-100 rounded-lg">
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

        {/* Sidebar */}
        <div className="space-y-6">
          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
            <div className="space-y-2">
              <button className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded">
                Edit Organization
              </button>
              <button className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded">
                Manage Members
              </button>
              <button className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded">
                View Reports
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}