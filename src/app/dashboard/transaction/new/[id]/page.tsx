'use client'

import { useState, useEffect, useRef } from 'react'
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
import { useTransactionDetail } from '@/hooks/useTransaction'
import {UploadDropzone } from '@/utils/uploadthing'
import SideInformation from './_components/SideInformation'
import { AIResult, TransactionDetail, ECGFile } from '@/types/Transaction'

export default function TransactionDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { id } = params
  const { loading, error, getTransactionDetail } = useTransactionDetail()

  const [transaction, setTransaction] = useState<TransactionDetail | null>(null)
  const [aiResults, setAiResults] = useState<AIResult[]>([])
  const [ecgFiles, setEcgFiles] = useState<ECGFile[]>([])
  const [activeTab, setActiveTab] = useState<'info' | 'ecg' | 'results'>('info')

  // Tambahkan state ini di dalam component
  const [isCameraActive, setIsCameraActive] = useState(false)
  const [capturedImage, setCapturedImage] = useState<string | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  // Fungsi untuk mengaktifkan kamera
  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' }, // Gunakan kamera belakang
      })

      if (videoRef.current) {
        videoRef.current.srcObject = stream
      }
      setIsCameraActive(true)
    } catch (error) {
      console.error('Error accessing camera:', error)
      alert(
        'Tidak dapat mengakses kamera. Pastikan Anda memberikan izin akses kamera.',
      )
    }
  }

  // Fungsi untuk menonaktifkan kamera
  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream
      stream.getTracks().forEach((track) => track.stop())
      videoRef.current.srcObject = null
    }
    setIsCameraActive(false)
  }

  // Fungsi untuk mengambil foto
  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current
      const canvas = canvasRef.current
      const context = canvas.getContext('2d')

      // Set canvas size sama dengan video
      canvas.width = video.videoWidth
      canvas.height = video.videoHeight

      // Gambar frame video ke canvas
      context?.drawImage(video, 0, 0, canvas.width, canvas.height)

      // Convert ke data URL
      const imageDataUrl = canvas.toDataURL('image/jpeg')
      setCapturedImage(imageDataUrl)
      stopCamera()
    }
  }

  // Fungsi untuk mengambil ulang foto
  const retakePhoto = () => {
    setCapturedImage(null)
    startCamera()
  }

  // Fungsi untuk upload foto yang sudah diambil
  const uploadCapturedImage = async () => {
    if (!capturedImage) return

    setIsUploading(true)
    try {
      // Convert data URL ke Blob
      const response = await fetch(capturedImage)
      const blob = await response.blob()

      // Create File object dari Blob
      const file = new File([blob], 'ecg-photo.jpg', { type: 'image/jpeg' })

      // Upload ke UploadThing menggunakan fetch
      const formData = new FormData()
      formData.append('file', file)

      const uploadResponse = await fetch('/api/uploadthing', {
        method: 'POST',
        body: formData,
      })

      const uploadResult = await uploadResponse.json()

      if (uploadResult.success && uploadResult.data) {
        // Simpan metadata ke backend kita
        const saveResponse = await fetch('/api/transaction/upload-file', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            transaction_id: id,
            file_type: 'ECG_IMAGE',
            storage_path: uploadResult.data.url,
            content_type: 'image/jpeg',
            file_size: `${(file.size / 1024 / 1024).toFixed(2)} MB`,
          }),
        })

        const saveResult = await saveResponse.json()

        if (saveResult.success) {
          alert('Foto berhasil diupload!')
          setCapturedImage(null)
          loadTransactionDetail(id as string)
        } else {
          throw new Error(saveResult.message || 'Gagal menyimpan metadata')
        }
      } else {
        throw new Error('Upload ke UploadThing gagal')
      }
    } catch (error: any) {
      console.error('Upload error:', error)
      alert(`Error: ${error.message}`)
    } finally {
      setIsUploading(false)
    }
  }

  // Jangan lupa cleanup effect untuk kamera
  useEffect(() => {
    return () => {
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream
        stream.getTracks().forEach((track) => track.stop())
      }
    }
  }, [])

  useEffect(() => {
    if (id) {
      loadTransactionDetail(id as string)
    }
  }, [id])

  const processAIPrediction = async (fileUrl: string, transactionId: string) => {
    try {
      const response = await fetch('/api/transaction/ai-predict', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          file_url: fileUrl,
          transaction_id: transactionId,
        }),
      })

      const result = await response.json()
      if (result.success) {
        alert('Prediksi AI berhasil diproses!')
        loadTransactionDetail(transactionId)
      } else {
        throw new Error(result.message || 'Gagal memproses prediksi AI')
      }
    } catch (error: any) {
      console.error('AI Prediction error:', error)
      alert(`Error: ${error.message}`)
    }
  }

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
                                <a
                                  href={file.storage_path}
                                  download
                                  className="flex-1 px-3 py-2 border border-gray-300 text-gray-700 text-xs sm:text-sm rounded-lg hover:bg-gray-50 transition-colors font-medium text-center"
                                >
                                  ⬇️ Download
                                </a>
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
                      <div className="text-center py-8 sm:py-12">
                        {/* Header Section */}
                        <div className="mb-6 sm:mb-8">
                          <div className="inline-flex items-center gap-3 p-3 bg-blue-50 rounded-2xl mb-4">
                            <div className="p-2 bg-white rounded-xl shadow-sm">
                              <FaHeartbeat className="w-6 h-6 sm:w-8 sm:h-8 text-blue-600" />
                            </div>
                            <h3 className="text-xl sm:text-2xl font-bold text-gray-900">
                              Upload Gambar ECG
                            </h3>
                          </div>
                          <p className="text-gray-600 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed">
                            Belum ada file ECG yang diupload. Upload gambar ECG
                            Anda untuk memulai analisis AI yang akurat dan
                            cepat.
                          </p>
                        </div>

                        {/* Upload Dropzone Section */}
                        <div className="mb-6 sm:mb-8">
                          <UploadDropzone
                            className="border-3 border-dashed border-blue-200 bg-blue-50/50 rounded-2xl p-6 sm:p-8 hover:border-blue-300 hover:bg-blue-50 transition-all duration-300 ut-label:text-lg ut-label:font-semibold ut-label:text-gray-900 ut-button:bg-blue-600 ut-button:ut-readying:bg-blue-400 ut-button:ut-uploading:bg-blue-400 ut-button:hover:bg-blue-700"
                            endpoint="imageUploader"
                            onClientUploadComplete={async (res) => {
                              console.log('Files: ', res)
                              if (res && res.length > 0) {
                                const uploadedFile = res[0]
                                try {
                                  const uploadResponse = await fetch(
                                    '/api/transaction/upload-file',
                                    {
                                      method: 'POST',
                                      headers: {
                                        'Content-Type': 'application/json',
                                      },
                                      body: JSON.stringify({
                                        transaction_id: id,
                                        file_type: 'ECG_IMAGE',
                                        storage_path: uploadedFile.url,
                                        content_type: uploadedFile.type,
                                        file_size: `${(uploadedFile.size / 1024 / 1024).toFixed(2)} MB`,
                                      }),
                                    },
                                  )

                                  const uploadResult =
                                    await uploadResponse.json()
                                  if (uploadResult.success) {
                                    alert('File berhasil diupload!')
                                    loadTransactionDetail(id as string)
                                    processAIPrediction(uploadResult.data.storage_path, id as string)
                                  } else {
                                    alert(`Gagal: ${uploadResult.message}`)
                                  }
                                } catch (error: any) {
                                  alert(`Error: ${error.message}`)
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

                        {/* Divider */}
                        <div className="relative my-8">
                          <div className="absolute inset-0 flex items-center">
                            <div className="w-full border-t border-gray-300"></div>
                          </div>
                          <div className="relative flex justify-center text-sm">
                            <span className="px-4 bg-white text-gray-500">
                              ATAU
                            </span>
                          </div>
                        </div>

                        {/* Camera Section */}
                        <div className="space-y-6">
                          {/* Camera Preview */}
                          {capturedImage ? (
                            <div className="space-y-4">
                              <div className="bg-white rounded-2xl p-4 shadow-lg border">
                                <h4 className="font-semibold text-gray-900 mb-3 text-center">
                                  Preview Foto
                                </h4>
                                <div className="relative">
                                  <img
                                    src={capturedImage}
                                    alt="Captured ECG"
                                    className="w-full max-w-md mx-auto rounded-lg border-2 border-gray-200"
                                  />
                                  <button
                                    onClick={() => setCapturedImage(null)}
                                    className="absolute top-2 right-2 p-2 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
                                  >
                                    ✕
                                  </button>
                                </div>
                                <div className="flex gap-3 mt-4 justify-center">
                                  <button
                                    onClick={retakePhoto}
                                    className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
                                  >
                                    Ambil Ulang
                                  </button>
                                  <button
                                    onClick={uploadCapturedImage}
                                    disabled={isUploading}
                                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center gap-2"
                                  >
                                    {isUploading ? (
                                      <>
                                        <FaSpinner className="w-4 h-4 animate-spin" />
                                        Mengupload...
                                      </>
                                    ) : (
                                      <>📤 Upload Foto</>
                                    )}
                                  </button>
                                </div>
                              </div>
                            </div>
                          ) : (
                            /* Camera Interface */
                            <div className="bg-white rounded-2xl p-6 shadow-lg border">
                              <div className="flex items-center gap-3 justify-center mb-4">
                                <div className="p-2 bg-gray-800 rounded-lg">
                                  <svg
                                    className="w-6 h-6 text-white"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      strokeWidth={2}
                                      d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"
                                    />
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      strokeWidth={2}
                                      d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"
                                    />
                                  </svg>
                                </div>
                                <h3 className="text-lg font-bold text-gray-900">
                                  Ambil Foto dengan Kamera
                                </h3>
                              </div>

                              {isCameraActive ? (
                                <div className="space-y-4">
                                  {/* Camera Feed */}
                                  <div className="relative bg-black rounded-lg overflow-hidden">
                                    <video
                                      ref={videoRef}
                                      autoPlay
                                      playsInline
                                      className="w-full h-64 object-cover"
                                    />
                                    <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2">
                                      <button
                                        onClick={capturePhoto}
                                        className="w-16 h-16 bg-white rounded-full border-4 border-gray-300 hover:border-gray-400 transition-colors flex items-center justify-center"
                                      >
                                        <div className="w-12 h-12 bg-red-500 rounded-full"></div>
                                      </button>
                                    </div>
                                  </div>

                                  <div className="flex gap-3 justify-center">
                                    <button
                                      onClick={stopCamera}
                                      className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
                                    >
                                      Tutup Kamera
                                    </button>
                                  </div>
                                </div>
                              ) : (
                                <div className="text-center space-y-4">
                                  <div className="bg-gray-100 rounded-lg p-8">
                                    <svg
                                      className="w-16 h-16 text-gray-400 mx-auto mb-4"
                                      fill="none"
                                      stroke="currentColor"
                                      viewBox="0 0 24 24"
                                    >
                                      <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"
                                      />
                                      <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"
                                      />
                                    </svg>
                                    <p className="text-gray-600 mb-4">
                                      Kamera siap digunakan
                                    </p>
                                  </div>
                                  <button
                                    onClick={startCamera}
                                    className="px-6 py-3 bg-gradient-to-r from-gray-800 to-gray-900 text-white rounded-lg hover:from-gray-900 hover:to-black transition-all duration-200 font-semibold text-sm sm:text-base shadow-lg hover:shadow-xl flex items-center gap-3 justify-center mx-auto"
                                  >
                                    <svg
                                      className="w-5 h-5"
                                      fill="none"
                                      stroke="currentColor"
                                      viewBox="0 0 24 24"
                                    >
                                      <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"
                                      />
                                      <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"
                                      />
                                    </svg>
                                    Buka Kamera
                                  </button>
                                </div>
                              )}
                            </div>
                          )}
                        </div>

                        {/* Help Text */}
                        <div className="mt-8 p-4 bg-gray-50 rounded-xl max-w-2xl mx-auto">
                          <p className="text-xs text-gray-600 text-center">
                            📷 Supported formats: JPG, PNG, PDF • 📏 Max file
                            size: 4MB • ⚡ Upload cepat dan aman
                          </p>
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
                              {/* <div className="mb-2 sm:mb-0">
                                <h4 className="font-semibold text-gray-900 text-sm sm:text-base">
                                  {result.ai_model_name} v
                                  {result.ai_model_version}
                                </h4>
                                <p className="text-xs sm:text-sm text-gray-500">
                                  Model AI
                                </p>
                              </div> */}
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
          <SideInformation transaction={transaction} />
        </div>
      </div>
    </div>
  )
}
