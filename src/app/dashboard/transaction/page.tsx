// src/app/dashboard/transaction/page.tsx
'use client'

import { useAllTransactions } from '@/hooks/useDashboard'
import { useState, useMemo } from 'react'
import Link from 'next/link'

// Helper functions
const formatDate = (dateString: string): string => {
  return new Date(dateString).toLocaleDateString('id-ID', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const getStatusBadge = (status: string): string => {
  const baseClasses = "px-3 py-1 rounded-full text-sm font-semibold transition-all duration-200"
  
  switch (status.toLowerCase()) {
    case 'completed':
    case 'selesai':
      return `${baseClasses} bg-emerald-100 text-emerald-800 border border-emerald-200`
    case 'pending':
    case 'menunggu':
      return `${baseClasses} bg-amber-100 text-amber-800 border border-amber-200`
    case 'processing':
    case 'diproses':
      return `${baseClasses} bg-blue-100 text-blue-800 border border-blue-200`
    case 'cancelled':
    case 'dibatalkan':
      return `${baseClasses} bg-rose-100 text-rose-800 border border-rose-200`
    default:
      return `${baseClasses} bg-slate-100 text-slate-800 border border-slate-200`
  }
}

const getStatusIcon = (status: string): string => {
  switch (status.toLowerCase()) {
    case 'completed':
    case 'selesai':
      return '✅'
    case 'pending':
    case 'menunggu':
      return '⏳'
    case 'processing':
    case 'diproses':
      return '🔄'
    case 'cancelled':
    case 'dibatalkan':
      return '❌'
    default:
      return '📄'
  }
}


// Loading Skeleton
const LoadingSkeleton = () => (
  <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50/30 p-6">
    <div className="max-w-7xl mx-auto">
      <div className="animate-pulse space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <div className="h-8 bg-slate-200 rounded w-64 mb-2"></div>
            <div className="h-4 bg-slate-200 rounded w-48"></div>
          </div>
          <div className="h-10 bg-slate-200 rounded w-32"></div>
        </div>
        <div className="h-12 bg-slate-200 rounded-lg"></div>
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-6 border-b border-slate-200">
            <div className="h-4 bg-slate-200 rounded w-32"></div>
          </div>
          <div className="p-6 space-y-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="flex items-center justify-between py-4">
                <div className="flex items-center space-x-4 flex-1">
                  <div className="h-12 w-12 bg-slate-200 rounded-full"></div>
                  <div className="space-y-2 flex-1">
                    <div className="h-4 bg-slate-200 rounded w-3/4"></div>
                    <div className="h-3 bg-slate-200 rounded w-1/2"></div>
                  </div>
                </div>
                <div className="h-8 bg-slate-200 rounded w-24"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  </div>
)

// Error Display
const ErrorDisplay = ({ error, onRetry, onDismiss }: { 
  error: string; 
  onRetry: () => void; 
  onDismiss: () => void;
}) => (
  <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50/30 p-6">
    <div className="max-w-7xl mx-auto">
      <div className="bg-white rounded-2xl shadow-sm border border-rose-200 p-6">
        <div className="flex items-start space-x-4">
          <div className="flex-shrink-0">
            <div className="w-12 h-12 bg-rose-100 rounded-full flex items-center justify-center">
              <span className="text-rose-600 text-xl">⚠️</span>
            </div>
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-rose-900">Error loading transactions</h3>
            <p className="text-rose-700 mt-1">{error}</p>
            <div className="flex space-x-3 mt-4">
              <button
                onClick={onRetry}
                className="px-4 py-2 bg-rose-600 text-white rounded-lg hover:bg-rose-700 transition-colors duration-200 font-medium text-sm"
              >
                Try Again
              </button>
              <button
                onClick={onDismiss}
                className="px-4 py-2 text-rose-600 hover:text-rose-800 font-medium text-sm transition-colors duration-200"
              >
                Dismiss
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
)

// Empty State
const EmptyState = ({ searchTerm }: { searchTerm: string }) => (
  <div className="text-center py-16">
    <div className="w-24 h-24 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
      <span className="text-3xl">📋</span>
    </div>
    <h3 className="text-xl font-semibold text-slate-900 mb-2">No transactions found</h3>
    <p className="text-slate-600 max-w-sm mx-auto">
      {searchTerm 
        ? 'No transactions match your search criteria. Try adjusting your search terms.' 
        : 'There are no transactions available at the moment. Check back later.'
      }
    </p>
  </div>
)

// Transaction Card Component untuk mobile view
const TransactionCard = ({ transaction }: { transaction: any }) => (
  <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 hover:shadow-md transition-all duration-200">
    <div className="flex items-start justify-between mb-4">
      <div className="flex-1">
        <div className="flex items-center space-x-3 mb-2">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white font-semibold text-sm">
            {transaction.patient_name.charAt(0)}
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-slate-900 truncate">{transaction.patient_name}</h3>
  
          </div>
        </div>
        
        <div className="grid grid-cols-2 gap-4 text-sm mb-4">
          <div>
            <span className="text-slate-500">Hospital:</span>
            <p className="font-medium text-slate-900 truncate">{transaction.hospital_name || 'Not specified'}</p>
          </div>
          <div>
            <span className="text-slate-500">Access Type:</span>
            <p className="font-medium text-slate-900 truncate">{transaction.access_type || '-'}</p>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className={getStatusBadge(transaction.status)}>
              {getStatusIcon(transaction.status)} {transaction.status_display}
            </span>
          </div>
          <span className="text-sm text-slate-500 whitespace-nowrap">
            {formatDate(transaction.created_at)}
          </span>
        </div>
      </div>
    </div>
    
    <div className="flex items-center justify-between pt-4 border-t border-slate-100">
      <div className="text-sm text-slate-600 space-y-1">
        <div className="flex items-center space-x-2">
          <span className="text-slate-400">👨‍⚕️</span>
          <span className="truncate">Dr. {transaction.doctor_name || 'Not assigned'}</span>
        </div>
        <div className="flex items-center space-x-2">
          <span className="text-slate-400">👩‍⚕️</span>
          <span className="truncate">Nurse {transaction.nurse_name || 'Not assigned'}</span>
        </div>
      </div>
      <Link 
        href={`/dashboard/transaction/new/${transaction.id_ecg_transaction}`}
        className="flex-shrink-0 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 font-medium text-sm flex items-center space-x-2 whitespace-nowrap"
      >
        <span>View Details</span>
        <span>→</span>
      </Link>
    </div>
  </div>
)

// Transaction Table Component untuk desktop view
const TransactionTable = ({ transactions, searchTerm }: { 
  transactions: any[]; 
  searchTerm: string;
}) => {
  const filteredTransactions = useMemo(() => 
    transactions.filter(transaction =>
      transaction.patient_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      transaction.hospital_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      transaction.id_ecg_transaction.toLowerCase().includes(searchTerm.toLowerCase()) ||
      transaction.status_display.toLowerCase().includes(searchTerm.toLowerCase())
    ),
    [transactions, searchTerm]
  )

  return (
    <>
      {/* Desktop Table */}
      <div className="hidden lg:block overflow-x-auto">
        <div className="min-w-full inline-block align-middle">
          <div className="overflow-hidden rounded-2xl shadow-sm border border-slate-200">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700 uppercase tracking-wider w-1/5">
                    Patient & Medical Record
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700 uppercase tracking-wider w-1/6">
                    Hospital
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700 uppercase tracking-wider w-1/5">
                    Medical Team
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700 uppercase tracking-wider w-1/6">
                    Status
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700 uppercase tracking-wider w-1/6">
                    Created Date
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700 uppercase tracking-wider w-1/8">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-200">
                {filteredTransactions.map((transaction) => (
                  <tr key={transaction.id_ecg_transaction} className="hover:bg-slate-50/50 transition-colors duration-150">
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-3 min-w-0">
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white font-semibold text-sm flex-shrink-0">
                          {transaction.patient_name.charAt(0)}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-sm font-semibold text-slate-900 truncate">
                            {transaction.patient_name}
                          </div>
                      
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-slate-900 font-medium truncate">
                        {transaction.hospital_name || 'Not specified'}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-slate-900 space-y-1">
                        <div className="flex items-center space-x-2">
                          <span className="text-slate-400 flex-shrink-0">👨‍⚕️</span>
                          <span className="truncate">{transaction.doctor_name || 'Not assigned'}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <span className="text-slate-400 flex-shrink-0">👩‍⚕️</span>
                          <span className="truncate">{transaction.nurse_name || 'Not assigned'}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={getStatusBadge(transaction.status)}>
                        {getStatusIcon(transaction.status)} {transaction.status_display}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600 whitespace-nowrap">
                      {formatDate(transaction.created_at)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <Link 
                        href={`/dashboard/transaction/new/${transaction.id_ecg_transaction}`}
                        className="inline-flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 font-medium text-sm whitespace-nowrap"
                      >
                        <span>View Details</span>
                        <span>→</span>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Mobile Cards */}
      <div className="lg:hidden space-y-4">
        {filteredTransactions.map((transaction) => (
          <TransactionCard key={transaction.id_ecg_transaction} transaction={transaction} />
        ))}
      </div>
      
      {/* Results Count */}
      {filteredTransactions.length > 0 && (
        <div className="mt-6 px-4 py-3 bg-slate-50 rounded-xl border border-slate-200">
          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-700">
              Showing <span className="font-semibold text-slate-900">{filteredTransactions.length}</span> of{' '}
              <span className="font-semibold text-slate-900">{transactions.length}</span> transactions
            </span>
            {searchTerm && (
              <span className="text-slate-500">
                Filtered by: "{searchTerm}"
              </span>
            )}
          </div>
        </div>
      )}
    </>
  )
}

// Main Component
export default function TransactionPage() {
  const { transactions, loading, error, totalCount, refetch, clearError } = useAllTransactions()
  const [searchTerm, setSearchTerm] = useState('')

  if (loading) return <LoadingSkeleton />
  
  if (error) return <ErrorDisplay error={error} onRetry={refetch} onDismiss={clearError} />

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50/30 p-4 sm:p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-8">
          <div className="mb-4 lg:mb-0">
            <h1 className="text-3xl font-bold text-slate-900 mb-2">Transaction History</h1>
            <p className="text-slate-600 text-lg">
              Total <span className="font-semibold text-blue-600">{totalCount}</span> transactions recorded
            </p>
          </div>
          
          <button
            onClick={() => refetch()}
            className="inline-flex items-center space-x-3 px-6 py-3 bg-white text-slate-700 rounded-xl border border-slate-200 hover:border-slate-300 hover:shadow-sm transition-all duration-200 font-medium"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            <span>Refresh Data</span>
          </button>
        </div>

        {/* Search Section */}
        <div className="mb-8">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
            <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-end justify-between">
              <div className="flex-1 w-full">
                <label htmlFor="search" className="block text-sm font-medium text-slate-700 mb-2">
                  Search Transactions
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <svg className="h-5 w-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                  </div>
                  <input
                    id="search"
                    type="text"
                    placeholder="Search by patient name, hospital, medical record ID, or status..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="block w-full pl-10 pr-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-slate-50/50 transition-all duration-200"
                  />
                </div>
                <p className="mt-2 text-sm text-slate-500">
                  Search through patient names, hospital names, medical record IDs, and transaction status
                </p>
              </div>
              
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm('')}
                  className="px-4 py-3 text-slate-600 hover:text-slate-800 font-medium text-sm transition-colors duration-200 whitespace-nowrap"
                >
                  Clear Search
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Transactions Section */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 bg-slate-50/50">
            <h2 className="text-lg font-semibold text-slate-900">
              All Transactions
            </h2>
          </div>
          
          <div className="p-6">
            {transactions.length === 0 ? (
              <EmptyState searchTerm={searchTerm} />
            ) : (
              <TransactionTable transactions={transactions} searchTerm={searchTerm} />
            )}
          </div>
        </div>
      </div>
    </div>
  )
}