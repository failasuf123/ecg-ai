// /admin-dashboard
'use client'

import { useEffect, useState } from 'react'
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
          credentials: 'include', // biar cookie ikut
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

  if (loading) return <p className="p-6">Memuat data...</p>
  if (error) return <p className="p-6 text-red-600">❌ {error}</p>

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">Hospital Management Dashboard</h1>
      <HospitalForm />
      <HospitalList data={hospitals} />
    </div>
  )
}
