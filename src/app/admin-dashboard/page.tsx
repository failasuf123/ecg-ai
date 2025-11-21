// /admin-dashboard/page.tsx
'use client'

import { useEffect, useState } from 'react'
import { LayoutDashboard, AlertCircle } from 'lucide-react' // Tambahan Icon
import HospitalList from './_components/HospitalList'
import HospitalForm from './_components/HospitalForm'

export default function AdminDashboardPage() {
  const [hospitals, setHospitals] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchHospitals = async () => {
      try {
        const res = await fetch('/api/admin_manage/hospital', {
          credentials: 'include',
        })

        if (!res.ok) {
          const data = await res.json()
          throw new Error(data.detail || 'Gagal mengambil data rumah sakit.')
        }

        const data = await res.json()
        setHospitals(Array.isArray(data) ? data : data.data)
      } catch (err: any) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchHospitals()
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center gap-3 animate-pulse">
          <div className="w-12 h-12 bg-gray-200 rounded-full"></div>
          <p className="text-gray-500 font-medium">Memuat dashboard...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-6">
        <div className="bg-red-50 border border-red-200 rounded-xl p-6 max-w-md w-full text-center space-y-2">
          <AlertCircle className="w-10 h-10 text-red-500 mx-auto" />
          <h3 className="text-lg font-semibold text-red-700">Terjadi Kesalahan</h3>
          <p className="text-red-600 text-sm">{error}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-800">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* Header Section */}
        <div className="flex items-center gap-3 mb-8">
          <div className="p-3 bg-blue-600 rounded-xl shadow-lg shadow-blue-200">
            <LayoutDashboard className="text-white w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
              Hospital Management
            </h1>
            <p className="text-gray-500 text-sm">
              Kelola daftar dan akses rumah sakit mitra
            </p>
          </div>
        </div>

        {/* Components Grid */}
        <div className="space-y-6">
          <HospitalForm />
          <HospitalList data={hospitals} />
        </div>
      </div>
    </div>
  )
}