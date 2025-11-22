// src/app/dashboard/transaction/page.tsx
'use client'

import { useAllTransactions } from '@/hooks/useDashboard'
import { useState, useMemo } from 'react'
import Link from 'next/link'

interface Transaction {
  id_ecg_transaction: string
  patient_name: string
  hospital_name?: string
  doctor_name?: string
  status: string
  status_display: string
  created_at: string
}

const getStatusBadge = (status: string): string => {
  const baseClasses = 'px-2 py-1 rounded-full text-xs font-medium'

  switch (status.toLowerCase()) {
    case 'completed':
    case 'selesai':
      return `${baseClasses} bg-emerald-100 text-emerald-800`
    case 'pending':
    case 'menunggu':
      return `${baseClasses} bg-amber-100 text-amber-800`
    case 'processing':
    case 'diproses':
      return `${baseClasses} bg-blue-100 text-blue-800`
    case 'cancelled':
    case 'dibatalkan':
      return `${baseClasses} bg-rose-100 text-rose-800`
    default:
      return `${baseClasses} bg-slate-100 text-slate-800`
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

// Simplified Loading Skeleton
const LoadingSkeleton = () => (
  <div className="min-h-screen bg-slate-50 p-4">
    <div className="max-w-7xl mx-auto">
      <div className="animate-pulse space-y-4">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <div className="h-6 bg-slate-200 rounded w-40 mb-2"></div>
            <div className="h-4 bg-slate-200 rounded w-32"></div>
          </div>
          <div className="h-10 bg-slate-200 rounded w-24"></div>
        </div>

        {/* Search */}
        <div className="h-12 bg-slate-200 rounded-lg"></div>

        {/* Cards */}
        {[...Array(5)].map((_, i) => (
          <div
            key={i}
            className="bg-white rounded-lg p-4 border border-slate-200"
          >
            <div className="flex items-center space-x-3 mb-3">
              <div className="h-10 w-10 bg-slate-200 rounded-full"></div>
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-slate-200 rounded w-3/4"></div>
                <div className="h-3 bg-slate-200 rounded w-1/2"></div>
              </div>
            </div>
            <div className="h-6 bg-slate-200 rounded w-20 mb-2"></div>
            <div className="h-8 bg-slate-200 rounded w-full"></div>
          </div>
        ))}
      </div>
    </div>
  </div>
)

// Simplified Error Display
const ErrorDisplay = ({
  error,
  onRetry,
}: {
  error: string
  onRetry: () => void
}) => (
  <div className="min-h-screen bg-slate-50 p-4 flex items-center justify-center">
    <div className="bg-white rounded-lg p-6 border border-rose-200 max-w-sm w-full text-center">
      <div className="w-12 h-12 bg-rose-100 rounded-full flex items-center justify-center mx-auto mb-4">
        <span className="text-rose-600 text-xl">⚠️</span>
      </div>
      <h3 className="text-lg font-semibold text-rose-900 mb-2">Error</h3>
      <p className="text-rose-700 text-sm mb-4">{error}</p>
      <button
        onClick={onRetry}
        className="w-full px-4 py-2 bg-rose-600 text-white rounded-lg hover:bg-rose-700 font-medium"
      >
        Try Again
      </button>
    </div>
  </div>
)

// Simplified Empty State
const EmptyState = ({ searchTerm }: { searchTerm: string }) => (
  <div className="text-center py-8">
    <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
      <span className="text-2xl">📋</span>
    </div>
    <h3 className="text-lg font-semibold text-slate-900 mb-2">
      {searchTerm ? 'No transactions found' : 'No transactions'}
    </h3>
    <p className="text-slate-600 text-sm">
      {searchTerm
        ? 'Try different search terms'
        : 'Transactions will appear here once created'}
    </p>
  </div>
)

// Clean Mobile-First Transaction Card
const TransactionCard = ({ transaction }: { transaction: Transaction }) => (
  <div className="bg-white rounded-lg border border-slate-200 p-4 mb-3">
    {/* Header */}
    <div className="flex items-start justify-between mb-3">
      <div className="flex items-center space-x-3 flex-1 min-w-0">
        <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white font-semibold text-sm flex-shrink-0">
          {transaction.patient_name.charAt(0)}
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="font-semibold text-slate-900 truncate text-sm">
            {transaction.patient_name}
          </h3>
          <p className="text-slate-500 text-xs truncate mt-1">
            {transaction.hospital_name || 'No hospital'}
          </p>
        </div>
      </div>
      <span className={getStatusBadge(transaction.status)}>
        {getStatusIcon(transaction.status)}
      </span>
    </div>

    {/* Details */}
    <div className="grid grid-cols-2 gap-3 text-xs mb-3">
      <div>
        <span className="text-slate-500">Doctor:</span>
        <p className="font-medium text-slate-900 truncate">
          {transaction.doctor_name || 'Not assigned'}
        </p>
      </div>
      <div>
        <span className="text-slate-500">Date:</span>
        <p className="font-medium text-slate-900">
          {new Date(transaction.created_at).toLocaleDateString('id-ID')}
        </p>
      </div>
    </div>

    {/* Action */}
    <div className="flex justify-between items-center pt-3 border-t border-slate-100">
      <span className="text-slate-500 text-xs">
        ID: {transaction.id_ecg_transaction}
      </span>
      <Link
        href={`/dashboard/transaction/new/${transaction.id_ecg_transaction}`}
        className="px-3 py-2 bg-blue-600 text-white rounded-lg text-xs font-medium hover:bg-blue-700"
      >
        View Details
      </Link>
    </div>
  </div>
)

// Clean Transaction Table untuk desktop
const TransactionTable = ({
  transactions,
  searchTerm,
}: {
  transactions: Transaction[]
  searchTerm: string
}) => {
  const filteredTransactions = useMemo(
    () =>
      transactions.filter(
        (transaction) =>
          transaction.patient_name
            .toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          transaction.hospital_name
            ?.toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          transaction.id_ecg_transaction
            .toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          transaction.status_display
            .toLowerCase()
            .includes(searchTerm.toLowerCase()),
      ),
    [transactions, searchTerm],
  )

  return (
    <>
      {/* Desktop Table - Simple dan Clean */}
      <div className="hidden md:block">
        <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="text-left p-3 text-xs font-semibold text-slate-700">
                  Patient
                </th>
                <th className="text-left p-3 text-xs font-semibold text-slate-700">
                  Hospital
                </th>
                <th className="text-left p-3 text-xs font-semibold text-slate-700">
                  Status
                </th>
                <th className="text-left p-3 text-xs font-semibold text-slate-700">
                  Date
                </th>
                <th className="text-left p-3 text-xs font-semibold text-slate-700">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredTransactions.map((transaction) => (
                <tr
                  key={transaction.id_ecg_transaction}
                  className="hover:bg-slate-50"
                >
                  <td className="p-3">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white font-semibold text-xs">
                        {transaction.patient_name.charAt(0)}
                      </div>
                      <div>
                        <div className="font-medium text-slate-900 text-sm">
                          {transaction.patient_name}
                        </div>
                        <div className="text-slate-500 text-xs">
                          {transaction.doctor_name || 'No doctor'}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="p-3 text-sm text-slate-900">
                    {transaction.hospital_name || 'Not specified'}
                  </td>
                  <td className="p-3">
                    <span className={getStatusBadge(transaction.status)}>
                      {getStatusIcon(transaction.status)}{' '}
                      {transaction.status_display}
                    </span>
                  </td>
                  <td className="p-3 text-sm text-slate-600">
                    {new Date(transaction.created_at).toLocaleDateString(
                      'id-ID',
                    )}
                  </td>
                  <td className="p-3">
                    <Link
                      href={`/dashboard/transaction/new/${transaction.id_ecg_transaction}`}
                      className="px-3 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700"
                    >
                      View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Cards */}
      <div className="md:hidden">
        {filteredTransactions.map((transaction) => (
          <TransactionCard
            key={transaction.id_ecg_transaction}
            transaction={transaction}
          />
        ))}
      </div>

      {/* Simple Results Count */}
      {filteredTransactions.length > 0 && (
        <div className="mt-4 p-3 bg-slate-50 rounded-lg border border-slate-200">
          <div className="text-sm text-slate-700">
            Showing {filteredTransactions.length} of {transactions.length}{' '}
            transactions
            {searchTerm && (
              <span className="text-slate-500 ml-2">
                for &quot;{searchTerm}&quot;
              </span>
            )}
          </div>
        </div>
      )}
    </>
  )
}

// Clean Main Component
export default function TransactionPage() {
  const { transactions, loading, error, totalCount, refetch } =
    useAllTransactions()
  const [searchTerm, setSearchTerm] = useState('')

  if (loading) return <LoadingSkeleton />

  if (error) return <ErrorDisplay error={error} onRetry={refetch} />

  return (
    <div className="min-h-screen bg-slate-50 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Simple Header */}
        <div className="mb-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-slate-900 mb-1">
                Transactions
              </h1>
              <p className="text-slate-600">{totalCount} total transactions</p>
            </div>

            <button
              onClick={() => refetch()}
              className="flex items-center space-x-2 px-4 py-2 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 text-slate-700 font-medium"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                />
              </svg>
              <span>Refresh</span>
            </button>
          </div>
        </div>

        {/* Simple Search */}
        <div className="mb-6">
          <div className="bg-white rounded-lg border border-slate-300 p-4">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <svg
                  className="h-4 w-4 text-slate-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
              </div>
              <input
                type="text"
                placeholder="Search transactions..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="block w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
              />
            </div>
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="mt-2 text-sm text-blue-600 hover:text-blue-800 font-medium"
              >
                Clear search
              </button>
            )}
          </div>
        </div>

        {/* Transactions List */}
        <div className="bg-white rounded-lg border border-slate-300">
          <div className="p-4 border-b border-slate-300">
            <h2 className="font-semibold text-slate-900">Transaction List</h2>
          </div>

          <div className="p-4">
            {transactions.length === 0 ? (
              <EmptyState searchTerm={searchTerm} />
            ) : (
              // 🆕 Tambahkan type assertion
              <TransactionTable
                transactions={transactions as Transaction[]}
                searchTerm={searchTerm}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
