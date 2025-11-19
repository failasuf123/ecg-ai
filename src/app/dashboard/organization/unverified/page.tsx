'use client'
import { useUnverifiedOrganization } from '@/hooks/useOrganization'
import Link from 'next/link'
import React from 'react'

function page() {
  const {
    hospitalsUnverified,
    loadingUnverified,
    errorUnverified,
    refetchUnverified,
  } = useUnverifiedOrganization()

  if (loadingUnverified) {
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

  if (errorUnverified) {
    return (
      <div className="p-6">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <h2 className="text-red-800 font-semibold">Error</h2>
          <p className="text-red-600">{errorUnverified}</p>
          <button
            onClick={refetchUnverified}
            className="mt-2 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
          >
            Try Again
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="p-3">
      <div >

      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 ">
        {hospitalsUnverified.map((hospital) => (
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
    </div>
  )
}

export default page
