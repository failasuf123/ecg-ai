// src/app/dashboard/page.tsx
'use client'

import { useEffect } from 'react'
import {
  FaHeartbeat,
  FaChartLine,
  FaCalendarCheck,
  FaStethoscope,
  FaBuilding,
} from 'react-icons/fa'
import { useDashboard } from '@/hooks/useDashboard'
import Link from 'next/link'

export default function DashboardPage() {
  const {
    summary,
    recentTransactions,
    loading,
    error,
    fetchDashboardData,
    refreshData,
  } = useDashboard()

  useEffect(() => {
    fetchDashboardData()
  }, [fetchDashboardData])

  // Stats data berdasarkan API response
  const stats = [
    {
      title: 'Transaksi Hari Ini',
      value: summary?.today_transactions_count?.toString() || '0',
      icon: FaChartLine,
      color: 'bg-blue-500',
      change: 'Update real-time',
    },
    {
      title: '30 Hari Terakhir',
      value: summary?.last_30_days_transactions_count?.toString() || '0',
      icon: FaCalendarCheck,
      color: 'bg-green-500',
      change: 'Total bulan ini',
    },
    {
      title: 'Ditugaskan ke Saya',
      value: summary?.assigned_transactions_count?.toString() || '0',
      icon: FaStethoscope,
      color: 'bg-purple-500',
      change: 'Perlu review dokter',
    },
    {
      title: 'Transaksi Baru',
      value: recentTransactions?.length?.toString() || '0',
      icon: FaHeartbeat,
      color: 'bg-orange-500',
      change: '15 transaksi terbaru',
    },
  ]

  // Helper function untuk status badge
  const getStatusBadge = (status: string) => {
    const statusConfig: { [key: string]: { color: string; text: string } } = {
      unprocessed: {
        color: 'bg-gray-100 text-gray-800',
        text: 'Belum Diproses',
      },
      processing: {
        color: 'bg-blue-100 text-blue-800',
        text: 'Sedang Diproses AI',
      },
      failed: { color: 'bg-red-100 text-red-800', text: 'Gagal Diproses AI' },
      ai_completed: {
        color: 'bg-emerald-100 text-emerald-800', text: 'Transaksi Individu Selesai' 
      },
      // ai_completed: {
      //   color: 'bg-green-100 text-green-800',
      //   text: 'Hasil AI Selesai',
      // },
      sent_to_doctor: {
        color: 'bg-yellow-100 text-yellow-800',
        text: 'Dikirim ke Dokter',
      },
      doctor_review: {
        color: 'bg-emerald-100 text-emerald-800', text: 'Transaksi Organisasi Selesai' 
      },
      // doctor_review: {
      //   color: 'bg-purple-100 text-purple-800',
      //   text: 'Sedang Direview',
      // },
      completed: { color: 'bg-emerald-100 text-emerald-800', text: 'Selesai' },
    }

    return (
      statusConfig[status] || {
        color: 'bg-gray-100 text-gray-800',
        text: status,
      }
    )
  }

  // Helper function untuk access type badge
  const getAccessTypeBadge = (accessType: string) => {
    const accessConfig: {
      [key: string]: { color: string; text: string; description: string }
    } = {
      self_created_individual: {
        color: 'bg-blue-50 text-blue-700 border border-blue-200',
        text: 'Dibuat Sendiri',
        description: 'Anda membuat transaksi untuk diri sendiri',
      },
      self_created_assigned: {
        color: 'bg-green-50 text-green-700 border border-green-200',
        text: 'Dibuat & Ditugaskan',
        description: 'Anda membuat dan menugaskan ke dokter lain',
      },
      assigned_to_me: {
        color: 'bg-purple-50 text-purple-700 border border-purple-200',
        text: 'Ditugaskan ke Saya',
        description: 'Ditugaskan oleh perawat lain',
      },
      self_involved: {
        color: 'bg-orange-50 text-orange-700 border border-orange-200',
        text: 'Terlibat Langsung',
        description: 'Anda terlibat dalam transaksi ini',
      },
    }

    return (
      accessConfig[accessType] || {
        color: 'bg-gray-50 text-gray-700 border border-gray-200',
        text: accessType,
        description: 'Akses tidak diketahui',
      }
    )
  }

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse">
          {/* Welcome Banner Skeleton */}
          <div className="bg-gray-200 rounded-2xl p-6 mb-8 h-24"></div>

          {/* Stats Grid Skeleton */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {[1, 2, 3, 4].map((item) => (
              <div key={item} className="bg-gray-200 rounded-xl p-6 h-32"></div>
            ))}
          </div>

          {/* Content Skeleton */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-gray-200 rounded-xl p-6 h-96"></div>
            <div className="bg-gray-200 rounded-xl p-6 h-96"></div>
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="p-6">
        <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-red-800 mb-8">
          <h1 className="text-xl font-bold mb-2">Error Loading Dashboard</h1>
          <p className="mb-4">{error}</p>
          <button
            onClick={refreshData}
            className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors"
          >
            Coba Lagi
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-800 rounded-2xl p-6 text-white mb-8 shadow-lg">
        <div className="flex flex-col md:flex-row-reverse justify-between items-start gap-2">
          <button
            onClick={refreshData}
            className="bg-white/20 hover:bg-white/30 text-white text-xs px-2 md:px-4 py-1 md:py-2 rounded-lg transition-colors flex items-center gap-2 curspr-pointer"
          >
            <FaChartLine className="w-4 h-4" />
            Refresh
          </button>
          <div>
            <h1 className="hidden md:block text-2xl font-bold mb-2">
              Selamat Datang, {summary?.user_name || 'User'}!
            </h1>
            <h1 className="md:hidden text-xl font-bold mb-2">
              Selamat Datang,
            </h1>
            <h1 className="md:hidden text-xl font-bold mb-2">
              {summary?.user_name || 'User'}!
            </h1>
            <p className="text-blue-100 text-sm md:text-base">
              {summary?.assigned_transactions_count &&
              summary.assigned_transactions_count > 0
                ? `Anda memiliki ${summary.assigned_transactions_count} transaksi yang perlu direview.`
                : 'Semua sistem berjalan dengan baik. Tidak ada transaksi yang menunggu review.'}
            </p>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, index) => {
          const Icon = stat.icon
          return (
            <div
              key={index}
              className="bg-white rounded-xl p-6 shadow-sm border border-blue-100 hover:shadow-md transition-shadow duration-200"
            >
              {/* Buat tampilan md keatas */}
              <div className="hidden md:flex flex justify-between items-start">
                <div>
                  <p className="text-gray-600 text-sm font-medium">
                    {stat.title}
                  </p>
                  <p className="text-2xl font-bold text-gray-900 mt-2">
                    {stat.value}
                  </p>
                  <p className="text-blue-600 text-xs mt-1">{stat.change}</p>
                </div>
                <div className={`${stat.color} p-3 rounded-xl`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
              </div>

              {/* Buat mobile */}

              <div className=" md:hidden flex flex-col justify-center items-center gap-2">
                <div className="flex flex-row gap-3 items-center justify-center">
                  <div className={`${stat.color} p-2 rounded-xl `}>
                    <Icon className="w-4 h-4 text-white" />
                  </div>
                  <p className="text-2xl font-bold text-gray-900 ">
                    {stat.value}
                  </p>
                </div>

                <div>
                  <p className="text-gray-700 text-xs font-semibold text-center">
                    {stat.title}
                  </p>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Transactions */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-blue-100">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-gray-900">
              Transaksi Terbaru
            </h2>
            <span className="text-sm text-gray-500">
              {recentTransactions.length} transaksi
            </span>
          </div>

          {recentTransactions.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <FaHeartbeat className="w-12 h-12 mx-auto mb-4 text-gray-300" />
              <p>Belum ada transaksi terbaru</p>
            </div>
          ) : (
            <div className="space-y-4 max-h-96 overflow-y-auto">
              {recentTransactions.map((transaction) => {
                const statusBadge = getStatusBadge(transaction.status)
                const accessBadge = getAccessTypeBadge(transaction.access_type)

                return (
                  <Link
                    key={transaction.id_ecg_transaction}
                    href={`/dashboard/transaction/new/${transaction.id_ecg_transaction}`}
                    className="block" // Important: membuat Link menjadi block element
                  >
                    <div className="flex items-start space-x-4 p-3 hover:bg-blue-50 rounded-lg transition-all duration-200 border border-gray-100 hover:border-blue-200 hover:shadow-sm group cursor-pointer">
                      {/* Status Indicator */}
                      <div
                        className={`w-3 h-3 rounded-full mt-2 flex-shrink-0 ${
                          transaction.status === 'completed'
                            ? 'bg-green-500'
                            : transaction.status === 'sent_to_doctor'
                              ? 'bg-yellow-500'
                              : transaction.status === 'failed'
                                ? 'bg-red-500'
                                : 'bg-blue-500'
                        }`}
                      />

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        {/* Header with patient name and status */}
                        <div className="flex items-start justify-between mb-1">
                          <p className="font-semibold text-gray-900 truncate group-hover:text-blue-600 transition-colors">
                            {transaction.patient_name}
                          </p>
                          <span
                            className={`px-2 py-1 text-xs rounded-full ${statusBadge.color} flex-shrink-0 ml-2`}
                          >
                            {statusBadge.text}
                          </span>
                        </div>

                        {/* Organization and Access Type */}
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                          {transaction.hospital_name && (
                            <span className="text-xs text-gray-600 bg-gray-100 px-2 py-1 rounded border">
                              🏥 {transaction.hospital_name}
                            </span>
                          )}
                          <span
                            className={`px-2 py-1 text-xs rounded-full ${accessBadge.color} border`}
                          >
                            {transaction.access_type === 'hospital'
                              ? '🏥 Organisasi'
                              : '👤 Individu'}
                          </span>
                        </div>

                        {/* Medical Staff and Date */}
                        <div className="flex items-center justify-between text-xs text-gray-500 mt-2">
                          <div className="flex items-center gap-1 flex-wrap">
                            {/* Jika perawat ada dan NAMANYA BERBEDA dari dokter → tampilkan */}
                            {transaction.nurse_name &&
                              transaction.nurse_name !==
                                transaction.doctor_name && (
                                <span className="bg-blue-50 px-2 py-1 rounded">
                                  👨‍⚕️ {transaction.nurse_name}
                                </span>
                              )}

                            {/* Titik pemisah hanya tampil jika kedua nama ada & berbeda */}
                            {transaction.nurse_name &&
                              transaction.doctor_name &&
                              transaction.nurse_name !==
                                transaction.doctor_name && (
                                <span className="mx-1 text-gray-300">•</span>
                              )}

                            {/* Dokter selalu tampil jika ada */}
                            {transaction.doctor_name && (
                              <span className="bg-purple-50 px-2 py-1 rounded">
                                👩‍⚕️ {transaction.doctor_name}
                              </span>
                            )}

                            {/* Jika keduanya tidak ada */}
                            {!transaction.nurse_name &&
                              !transaction.doctor_name && (
                                <span className="text-gray-400 italic">
                                  Belum ada tenaga medis
                                </span>
                              )}
                          </div>

                          <span className="bg-gray-50 px-2 py-1 rounded border flex-shrink-0 ml-2">
                            📅{' '}
                            {new Date(
                              transaction.created_at,
                            ).toLocaleDateString('id-ID')}
                          </span>
                        </div>

                        {/* Hover Arrow Indicator */}
                        <div className="flex justify-end mt-2">
                          <span className="text-blue-500 opacity-0 group-hover:opacity-100 transition-opacity duration-200 text-xs flex items-center gap-1">
                            Lihat detail
                            <svg
                              className="w-3 h-3"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M9 5l7 7-7 7"
                              />
                            </svg>
                          </span>
                        </div>
                      </div>
                    </div>
                  </Link>
                )
              })}
            </div>
          )}
        </div>

        {/* Quick Actions & Summary */}
        <div className="space-y-8">
          {/* Quick Actions */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-blue-100">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Aksi Cepat
            </h2>
            <div className="grid grid-cols-2 gap-4">
              {/* <button
                className="p-4 border-2 border-dashed border-blue-200 rounded-xl text-blue-600 hover:bg-blue-50 transition-colors duration-200 flex flex-col items-center justify-center"
                onClick={() => (window.location.href = '/transactions/new')}
              >
                <FaHeartbeat className="w-8 h-8 mb-2" />
                <span className="font-medium text-sm text-center">
                  Buat Transaksi ECG
                </span>
              </button> */}

              <button
                className="p-4 border-2 border-dashed border-blue-200 rounded-xl text-blue-600 hover:bg-blue-50 transition-colors duration-200 flex flex-col items-center justify-center"
                onClick={() => (window.location.href = '/dashboard/transaction')}
              >
                <FaChartLine className="w-8 h-8 mb-2" />
                <span className="font-medium text-sm text-center">
                  Lihat Semua Transaksi
                </span>
              </button>
              <button
                className="p-4 border-2 border-dashed border-blue-200 rounded-xl text-blue-600 hover:bg-blue-50 transition-colors duration-200 flex flex-col items-center justify-center"
                onClick={() => (window.location.href = '/dashboard/organization')}
              >
                <FaBuilding className="w-8 h-8 mb-2" />
                <span className="font-medium text-sm text-center">
                  Organisasi
                </span>
              </button>
            </div>
          </div>

          {/* Summary Info */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-blue-100">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Ringkasan Sistem
            </h2>
            <div className="space-y-3">
              <div className="flex justify-between items-center py-2 border-b border-gray-100">
                <span className="text-gray-600">User Aktif</span>
                <span className="font-medium">{summary?.user_name || '-'}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-gray-100">
                <span className="text-gray-600">Transaksi Aktif Hari Ini</span>
                <span className="font-medium text-blue-600">
                  {summary?.today_transactions_count || 0}
                </span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-gray-100">
                <span className="text-gray-600">Perlu Review</span>
                <span className="font-medium text-orange-600">
                  {summary?.assigned_transactions_count || 0}
                </span>
              </div>
              <div className="flex justify-between items-center py-2">
                <span className="text-gray-600">Total 30 Hari</span>
                <span className="font-medium text-green-600">
                  {summary?.last_30_days_transactions_count || 0}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
