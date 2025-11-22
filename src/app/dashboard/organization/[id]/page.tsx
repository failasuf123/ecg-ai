// src/app/dashboard/organization/[id]/page.tsx
'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { useHospitalDetail } from '@/hooks/useOrganization'

// Import Custom Components
import OrganizationInfo from '@/app/dashboard/organization/[id]/_components/OrganizationInfo' 
import MembersList from '@/app/dashboard/organization/[id]/_components/MemberList' 
import QuickActions from '@/app/dashboard/organization/[id]/_components/QuickAction'

// Icons
import {
  MdArrowBack,
  MdBusiness,
  MdLocationOn,
  MdContentCopy,
  MdEmail,
  MdWhatsapp,
  MdWarningAmber,
} from 'react-icons/md'

export default function OrganizationDetailPage() {
  const params = useParams()
  const hospitalId = params.id as string
  const { hospital, loading, error } = useHospitalDetail(hospitalId)
  const [copiedField, setCopiedField] = useState<string | null>(null)

  // Simulasi Role (Bisa diganti context session)
  const [userRole, setUserRole] = useState('admin_rs')

  const handleCopy = (text: string, fieldName: string) => {
    navigator.clipboard.writeText(text)
    setCopiedField(fieldName)
    setTimeout(() => setCopiedField(null), 2000)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-6 md:p-8">
        <div className="animate-pulse space-y-6 max-w-7xl mx-auto">
          <div className="h-8 bg-gray-200 rounded w-48"></div>
          <div className="h-32 bg-gray-200 rounded-xl w-full"></div>
          <div className="h-20 bg-gray-200 rounded-xl w-full"></div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 h-96 bg-gray-200 rounded-xl"></div>
          </div>
        </div>
      </div>
    )
  }

  if (error || !hospital) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
        <div className="text-center">
          <MdWarningAmber className="mx-auto text-red-400 mb-4" size={48} />
          <h2 className="text-xl font-bold text-gray-900 mb-2">
            Gagal Memuat Data
          </h2>
          <p className="text-gray-500 mb-6">
            {error || 'Organisasi tidak ditemukan'}
          </p>
          <Link
            href="/dashboard/organization"
            className="text-blue-600 hover:underline"
          >
            &larr; Kembali ke Organisasi
          </Link>
        </div>
      </div>
    )
  }

  const isInactive = !hospital.is_active

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8 font-sans">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
          <div>
            <Link
              href="/dashboard/organization"
              className="inline-flex items-center text-sm text-gray-500 hover:text-gray-800 transition-colors mb-3"
            >
              <MdArrowBack className="mr-1" /> Kembali
            </Link>
            <div className="flex items-center gap-3">
              <div className="p-2 bg-white border border-gray-200 rounded-lg shadow-sm">
                <MdBusiness className="text-gray-700" size={28} />
              </div>
              <div>
                <h1 className="text-2xl md:text-3xl font-bold text-gray-900 tracking-tight">
                  {hospital.name}
                </h1>
                <div className="flex items-center text-gray-500 text-sm mt-1">
                  <MdLocationOn className="mr-1" size={14} />
                  {hospital.kabupaten}, {hospital.province}
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center">
            {hospital.is_active ? (
              <span className="inline-flex items-center px-3 py-1.5 rounded-full text-sm font-medium bg-green-50 text-green-700 border border-green-200 shadow-sm">
                <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                Active
              </span>
            ) : (
              <span className="inline-flex items-center px-3 py-1.5 rounded-full text-sm font-medium bg-red-50 text-red-700 border border-red-200 shadow-sm">
                <span className="w-2 h-2 bg-red-500 rounded-full mr-2 animate-pulse"></span>
                Inactive
              </span>
            )}
          </div>
        </div>

        {/* Quick Actions Bar (Top Placement) */}
        <QuickActions
          hospitalId={hospitalId}
          isInactive={isInactive}
          userRole={userRole}
        />

        {/* Grid Content */}
        {/* Jika Active: Konten ambil full width (lg:grid-cols-1) biar rapi karena sidebar kosong */}
        {/* Jika Inactive: Konten ambil 2/3, Sidebar ambil 1/3 */}
        <div
          className={`grid grid-cols-1 ${isInactive ? 'lg:grid-cols-3' : ''} gap-6 md:gap-8`}
        >
          {/* LEFT COLUMN (Details & Members) */}
          <div
            className={`${isInactive ? 'lg:col-span-2' : 'w-full'} space-y-6`}
          >
            <OrganizationInfo hospital={hospital} />
            <MembersList members={hospital.hospital_users} />
          </div>

          {/* RIGHT COLUMN (Sidebar - Only Visible if Inactive for Support) */}
          {isInactive && (
            <div className="space-y-6">
              {/* Verification Alert & Contact */}
              <div className="bg-white border border-red-200 rounded-xl shadow-sm overflow-hidden sticky top-6">
                <div className="bg-red-50 px-6 py-4 border-b border-red-100">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-red-100 text-red-600 rounded-lg">
                      <MdWarningAmber size={20} />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-red-900">
                        Verifikasi Diperlukan
                      </h3>
                      <p className="text-xs text-red-700 mt-0.5">
                        Hubungi admin untuk aktivasi fitur.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="p-6 space-y-4">
                  {/* Admin Contact Info (Dummy) */}
                  <div className="pb-4 border-b border-gray-100">
                    <p className="text-xs text-gray-500">Admin Kontak:</p>
                    <p className="text-sm font-medium text-gray-900">
                      Failasuf Indi Marsendy
                    </p>
                  </div>

                  {/* Whatsapp Button */}
                  <div className="group relative bg-gray-50 rounded-lg p-3 hover:bg-green-50 border border-transparent hover:border-green-200 transition-all">
                    <div className="flex justify-between items-center mb-1">
                      <div className="flex items-center gap-2 text-green-700">
                        <MdWhatsapp />{' '}
                        <span className="text-xs font-bold uppercase">
                          WhatsApp
                        </span>
                      </div>
                      {copiedField === 'wa' && (
                        <span className="text-xs text-green-600 font-bold">
                          Copied!
                        </span>
                      )}
                    </div>
                    <p className="text-sm font-mono text-gray-800 mb-2">
                      082223278363
                    </p>
                    <div className="flex gap-2">
                      <a
                        href="https://wa.me/6282223278363"
                        target="_blank"
                        className="flex-1 text-center text-xs py-1.5 bg-green-600 text-white rounded hover:bg-green-700 transition-colors"
                      >
                        Chat
                      </a>
                      <button
                        onClick={() => handleCopy('082223278363', 'wa')}
                        className="px-3 py-1.5 bg-white border rounded hover:bg-gray-100 transition-colors"
                      >
                        <MdContentCopy size={14} />
                      </button>
                    </div>
                  </div>

                  {/* Email Button */}
                  <div className="group relative bg-gray-50 rounded-lg p-3 hover:bg-blue-50 border border-transparent hover:border-blue-200 transition-all">
                    <div className="flex justify-between items-center mb-1">
                      <div className="flex items-center gap-2 text-blue-700">
                        <MdEmail />{' '}
                        <span className="text-xs font-bold uppercase">
                          Email
                        </span>
                      </div>
                      {copiedField === 'email' && (
                        <span className="text-xs text-blue-600 font-bold">
                          Copied!
                        </span>
                      )}
                    </div>
                    <p className="text-sm font-mono text-gray-800 mb-2 truncate">
                      failasufindi123@gmail.com
                    </p>
                    <div className="flex gap-2">
                      <a
                        href="mailto:failasufindi123@gmail.com"
                        className="flex-1 text-center text-xs py-1.5 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
                      >
                        Email
                      </a>
                      <button
                        onClick={() =>
                          handleCopy('failasufindi123@gmail.com', 'email')
                        }
                        className="px-3 py-1.5 bg-white border rounded hover:bg-gray-100 transition-colors"
                      >
                        <MdContentCopy size={14} />
                      </button>
                    </div>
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
