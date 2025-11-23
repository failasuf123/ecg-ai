// src/hooks/useOrganization.ts
import { HospitalDetail, HospitalSummary } from '@/types/OrganizationTypes'
import { useState, useEffect, useCallback } from 'react'

// Error type guard
function isErrorWithMessage(error: unknown): error is { message: string } {
  return (
    typeof error === 'object' &&
    error !== null &&
    'message' in error &&
    typeof (error as { message: unknown }).message === 'string'
  )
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
    } catch (err: unknown) {
      if (isErrorWithMessage(err)) {
        setError(err.message)
      } else {
        setError('An unknown error occurred')
      }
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
    } catch (err: unknown) {
      if (isErrorWithMessage(err)) {
        setErrorUnverified(err.message)
      } else {
        setErrorUnverified('An unknown error occurred')
      }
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

  const fetchHospitalDetail = useCallback(async () => {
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
    } catch (err: unknown) {
      if (isErrorWithMessage(err)) {
        setError(err.message)
      } else {
        setError('An unknown error occurred')
      }
      console.error('Error fetching hospital details:', err)
    } finally {
      setLoading(false)
    }
  }, [hospitalId])

  useEffect(() => {
    fetchHospitalDetail()
  }, [fetchHospitalDetail])

  return {
    hospital,
    loading,
    error,
    refetch: fetchHospitalDetail
  }
}