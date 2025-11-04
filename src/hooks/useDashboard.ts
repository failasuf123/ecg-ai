// src/hooks/useDashboard.ts
import { useState, useEffect } from 'react'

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

interface ApiSuccessResponse<T> {
  success: true
  data: T
  message?: string
  total_recent?: number
}

interface ApiErrorResponse {
  success: false
  message?: string
  detail?: string
  error?: string
}

type ApiResponse<T> = ApiSuccessResponse<T> | ApiErrorResponse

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

  // Helper function untuk handle error response
  const handleErrorResponse = (response: Response, result: any): string => {
    if (result.detail) return result.detail
    if (result.message) return result.message
    if (result.error) return result.error
    return `HTTP error! status: ${response.status}`
  }

  // Fetch dashboard summary
  const fetchDashboardSummary = async (): Promise<DashboardSummary | null> => {
    try {
      setDashboardState(prev => ({ ...prev, loading: true, error: null }))

      const response = await fetch('/api/dashboard/summary')
      const result: ApiResponse<DashboardSummary> = await response.json()

      if (!response.ok) {
        const errorMessage = handleErrorResponse(response, result)
        throw new Error(errorMessage)
      }

      if ('success' in result && result.success && 'data' in result) {
        setDashboardState(prev => ({ ...prev, summary: result.data }))
        return result.data
      } else {
        throw new Error('Invalid response format from server')
      }
    } catch (error: any) {
      const errorMessage = error.message || 'Error fetching dashboard summary'
      setDashboardState(prev => ({ ...prev, error: errorMessage }))
      console.error('Error in fetchDashboardSummary:', error)
      return null
    } finally {
      setDashboardState(prev => ({ ...prev, loading: false }))
    }
  }

  // Fetch recent transactions
  const fetchRecentTransactions = async (): Promise<RecentTransaction[] | null> => {
    try {
      setDashboardState(prev => ({ ...prev, loading: true, error: null }))

      const response = await fetch('/api/dashboard/recent-transactions')
      const result: ApiResponse<RecentTransaction[]> = await response.json()

      if (!response.ok) {
        const errorMessage = handleErrorResponse(response, result)
        throw new Error(errorMessage)
      }

      if ('success' in result && result.success && 'data' in result) {
        setDashboardState(prev => ({ ...prev, recentTransactions: result.data }))
        return result.data
      } else {
        throw new Error('Invalid response format from server')
      }
    } catch (error: any) {
      const errorMessage = error.message || 'Error fetching recent transactions'
      setDashboardState(prev => ({ ...prev, error: errorMessage }))
      console.error('Error in fetchRecentTransactions:', error)
      return null
    } finally {
      setDashboardState(prev => ({ ...prev, loading: false }))
    }
  }

  // Fetch all dashboard data
  const fetchDashboardData = async (): Promise<{
    summary: DashboardSummary | null
    recentTransactions: RecentTransaction[] | null
  }> => {
    try {
      setDashboardState(prev => ({ ...prev, loading: true, error: null }))

      const [summary, transactions] = await Promise.all([
        fetchDashboardSummary(),
        fetchRecentTransactions()
      ])

      return {
        summary,
        recentTransactions: transactions
      }
    } catch (error: any) {
      const errorMessage = error.message || 'Error fetching dashboard data'
      setDashboardState(prev => ({ ...prev, error: errorMessage }))
      console.error('Error in fetchDashboardData:', error)
      return { summary: null, recentTransactions: null }
    } finally {
      setDashboardState(prev => ({ ...prev, loading: false }))
    }
  }

  // Clear error
  const clearError = () => {
    setDashboardState(prev => ({ ...prev, error: null }))
  }

  // Refresh data
  const refreshData = async () => {
    return await fetchDashboardData()
  }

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