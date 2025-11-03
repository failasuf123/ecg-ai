'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import {
  FaArrowLeft,
  FaUser,
  FaHospital,
  FaStethoscope,
  FaNotesMedical,
  FaCalendarAlt,
  FaIdCard,
  FaHeartbeat,
  FaClock,
  FaCheckCircle,
  FaExclamationTriangle,
  FaSpinner,
} from 'react-icons/fa'
import { useTransactionDetail } from '@/hooks/useTransaction'

interface TransactionDetail {
  id_ecg_transaction: string
  patient: {
    id_patient: string
    name: string
    no_medical_record: string
    hospital?: string
  }
  hospital?: {
    id_hospital: string
    name: string
    address?: string
  }
  hospital_name?: string
  hospital_address?: string
  nurse?: {
    id_user: string
    name: string
    email: string
  }
  nurse_name?: string
  nurse_email?: string
  doctor?: {
    id_user: string
    name: string
    email: string
  }
  doctor_name?: string
  doctor_email?: string
  is_hospital_request: boolean
  is_referred: boolean
  status: string
  status_display: string
  created_at: string
  notes_nurse_to_doctor?: string
  is_image_uploaded: boolean
  is_ai_result_exist: boolean
}

interface AIResult {
  id_ai_result: string
  id_ai_model: string
  ai_model_name: string
  ai_model_version: string
  result_json: string
  confidence: number
  result_narrative: string
}

interface ECGFile {
  id_ecg_file: string
  file_type: string
  storage_path: string
  content_type: string
  file_size: string
  created_at: string
}

