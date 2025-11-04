// src/hooks/useDashboard.ts
import { useState, useEffect, useCallback } from 'react'

interface DashboardSummary {
  user_name: string
  today_transactions_count: number
  last_30_days_transactions_count: number
  assigned_transactions_count: number
}

interface RecentTransaction {
  id_ecg_transaction: string
  patient_name: string
  hospital_name: string | null
  nurse_name: string | null
  doctor_name: string | null
  status: string
  status_display: string
  created_at: string
  access_type: string
}

interface ApiResponse<T> {
  success: boolean
  data: T
  message?: string
  detail?: string
  total_recent?: number
}

interface DashboardState {
  summary: DashboardSummary | null
  recentTransactions: RecentTransaction[]
  loading: boolean
  error: string | null
}

export const useDashboard = () => {
  const [dashboardState, setDashboardState] = useState<DashboardState>({
    summary: null,
    recentTransactions: [],
    loading: false,
    error: null
  })

  // Helper function untuk handle fetch dengan error handling yang robust
  const fetchWithErrorHandling = async (url: string, errorMessage: string) => {
    const response = await fetch(url)
    
    // Cek jika response bukan JSON
    const contentType = response.headers.get('content-type')
    if (!contentType || !contentType.includes('application/json')) {
      const text = await response.text()
      throw new Error(`Server returned non-JSON response: ${text.substring(0, 100)}`)
    }
    
    const result: ApiResponse<any> = await response.json()

    if (!response.ok) {
      const errorDetail = result.detail || result.message || errorMessage
      throw new Error(errorDetail)
    }

    if (!result.success) {
      throw new Error(result.message || errorMessage)
    }

    return result.data
  }

  // Fetch dashboard summary
  const fetchDashboardSummary = useCallback(async (): Promise<DashboardSummary | null> => {
    try {
      const data = await fetchWithErrorHandling(
        '/api/dashboard/summary',
        'Failed to fetch dashboard summary'
      )
      
      setDashboardState(prev => ({ ...prev, summary: data }))
      return data
    } catch (error: any) {
      console.error('Error in fetchDashboardSummary:', error)
      throw error // Re-throw agar bisa ditangani di fetchDashboardData
    }
  }, [])

  // Fetch recent transactions
  const fetchRecentTransactions = useCallback(async (): Promise<RecentTransaction[] | null> => {
    try {
      const data = await fetchWithErrorHandling(
        '/api/dashboard/recent-transaction',
        'Failed to fetch recent transactions'
      )
      
      setDashboardState(prev => ({ ...prev, recentTransactions: data }))
      return data
    } catch (error: any) {
      console.error('Error in fetchRecentTransactions:', error)
      throw error // Re-throw agar bisa ditangani di fetchDashboardData
    }
  }, [])

  // Fetch all dashboard data dengan error handling per endpoint
  const fetchDashboardData = useCallback(async (): Promise<void> => {
    try {
      setDashboardState(prev => ({ ...prev, loading: true, error: null }))

      // Gunakan Promise.allSettled untuk handle error per endpoint tanpa menghentikan yang lain
      const [summaryResult, transactionsResult] = await Promise.allSettled([
        fetchDashboardSummary(),
        fetchRecentTransactions()
      ])

      const errors: string[] = []

      // Handle summary result
      if (summaryResult.status === 'fulfilled') {
        setDashboardState(prev => ({ 
          ...prev, 
          summary: summaryResult.value 
        }))
      } else {
        console.error('Summary fetch failed:', summaryResult.reason)
        errors.push(`Summary: ${summaryResult.reason.message}`)
      }

      // Handle transactions result
      if (transactionsResult.status === 'fulfilled') {
        setDashboardState(prev => ({ 
          ...prev, 
          recentTransactions: transactionsResult.value || [] 
        }))
      } else {
        console.error('Transactions fetch failed:', transactionsResult.reason)
        errors.push(`Transactions: ${transactionsResult.reason.message}`)
      }

      // Jika ada error, set error state
      if (errors.length > 0) {
        setDashboardState(prev => ({ 
          ...prev, 
          error: `Partial data loaded. Issues: ${errors.join('; ')}` 
        }))
      }

    } catch (error: any) {
      const errorMessage = error.message || 'Error fetching dashboard data'
      setDashboardState(prev => ({ 
        ...prev, 
        error: errorMessage 
      }))
      console.error('Error in fetchDashboardData:', error)
    } finally {
      setDashboardState(prev => ({ ...prev, loading: false }))
    }
  }, [fetchDashboardSummary, fetchRecentTransactions])

  // Clear error
  const clearError = useCallback(() => {
    setDashboardState(prev => ({ ...prev, error: null }))
  }, [])

  // Refresh data
  const refreshData = useCallback(async () => {
    return await fetchDashboardData()
  }, [fetchDashboardData])

  return {
    // State
    summary: dashboardState.summary,
    recentTransactions: dashboardState.recentTransactions,
    loading: dashboardState.loading,
    error: dashboardState.error,
    
    // Methods
    fetchDashboardSummary,
    fetchRecentTransactions,
    fetchDashboardData,
    clearError,
    refreshData
  }
}

// Export types untuk digunakan di komponen lain
export type { DashboardSummary, RecentTransaction }