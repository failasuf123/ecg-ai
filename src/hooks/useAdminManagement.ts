// src/hooks/useAdminManagement.ts
import { useState, useCallback } from 'react'
import { AdminApp, ApiResponse, CreateAdminAppRequest, CreateHospitalRequest, Hospital, UpdateAdminAppRequest } from '@/types/AdminManage'



export const useAdminManagement = () => {
  const [hospitals, setHospitals] = useState<Hospital[]>([])
  const [adminApps, setAdminApps] = useState<AdminApp[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [actionLoading, setActionLoading] = useState(false)

  // === HOSPITALS ===

  const fetchHospitals = useCallback(async (): Promise<ApiResponse> => {
    try {
      setLoading(true)
      setError(null)
      
      const response = await fetch('/api/admin_manage/hospital')
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || data.detail || 'Failed to fetch hospitals')
      }

      setHospitals(data)
      return { success: true, data }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred'
      setError(errorMessage)
      console.error('Error fetching hospitals:', err)
      return { success: false, error: errorMessage }
    } finally {
      setLoading(false)
    }
  }, [])

  const createHospital = useCallback(async (hospitalData: CreateHospitalRequest): Promise<ApiResponse> => {
    try {
      setActionLoading(true)
      setError(null)
      
      const response = await fetch('/api/admin_manage/hospital', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(hospitalData),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || data.detail || 'Failed to create hospital')
      }

      // Refresh hospitals list after creation
      await fetchHospitals()
      return { success: true, data, message: data.message || 'Hospital created successfully' }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred'
      setError(errorMessage)
      console.error('Error creating hospital:', err)
      return { success: false, error: errorMessage }
    } finally {
      setActionLoading(false)
    }
  }, [fetchHospitals])

  const toggleHospitalAccess = useCallback(async (hospitalId: string): Promise<ApiResponse> => {
    try {
      setActionLoading(true)
      setError(null)
      
      const response = await fetch(`/api/admin_manage/hospital/${hospitalId}/access`, {
        method: 'PATCH',
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || data.detail || 'Failed to toggle hospital access')
      }

      // Update local state instead of refetching
      setHospitals(prev => prev.map(hospital => 
        hospital.id_hospital === hospitalId 
          ? { ...hospital, is_active: data.is_active }
          : hospital
      ))

      return { success: true, data, message: data.message || 'Hospital access updated' }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred'
      setError(errorMessage)
      console.error('Error toggling hospital access:', err)
      return { success: false, error: errorMessage }
    } finally {
      setActionLoading(false)
    }
  }, [])

  // Di useAdminManagement.ts - tambahkan fungsi ini
const fetchHospitalDetail = useCallback(async (hospitalId: string): Promise<ApiResponse> => {
  try {
    setLoading(true)
    setError(null)
    
    const response = await fetch(`/api/admin_manage/hospital/${hospitalId}`)
    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.error || data.detail || 'Failed to fetch hospital detail')
    }

    return { success: true, data }
  } catch (err: unknown) {
    const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred'
    setError(errorMessage)
    console.error('Error fetching hospital detail:', err)
    return { success: false, error: errorMessage }
  } finally {
    setLoading(false)
  }
}, [])

  // === ADMIN APPS ===

  const fetchAdminApps = useCallback(async (): Promise<ApiResponse> => {
    try {
      setLoading(true)
      setError(null)
      
      const response = await fetch('/api/admin_manage/admin-apps')
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || data.detail || 'Failed to fetch admin apps')
      }

      setAdminApps(data)
      return { success: true, data }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred'
      setError(errorMessage)
      console.error('Error fetching admin apps:', err)
      return { success: false, error: errorMessage }
    } finally {
      setLoading(false)
    }
  }, [])

  const createAdminApp = useCallback(async (adminData: CreateAdminAppRequest): Promise<ApiResponse> => {
    try {
      setActionLoading(true)
      setError(null)
      
      const response = await fetch('/api/admin_manage/admin-apps', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(adminData),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || data.detail || 'Failed to create admin app')
      }

      // Refresh admin apps list after creation
      await fetchAdminApps()
      return { success: true, data, message: data.message || 'Admin app created successfully' }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred'
      setError(errorMessage)
      console.error('Error creating admin app:', err)
      return { success: false, error: errorMessage }
    } finally {
      setActionLoading(false)
    }
  }, [fetchAdminApps])

  const updateAdminApp = useCallback(async (adminAppId: string, updateData: UpdateAdminAppRequest): Promise<ApiResponse> => {
    try {
      setActionLoading(true)
      setError(null)
      
      const response = await fetch(`/api/admin_manage/admin-apps/${adminAppId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updateData),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || data.detail || 'Failed to update admin app')
      }

      // Update local state
      setAdminApps(prev => prev.map(admin => 
        admin.id === adminAppId 
          ? { ...admin, ...updateData }
          : admin
      ))

      return { success: true, data, message: data.message || 'Admin app updated successfully' }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred'
      setError(errorMessage)
      console.error('Error updating admin app:', err)
      return { success: false, error: errorMessage }
    } finally {
      setActionLoading(false)
    }
  }, [])

  const deleteAdminApp = useCallback(async (adminAppId: string): Promise<ApiResponse> => {
    try {
      setActionLoading(true)
      setError(null)
      
      const response = await fetch(`/api/admin_manage/admin-apps/${adminAppId}`, {
        method: 'DELETE',
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || data.detail || 'Failed to delete admin app')
      }

      // Remove from local state
      setAdminApps(prev => prev.filter(admin => admin.id !== adminAppId))
      return { success: true, data, message: data.message || 'Admin app deleted successfully' }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred'
      setError(errorMessage)
      console.error('Error deleting admin app:', err)
      return { success: false, error: errorMessage }
    } finally {
      setActionLoading(false)
    }
  }, [])

  // === INITIAL DATA LOADING ===

  const loadInitialData = useCallback(async (): Promise<ApiResponse> => {
    try {
      setLoading(true)
      setError(null)
      
      // Load both hospitals and admin apps in parallel
      const [hospitalsResult, adminAppsResult] = await Promise.all([
        fetchHospitals(),
        fetchAdminApps()
      ])

      if (!hospitalsResult.success || !adminAppsResult.success) {
        throw new Error('Failed to load initial data')
      }

      return { success: true, message: 'Data loaded successfully' }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred'
      setError(errorMessage)
      console.error('Error loading initial data:', err)
      return { success: false, error: errorMessage }
    } finally {
      setLoading(false)
    }
  }, [fetchHospitals, fetchAdminApps])

  return {
    // Data
    hospitals,
    adminApps,
  
    // Loading states
    loading,
    actionLoading,
    error,
    
    // Hospital actions
    fetchHospitals,
    createHospital,
    toggleHospitalAccess,
    fetchHospitalDetail,
    
    
    // Admin app actions
    fetchAdminApps,
    createAdminApp,
    updateAdminApp,
    deleteAdminApp,
    
    // Combined actions
    loadInitialData,
  }
}