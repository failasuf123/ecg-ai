'use client'

import { useState, useRef, useEffect } from 'react'
import { FaCamera, FaSpinner, FaCheckCircle, FaRedo } from 'react-icons/fa'

interface DocsPhotoProps {
  transactionId: string
  onUploadComplete: () => void
}

export default function DocsPhoto({ transactionId, onUploadComplete }: DocsPhotoProps) {
  const [isCameraActive, setIsCameraActive] = useState(false)
  const [capturedImage, setCapturedImage] = useState<string | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  // Fungsi untuk mengaktifkan kamera
  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' }
      })

      if (videoRef.current) {
        videoRef.current.srcObject = stream
      }
      setIsCameraActive(true)
    } catch (error) {
      console.error('Error accessing camera:', error)
      alert('Tidak dapat mengakses kamera. Pastikan Anda memberikan izin akses kamera.')
    }
  }

  // Fungsi untuk menonaktifkan kamera
  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream
      stream.getTracks().forEach(track => track.stop())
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

      canvas.width = video.videoWidth
      canvas.height = video.videoHeight

      context?.drawImage(video, 0, 0, canvas.width, canvas.height)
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
      const response = await fetch(capturedImage)
      const blob = await response.blob()
      const file = new File([blob], 'ecg-photo.jpg', { type: 'image/jpeg' })

      const formData = new FormData()
      formData.append('file', file)

      const uploadResponse = await fetch('/api/uploadthing', {
        method: 'POST',
        body: formData,
      })

      const uploadResult = await uploadResponse.json()

      if (uploadResult.success && uploadResult.data) {
        const saveResponse = await fetch('/api/transaction/upload-file', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            transaction_id: transactionId,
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
          onUploadComplete()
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

  // Cleanup effect untuk kamera
  useEffect(() => {
    return () => {
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream
        stream.getTracks().forEach(track => track.stop())
      }
    }
  }, [])

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <div className="inline-flex items-center gap-3 p-3 bg-gray-800 rounded-2xl mb-4">
          <div className="p-2 bg-white rounded-xl shadow-sm">
            <FaCamera className="w-6 h-6 text-gray-800" />
          </div>
          <h3 className="text-xl font-bold text-white">Ambil Foto ECG</h3>
        </div>
        <p className="text-gray-600 max-w-2xl mx-auto leading-relaxed">
          Gunakan kamera perangkat Anda untuk mengambil foto ECG secara langsung.
        </p>
      </div>

      {/* Camera Interface */}
      <div className="bg-white rounded-2xl p-6 shadow-lg border">
        {capturedImage ? (
          <div className="space-y-4">
            <h4 className="font-semibold text-gray-900 text-center">Preview Foto</h4>
            <div className="relative">
              <img
                src={capturedImage}
                alt="Captured ECG"
                className="w-full max-w-md mx-auto rounded-lg border-2 border-gray-200"
              />
            </div>
            <div className="flex gap-3 justify-center">
              <button
                onClick={retakePhoto}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium flex items-center gap-2"
              >
                <FaRedo className="w-4 h-4" />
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
                  <>
                    <FaCheckCircle className="w-4 h-4" />
                    Upload Foto
                  </>
                )}
              </button>
            </div>
          </div>
        ) : isCameraActive ? (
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
              <FaCamera className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600 mb-4">Kamera siap digunakan</p>
            </div>
            <button
              onClick={startCamera}
              className="px-6 py-3 bg-gradient-to-r from-gray-800 to-gray-900 text-white rounded-lg hover:from-gray-900 hover:to-black transition-all duration-200 font-semibold shadow-lg hover:shadow-xl flex items-center gap-3 justify-center mx-auto"
            >
              <FaCamera className="w-5 h-5" />
              Buka Kamera
            </button>
          </div>
        )}
      </div>
    </div>
  )
}