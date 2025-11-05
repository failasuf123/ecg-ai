// src/hooks/useOrganization.ts
import { useState, useEffect } from 'react'

export interface HospitalSummary {
  id_hospital: string
  name: string
  system_url: string
  address?: string
  kecamatan: string
  kabupaten: string
  province: string
  phone_number?: string
  created_at: string
  is_active: boolean
  user_role?: string
}

export interface HospitalUser {
  id_hospital_user: string
  user: string
  user_name: string
  user_email: string
  role: string
  joined_at: string
  is_active: boolean
}

export interface HospitalDetail {
  id_hospital: string
  name: string
  system_url: string
  address?: string
  kecamatan: string
  kabupaten: string
  province: string
  phone_number?: string
  created_at: string
  is_active: boolean
  hospital_users: HospitalUser[]
  total_users: number
}

export const useOrganization = () => {
  const [hospitals, setHospitals] = useState<HospitalSummary[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchHospitals = async () => {
    try {
      setLoading(true)
      setError(null)
      
      const response = await fetch('/api/organization/get-all')
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Failed to fetch hospitals')
      }

      if (data.success) {
        setHospitals(data.data)
      } else {
        throw new Error(data.error || 'Failed to fetch hospitals')
      }
    } catch (err: any) {
      setError(err.message)
      console.error('Error fetching hospitals:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchHospitals()
  }, [])

  return {
    hospitals,
    loading,
    error,
    refetch: fetchHospitals
  }
}

export const useUnverifiedOrganization = () => {
  const [hospitalsUnverified, setHospitalsUnverified] = useState<HospitalSummary[]>([])
  const [loadingUnverified, setLoadingUnverified] = useState(true)
  const [errorUnverified, setErrorUnverified] = useState<string | null>(null)

  const fetchHospitalsUnverified = async () => {
    try {
      setLoadingUnverified(true)
      setErrorUnverified(null)
      
      const response = await fetch('/api/organization/get-all-unverified')
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Failed to fetch unverified hospitals')
      }

      if (data.success) {
        setHospitalsUnverified(data.data)
      } else {
        throw new Error(data.error || 'Failed to fetch unverified hospitals')
      }
    } catch (err: any) {
      setErrorUnverified(err.message)
      console.error('Error fetching unverified hospitals:', err)
    } finally {
      setLoadingUnverified(false)
    }
  }

  useEffect(() => {
    fetchHospitalsUnverified()
  }, [])

  return {
    hospitalsUnverified,
    loadingUnverified,
    errorUnverified,
    refetchUnverified: fetchHospitalsUnverified
  }
}


export const useHospitalDetail = (hospitalId: string | null) => {
  const [hospital, setHospital] = useState<HospitalDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchHospitalDetail = async () => {
    if (!hospitalId) {
      setHospital(null)
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      setError(null)
      
      const response = await fetch(`/api/organization/${hospitalId}`)
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Failed to fetch hospital details')
      }

      if (data.success) {
        setHospital(data.data)
      } else {
        throw new Error(data.error || 'Failed to fetch hospital details')
      }
    } catch (err: any) {
      setError(err.message)
      console.error('Error fetching hospital details:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchHospitalDetail()
  }, [hospitalId])

  return {
    hospital,
    loading,
    error,
    refetch: fetchHospitalDetail
  }
}