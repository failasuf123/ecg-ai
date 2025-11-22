'use client'

import { useState, useEffect, useCallback } from 'react'
import { useParams, useRouter } from 'next/navigation'
import {
  FaArrowLeft,
  FaNotesMedical,
  FaHeartbeat,
  FaClock,
  FaCheckCircle,
  FaExclamationTriangle,
  FaSpinner,
} from 'react-icons/fa'
import { FaCloudUploadAlt, FaCamera } from 'react-icons/fa'
import { useTransactionDetail, useECGUpload } from '@/hooks/useTransaction'
import { UploadDropzone, useUploadThing } from '@/utils/uploadthing'
import SideInformation from './_components/SideInformation'
import { AIResult, TransactionDetail, ECGFile } from '@/types/Transaction'
import CameraUpload from './_components/CameraUpload'

interface UploadedFile {
  ufsUrl?: string
  url?: string
  key?: string
  size?: number
  type?: string
  name?: string
}

export default function TransactionDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { id } = params
  const { loading, error, getTransactionDetail } = useTransactionDetail()
  const { uploadECGFile, processAIPrediction } = useECGUpload()

  const [transaction, setTransaction] = useState<TransactionDetail | null>(null)
  const [aiResults, setAiResults] = useState<AIResult[]>([])
  const [ecgFiles, setEcgFiles] = useState<ECGFile[]>([])
  const [activeTab, setActiveTab] = useState<'info' | 'ecg' | 'results'>('info')
  const [uploadMode, setUploadMode] = useState<'upload' | 'camera'>('upload')

  const { startUpload } = useUploadThing('imageUploader', {
    onClientUploadComplete: (res) => {
      if (res && res.length > 0) {
        handleUploadSuccess(res[0])
      }
    },
    onUploadError: (error) => {
      alert(`Upload Error: ${error.message}`)
    },
  })

  const handleCameraUploadSuccess = async (fileUrl: string, transactionId: string) => {
    await loadTransactionDetail(transactionId);
    await handleAIPrediction(fileUrl, transactionId);
  };

  const handleCameraUploadError = (error: Error) => {
    alert(`Error: ${error.message}`);
  };

  const handleUploadSuccess = async (uploadedFile: UploadedFile) => {
    try {
      const fileUrl = uploadedFile.ufsUrl || uploadedFile.url || uploadedFile.key

      if (!fileUrl) {
        throw new Error('Upload berhasil tetapi URL tidak ditemukan')
      }

      // Gunakan helper function untuk save ke database
      const saveResult = await uploadECGFile({
        transaction_id: id as string,
        file_type: 'ECG_IMAGE',
        storage_path: fileUrl,
        content_type: 'image/jpeg',
        file_size: uploadedFile.size
          ? `${(uploadedFile.size / 1024 / 1024).toFixed(2)} MB`
          : 'Unknown',
        
      })

      if (saveResult.success) {
        alert('Foto berhasil diupload dan diproses!')
        
        // Refresh data dan proses AI prediction
        if (id) {
          await loadTransactionDetail(id as string)
          await handleAIPrediction(fileUrl, id as string)
        }
      } else {
        throw new Error(saveResult.message || 'Gagal menyimpan metadata file')
      }
    } catch  {
      alert(`Error upload file`)
    }
  };

  const handleAIPrediction = async (fileUrl: string, transactionId: string) => {
    try {
      const result = await processAIPrediction({
        file_url: fileUrl,
        transaction_id: transactionId,
      })

      if (result.success) {
        alert('Prediksi AI berhasil diproses!')
        loadTransactionDetail(transactionId)
      } else {
        throw new Error(result.message || 'Gagal memproses prediksi AI')
      }
    } catch  {
      alert(`Error AI Prediction`)
    }
  }

  
  useEffect(() => {
    if (id) {
      loadTransactionDetail(id as string)
    }
  }, [id])




  // 🆕 Perbaikan: Gunakan useCallback untuk menghindari dependency warning
  const loadTransactionDetail = useCallback(async (transactionId: string) => {
    try {
      const result = await getTransactionDetail(transactionId)
      if (result.success && result.data) {
        setTransaction(result.data.transaction)
        setEcgFiles(result.data.ecg_files || [])
        setAiResults(result.data.ai_results || [])
      }
    } catch (error: unknown) {
      console.error('Failed to load transaction detail:', error)
      alert('Failed to load transaction detail')
    }
  }, [getTransactionDetail])

  // 🆕 Perbaikan: Tambahkan loadTransactionDetail ke dependency array
  useEffect(() => {
    if (id) {
      loadTransactionDetail(id as string)
    }
  }, [id, loadTransactionDetail])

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
      // case 'doctor_review':
      //   return 'bg-orange-100 text-orange-800'
      case 'doctor_review':
        return 'bg-emerald-100 text-emerald-800'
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
        // return <FaClock className="w-4 h-4" />
        return <FaCheckCircle className="w-4 h-4" />
    }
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
                          {ecgFiles.map((file: ECGFile) => (
                            <div
                              key={file.id_ecg_file}
                              className="bg-white border border-gray-200 rounded-xl p-4 sm:p-6 hover:shadow-md transition-all duration-200"
                            >
                              <div className="flex items-center justify-between mb-3">
                                <div className="flex items-center gap-3">
                                  <div className="p-2 bg-blue-50 rounded-lg">
                                    <FaHeartbeat className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600" />
                                  </div>
                                  <div>
                                    <h4 className="font-semibold text-gray-900 text-sm sm:text-base">
                                      {file.file_type || 'ECG File'}
                                    </h4>
                                    <p className="text-xs text-gray-500 mt-1">
                                      {file.content_type}
                                    </p>
                                  </div>
                                </div>
                                <span className="text-xs sm:text-sm text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
                                  {file.file_size}
                                </span>
                              </div>
                              <p className="text-xs sm:text-sm text-gray-600 mb-4">
                                📅 Uploaded:{' '}
                                {new Date(file.created_at).toLocaleString(
                                  'id-ID',
                                )}
                              </p>
                              <div className="flex gap-2">
                                <a
                                  href={file.storage_path}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="flex-1 px-3 py-2 bg-blue-600 text-white text-xs sm:text-sm rounded-lg hover:bg-blue-700 transition-colors font-medium text-center"
                                >
                                  👁️ Lihat File
                                </a>
                                {/* <a
                                  href={file.storage_path}
                                  download
                                  className="flex-1 px-3 py-2 border border-gray-300 text-gray-700 text-xs sm:text-sm rounded-lg hover:bg-gray-50 transition-colors font-medium text-center"
                                >
                                  ⬇️ Download
                                </a> */}
                              </div>
                            </div>
                          ))}
                        </div>
                        <div className="border-t pt-6">
                          <button className="w-full sm:w-auto px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl hover:from-blue-700 hover:to-blue-800 transition-all duration-200 font-semibold text-sm sm:text-base shadow-lg hover:shadow-xl flex items-center gap-2 justify-center">
                            <FaHeartbeat className="w-4 h-4" />
                            Upload File ECG Baru
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="text-center py-2">
                        {/* Switch Button */}
                        <div className="flex items-center justify-center mb-3">
                          <div className="bg-white rounded-2xl p-2 border inline-flex">
                            <button
                              onClick={() => setUploadMode('upload')}
                              className={`px-6 py-3 rounded-xl font-semibold transition-all duration-200 flex items-center gap-2 ${
                                uploadMode === 'upload'
                                  ? 'bg-blue-600 text-white shadow-md'
                                  : 'text-gray-600 hover:text-gray-800'
                              }`}
                            >
                              <FaCloudUploadAlt className="w-4 h-4" />
                              Upload <span className="hidden md:block">File</span> 
                            </button>
                            <button
                              onClick={() => setUploadMode('camera')}
                              className={`px-6 py-3 rounded-xl font-semibold transition-all duration-200 flex items-center gap-2 ${
                                uploadMode === 'camera'
                                  ? 'bg-gray-800 text-white shadow-md'
                                  : 'text-gray-600 hover:text-gray-800'
                              }`}
                            >
                              <FaCamera className="w-4 h-4" />
                              Ambil Foto
                            </button>
                          </div>
                        </div>

                        {/* Tampilkan komponen berdasarkan mode */}
                        {uploadMode === 'upload' ? (
                          <div className="mb-6 sm:mb-8">
                            <UploadDropzone
                              className="border-3 border-dashed border-blue-200 bg-blue-50/50 rounded-2xl p-6 sm:p-8 hover:border-blue-300 hover:bg-blue-50 transition-all duration-300 ut-label:text-lg ut-label:font-semibold ut-label:text-gray-900 ut-button:bg-blue-600 ut-button:ut-readying:bg-blue-400 ut-button:ut-uploading:bg-blue-400 ut-button:hover:bg-blue-700"
                              endpoint="imageUploader"
                              onClientUploadComplete={async (res) => {
                                if (res && res.length > 0) {
                                  const uploadedFile = res[0]
                                  try {
                                    // Gunakan helper function
                                    const saveResult = await uploadECGFile({
                                      transaction_id: id as string,
                                      file_type: 'ECG_IMAGE',
                                      storage_path: uploadedFile.url,
                                      content_type: uploadedFile.type,
                                      file_size: `${(uploadedFile.size / 1024 / 1024).toFixed(2)} MB`,
                                      // file_name: uploadedFile.name,
                                    })
                  
                                    if (saveResult.success) {
                                      alert('File berhasil diupload!')
                                      loadTransactionDetail(id as string)
                                      // Gunakan helper function untuk AI prediction
                                      await handleAIPrediction(
                                        saveResult.data!.storage_path,
                                        id as string,
                                      )
                                    } else {
                                      alert(`Gagal: ${saveResult.message}`)
                                    }
                                  } catch  {
                                    alert(`Error`)
                                  }
                                }
                              }}
                              onUploadError={(error: Error) => {
                                alert(`Upload Error: ${error.message}`)
                              }}
                              config={{
                                mode: 'auto',
                              }}
                            />
                          </div>
                        ) : (
                          <CameraUpload
                            transactionId={id as string}
                            onUploadSuccess={handleCameraUploadSuccess}
                            onUploadError={handleCameraUploadError}
                            onCancel={() => setUploadMode('upload')}
                            startUpload={startUpload}
                          />
                        )}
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
                        {aiResults.map((result) => (
                          <div
                            key={result.id_ai_result}
                            className="bg-white border rounded-lg p-4 sm:p-6"
                          >
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-3 sm:mb-4">
                              <div className="sm:text-right">
                                <div className="flex items-center gap-2">
                                  <span
                                    className={`px-2 sm:px-3 py-1 rounded-full text-xs sm:text-sm font-medium ${
                                      result.confidence >= 0.8
                                        ? 'bg-green-100 text-green-800'
                                        : result.confidence >= 0.6
                                          ? 'bg-yellow-100 text-yellow-800'
                                          : 'bg-red-100 text-red-800'
                                    }`}
                                  >
                                    Confidence:{' '}
                                    {(result.confidence * 100).toFixed(2)}%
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
                                <div className="flex flex-col gap-2">
                                  <div>
                                    Confidence: {result.result_json.confidence}
                                  </div>
                                  <div>
                                    Predicted Class:{' '}
                                    {result.result_json.predicted_class}{' '}
                                    {result.result_json.predicted_class === 0
                                      ? '(Normal EF)'
                                      : '(Reduced EF)'}
                                  </div>
                                  <div>URL: {result.result_json.url}</div>
                                </div>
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
                {/* {(transaction.status === 'ai_completed' ||
                  transaction.status === 'completed') && (
                  <button className="w-full sm:w-auto px-4 sm:px-6 py-2 sm:py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium text-sm sm:text-base">
                    Download Laporan
                  </button>
                )} */}
              </div>
            </div>
          </div>

          {/* Sidebar - Now comes after main content on mobile */}
          <SideInformation transaction={transaction} />
        </div>
      </div>
    </div>
  )
}