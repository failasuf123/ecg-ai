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
  FaSpinner
} from 'react-icons/fa'
import { useTransactionDetail } from '@/hooks/useTransaction'

interface TransactionDetail {
  id_ecg_transaction: string;
  patient: {
    id_patient: string;
    name: string;
    no_medical_record: string;
    hospital?: string;
  };
  hospital?: {
    id_hospital: string;
    name: string;
    address?: string;
  };
  hospital_name?: string;
  hospital_address?: string;
  nurse?: {
    id_user: string;
    name: string;
    email: string;
  };
  nurse_name?: string;
  nurse_email?: string;
  doctor?: {
    id_user: string;
    name: string;
    email: string;
  };
  doctor_name?: string;
  doctor_email?: string;
  is_hospital_request: boolean;
  is_referred: boolean;
  status: string;
  status_display: string;
  created_at: string;
  notes_nurse_to_doctor?: string;
}

interface AIResult {
  id_ai_result: string;
  id_ai_model: string;
  ai_model_name: string;
  ai_model_version: string;
  result_json: string;
  confidence: number;
  result_narrative: string;
}

export default function TransactionDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { id } = params
  const { loading, error, getTransactionDetail } = useTransactionDetail()
  
  const [transaction, setTransaction] = useState<TransactionDetail | null>(null)
  const [aiResults, setAiResults] = useState<AIResult[]>([])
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
      minute: '2-digit'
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
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Terjadi Kesalahan</h2>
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
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Transaksi Tidak Ditemukan</h2>
          <p className="text-gray-600 mb-6">Transaksi yang Anda cari tidak ditemukan.</p>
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
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-4">
              <button
                onClick={() => router.back()}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <FaArrowLeft className="w-5 h-5 text-gray-600" />
              </button>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Detail Transaksi ECG</h1>
                <p className="text-gray-600 text-sm">ID: {transaction.id_ecg_transaction}</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <span className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(transaction.status)}`}>
                {getStatusIcon(transaction.status)}
                {transaction.status_display}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-sm border p-6 space-y-6">
              {/* Transaction Info */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <FaCalendarAlt className="w-5 h-5 text-blue-600" />
                  Informasi Transaksi
                </h3>
                <div className="space-y-3">
                  <div>
                    <p className="text-sm text-gray-500">Tanggal Dibuat</p>
                    <p className="text-gray-900 font-medium">{formatDate(transaction.created_at)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Jenis Transaksi</p>
                    <p className="text-gray-900 font-medium">
                      {transaction.is_hospital_request ? 'Transaksi Rumah Sakit' : 'Transaksi Individu'}
                    </p>
                  </div>
                  {transaction.is_referred && (
                    <div>
                      <p className="text-sm text-gray-500">Rujukan</p>
                      <p className="text-gray-900 font-medium">Dirujuk</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Patient Info */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <FaUser className="w-5 h-5 text-green-600" />
                  Data Pasien
                </h3>
                <div className="space-y-3">
                  <div>
                    <p className="text-sm text-gray-500">Nama Pasien</p>
                    <p className="text-gray-900 font-medium">{transaction.patient.name}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">No. Rekam Medis</p>
                    <p className="text-gray-900 font-medium">{transaction.patient.no_medical_record}</p>
                  </div>
                </div>
              </div>

              {/* Medical Staff */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <FaStethoscope className="w-5 h-5 text-purple-600" />
                  Tenaga Medis
                </h3>
                <div className="space-y-3">
                  {transaction.nurse_name && (
                    <div>
                      <p className="text-sm text-gray-500">Perawat</p>
                      <p className="text-gray-900 font-medium">{transaction.nurse_name}</p>
                      {transaction.nurse_email && (
                        <p className="text-sm text-gray-500">{transaction.nurse_email}</p>
                      )}
                    </div>
                  )}
                  {transaction.doctor_name && (
                    <div>
                      <p className="text-sm text-gray-500">Dokter</p>
                      <p className="text-gray-900 font-medium">{transaction.doctor_name}</p>
                      {transaction.doctor_email && (
                        <p className="text-sm text-gray-500">{transaction.doctor_email}</p>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Hospital Info */}
              {transaction.hospital_name && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                    <FaHospital className="w-5 h-5 text-red-600" />
                    Rumah Sakit
                  </h3>
                  <div className="space-y-3">
                    <div>
                      <p className="text-sm text-gray-500">Nama Rumah Sakit</p>
                      <p className="text-gray-900 font-medium">{transaction.hospital_name}</p>
                    </div>
                    {transaction.hospital_address && (
                      <div>
                        <p className="text-sm text-gray-500">Alamat</p>
                        <p className="text-gray-900 font-medium text-sm">{transaction.hospital_address}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Main Content Area */}
          <div className="lg:col-span-2">
            {/* Tab Navigation */}
            <div className="bg-white rounded-2xl shadow-sm border mb-6">
              <div className="border-b">
                <nav className="flex -mb-px">
                  <button
                    onClick={() => setActiveTab('info')}
                    className={`flex items-center gap-2 px-6 py-4 border-b-2 font-medium text-sm ${
                      activeTab === 'info'
                        ? 'border-blue-500 text-blue-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    <FaNotesMedical className="w-4 h-4" />
                    Informasi Lengkap
                  </button>
                  <button
                    onClick={() => setActiveTab('ecg')}
                    className={`flex items-center gap-2 px-6 py-4 border-b-2 font-medium text-sm ${
                      activeTab === 'ecg'
                        ? 'border-blue-500 text-blue-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    <FaHeartbeat className="w-4 h-4" />
                    Data ECG
                  </button>
                  <button
                    onClick={() => setActiveTab('results')}
                    className={`flex items-center gap-2 px-6 py-4 border-b-2 font-medium text-sm ${
                      activeTab === 'results'
                        ? 'border-blue-500 text-blue-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    <FaCheckCircle className="w-4 h-4" />
                    Hasil AI
                  </button>
                </nav>
              </div>

              {/* Tab Content */}
              <div className="p-6">
                {activeTab === 'info' && (
                  <div className="space-y-6">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">Detail Transaksi</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="bg-gray-50 rounded-lg p-4">
                          <p className="text-sm text-gray-500">ID Transaksi</p>
                          <p className="text-gray-900 font-mono">{transaction.id_ecg_transaction}</p>
                        </div>
                        <div className="bg-gray-50 rounded-lg p-4">
                          <p className="text-sm text-gray-500">Status</p>
                          <div className="flex items-center gap-2">
                            <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(transaction.status)}`}>
                              {getStatusIcon(transaction.status)}
                              {transaction.status_display}
                            </span>
                          </div>
                        </div>
                        <div className="bg-gray-50 rounded-lg p-4">
                          <p className="text-sm text-gray-500">Jenis Layanan</p>
                          <p className="text-gray-900">AI ECG Analysis</p>
                        </div>
                        <div className="bg-gray-50 rounded-lg p-4">
                          <p className="text-sm text-gray-500">Tipe Transaksi</p>
                          <p className="text-gray-900">
                            {transaction.is_hospital_request ? 'Rumah Sakit' : 'Individu'}
                          </p>
                        </div>
                      </div>
                    </div>

                    {transaction.notes_nurse_to_doctor && (
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">Catatan untuk Dokter</h3>
                        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                          <p className="text-gray-700">{transaction.notes_nurse_to_doctor}</p>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {activeTab === 'ecg' && (
                  <div className="text-center py-12">
                    <FaHeartbeat className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">Upload Gambar ECG</h3>
                    <p className="text-gray-600 mb-6">
                      {transaction.status === 'unprocessed' 
                        ? 'Upload gambar ECG untuk memulai analisis AI'
                        : 'Gambar ECG sedang/sudah diproses'
                      }
                    </p>
                    
                    {transaction.status === 'unprocessed' && (
                      <div className="flex justify-center gap-4">
                        <button className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium">
                          Upload Gambar
                        </button>
                        <button className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium">
                          Ambil Foto
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {activeTab === 'results' && (
                  <div>
                    {aiResults.length > 0 ? (
                      <div className="space-y-6">
                        <h3 className="text-lg font-semibold text-gray-900">Hasil Analisis AI</h3>
                        {aiResults.map((result, index) => (
                          <div key={result.id_ai_result} className="bg-white border rounded-lg p-6">
                            <div className="flex items-center justify-between mb-4">
                              <div>
                                <h4 className="font-semibold text-gray-900">
                                  {result.ai_model_name} v{result.ai_model_version}
                                </h4>
                                <p className="text-sm text-gray-500">Model AI</p>
                              </div>
                              <div className="text-right">
                                <div className="flex items-center gap-2">
                                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                                    result.confidence >= 8 
                                      ? 'bg-green-100 text-green-800'
                                      : result.confidence >= 6
                                      ? 'bg-yellow-100 text-yellow-800'
                                      : 'bg-red-100 text-red-800'
                                  }`}>
                                    Confidence: {(result.confidence * 10).toFixed(1)}%
                                  </span>
                                </div>
                              </div>
                            </div>
                            
                            <div className="mb-4">
                              <p className="text-sm text-gray-500 mb-2">Narasi Hasil</p>
                              <p className="text-gray-900 bg-gray-50 rounded-lg p-4">
                                {result.result_narrative}
                              </p>
                            </div>
                            
                            <div>
                              <p className="text-sm text-gray-500 mb-2">Data Lengkap</p>
                              <div className="bg-gray-900 text-green-400 rounded-lg p-4 font-mono text-sm overflow-x-auto">
                                <pre>{JSON.stringify(JSON.parse(result.result_json), null, 2)}</pre>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-12">
                        <FaSpinner className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">
                          {transaction.status === 'unprocessed' 
                            ? 'Belum Ada Hasil' 
                            : 'Menunggu Hasil Analisis'
                          }
                        </h3>
                        <p className="text-gray-600">
                          {transaction.status === 'unprocessed' 
                            ? 'Upload gambar ECG terlebih dahulu untuk memulai analisis'
                            : 'Hasil analisis AI akan muncul di sini setelah proses selesai'
                          }
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-between items-center">
              <button
                onClick={() => router.back()}
                className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium flex items-center gap-2"
              >
                <FaArrowLeft className="w-4 h-4" />
                Kembali
              </button>
              
              <div className="flex gap-3">
                {transaction.status === 'unprocessed' && (
                  <button className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium">
                    Upload ECG
                  </button>
                )}
                {(transaction.status === 'ai_completed' || transaction.status === 'completed') && (
                  <button className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium">
                    Download Laporan
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}