export default function TransactionDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { id } = params
  const { loading, error, getTransactionDetail } = useTransactionDetail()

  const [transaction, setTransaction] = useState<TransactionDetail | null>(null)
  const [aiResults, setAiResults] = useState<AIResult[]>([])
  const [ecgFiles, setEcgFiles] = useState<ECGFile[]>([])
  const [activeTab, setActiveTab] = useState<'info' | 'ecg' | 'results'>('info')

  useEffect(() => {
    if (id) {
      loadTransactionDetail(id as string)
    }
  }, [id])

  const loadTransactionDetail = async (transactionId: string) => {
    try {
      const result = await getTransactionDetail(transactionId)
      if (result.success && result.data) {
        setTransaction(result.data.transaction)
        setEcgFiles(result.data.ecg_files || [])
        setAiResults(result.data.ai_results || [])
      }
    } catch (err) {
      console.error('Failed to load transaction detail:', err)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'unprocessed':
        return 'bg-gray-100 text-gray-800'
      case 'processing':
        return 'bg-blue-100 text-blue-800'
      case 'failed':
        return 'bg-red-100 text-red-800'
      case 'ai_completed':
        return 'bg-green-100 text-green-800'
      case 'sent_to_doctor':
        return 'bg-purple-100 text-purple-800'
      case 'doctor_review':
        return 'bg-orange-100 text-orange-800'
      case 'completed':
        return 'bg-emerald-100 text-emerald-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'unprocessed':
        return <FaClock className="w-4 h-4" />
      case 'processing':
        return <FaSpinner className="w-4 h-4 animate-spin" />
      case 'failed':
        return <FaExclamationTriangle className="w-4 h-4" />
      case 'ai_completed':
      case 'completed':
        return <FaCheckCircle className="w-4 h-4" />
      default:
        return <FaClock className="w-4 h-4" />
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('id-ID', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <FaSpinner className="w-12 h-12 text-blue-600 animate-spin mx-auto mb-4" />
          <p className="text-gray-600 text-lg">Memuat detail transaksi...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full mx-4">
          <div className="text-center">
            <FaExclamationTriangle className="w-16 h-16 text-red-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Terjadi Kesalahan
            </h2>
            <p className="text-gray-600 mb-6">{error}</p>
            <button
              onClick={() => router.back()}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
            >
              Kembali
            </button>
          </div>
        </div>
      </div>
    )
  }

  if (!transaction) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <FaExclamationTriangle className="w-16 h-16 text-yellow-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Transaksi Tidak Ditemukan
          </h2>
          <p className="text-gray-600 mb-6">
            Transaksi yang Anda cari tidak ditemukan.
          </p>
          <button
            onClick={() => router.push('/')}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
          >
            Kembali ke Beranda
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <div className="bg-white shadow-sm border-b py-2">
        <div className="max-w-7xl mx-auto px-1 md:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-4">
              <button
                onClick={() => router.back()}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <FaArrowLeft className="w-5 h-5 text-gray-600" />
              </button>
              <div className="flex flex-col gap-1 items-start justify-center">
                <div>
                  <h1 className="text-lg md:text-2xl font-bold text-gray-900">
                    Detail Transaksi ECG
                  </h1>
                </div>
              <div className="flex items-center gap-3">
                <span
                  className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs sm:text-sm font-medium ${getStatusColor(transaction.status)}`}
                >
                  {getStatusIcon(transaction.status)}
                  {transaction.status_display}
                </span>
              </div>
              </div>

            </div>
          </div>
        </div>
      </div>

      {/* Main Content - Reversed order for mobile */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <div className="flex flex-col lg:grid lg:grid-cols-3 gap-6 sm:gap-8">
          {/* Main Content Area - Now comes first on mobile */}
          <div className="lg:col-span-2 order-1 lg:order-2">
            {/* Tab Navigation - Mobile optimized */}
            <div className="bg-white rounded-2xl sm:rounded-2xl shadow-sm border mb-6">
              <div className="border-b">
                <nav className="flex overflow-x-auto -mb-px">
                  <button
                    onClick={() => setActiveTab('info')}
                    className={`flex items-center gap-2 px-4 sm:px-6 py-3 sm:py-4 border-b-2 font-medium text-xs sm:text-sm whitespace-nowrap ${
                      activeTab === 'info'
                        ? 'border-blue-500 text-blue-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    <FaNotesMedical className="w-3 h-3 sm:w-4 sm:h-4" />
                    Informasi Lengkap
                  </button>
                  <button
                    onClick={() => setActiveTab('ecg')}
                    className={`flex items-center gap-2 px-4 sm:px-6 py-3 sm:py-4 border-b-2 font-medium text-xs sm:text-sm whitespace-nowrap ${
                      activeTab === 'ecg'
                        ? 'border-blue-500 text-blue-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    <FaHeartbeat className="w-3 h-3 sm:w-4 sm:h-4" />
                    Data ECG
                  </button>
                  <button
                    onClick={() => setActiveTab('results')}
                    className={`flex items-center gap-2 px-4 sm:px-6 py-3 sm:py-4 border-b-2 font-medium text-xs sm:text-sm whitespace-nowrap ${
                      activeTab === 'results'
                        ? 'border-blue-500 text-blue-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    <FaCheckCircle className="w-3 h-3 sm:w-4 sm:h-4" />
                    Hasil AI
                  </button>
                </nav>
              </div>

              {/* Tab Content */}
              <div className="p-4 sm:p-6">
                {activeTab === 'info' && (
                  <div className="space-y-4 sm:space-y-6">
                    <div>
                      <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-3 sm:mb-4">
                        Detail Transaksi
                      </h3>
                      <div className="grid grid-cols-1 gap-3 sm:gap-4">
                        <div className="bg-gray-50 rounded-lg p-3 sm:p-4">
                          <p className="text-xs sm:text-sm text-gray-500">
                            Status
                          </p>
                          <div className="flex items-center gap-2 mt-1">
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(transaction.status)}`}
                            >
                              {getStatusIcon(transaction.status)}
                              {transaction.status_display}
                            </span>
                          </div>
                        </div>
                        <div className="bg-gray-50 rounded-lg p-3 sm:p-4">
                          <p className="text-xs sm:text-sm text-gray-500">
                            Jenis Layanan
                          </p>
                          <p className="text-gray-900 text-sm sm:text-base">
                            AI ECG Analysis
                          </p>
                        </div>
                        <div className="bg-gray-50 rounded-lg p-3 sm:p-4">
                          <p className="text-xs sm:text-sm text-gray-500">
                            Tipe Transaksi
                          </p>
                          <p className="text-gray-900 text-sm sm:text-base">
                            {transaction.is_hospital_request
                              ? 'Rumah Sakit'
                              : 'Individu'}
                          </p>
                        </div>
                      </div>
                    </div>

                    {transaction.notes_nurse_to_doctor && (
                      <div>
                        <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-3 sm:mb-4">
                          Catatan untuk Dokter
                        </h3>
                        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 sm:p-4">
                          <p className="text-gray-700 text-sm sm:text-base">
                            {transaction.notes_nurse_to_doctor}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {activeTab === 'ecg' && (
                  <div>
                    {transaction.is_image_uploaded ? (
                      <div className="space-y-4 sm:space-y-6">
                        <h3 className="text-base sm:text-lg font-semibold text-gray-900">
                          File ECG Terupload
                        </h3>
                        <div className="grid grid-cols-1 gap-3 sm:gap-4">
                          {ecgFiles.map((file: any) => (
                            <div
                              key={file.id_ecg_file}
                              className="bg-white border rounded-lg p-3 sm:p-4"
                            >
                              <div className="flex items-center justify-between mb-2">
                                <h4 className="font-medium text-gray-900 text-sm sm:text-base">
                                  {file.file_type}
                                </h4>
                                <span className="text-xs sm:text-sm text-gray-500">
                                  {file.file_size}
                                </span>
                              </div>
                              <p className="text-xs sm:text-sm text-gray-600 mb-3">
                                Uploaded:{' '}
                                {new Date(file.created_at).toLocaleString(
                                  'id-ID',
                                )}
                              </p>
                              <div className="flex gap-2">
                                <button className="px-3 py-1 bg-blue-600 text-white text-xs sm:text-sm rounded hover:bg-blue-700 transition-colors">
                                  Lihat
                                </button>
                                <button className="px-3 py-1 border border-gray-300 text-gray-700 text-xs sm:text-sm rounded hover:bg-gray-50 transition-colors">
                                  Download
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                        <div className="border-t pt-4">
                          <button className="w-full sm:w-auto px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium text-sm sm:text-base">
                            Upload File ECG Baru
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="text-center py-8 sm:py-12">
                        <FaHeartbeat className="w-12 h-12 sm:w-16 sm:h-16 text-gray-300 mx-auto mb-3 sm:mb-4" />
                        <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-2">
                          Upload Gambar ECG
                        </h3>
                        <p className="text-gray-600 text-sm sm:text-base mb-4 sm:mb-6">
                          Belum ada file ECG yang diupload. Upload gambar ECG
                          untuk memulai analisis AI.
                        </p>
                        <div className="flex flex-col sm:flex-row justify-center gap-3 sm:gap-4">
                          <button className="px-4 sm:px-6 py-2 sm:py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium text-sm sm:text-base">
                            Upload Gambar
                          </button>
                          <button className="px-4 sm:px-6 py-2 sm:py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium text-sm sm:text-base">
                            Ambil Foto
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {activeTab === 'results' && (
                  <div>
                    {aiResults.length > 0 ? (
                      <div className="space-y-4 sm:space-y-6">
                        <h3 className="text-base sm:text-lg font-semibold text-gray-900">
                          Hasil Analisis AI
                        </h3>
                        {aiResults.map((result, index) => (
                          <div
                            key={result.id_ai_result}
                            className="bg-white border rounded-lg p-4 sm:p-6"
                          >
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-3 sm:mb-4">
                              <div className="mb-2 sm:mb-0">
                                <h4 className="font-semibold text-gray-900 text-sm sm:text-base">
                                  {result.ai_model_name} v
                                  {result.ai_model_version}
                                </h4>
                                <p className="text-xs sm:text-sm text-gray-500">
                                  Model AI
                                </p>
                              </div>
                              <div className="sm:text-right">
                                <div className="flex items-center gap-2">
                                  <span
                                    className={`px-2 sm:px-3 py-1 rounded-full text-xs sm:text-sm font-medium ${
                                      result.confidence >= 8
                                        ? 'bg-green-100 text-green-800'
                                        : result.confidence >= 6
                                          ? 'bg-yellow-100 text-yellow-800'
                                          : 'bg-red-100 text-red-800'
                                    }`}
                                  >
                                    Confidence:{' '}
                                    {(result.confidence * 10).toFixed(1)}%
                                  </span>
                                </div>
                              </div>
                            </div>

                            <div className="mb-3 sm:mb-4">
                              <p className="text-xs sm:text-sm text-gray-500 mb-2">
                                Narasi Hasil
                              </p>
                              <p className="text-gray-900 bg-gray-50 rounded-lg p-3 sm:p-4 text-sm sm:text-base">
                                {result.result_narrative}
                              </p>
                            </div>

                            <div>
                              <p className="text-xs sm:text-sm text-gray-500 mb-2">
                                Data Lengkap
                              </p>
                              <div className="bg-gray-900 text-green-400 rounded-lg p-3 sm:p-4 font-mono text-xs sm:text-sm overflow-x-auto">
                                <pre>
                                  {JSON.stringify(
                                    JSON.parse(result.result_json),
                                    null,
                                    2,
                                  )}
                                </pre>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-8 sm:py-12">
                        <FaSpinner className="w-12 h-12 sm:w-16 sm:h-16 text-gray-300 mx-auto mb-3 sm:mb-4" />
                        <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-2">
                          {transaction.status === 'unprocessed'
                            ? 'Belum Ada Hasil'
                            : 'Menunggu Hasil Analisis'}
                        </h3>
                        <p className="text-gray-600 text-sm sm:text-base">
                          {transaction.status === 'unprocessed'
                            ? 'Upload gambar ECG terlebih dahulu untuk memulai analisis'
                            : 'Hasil analisis AI akan muncul di sini setelah proses selesai'}
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Action Buttons - Mobile optimized */}
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
              <button
                onClick={() => router.back()}
                className="px-4 sm:px-6 py-2 sm:py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium text-sm sm:text-base flex items-center gap-2 justify-center"
              >
                <FaArrowLeft className="w-3 h-3 sm:w-4 sm:h-4" />
                Kembali
              </button>

              <div className="flex gap-2 sm:gap-3">
                {transaction.status === 'unprocessed' && (
                  <button className="w-full sm:w-auto px-4 sm:px-6 py-2 sm:py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium text-sm sm:text-base">
                    Upload ECG
                  </button>
                )}
                {(transaction.status === 'ai_completed' ||
                  transaction.status === 'completed') && (
                  <button className="w-full sm:w-auto px-4 sm:px-6 py-2 sm:py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium text-sm sm:text-base">
                    Download Laporan
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Sidebar - Now comes after main content on mobile */}
          <div className="lg:col-span-1 order-2 lg:order-1">
            <div className="bg-white rounded-2xl shadow-sm border p-4 sm:p-6 space-y-4 sm:space-y-6">
              {/* Transaction Info */}
              <div>
                <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-3 sm:mb-4 flex items-center gap-2">
                  <FaCalendarAlt className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600" />
                  Informasi Transaksi
                </h3>
                <div className="space-y-2 sm:space-y-3">
                  <div>
                    <p className="text-xs sm:text-sm text-gray-500">
                      Tanggal Dibuat
                    </p>
                    <p className="text-gray-900 font-medium text-sm sm:text-base">
                      {formatDate(transaction.created_at)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs sm:text-sm text-gray-500">
                      Jenis Transaksi
                    </p>
                    <p className="text-gray-900 font-medium text-sm sm:text-base">
                      {transaction.is_hospital_request
                        ? 'Transaksi Rumah Sakit'
                        : 'Transaksi Individu'}
                    </p>
                  </div>
                  {transaction.is_referred && (
                    <div>
                      <p className="text-xs sm:text-sm text-gray-500">
                        Rujukan
                      </p>
                      <p className="text-gray-900 font-medium text-sm sm:text-base">
                        Dirujuk
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Patient Info */}
              <div>
                <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-3 sm:mb-4 flex items-center gap-2">
                  <FaUser className="w-4 h-4 sm:w-5 sm:h-5 text-green-600" />
                  Data Pasien
                </h3>
                <div className="space-y-2 sm:space-y-3">
                  <div>
                    <p className="text-xs sm:text-sm text-gray-500">
                      Nama Pasien
                    </p>
                    <p className="text-gray-900 font-medium text-sm sm:text-base">
                      {transaction.patient.name}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs sm:text-sm text-gray-500">
                      No. Rekam Medis
                    </p>
                    <p className="text-gray-900 font-medium text-sm sm:text-base">
                      {transaction.patient.no_medical_record}
                    </p>
                  </div>
                </div>
              </div>

              {/* Medical Staff */}
              <div>
                <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-3 sm:mb-4 flex items-center gap-2">
                  <FaStethoscope className="w-4 h-4 sm:w-5 sm:h-5 text-purple-600" />
                  Tenaga Medis
                </h3>
                <div className="space-y-2 sm:space-y-3">
                  {transaction.nurse_name && (
                    <div>
                      <p className="text-xs sm:text-sm text-gray-500">
                        Perawat
                      </p>
                      <p className="text-gray-900 font-medium text-sm sm:text-base">
                        {transaction.nurse_name}
                      </p>
                      {transaction.nurse_email && (
                        <p className="text-xs sm:text-sm text-gray-500">
                          {transaction.nurse_email}
                        </p>
                      )}
                    </div>
                  )}
                  {transaction.doctor_name && (
                    <div>
                      <p className="text-xs sm:text-sm text-gray-500">Dokter</p>
                      <p className="text-gray-900 font-medium text-sm sm:text-base">
                        {transaction.doctor_name}
                      </p>
                      {transaction.doctor_email && (
                        <p className="text-xs sm:text-sm text-gray-500">
                          {transaction.doctor_email}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Hospital Info */}
              {transaction.hospital_name && (
                <div>
                  <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-3 sm:mb-4 flex items-center gap-2">
                    <FaHospital className="w-4 h-4 sm:w-5 sm:h-5 text-red-600" />
                    Rumah Sakit
                  </h3>
                  <div className="space-y-2 sm:space-y-3">
                    <div>
                      <p className="text-xs sm:text-sm text-gray-500">
                        Nama Rumah Sakit
                      </p>
                      <p className="text-gray-900 font-medium text-sm sm:text-base">
                        {transaction.hospital_name}
                      </p>
                    </div>
                    {transaction.hospital_address && (
                      <div>
                        <p className="text-xs sm:text-sm text-gray-500">
                          Alamat
                        </p>
                        <p className="text-gray-900 font-medium text-xs sm:text-sm">
                          {transaction.hospital_address}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
