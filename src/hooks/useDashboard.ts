// src/hooks/useDashboard.ts
import { useState, useEffect, useCallback } from 'react'

// Interfaces
export interface DashboardSummary {
  user_name: string
  today_transactions_count: number
  last_30_days_transactions_count: number
  assigned_transactions_count: number
}

export interface RecentTransaction {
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

interface AllTransactionsState {
  transactions: RecentTransaction[]
  loading: boolean
  error: string | null
  totalCount: number
}


// Interface untuk PromiseSettledResult
interface PromiseRejection {
  status: 'rejected';
  reason: {
    message?: string;
  };
}

interface PromiseFulfillment<T> {
  status: 'fulfilled';
  value: T;
}

type PromiseSettledResult<T> = PromiseFulfillment<T> | PromiseRejection;

// Helper function untuk extract error message dari PromiseSettledResult
const getErrorMessage = (result: PromiseSettledResult<unknown>): string => {
  if (result.status === 'rejected') {
    return result.reason?.message || 'Unknown error occurred'
  }
  return ''
}

// Main Dashboard Hook
export const useDashboard = () => {
  const [dashboardState, setDashboardState] = useState<DashboardState>({
    summary: null,
    recentTransactions: [],
    loading: false,
    error: null
  })

  // Helper function untuk handle fetch dengan error handling yang robust
  const fetchWithErrorHandling = async <T>(url: string, errorMessage: string): Promise<T> => {
    const response = await fetch(url)
    
    // Cek jika response bukan JSON
    const contentType = response.headers.get('content-type')
    if (!contentType || !contentType.includes('application/json')) {
      const text = await response.text()
      throw new Error(`Server returned non-JSON response: ${text.substring(0, 100)}`)
    }
    
    const result: ApiResponse<T> = await response.json()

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
      const data = await fetchWithErrorHandling<DashboardSummary>(
        '/api/dashboard/summary',
        'Failed to fetch dashboard summary'
      )
      
      setDashboardState(prev => ({ ...prev, summary: data }))
      return data
    } catch (error: unknown) {
      console.error('Error in fetchDashboardSummary:', error)
      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch dashboard summary'
      throw new Error(errorMessage)
    }
  }, [])

  // Fetch recent transactions
  const fetchRecentTransactions = useCallback(async (): Promise<RecentTransaction[] | null> => {
    try {
      const data = await fetchWithErrorHandling<RecentTransaction[]>(
        '/api/dashboard/recent-transaction',
        'Failed to fetch recent transactions'
      )
      
      setDashboardState(prev => ({ ...prev, recentTransactions: data }))
      return data
    } catch (error: unknown) {
      console.error('Error in fetchRecentTransactions:', error)
      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch recent transactions'
      throw new Error(errorMessage)
    }
  }, [])

  // Fetch all dashboard data dengan error handling per endpoint
  const fetchDashboardData = useCallback(async (): Promise<void> => {
    try {
      setDashboardState(prev => ({ ...prev, loading: true, error: null }))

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
        errors.push(`Summary: ${getErrorMessage(summaryResult)}`)
      }

      // Handle transactions result
      if (transactionsResult.status === 'fulfilled') {
        setDashboardState(prev => ({ 
          ...prev, 
          recentTransactions: transactionsResult.value || [] 
        }))
      } else {
        console.error('Transactions fetch failed:', transactionsResult.reason)
        errors.push(`Transactions: ${getErrorMessage(transactionsResult)}`)
      }

      // Jika ada error, set error state
      if (errors.length > 0) {
        setDashboardState(prev => ({ 
          ...prev, 
          error: `Partial data loaded. Issues: ${errors.join('; ')}` 
        }))
      }

    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Error fetching dashboard data'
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

// All Transactions Hook
export const useAllTransactions = () => {
  const [state, setState] = useState<AllTransactionsState>({
    transactions: [],
    loading: false,
    error: null,
    totalCount: 0
  })

  // Fetch all transactions
  const fetchAllTransactions = useCallback(async (): Promise<void> => {
    try {
      setState(prev => ({ ...prev, loading: true, error: null }))

      const response = await fetch('/api/dashboard/all-transaction')
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const contentType = response.headers.get('content-type')
      if (!contentType || !contentType.includes('application/json')) {
  
        throw new Error(`Expected JSON but got: ${contentType}`)
      }

      const result: unknown = await response.json()

      let transactionsData: RecentTransaction[] = []
      let totalCount = 0

      // Type-safe handling dengan type guards
      if (Array.isArray(result)) {
        // Case 1: Direct array from API
        transactionsData = result as RecentTransaction[]
        totalCount = result.length
      } else if (result && typeof result === 'object') {
        const resultObj = result as Record<string, unknown>
        
        if ('data' in resultObj && Array.isArray(resultObj.data)) {
          // Case 2: Object dengan property data yang array
          transactionsData = resultObj.data as RecentTransaction[]
          totalCount = resultObj.total_count as number || resultObj.data.length
        } else if ('success' in resultObj && 'data' in resultObj && Array.isArray(resultObj.data)) {
          // Case 3: Object dengan success dan data
          transactionsData = resultObj.data as RecentTransaction[]
          totalCount = resultObj.total_count as number || resultObj.data.length
        }
      }

  
      setState({
        transactions: transactionsData,
        loading: false,
        error: null,
        totalCount: totalCount
      })
      
    } catch (error: unknown) {
      console.error( error)
      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch transactions'
      setState(prev => ({
        ...prev,
        loading: false,
        error: errorMessage
      }))
    }
  }, [])

  // Refresh data
  const refetch = useCallback(async () => {
    return await fetchAllTransactions()
  }, [fetchAllTransactions])

  // Clear error
  const clearError = useCallback(() => {
    setState(prev => ({ ...prev, error: null }))
  }, [])

  useEffect(() => {
    fetchAllTransactions()
  }, [fetchAllTransactions])

  return {
    // State
    transactions: state.transactions,
    loading: state.loading,
    error: state.error,
    totalCount: state.totalCount,
    
    // Methods
    fetchAllTransactions,
    refetch,
    clearError
  }
}